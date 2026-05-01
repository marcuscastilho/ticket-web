import {
  buildEntitySchema,
  getEntityConfig,
  getEntityDefaultValues,
  mapEntityFormValues,
} from "@/features/entities/config"
import { describe, expect, it } from "vitest"

describe("entity config", () => {
  it("validates required user fields in create mode", () => {
    const config = getEntityConfig("users")
    const schema = buildEntitySchema(config, "create")

    expect(
      schema.safeParse({
        name: "Averbeis Seguros",
        email: "operacao@averbeis.test",
        password: "secret",
        role: "COMPANY",
        cnpj: "11.222.333/0001-81",
        companyId: "",
        active: true,
      }).success
    ).toBe(true)

    const result = schema.safeParse({
      name: "",
      email: "email-invalido",
      password: "",
      role: "",
      cnpj: "11.111.111/1111-11",
      companyId: "abc",
      active: true,
    })

    expect(result.success).toBe(false)
    expect(result.error?.issues.map((issue) => issue.path.join("."))).toEqual(
      expect.arrayContaining(["name", "email", "password", "role", "cnpj", "companyId"])
    )
  })

  it("builds masked defaults and API payloads for user forms", () => {
    const config = getEntityConfig("users")

    expect(
      getEntityDefaultValues(config, {
        name: "Averbeis Seguros",
        email: "operacao@averbeis.test",
        role: "COMPANY",
        cnpj: "11222333000181",
        companyId: 1,
        active: true,
      })
    ).toMatchObject({
      cnpj: "11.222.333/0001-81",
      companyId: "1",
      active: true,
    })

    expect(
      mapEntityFormValues(config, {
        name: " Averbeis Seguros ",
        email: " OPERACAO@AVERBEIS.TEST ",
        password: "  secret  ",
        role: "COMPANY",
        cnpj: "11.222.333/0001-81",
        companyId: "1",
        active: true,
      })
    ).toEqual({
      name: "Averbeis Seguros",
      email: "operacao@averbeis.test",
      password: "  secret  ",
      role: "COMPANY",
      cnpj: "11222333000181",
      companyId: 1,
      active: true,
    })
  })
})
