import { getBackendApiUrl } from "@/lib/env"
import { getSession } from "@/lib/session"

type FetchOptions = RequestInit & {
  searchParams?: Record<string, string | number | undefined | null>
}

function buildUrl(path: string, searchParams?: FetchOptions["searchParams"]) {
  const url = new URL(
    path.startsWith("/") ? path.slice(1) : path,
    `${getBackendApiUrl()}/`
  )

  for (const [key, value] of Object.entries(searchParams ?? {})) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value))
    }
  }

  return url
}

export async function serverApiFetch<T>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const session = await getSession()
  const headers = new Headers(options.headers)

  headers.set("Accept", "application/json")

  if (session?.accessToken) {
    headers.set("Authorization", `Bearer ${session.accessToken}`)
  }

  const response = await fetch(buildUrl(path, options.searchParams), {
    ...options,
    headers,
    cache: "no-store",
  })

  if (!response.ok) {
    throw new Error(await response.text())
  }

  if (response.status === 204) {
    return null as T
  }

  return (await response.json()) as T
}

export async function proxyToBackend(
  request: Request,
  pathSegments: string[]
): Promise<Response> {
  const session = await getSession()
  const incomingUrl = new URL(request.url)
  const targetUrl = new URL(
    `${getBackendApiUrl()}/${pathSegments.join("/")}${incomingUrl.search}`
  )

  const headers = new Headers(request.headers)
  headers.delete("host")
  headers.delete("connection")
  headers.delete("content-length")

  if (session?.accessToken) {
    headers.set("Authorization", `Bearer ${session.accessToken}`)
  }

  const body =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : await request.arrayBuffer()

  const response = await fetch(targetUrl, {
    method: request.method,
    headers,
    body,
    redirect: "manual",
  })

  return new Response(response.body, {
    status: response.status,
    headers: response.headers,
  })
}
