"use client"

import { Award } from "lucide-react"
import { learningPaths } from "@/content/paths"
import { gradeLabel, useGrade } from "@/contexts/grade-context"
import { pathProgress } from "@/lib/path-progress"
import { useProgress } from "@/lib/progress"
import { url } from "@/lib/url"

/** All paths with the visitor's progress; paths for the chosen grade come first. */
export function PathList({ heading: Heading = "h2" }: { heading?: "h2" | "h3" }) {
  const progress = useProgress()
  const { grade } = useGrade()
  const paths = grade ? [...learningPaths].sort((a, b) => Number(b.grades.includes(grade)) - Number(a.grades.includes(grade))) : learningPaths

  return (
    <ul className="border-b border-border">
      {paths.map((path) => {
        const { count, complete, done } = pathProgress(path, progress)
        return (
          <li key={path.slug} className="border-t border-border">
            <a href={url(`/lernpfade/${path.slug}/`)} className="group grid gap-x-10 gap-y-3 py-6 md:grid-cols-[1fr_16rem] md:items-center">
              <div>
                <Heading className="text-xl font-semibold underline-offset-4 group-hover:underline sm:text-2xl">{path.title}</Heading>
                <p className="mt-1 text-base leading-7 text-neutral-300 sm:text-lg">{path.description}</p>
                <p className="mt-1 text-base text-muted-foreground">
                  {path.level}, {new Intl.ListFormat("de").format(path.grades.map(gradeLabel))}
                  {grade && path.grades.includes(grade) && " (deine Klasse)"}
                </p>
              </div>
              <div>
                <div aria-hidden="true" className="flex gap-1.5">
                  {done.map((isDone, i) => <span key={i} className={`h-2.5 flex-1 rounded-full ${isDone ? "bg-green-400" : "bg-white/15"}`} />)}
                </div>
                <p className={`mt-2 flex items-center gap-1.5 text-base ${complete ? "font-semibold text-green-400" : "text-muted-foreground"}`}>
                  {complete && <Award className="h-5 w-5" aria-hidden="true" />}
                  {complete ? "Geschafft" : count ? `${count} von ${path.steps.length} Schritten` : `${path.steps.length} Schritte`}
                </p>
              </div>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
