import { url } from "@/lib/url"
import { schoolDatabase } from "@/content/school-database"

export interface SqlTable {
  columns: string[]
  values: (string | number | null)[][]
}

export type SqlResult = { tables: SqlTable[]; error: null } | { tables: null; error: string }

const TIMEOUT = 8000

const hints: [RegExp, string][] = [
  [/no such table: (\S+)/, "Eine Tabelle „$1“ gibt es nicht. Schau in der Übersicht nach, wie die Tabellen heißen."],
  [/no such column: (\S+)/, "Eine Spalte „$1“ gibt es nicht. Text gehört in einfache Anführungszeichen: 'Text'."],
  [/near "([^"]*)": syntax error/, "Bei „$1“ stimmt die Schreibweise nicht. Fehlt davor ein Komma oder ein Wort?"],
  [/incomplete input/, "Die Abfrage ist noch nicht zu Ende. Fehlt eine Klammer oder ein Anführungszeichen?"],
  [/ambiguous column name: (\S+)/, "Die Spalte „$1“ gibt es in mehreren Tabellen. Schreib den Tabellennamen davor."],
]

const explain = (message: string) => {
  for (const [pattern, text] of hints) {
    const match = message.match(pattern)
    if (match) return text.replace("$1", match[1] ?? "")
  }
  return message
}

/**
 * Runs statements against a fresh copy of the school database. Each call has
 * its own worker: nothing is left behind, and an endless query can be stopped.
 */
export function runSql(sql: string): Promise<SqlResult> {
  return new Promise((resolve) => {
    const worker = new Worker(url("/vendor/sqljs/worker.sql-wasm.js"))
    const finish = (result: SqlResult) => {
      clearTimeout(timer)
      worker.terminate()
      resolve(result)
    }
    const timer = setTimeout(() => finish({ tables: null, error: "Das dauert zu lange. Die Abfrage wurde angehalten." }), TIMEOUT)
    worker.onerror = () => finish({ tables: null, error: "Die Datenbank konnte nicht geladen werden. Prüfe deine Internetverbindung." })
    worker.onmessage = ({ data }) => {
      if (data.error) return finish({ tables: null, error: explain(String(data.error)) })
      if (data.id === "open") return worker.postMessage({ id: "fill", action: "exec", sql: schoolDatabase })
      if (data.id === "fill") return worker.postMessage({ id: "query", action: "exec", sql })
      finish({ tables: data.results as SqlTable[], error: null })
    }
    worker.postMessage({ id: "open", action: "open" })
  })
}
