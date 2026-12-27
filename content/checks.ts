import type { Line, PythonRun } from "@/lib/python-check"

/**
 * Automatic checks, by exercise id. A check returns null when the task is
 * solved, otherwise one sentence that helps with the next step. Checks look at
 * what a program does, not at how it is written, so that own ways count.
 */
interface PythonCheck {
  /** Inputs for each run; one run without inputs when missing. */
  runs?: string[][]
  test: (runs: PythonRun[], code: string) => string | null
  /** A second program to compare with, made from the same code. */
  variant?: (code: string) => string | null
}

const length = ([x1, y1, x2, y2]: Line) => Math.hypot(x2 - x1, y2 - y1)
const near = (a: number, b: number, tolerance = 1) => Math.abs(a - b) <= tolerance
const drawn = (lines: Line[]) => lines.filter((line) => length(line) > 0.5)

function polygon(allLines: Line[], corners: number, name: string): string | null {
  const lines = drawn(allLines)
  if (lines.length < corners) return `Bisher sind es ${lines.length} von ${corners} Seiten.`
  const sides = lines.slice(0, corners)
  if (sides.some((side) => !near(length(side), length(sides[0])))) return "Die Seiten sind noch nicht gleich lang."
  const [first, last] = [sides[0], sides[corners - 1]]
  if (!near(first[0], last[2]) || !near(first[1], last[3])) return `Das ${name} ist noch nicht geschlossen. Stimmt der Winkel an den Ecken?`
  // Going forth and back would also end at the start.
  const xs = sides.map((side) => side[0]), ys = sides.map((side) => side[1])
  const width = Math.max(...xs) - Math.min(...xs), height = Math.max(...ys) - Math.min(...ys)
  if (width < 5 || height < 5) return "Die Turtle läuft hin und her. Sie muss sich an jeder Ecke drehen."
  return null
}

export const pythonChecks: Record<string, PythonCheck> = {
  hallo: {
    runs: [["Mia", "Kunst"]],
    test: ([run]) => {
      if (run.asked < 2) return "Das Programm stellt erst eine Frage. Ergänze die zweite mit input()."
      return run.output.includes("Kunst") ? null : "Die zweite Frage ist da. Benutze die Antwort jetzt in einer Ausgabe mit print()."
    },
  },
  rechnen: {
    runs: [["3"], ["7"]],
    test: ([three, seven]) => {
      if (!three.output.trim()) return "Es fehlt noch die Ausgabe mit print()."
      if (/333|888/.test(three.output)) return "Hier wird Text wiederholt statt gerechnet. Mach aus der Eingabe mit int() eine Zahl."
      return /\b24\b/.test(three.output) && /\b56\b/.test(seven.output) ? null : "Der Preis stimmt noch nicht. Bei 3 Pizzen sollten 24 Euro herauskommen."
    },
  },
  kino: {
    runs: [["11"], ["12"], ["15"]],
    test: ([eleven, twelve, fifteen]) => {
      const allowed = (run: PythonRun) => run.output.includes("Spaß") && !run.output.includes("Leider")
      if (allowed(eleven) || !eleven.output.includes("Leider")) return "Mit 11 Jahren sollte „Leider noch nicht.“ erscheinen, und sonst nichts."
      if (!allowed(twelve)) return "Mit genau 12 Jahren darf man schon hinein. Schau dir das Vergleichszeichen an."
      return allowed(fifteen) ? null : "Mit 15 Jahren sollte „Viel Spaß!“ erscheinen."
    },
  },
  dreieck: { test: ([run]) => polygon(run.lines, 3, "Dreieck") },
  quadrat: { test: ([run]) => polygon(run.lines, 4, "Quadrat") },
  haus: {
    test: ([run]) => {
      const sizes = new Map<number, number>()
      for (const line of drawn(run.lines)) {
        const size = Math.round(length(line))
        sizes.set(size, (sizes.get(size) ?? 0) + 1)
      }
      // One house has at least eight lines of the same length.
      const houses = [...sizes.values()].map((count) => Math.floor(count / 8)).filter(Boolean)
      const total = houses.reduce((sum, count) => sum + count, 0)
      if (total < 3) return total === 1 ? "Ein Haus steht. Es fehlen noch zwei." : `${total} Häuser stehen. Es sollen drei werden.`
      return houses.length >= 3 ? null : "Drei Häuser stehen. Gib jetzt jedem eine andere Größe."
    },
  },
  blume: {
    test: ([run]) => {
      const lines = drawn(run.lines)
      if (lines.length < 32) return `Bisher sind es ${Math.floor(lines.length / 4)} von 8 Quadraten.`
      const directions = new Set(lines.map(([x1, y1, x2, y2]) => Math.round(((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI + 360) % 360) % 360))
      return directions.size >= 8 ? null : "Die Quadrate liegen aufeinander. Drehe die Turtle nach jedem Quadrat."
    },
  },
  rekord: {
    // The same program has to work for another list.
    variant: (code) => (/\[\s*12\s*,\s*27\s*,\s*9\s*,\s*31\s*,\s*18\s*\]/.test(code) ? code.replace(/\[\s*12\s*,\s*27\s*,\s*9\s*,\s*31\s*,\s*18\s*\]/, "[44, 8, 15, 23, 6]") : null),
    test: ([run, other]) => {
      const numbers = (text: string) => text.match(/\d+/g) ?? []
      if (numbers(run.output).length > 1) return "Gib nur den höchsten Wert aus, nicht alle."
      if (numbers(run.output)[0] !== "31") return "Der höchste Wert in dieser Liste ist 31."
      return !other || numbers(other.output)[0] === "44" ? null : "Für diese Liste stimmt es, für eine andere noch nicht. Vergleiche die Werte, statt die Zahl hinzuschreiben."
    },
  },
  zahlenraten: {
    runs: [Array.from({ length: 20 }, (_, i) => String(i + 1))],
    test: ([run]) => {
      if (!run.output.includes("Richtig")) return "Das Programm hört auf, bevor die Zahl gefunden ist. Du brauchst eine while-Schleife."
      return new RegExp(`\\b${run.asked}\\b`).test(run.output) ? null : "Du darfst jetzt raten, bis es stimmt. Gib am Ende noch aus, wie viele Versuche es waren."
    },
  },
  fehler: { test: ([run]) => (/\b2(\.0)?\b/.test(run.output) ? null : "Es läuft, aber das Ergebnis stimmt nicht. Der Durchschnitt von 2, 3 und 1 ist 2.") },
  caesar: { test: ([run]) => (run.output.includes("INFORMATIK") ? null : "Das ergibt noch kein deutsches Wort. Steht LQIRUPDWLN bei text? Und welcher Schlüssel schiebt zurück?") },
}

const cells = (row: Element | undefined) => row?.querySelectorAll("td, th").length ?? 0

function styleRule(doc: Document, selector: string): CSSStyleDeclaration | null {
  const sheet = new CSSStyleSheet()
  sheet.replaceSync([...doc.querySelectorAll("style")].map((el) => el.textContent).join("\n"))
  const rules = [...sheet.cssRules].filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule && rule.selectorText.includes(selector))
  if (!rules.length) return null
  // Later rules win, as in the browser.
  const merged = document.createElement("div").style
  merged.cssText = rules.map((rule) => rule.style.cssText).join(";")
  return merged
}

