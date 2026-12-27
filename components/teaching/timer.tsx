"use client"

import { useEffect, useState } from "react"
import { Timer as TimerIcon, X } from "lucide-react"
import { cn } from "@/lib/utils"

const MINUTES = [5, 10, 15, 20]

/** Countdown for working time. It keeps running while slides change. */
export function Timer() {
  const [end, setEnd] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const left = end === null ? 0 : Math.max(0, Math.ceil((end - now) / 1000))
  const over = end !== null && left === 0

  useEffect(() => {
    if (end === null || over) return
    // Measured against the clock, because timers slow down in background tabs.
    const interval = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(interval)
  }, [end, over])

  if (end === null) {
    return (
      <div role="group" aria-label="Arbeitszeit starten" className="flex items-center gap-1">
        <TimerIcon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
        {MINUTES.map((minutes) => (
          <button
            key={minutes}
            type="button"
            aria-label={`${minutes} Minuten`}
            onClick={() => {
              const start = Date.now()
              setNow(start)
              setEnd(start + minutes * 60_000)
            }}
            className="min-h-11 min-w-11 rounded-full text-base hover:bg-white/15"
          >
            {minutes}
          </button>
        ))}
        <span className="text-base text-muted-foreground">Min.</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <p role="timer" className={cn("rounded-full px-4 py-1 text-2xl font-semibold tabular-nums", over ? "bg-amber-300 text-black" : left <= 60 && "text-amber-300")}>
        {over ? "Zeit ist um" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}
      </p>
      <button type="button" aria-label="Zeit beenden" onClick={() => setEnd(null)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/15">
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  )
}
