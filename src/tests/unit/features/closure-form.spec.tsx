import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { ClosureForm } from "@/features/tickets/closure-form"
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

describe("ClosureForm", () => {
  beforeEach(() => {
    clientRequestMock.mockReset()
    clientRequestMock.mockResolvedValue({})
    refresh.mockClear()
  })

  it("posts checklist data to close the ticket", async () => {
    render(<ClosureForm ticketId={100} />)

    const [insuredTrainedCheckbox, systemConfiguredCheckbox] =
      screen.getAllByRole("checkbox")

    fireEvent.click(insuredTrainedCheckbox)
    fireEvent.click(systemConfiguredCheckbox)
    fireEvent.change(screen.getByLabelText("Movimentacao"), {
      target: { value: "AVERBANDO" },
    })
    fireEvent.click(screen.getByRole("button", { name: /encerrar chamado/i }))

    await waitFor(() =>
      expect(clientRequestMock).toHaveBeenCalledWith("/api/tickets/100/closure", {
        method: "POST",
        body: JSON.stringify({
          insuredTrained: true,
          systemConfigured: true,
          movimentacao: "AVERBANDO",
        }),
      })
    )
    expect(refresh).toHaveBeenCalled()
  })
})
