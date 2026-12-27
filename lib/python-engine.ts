import { url } from "@/lib/url"

let engine: Promise<string> | null = null

/**
 * Source of Skulpt, ready to be written into a page. The page of the program
 * has no origin (see python-frame.ts), so it could not load the files itself
 * while the device is offline.
 */
export function loadPythonEngine(): Promise<string> {
  engine ??= Promise.all(
    ["skulpt.min.js", "skulpt-stdlib.js"].map(async (file) => {
      const response = await fetch(url(`/vendor/skulpt/${file}`))
      if (!response.ok) throw new Error(`${file}: ${response.status}`)
      const source = await response.text()
      return `<script>${source.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--")}</script>`
    }),
  ).then((scripts) => scripts.join(""))
  engine.catch(() => {
    // Try again next time instead of remembering the failure.
    engine = null
  })
  return engine
}
