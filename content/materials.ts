import type { Grade } from "@/contexts/grade-context"
import { parseContent } from "@/lib/custom-content"
import { labs } from "./labs"
import { learningPaths } from "./paths"
import customContent from "./eigene-inhalte.json"
import { videos } from "./videos"

export type ResourceKind = "Lernpfad" | "Labor" | "Übung" | "Video" | "Werkzeug" | "Webseite" | "Datei"

export interface Resource {
  kind: ResourceKind
  label: string
  /** Paths starting with "/" are pages or files of this site; put files into public/material. */
  href: string
  /** Curriculum units (see lehrplan-units.json) that show this resource. */
  units?: string[]
}

export interface Topic {
  id: string
  title: string
  description: string
  level: string
  /** Missing means the topic suits every grade. */
  grades?: Grade[]
  resources: Resource[]
}

const video = (name: string, units?: string[]): Resource => {
  const match = videos.find((v) => v.name === name)
  if (!match) throw new Error(`Unknown video: ${name}`)
  return { kind: "Video", label: name, href: match.href, units }
}

const topics: Topic[] = [
  {
    id: "bloecke",
    title: "Blockprogrammierung",
    description: "Programme aus Bausteinen zusammensetzen, ganz ohne Tippfehler.",
    level: "Kl. 5–7",
    grades: ["5/6", "7/8"],
    resources: [
      { kind: "Werkzeug", label: "Scratch", href: "https://scratch.mit.edu/", units: ["7-8-5"] },
      { kind: "Werkzeug", label: "Cubi", href: "https://it-for-kids.org/cubi/" },
    ],
  },
  {
    id: "apps",
    title: "App Inventor & XLogo",
    description: "Eigene Apps bauen und mit der Turtle zeichnen.",
    level: "Kl. 7–8",
    grades: ["7/8"],
    resources: [
      { kind: "Werkzeug", label: "XLogo", href: "https://xlogo.inf.ethz.ch/release/latest/#/", units: ["7-8-5"] },
      { kind: "Werkzeug", label: "App Inventor", href: "https://appinventor.mit.edu/" },
      { kind: "Übung", label: "Ein Quadrat zeichnen", href: "/ueben/#quadrat", units: ["9-10-3"] },
      { kind: "Übung", label: "Geheimschrift nach Caesar", href: "/ueben/#caesar", units: ["7-8-4", "9-10-2"] },
    ],
  },
  {
    id: "automaten",
    title: "Automaten",
    description: "Zustände und Übergänge verstehen und eigene Automaten bauen.",
    level: "Kl. 7–8",
    grades: ["7/8"],
    resources: [
      { kind: "Werkzeug", label: "Flaci", href: "https://flaci.com/home/", units: ["7-8-6"] },
      { kind: "Werkzeug", label: "Kara", href: "https://www.swisseduc.ch/informatik/karatojava/kara/", units: ["7-8-6"] },
    ],
  },
  {
    id: "programmieren",
    title: "Grundlagen Programmieren",
    description: "Variablen, Bedingungen und Schleifen mit Python.",
    level: "Kl. 8–10",
    grades: ["7/8", "9/10"],
    resources: [
      { kind: "Übung", label: "Dein erstes Programm", href: "/ueben/#hallo", units: ["9-10-3"] },
      { kind: "Übung", label: "Zahlenraten", href: "/ueben/#zahlenraten", units: ["9-10-3", "9-10-4"] },
      { kind: "Übung", label: "Finde die Fehler", href: "/ueben/#fehler", units: ["9-10-4"] },
      { kind: "Werkzeug", label: "TigerJython", href: "https://tigerjython.ch/", units: ["9-10-3", "9-10-5"] },
      { kind: "Werkzeug", label: "Calliope", href: "https://calliope.cc/", units: ["9-10-5"] },
      video("Algorithmisches Denken", ["7-8-5", "9-10-4"]),
      video("Python-Grundlagen", ["9-10-3"]),
      video("Debugging", ["9-10-4"]),
    ],
  },
  {
    id: "web",
    title: "Webentwicklung",
    description: "Webseiten mit HTML aufbauen und mit CSS gestalten.",
    level: "Kl. 9/10",
    grades: ["9/10"],
    resources: [
      { kind: "Übung", label: "Deine erste Webseite", href: "/ueben/#webseite", units: ["9-10-1"] },
      { kind: "Übung", label: "Gestalten mit CSS", href: "/ueben/#css", units: ["9-10-1"] },
      { kind: "Übung", label: "Ein Stundenplan als Tabelle", href: "/ueben/#tabelle", units: ["9-10-1"] },
      video("Webentwicklung", ["9-10-1"]),
      { kind: "Webseite", label: "HTML-Referenz (MDN, Englisch)", href: "https://developer.mozilla.org/en-US/docs/Web/HTML", units: ["9-10-1"] },
    ],
  },
  {
    id: "daten",
    title: "Datenbanken & KI",
    description: "Daten abfragen und verstehen, wie Maschinen lernen.",
    level: "Kl. 9/10 und Oberstufe",
    grades: ["9/10", "EF–Q2"],
    resources: [
      { kind: "Übung", label: "Wer ist in der 9a?", href: "/ueben/#sql-auswahl", units: ["9-10-7"] },
      { kind: "Übung", label: "Wer macht Robotik?", href: "/ueben/#sql-verbinden", units: ["9-10-7"] },
      { kind: "Webseite", label: "Datenbanken (inf-schule.de)", href: "https://inf-schule.de/datenbanksysteme/", units: ["9-10-7"] },
      video("Datenbanken & SQL", ["9-10-7"]),
      { kind: "Webseite", label: "Künstliche Intelligenz (inf-schule.de)", href: "https://inf-schule.de/ki", units: ["9-10-8"] },
      video("KI im Unterricht", ["9-10-8"]),
    ],
  },
  {
    id: "projektarbeit",
    title: "Projekte & Lernen",
    description: "Projekte dokumentieren, Versionen verwalten und gut vorbereitet sein.",
    level: "Alle",
    resources: [video("Dokumentation"), video("Versionierung"), video("Lernstrategie")],
  },
]

const custom = parseContent(customContent).materials

const unknown = custom.find((material) => !topics.some((topic) => topic.id === material.topic))
if (unknown) throw new Error(`Unknown topic: ${unknown.topic}`)

/** All topics, including what was added on the page /verwaltung/. */
export const materials: Topic[] = topics.map((topic) => ({
  ...topic,
  resources: [...topic.resources, ...custom.filter((material) => material.topic === topic.id)],
}))

export const isExternal = (href: string) => !href.startsWith("/")

const interactive: Resource[] = [
  ...learningPaths.map((path): Resource => ({ kind: "Lernpfad", label: path.title, href: `/lernpfade/${path.slug}/`, units: path.units })),
  ...labs.map((lab): Resource => ({ kind: "Labor", label: lab.title, href: `/labor/${lab.id}/`, units: [...lab.units] })),
]

export const resourcesForUnit = (unitId: string) =>
  [...interactive, ...materials.flatMap((topic) => topic.resources)].filter((resource) => resource.units?.includes(unitId))
