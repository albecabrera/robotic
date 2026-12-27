"use client"

import { ChevronRight } from "lucide-react"
import { BlenderLoop, type LoopName } from "@/components/ui/blender-loop"
import { labs, type LabId } from "@/content/labs"
import { learningPaths } from "@/content/paths"
import { pathProgress } from "@/lib/path-progress"
import { useProgress } from "@/lib/progress"
import { url } from "@/lib/url"

const areas: { loop: LoopName; title: string; text: string; href: string }[] = [
  { loop: "stage-projects", title: "Lernpfade", text: "Schritt für Schritt programmieren lernen, mit sofortiger Rückmeldung.", href: "/lernpfade/" },
  { loop: "stage-materials", title: "Übungen", text: "Einzelne Aufgaben zu Python, HTML und SQL direkt im Browser.", href: "/ueben/" },
  { loop: "stage-videos", title: "Lernvideos", text: "Wichtige Themen zu Hause in Ruhe wiederholen.", href: "/#lernvideos" },
]

const labLoops: Record<LabId, LoopName> = { binaer: "bits", caesar: "lock", sortieren: "sorting", automaten: "automaton", sql: "database" }

/** Leads to everything that students can do themselves, and back to where they stopped. */
export default function LearnSection() {
  const progress = useProgress()
  const started = learningPaths.find((path) => {
    const { count, complete } = pathProgress(path, progress)
    return count > 0 && !complete
  })
  const next = started && pathProgress(started, progress).next

  return (
    <section id="lernen" aria-labelledby="lernen-titel" className="section-shell section-gap">
      <div className="mx-auto max-w-screen-xl">
        <h2 id="lernen-titel" className="heading-2">Lernen, indem du es selbst machst</h2>
        {started && (
          <p className="mt-4 text-lg">
            Weiter mit{" "}
            <a href={url(`/lernpfade/${started.slug}/#schritt-${next! + 1}`)} className="font-semibold underline underline-offset-4">
              {started.title}, Schritt {next! + 1}
            </a>
          </p>
        )}
        <div className="mt-8 grid gap-x-6 gap-y-10 md:grid-cols-3">
          {areas.map((area) => (
            <a key={area.title} href={url(area.href)} className="group block">
              <div className="aspect-[16/11] overflow-hidden rounded-2xl border border-white/10 bg-black transition-colors group-hover:border-white/40">
                <BlenderLoop name={area.loop} />
              </div>
              <h3 className="mt-4 flex items-center gap-1 text-2xl font-semibold underline-offset-4 group-hover:underline">
                {area.title}
                <ChevronRight className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
              </h3>
              <p className="mt-1 text-lg leading-7 text-muted-foreground">{area.text}</p>
            </a>
          ))}
        </div>

        <h3 className="mt-14 text-2xl font-semibold">
          <a href={url("/labor/")} className="underline-offset-4 hover:underline">Im Labor ausprobieren</a>
        </h3>
        <ul className="mt-2 grid grid-cols-2 gap-x-4 sm:grid-cols-3 lg:grid-cols-5">
          {labs.map((lab) => (
            <li key={lab.id}>
              <a href={url(`/labor/${lab.id}/`)} className="group block pb-4">
                <BlenderLoop name={labLoops[lab.id]} className="w-full max-w-44" />
                <span className="text-lg font-medium underline-offset-4 group-hover:underline">{lab.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
