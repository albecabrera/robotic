/* Service worker: keeps visited pages usable without a connection. */
const PAGES = "esg-seiten"
const STATIC = "esg-dateien"
// Filled by the button "Offline nutzen" (lib/offline.ts).
const OFFLINE = "esg-offline"
const CACHES = [PAGES, STATIC, OFFLINE]

const root = new URL("./", self.location.href)

self.addEventListener("install", () => self.skipWaiting())

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Other sites on the same host have their own caches.
      const old = (await caches.keys()).filter((name) => name.startsWith("esg-") && !CACHES.includes(name))
      await Promise.all(old.map((name) => caches.delete(name)))
      await self.clients.claim()
    })(),
  )
})

const stored = async (request) => {
  for (const name of [PAGES, STATIC, OFFLINE]) {
    const response = await (await caches.open(name)).match(request, { ignoreSearch: true, ignoreVary: true })
    if (response) return response
  }
}

const keep = async (name, request, response) => {
  // Only complete answers from this site; a full disk must not break the page.
  if (response.ok && response.status === 200 && response.type === "basic" && !response.redirected) {
    const copy = response.clone()
    await (await caches.open(name)).put(request, copy).catch(() => {})
  }
  return response
}

const offlinePage = () =>
  new Response(
    `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Keine Verbindung</title>
<body style="margin:0;min-height:100vh;display:grid;place-content:center;gap:1rem;padding:2rem;background:#0a0a0a;color:#fafafa;font:1.25rem/1.6 system-ui">
<h1 style="margin:0">Keine Verbindung</h1><p style="margin:0">Diese Seite ist nicht auf dem Gerät gespeichert.</p>
<p style="margin:0"><a style="color:inherit" href="${root.pathname}">Zur Startseite</a></p>`,
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } },
  )

/** Always the newest version; the stored one only when the network fails or hangs. */
async function page(event) {
  const network = fetch(event.request).then((response) => keep(PAGES, event.request, response))
  event.waitUntil(network.catch(() => {}))
  const slow = new Promise((resolve) => setTimeout(resolve, 4000)).then(() => stored(event.request)).then((hit) => hit ?? network)
  try {
    return await Promise.race([network, slow])
  } catch {
    return (await stored(event.request)) ?? offlinePage()
  }
}

/** Names with a content hash never change. */
async function hashed(request) {
  return (await stored(request)) ?? keep(STATIC, request, await fetch(request))
}

/** Stored version at once, new version for the next time. */
async function file(event) {
  const network = fetch(event.request).then((response) => keep(STATIC, event.request, response))
  const hit = await stored(event.request)
  if (!hit) return network
  event.waitUntil(network.catch(() => {}))
  return hit
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  const address = new URL(request.url)
  if (request.method !== "GET" || address.origin !== root.origin || !address.pathname.startsWith(root.pathname)) return
  // Videos are large and requested in pieces; the still image is enough offline.
  if (request.headers.has("range") || address.pathname.endsWith(".mp4")) return
  const path = address.pathname.slice(root.pathname.length)
  if (path === "offline.json") return
  if (request.mode === "navigate") event.respondWith(page(event))
  else if (path.startsWith("_next/static/")) event.respondWith(hashed(request))
  else event.respondWith(file(event))
})
