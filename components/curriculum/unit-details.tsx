import { ChevronDown } from "lucide-react"
import { ResourceLinks } from "@/components/ui/resource-links"
import { resourcesForUnit } from "@/content/materials"
import type { Unit } from "@/content/plans"

function Bullets({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`list-disc space-y-1.5 pl-5 text-base leading-7 marker:text-muted-foreground ${className}`}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

interface UnitDetailsProps {
  id: string
  unit: Unit
  color: string
  open: boolean
  onToggle: (open: boolean) => void
}

/** One unit: goals and practice for students first, competences for teachers folded below. */
export function UnitDetails({ id, unit, color, open, onToggle }: UnitDetailsProps) {
  const resources = resourcesForUnit(unit.id)

  return (
    <details
      id={id}
      open={open}
      onToggle={(event) => {
        // The nested teacher section also fires toggle events.
        if (event.target === event.currentTarget) onToggle(event.currentTarget.open)
      }}
      className="group scroll-mt-28 border-t border-border"
    >
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
        <span className="w-9 shrink-0 text-lg font-semibold" style={{ color }}>
          {unit.number}
        </span>
        <h3 className="text-lg font-semibold sm:text-xl">{unit.title}</h3>
        <span className="ml-auto shrink-0 text-base text-muted-foreground">{unit.hours} Std.</span>
        <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180 print:hidden" aria-hidden="true" />
      </summary>

      <div className="pb-8 sm:pl-13">
        <div className="grid gap-8 lg:grid-cols-[3fr_2fr] lg:gap-12 print:grid-cols-[3fr_2fr]">
          <div>
            <h4 className="text-lg font-semibold">Du lernst, …</h4>
            <Bullets items={unit.goals} className="mt-3" />
          </div>
          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-semibold">Dauer</h4>
              <p className="mt-1 text-base">
                Etwa {unit.hours} Unterrichtsstunden{unit.weeks ? ` in ${unit.weeks} Wochen` : ""}
              </p>
            </div>
            {unit.assessment && (
              <div>
                <h4 className="text-lg font-semibold">Bewertung</h4>
                <p className="mt-1 text-base leading-7">{unit.assessment}</p>
              </div>
            )}
            {resources.length > 0 && (
              <div className="print:hidden">
                <h4 className="text-lg font-semibold">Dazu üben und nachschauen</h4>
                <div className="mt-1">
                  <ResourceLinks resources={resources} />
                </div>
              </div>
            )}
          </div>
        </div>

        <details className="group/teacher mt-6 rounded-xl bg-card px-5">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-base font-medium [&::-webkit-details-marker]:hidden">
            Für Lehrkräfte: Kompetenzen und Inhaltsfelder
            <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open/teacher:rotate-180 print:hidden" aria-hidden="true" />
          </summary>
          <div className="space-y-6 pb-6 pt-2">
            <div>
              <h4 className="font-semibold">Inhaltsfelder</h4>
              <p className="mt-1 text-base leading-7">{unit.fields}</p>
            </div>
            <div>
              <h4 className="font-semibold">Inhaltliche Schwerpunkte</h4>
              <Bullets items={unit.topics} className="mt-1" />
            </div>
            <div className="grid gap-6 lg:grid-cols-2 print:grid-cols-2">
              <div>
                <h4 className="font-semibold">Übergeordnete Kompetenzerwartungen</h4>
                <p className="mt-1 text-base text-muted-foreground">Die Schülerinnen und Schüler</p>
                <Bullets items={unit.general} className="mt-1" />
              </div>
              <div>
                <h4 className="font-semibold">Konkretisierte Kompetenzerwartungen</h4>
                <p className="mt-1 text-base text-muted-foreground">Die Schülerinnen und Schüler</p>
                <Bullets items={unit.specific} className="mt-1" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              A: Argumentieren, MI: Modellieren und Implementieren, DI: Darstellen und Interpretieren, KK: Kommunizieren und Kooperieren, MKR: Medienkompetenzrahmen NRW
            </p>
          </div>
        </details>
      </div>
    </details>
  )
}
