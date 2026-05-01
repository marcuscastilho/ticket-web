export type RequestFieldErrors = Record<string, string>

export class ClientRequestError extends Error {
  status: number
  fieldErrors: RequestFieldErrors

  constructor({
    message,
    status,
    fieldErrors = {},
  }: {
    message: string
    status: number
    fieldErrors?: RequestFieldErrors
  }) {
    super(message)
    this.name = "ClientRequestError"
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function getStringList(value: unknown) {
  if (typeof value === "string") {
    return [value]
  }

  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string")
  }

  return []
}

function normalizeFieldName(value: unknown) {
  if (typeof value === "string") {
    return value
  }

  if (Array.isArray(value)) {
    return value
      .filter(
        (item): item is string | number =>
          typeof item === "string" || typeof item === "number"
      )
      .join(".")
  }

  return ""
}

function appendFieldError(
  fieldErrors: RequestFieldErrors,
  field: string,
  message: string
) {
  const normalizedField = field.trim()
  const normalizedMessage = message.trim()

  if (!normalizedField || !normalizedMessage || fieldErrors[normalizedField]) {
    return
  }

  fieldErrors[normalizedField] = normalizedMessage
}

function extractFieldErrors(value: unknown, fieldErrors: RequestFieldErrors) {
  if (Array.isArray(value)) {
    for (const item of value) {
      extractFieldErrors(item, fieldErrors)
    }
    return
  }

  if (!isRecord(value)) {
    return
  }

  const field =
    normalizeFieldName(value.field) ||
    normalizeFieldName(value.path) ||
    normalizeFieldName(value.property) ||
    normalizeFieldName(value.name)
  const message =
    getStringList(value.message)[0] ??
    getStringList(value.error)[0] ??
    getStringList(value.description)[0]

  if (field && message) {
    appendFieldError(fieldErrors, field, message)
  }

  for (const [key, nestedValue] of Object.entries(value)) {
    if (
      ["field", "path", "property", "name", "message", "error", "description"].includes(
        key
      )
    ) {
      continue
    }

    const messages = getStringList(nestedValue)
    if (messages.length && !["statusCode", "status"].includes(key)) {
      appendFieldError(fieldErrors, key, messages[0] ?? "")
      continue
    }

    if (Array.isArray(nestedValue) || isRecord(nestedValue)) {
      extractFieldErrors(nestedValue, fieldErrors)
    }
  }
}

async function buildClientRequestError(
  response: Response
): Promise<ClientRequestError> {
  const fallbackMessage = "Ocorreu um erro ao processar a requisicao."
  const contentType = response.headers.get("content-type") ?? ""
  const fieldErrors: RequestFieldErrors = {}
  let message = fallbackMessage

  if (contentType.includes("application/json")) {
    try {
      const payload: unknown = await response.json()

      if (isRecord(payload)) {
        message =
          getStringList(payload.message)[0] ??
          getStringList(payload.error)[0] ??
          getStringList(payload.title)[0] ??
          fallbackMessage

        extractFieldErrors(
          payload.errors ??
            payload.fieldErrors ??
            payload.details ??
            payload.issues ??
            payload,
          fieldErrors
        )
      }
    } catch {}
  } else {
    try {
      const text = (await response.text()).trim()
      if (text) {
        message = text
      }
    } catch {}
  }

  return new ClientRequestError({
    message,
    status: response.status,
    fieldErrors,
  })
}

export function getClientRequestErrorState(
  error: unknown,
  fallbackMessage: string
) {
  if (error instanceof ClientRequestError) {
    return {
      formError: error.message || fallbackMessage,
      fieldErrors: error.fieldErrors,
    }
  }

  return {
    formError: error instanceof Error ? error.message : fallbackMessage,
    fieldErrors: {} as RequestFieldErrors,
  }
}

export async function clientRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(init.headers ?? {}),
    },
  })

  if (!response.ok) {
    throw await buildClientRequestError(response)
  }

  if (response.status === 204) {
    return null as T
  }

  return (await response.json()) as T
}
