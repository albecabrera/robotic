import { accepts, presets, resize } from "../lib/labs/automaton"
import { shift } from "../lib/labs/caesar"
import { sortFrames, type SortMethod } from "../lib/labs/sorting"
import { expect, test } from "./fixtures"

test("every sorting method sorts and marks everything as sorted", () => {
  for (const method of ["bubble", "selection", "insertion"] as SortMethod[]) {
    for (const list of [[6, 3, 8, 2, 7, 4, 1, 5], [1, 2, 3], [3, 2, 1], [2, 2, 1], [1]]) {
      const last = sortFrames(list, method).at(-1)!
      expect(last.values, method).toEqual([...list].sort((a, b) => a - b))
      expect(last.sorted).toHaveLength(list.length)
    }
  }
  // An ordered list needs one pass and no exchange.
  expect(sortFrames([1, 2, 3, 4], "bubble").at(-1)).toMatchObject({ comparisons: 3, swaps: 0 })
})

test("values marked as sorted never move again", () => {
  for (const method of ["bubble", "selection"] as SortMethod[]) {
    const frames = sortFrames([6, 3, 8, 2, 7, 4, 1, 5], method)
    for (const frame of frames) for (const i of frame.sorted) expect(frame.values[i]).toBe(i + 1)
  }
})

test("Caesar shifts both ways and keeps other characters", () => {
  expect(shift("Hallo, Welt!", 3)).toBe("KDOOR, ZHOW!")
  expect(shift(shift("Übung macht Spaß", 7), -7)).toBe("UEBUNG MACHT SPASS")
  expect(shift("XYZ", 3)).toBe("ABC")
})

test("example automata accept what their name says", () => {
  const [endsWithB, evenA, containsAba] = presets.map((p) => p.automaton)
  const words = ["", "a", "b", "ab", "aba", "abba", "aabab", "bbb", "babab", "aab"]
  for (const word of words) {
    expect(accepts(endsWithB, word), word).toBe(word.endsWith("b"))
    expect(accepts(evenA, word), word).toBe([...word].filter((c) => c === "a").length % 2 === 0)
    expect(accepts(containsAba, word), word).toBe(word.includes("aba"))
  }
  expect(resize(containsAba, 2).next.flat().every((target) => target < 2)).toBe(true)
})

test("binary lab", async ({ page }) => {
  await page.goto("labor/binaer/")
  await page.getByRole("button", { name: "Aufgabe stellen" }).click()
  await expect(page.getByText("Stelle die Zahl 5 ein.")).toBeVisible()
  for (const place of [64, 4]) await page.getByRole("button", { name: `Stelle ${place}`, exact: true }).click()
  await expect(page.getByText("Richtig, das ist die 5!")).toBeVisible()
})

test("Caesar lab encrypts and cracks", async ({ page }) => {
  await page.goto("labor/caesar/")
  await page.getByLabel("Deine Nachricht").fill("Hallo")
  await expect(page.locator("output")).toHaveText("KDOOR")
  await page.getByRole("button", { name: "Knacken" }).click()
  await expect(page.getByText("HAPPY DER COMPUTER IST AN")).toBeVisible()
})

test("sorting lab steps, plays and restarts", async ({ page }) => {
  await page.goto("labor/sortieren/")
  await page.getByRole("button", { name: "Weiter" }).click()
  await expect(page.getByText("6 ist größer als 3: tauschen.")).toBeVisible()
  await page.getByLabel("Schritt").press("End")
  await expect(page.getByRole("img", { name: "Liste: 1, 2, 3, 4, 5, 6, 7, 8" })).toBeVisible()
  await page.getByRole("button", { name: "Selectionsort" }).click()
  await expect(page.getByText("So liegt die Liste am Anfang.")).toBeVisible()
  await page.getByRole("button", { name: "Abspielen" }).click()
  await expect(page.getByText("3 ist kleiner als 6: neuer kleinster Wert.")).toBeVisible()
})

test("automaton lab reads a word and can be rebuilt", async ({ page }) => {
  await page.goto("labor/automaten/")
  await page.getByLabel("Wort aus a und b").fill("aXb")
  await expect(page.getByLabel("Wort aus a und b")).toHaveValue("ab")
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "Nächstes Zeichen" }).click()
  await expect(page.getByText("Wort akzeptiert")).toBeVisible()
  await page.getByLabel("Zustand 1 ist Endzustand").uncheck()
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "Nächstes Zeichen" }).click()
  await expect(page.getByText("Wort nicht akzeptiert")).toBeVisible()
  await page.getByRole("button", { name: "Zustand hinzufügen" }).click()
  await expect(page.getByRole("img", { name: /Automat mit 3 Zuständen/ })).toBeVisible()
})

test("SQL lab runs every example", async ({ page }) => {
  await page.goto("labor/sql/")
  const result = page.getByRole("region", { name: "Ergebnis der Abfrage" })
  for (const [name, text] of [["Alle AGs", "Robotik"], ["Durchschnitt", "10a"], ["Wer macht keine AG?", "Hugo"], ["Freie Plätze", "frei"]]) {
    await page.getByRole("button", { name }).click()
    await page.getByRole("button", { name: "Ausführen" }).click()
    await expect(result).toContainText(text)
  }
})
