import {
  canCloseTicket,
  canManageCatalog,
  canManageUsers,
  canSyncEntities,
  canViewAudit,
} from "@/lib/permissions"
import { describe, expect, it } from "vitest"

describe("permissions", () => {
  it("grants admin-only capabilities correctly", () => {
    expect(canManageUsers("ADMIN")).toBe(true)
    expect(canManageUsers("COMPANY")).toBe(false)
    expect(canSyncEntities("ADMIN")).toBe(true)
    expect(canSyncEntities("TECHNICIAN")).toBe(false)
    expect(canViewAudit("ADMIN")).toBe(true)
    expect(canViewAudit("COMPANY")).toBe(false)
  })

  it("grants operational capabilities to company and technician roles", () => {
    expect(canManageCatalog("COMPANY")).toBe(false)
    expect(canManageCatalog("TECHNICIAN")).toBe(false)
    expect(canCloseTicket("TECHNICIAN")).toBe(true)
    expect(canCloseTicket("COMPANY")).toBe(true)
  })
})
