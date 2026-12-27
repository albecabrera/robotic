import { exercises } from "../content/exercises"
import { learningPaths } from "../content/paths"
import units from "../content/lehrplan-units.json"
import { expect, test } from "./fixtures"

test("paths refer to things that exist", () => {
  const unitIds = Object.values(units).flat().map((unit) => unit.id)
  const quizIds = learningPaths.flatMap((path) => path.steps.flatMap((step) => step.quiz?.id ?? []))
  expect(new Set(quizIds).size).toBe(quizIds.length)
  for (const path of learningPaths) {
    expect(unitIds).toEqual(expect.arrayContaining(path.units))
    for (const step of path.steps) {
      expect(!!step.exercise !== !!step.quiz, `${path.slug}: ${step.title}`).toBe(true)
      if (step.exercise) expect(exercises.map((e) => e.id)).toContain(step.exercise)
      if (step.quiz) expect(step.quiz.options[step.quiz.answer]).toBeTruthy()
    }
  }
})

test("a path is worked through, remembered and finished", async ({ page }) => {
  const path = learningPaths.find((p) => p.slug === "webseite")!
  await page.goto("lernpfade/webseite/")
  // Buttons by keyboard: a mouse click could miss while the page still scrolls to the step.
  for (const [i, step] of path.steps.entries()) {
    await expect(page.getByRole("heading", { level: 2, name: step.title, exact: true })).toBeVisible()
    if (step.exercise) {
      await page.getByRole("textbox", { name: /^Code:/ }).fill(exercises.find((e) => e.id === step.exercise)!.solution)
      await page.getByRole("button", { name: "Lösung prüfen" }).press("Enter")
    } else {
      await page.getByRole("button", { name: step.quiz!.options[0] }).press("Enter")
      await expect(page.getByTestId("feedback")).toContainText("Noch nicht")
      await page.getByRole("button", { name: step.quiz!.options[step.quiz!.answer] }).press("Enter")
    }
    await expect(page.getByTestId("feedback")).toContainText("Richtig")
    await expect(page.getByText(`${i + 1} von ${path.steps.length} Schritten geschafft`)).toBeVisible()
    if (i === 1) {
      // Coming back continues with the first open step.
      await page.goto("lernpfade/")
      await expect(page.getByText("2 von 4 Schritten")).toBeVisible()
      await page.getByRole("link", { name: /Deine eigene Webseite/ }).click()
    } else if (i < path.steps.length - 1) await page.getByRole("button", { name: "Nächster Schritt" }).click()
  }
  await expect(page.getByRole("heading", { name: "Lernpfad geschafft!" })).toBeVisible()
  await page.goto("ueben/#css")
  await expect(page.getByText("Gelöst", { exact: true })).toBeVisible()

  await page.goto("lernpfade/webseite/#schritt-3")
  await expect(page.getByRole("heading", { level: 2, name: "Gestalten mit CSS" })).toBeVisible()
  page.once("dialog", (dialog) => dialog.accept())
  await page.getByRole("button", { name: "Fortschritt löschen" }).click()
  await expect(page.getByText("0 von 4 Schritten geschafft")).toBeVisible()
})

for (const path of learningPaths) {
  test(`every step opens: ${path.slug}`, async ({ page }) => {
    await page.goto(`lernpfade/${path.slug}/`)
    for (const [i, step] of path.steps.entries()) {
      // By keyboard: a mouse click could miss while the page still scrolls to the last step.
      await page.getByRole("button", { name: new RegExp(`^Schritt ${i + 1}:`) }).press("Enter")
      await expect(page.getByRole("heading", { level: 2, name: step.title, exact: true })).toBeVisible()
      await expect(page.getByRole(step.exercise ? "textbox" : "heading", { name: step.exercise ? /^Code:/ : step.quiz!.question })).toBeVisible()
    }
  })
}
