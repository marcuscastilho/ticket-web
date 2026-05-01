const DEFAULT_BACKEND_API_URL = "http://localhost:3001/api"

export function getBackendApiUrl() {
  const value =
    process.env.BACKEND_API_URL ?? process.env.API_URL ?? DEFAULT_BACKEND_API_URL

  return value.endsWith("/") ? value.slice(0, -1) : value
}

export function getPublicAppUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
}
