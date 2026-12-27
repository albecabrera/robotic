"use client"

import { useEffect, useState } from "react"
import { ChevronDown, Presentation } from "lucide-react"
import { Presenter } from "@/components/teaching/presenter"
import { exercises, languageLabel } from "@/content/exercises"
import { exerciseLesson, findLesson, pathLessons, type Lesson } from "@/lib/lessons"

function Row({ lesson, detail }: { lesson: Lesson; detail: string }) {
  return (
    <li className="border-t border-border first:border-t-0">
      <a href={`#${lesson.id}`} className="group flex min-h-14 items-center gap-4 py-2 text-lg">
        <Presentation className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="underline-offset-4 group-hover:underline">{lesson.title}</span>
        <span className="ml-auto text-right text-base text-muted-foreground">{detail}</span>
      </a>
    </li>
  )
}

/** Lessons to choose from; the address names the one on screen. */
export function LessonList() {
  const [lesson, setLesson] = useState<Lesson | null>(null)

  useEffect(() => {
    const read = () => setLesson(findLesson(decodeURIComponent(window.location.hash.slice(1))))
    read()
    window.addEventListener("hashchange", read)
    return () => window.removeEventListener("hashchange", read)
  }, [])

  const close = () => {
    history.replaceState(history.state, "", window.location.pathname)
    setLesson(null)
  }

  const groups = [
    ...pathLessons.map(({ path, lessons }) => ({
      id: path.slug,
      title: path.title,
      rows: lessons.map((l) => ({ lesson: l, detail: l.exercise ? "Aufgabe" : l.step?.lab ? "Labor und Frage" : "Frage" })),
    })),
    { id: "einzeln", title: "Einzelne Aufgaben", rows: exercises.map((e) => ({ lesson: exerciseLesson(e), detail: `${languageLabel[e.language]}, ${e.level}` })) },
  ]

  return (
    <div className="mt-10 border-b border-border">
      {groups.map((group, i) => (
        <details key={group.id} open={i === 0} className="group/list border-t border-border">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
            <h2 className="text-xl font-semibold sm:text-2xl">{group.title}</h2>
            <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open/list:rotate-180" aria-hidden="true" />
          </summary>
          <ul className="pb-6">
            {group.rows.map((row) => <Row key={row.lesson.id} {...row} />)}
          </ul>
        </details>
      ))}
      {lesson && <Presenter key={lesson.id} lesson={lesson} onClose={close} />}
    </div>
  )
}
