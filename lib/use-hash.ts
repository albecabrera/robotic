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
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ block: "start" })
      jumpIfStuck(id)
    }),
  )
}

/** Safari gives up smooth scrolling when the page is busy; then the target is reached without it. */
function jumpIfStuck(id: string) {
  const events = ["wheel", "touchstart", "keydown", "pointerdown"]
  const stop = new AbortController()
  // Visitors who scroll themselves meanwhile are left alone.
  for (const name of events) window.addEventListener(name, () => stop.abort(), { signal: stop.signal, passive: true })
  setTimeout(() => {
    const top = document.getElementById(id)?.getBoundingClientRect().top
    if (!stop.signal.aborted && top !== undefined && (top < 0 || top > window.innerHeight)) {
      document.getElementById(id)!.scrollIntoView({ block: "start", behavior: "instant" })
    }
    stop.abort()
  }, 1200)
}
