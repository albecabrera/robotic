"use client"

import { useSyncExternalStore } from "react"

/**
 * Remembers solved items on this device only. Ids carry their kind, for
 * example "aufgabe:caesar", so an exercise counts wherever it was solved.
 */
const KEY = "esg-informatik-fortschritt"
const NOTHING: ReadonlySet<string> = new Set()

let done: ReadonlySet<string> | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

function read(): ReadonlySet<string> {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]")
    return new Set(Array.isArray(stored) ? stored.filter((id) => typeof id === "string") : [])
  } catch {
    // Storage can be blocked or damaged; progress then lasts for this visit only.
    return new Set()
  }
}

function write(next: ReadonlySet<string>) {
  done = next
  try {
    if (next.size) localStorage.setItem(KEY, JSON.stringify([...next]))
    else localStorage.removeItem(KEY)
  } catch {
    // See above.
  }
  notify()
}

function subscribe(listener: () => void) {
  // Another tab may have solved something in the meantime.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return
    done = read()
    listener()
  }
  listeners.add(listener)
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

/** Progress outside of rendering; the first render never knows it yet. */
export const currentProgress = () => (done ??= read())

export const useProgress = () => useSyncExternalStore(subscribe, currentProgress, () => NOTHING)

export function markDone(id: string) {
  // Read again first, so that progress from another tab is not lost.
  const latest = done && typeof localStorage !== "undefined" ? new Set([...done, ...read()]) : new Set(currentProgress())
  if (latest.has(id) && done?.has(id)) return
  latest.add(id)
  write(latest)
}

export const resetProgress = (ids: string[]) => write(new Set([...currentProgress()].filter((id) => !ids.includes(id))))

export const exerciseKey = (id: string) => `aufgabe:${id}`
export const quizKey = (id: string) => `frage:${id}`
