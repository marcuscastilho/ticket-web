import { getBackendApiUrl } from "@/lib/env"
import { setSession } from "@/lib/session"
import type { LoginResponse } from "@/types/auth"

export async function POST(request: Request) {
  const body = await request.json()

  const response = await fetch(`${getBackendApiUrl()}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    return new Response(await response.text(), {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    })
  }

  const payload = (await response.json()) as LoginResponse

  await setSession({
    accessToken: payload.access_token,
    user: payload.user,
    role: payload.user.role,
  })

  return Response.json({ user: payload.user })
}
