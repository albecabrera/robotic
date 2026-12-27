"use client"

import { useId, useState } from "react"
import { Check } from "lucide-react"
import type { Quiz } from "@/content/paths"
import { markDone, quizKey } from "@/lib/progress"
import { cn } from "@/lib/utils"

/** One question; wrong answers can be corrected as often as needed. */
export function QuizCard({ quiz }: { quiz: Quiz }) {
  const [chosen, setChosen] = useState<number | null>(null)
  const title = useId()
  const right = chosen === quiz.answer

  return (
    <div role="group" aria-labelledby={title} className="max-w-3xl">
      <h3 id={title} className="text-xl font-semibold">{quiz.question}</h3>
      <div className="mt-4 space-y-3">
        {quiz.options.map((option, i) => {
          const isChosen = chosen === i
          return (
            <button
              key={option}
              type="button"
              aria-pressed={isChosen}
              onClick={() => {
                setChosen(i)
                if (i === quiz.answer) markDone(quizKey(quiz.id))
              }}
              className={cn(
                "flex min-h-13 w-full items-center justify-between gap-4 rounded-xl border px-5 py-3 text-left text-lg transition-colors",
                !isChosen && "border-white/20 hover:border-white/60",
                isChosen && (right ? "border-green-400 bg-green-400/15" : "border-amber-300 bg-amber-300/10"),
              )}
            >
              {option}
              {isChosen && right && <Check className="h-5 w-5 shrink-0 text-green-400" aria-hidden="true" />}
            </button>
          )
        })}
      </div>
      <p role="status" data-testid="feedback" className={cn("mt-4 min-h-8 text-lg leading-8", right ? "text-green-400" : "text-amber-300")}>
        {chosen !== null && (right ? `Richtig! ${quiz.why}` : "Noch nicht. Lies die Erklärung noch einmal und versuch es wieder.")}
      </p>
    </div>
  )
}
