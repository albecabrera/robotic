"use client"

import { useRef, useState } from "react"
import { Play } from "lucide-react"
import { CodeEditor } from "@/components/exercises/code-editor"
import { SchemaOverview, SqlResultView } from "@/components/exercises/sql-result"
import { LabButton, labPanel } from "@/components/labs/controls"
import { runSql, type SqlResult } from "@/lib/sql"

const examples = [
  { label: "Alle AGs", sql: "SELECT *\nFROM ag;" },
  { label: "Durchschnitt", sql: "SELECT klasse, AVG(geburtsjahr)\nFROM schueler\nGROUP BY klasse;" },
  { label: "Wer macht keine AG?", sql: "SELECT vorname\nFROM schueler\nWHERE id NOT IN (SELECT schueler_id FROM teilnahme);" },
  { label: "Freie Plätze", sql: "SELECT ag.name, ag.plaetze - COUNT(teilnahme.schueler_id) AS frei\nFROM ag\nLEFT JOIN teilnahme ON teilnahme.ag_id = ag.id\nGROUP BY ag.id;" },
]

export function SqlLab() {
  const [sql, setSql] = useState(examples[0].sql)
  const [result, setResult] = useState<SqlResult | "running" | null>(null)
  const turn = useRef(0)

  const run = async () => {
    const id = ++turn.current
    setResult("running")
    const next = await runSql(sql)
    if (turn.current === id) setResult(next)
  }

  return (
    <div>
      <p className="text-lg leading-8">Eine kleine Schuldatenbank mit erfundenen Daten. Du kannst nichts kaputt machen: Jede Abfrage beginnt mit einer frischen Kopie.</p>
      <SchemaOverview />
      <p id="sql-beispiele" className="mt-6 text-base font-medium">Beispiele</p>
      <div role="group" aria-labelledby="sql-beispiele" className="mt-2 flex flex-wrap gap-2">
        {examples.map((example) => <LabButton key={example.label} onClick={() => setSql(example.sql)}>{example.label}</LabButton>)}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="min-w-0">
          <CodeEditor value={sql} onChange={setSql} label="SQL-Abfrage" className="h-56" />
          <LabButton primary className="mt-4" onClick={run}>
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            Ausführen
          </LabButton>
        </div>
        <div role="region" aria-label="Ergebnis der Abfrage" aria-live="polite" tabIndex={0} className={`${labPanel} min-h-56 min-w-0 overflow-auto`}>
          {result === null && <p className="text-base text-muted-foreground">Hier erscheint das Ergebnis.</p>}
          {result === "running" && <p className="text-base text-muted-foreground">Wird ausgeführt …</p>}
          {result && result !== "running" && <SqlResultView result={result} />}
        </div>
      </div>
    </div>
  )
}
