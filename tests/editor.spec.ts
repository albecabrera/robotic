import type { Page } from "@playwright/test"
import shipped from "../content/eigene-inhalte.json"
import { isSafeHref, newUnitId, parseContent, safeFileName, type CustomContent } from "../lib/custom-content"
import { expect, test } from "./fixtures"

test("only web addresses and own pages are accepted", () => {
  for (const good of ["https://example.org/a?b=1", "http://example.org", "/material/blatt.pdf", "/ueben/#css"]) expect(isSafeHref(good), good).toBe(true)
  for (const bad of ["javascript:alert(1)", " https://example.org", "//example.org", "/\\example.org", "data:text/html,x", "example.org", "https://", ""]) expect(isSafeHref(bad), bad).toBe(false)
})

test("file names and ids are safe and unique", () => {
  expect(safeFileName("Übung 1 (neu).PDF")).toBe("uebung-1-neu.pdf")
  expect(safeFileName("../../etc/passwd")).not.toMatch(/\/|\.\./)
  expect(safeFileName("blatt.pdf", ["blatt.pdf", "blatt-2.pdf"])).toBe("blatt-3.pdf")
  const content = { materials: [], units: { "5/6": [{ id: "5-6-e4" }], "7/8": [], "9/10": [] } } as unknown as CustomContent
  expect(newUnitId(content, "5/6")).toBe("5-6-e5")
  expect(newUnitId(content, "9/10")).toBe("9-10-e1")
})

test("the shipped file is valid and damage is detected", () => {
  expect(() => parseContent(shipped)).not.toThrow()
  expect(() => parseContent({})).toThrow()
  expect(() => parseContent({ ...shipped, materials: [{ topic: "web", kind: "Webseite", label: "x", href: "javascript:1" }] })).toThrow(/Adresse/)
})

/** Replaces the folder dialog by a private folder of the browser. */
const mockFolder = (page: Page, packageName = "robotic") =>
  page.addInitScript(
    async ([name, content]) => {
      const put = async (folder: FileSystemDirectoryHandle, file: string, text: string) => {
        const stream = await (await folder.getFileHandle(file, { create: true })).createWritable()
        await stream.write(text)
        await stream.close()
      }
      Object.assign(window, {
        showDirectoryPicker: async () => {
          const root = await navigator.storage.getDirectory()
          const names: string[] = []
          for await (const key of (root as unknown as { keys(): AsyncIterable<string> }).keys()) names.push(key)
          if (!names.includes("package.json")) {
            await put(root, "package.json", JSON.stringify({ name }))
            await put(await root.getDirectoryHandle("content", { create: true }), "eigene-inhalte.json", content)
            await root.getDirectoryHandle("public", { create: true })
          }
          return root
        },
      })
    },
    [packageName, JSON.stringify(shipped)],
  )

const readFile = (page: Page, path: string[]) =>
  page.evaluate(async (parts) => {
    let folder = await navigator.storage.getDirectory()
    for (const part of parts.slice(0, -1)) folder = await folder.getDirectoryHandle(part)
    return (await (await folder.getFileHandle(parts.at(-1)!)).getFile()).text()
  }, path)

const addUnit = async (page: Page, title: string) => {
  await page.getByRole("button", { name: "Einheit hinzufügen" }).click()
  await page.getByLabel("Nummer").fill("I")
  await page.getByLabel("Titel").fill(title)
  await page.getByLabel("Unterrichtsstunden").fill("8")
  await page.getByLabel(/^Lernziele/).fill("- was ein Algorithmus ist\n\n• wie man ihn aufschreibt")
  await page.getByRole("button", { name: "Übernehmen" }).click()
}

