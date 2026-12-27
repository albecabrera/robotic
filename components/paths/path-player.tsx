"use client"

import { useEffect, useRef, useState } from "react"
import { Award, Check, ChevronLeft, ChevronRight } from "lucide-react"
import { Workspace } from "@/components/exercises/workspace"
import { Lab } from "@/components/labs/lab"
import { QuizCard } from "@/components/paths/quiz-card"
import { findExercise } from "@/content/exercises"
import { findPath, type LearningPath } from "@/content/paths"
import { pathProgress, stepKey } from "@/lib/path-progress"
import { currentProgress, resetProgress, useProgress } from "@/lib/progress"
import { scrollToId, useHash } from "@/lib/use-hash"
import { url } from "@/lib/url"
import { cn } from "@/lib/utils"

const navButton = "inline-flex min-h-12 items-center gap-2 rounded-full border px-6 text-lg font-medium transition-colors"

export function PathPlayer({ slug }: { slug: string }) {
  const path: LearningPath = findPath(slug)!
  const progress = useProgress()
  const { done, count, complete } = pathProgress(path, progress)
  const [active, setActive] = useState(0)
  const chosen = useRef(false)

  const open = (index: number) => {
    chosen.current = true
    setActive(index)
    history.replaceState(history.state, "", `#schritt-${index + 1}`)
    scrollToId("schritt")
  }

  useHash((hash) => {
    const index = Number(hash.match(/^schritt-(\d+)$/)?.[1]) - 1
    if (!path.steps[index]) return
    chosen.current = true
    setActive(index)
  })

  // Continue where the visitor stopped, unless the address names a step.
  useEffect(() => {
    if (!chosen.current) setActive(pathProgress(path, currentProgress()).next)
  }, [path])

  const isLast = active === path.steps.length - 1

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3 text-base">
        <p role="status">{count} von {path.steps.length} Schritten geschafft</p>
        {count > 0 && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Fortschritt in diesem Lernpfad löschen?")) resetProgress(path.steps.map(stepKey))
            }}
            className="min-h-11 text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Fortschritt löschen
          </button>
        )}
      </div>

      <nav aria-label="Schritte" className="mt-3">
        <ol className="flex gap-2">
          {path.steps.map((step, i) => (
            <li key={step.title} className="flex-1">
              <button
                type="button"
                aria-current={i === active ? "step" : undefined}
                aria-label={`Schritt ${i + 1}: ${step.title}${done[i] ? ", geschafft" : ""}`}
                title={step.title}
                onClick={() => open(i)}
                className={cn(
                  "flex h-12 w-full items-center justify-center rounded-lg border text-lg font-semibold transition-colors",
                  done[i] ? "border-green-400 bg-green-400 text-black" : "border-white/20 bg-card hover:border-white/60",
                  i === active && "outline-2 outline-offset-3 outline-white",
                )}
              >
                {done[i] ? <Check className="h-5 w-5" aria-hidden="true" /> : i + 1}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {complete && (
        <div className="mt-8 flex items-center gap-5 rounded-2xl bg-green-400 p-6 text-black">
          <Award className="h-12 w-12 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="text-2xl font-bold">Lernpfad geschafft!</h2>
            <p className="mt-1 text-lg">
              Du hast alle Schritte gelöst.{" "}
              <a href={url("/lernpfade/")} className="font-semibold underline underline-offset-4">Nächsten Lernpfad aussuchen</a>
            </p>
          </div>
        </div>
      )}

      <div id="schritt" className="scroll-mt-28">
        {path.steps.map((step, i) => {
          const exercise = step.exercise ? findExercise(step.exercise)! : null
          return (
            // Every explanation is part of the page; only the open step loads its task.
            <section key={step.title} hidden={i !== active} aria-labelledby={`titel-${i + 1}`} className="pt-10">
              <h2 id={`titel-${i + 1}`} className="heading-2">{step.title}</h2>
              <div className="mt-4 max-w-3xl space-y-4 text-lg leading-8">
                {step.text.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
              {step.example && (
                <figure className="mt-5 max-w-3xl">
                  <figcaption className="text-base text-muted-foreground">Beispiel</figcaption>
                  <pre className="mt-2 overflow-x-auto rounded-xl border border-white/15 bg-black p-4 font-mono text-base leading-7">{step.example}</pre>
                </figure>
              )}
              {i === active && (
                <div className="mt-10 border-t border-border pt-8">
                  {step.lab && <div className="mb-12"><Lab id={step.lab} /></div>}
                  {step.quiz && <QuizCard quiz={step.quiz} />}
                  {exercise && (
                    <>
                      <h3 className="heading-3">Aufgabe: {exercise.title}</h3>
                      <Workspace exercise={exercise} />
                    </>
                  )}
                </div>
              )}
            </section>
          )
        })}
      </div>

      <div className="mt-10 flex flex-wrap justify-between gap-3">
        <button type="button" disabled={active === 0} onClick={() => open(active - 1)} className={cn(navButton, "border-white/20 hover:border-white/60 disabled:invisible")}>
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          Zurück
        </button>
        {!isLast && (
          <button
            type="button"
            onClick={() => open(active + 1)}
            className={cn(navButton, done[active] ? "border-primary bg-primary text-primary-foreground hover:bg-primary/85" : "border-white/20 hover:border-white/60")}
          >
            {done[active] ? "Nächster Schritt" : "Überspringen"}
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  )
}
