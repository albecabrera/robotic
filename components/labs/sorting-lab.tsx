"use client"

import { useEffect, useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Pause, Play, Shuffle } from "lucide-react"
import { Choice, Figure, LabButton, labPanel } from "@/components/labs/controls"
import { sortFrames, type SortMethod } from "@/lib/labs/sorting"
import { cn } from "@/lib/utils"

const methods: { value: SortMethod; label: string; idea: string }[] = [
  { value: "bubble", label: "Bubblesort", idea: "Nachbarn vergleichen und tauschen. Der größte Wert wandert nach hinten." },
  { value: "selection", label: "Selectionsort", idea: "Den kleinsten übrigen Wert suchen und nach vorn setzen." },
  { value: "insertion", label: "Insertionsort", idea: "Einen Wert nach dem anderen an die richtige Stelle schieben, wie Karten auf der Hand." },
]

const START = [6, 3, 8, 2, 7, 4, 1, 5]

const shuffled = () => {
  const values = [...START]
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[values[i], values[j]] = [values[j], values[i]]
  }
  return values
}

export function SortingLab() {
  const [method, setMethod] = useState<SortMethod>("bubble")
  const [values, setValues] = useState(START)
  const [position, setPosition] = useState(0)
  const [playing, setPlaying] = useState(false)
  const frames = useMemo(() => sortFrames(values, method), [values, method])
  const frame = frames[position]
  const last = frames.length - 1

  useEffect(() => {
    if (!playing) return
    if (position >= last) return setPlaying(false)
    const timer = setTimeout(() => setPosition(position + 1), 700)
    return () => clearTimeout(timer)
  }, [playing, position, last])

  const restart = () => {
    setPosition(0)
    setPlaying(false)
  }
  const go = (step: number) => {
    setPlaying(false)
    setPosition(step)
  }

  return (
    <div>
      <Choice
        label="Verfahren"
        value={method}
        options={methods}
        onChange={(next) => {
          setMethod(next)
          restart()
        }}
      />
      <p className="mt-4 text-lg leading-8">{methods.find((m) => m.value === method)!.idea}</p>

      <div className={`${labPanel} mt-6`}>
        <div role="img" aria-label={`Liste: ${frame.values.join(", ")}`} className="flex h-56 items-end gap-2 sm:h-64 sm:gap-3">
          {frame.values.map((value, i) => (
            <div
              key={i}
              className={cn(
                "flex flex-1 items-start justify-center rounded-t-lg pt-1.5 text-lg font-semibold text-black transition-[height,background-color] duration-300",
                frame.active.includes(i) ? (frame.swapped ? "bg-orange-400" : "bg-amber-300") : frame.sorted.includes(i) ? "bg-green-400" : "bg-neutral-400",
              )}
              style={{ height: `${(value / 8) * 100}%`, minHeight: "2.25rem" }}
            >
              {value}
            </div>
          ))}
        </div>
        <p role={playing ? undefined : "status"} className="mt-5 min-h-14 text-lg leading-7 sm:min-h-7">{frame.text}</p>
      </div>

      <label className="sr-only" htmlFor="sort-step">Schritt</label>
      <input
        id="sort-step"
        type="range"
        min={0}
        max={last}
        value={position}
        onChange={(e) => go(Number(e.target.value))}
        className="mt-4 h-11 w-full accent-amber-300"
      />
      <div className="mt-2 flex flex-wrap gap-3">
        <LabButton primary onClick={() => (position >= last ? (setPosition(0), setPlaying(true)) : setPlaying(!playing))}>
          {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          {playing ? "Pause" : "Abspielen"}
        </LabButton>
        <LabButton onClick={() => go(position - 1)} disabled={position === 0}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Zurück
        </LabButton>
        <LabButton onClick={() => go(position + 1)} disabled={position === last}>
          Weiter
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </LabButton>
        <LabButton
          onClick={() => {
            setValues(shuffled())
            restart()
          }}
        >
          <Shuffle className="h-4 w-4" aria-hidden="true" />
          Neu mischen
        </LabButton>
      </div>

      <dl className="mt-8 grid grid-cols-3 gap-4">
        <Figure label="Schritt">{position} von {last}</Figure>
        <Figure label="Vergleiche">{frame.comparisons}</Figure>
        <Figure label="Tausche">{frame.swaps}</Figure>
      </dl>
    </div>
  )
}
