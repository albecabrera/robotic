import { familyPages, familyPath } from "../content/families"
import { expect, test } from "./fixtures"

test("every language has the same sections", () => {
  const german = familyPages[0].sections
  for (const page of familyPages) {
    expect(page.sections.map((s) => s.link?.href), page.code).toEqual(german.map((s) => s.link?.href))
    expect(page.sections.map((s) => s.points?.length), page.code).toEqual(german.map((s) => s.points?.length))
  }
})

for (const family of familyPages) {
  test(`family page: ${family.name}`, async ({ page }) => {
    await page.goto(familyPath(family.code).slice(1))
    const heading = page.getByRole("heading", { level: 1, name: family.title })
    await expect(heading).toBeVisible()
    await expect(heading).toHaveCSS("direction", family.dir)
    expect(await heading.evaluate((el) => el.closest("[lang]")!.getAttribute("lang"))).toBe(family.code)
    await expect(page.locator("main a[aria-current=page]").filter({ hasText: family.name })).toBeVisible()
    await expect(page.locator("main p").filter({ hasText: family.notice || "\u0000" })).toHaveCount(family.reviewed ? 0 : 1)
  })
}
