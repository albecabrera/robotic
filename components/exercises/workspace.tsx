"use client"

import { useEffect, useRef, useState } from "react"
import { CircleCheck, Play, Printer, RotateCcw, Square } from "lucide-react"
import { CodeEditor } from "@/components/exercises/code-editor"
import { pythonFrame } from "@/components/exercises/python-frame"
import { SchemaOverview, SqlResultView } from "@/components/exercises/sql-result"
import type { Exercise } from "@/content/exercises"
import type { CheckResult } from "@/lib/check-exercise"
import { exerciseKey, markDone, useProgress } from "@/lib/progress"
import { loadPythonEngine } from "@/lib/python-engine"
import { runSql, type SqlResult } from "@/lib/sql"
import { url } from "@/lib/url"
import { cn } from "@/lib/utils"

const storageKey = (id: string) => `esg-informatik-code-${id}`

const buttonClass = "inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-base font-medium transition-colors disabled:opacity-60"
const quietButton = cn(buttonClass, "border-white/20 hover:border-white/60")
const outputClass = "h-[24rem] w-full rounded-xl border border-white/20"

type Output =
  | { kind: "loading" }
  | { kind: "error"; text: string }
  | { kind: "python"; id: number; page: string }
  | { kind: "sql"; result: SqlResult }

function OutputPanel({ output }: { output: Output | null }) {
  if (output?.kind === "python") {
    return (
      <iframe
        key={output.id}
        title="Ausgabe des Programms"
        sandbox="allow-scripts"
        srcDoc={output.page}
        className={cn(outputClass, "block bg-black")}
      />
    )
  }
  if (output?.kind === "sql") {
    return (
      <div role="region" aria-label="Ergebnis der Abfrage" tabIndex={0} className={cn(outputClass, "overflow-auto bg-black p-4")}>
        <SqlResultView result={output.result} />
      </div>
    )
  }
  return (
    <div role="status" className="flex h-40 items-center justify-center rounded-xl border border-dashed border-white/20 p-6 text-center text-base text-muted-foreground xl:h-[24rem]">
      {!output && "Nach dem Starten erscheint hier das Ergebnis."}
      {output?.kind === "loading" && "Wird geladen …"}
      {output?.kind === "error" && output.text}
    </div>
  )
}

/** Task, editor, output, automatic check, hint and solution of one exercise. */
export function Workspace({ exercise, onSolved }: { exercise: Exercise; onSolved?: () => void }) {
  const [code, setCode] = useState(exercise.starter)
  const [output, setOutput] = useState<Output | null>(null)
  const [feedback, setFeedback] = useState<CheckResult | "running" | null>(null)
  // Counts starts and checks, so that a late answer never replaces a newer one.
  const turn = useRef(0)
  const isSolved = useProgress().has(exerciseKey(exercise.id))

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
    setFeedback(null)
    turn.current++
    try {
      if (next === exercise.starter) localStorage.removeItem(storageKey(exercise.id))
      else localStorage.setItem(storageKey(exercise.id), next)
    } catch {
      // See above.
    }
  }

  const start = async () => {
    const id = ++turn.current
    setOutput({ kind: "loading" })
    let next: Output
    if (exercise.language === "sql") {
      next = { kind: "sql", result: await runSql(code) }
    } else {
      next = await loadPythonEngine().then(
        (engine) => ({ kind: "python" as const, id, page: pythonFrame(engine, code, !!exercise.turtle) }),
        () => ({ kind: "error" as const, text: "Python konnte nicht geladen werden. Prüfe deine Internetverbindung und starte noch einmal." }),
      )
    }
    if (turn.current === id) setOutput(next)
    else setOutput((current) => (current?.kind === "loading" ? null : current))
  }

  const check = async () => {
    const id = ++turn.current
    setFeedback("running")
    const { checkExercise } = await import("@/lib/check-exercise")
    const result = await checkExercise(exercise, code)
    if (turn.current !== id) return
    setFeedback(result)
    if (!result.solved) return
    markDone(exerciseKey(exercise.id))
    onSolved?.()
  }

  const runs = exercise.language !== "html"

  return (
    <div>
      <p className="mt-1 flex items-center gap-2 text-base text-muted-foreground">
        {exercise.level}
        {isSolved && (
          <span className="inline-flex items-center gap-1 font-medium text-green-400">
            <CircleCheck className="h-4 w-4" aria-hidden="true" />
            Gelöst
          </span>
        )}
      </p>
      <p className="mt-4 max-w-3xl text-lg leading-8">{exercise.task}</p>
      {exercise.language === "sql" && <SchemaOverview />}

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="min-w-0">
          <CodeEditor value={code} onChange={update} label={`Code: ${exercise.title}`} note="Dein Code bleibt auf diesem Gerät gespeichert." />
        </div>
        <div className="min-w-0">
          {runs ? (
            <OutputPanel output={output} />
          ) : (
            <iframe
              title="Vorschau der Webseite"
              sandbox=""
              srcDoc={`<!doctype html><html lang="de"><meta charset="utf-8">${code}`}
              className={cn(outputClass, "block bg-white")}
            />
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        {runs && (
          <button type="button" onClick={start} className={cn(buttonClass, "border-primary bg-primary text-primary-foreground hover:bg-primary/85")}>
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            Starten
          </button>
        )}
        <button
          type="button"
          onClick={check}
          disabled={feedback === "running"}
          className={cn(buttonClass, "border-green-500 text-green-400 hover:bg-green-500/15")}
        >
          <CircleCheck className="h-4 w-4" aria-hidden="true" />
          Lösung prüfen
        </button>
        {output?.kind === "python" && (
          <button type="button" onClick={() => setOutput(null)} className={quietButton}>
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
            className={quietButton}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Von vorn anfangen
          </button>
        )}
        <a href={url(`/arbeitsblatt/#${exercise.id}`)} className={quietButton}>
          <Printer className="h-4 w-4" aria-hidden="true" />
          Arbeitsblatt
        </a>
      </div>

      <p role="status" data-testid="feedback" className={cn("mt-4 min-h-8 max-w-3xl text-lg leading-8", feedback && feedback !== "running" && (feedback.solved ? "font-semibold text-green-400" : "text-amber-300"))}>
        {feedback === "running" ? "Wird geprüft …" : feedback?.message}
      </p>

      <div className="mt-4 max-w-3xl border-b border-border">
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
