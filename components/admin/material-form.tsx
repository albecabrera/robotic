"use client"

import { useId, useState } from "react"
import { Problem, SelectField, TextField } from "@/components/admin/fields"
import { LabButton } from "@/components/labs/controls"
import { materials } from "@/content/materials"
import type { Unit } from "@/content/plans"
import { materialProblem, RESOURCE_KINDS, safeFileName, type CustomMaterial } from "@/lib/custom-content"

interface Props {
  material: CustomMaterial | null
  units: { grade: string; units: Unit[] }[]
  takenFiles: string[]
  onSave: (material: CustomMaterial, file: { name: string; file: File } | null) => void
  onCancel: () => void
}

export function MaterialForm({ material, units, takenFiles, onSave, onCancel }: Props) {
  const fileId = useId()
  const [draft, setDraft] = useState<CustomMaterial>(material ?? { topic: materials[0].id, kind: "Datei", label: "", href: "", units: [] })
  const [file, setFile] = useState<{ name: string; file: File } | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const change = (part: Partial<CustomMaterial>) => setDraft({ ...draft, ...part })
  const chosen = draft.units ?? []

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        const { units: linked = [], ...rest } = draft
        const next: CustomMaterial = { ...rest, label: draft.label.trim(), href: draft.href.trim(), ...(linked.length ? { units: linked } : {}) }
        const found = materialProblem(next)
        setProblem(found)
        if (!found) onSave(next, next.kind === "Datei" ? file : null)
      }}
      className="space-y-5 rounded-2xl bg-card p-5 sm:p-7"
    >
      <h3 className="heading-3">{material ? "Material bearbeiten" : "Neues Material"}</h3>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Art"
          value={draft.kind}
          options={RESOURCE_KINDS.map((kind) => ({ value: kind, label: kind === "Datei" ? "Datei (Arbeitsblatt, PDF …)" : kind }))}
          onChange={(kind) => {
            const next = kind as CustomMaterial["kind"]
            // A file has no address to type, and the other way round.
            if ((next === "Datei") !== (draft.kind === "Datei")) {
              setFile(null)
              change({ kind: next, href: "" })
            } else change({ kind: next })
          }}
        />
        <SelectField label="Thema" value={draft.topic} options={materials.map((topic) => ({ value: topic.id, label: topic.title }))} onChange={(topic) => change({ topic })} />
      </div>
      <TextField label="Titel" hint="So steht es in der Liste." value={draft.label} onChange={(label) => change({ label })} />

      {draft.kind === "Datei" ? (
        <div>
          <label htmlFor={fileId} className="text-base font-medium">Datei</label>
          <input
            id={fileId}
            type="file"
            onChange={(event) => {
              const selected = event.target.files?.[0]
              if (!selected) return
              const name = safeFileName(selected.name, takenFiles)
              setFile({ name, file: selected })
              change({ href: `/material/${name}`, label: draft.label || selected.name.replace(/\.[^.]+$/, "") })
            }}
            className="mt-1.5 block w-full text-base file:mr-4 file:min-h-12 file:cursor-pointer file:rounded-full file:border-0 file:bg-white file:px-5 file:font-medium file:text-black"
          />
          <p className="mt-2 text-base text-muted-foreground">
            {draft.href ? `Wird gespeichert als ${draft.href.replace("/material/", "")}. ` : ""}
            Die Datei ist danach für alle im Internet sichtbar. Bitte keine Namen oder Noten.
          </p>
        </div>
      ) : (
        <TextField label="Adresse" type="url" placeholder="https://" value={draft.href} onChange={(href) => change({ href })} />
      )}

      <fieldset>
        <legend className="text-base font-medium">Auch im Lehrplan zeigen bei</legend>
        <div className="mt-2 max-h-64 overflow-y-auto rounded-lg border border-white/25 px-4 py-2">
          {units.filter((group) => group.units.length).map((group) => (
            <div key={group.grade} className="py-2">
              <p className="text-base text-muted-foreground">Klasse {group.grade}</p>
              {group.units.map((unit) => (
                <label key={unit.id} className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
                  <input
                    type="checkbox"
                    checked={chosen.includes(unit.id)}
                    onChange={(e) => change({ units: e.target.checked ? [...chosen, unit.id] : chosen.filter((id) => id !== unit.id) })}
                    className="h-5 w-5 shrink-0 accent-white"
                  />
                  {unit.number}: {unit.title}
                </label>
              ))}
            </div>
          ))}
        </div>
      </fieldset>

      <Problem>{problem}</Problem>
      <div className="flex flex-wrap gap-3">
        <LabButton primary type="submit">Übernehmen</LabButton>
        <LabButton onClick={onCancel}>Abbrechen</LabButton>
      </div>
    </form>
  )
}
