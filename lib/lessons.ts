import { findExercise, type Exercise } from "@/content/exercises"
import { learningPaths, type Step } from "@/content/paths"

export type SlideKind = "Ziel" | "Erklärung" | "Labor" | "Aufgabe" | "Lösung"

/** Something the teacher can show: a step of a path or a single exercise. */
export interface Lesson {
  /** Also the address: /unterricht/#<id>. */
  id: string
  title: string
  /** Page the class opens to work on it. */
  path: string
  exercise: Exercise | null
  step: Step | null
  slides: SlideKind[]
}

export const pathLessons = learningPaths.map((path) => ({
  path,
  lessons: path.steps.map((step, i): Lesson => ({
    id: `${path.slug}-${i + 1}`,
    title: step.title,
    path: `/lernpfade/${path.slug}/#schritt-${i + 1}`,
    exercise: step.exercise ? findExercise(step.exercise)! : null,
    step,
    slides: ["Ziel", "Erklärung", ...(step.lab ? (["Labor"] as const) : []), "Aufgabe", "Lösung"],
  })),
}))

export const exerciseLesson = (exercise: Exercise): Lesson => ({
  id: `aufgabe-${exercise.id}`,
  title: exercise.title,
  path: `/ueben/#${exercise.id}`,
  exercise,
  step: null,
  slides: ["Aufgabe", "Lösung"],
})

export function findLesson(id: string): Lesson | null {
  const exercise = findExercise(id.replace(/^aufgabe-/, ""))
  if (exercise && id.startsWith("aufgabe-")) return exerciseLesson(exercise)
  return pathLessons.flatMap((group) => group.lessons).find((lesson) => lesson.id === id) ?? null
}
