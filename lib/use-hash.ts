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

/** Browsers may give up smooth scrolling when the page is busy; then the target is reached without it. */
function jumpIfStuck(id: string) {
  const stop = new AbortController()
  // Visitors who scroll themselves meanwhile are left alone.
  for (const name of ["wheel", "touchstart", "keydown", "pointerdown"]) {
    window.addEventListener(name, () => stop.abort(), { signal: stop.signal, passive: true })
  }
  let last: number | undefined
  let checks = 0
  const timer = setInterval(() => {
    const target = document.getElementById(id)
    if (stop.signal.aborted || !target || ++checks > 10) {
      clearInterval(timer)
      stop.abort()
      return
    }
    const { top } = target.getBoundingClientRect()
    // Only judge the position once the page has stopped moving.
    if (top === last) {
      if (top < 0 || top > window.innerHeight) target.scrollIntoView({ block: "start", behavior: "instant" })
      stop.abort()
    }
    last = top
  }, 400)
}
