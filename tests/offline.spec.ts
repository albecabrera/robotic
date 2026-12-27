import { execFileSync } from "node:child_process"
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import type { AddressInfo } from "node:net"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { serve } from "../scripts/serve.mjs"
import { exercises } from "../content/exercises"
import { expect, test } from "./fixtures"
import { test as plain } from "@playwright/test"

plain.describe("service worker with a small site", () => {
  plain.skip(({ browserName }) => browserName !== "chromium", "Playwright supports service workers in Chromium only")
  let folder: string

  plain.beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "esg-offline-"))
    const files = {
      "index.html": "<h1>Start</h1><script src=/x/_next/static/a.js></script>",
      "besucht/index.html": "<h1>Besucht</h1><script src=/x/_next/static/a.js></script><img src=/x/bild.svg>",
      "neu/index.html": "<h1>Neu</h1>",
      "404.html": "<h1>404</h1>",
      "bild.svg": "<svg xmlns='http://www.w3.org/2000/svg'/>",
      "clip.mp4": "video",
      "neu.txt": "route data",
      ".htaccess": "",
      "og.jpg": "image",
      "_next/static/a.js": "document.title = 'a'",
      "_next/static/chunks/spline.js": " ".repeat(1_600_000),
    }
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(join(folder, name)), { recursive: true })
      writeFileSync(join(folder, name), text)
    }
    copyFileSync("public/sw.js", join(folder, "sw.js"))
  })
  plain.afterEach(() => rmSync(folder, { recursive: true }))

  plain("the list holds pages and files, but nothing large or useless", () => {
    execFileSync("node", ["scripts/offline-list.mjs", folder])
    const read = () => JSON.parse(readFileSync(join(folder, "offline.json"), "utf8"))
    const list = read()
    expect(list.files.sort()).toEqual(["", "_next/static/a.js", "besucht/", "bild.svg", "neu/"])
    execFileSync("node", ["scripts/offline-list.mjs", folder])
    expect(read().version).toBe(list.version)
    writeFileSync(join(folder, "neu/index.html"), "<h1>Neuer</h1>")
    execFileSync("node", ["scripts/offline-list.mjs", folder])
    expect(read().version).not.toBe(list.version)
  })

  plain("visited pages work without a server, new versions win with one", async ({ page }) => {
    let server = await serve(folder, "/x")
    const { port } = server.address() as AddressInfo
    const stop = () => {
      server.closeAllConnections()
      return new Promise((done) => server.close(done))
    }
    const base = `http://localhost:${port}/x/`
    await page.goto(base)
    await page.evaluate(async () => {
      await navigator.serviceWorker.register("/x/sw.js", { scope: "/x/" })
      await navigator.serviceWorker.ready
      if (!navigator.serviceWorker.controller) await new Promise((done) => navigator.serviceWorker.addEventListener("controllerchange", done))
    })
    await page.goto(`${base}besucht/`)
    await expect(page).toHaveTitle("a")

    writeFileSync(join(folder, "besucht/index.html"), "<h1>Zweite Fassung</h1><script src=/x/_next/static/a.js></script>")
    await page.reload()
    await expect(page.getByRole("heading", { name: "Zweite Fassung" })).toBeVisible()

    await stop()
    await page.goto(`${base}besucht/?quelle=qr`)
    await expect(page.getByRole("heading", { name: "Zweite Fassung" })).toBeVisible()
    await expect(page).toHaveTitle("a")
    await page.goto(`${base}neu/`)
    await expect(page.getByRole("heading", { name: "Keine Verbindung" })).toBeVisible()

    server = await serve(folder, "/x", port)
    await page.goto(`${base}neu/`)
    await expect(page.getByRole("heading", { name: "Neu" })).toBeVisible()
    await stop()
  })
})

test.describe("finished site", () => {
  test.skip(({ browserName }) => !process.env.BASE_URL || browserName !== "chromium", "needs a build, see .github/workflows/test.yml")

  test("everything works offline after one click", async ({ page, context }) => {
    test.slow()
    await page.goto("lernpfade/")
    await page.getByRole("button", { name: /Offline nutzen/ }).click()
    await expect(page.getByText(/funktionieren auf diesem Gerät ohne Internet/)).toBeVisible({ timeout: 60_000 })
    await context.setOffline(true)
    for (const id of ["hallo", "quadrat", "sql-auswahl"]) {
      const exercise = exercises.find((e) => e.id === id)!
      await page.goto(`ueben/?${id}#${id}`)
      await page.getByRole("textbox", { name: /^Code:/ }).fill(exercise.solution)
      await page.getByRole("button", { name: "Lösung prüfen" }).click()
      await expect(page.getByTestId("feedback")).toContainText("Richtig")
    }
    for (const path of ["labor/automaten/", "lernpfade/python/", "familien/tr/"]) {
      await page.goto(path)
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
      await expect(page.getByRole("heading", { name: "Keine Verbindung" })).toHaveCount(0)
    }
  })

  test("the app description is complete", async ({ page, request }) => {
    await page.goto("")
    const href = await page.locator("link[rel=manifest]").getAttribute("href")
    const manifest = await (await request.get(new URL(href!, page.url()).href)).json()
    for (const { src } of [...manifest.icons, { src: manifest.start_url }]) {
      expect((await request.get(new URL(src, page.url()).href)).status(), src).toBe(200)
    }
  })
})
