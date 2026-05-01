import type { Role } from "@/types/entities"

export function canManageUsers(role: Role) {
  return role === "ADMIN"
}

export function canSyncEntities(role: Role) {
  return role === "ADMIN"
}

export function canEditTicket(role: Role) {
  return role === "ADMIN" || role === "COMPANY" || role === "TECHNICIAN"
}

export function canCloseTicket(role: Role) {
  return canEditTicket(role)
}

export function canViewAudit(role: Role) {
  return role === "ADMIN"
}

export function canManageCatalog(role: Role) {
  return role === "ADMIN"
}

export function canDeactivate(role: Role) {
  return role === "ADMIN"
}