export const htmlChecks: Record<string, (doc: Document) => string | null> = {
  webseite: (doc) => {
    const heading = doc.querySelector("h1")?.textContent?.trim()
    if (!heading || heading === "Mein Hobby") return "Schreib in <h1> eine eigene Überschrift."
    const text = [...doc.querySelectorAll("p")].map((p) => p.textContent?.trim()).filter(Boolean)
    if (!text.length || text.every((t) => t === "Hier schreibe ich etwas über mein Hobby.")) return "Ersetze den Absatz in <p> durch deinen eigenen Text."
    const points = [...doc.querySelectorAll("ul > li, ol > li")].filter((li) => li.textContent?.trim()).length
    return points >= 3 ? null : points ? `In der Liste stehen ${points} von 3 Punkten.` : "Es fehlt noch die Liste mit <ul> und <li>."
  },
  css: (doc) => {
    const style = styleRule(doc, ".karte")
    if (!style) return "Die Regel .karte { … } fehlt."
    if (!style.backgroundColor && !style.backgroundImage) return "Die Karte hat noch keine Hintergrundfarbe."
    if (!style.borderTopLeftRadius || /^0(px)?$/.test(style.borderTopLeftRadius)) return "Die Ecken sind noch nicht rund."
    return !style.paddingTop || /^0(px)?$/.test(style.paddingTop) ? "Zwischen Rand und Text fehlt noch Abstand." : null
  },
  tabelle: (doc) => {
    const rows = [...doc.querySelectorAll("tr")]
    if (!rows[0]?.textContent?.includes("Mittwoch")) return "In der Kopfzeile fehlt der Mittwoch."
    if (rows.length < 4) return "Die dritte Stunde fehlt noch."
    const short = rows.findIndex((row) => cells(row) !== cells(rows[0]))
    return short < 0 ? null : `In Zeile ${short + 1} der Tabelle passt die Anzahl der Felder nicht zur Kopfzeile.`
  },
}
