import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { MessageComposer } from "@/features/tickets/message-composer"
import { clientRequest } from "@/lib/client"

const refresh = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh,
  }),
}))

vi.mock("@/lib/feedback", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

vi.mock("@/lib/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/client")>()),
  clientRequest: vi.fn(),
}))

const clientRequestMock = vi.mocked(clientRequest)

describe("MessageComposer", () => {
  beforeEach(() => {
    clientRequestMock.mockReset()
    refresh.mockClear()
  })

  it("posts a message and uploads selected attachments", async () => {
    clientRequestMock
      .mockResolvedValueOnce({ id: 501 })
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({})

    render(<MessageComposer ticketId={100} />)

    fireEvent.change(screen.getByLabelText("Nova mensagem"), {
      target: { value: "XML reenviado para processamento." },
    })
    fireEvent.change(screen.getByLabelText("Visibilidade"), {
      target: { value: "INTERNAL" },
    })
    fireEvent.change(screen.getByLabelText("Anexos"), {
      target: {
        files: [
          new File(["xml"], "averbacao.xml", { type: "application/xml" }),
          new File(["log"], "retorno.txt", { type: "text/plain" }),
        ],
      },
    })
    fireEvent.click(screen.getByRole("button", { name: /enviar mensagem/i }))

    await waitFor(() => expect(clientRequestMock).toHaveBeenCalledTimes(3))
    expect(clientRequestMock).toHaveBeenNthCalledWith(1, "/api/tickets/100/messages", {
      method: "POST",
      body: JSON.stringify({
        body: "XML reenviado para processamento.",
        visibility: "INTERNAL",
      }),
    })
    expect(clientRequestMock).toHaveBeenNthCalledWith(
      2,
      "/api/messages/501/attachments",
      expect.objectContaining({
        method: "POST",
        body: expect.any(FormData),
      })
    )
    expect(clientRequestMock).toHaveBeenNthCalledWith(
      3,
      "/api/messages/501/attachments",
      expect.objectContaining({
        method: "POST",
        body: expect.any(FormData),
      })
    )
    expect(refresh).toHaveBeenCalled()
  })

  it("requires a message body before submitting", async () => {
    render(<MessageComposer ticketId={100} />)

    fireEvent.click(screen.getByRole("button", { name: /enviar mensagem/i }))

    expect(
      await screen.findByText("Escreva uma mensagem antes de enviar.")
    ).toBeInTheDocument()
    expect(clientRequestMock).not.toHaveBeenCalled()
  })
})
