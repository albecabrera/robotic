"use client"

import { useEffect, useRef } from "react"

/** Calls back with the current URL fragment, on load and whenever it changes. */
export function useHash(onHash: (id: string) => void) {
  const callback = useRef(onHash)
  useEffect(() => {
    callback.current = onHash
  })

  useEffect(() => {
    const run = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      if (id) callback.current(id)
    }
    run()
    window.addEventListener("hashchange", run)
    return () => window.removeEventListener("hashchange", run)
  }, [])
}

/** Scrolls once the content revealed for the fragment has been laid out. */
export function scrollToId(id: string) {
  requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" })))
}
