import { expect, test } from "@playwright/test"

test("login page renders operational messaging", async ({ page }) => {
  await page.goto("/login")

  await expect(
    page.getByText(/atendimento técnico, cadastros e auditoria/i)
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: /acessar painel/i })
  ).toBeVisible()
})
