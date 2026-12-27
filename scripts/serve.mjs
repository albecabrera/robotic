/**
 * Serves the finished site for tests, like a plain web server would.
 * Usage: node scripts/serve.mjs [folder] [base path] [port]
 */
import { createServer } from "node:http"
import { readFile, stat } from "node:fs/promises"
import { extname, join, resolve, sep } from "node:path"
import { pathToFileURL } from "node:url"

const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4", ".wasm": "application/wasm",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".pdf": "application/pdf",
}

export function serve(folder, base = "", port = 0) {
  const root = resolve(folder)
  const server = createServer(async (request, response) => {
    try {
      const path = decodeURIComponent(new URL(request.url, "http://localhost").pathname)
      if (!path.startsWith(`${base}/`)) throw new Error("outside of the base path")
      let file = resolve(join(root, path.slice(base.length)))
      if (file !== root && !file.startsWith(root + sep)) throw new Error("outside of the folder")
      if ((await stat(file)).isDirectory()) {
        if (!path.endsWith("/")) return response.writeHead(301, { Location: `${path}/` }).end()
        file = join(file, "index.html")
      }
      const data = await readFile(file)
      const type = types[extname(file)] ?? "application/octet-stream"
      const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "")
      if (!range) return response.writeHead(200, { "Content-Type": type, "Accept-Ranges": "bytes" }).end(data)
      // Safari plays videos only from servers that answer ranges.
      const from = Number(range[1])
      const to = Math.min(range[2] ? Number(range[2]) : Infinity, data.length - 1)
      response.writeHead(206, { "Content-Type": type, "Content-Range": `bytes ${from}-${to}/${data.length}` }).end(data.subarray(from, to + 1))
    } catch {
      response.writeHead(404, { "Content-Type": types[".html"] }).end(await readFile(join(root, "404.html")).catch(() => "Not found"))
    }
  })
  return new Promise((done) => server.listen(port, "127.0.0.1", () => done(server)))
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [folder = "out", base = "/robotic", port = "3222"] = process.argv.slice(2)
  serve(folder, base, Number(port)).then(() => console.log(`http://localhost:${port}${base}/`))
}
