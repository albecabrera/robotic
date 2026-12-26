import { ExternalLink } from "lucide-react"
import { BlenderLoop, type LoopName } from "@/components/ui/blender-loop"
import { inhaltsfelder, phasen, sekISchwerpunkte } from "@/content/curriculum-overview"
import { topics56 } from "@/content/plans"

function OfficialPlan({ href, children }: { href: string; children: string }) {
  return (
    <p className="mt-8 text-base leading-7 text-muted-foreground">
      Die Inhalte orientieren sich am{" "}
      <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-foreground underline underline-offset-4">
        {children}
        <ExternalLink className="h-4 w-4" aria-label="öffnet neuen Tab" />
      </a>
    </p>
  )
}

function FieldGrid({ items }: { items: { loop: LoopName; title: string; desc: string; phasen?: string }[] }) {
  return (
    <div className="swipe-row mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div key={item.title} className="rounded-xl border border-border bg-card p-5">
          <BlenderLoop name={item.loop} className="-ml-2 -mt-2 mb-1 w-28" />
          <h4 className="text-lg font-semibold">{item.title}</h4>
          {item.phasen && <p className="mt-1 text-base">{item.phasen}</p>}
          <p className="mt-2 text-base leading-6 text-muted-foreground">{item.desc}</p>
        </div>
      ))}
    </div>
  )
}

export function LowerSecondaryOverview({ color }: { color: string }) {
  return (
    <>
      <h3 className="mt-10 heading-3">Themen in 5/6</h3>
      <ul className="mt-4 grid gap-x-8 text-lg sm:grid-cols-2 lg:grid-cols-4">
        {topics56.map((topic) => (
          <li key={topic} className="border-t py-3" style={{ borderColor: `${color}66` }}>
            {topic}
          </li>
        ))}
      </ul>
      <h3 className="mt-14 heading-3">Schwerpunkte in der Sekundarstufe I</h3>
      <p className="mt-3 max-w-3xl text-base leading-7 text-muted-foreground">
        Diese Bereiche begleiten den Unterricht von Klasse 5 bis 10. Die Schülerinnen und Schüler sollen digitale Technologien nicht nur nutzen, sondern verstehen, kritisch hinterfragen und kreativ mitgestalten.
      </p>
      <FieldGrid items={sekISchwerpunkte} />
      <OfficialPlan href="https://lehrplannavigator.nrw.de/sekundarstufe-i/gesamtschule/informatik-neu-ab-20212022-gesamtschule">
        Kernlehrplan Informatik NRW für die Sekundarstufe I
      </OfficialPlan>
    </>
  )
}

export function UpperSecondaryOverview() {
  return (
    <>
      <h3 className="mt-10 heading-3">Geplante Themen nach Jahrgang</h3>
      <div className="mt-6 grid gap-8 md:grid-cols-3">
        {phasen.map((phase) => (
          <div key={phase.label} className="border-t-2 pt-4" style={{ borderColor: phase.color }}>
            <h4 className="text-lg font-semibold">
              {phase.label}: {phase.title}
            </h4>
            <ul className="mt-3 space-y-2 text-base leading-6 text-muted-foreground">
              {phase.themen.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <h3 className="mt-14 heading-3">Die fünf Inhaltsfelder des Kernlehrplans</h3>
      <FieldGrid items={inhaltsfelder} />
      <OfficialPlan href="https://lehrplannavigator.nrw.de/sekundarstufe-ii/kernlehrplaene-fuer-die-gymnasiale-oberstufe-ab-2013/informatik-gymnasiale">
        Kernlehrplan Informatik NRW für die gymnasiale Oberstufe
      </OfficialPlan>
    </>
  )
}
