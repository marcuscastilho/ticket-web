import { cookies } from "next/headers"
import type { AppSession, AuthUser } from "@/types/auth"

const TOKEN_COOKIE = "ticket_web_token"
const USER_COOKIE = "ticket_web_user"
const COOKIE_MAX_AGE = 60 * 60 * 12

function serializeUser(user: AuthUser) {
  return Buffer.from(JSON.stringify(user), "utf8").toString("base64url")
}

function deserializeUser(value: string) {
  try {
    return JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as AuthUser
  } catch {
    return null
  }
}

export async function getSession(): Promise<AppSession | null> {
  const store = await cookies()
  const accessToken = store.get(TOKEN_COOKIE)?.value
  const userCookie = store.get(USER_COOKIE)?.value
  const user = userCookie ? deserializeUser(userCookie) : null

  if (!accessToken || !user) {
    return null
  }

  return {
    accessToken,
    user,
    role: user.role,
  }
}

export async function setSession(session: AppSession) {
  const store = await cookies()

  store.set(TOKEN_COOKIE, session.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  })

  store.set(USER_COOKIE, serializeUser(session.user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  })
}

export async function clearSession() {
  const store = await cookies()

  store.delete(TOKEN_COOKIE)
  store.delete(USER_COOKIE)
}

export const sessionCookies = {
  token: TOKEN_COOKIE,
  user: USER_COOKIE,
}
