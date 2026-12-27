"use client"

import { useEffect, useState } from "react"
import { Download, Pencil, Plus, Save, Trash2 } from "lucide-react"
import { MaterialForm } from "@/components/admin/material-form"
import { UnitForm } from "@/components/admin/unit-form"
import { LabButton } from "@/components/labs/controls"
import shipped from "@/content/eigene-inhalte.json"
import { materials } from "@/content/materials"
import { plans } from "@/content/plans"
import { EDITABLE_GRADES, newUnitId, parseContent, serialize, type CustomContent, type EditableGrade } from "@/lib/custom-content"
import { canPickFolder, download, loadContent, materialFiles, pickProject, saveContent } from "@/lib/project-folder"

const STORAGE_KEY = "esg-informatik-entwurf"
const original = parseContent(shipped)

type Form = { type: "material"; index: number | null } | { type: "unit"; grade: EditableGrade; index: number | null }
type Message = { tone: "good" | "bad"; text: string }

const fileName = (href: string) => (href.startsWith("/material/") ? href.slice("/material/".length) : null)

function Entry({ title, detail, onEdit, onDelete }: { title: string; detail: string; onEdit: () => void; onDelete: () => void }) {
  return (
    <li className="flex items-center gap-2 border-t border-border py-2">
      <div className="min-w-0 flex-1">
        <p className="break-words text-lg">{title}</p>
        <p className="text-base text-muted-foreground">{detail}</p>
      </div>
      <button type="button" aria-label={`${title} bearbeiten`} onClick={onEdit} className="flex h-12 w-12 items-center justify-center rounded-full hover:bg-white/10">
        <Pencil className="h-5 w-5" aria-hidden="true" />
      </button>
      <button type="button" aria-label={`${title} löschen`} onClick={onDelete} className="flex h-12 w-12 items-center justify-center rounded-full hover:bg-white/10">
        <Trash2 className="h-5 w-5" aria-hidden="true" />
      </button>
    </li>
  )
}

