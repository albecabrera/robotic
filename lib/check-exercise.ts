import { htmlChecks, pythonChecks } from "@/content/checks"
import type { Exercise } from "@/content/exercises"
import { runPython } from "@/lib/python-check"
import { runSql, type SqlTable } from "@/lib/sql"

export interface CheckResult {
  solved: boolean
  message: string
}

const failed = (message: string): CheckResult => ({ solved: false, message })
const solved: CheckResult = { solved: true, message: "Richtig gelöst!" }

async function checkPython(exercise: Exercise, code: string): Promise<CheckResult> {
  const check = pythonChecks[exercise.id]
  const variant = check.variant?.(code)
  const runs = await Promise.all([
    ...(check.runs ?? [[]]).map((inputs) => runPython(code, inputs)),
    ...(variant ? [runPython(variant)] : []),
  ])
  const error = runs.find((run) => run.error)?.error
  if (error === "TIMEOUT") return failed("Das Programm hört nicht auf. Endet deine Schleife?")
  if (error?.includes("LIMIT")) return failed("Das Programm gibt sehr viel aus. Endet deine Schleife?")
  if (error?.includes("INPUT")) return failed("Das Programm fragt öfter nach als erwartet. Endet deine Schleife?")
  if (error) return failed("Das Programm bricht mit einem Fehler ab. Drück auf „Starten“, dann siehst du, in welcher Zeile.")
  const problem = check.test(runs, code)
  return problem ? failed(problem) : solved
}

const rowsOf = (table: SqlTable | undefined, ordered: boolean) => {
  const rows = (table?.values ?? []).map((row) => JSON.stringify(row))
  return ordered ? rows : rows.sort()
}

/** Compares tables; the order counts only when the task asks for one. */
export function compareTables(actual: SqlTable | undefined, expected: SqlTable, ordered: boolean): string | null {
  if (!actual) return "Die Abfrage liefert noch keine Tabelle. Sie beginnt mit SELECT."
  if (actual.columns.length !== expected.columns.length) {
    return `Gefragt ${expected.columns.length === 1 ? "ist eine Spalte" : `sind ${expected.columns.length} Spalten`}, deine Abfrage zeigt ${actual.columns.length}.`
  }
  if (actual.values.length !== expected.values.length) return `Deine Abfrage zeigt ${actual.values.length} Zeilen, es sollten ${expected.values.length} sein.`
  if (rowsOf(actual, false).join() !== rowsOf(expected, false).join()) return "Die Anzahl passt, aber die Werte sind andere als gefragt."
  return ordered && rowsOf(actual, true).join() !== rowsOf(expected, true).join() ? "Die Zeilen stimmen, nur die Reihenfolge noch nicht." : null
}

async function checkSql(exercise: Exercise, code: string): Promise<CheckResult> {
  const [actual, expected] = await Promise.all([runSql(code), runSql(exercise.solution)])
  if (actual.error !== null) return failed(actual.error)
  if (expected.error !== null) return failed(expected.error)
  const problem = compareTables(actual.tables.at(-1), expected.tables[0], /order\s+by/i.test(exercise.solution))
  return problem ? failed(problem) : solved
}

/** Tells whether the code solves the exercise, with a helpful sentence if not. */
export async function checkExercise(exercise: Exercise, code: string): Promise<CheckResult> {
  try {
    if (exercise.language === "python") return await checkPython(exercise, code)
    if (exercise.language === "sql") return await checkSql(exercise, code)
    const problem = htmlChecks[exercise.id](new DOMParser().parseFromString(code, "text/html"))
    return problem ? failed(problem) : solved
  } catch {
    return failed("Die Prüfung konnte nicht geladen werden. Prüfe deine Internetverbindung und versuch es noch einmal.")
  }
}
