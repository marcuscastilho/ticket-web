import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { TicketDialog } from "@/features/tickets/ticket-dialog"
import { clientRequest } from "@/lib/client"
import {
  ticketApiTags,
  ticketApiTicket,
  ticketApiTypes,
  ticketApiUsers,
} from "../fixtures/ticket-api"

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

describe("TicketDialog", () => {
  beforeEach(() => {
    clientRequestMock.mockReset()
    clientRequestMock.mockResolvedValue({})
    refresh.mockClear()
  })

  it("creates a ticket with API-compatible payload", async () => {
    render(
      <TicketDialog
        types={ticketApiTypes}
        users={ticketApiUsers}
        tags={ticketApiTags}
        companies={ticketApiUsers
          .filter((user) => user.role === "COMPANY")
          .map((user) => ({ id: user.id, label: user.name }))}
      />
    )

    fireEvent.click(screen.getByRole("button", { name: /novo chamado/i }))
    fireEvent.change(screen.getByLabelText("Assunto"), {
      target: { value: " Falha no envio de averbação " },
    })
    fireEvent.change(screen.getByLabelText("Tipo de chamado"), {
      target: { value: "10" },
    })
    fireEvent.change(screen.getByLabelText("Empresa"), {
      target: { value: "1" },
    })
    fireEvent.change(screen.getByLabelText("Responsavel"), {
      target: { value: "2" },
    })
    fireEvent.click(screen.getByText("Escalado para desenvolvimento"))
    fireEvent.click(screen.getByRole("button", { name: /salvar chamado/i }))

    await waitFor(() =>
      expect(clientRequestMock).toHaveBeenCalledWith("/api/tickets", {
        method: "POST",
        body: JSON.stringify({
          subject: "Falha no envio de averbação",
          typeId: 10,
          assigneeId: 2,
          companyId: 1,
          tagIds: [21],
        }),
      })
    )
    expect(refresh).toHaveBeenCalled()
  })

  it("updates an existing ticket while preserving fallback status and priority", async () => {
    render(
      <TicketDialog
        ticket={ticketApiTicket}
        types={ticketApiTypes}
        users={ticketApiUsers}
        tags={ticketApiTags}
        companies={[{ id: 1, label: "Averbeis Seguros" }]}
      />
    )

    fireEvent.click(screen.getByRole("button", { name: /editar chamado/i }))
    fireEvent.change(screen.getByLabelText("Assunto"), {
      target: { value: "Averbação normalizada" },
    })
    fireEvent.change(screen.getByLabelText("Status"), {
      target: { value: "IN_PROGRESS" },
    })
    fireEvent.click(screen.getByText("Urgente"))
    fireEvent.click(screen.getByText("Escalado para desenvolvimento"))
    fireEvent.click(screen.getByRole("button", { name: /salvar chamado/i }))

    await waitFor(() =>
      expect(clientRequestMock).toHaveBeenCalledWith("/api/tickets/100", {
        method: "PATCH",
        body: JSON.stringify({
          subject: "Averbação normalizada",
          typeId: 10,
          assigneeId: 2,
          status: "IN_PROGRESS",
          priority: "CRITICAL",
          tagIds: [21],
        }),
      })
    )
  })
})
