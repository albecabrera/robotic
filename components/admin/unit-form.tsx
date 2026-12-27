"use client"

import { useState } from "react"
import { ListField, Problem, SelectField, TextField } from "@/components/admin/fields"
import { UnitDetails } from "@/components/curriculum/unit-details"
import { LabButton } from "@/components/labs/controls"
import { plans, type Unit } from "@/content/plans"
import { EDITABLE_GRADES, unitProblem, type EditableGrade } from "@/lib/custom-content"

interface Props {
  unit: Unit | null
  grade: EditableGrade
  onSave: (grade: EditableGrade, unit: Unit) => void
  onCancel: () => void
}

const LISTS = ["goals", "topics", "general", "specific"] as const
const lines = (text: string) => text.split("\n").map((line) => line.replace(/^\s*[-•*]\s+/, "").trim()).filter(Boolean)
const toNumber = (text: string) => Number(text.replace(",", "."))

export function UnitForm({ unit, grade: initialGrade, onSave, onCancel }: Props) {
  const [grade, setGrade] = useState(initialGrade)
  const [text, setText] = useState({
    number: unit?.number ?? "",
    title: unit?.title ?? "",
    hours: unit ? String(unit.hours) : "",
    weeks: unit?.weeks ? String(unit.weeks) : "",
    fields: unit?.fields ?? "",
    assessment: unit?.assessment ?? "",
    ...(Object.fromEntries(LISTS.map((key) => [key, unit?.[key].join("\n") ?? ""])) as Record<(typeof LISTS)[number], string>),
  })
  const [problem, setProblem] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState(true)
  const field = (key: keyof typeof text) => ({ value: text[key], onChange: (value: string) => setText({ ...text, [key]: value }) })

  const draft: Unit = {
    // A new unit gets its final id from the editor.
    id: unit?.id ?? "neu",
    number: text.number.trim(),
    title: text.title.trim(),
    hours: toNumber(text.hours),
    ...(text.weeks.trim() ? { weeks: toNumber(text.weeks) } : {}),
    fields: text.fields.trim(),
    topics: lines(text.topics),
    goals: lines(text.goals),
    general: lines(text.general),
    specific: lines(text.specific),
    ...(text.assessment.trim() ? { assessment: text.assessment.trim() } : {}),
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        const found = unitProblem(draft)
        setProblem(found)
        if (!found) onSave(grade, draft)
      }}
      className="space-y-5 rounded-2xl bg-card p-5 sm:p-7"
    >
      <h3 className="heading-3">{unit ? "Einheit bearbeiten" : "Neue Einheit"}</h3>
      {!unit && (
        <SelectField label="Klasse" value={grade} options={EDITABLE_GRADES.map((value) => ({ value, label: value }))} onChange={(value) => setGrade(value as EditableGrade)} />
      )}
      <div className="grid gap-5 sm:grid-cols-[7rem_1fr]">
        <TextField label="Nummer" placeholder="I" {...field("number")} />
        <TextField label="Titel" {...field("title")} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Unterrichtsstunden" inputMode="decimal" {...field("hours")} />
        <TextField label="Wochen (freiwillig)" inputMode="decimal" {...field("weeks")} />
      </div>
      <ListField label="Lernziele: Du lernst, …" hint="Ein Ziel pro Zeile, zum Beispiel: wie ein Computer Texte speichert" {...field("goals")} />
      <TextField label="Bewertung (freiwillig)" {...field("assessment")} />
      <details className="rounded-xl border border-white/15 px-5">
        <summary className="min-h-12 cursor-pointer py-3 text-lg font-medium">Angaben für Lehrkräfte</summary>
        <div className="space-y-5 pb-6">
          <TextField label="Inhaltsfelder" {...field("fields")} />
          <ListField label="Inhaltliche Schwerpunkte" hint="Einer pro Zeile" {...field("topics")} />
          <ListField label="Übergeordnete Kompetenzerwartungen" hint="Eine pro Zeile" {...field("general")} />
          <ListField label="Konkretisierte Kompetenzerwartungen" hint="Eine pro Zeile" {...field("specific")} />
        </div>
      </details>
      <Problem>{problem}</Problem>
      <div className="flex flex-wrap gap-3">
        <LabButton primary type="submit">Übernehmen</LabButton>
        <LabButton onClick={onCancel}>Abbrechen</LabButton>
      </div>
      <div className="border-t border-white/15 pt-5">
        <p className="text-base text-muted-foreground">So sieht es im Lehrplan aus</p>
        <UnitDetails
          id="vorschau"
          unit={{ ...draft, number: draft.number || "–", title: draft.title || "Titel", hours: draft.hours || 0 }}
          color={plans.find((plan) => plan.grade === grade)!.color}
          open={previewOpen}
          onToggle={setPreviewOpen}
        />
      </div>
    </form>
  )
}
