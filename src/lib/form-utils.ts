import type { FieldValues, Path, UseFormSetError } from "react-hook-form"

export type FieldMask = "cnpj" | "phone"

export function onlyDigits(value: string) {
  return value.replace(/\D/g, "")
}

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase()
}

export function normalizeOptionalText(value: string) {
  const normalizedValue = value.trim()
  return normalizedValue ? normalizedValue : undefined
}

export function normalizeCnpj(value: string) {
  return onlyDigits(value).slice(0, 14)
}

export function normalizePhone(value: string) {
  return onlyDigits(value).slice(0, 11)
}

export function formatCnpj(value: string) {
  const digits = normalizeCnpj(value)

  if (!digits) {
    return ""
  }

  if (digits.length <= 2) {
    return digits
  }

  if (digits.length <= 5) {
    return `${digits.slice(0, 2)}.${digits.slice(2)}`
  }

  if (digits.length <= 8) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`
  }

  if (digits.length <= 12) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`
  }

  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`
}

export function formatPhone(value: string) {
  const digits = normalizePhone(value)

  if (!digits) {
    return ""
  }

  if (digits.length <= 2) {
    return `(${digits}`
  }

  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  }

  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  }

  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export function applyInputMask(value: string, mask?: FieldMask) {
  if (mask === "cnpj") {
    return formatCnpj(value)
  }

  if (mask === "phone") {
    return formatPhone(value)
  }

  return value
}

function hasMeaningfulValue(value: unknown) {
  if (typeof value === "string") {
    return value.trim().length > 0
  }

  if (typeof value === "number") {
    return Number.isFinite(value)
  }

  if (typeof value === "boolean") {
    return true
  }

  if (Array.isArray(value)) {
    return value.length > 0
  }

  return value != null
}

export function getFieldValidState({
  value,
  hasError,
  isTouched,
  isDirty,
}: {
  value: unknown
  hasError: boolean
  isTouched?: boolean
  isDirty?: boolean
}) {
  if (hasError) {
    return "false"
  }

  if (!isTouched && !isDirty) {
    return undefined
  }

  return hasMeaningfulValue(value) ? "true" : undefined
}

export function isValidCnpj(value: string) {
  const digits = normalizeCnpj(value)

  if (digits.length !== 14 || /^(\d)\1+$/.test(digits)) {
    return false
  }

  let size = 12
  let numbers = digits.slice(0, size)
  let sum = 0
  let position = size - 7

  for (let index = size; index >= 1; index -= 1) {
    sum += Number(numbers[size - index]) * position
    position = position === 2 ? 9 : position - 1
  }

  let result = sum % 11 < 2 ? 0 : 11 - (sum % 11)

  if (result !== Number(digits[12])) {
    return false
  }

  size = 13
  numbers = digits.slice(0, size)
  sum = 0
  position = size - 7

  for (let index = size; index >= 1; index -= 1) {
    sum += Number(numbers[size - index]) * position
    position = position === 2 ? 9 : position - 1
  }

  result = sum % 11 < 2 ? 0 : 11 - (sum % 11)

  return result === Number(digits[13])
}

export function isValidPhone(value: string) {
  const digits = normalizePhone(value)
  return digits.length === 10 || digits.length === 11
}

export function applyServerFieldErrors<TFieldValues extends FieldValues>(
  setError: UseFormSetError<TFieldValues>,
  fieldErrors: Record<string, string>,
  fallbackMessage?: string
) {
  let hasFieldError = false

  for (const [field, message] of Object.entries(fieldErrors)) {
    if (!message) {
      continue
    }

    hasFieldError = true
    setError(field as Path<TFieldValues>, {
      type: "server",
      message,
    })
  }

  if (!hasFieldError && fallbackMessage) {
    setError("root.server" as Path<TFieldValues>, {
      type: "server",
      message: fallbackMessage,
    })
  }
}
