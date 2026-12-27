import { search } from "../content/search-index"
import { test as plain } from "@playwright/test"
import { expect, test } from "./fixtures"

const pages = ["", "lehrplaene/", "ueben/", "lernpfade/", "lernpfade/python/", "labor/", "labor/automaten/", "unterricht/", "arbeitsblatt/", "familien/", "familien/ar/", "verwaltung/"]

test("search finds what people look for", () => {
  const cases = {
    Noten: "Fragen", verschlusselung: "Lehrpläne", KI: "Lehrpläne", "Klasse 7": "Lehrpläne", Oberstufe: "Fragen", Datenschutz: "Fragen",
    Bubblesort: "Labor", Binär: "Labor", Arbeitsblatt: "Für Lehrkräfte", Beamer: "Für Lehrkräfte", Türkçe: "Familien", Englisch: "Familien", Python: "Lernpfade", SQL: "Übungen",
  }
  for (const [query, group] of Object.entries(cases)) expect(search(query).map((entry) => entry.group), query).toContain(group)
  expect(search("xyzzy")).toEqual([])
})

test("search dialog: keyboard and hidden results", async ({ page }) => {
  await page.goto("")
  await page.locator("#inicio").getByRole("button", { name: "Klasse 7/8" }).click()
  await page.keyboard.press("ControlOrMeta+k")
  const dialog = page.getByRole("dialog")
  await dialog.locator("input").fill("schul-datenbank")
  await expect(dialog.getByRole("heading", { name: "Projekte" })).toBeVisible()
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(dialog).toBeHidden()
  // The project belongs to another grade, so the filter has to give way.
  await expect(page.locator("#projekt-datenbank")).toBeInViewport()
})

test("curriculum: direct link, hours bar, teacher part", async ({ page }) => {
  await page.goto("lehrplaene/#uv-9-10-3")
  await expect(page.locator("#uv-9-10-3")).toHaveAttribute("open", "")
  await expect(page.locator("#uv-9-10-3").getByRole("link", { name: /Python: die ersten Programme/ })).toBeVisible()
  await page.getByRole("tab", { name: "Klasse 7/8" }).click()
  await expect(page.getByText("6 Unterrichtseinheiten, zusammen etwa 101 Stunden")).toBeVisible()
  await page.getByRole("link", { name: /^IV: Daten und Versch/ }).click()
  const unit = page.locator("#uv-7-8-4")
  await unit.getByText("Für Lehrkräfte").click()
  await expect(unit.getByText("Übergeordnete Kompetenzerwartungen")).toBeVisible()
  await expect(unit).toHaveAttribute("open", "")
  await expect(page.locator('header [aria-current="page"]').first()).toHaveText("Lehrpläne")
})

test("a frequently asked question opens from its link", async ({ page }) => {
  await page.goto("")
  await page.locator("#einstieg").getByRole("link", { name: "Verstehen, wie bewertet wird" }).click()
  await expect(page.locator("#frage-bewertung")).toHaveAttribute("open", "")
  await expect(page.locator("#frage-bewertung")).toBeInViewport()
})

test("gallery opens, moves on and closes", async ({ page }) => {
  await page.goto("")
  await page.getByRole("button", { name: /Stadtlandschaft mit Kirche.*vergrößern/ }).click()
  const image = page.locator(".fixed img")
  await expect(image).toBeVisible()
  const first = await image.getAttribute("src")
  await page.keyboard.press("ArrowRight")
  await expect(image).not.toHaveAttribute("src", first!)
  await page.keyboard.press("Escape")
  await expect(image).toHaveCount(0)
})

// Without the check for console errors: the browser reports the missing page.
plain("an unknown page answers in German", async ({ page }) => {
  await page.goto("gibt-es-nicht/")
  await expect(page.getByRole("heading", { name: "Seite nicht gefunden" })).toBeVisible()
})

test("internal links and anchors lead somewhere", async ({ page, request, browserName }) => {
  test.skip(browserName !== "chromium", "the same in every browser")
  test.slow()
  const targets = new Set<string>()
  for (const path of pages) {
    await page.goto(path)
    for (const href of await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => (a as HTMLAnchorElement).href))) {
      if (new URL(href).origin === new URL(page.url()).origin) targets.add(href)
    }
  }
  const documents = new Map<string, Promise<string>>()
  const load = async (address: string) => {
    const response = await request.get(address)
    expect(response.status(), address).toBe(200)
    return response.text()
  }
  for (const target of targets) {
    const { origin, pathname, hash } = new URL(target)
    const address = origin + pathname
    if (!documents.has(address)) documents.set(address, load(address))
    const html = await documents.get(address)!
    // Exercises, worksheets, lessons and path steps are opened by script and checked elsewhere.
    if (hash && !/\/(ueben|arbeitsblatt|unterricht|lernpfade\/[^/]+)\/$/.test(pathname)) expect(html.includes(`id="${decodeURIComponent(hash.slice(1))}"`), target).toBe(true)
  }
})

test("no page is wider than a phone; one main heading each", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  for (const path of pages) {
    await page.goto(path)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
    await expect(page.locator("h1"), path).toHaveCount(1)
  }
  await page.goto("")
  await page.getByRole("button", { name: "Menü öffnen" }).click()
  await page.locator("header nav").last().getByRole("link", { name: "Labor" }).click()
  await expect(page).toHaveURL(/labor\/$/)
})

test("home page: images load and everything appears when it is reached", async ({ page }) => {
  await page.goto("")
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y)
    await page.waitForTimeout(120)
  }
  await expect.poll(() => page.evaluate(() => [...document.images].filter((i) => i.getClientRects().length && !(i.complete && i.naturalWidth)).map((i) => i.src))).toEqual([])
  // A slow computer may pass a section before it reacts, so each one that is still hidden gets a visit.
  const nextHidden = () =>
    page.evaluate(() => {
      const hidden = [...document.querySelectorAll("main [style*=opacity]:not(svg *)")].find((e) => e.getClientRects().length && Number(getComputedStyle(e).opacity) < 0.99)
      hidden?.scrollIntoView({ block: "center", behavior: "instant" })
      return hidden ? `${hidden.tagName} ${hidden.textContent?.slice(0, 40)}` : null
    })
  await expect.poll(nextHidden, { timeout: 15_000 }).toBeNull()
})

test("using the page elsewhere does not start the 3D robot", async ({ page }) => {
  let scenes = 0
  // Starting it blocks the page for seconds, which also interrupts scrolling.
  await page.route(/splinecode/, (route) => {
    scenes++
    return route.abort()
  })
  await page.goto("")
  await page.locator("#einstieg").getByRole("link", { name: "Verstehen, wie bewertet wird" }).click()
  await expect(page.locator("#frage-bewertung")).toBeInViewport()
  await page.waitForTimeout(1500)
  expect(scenes).toBe(0)
})
