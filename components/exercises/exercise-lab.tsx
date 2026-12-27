"use client"

import { useState } from "react"
import { Check } from "lucide-react"
import { Workspace } from "@/components/exercises/workspace"
import { exercises, languageLabel, type Exercise } from "@/content/exercises"
import { exerciseKey, useProgress } from "@/lib/progress"
import { cn } from "@/lib/utils"
import { useHash } from "@/lib/use-hash"

const groups = (Object.keys(languageLabel) as Exercise["language"][]).map((language) => ({
  label: languageLabel[language],
  items: exercises.filter((e) => e.language === language),
}))

export function ExerciseLab() {
  const [id, setId] = useState(exercises[0].id)
  const exercise = exercises.find((e) => e.id === id) ?? exercises[0]
  const progress = useProgress()

  useHash((hash) => {
    if (exercises.some((e) => e.id === hash)) setId(hash)
  })

  const select = (next: string) => {
    setId(next)
    history.replaceState(history.state, "", `#${next}`)
  }

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-12">
      <div className="lg:hidden">
        <label htmlFor="aufgabe" className="text-base font-medium">Aufgabe auswählen</label>
        <select
          id="aufgabe"
          value={id}
          onChange={(e) => select(e.target.value)}
          className="mt-2 block min-h-12 w-full rounded-xl border border-white/20 bg-card px-3 text-base"
        >
          {groups.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.items.map((e) => (
                <option key={e.id} value={e.id}>{e.title}{progress.has(exerciseKey(e.id)) && " (gelöst)"}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      <nav aria-label="Aufgaben" className="hidden space-y-8 lg:block">
        {groups.map((group) => (
          <div key={group.label}>
            <h2 className="text-lg font-semibold">{group.label}</h2>
            <ul className="mt-2 space-y-1">
              {group.items.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => select(e.id)}
                    aria-current={e.id === id ? "true" : undefined}
                    className={cn(
                      "flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-base transition-colors",
                      e.id === id ? "bg-primary font-medium text-primary-foreground" : "text-neutral-300 hover:bg-white/10",
                    )}
                  >
                    {e.title}
                    {progress.has(exerciseKey(e.id)) && <Check className="h-4 w-4 shrink-0" role="img" aria-label="gelöst" />}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="min-w-0">
        <h2 className="heading-2">{exercise.title}</h2>
        <Workspace key={exercise.id} exercise={exercise} />
      </div>
    </div>
  )
}
