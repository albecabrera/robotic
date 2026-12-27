import { url } from "@/lib/url"

const CACHE = "esg-offline"
const VERSION_KEY = "esg-informatik-offline"

interface OfflineList {
  version: string
  bytes: number
  files: string[]
}

// The development server changes its files all the time; caching them would only confuse.
export const offlineSupported = () => process.env.NODE_ENV === "production" && "serviceWorker" in navigator && "caches" in window

export const registerWorker = () => navigator.serviceWorker.register(url("/sw.js"), { scope: url("/") })

export async function offlineList(): Promise<OfflineList> {
  const response = await fetch(url("/offline.json"), { cache: "no-cache" })
  if (!response.ok) throw new Error(`offline.json: ${response.status}`)
  return response.json()
}

export const storedVersion = async () => {
  try {
    return (await caches.has(CACHE)) ? localStorage.getItem(VERSION_KEY) : null
  } catch {
    return null
  }
}

/** Stores all pages, exercises and labs; safe to repeat after an interruption. */
export async function storeOffline(list: OfflineList, onProgress: (share: number) => void) {
  await registerWorker()
  const cache = await caches.open(CACHE)
  const wanted = new Set(list.files.map((file) => new URL(url(`/${file}`), location.origin).href))
  const queue = [...wanted]
  let done = 0

  const worker = async () => {
    for (let address = queue.pop(); address; address = queue.pop()) {
      // Files with a hash in their name are the same as last time.
      if (!address.includes("/_next/static/") || !(await cache.match(address))) {
        const response = await fetch(address, { cache: "no-cache" })
        if (!response.ok) throw new Error(`${address}: ${response.status}`)
        await cache.put(address, response)
      }
      onProgress(++done / wanted.size)
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker))

  // Only now, so that an interrupted update keeps the old version complete.
  for (const request of await cache.keys()) if (!wanted.has(request.url)) await cache.delete(request)
  localStorage.setItem(VERSION_KEY, list.version)
  // Asks the browser not to clear the files when space runs low; it may refuse.
  await navigator.storage?.persist?.().catch(() => false)
}

export async function removeOffline() {
  await caches.delete(CACHE)
  localStorage.removeItem(VERSION_KEY)
}
