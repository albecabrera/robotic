"use client"

import { useEffect, useState } from "react"
import { CloudDownload } from "lucide-react"
import { offlineList, offlineSupported, removeOffline, storedVersion, storeOffline } from "@/lib/offline"

type State = "hidden" | "available" | "outdated" | "stored" | "failed" | number

/** Stores the whole learning area on the device. A number is the share already loaded. */
export function OfflineButton() {
  const [state, setState] = useState<State>("hidden")
  const [size, setSize] = useState("")

  useEffect(() => {
    if (!offlineSupported()) return
    const check = async () => {
      const stored = await storedVersion()
      if (stored && !navigator.onLine) return setState("stored")
      try {
        const list = await offlineList()
        setSize(`${Math.max(1, Math.round(list.bytes / 1024 / 1024))} MB`)
        setState(!stored ? "available" : stored === list.version ? "stored" : "outdated")
      } catch {
        // No connection: say so only if the content is really there.
        if (stored) setState("stored")
      }
    }
    check()
  }, [])

  if (state === "hidden") return null

  const start = async () => {
    setState(0)
    try {
      await storeOffline(await offlineList(), setState)
      setState("stored")
    } catch {
      setState("failed")
    }
  }

  const loading = typeof state === "number"
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 print:hidden">
      {state !== "stored" && (
        <button
          type="button"
          onClick={start}
          disabled={loading}
          className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-5 text-base font-medium transition-colors hover:border-white/60 disabled:opacity-60"
        >
          <CloudDownload className="h-5 w-5" aria-hidden="true" />
          {state === "outdated" ? "Offline-Version aktualisieren" : `Offline nutzen (${size})`}
        </button>
      )}
      {loading && <progress aria-label="Wird gespeichert" value={state} className="h-2 w-40 accent-white" />}
      <p role="status" className="text-base text-muted-foreground">
        {state === "stored" && "Alle Lernpfade, Übungen und Labore funktionieren auf diesem Gerät ohne Internet."}
        {state === "failed" && "Das hat nicht geklappt. Prüfe die Verbindung und versuch es noch einmal."}
      </p>
      {state === "stored" && (
        <button type="button" onClick={() => removeOffline().then(() => setState("available"))} className="min-h-11 text-base text-muted-foreground underline underline-offset-4 hover:text-foreground">
          Vom Gerät löschen
        </button>
      )}
    </div>
  )
}
