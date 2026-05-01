import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { sessionCookies } from "@/lib/session"

const protectedPrefixes = [
  "/dashboard",
  "/tickets",
  "/users",
  "/ticket-types",
  "/tags",
  "/notifications",
  "/search",
  "/audit",
]

export function middleware(request: NextRequest) {
  const token = request.cookies.get(sessionCookies.token)?.value
  const { pathname } = request.nextUrl

  const requiresAuth = protectedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )

  if (requiresAuth && !token) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    return NextResponse.redirect(url)
  }

  if (pathname === "/login" && token) {
    const url = request.nextUrl.clone()
    url.pathname = "/dashboard"
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
