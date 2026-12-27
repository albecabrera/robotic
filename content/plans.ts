import units from "./lehrplan-units.json"
import type { Grade } from "@/contexts/grade-context"
import { accent } from "@/lib/accents"
import { parseContent } from "@/lib/custom-content"
import customContent from "./eigene-inhalte.json"

/** One "Unterrichtsvorhaben". Texts come from the documents in public/docs. */
export interface Unit {
  /** Also the anchor on the curriculum page: #uv-<id>. */
  id: string
  number: string
  title: string
  hours: number
  weeks?: number
  fields: string
  topics: string[]
  /** Completes the sentence "Du lernst, …". */
  goals: string[]
  general: string[]
  specific: string[]
  assessment?: string
}

export interface Plan {
  grade: Grade
  slug: string
  label: string
  title: string
  color: string
  units: Unit[]
  note?: string
  document?: { path: string; label: string }
}

const custom = parseContent(customContent).units

export const plans: Plan[] = [
  {
    grade: "5/6",
    slug: "klasse-5-6",
    label: "Klasse 5/6",
    title: "Orientierung und erste digitale Werkzeuge",
    color: accent.orange,
    units: custom["5/6"],
    note: custom["5/6"].length ? undefined : "Der ausführliche schulinterne Lehrplan für 5/6 ist in Vorbereitung. Hier siehst du schon, worum es geht.",
  },
  {
    grade: "7/8",
    slug: "klasse-7-8",
    label: "Klasse 7/8",
    title: "Strukturen verstehen und anwenden",
    color: accent.purple,
    units: [...units["7/8"], ...custom["7/8"]],
    note: "Dieser Plan gilt für Informatik im Wahlpflichtbereich (WP), also für alle, die das Fach gewählt haben.",
    document: { path: "/docs/lehrplan-7-8.pdf", label: "Lehrplan 7/8 (PDF)" },
  },
  {
    grade: "9/10",
    slug: "klasse-9-10",
    label: "Klasse 9/10",
    title: "Informatik vertiefen und Projekte umsetzen",
    color: accent.blue,
    units: [...units["9/10"], ...custom["9/10"]],
    document: { path: "/docs/lehrplan-9-10.docx", label: "Lehrplan 9/10 (Word)" },
  },
  {
    grade: "EF–Q2",
    slug: "oberstufe",
    label: "Oberstufe",
    title: "Informatik in der gymnasialen Oberstufe",
    color: accent.green,
    units: [],
    note: "Informatik wird an unserer Schule derzeit nicht in der gymnasialen Oberstufe angeboten. Die Einführung ist für das Schuljahr 2027/28 geplant.",
  },
]

export const totalHours = (plan: Plan) => plan.units.reduce((sum, unit) => sum + unit.hours, 0)

export const planHref = (grade: Grade) => `/lehrplaene/#${plans.find((p) => p.grade === grade)!.slug}`

export const topics56 = [
  "Digitale Identität",
  "Algorithmen",
  "Codierungen",
  "Automaten",
  "Verschlüsselung",
  "KI und maschinelles Lernen",
  "Datenschutz",
  "Programmieren",
]
