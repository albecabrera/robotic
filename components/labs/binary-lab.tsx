"use client"

import { useState } from "react"
import { Figure, LabButton, labPanel } from "@/components/labs/controls"
import { cn } from "@/lib/utils"

const PLACES = [128, 64, 32, 16, 8, 4, 2, 1]
const TARGETS = [5, 42, 13, 100, 77, 200, 255, 31]

export function BinaryLab() {
  const [value, setValue] = useState(65)
  const [target, setTarget] = useState<number | null>(null)
  const parts = PLACES.filter((place) => value & place)
  const reached = target !== null && value === target

  return (
    <div>
      <div className={labPanel}>
        <div role="group" aria-label="Acht Bits" className="grid grid-cols-4 gap-3 sm:grid-cols-8">
          {PLACES.map((place) => {
            const on = (value & place) > 0
            return (
              <button
                key={place}
                type="button"
                aria-pressed={on}
                aria-label={`Stelle ${place}`}
                onClick={() => setValue(value ^ place)}
                className={cn(
                  "flex flex-col items-center rounded-xl border py-3 transition-colors",
                  on ? "border-amber-300 bg-amber-300 text-black" : "border-white/20 hover:border-white/60",
                )}
              >
                <span className="font-mono text-4xl font-semibold">{on ? 1 : 0}</span>
                <span className={cn("mt-1 text-base tabular-nums", !on && "text-muted-foreground")}>{place}</span>
              </button>
            )
          })}
        </div>
        <p className="mt-6 min-h-7 text-lg tabular-nums">{parts.length ? `${parts.join(" + ")} = ${value}` : "Alles aus ergibt 0."}</p>
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-4">
        <Figure label="Dezimal">{value}</Figure>
        <Figure label="Hexadezimal">{value.toString(16).toUpperCase().padStart(2, "0")}</Figure>
        <Figure label="Zeichen (ASCII)">{value > 32 && value < 127 ? String.fromCharCode(value) : "–"}</Figure>
      </dl>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <LabButton primary onClick={() => setTarget(TARGETS[(TARGETS.indexOf(target ?? -1) + 1) % TARGETS.length])}>
          {target === null ? "Aufgabe stellen" : "Nächste Aufgabe"}
        </LabButton>
        <p role="status" className={cn("text-lg", reached && "font-semibold text-green-400")}>
          {target !== null && (reached ? `Richtig, das ist die ${target}!` : `Stelle die Zahl ${target} ein.`)}
        </p>
      </div>
    </div>
  )
}
