import { exercises } from "../content/exercises"
import { pathLessons } from "../lib/lessons"
import { expect, test } from "./fixtures"

test("a lesson runs from goal to solution", async ({ page }) => {
  await page.goto("unterricht/")
  await page.getByRole("link", { name: /Winkel finden/ }).click()
  const dialog = page.getByRole("dialog", { name: "Unterricht: Winkel finden" })
  await expect(dialog.getByText("Am Ende könnt ihr den Drehwinkel")).toBeVisible()
  await page.keyboard.press("ArrowRight")
  await expect(dialog.getByText("dreht sie sich insgesamt um 360 Grad")).toBeVisible()
  await page.keyboard.press("ArrowRight")
  await expect(dialog.getByRole("heading", { name: "Ein Dreieck schließen" })).toBeVisible()
  await expect(dialog.locator("[data-address]")).toHaveAttribute("data-address", /\/lernpfade\/zeichnen\/#schritt-3$/)
  await page.keyboard.press("ArrowRight")
  // Nothing is given away before the teacher asks for it.
  await expect(dialog.locator("pre")).toHaveCount(0)
  await dialog.getByRole("button", { name: "Tipp zeigen" }).click()
  await expect(dialog.getByText("an jeder der drei Ecken")).toBeVisible()
  await dialog.getByRole("button", { name: "Lösung zeigen" }).click()
  await expect(dialog.locator("pre")).toContainText("left(120)")
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(page).toHaveURL(/unterricht\/$/)
})

test("a question hides its answer; a lab keeps the arrow keys", async ({ page }) => {
  await page.goto("unterricht/#daten-und-codes-4")
  const dialog = page.getByRole("dialog")
  await dialog.getByRole("button", { name: "Labor" }).click()
  await dialog.getByLabel("Schritt").press("ArrowRight")
  await expect(dialog.getByText("6 ist größer als 3: tauschen.")).toBeVisible()
  await dialog.getByRole("button", { name: "Lösung", exact: true }).click()
  await expect(dialog.locator(".bg-green-400")).toHaveCount(0)
  await dialog.getByRole("button", { name: "Lösung zeigen" }).click()
  await expect(dialog.locator("li.bg-green-400")).toContainText("Nachbarn")
})

test("the timer runs across slides and ends", async ({ page }) => {
  await page.clock.install()
  await page.goto("unterricht/#aufgabe-caesar")
  const dialog = page.getByRole("dialog")
  await dialog.getByRole("button", { name: "5 Minuten", exact: true }).click()
  await expect(dialog.getByRole("timer")).toHaveText("5:00")
  await page.clock.runFor(61_000)
  await expect(dialog.getByRole("timer")).toHaveText("3:59")
  await dialog.getByRole("button", { name: "Weiter" }).click()
  await page.clock.runFor(240_000)
  await expect(dialog.getByRole("timer")).toHaveText("Zeit ist um")
  await dialog.getByRole("button", { name: "Zeit beenden" }).click()
  await expect(dialog.getByRole("button", { name: "10 Minuten" })).toBeVisible()
})

test("every lesson opens every slide", async ({ page }) => {
  await page.goto("unterricht/")
  for (const lesson of pathLessons.flatMap((group) => group.lessons)) {
    const dialog = page.getByRole("dialog", { name: `Unterricht: ${lesson.title}` })
    // While starting, the router may still reset the address once.
    await expect(async () => {
      await page.evaluate((id) => (window.location.hash = id), lesson.id)
      await expect(dialog).toBeVisible({ timeout: 1000 })
    }).toPass({ timeout: 10_000 })
    for (const slide of lesson.slides) {
      await dialog.getByRole("button", { name: slide, exact: true }).click()
      await expect(dialog.getByRole("button", { name: slide, exact: true })).toHaveAttribute("aria-current", "step")
    }
  }
})

test("worksheets: selection, address and options", async ({ page }) => {
  await page.goto("arbeitsblatt/#caesar,sql-auswahl")
  await expect(page.locator("article")).toHaveCount(3)
  await expect(page.locator("article").nth(1)).toContainText("teilnahme (schueler_id, ag_id)")
  await expect(page.locator("article").first().locator("[data-address]")).toHaveAttribute("data-address", /\/ueben\/#caesar$/)
  await page.getByLabel("Pizza für die Klasse").check()
  await expect(page).toHaveURL(/#caesar,sql-auswahl,rechnen$/)
  await page.getByLabel("Lösungen auf eigener Seite").uncheck()
  await expect(page.locator("article")).toHaveCount(3)
  await page.getByLabel("Tipps").check()
  await expect(page.getByText("Tipp:")).toHaveCount(3)
})

test("each worksheet fits on one page", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "only Chromium writes PDF files")
  await page.goto(`arbeitsblatt/#${exercises.map((e) => e.id).join(",")}`)
  await page.getByLabel("Lösungen auf eigener Seite").uncheck()
  await page.getByLabel("Tipps").check()
  await expect(page.locator("[data-address]")).toHaveCount(exercises.length)
  const pdf = (await page.pdf({ format: "A4", margin: { top: "12mm", bottom: "12mm", left: "14mm", right: "14mm" } })).toString("latin1")
  expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(exercises.length)
})
