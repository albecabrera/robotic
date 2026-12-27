import type { Page } from "@playwright/test"
import { exercises } from "../content/exercises"
import { expect, test } from "./fixtures"

const editor = (page: Page) => page.getByRole("textbox", { name: /^Code:/ })
const output = (page: Page) => page.frameLocator('iframe[title="Ausgabe des Programms"]')
const start = (page: Page) => page.getByRole("button", { name: "Starten" }).click()

async function open(page: Page, id: string) {
  await page.goto(`ueben/#${id}`)
  await expect(page.getByRole("heading", { level: 2, name: exercises.find((e) => e.id === id)!.title })).toBeVisible()
}

async function check(page: Page) {
  await page.getByRole("button", { name: "Lösung prüfen" }).click()
}

for (const exercise of exercises) {
  test(`check accepts the solution but not the starter: ${exercise.id}`, async ({ page }) => {
    await open(page, exercise.id)
    await check(page)
    const feedback = page.getByTestId("feedback")
    await expect(feedback).toHaveClass(/text-amber-300/, { timeout: 15_000 })
    await editor(page).fill(exercise.solution)
    await expect(feedback).toBeEmpty()
    await check(page)
    await expect(feedback).toHaveText("Richtig gelöst!", { timeout: 15_000 })
    await expect(page.locator('nav[aria-label="Aufgaben"] [aria-current="true"]').getByRole("img", { name: "gelöst" })).toBeVisible()
    await page.reload()
    await expect(page.getByText("Gelöst", { exact: true })).toBeVisible()
  })
}

const near: [id: string, code: string, message: RegExp][] = [
  ["kino", 'alter = int(input("?"))\nif alter > 12:\n    print("Viel Spaß!")\nelse:\n    print("Leider noch nicht.")', /Vergleichszeichen/],
  ["rechnen", 'n = input("?")\nprint(n * 8)', /wiederholt statt gerechnet/],
  ["quadrat", "from turtle import *\nfor i in range(4):\n    forward(120)\n    right(180)", /hin und her/],
  ["blume", "from turtle import *\nfor i in range(8):\n    for j in range(4):\n        forward(80)\n        right(90)", /aufeinander/],
  ["rekord", "punkte = [12, 27, 9, 31, 18]\nprint(31)", /für eine andere noch nicht/],
  ["fehler", "print(", /bricht mit einem Fehler ab/],
  ["caesar", "while True:\n    x = 1", /Endet deine Schleife/],
  ["css", "<style>.karte { background: navy; border-radius: 0; padding: 9px }</style>", /nicht rund/],
  ["sql-sortieren", "SELECT name, plaetze FROM ag ORDER BY plaetze", /Reihenfolge/],
  ["sql-auswahl", "SELECT vorname FROM kinder", /Tabelle „kinder“ gibt es nicht/],
  ["sql-auswahl", "WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x FROM c) SELECT count(*) FROM c", /zu lange/],
]
for (const [id, code, message] of near) {
  test(`check explains what is missing: ${id} ${message.source}`, async ({ page }) => {
    await open(page, id)
    await editor(page).fill(code)
    await check(page)
    await expect(page.getByTestId("feedback")).toHaveText(message, { timeout: 15_000 })
  })
}

test("own ways to solve an exercise count", async ({ page }) => {
  await open(page, "quadrat")
  await editor(page).fill("import turtle\nt = turtle.Turtle()\nt.goto(50, 0)\nt.goto(50, 50)\nt.goto(0, 50)\nt.goto(0, 0)")
  await check(page)
  await expect(page.getByTestId("feedback")).toHaveText("Richtig gelöst!", { timeout: 15_000 })
})

test("a program reads input and prints", async ({ page }) => {
  await open(page, "hallo")
  await start(page)
  await output(page).getByRole("textbox").fill("Mia")
  await output(page).getByRole("button", { name: "Eingeben" }).click()
  await expect(output(page).locator("#out")).toContainText("Hallo Mia!")
  await expect(output(page).locator(".done")).toBeVisible()
})

test("endless programs can be stopped, endless output stops itself", async ({ page }) => {
  await open(page, "fehler")
  await editor(page).fill("while True:\n    x = 1\n")
  await start(page)
  await expect(output(page).locator("#out")).toBeAttached()
  await page.getByRole("button", { name: "Anhalten" }).click()
  await expect(page.locator('iframe[title="Ausgabe des Programms"]')).toHaveCount(0)
  await editor(page).fill("while True:\n    print('x' * 50)\n")
  await start(page)
  await expect(output(page).locator(".error")).toContainText("Endet deine Schleife", { timeout: 15_000 })
})

test("errors are explained and code is shown as text", async ({ page }) => {
  await open(page, "fehler")
  await editor(page).fill("print(1)\nprint(hallo)\n")
  await start(page)
  await expect(output(page).locator(".error")).toContainText("Zeile 2")
  await expect(output(page).locator(".error")).toContainText("kennt Python nicht")
  await editor(page).fill("print('</script><b>ä</b>')")
  await start(page)
  await expect(output(page).locator("#out")).toContainText("</script><b>ä</b>")
})

test("code is remembered until it is reset", async ({ page }) => {
  await open(page, "fehler")
  await editor(page).fill("# mein Code")
  await page.reload()
  await expect(editor(page)).toHaveValue("# mein Code")
  page.once("dialog", (dialog) => dialog.accept())
  await page.getByRole("button", { name: "Von vorn anfangen" }).click()
  await expect(editor(page)).toHaveValue(/sume/)
})

test("the editor indents and lets the keyboard out", async ({ page }) => {
  await open(page, "fehler")
  await editor(page).fill("")
  await page.keyboard.type("for i in x:")
  await page.keyboard.press("Enter")
  await page.keyboard.type("y")
  await expect(editor(page)).toHaveValue("for i in x:\n    y")
  await page.keyboard.press("Escape")
  await page.keyboard.press("Tab")
  await expect(editor(page)).not.toBeFocused()
})

test("a query shows its result", async ({ page }) => {
  await open(page, "sql-auswahl")
  await start(page)
  await expect(page.getByRole("region", { name: "Ergebnis der Abfrage" }).getByRole("row")).toHaveCount(11)
})
