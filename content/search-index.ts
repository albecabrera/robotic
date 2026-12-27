import type { Grade } from "@/contexts/grade-context"
import { exercises } from "./exercises"
import { faqs } from "./faq"
import { materials } from "./materials"
import { plans } from "./plans"
import { projects } from "./projects"
import { videos } from "./videos"

export type SearchGroup = "Lehrpläne" | "Übungen" | "Materialien" | "Projekte" | "Videos" | "Fragen"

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

export const searchIndex: SearchEntry[] = [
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
    detail: `${exercise.language === "python" ? "Python" : "HTML und CSS"}, ${exercise.level}`,
    href: `/ueben/#${exercise.id}`,
    text: `${exercise.task} ${exercise.turtle ? "Turtle" : ""} programmieren Aufgabe`,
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
