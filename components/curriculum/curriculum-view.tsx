"use client"

import { useEffect, useRef, useState } from "react"
import * as Tabs from "@radix-ui/react-tabs"
import { Download, Printer } from "lucide-react"
import { useGrade } from "@/contexts/grade-context"
import { plans, totalHours, type Plan } from "@/content/plans"
import { LowerSecondaryOverview, UpperSecondaryOverview } from "@/components/curriculum/overview"
import { UnitDetails } from "@/components/curriculum/unit-details"
import { scrollToId, useHash } from "@/lib/use-hash"
import { url } from "@/lib/url"

const anchor = (unitId: string) => `uv-${unitId}`

/** Bar in which each unit is as wide as its share of the teaching hours. */
function HoursBar({ plan, open, onSelect }: { plan: Plan; open: Set<string>; onSelect: (unitId: string) => void }) {
  return (
    <nav aria-label={`Unterrichtseinheiten ${plan.label} nach Dauer`} className="mt-8 print:hidden">
      <ol className="flex gap-1">
        {plan.units.map((unit) => (
          <li key={unit.id} className="min-w-7" style={{ flex: `${unit.hours} 1 0` }}>
            <a
              href={`#${anchor(unit.id)}`}
              onClick={() => onSelect(unit.id)}
              aria-label={`${unit.number}: ${unit.title}, etwa ${unit.hours} Stunden`}
              title={unit.title}
              className="flex h-16 flex-col items-center justify-center rounded-lg border text-base font-semibold transition-colors hover:brightness-125"
              style={
                open.has(unit.id)
                  ? { background: plan.color, borderColor: plan.color, color: "#0a0a0a" }
                  : { background: `${plan.color}22`, borderColor: `${plan.color}66` }
              }
            >
              {unit.number}
              <span className="hidden text-sm font-normal sm:block">{unit.hours} Std.</span>
            </a>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-sm text-muted-foreground">Je breiter ein Feld, desto mehr Unterrichtszeit.</p>
    </nav>
  )
}

function PlanPanel({ plan, open, setUnitOpen }: { plan: Plan; open: Set<string>; setUnitOpen: (unitId: string, isOpen: boolean) => void }) {
  const hasUnits = plan.units.length > 0

  return (
    <div id={plan.slug} className="scroll-mt-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="heading-2">
            <span className="hidden print:inline">{plan.label}: </span>
            {plan.title}
          </h2>
          {hasUnits && (
            <p className="mt-2 text-lg text-muted-foreground">
              {plan.units.length} Unterrichtseinheiten, zusammen etwa {totalHours(plan)} Stunden
            </p>
          )}
        </div>
        {hasUnits && (
          <div className="flex flex-wrap gap-2 print:hidden">
            {plan.document && (
              <a
                href={url(plan.document.path)}
                download
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-4 text-base font-medium transition-colors hover:border-white/60"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {plan.document.label}
              </a>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-4 text-base font-medium transition-colors hover:border-white/60"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Drucken
            </button>
          </div>
        )}
      </div>

      {plan.note && (
        <p className="mt-6 max-w-3xl rounded-r-lg border-l-4 bg-card px-4 py-3 text-base leading-7" style={{ borderLeftColor: plan.color }}>
          {plan.note}
        </p>
      )}

      {hasUnits && (
        <>
          <HoursBar plan={plan} open={open} onSelect={(id) => setUnitOpen(id, true)} />
          <div className="mt-6 border-b border-border">
            {plan.units.map((unit) => (
              <UnitDetails
                key={unit.id}
                id={anchor(unit.id)}
                unit={unit}
                color={plan.color}
                open={open.has(unit.id)}
                onToggle={(isOpen) => setUnitOpen(unit.id, isOpen)}
              />
            ))}
          </div>
        </>
      )}
      {plan.grade === "5/6" && <LowerSecondaryOverview color={plan.color} />}
      {plan.grade === "EF–Q2" && <UpperSecondaryOverview />}
    </div>
  )
}

export function CurriculumView() {
  const { grade } = useGrade()
  const [slug, setSlug] = useState(plans[1].slug)
  const [open, setOpen] = useState<Set<string>>(new Set())
  const panels = useRef<HTMLDivElement>(null)
  const chosen = useRef(false)

  const setUnitOpen = (unitId: string, isOpen: boolean) =>
    setOpen((current) => {
      if (current.has(unitId) === isOpen) return current
      const next = new Set(current)
      if (isOpen) next.add(unitId)
      else next.delete(unitId)
      return next
    })

  useHash((id) => {
    const plan = plans.find((p) => p.slug === id || p.units.some((unit) => anchor(unit.id) === id))
    if (!plan) return
    chosen.current = true
    setSlug(plan.slug)
    if (id !== plan.slug) setUnitOpen(id.replace("uv-", ""), true)
    scrollToId(id)
  })

  // Start with the visitor's own grade unless the address asked for another plan.
  useEffect(() => {
    const own = plans.find((p) => p.grade === grade)
    if (own && !chosen.current) setSlug(own.slug)
  }, [grade])

  // A printed plan has to be complete, so everything unfolds while printing.
  useEffect(() => {
    let closed: HTMLDetailsElement[] = []
    const before = () => {
      closed = [...(panels.current?.querySelectorAll<HTMLDetailsElement>('[data-state="active"] details:not([open])') ?? [])]
      closed.forEach((el) => (el.open = true))
    }
    const after = () => closed.forEach((el) => (el.open = false))
    window.addEventListener("beforeprint", before)
    window.addEventListener("afterprint", after)
    return () => {
      window.removeEventListener("beforeprint", before)
      window.removeEventListener("afterprint", after)
    }
  }, [])

  return (
    <Tabs.Root
      ref={panels}
      value={slug}
      onValueChange={(next) => {
        chosen.current = true
        setSlug(next)
        history.replaceState(history.state, "", `#${next}`)
      }}
      className="mt-10"
    >
      <Tabs.List aria-label="Klasse" className="grid grid-cols-2 gap-1 rounded-2xl border border-border p-1 sm:grid-cols-4 print:hidden">
        {plans.map((plan) => (
          <Tabs.Trigger
            key={plan.slug}
            value={plan.slug}
            className="min-h-12 rounded-xl px-3 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            {plan.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {plans.map((plan) => (
        <Tabs.Content key={plan.slug} forceMount value={plan.slug} className="mt-10 data-[state=inactive]:hidden">
          <PlanPanel plan={plan} open={open} setUnitOpen={setUnitOpen} />
        </Tabs.Content>
      ))}
    </Tabs.Root>
  )
}
