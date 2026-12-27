import type { Page } from "@playwright/test"
import { expect, test } from "./fixtures"

// A busy or old computer draws so few frames that an animation takes very long.
// Without any frames, everything that depends on one stays as it was.
const withoutFrames = (page: Page) =>
  page.addInitScript(() => {
    window.requestAnimationFrame = () => 0
  })

const transparent = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("main [style*=opacity]:not(svg *)")]
      .filter((e) => e.getClientRects().length && Number(getComputedStyle(e).opacity) < 0.99)
      .map((e) => e.innerText.slice(0, 40)),
  )

test("all content is readable before any animation runs", async ({ page }) => {
  await withoutFrames(page)
  await page.goto("")
  expect(await transparent(page)).toEqual([])
})

test("the gallery works without animation", async ({ page }) => {
  await withoutFrames(page)
  await page.goto("")
  await page.getByRole("button", { name: /Stadtlandschaft mit Kirche.*vergrößern/ }).press("Enter")
  const image = page.locator(".fixed img")
  await expect(image).toBeVisible()
  expect(await transparent(page)).toEqual([])
  await page.keyboard.press("Escape")
  await expect(image).toHaveCount(0)
})

test("the delivered page hides nothing until a script runs", async ({ request }) => {
  const html = await (await request.get("")).text()
  const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"))
  // The decorative lettering in the footer (SVG text) only appears under the pointer.
  expect(main.match(/<(?!text\b)\w+[^>]*style="[^"]*opacity:0[;"]/g) ?? []).toEqual([])
})
