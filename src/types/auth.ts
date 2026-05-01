import type { Role } from "@/types/entities"

export type AuthUser = {
  id: number
  name: string
  email: string
  role: Role
  type?: string | null
}

export type LoginResponse = {
  access_token: string
  user: AuthUser
}

export type AppSession = {
  accessToken: string
  user: AuthUser
  role: Role
}
