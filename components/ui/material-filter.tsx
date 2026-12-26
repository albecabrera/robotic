"use client"

import { MaterialCard } from "./material-card"
import { GradePicker } from "./grade-picker"
import { gradeLabel, useGrade, type Grade } from "@/contexts/grade-context"

/** No `grades` means the material suits every grade. */
const allMaterials: { title: string; items: string; level: string; grades?: Grade[] }[] = [
  { title: "Blockprogrammierung", items: "Cubi, Scratch, Aufgaben und Erklärungen zum Einstieg", level: "Kl. 5–7", grades: ["5/6", "7/8"] },
  { title: "App Inventor & XLogo", items: "Anleitungen, Übungen und Projektvorlagen", level: "Kl. 7–8", grades: ["7/8"] },
  { title: "Grundlagen Programmieren", items: "Algorithmen, Variablen, Bedingungen, Schleifen", level: "Kl. 8–10", grades: ["7/8", "9/10"] },
  { title: "Aufgaben & Arbeitsblätter", items: "Übungen, Musterlösungen, Checklisten", level: "Alle" },
  { title: "Webentwicklung", items: "HTML, CSS, erste JavaScript-Grundlagen", level: "Kl. 9/10", grades: ["9/10"] },
  { title: "Oberstufe", items: "Java, Datenbanken, Webentwicklung, KI-Grundlagen", level: "EF–Q2", grades: ["EF–Q2"] },
]

export default function MaterialFilter() {
  const { grade } = useGrade()
  const visible = allMaterials.filter((m) => !grade || !m.grades || m.grades.includes(grade))

  return (
    <div>
      <GradePicker className="justify-center" />
      <p aria-live="polite" className="mb-6 mt-4 text-center text-base text-muted-foreground">
        {grade ? `${visible.length} von ${allMaterials.length} Themen für ${gradeLabel(grade)}` : `${visible.length} Themen`}
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        {visible.map((m, i) => (
          <MaterialCard key={m.title} title={m.title} items={m.items} level={m.level} index={i} />
        ))}
      </div>
    </div>
  )
}
