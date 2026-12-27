"use client"

import { useEffect, useRef, useState } from "react"
import { Play, RotateCcw, Square } from "lucide-react"
import { pythonFrame } from "@/components/exercises/python-frame"
import { exercises, type Exercise } from "@/content/exercises"
import { cn } from "@/lib/utils"
import { useHash } from "@/lib/use-hash"

const storageKey = (id: string) => `esg-informatik-code-${id}`

const groups = [
  { label: "Python", items: exercises.filter((e) => e.language === "python") },
  { label: "HTML und CSS", items: exercises.filter((e) => e.language === "html") },
]

const buttonClass = "inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-base font-medium transition-colors"

function CodeEditor({ value, onChange, label }: { value: string; onChange: (code: string) => void; label: string }) {
  // Escape lets keyboard users leave the field with Tab.
  const tabLeaves = useRef(false)

  return (
    <>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => (tabLeaves.current = false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") tabLeaves.current = true
          const field = e.currentTarget
          const line = field.value.slice(field.value.lastIndexOf("\n", field.selectionStart - 1) + 1, field.selectionStart)
          let insert = ""
          if (e.key === "Tab" && !e.shiftKey && !tabLeaves.current) insert = "    "
          if (e.key === "Enter" && !e.metaKey && !e.ctrlKey) {
            insert = "\n" + (line.match(/^ */)?.[0] ?? "") + (line.trimEnd().endsWith(":") ? "    " : "")
          }
          if (!insert) return
          e.preventDefault()
          // insertText keeps the browser's undo history, unlike setting the value.
          document.execCommand("insertText", false, insert)
        }}
        aria-label={label}
        aria-describedby="editor-hinweis"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        wrap="off"
        className="block h-[24rem] w-full resize-y rounded-xl border border-white/20 bg-black p-4 font-mono text-base leading-7 text-neutral-100"
      />
      <p id="editor-hinweis" className="mt-2 text-sm text-muted-foreground">
        Mit Esc und danach Tab verlässt du das Feld. Dein Code bleibt auf diesem Gerät gespeichert.
      </p>
    </>
  )
}

function Workspace({ exercise }: { exercise: Exercise }) {
  const [code, setCode] = useState(exercise.starter)
  const [run, setRun] = useState<{ id: number; page: string } | null>(null)
  const isPython = exercise.language === "python"

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey(exercise.id))
      if (saved !== null) setCode(saved)
    } catch {
      // Storage can be blocked; the code then lasts for this visit only.
    }
  }, [exercise.id])

  const update = (next: string) => {
    setCode(next)
    try {
      if (next === exercise.starter) localStorage.removeItem(storageKey(exercise.id))
      else localStorage.setItem(storageKey(exercise.id), next)
    } catch {
      // See above.
    }
  }

  return (
    <div>
      <h2 className="heading-2">{exercise.title}</h2>
      <p className="mt-1 text-base text-muted-foreground">{exercise.level}</p>
      <p className="mt-4 max-w-3xl text-lg leading-8">{exercise.task}</p>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="min-w-0">
          <CodeEditor value={code} onChange={update} label={`Code: ${exercise.title}`} />
        </div>
        <div className="min-w-0">
          {isPython ? (
            run ? (
              <iframe
                key={run.id}
                title="Ausgabe des Programms"
                sandbox="allow-scripts"
                srcDoc={run.page}
                className="block h-[24rem] w-full rounded-xl border border-white/20 bg-black"
              />
            ) : (
              <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-white/20 p-6 text-center text-base text-muted-foreground xl:h-[24rem]">
                Starte dein Programm, dann erscheint hier das Ergebnis.
              </div>
            )
          ) : (
            <iframe
              title="Vorschau der Webseite"
              sandbox=""
              srcDoc={`<!doctype html><html lang="de"><meta charset="utf-8">${code}`}
              className="block h-[24rem] w-full rounded-xl border border-white/20 bg-white"
            />
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        {isPython && (
          <button
            type="button"
            onClick={() => setRun({ id: (run?.id ?? 0) + 1, page: pythonFrame(code, !!exercise.turtle) })}
            className={cn(buttonClass, "border-primary bg-primary text-primary-foreground hover:bg-primary/85")}
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            Starten
          </button>
        )}
        {run && (
          <button type="button" onClick={() => setRun(null)} className={cn(buttonClass, "border-white/20 hover:border-white/60")}>
            <Square className="h-4 w-4" aria-hidden="true" />
            Anhalten
          </button>
        )}
        {code !== exercise.starter && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Deinen Code verwerfen und von vorn anfangen?")) update(exercise.starter)
            }}
            className={cn(buttonClass, "border-white/20 hover:border-white/60")}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Von vorn anfangen
          </button>
        )}
      </div>

      <div className="mt-8 max-w-3xl border-b border-border">
        <details className="border-t border-border">
          <summary className="min-h-12 cursor-pointer py-3 text-lg font-medium">Tipp anzeigen</summary>
          <p className="pb-5 text-base leading-7">{exercise.hint}</p>
        </details>
        <details className="border-t border-border">
          <summary className="min-h-12 cursor-pointer py-3 text-lg font-medium">Lösung anzeigen</summary>
          <p className="text-base leading-7 text-muted-foreground">So kann es aussehen. Oft gibt es mehrere richtige Wege.</p>
          <pre className="mb-5 mt-3 overflow-x-auto rounded-xl bg-black p-4 font-mono text-base leading-7">{exercise.solution}</pre>
        </details>
      </div>
    </div>
  )
}

export function ExerciseLab() {
  const [id, setId] = useState(exercises[0].id)
  const exercise = exercises.find((e) => e.id === id) ?? exercises[0]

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
                <option key={e.id} value={e.id}>{e.title}</option>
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
                      "min-h-11 w-full rounded-lg px-3 py-2 text-left text-base transition-colors",
                      e.id === id ? "bg-primary font-medium text-primary-foreground" : "text-neutral-300 hover:bg-white/10",
                    )}
                  >
                    {e.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="min-w-0">
        <Workspace key={exercise.id} exercise={exercise} />
      </div>
    </div>
  )
}
