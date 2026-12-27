import { schoolTables } from "@/content/school-database"
import type { SqlResult } from "@/lib/sql"

const cellClass = "border-b border-white/15 px-3 py-2 text-left"

export function SqlResultView({ result }: { result: SqlResult }) {
  if (result.error !== null) return <p className="text-base leading-7 text-red-300">{result.error}</p>
  if (!result.tables.length) return <p className="text-base text-muted-foreground">Ausgeführt. Diese Abfrage liefert keine Zeilen.</p>

  return (
    <div className="space-y-6">
      {result.tables.map((table, index) => (
        <div key={index}>
          <table className="w-full text-base">
            <thead>
              <tr>
                {table.columns.map((column, i) => (
                  <th key={i} scope="col" className={`${cellClass} font-semibold`}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.values.slice(0, 100).map((row, i) => (
                <tr key={i}>
                  {row.map((value, j) => (
                    <td key={j} className={cellClass}>{value ?? "NULL"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-sm text-muted-foreground">
            {table.values.length === 1 ? "1 Zeile" : `${table.values.length} Zeilen`}
            {table.values.length > 100 && ", gezeigt werden die ersten 100"}
          </p>
        </div>
      ))}
    </div>
  )
}

/** Names of the tables and columns that queries can use. */
export function SchemaOverview() {
  return (
    <dl className="mt-4 grid gap-3 text-base sm:grid-cols-3">
      {schoolTables.map((table) => (
        <div key={table.name} className="rounded-xl bg-card px-4 py-3">
          <dt className="font-mono font-semibold">{table.name}</dt>
          <dd className="mt-1 font-mono text-sm leading-6 text-neutral-300">{table.columns.join(", ")}</dd>
        </div>
      ))}
    </dl>
  )
}
