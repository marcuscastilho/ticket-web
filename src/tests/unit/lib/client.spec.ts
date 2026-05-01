import { clientRequest, ClientRequestError } from "@/lib/client"
import { describe, expect, it, vi } from "vitest"

describe("clientRequest", () => {
  it("sends JSON headers and parses successful API responses", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 100, protocol: "TK-2026-0001" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    )
    vi.stubGlobal("fetch", fetchMock)

    await expect(
      clientRequest("/api/tickets", {
        method: "POST",
        body: JSON.stringify({ subject: "Falha no envio de averbação" }),
      })
    ).resolves.toEqual({ id: 100, protocol: "TK-2026-0001" })

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/tickets",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Accept: "application/json",
          "Content-Type": "application/json",
        }),
      })
    )
  })

  it("does not force Content-Type for FormData uploads", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal("fetch", fetchMock)

    const formData = new FormData()
    formData.append("file", new File(["xml"], "averbacao.xml"))

    await expect(
      clientRequest("/api/messages/501/attachments", {
        method: "POST",
        body: formData,
      })
    ).resolves.toBeNull()

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/messages/501/attachments",
      expect.objectContaining({
        headers: { Accept: "application/json" },
      })
    )
  })

  it("extracts message and field errors from ticket-api style validation payloads", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            message: "Validation failed",
            errors: [
              { field: "subject", message: "Informe o assunto." },
              { path: ["typeId"], message: ["Selecione o tipo."] },
              { property: "tagIds", error: "Tag inexistente." },
            ],
          }),
          {
            status: 422,
            headers: { "content-type": "application/json" },
          }
        )
      )
    )

    await expect(clientRequest("/api/tickets", { method: "POST" })).rejects.toMatchObject({
      name: "ClientRequestError",
      status: 422,
      message: "Validation failed",
      fieldErrors: {
        subject: "Informe o assunto.",
        typeId: "Selecione o tipo.",
        tagIds: "Tag inexistente.",
      },
    } satisfies ClientRequestError)
  })
})
