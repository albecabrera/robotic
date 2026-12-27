"use client"

import { GRADES, gradeLabel, useGrade } from "@/contexts/grade-context"
import { cn } from "@/lib/utils"

/** Grade filter. Every instance on the page shows and changes the same choice. */
export function GradePicker({ className }: { className?: string }) {
  const { grade, setGrade } = useGrade()

  return (
    <div role="group" aria-label="Klasse auswählen" data-search-ignore className={cn("flex flex-wrap gap-2", className)}>
      {[null, ...GRADES].map((option) => (
        <button
          key={option ?? "alle"}
          type="button"
          aria-pressed={grade === option}
          onClick={() => setGrade(option)}
          className={cn(
            "min-h-11 rounded-full border px-4 text-base font-medium transition-colors",
            grade === option
              ? "border-primary bg-primary text-primary-foreground"
              : "border-white/20 text-neutral-200 hover:border-white/60 hover:text-white",
          )}
        >
          {option ? gradeLabel(option) : "Alle"}
        </button>
      ))}
    </div>
  )
}
