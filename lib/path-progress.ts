import type { LearningPath, Step } from "@/content/paths"
import { exerciseKey, quizKey } from "@/lib/progress"

/** Id under which a step counts as done. */
export const stepKey = (step: Step) => (step.exercise ? exerciseKey(step.exercise) : quizKey(step.quiz!.id))

export function pathProgress(path: LearningPath, progress: ReadonlySet<string>) {
  const done = path.steps.map((step) => progress.has(stepKey(step)))
  const count = done.filter(Boolean).length
  return { done, count, complete: count === done.length, next: Math.max(0, done.indexOf(false)) }
}
