"use client"

import { GradePicker } from "./grade-picker"
import { ResourceLinks } from "./resource-links"
import { gradeLabel, useGrade } from "@/contexts/grade-context"
import { materials } from "@/content/materials"

export default function MaterialFilter() {
  const { grade } = useGrade()
  const visible = materials.filter((topic) => !grade || !topic.grades || topic.grades.includes(grade))

  return (
    <div>
      <GradePicker className="justify-center" />
      <p aria-live="polite" className="mb-6 mt-4 text-center text-base text-muted-foreground">
        {grade ? `${visible.length} von ${materials.length} Themen für ${gradeLabel(grade)}` : `${visible.length} Themen`}
      </p>
      {/* Columns instead of a grid: the lists differ a lot in length. */}
      <div className="gap-4 sm:columns-2 lg:columns-3">
        {visible.map((topic) => (
          <article key={topic.id} id={`material-${topic.id}`} className="mb-4 scroll-mt-24 break-inside-avoid rounded-2xl border bg-card p-5 sm:p-6">
            <p className="text-base text-muted-foreground">{topic.level}</p>
            <h3 className="mt-1 heading-3">{topic.title}</h3>
            <p className="mb-3 mt-2 text-base leading-7 text-muted-foreground">{topic.description}</p>
            <ResourceLinks resources={topic.resources} />
          </article>
        ))}
      </div>
    </div>
  )
}
