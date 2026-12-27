import type { Resource, ResourceKind } from "@/content/materials"
import type { Unit } from "@/content/plans"

/** Grades whose curriculum can be extended in the editor. */
export const EDITABLE_GRADES = ["5/6", "7/8", "9/10"] as const
export type EditableGrade = (typeof EDITABLE_GRADES)[number]

export const RESOURCE_KINDS: ResourceKind[] = ["Datei", "Übung", "Video", "Werkzeug", "Webseite"]

export interface CustomMaterial extends Resource {
  /** Id of the topic in materials.ts that lists it. */
  topic: string
}

/** Content of content/eigene-inhalte.json, written by the page /verwaltung/. */
export interface CustomContent {
  materials: CustomMaterial[]
  units: Record<EditableGrade, Unit[]>
}

/** Web addresses and pages of this site; anything else, such as javascript:, is refused. */
export function isSafeHref(href: string) {
  if (/^\/(?![/\\])/.test(href)) return true
  try {
    return /^https?:\/\//i.test(href) && ["http:", "https:"].includes(new URL(href).protocol)
  } catch {
    return false
  }
}

const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== ""
const isTextList = (value: unknown): value is string[] => Array.isArray(value) && value.every(isText)
const isPositive = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value > 0

export function materialProblem(material: CustomMaterial): string | null {
  if (!isText(material.label)) return "Der Titel fehlt."
  if (!isText(material.topic)) return "Das Thema fehlt."
  if (!RESOURCE_KINDS.includes(material.kind)) return "Die Art fehlt."
  if (!isText(material.href)) return material.kind === "Datei" ? "Wähle eine Datei aus." : "Die Adresse fehlt."
  if (!isSafeHref(material.href)) return "Die Adresse muss mit https:// beginnen, eine Seite dieser Webseite mit /."
  if (material.units !== undefined && !isTextList(material.units)) return "Die Einheiten sind ungültig."
  return null
}

export function unitProblem(unit: Unit): string | null {
  if (!isText(unit.id) || !/^[a-z0-9-]+$/.test(unit.id)) return "Die Kennung ist ungültig."
  if (!isText(unit.number)) return "Die Nummer fehlt."
  if (!isText(unit.title)) return "Der Titel fehlt."
  if (!isPositive(unit.hours)) return "Die Stundenzahl fehlt."
  if (unit.weeks !== undefined && !isPositive(unit.weeks)) return "Die Wochenzahl ist ungültig."
  if (!isTextList(unit.goals) || !unit.goals.length) return "Nenne mindestens ein Lernziel."
  if (typeof unit.fields !== "string") return "Die Inhaltsfelder sind ungültig."
  if (![unit.topics, unit.general, unit.specific].every(isTextList)) return "Eine Liste ist ungültig."
  if (unit.assessment !== undefined && !isText(unit.assessment)) return "Die Bewertung ist ungültig."
  return null
}

/** Checks the file, so that a damaged one stops the build instead of the page. */
export function parseContent(value: unknown): CustomContent {
  const data = value as Partial<CustomContent> | null
  if (!data || !Array.isArray(data.materials) || !data.units) throw new Error("eigene-inhalte.json hat nicht den erwarteten Aufbau.")
  for (const material of data.materials) {
    const problem = materialProblem(material)
    if (problem) throw new Error(`Material „${material?.label}“: ${problem}`)
  }
  const ids = new Set<string>()
  for (const grade of EDITABLE_GRADES) {
    const units = data.units[grade]
    if (!Array.isArray(units)) throw new Error(`Der Lehrplan ${grade} fehlt.`)
    for (const unit of units) {
      const problem = unitProblem(unit) ?? (ids.has(unit.id) ? "Die Kennung kommt doppelt vor." : null)
      if (problem) throw new Error(`Einheit „${unit?.title}“: ${problem}`)
      ids.add(unit.id)
    }
  }
  return data as CustomContent
}

export const serialize = (content: CustomContent) => `${JSON.stringify(content, null, 2)}\n`

/** New id that no unit uses yet, for example "5-6-e1". Ids stay when units are reordered. */
export function newUnitId(content: CustomContent, grade: EditableGrade) {
  const prefix = `${grade.replace("/", "-")}-e`
  const used = content.units[grade].map((unit) => Number(unit.id.replace(prefix, "")) || 0)
  return `${prefix}${Math.max(0, ...used) + 1}`
}

/** File name that works in every address: "Übung 1 (neu).pdf" becomes "uebung-1-neu.pdf". */
export function safeFileName(name: string, taken: string[] = []) {
  const dot = name.lastIndexOf(".")
  const clean = (text: string) =>
    text.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
      .normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
  const base = clean(dot > 0 ? name.slice(0, dot) : name) || "datei"
  const extension = dot > 0 ? `.${clean(name.slice(dot + 1))}` : ""
  let result = base + extension
  for (let i = 2; taken.includes(result); i++) result = `${base}-${i}${extension}`
  return result
}
