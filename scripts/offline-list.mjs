/**
 * Runs after `next build`: writes out/offline.json with every file that the
 * button "Offline nutzen" stores on the device.
 */
import { createHash } from "node:crypto"
import { readdir, readFile, stat, writeFile } from "node:fs/promises"
import { join, relative, sep } from "node:path"

const OUT = process.argv[2] ?? "out"

const walk = async (folder) =>
  (await Promise.all((await readdir(folder, { withFileTypes: true })).map((entry) => {
    const path = join(folder, entry.name)
    return entry.isDirectory() ? walk(path) : path
  }))).flat()

const skip = (path, size) =>
  // Videos, route data that plain links never request, server settings and share images.
  /\.(mp4|txt|xml|map)$|(^|\/)\.|^(og\.jpg|offline\.json|sw\.js)$|^(404|_not-found)(\/|\.html)/.test(path) ||
  // The 3D robot of the home page (Spline) needs the internet anyway.
  (path.startsWith("_next/static/chunks/") && size > 1_500_000)

const files = []
const hash = createHash("sha256")
let bytes = 0
for (const path of (await walk(OUT)).sort()) {
  const name = relative(OUT, path).split(sep).join("/")
  const { size } = await stat(path)
  if (skip(name, size)) continue
  bytes += size
  hash.update(name).update(await readFile(path))
  // Pages are requested by their folder.
  files.push(name.replace(/(^|\/)index\.html$/, "$1"))
}

await writeFile(join(OUT, "offline.json"), JSON.stringify({ version: hash.digest("hex").slice(0, 16), bytes, files }))
console.log(`offline.json: ${files.length} files, ${(bytes / 1024 / 1024).toFixed(1)} MB`)
