"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Maximize, X } from "lucide-react"
import { SchemaOverview } from "@/components/exercises/sql-result"
import { Lab } from "@/components/labs/lab"
import { Timer } from "@/components/teaching/timer"
import { QrCode } from "@/components/ui/qr-code"
import type { Lesson } from "@/lib/lessons"
import { cn } from "@/lib/utils"

const big = "text-[clamp(1.375rem,1rem+1.4vw,2.25rem)] leading-normal"
const codeClass = "overflow-x-auto rounded-xl border border-white/15 bg-black p-5 font-mono text-[clamp(1rem,0.75rem+0.9vw,1.625rem)] leading-relaxed"
const revealButton = "min-h-12 rounded-full border border-white/30 px-6 text-lg font-medium hover:border-white"

function Solution({ lesson }: { lesson: Lesson }) {
  const [hint, setHint] = useState(false)
  const [solution, setSolution] = useState(false)
  const quiz = lesson.step?.quiz

  return (
    <div>
      {quiz && (
        <>
          <p className={cn(big, "font-semibold")}>{quiz.question}</p>
          <ol className="mt-6 space-y-3">
            {quiz.options.map((option, i) => (
              <li key={option} className={cn(big, "flex gap-4 rounded-xl border px-5 py-3", solution && i === quiz.answer ? "border-green-400 bg-green-400 text-black" : "border-white/20")}>
                <span className="font-semibold">{"ABC"[i]}</span>
                {option}
              </li>
            ))}
          </ol>
          {solution && <p className={cn(big, "mt-6")}>{quiz.why}</p>}
        </>
      )}
      {lesson.exercise && (
        <>
          {hint && <p className={big}>{lesson.exercise.hint}</p>}
          {solution && <pre className={cn(codeClass, hint && "mt-8")}>{lesson.exercise.solution}</pre>}
        </>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        {lesson.exercise && !hint && <button type="button" onClick={() => setHint(true)} className={revealButton}>Tipp zeigen</button>}
        {!solution && <button type="button" onClick={() => setSolution(true)} className={revealButton}>Lösung zeigen</button>}
      </div>
    </div>
  )
}

function Slide({ lesson, slide }: { lesson: Lesson; slide: number }) {
  const { exercise, step } = lesson
  switch (lesson.slides[slide]) {
    case "Ziel":
      return (
        <div className="flex min-h-[60vh] flex-col justify-center">
          <h2 className="text-[clamp(2.75rem,1rem+6vw,7rem)] font-bold leading-[1.05]">{lesson.title}</h2>
          <p className={cn(big, "mt-8 max-w-[45ch] text-neutral-300")}>Am Ende könnt ihr {step!.goal}.</p>
        </div>
      )
    case "Erklärung":
      return (
        <div className={cn("grid gap-10", step!.example && "lg:grid-cols-2 lg:items-start")}>
          <div className={cn(big, "max-w-[45ch] space-y-6")}>
            {step!.text.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          {step!.example && <pre className={codeClass}>{step!.example}</pre>}
        </div>
      )
    case "Labor":
      return <Lab id={step!.lab!} />
    case "Aufgabe":
      return (
        <div className="grid gap-10 lg:grid-cols-[1fr_minmax(14rem,24vw)] lg:items-start">
          <div>
            <h2 className="text-[clamp(1.75rem,1rem+2.4vw,3.25rem)] font-bold leading-tight">{exercise?.title ?? "Frage"}</h2>
            <p className={cn(big, "mt-6 max-w-[50ch]")}>{exercise?.task ?? `${step!.quiz!.question} Beantwortet die Frage auf eurem Gerät.`}</p>
            {exercise?.language === "sql" && <SchemaOverview />}
            {exercise && <pre className={cn(codeClass, "mt-8")}>{exercise.starter}</pre>}
          </div>
          <QrCode path={lesson.path} className="w-full max-w-80 lg:max-w-none" />
        </div>
      )
    case "Lösung":
      return <Solution lesson={lesson} />
  }
}

/** Shows a lesson on the whole screen; arrow keys change the slide. */
export function Presenter({ lesson, onClose }: { lesson: Lesson; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const forward = useRef<HTMLButtonElement>(null)
  const [slide, setSlide] = useState(0)
  const last = lesson.slides.length - 1

  useEffect(() => {
    const el = dialog.current
    if (el && !el.open) el.showModal()
    forward.current?.focus({ focusVisible: false } as FocusOptions)
  }, [])

  const go = (next: number) => {
    setSlide(Math.min(last, Math.max(0, next)))
    dialog.current?.scrollTo(0, 0)
  }

  const close = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    onClose()
  }

  return (
    <dialog
      ref={dialog}
      aria-label={`Unterricht: ${lesson.title}`}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onKeyDown={(event) => {
        // Fields and sliders of a lab need the arrow keys themselves.
        if ((event.target as HTMLElement).closest("input, textarea, select")) return
        if (event.key === "ArrowRight" || event.key === "PageDown") go(slide + 1)
        if (event.key === "ArrowLeft" || event.key === "PageUp") go(slide - 1)
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-neutral-950 text-foreground"
    >
      <div className="flex min-h-full flex-col">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-white/15 px-5 py-3 sm:px-10">
          <p className="text-lg font-medium">{lesson.title}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Timer />
            <button
              type="button"
              aria-label="Vollbild"
              onClick={() => (document.fullscreenElement ? document.exitFullscreen() : dialog.current?.requestFullscreen?.())?.catch(() => {})}
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/15"
            >
              <Maximize className="h-5 w-5" aria-hidden="true" />
            </button>
            <button type="button" aria-label="Unterricht beenden" onClick={close} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/15">
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[110rem] flex-1 px-5 py-8 sm:px-10 lg:py-12">
          <Slide key={slide} lesson={lesson} slide={slide} />
        </div>

        <div className="sticky bottom-0 flex items-center justify-between gap-4 border-t border-white/15 bg-neutral-950 px-5 py-3 sm:px-10">
          <button type="button" onClick={() => go(slide - 1)} disabled={slide === 0} className="flex min-h-12 items-center gap-2 rounded-full px-4 text-lg hover:bg-white/15 disabled:invisible">
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            <span className="max-sm:sr-only">Zurück</span>
          </button>
          <ol className="flex gap-1">
            {lesson.slides.map((name, i) => (
              <li key={name}>
                <button
                  type="button"
                  aria-current={i === slide ? "step" : undefined}
                  onClick={() => go(i)}
                  className={cn("min-h-11 rounded-full px-3 text-base sm:px-4", i === slide ? "bg-white font-medium text-black" : "text-neutral-300 hover:bg-white/15", i !== slide && "max-sm:hidden")}
                >
                  {name}
                </button>
              </li>
            ))}
          </ol>
          <button ref={forward} type="button" onClick={() => go(slide + 1)} disabled={slide === last} className="flex min-h-12 items-center gap-2 rounded-full px-4 text-lg hover:bg-white/15 disabled:invisible">
            <span className="max-sm:sr-only">Weiter</span>
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </dialog>
  )
}