test.describe("saving", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "only Chromium can write into a folder")

  test("worksheet and unit end up in the project folder", async ({ page }) => {
    await mockFolder(page)
    await page.goto("verwaltung/")
    await addUnit(page, "Erste Algorithmen")
    await page.getByRole("button", { name: "Material hinzufügen" }).click()
    await page.getByRole("button", { name: "Übernehmen" }).click()
    await expect(page.getByRole("alert").filter({ hasText: "Der Titel fehlt." })).toBeVisible()
    await page.getByLabel("Datei", { exact: true }).setInputFiles({ name: "Übung Eins.pdf", mimeType: "application/pdf", buffer: Buffer.from("test") })
    await expect(page.getByLabel("Titel")).toHaveValue("Übung Eins")
    await page.getByRole("checkbox", { name: "I: Erste Algorithmen" }).check()
    await page.getByRole("button", { name: "Übernehmen" }).click()
    await page.getByRole("button", { name: "Im Projektordner speichern" }).click()
    await expect(page.getByText(/^Im Projektordner gespeichert/)).toBeVisible()

    expect(await readFile(page, ["public", "material", "uebung-eins.pdf"])).toBe("test")
    const saved = parseContent(JSON.parse(await readFile(page, ["content", "eigene-inhalte.json"])))
    expect(saved.materials).toEqual([{ topic: "bloecke", kind: "Datei", label: "Übung Eins", href: "/material/uebung-eins.pdf", units: ["5-6-e1"] }])
    expect(saved.units["5/6"][0]).toMatchObject({ id: "5-6-e1", hours: 8, goals: ["was ein Algorithmus ist", "wie man ihn aufschreibt"] })

    // Another round starts from the saved state and needs no question.
    await page.reload()
    await page.getByRole("button", { name: "I: Erste Algorithmen löschen" }).click({ trial: true })
    page.once("dialog", (dialog) => dialog.accept())
    await page.getByRole("button", { name: "I: Erste Algorithmen löschen" }).click()
    await page.getByRole("button", { name: "Im Projektordner speichern" }).click()
    await expect(page.getByText(/^Im Projektordner gespeichert/)).toBeVisible()
    const after = JSON.parse(await readFile(page, ["content", "eigene-inhalte.json"]))
    expect(after.units["5/6"]).toEqual([])
    expect(after.materials[0].units).toBeUndefined()
  })

  test("a wrong folder is refused and the draft survives", async ({ page }) => {
    await mockFolder(page, "something-else")
    await page.goto("verwaltung/")
    await addUnit(page, "Bleibt erhalten")
    await page.getByRole("button", { name: "Im Projektordner speichern" }).click()
    await expect(page.getByText(/Das ist nicht der Projektordner/)).toBeVisible()
    await page.reload()
    await expect(page.getByText("Dein letzter Entwurf ist wieder da.")).toBeVisible()
    await expect(page.getByText("I: Bleibt erhalten")).toBeVisible()
  })

  test("newer content in the folder is not replaced silently", async ({ page }) => {
    await mockFolder(page)
    await page.goto("verwaltung/")
    await addUnit(page, "Von zu Hause")
    await page.getByRole("button", { name: "Im Projektordner speichern" }).click()
    await expect(page.getByText(/^Im Projektordner gespeichert/)).toBeVisible()
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await addUnit(page, "Aus der Schule")
    page.once("dialog", (dialog) => dialog.dismiss())
    await page.getByRole("button", { name: "Im Projektordner speichern" }).click()
    await expect(page.getByText(/Der Projektordner ist unverändert/)).toBeVisible()
    expect(await readFile(page, ["content", "eigene-inhalte.json"])).toContain("Von zu Hause")
  })
})

test("without folder access the file is downloaded", async ({ page }) => {
  await page.addInitScript(() => Object.assign(window, { showDirectoryPicker: undefined }))
  await page.goto("verwaltung/")
  await addUnit(page, "Als Datei")
  await expect(page.getByRole("button", { name: "Im Projektordner speichern" })).toHaveCount(0)
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Herunterladen" }).click()])
  expect(file.suggestedFilename()).toBe("eigene-inhalte.json")
})

test("no login is left", async ({ page }) => {
  await page.goto("")
  await expect(page.getByRole("button", { name: /Anmelden|Abmelden/ })).toHaveCount(0)
  await expect(page.getByRole("heading", { name: "Lernen, indem du es selbst machst" })).toBeVisible()
})
