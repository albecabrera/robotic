"use client"

import { useState } from "react"
import { Printer } from "lucide-react"
import { QrCode } from "@/components/ui/qr-code"
import { exercises, languageLabel, type Exercise } from "@/content/exercises"
import { schoolTables } from "@/content/school-database"
import { useHash } from "@/lib/use-hash"

const paper = "mx-auto w-full max-w-[210mm] bg-white p-[12mm] text-[12pt] leading-relaxed text-black shadow-2xl print:max-w-none print:p-0 print:shadow-none"
const codeClass = "whitespace-pre-wrap break-words rounded-md border border-neutral-400 p-3 font-mono text-[10.5pt] leading-relaxed"

function Sheet({ exercise, hint }: { exercise: Exercise; hint: boolean }) {
  return (
    <article className={`${paper} flex min-h-[297mm] flex-col not-last:break-after-page print:h-[268mm] print:min-h-0`}>
      <div className="flex justify-between gap-6 border-b border-black pb-2 text-[10pt]">
        <p>Name: <span className="inline-block w-40 border-b border-neutral-500" /></p>
        <p>Klasse: <span className="inline-block w-16 border-b border-neutral-500" /></p>
        <p>Datum: <span className="inline-block w-24 border-b border-neutral-500" /></p>
      </div>
      <div className="mt-5 grid grid-cols-[1fr_30mm] gap-6">
        <div>
          <h2 className="text-[20pt] font-bold">{exercise.title}</h2>
          <p className="text-[10pt] text-neutral-700">{languageLabel[exercise.language]}, {exercise.level}</p>
          <p className="mt-3">{exercise.task}</p>
        </div>
        <div className="text-center text-[8.5pt] leading-tight">
          <QrCode path={`/ueben/#${exercise.id}`} note={false} />
          <p>Am Computer lösen</p>
        </div>
      </div>
      {exercise.language === "sql" && (
        <div className="mt-4 text-[10.5pt]">
          <p className="font-semibold">Tabellen</p>
          {schoolTables.map((table) => <p key={table.name} className="font-mono">{table.name} ({table.columns.join(", ")})</p>)}
        </div>
      )}
      <h3 className="mt-5 text-[12pt] font-bold">So beginnt es</h3>
      <pre className={`mt-2 ${codeClass}`}>{exercise.starter.trim()}</pre>
      {hint && <p className="mt-4"><strong>Tipp:</strong> {exercise.hint}</p>}
      <h3 className="mt-5 text-[12pt] font-bold">Deine Lösung</h3>
      {/* The lines take whatever space the page has left. */}
      <div aria-hidden="true" className="relative min-h-[45mm] flex-1 overflow-hidden">
        <div className="absolute inset-x-0 top-0">
          {Array.from({ length: 28 }, (_, i) => <div key={i} className="h-[8.5mm] border-b border-neutral-400" />)}
        </div>
      </div>
    </article>
  )
}

export function WorksheetBuilder() {
  const [chosen, setChosen] = useState<string[]>([exercises[0].id])
  const [hints, setHints] = useState(false)
  const [solutions, setSolutions] = useState(true)
  // Always in the order of the list, whatever was ticked first.
  const sheets = exercises.filter((e) => chosen.includes(e.id))

  useHash((hash) => {
    const ids = hash.split(",").filter((id) => exercises.some((e) => e.id === id))
    if (ids.length) setChosen(ids)
  })

  const toggle = (id: string) => {
    const next = chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id]
    setChosen(next)
    history.replaceState(history.state, "", next.length ? `#${next.join(",")}` : window.location.pathname)
  }

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[18rem_1fr] print:mt-0 print:block">
      <div className="print:hidden">
        <fieldset>
          <legend className="text-lg font-semibold">Aufgaben</legend>
          <div className="mt-2">
            {exercises.map((e) => (
              <label key={e.id} className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
                <input type="checkbox" checked={chosen.includes(e.id)} onChange={() => toggle(e.id)} className="h-5 w-5 shrink-0 accent-white" />
                {e.title}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-6">
          <legend className="text-lg font-semibold">Dazu drucken</legend>
          <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-base">
            <input type="checkbox" checked={hints} onChange={(e) => setHints(e.target.checked)} className="h-5 w-5 accent-white" />
            Tipps
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
            <input type="checkbox" checked={solutions} onChange={(e) => setSolutions(e.target.checked)} className="h-5 w-5 accent-white" />
            Lösungen auf eigener Seite
          </label>
        </fieldset>
        <button
          type="button"
          onClick={() => window.print()}
          disabled={!sheets.length}
          className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-lg font-medium text-primary-foreground hover:bg-primary/85 disabled:opacity-50"
        >
          <Printer className="h-5 w-5" aria-hidden="true" />
          Drucken
        </button>
      </div>

      <div className="min-w-0 space-y-8 print:space-y-0">
        {!sheets.length && <p className="text-lg text-muted-foreground print:hidden">Wähle mindestens eine Aufgabe.</p>}
        {sheets.map((exercise) => <Sheet key={exercise.id} exercise={exercise} hint={hints} />)}
        {solutions && sheets.length > 0 && (
          <article className={paper}>
            <h2 className="text-[20pt] font-bold">Lösungen</h2>
            <p className="text-[10pt] text-neutral-700">Oft gibt es mehrere richtige Wege.</p>
            {sheets.map((exercise) => (
              <section key={exercise.id} className="mt-5 break-inside-avoid">
                <h3 className="text-[13pt] font-bold">{exercise.title}</h3>
                <pre className={`mt-2 ${codeClass}`}>{exercise.solution.trim()}</pre>
              </section>
            ))}
          </article>
        )}
      </div>
    </div>
  )
}
