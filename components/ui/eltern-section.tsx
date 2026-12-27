"use client"

import { useRef } from "react"
import * as m from "motion/react-m"
import { useInView } from "motion/react"
import { BlenderLoop, type LoopName } from "@/components/ui/blender-loop"
import { familyPages, familyPath } from "@/content/families"
import { TEACHER_MAIL, url } from "@/lib/url"

const cards = [
  {
    loop: "book" as LoopName,
    color: "#3b82f6",
    title: "Was lernt mein Kind?",
    desc: "Der Informatikunterricht an der ESG führt schrittweise von Blockprogrammierung bis zu Java und KI. Jede Jahrgangsstufe hat klare Lernziele.",
    link: url("/lehrplaene/"),
    linkLabel: "Lehrpläne ansehen",
  },
  {
    loop: "heart" as LoopName,
    color: "#22c55e",
    title: "Wie kann ich helfen?",
    desc: "Interesse zeigen ist der beste Start. Fragen Sie Ihr Kind, was es gebaut hat. Kleine Coding-Projekte zu Hause — auch kurze — stärken das Verständnis enorm.",
    link: url("/ueben/"),
    linkLabel: "Gemeinsam ausprobieren",
  },
  {
    loop: "message" as LoopName,
    color: "#f97316",
    title: "Direkt Kontakt aufnehmen",
    desc: "Fragen zu Noten, Themen oder Projekten? Herr Cabrera ist per E-Mail erreichbar. Sprechen Sie mich gerne auch nach dem Unterricht an.",
    link: TEACHER_MAIL,
    linkLabel: "E-Mail schreiben",
  },
]

export default function ElternSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: "-60px 0px" })

  return (
    <section id="eltern" ref={ref} className="section-shell section-gap">
      <div className="mx-auto max-w-screen-xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Für Eltern</p>
          <h2 className="mt-2 heading-2">Ihr Kind lernt Informatik — wir begleiten Sie beide</h2>
          <p className="mt-4 lead">
            Transparenz, offene Türen und klare Lernziele — damit Schule und Zuhause Hand in Hand gehen.
          </p>
        </div>

        <div className="swipe-row mt-10 grid gap-6 sm:grid-cols-3">
          {cards.map((card, i) => {
            return (
              <m.div
                key={card.title}
                initial={{ opacity: 0, y: 28, scale: 0.93 }}
                animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
                transition={{ type: "spring", stiffness: 260, damping: 22, delay: i * 0.12 }}
                className="relative flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-sm overflow-hidden"
              >
                <BlenderLoop name={card.loop} className="relative z-10 -mb-2 -ml-3 -mt-3 w-36" />
                <div className="relative z-10">
                  <h3 className="text-base font-bold text-foreground">{card.title}</h3>
                  <p className="mt-2 text-base leading-7 text-muted-foreground">{card.desc}</p>
                </div>
                <a
                  href={card.link}
                  className="relative z-10 mt-auto inline-flex min-h-11 items-center gap-1 text-base font-semibold transition-colors hover:text-foreground"
                  style={{ color: card.color }}
                >
                  {card.linkLabel}
                </a>
              </m.div>
            )
          })}
        </div>

        <nav aria-label="Informationen für Familien in fünf Sprachen" className="mt-10 text-center">
          <p className="text-lg">Das Wichtigste auf einer Seite:</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-2">
            {familyPages.map((page) => (
              <li key={page.code}>
                <a href={url(familyPath(page.code))} lang={page.code} hrefLang={page.code} className="flex min-h-12 items-center rounded-full border border-white/25 px-5 text-base transition-colors hover:border-white/60">
                  {page.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}
