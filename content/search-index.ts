import type { Grade } from "@/contexts/grade-context"
import { exercises, languageLabel } from "./exercises"
import { familyPages, familyPath } from "./families"
import { faqs } from "./faq"
import { labs, type LabId } from "./labs"
import { materials } from "./materials"
import { learningPaths } from "./paths"
import { plans } from "./plans"
import { projects } from "./projects"
import { videos } from "./videos"

export type SearchGroup = "Lernpfade" | "Lehrpläne" | "Übungen" | "Labor" | "Materialien" | "Projekte" | "Videos" | "Fragen" | "Für Lehrkräfte" | "Familien"

export interface SearchEntry {
  group: SearchGroup
  title: string
  detail: string
  href: string
  /** Set when the target is hidden for other grades. */
  grades?: Grade[]
  /** Searched but not shown. */
  text: string
}

const gradeWords: Record<Grade, string> = {
  "5/6": "Klasse 5 6 fünf sechs",
  "7/8": "Klasse 7 8 sieben acht",
  "9/10": "Klasse 9 10 neun zehn",
  "EF–Q2": "Oberstufe EF Q1 Q2 Abitur",
}

const labWords: Record<LabId, string> = {
  binaer: "Binärzahlen Hexadezimal ASCII Bits Bytes",
  caesar: "Kryptografie Geheimschrift entschlüsseln Schlüssel",
  sortieren: "Bubblesort Selectionsort Insertionsort Algorithmen Sortierverfahren",
  automaten: "endliche Automaten DEA Zustände",
  sql: "Datenbanken Abfragen SELECT",
}

export const searchIndex: SearchEntry[] = [
  ...learningPaths.map((path) => ({
    group: "Lernpfade" as const,
    title: path.title,
    detail: `${path.steps.length} Schritte, ${path.level}`,
    href: `/lernpfade/${path.slug}/`,
    text: [path.description, "lernen Kurs programmieren", ...path.steps.map((step) => step.title), ...path.grades.map((g) => gradeWords[g])].join(" "),
  })),
  ...plans.map((plan) => ({
    group: "Lehrpläne" as const,
    title: `Lehrplan ${plan.label}`,
    detail: plan.title,
    href: `/lehrplaene/#${plan.slug}`,
    text: gradeWords[plan.grade],
  })),
  ...plans.flatMap((plan) =>
    plan.units.map((unit) => ({
      group: "Lehrpläne" as const,
      title: unit.title,
      detail: `${plan.label}, etwa ${unit.hours} Stunden`,
      href: `/lehrplaene/#uv-${unit.id}`,
      text: [gradeWords[plan.grade], unit.fields, ...unit.topics, ...unit.goals].join(" "),
    })),
  ),
  ...exercises.map((exercise) => ({
    group: "Übungen" as const,
    title: exercise.title,
    detail: `${languageLabel[exercise.language]}, ${exercise.level}`,
    href: `/ueben/#${exercise.id}`,
    text: `${exercise.task} ${exercise.turtle ? "Turtle" : ""} programmieren Aufgabe`,
  })),
  ...labs.map((lab) => ({
    group: "Labor" as const,
    title: lab.title,
    detail: "interaktiv",
    href: `/labor/${lab.id}/`,
    text: `${lab.description} Simulation ausprobieren ${labWords[lab.id]}`,
  })),
  ...materials.map((topic) => ({
    group: "Materialien" as const,
    title: topic.title,
    detail: topic.level,
    href: `/#material-${topic.id}`,
    grades: topic.grades,
    text: [topic.description, ...topic.resources.map((r) => r.label), ...(topic.grades ?? []).map((g) => gradeWords[g])].join(" "),
  })),
  ...projects.map((project) => ({
    group: "Projekte" as const,
    title: project.title,
    detail: project.tags.join(", "),
    href: `/#projekt-${project.id}`,
    grades: project.grades,
    text: [project.desc, ...project.grades.map((g) => gradeWords[g])].join(" "),
  })),
  ...videos.map((video) => ({
    group: "Videos" as const,
    title: video.name,
    detail: "öffnet YouTube",
    href: video.href,
    text: `${video.text} Lernvideo`,
  })),
  ...faqs.map((faq) => ({
    group: "Fragen" as const,
    title: faq.question,
    detail: "",
    href: `/#frage-${faq.id}`,
    text: `${faq.answer} ${faq.keywords ?? ""}`,
  })),
  {
    group: "Für Lehrkräfte",
    title: "Für den Unterricht",
    detail: "Stunden für den Beamer",
    href: "/unterricht/",
    text: "Beamer Präsentation Timer QR-Code Lösung Lehrer Lehrerin",
  },
  {
    group: "Für Lehrkräfte",
    title: "Arbeitsblätter",
    detail: "zum Ausdrucken",
    href: "/arbeitsblatt/",
    text: "Arbeitsblatt drucken Papier A4 PDF Lehrer Lehrerin",
  },
  ...familyPages.map((page) => ({
    group: "Familien" as const,
    title: page.title,
    detail: page.name,
    href: familyPath(page.code),
    text: `${page.sections.map((section) => section.title).join(" ")} Eltern Familie Sprache Übersetzung Englisch Türkisch Arabisch Spanisch English Türkçe Español`,
  })),
]

const normalize = (text: string) =>
  text.toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/\p{M}/gu, "")

const words = (text: string) => normalize(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean)

const prepared = searchIndex.map((entry) => ({
  entry,
  title: words(entry.title),
  all: words(`${entry.group} ${entry.title} ${entry.detail} ${entry.text}`),
}))

// Short terms such as "KI" or "7" have to match a whole word, or they match nearly everything.
const matches = (list: string[], term: string) =>
  list.some((word) => (term.length < 3 ? word === term : word.includes(term)))

/** Entries that contain every search term; matches in the title come first. */
export function search(query: string): SearchEntry[] {
  const terms = words(query)
  if (!terms.length) return []
  return prepared
    .filter(({ all }) => terms.every((term) => matches(all, term)))
    .map((item) => ({ ...item, score: terms.filter((term) => matches(item.title, term)).length }))
    .sort((a, b) => b.score - a.score)
    .map(({ entry }) => entry)
}
