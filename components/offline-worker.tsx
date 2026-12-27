"use client"

import { useEffect } from "react"
import { offlineSupported, registerWorker } from "@/lib/offline"

/** Makes the site installable and keeps visited pages for later. */
export function OfflineWorker() {
  useEffect(() => {
    if (offlineSupported()) registerWorker().catch(() => {})
  }, [])
  return null
}
