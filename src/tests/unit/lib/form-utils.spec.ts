import {
  applyInputMask,
  applyServerFieldErrors,
  formatCnpj,
  formatPhone,
  getFieldValidState,
  isValidCnpj,
  isValidPhone,
  normalizeCnpj,
  normalizeEmail,
  normalizePhone,
} from "@/lib/form-utils"
import { describe, expect, it, vi } from "vitest"

describe("form utils", () => {
  it("normalizes and masks contact fields received from the API", () => {
    expect(normalizeEmail("  OPERACAO@AVERBEIS.TEST ")).toBe(
      "operacao@averbeis.test"
    )
    expect(normalizeCnpj("11.222.333/0001-81")).toBe("11222333000181")
    expect(formatCnpj("11222333000181")).toBe("11.222.333/0001-81")
    expect(normalizePhone("(11) 98888-7777")).toBe("11988887777")
    expect(formatPhone("11988887777")).toBe("(11) 98888-7777")
    expect(applyInputMask("11222333000181", "cnpj")).toBe("11.222.333/0001-81")
  })

  it("validates CNPJ and phone values before they are sent to the API", () => {
    expect(isValidCnpj("11.222.333/0001-81")).toBe(true)
    expect(isValidCnpj("11.111.111/1111-11")).toBe(false)
    expect(isValidPhone("(11) 98888-7777")).toBe(true)
    expect(isValidPhone("123")).toBe(false)
  })

  it("reports field valid state only after user interaction", () => {
    expect(
      getFieldValidState({
        value: "TK-2026-0001",
        hasError: false,
      })
    ).toBeUndefined()
    expect(
      getFieldValidState({
        value: "TK-2026-0001",
        hasError: false,
        isDirty: true,
      })
    ).toBe("true")
    expect(
      getFieldValidState({
        value: "TK-2026-0001",
        hasError: true,
        isTouched: true,
      })
    ).toBe("false")
  })

  it("applies server field errors and falls back to a root error", () => {
    const setError = vi.fn()

    applyServerFieldErrors(setError, {
      subject: "Informe o assunto.",
      typeId: "Selecione o tipo.",
    })

    expect(setError).toHaveBeenCalledWith("subject", {
      type: "server",
      message: "Informe o assunto.",
    })
    expect(setError).toHaveBeenCalledWith("typeId", {
      type: "server",
      message: "Selecione o tipo.",
    })

    setError.mockClear()
    applyServerFieldErrors(setError, {}, "Nao foi possivel salvar.")

    expect(setError).toHaveBeenCalledWith("root.server", {
      type: "server",
      message: "Nao foi possivel salvar.",
    })
  })
})