/** Edits content/eigene-inhalte.json. There is no server: the browser writes into the project folder. */
export function ContentEditor() {
  /** Content the draft started from; a newer file in the project folder must not get lost. */
  const [base, setBase] = useState<CustomContent>(original)
  const [content, setContent] = useState<CustomContent>(original)
  const [files, setFiles] = useState<Map<string, File>>(new Map())
  const [project, setProject] = useState<FileSystemDirectoryHandle | null>(null)
  const [form, setForm] = useState<Form | null>(null)
  const [message, setMessage] = useState<Message | null>(null)
  const [folderAccess, setFolderAccess] = useState(true)
  const [busy, setBusy] = useState(false)

  const changed = serialize(content) !== serialize(base)

  useEffect(() => {
    setFolderAccess(canPickFolder())
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")
      if (!stored) return
      const [oldBase, draft] = [parseContent(stored.base), parseContent(stored.content)]
      setBase(oldBase)
      setContent(draft)
      if (serialize(oldBase) !== serialize(draft)) setMessage({ tone: "good", text: "Dein letzter Entwurf ist wieder da." })
    } catch {
      // An unreadable draft is ignored.
    }
  }, [])

  const store = (nextBase: CustomContent, next: CustomContent) => {
    setBase(nextBase)
    setContent(next)
    setForm(null)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ base: nextBase, content: next }))
    } catch {
      // Without storage the draft lasts until the page is closed.
    }
  }

  const update = (next: CustomContent) => {
    store(base, next)
    setMessage(null)
  }

  const reset = (next: CustomContent) => {
    // Remembered as well: this page shows saved content only after the next release.
    store(next, next)
    setFiles(new Map())
  }

  const links = content.materials.map((material) => fileName(material.href)).filter((name) => name !== null)
  const usedFiles = new Map([...files].filter(([name]) => links.includes(name)))
  const knownFiles = base.materials.map((material) => fileName(material.href))
  // Drafts survive a reload, chosen files do not.
  const missingFiles = links.filter((name) => !files.has(name) && !knownFiles.includes(name))

  const allUnits = EDITABLE_GRADES.map((grade) => {
    const own = original.units[grade].map((unit) => unit.id)
    return { grade, units: [...plans.find((plan) => plan.grade === grade)!.units.filter((unit) => !own.includes(unit.id)), ...content.units[grade]] }
  })

  const save = async () => {
    setBusy(true)
    setMessage(null)
    try {
      const folder = project ?? (await pickProject())
      if (!folder) return
      setProject(folder)
      const current = await loadContent(folder)
      if (serialize(current) !== serialize(base)) {
        if (!changed) {
          reset(current)
          return setMessage({ tone: "good", text: "Im Projektordner lag ein neuerer Stand. Er ist jetzt geladen." })
        }
        const replace = window.confirm("Im Projektordner liegen Inhalte, die dieser Entwurf nicht kennt. Mit OK werden sie durch den Entwurf ersetzt.")
        if (!replace) return setMessage({ tone: "bad", text: "Nicht gespeichert. Der Projektordner ist unverändert." })
      }
      const existing = await materialFiles(folder)
      const gone = links.filter((name) => !usedFiles.has(name) && !existing.includes(name))
      if (gone.length) return setMessage({ tone: "bad", text: `Nicht gespeichert. Wähle diese Dateien noch einmal aus: ${gone.join(", ")}` })
      const clash = [...usedFiles.keys()].filter((name) => existing.includes(name))
      if (clash.length && !window.confirm(`Im Ordner public/material gibt es schon: ${clash.join(", ")}. Mit OK werden diese Dateien ersetzt.`)) {
        return setMessage({ tone: "bad", text: "Nicht gespeichert. Benenne die neue Datei um und wähle sie noch einmal aus." })
      }
      await saveContent(folder, content, usedFiles)
      reset(content)
      setMessage({ tone: "good", text: "Im Projektordner gespeichert. Auf der Webseite erscheint es, sobald sie neu veröffentlicht wird." })
    } catch (error) {
      setMessage({ tone: "bad", text: `Nicht gespeichert. ${error instanceof Error ? error.message : ""}` })
    } finally {
      setBusy(false)
    }
  }

  const downloadAll = () => {
    if (missingFiles.length) return setMessage({ tone: "bad", text: `Wähle diese Dateien noch einmal aus: ${missingFiles.join(", ")}` })
    download("eigene-inhalte.json", serialize(content))
    for (const [name, file] of usedFiles) download(name, file)
    setMessage({
      tone: "good",
      text: `Lege eigene-inhalte.json in den Projektordner content${usedFiles.size ? " und die übrigen Dateien in public/material" : ""}. Der Entwurf bleibt hier erhalten.`,
    })
  }

  return (
    <div className="mt-10 max-w-4xl">
      <div className="space-y-14">
        <section aria-labelledby="eigenes-material">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="eigenes-material" className="heading-2">Eigenes Material</h2>
            <LabButton onClick={() => setForm({ type: "material", index: null })}>
              <Plus className="h-5 w-5" aria-hidden="true" />
              Material hinzufügen
            </LabButton>
          </div>
          {form?.type === "material" ? (
            <div className="mt-5">
              <MaterialForm
                key={form.index}
                material={form.index === null ? null : content.materials[form.index]}
                units={allUnits}
                takenFiles={[...files.keys(), ...links, ...knownFiles.filter((name) => name !== null)]}
                onCancel={() => setForm(null)}
                onSave={(material, file) => {
                  if (file) setFiles(new Map(files).set(file.name, file.file))
                  const index = form.index ?? content.materials.length
                  update({ ...content, materials: [...content.materials.slice(0, index), material, ...content.materials.slice(index + 1)] })
                }}
              />
            </div>
          ) : content.materials.length ? (
            <ul className="mt-5 border-b border-border">
              {content.materials.map((material, index) => (
                <Entry
                  key={`${index} ${material.href}`}
                  title={material.label}
                  detail={`${material.kind}, ${materials.find((topic) => topic.id === material.topic)?.title}${missingFiles.includes(fileName(material.href) ?? "") ? ". Datei bitte neu auswählen" : ""}`}
                  onEdit={() => setForm({ type: "material", index })}
                  onDelete={() => window.confirm(`„${material.label}“ löschen?`) && update({ ...content, materials: content.materials.filter((_, i) => i !== index) })}
                />
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-lg text-muted-foreground">Noch nichts hinzugefügt. Arbeitsblätter, Videos und Links erscheinen unter „Materialien“.</p>
          )}
        </section>

        <section aria-labelledby="eigene-einheiten">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="eigene-einheiten" className="heading-2">Eigene Lehrplan-Einheiten</h2>
            <LabButton onClick={() => setForm({ type: "unit", grade: "5/6", index: null })}>
              <Plus className="h-5 w-5" aria-hidden="true" />
              Einheit hinzufügen
            </LabButton>
          </div>
          {form?.type === "unit" ? (
            <div className="mt-5">
              <UnitForm
                key={`${form.grade} ${form.index}`}
                unit={form.index === null ? null : content.units[form.grade][form.index]}
                grade={form.grade}
                onCancel={() => setForm(null)}
                onSave={(grade, unit) => {
                  const list = content.units[grade]
                  const next = form.index === null ? [...list, { ...unit, id: newUnitId(content, grade) }] : list.map((old, i) => (i === form.index ? unit : old))
                  update({ ...content, units: { ...content.units, [grade]: next } })
                }}
              />
            </div>
          ) : EDITABLE_GRADES.some((grade) => content.units[grade].length) ? (
            EDITABLE_GRADES.filter((grade) => content.units[grade].length).map((grade) => (
              <div key={grade} className="mt-5">
                <h3 className="text-lg font-semibold">Klasse {grade}</h3>
                <ul className="mt-2 border-b border-border">
                  {content.units[grade].map((unit, index) => (
                    <Entry
                      key={unit.id}
                      title={`${unit.number}: ${unit.title}`}
                      detail={`Etwa ${unit.hours} Stunden`}
                      onEdit={() => setForm({ type: "unit", grade, index })}
                      onDelete={() => {
                        if (!window.confirm(`„${unit.title}“ löschen?`)) return
                        update({
                          materials: content.materials.map(({ units, ...material }) => {
                            const left = units?.filter((id) => id !== unit.id)
                            return left?.length ? { ...material, units: left } : material
                          }),
                          units: { ...content.units, [grade]: content.units[grade].filter((_, i) => i !== index) },
                        })
                      }}
                    />
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <p className="mt-4 text-lg text-muted-foreground">Noch nichts hinzugefügt. Für Klasse 5/6 fehlt der Lehrplan noch ganz.</p>
          )}
        </section>
      </div>

      <div className="mt-14 rounded-2xl border border-white/25 p-5 sm:p-7">
        <h2 className="heading-3">Speichern</h2>
        <p className="mt-2 text-lg leading-8">
          {folderAccess
            ? "Wähle beim Speichern den Projektordner „robotic“ auf deinem Computer aus. Bis dahin bleibt alles als Entwurf in diesem Browser."
            : "Dieser Browser kann nicht in den Projektordner schreiben. Mit Chrome oder Edge am Computer geht es direkt, hier als Download."}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {folderAccess && (
            <LabButton primary onClick={save} disabled={busy || form !== null}>
              <Save className="h-5 w-5" aria-hidden="true" />
              {changed ? "Im Projektordner speichern" : "Projektordner öffnen"}
            </LabButton>
          )}
          <LabButton onClick={downloadAll} disabled={!changed || form !== null}>
            <Download className="h-5 w-5" aria-hidden="true" />
            Herunterladen
          </LabButton>
          {changed && <LabButton onClick={() => window.confirm("Alle nicht gespeicherten Änderungen verwerfen?") && reset(base)}>Entwurf verwerfen</LabButton>}
        </div>
        <p role="status" className={`mt-4 min-h-8 text-lg ${message?.tone === "bad" ? "text-red-300" : "text-green-400"}`}>{message?.text}</p>
      </div>
    </div>
  )
}
