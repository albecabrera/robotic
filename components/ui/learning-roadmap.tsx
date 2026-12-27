"use client"

import { useEffect, useRef, useState } from "react"
import * as m from "motion/react-m"
import { useInView } from "motion/react"
import { planHref } from "@/content/plans"
import { useGrade, type Grade } from "@/contexts/grade-context"
import { accent } from "@/lib/accents"
import { url } from "@/lib/url"
import { BlenderLoop, type LoopName } from "@/components/ui/blender-loop"

const steps = [
  {
    grade: "Klasse 5/6",
    gradeId: "5/6" as Grade,
    title: "Erste Schritte",
    desc: "Digitale Grundlagen, logisches Denken, erste Algorithmen",
    tools: ["Cubi", "Scratch", "Calliope"],
    color: accent.orange,
    bg: "bg-orange-500/10 border-orange-500/30",
    num: "01",
    loop: "blocks" as LoopName,
    target: 1,
  },
  {
    grade: "Klasse 7/8",
    gradeId: "7/8" as Grade,
    title: "Logik & Apps",
    desc: "Vernetzung, Datenmodellierung, Apps und erste Textsprache",
    tools: ["App Inventor", "XLogo", "TigerJython"],
    color: accent.purple,
    bg: "bg-purple-500/10 border-purple-500/30",
    num: "02",
    loop: "phone" as LoopName,
    target: 2,
  },
  {
    grade: "Klasse 9/10",
    gradeId: "9/10" as Grade,
    title: "Web & Daten",
    desc: "Datenbanken, Datenschutz, KI-Systeme und Webentwicklung",
    tools: ["HTML & CSS", "Python", "SQL"],
    color: accent.blue,
    bg: "bg-blue-500/10 border-blue-500/30",
    num: "03",
    loop: "browser" as LoopName,
    target: 3,
  },
  {
    grade: "EF – Q2",
    gradeId: "EF–Q2" as Grade,
    title: "Profi-Niveau",
    desc: "OOP, Datenstrukturen, Algorithmik, Datenbanken, formale Sprachen",
    tools: ["Java", "SQL", "BlueJ"],
    color: accent.green,
    bg: "bg-green-500/10 border-green-500/30",
    num: "04",
    loop: "tree" as LoopName,
    target: 4,
  },
]

function CountingNumber({
  target,
  color,
  inView,
  delay,
}: {
  target: number
  color: string
  inView: boolean
  delay: number
}) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    let frame: ReturnType<typeof setTimeout>
    const start = () => {
      let current = 0
      const tick = () => {
        current++
        setDisplay(current)
        if (current < target) {
          frame = setTimeout(tick, 100)
        }
      }
      frame = setTimeout(tick, delay)
    }
    start()
    return () => clearTimeout(frame)
  }, [inView, target, delay])

  return (
    <span className="text-lg font-bold tabular-nums" style={{ color }}>
      {String(display).padStart(2, "0")}
    </span>
  )
}

function RoadmapStep({ step, index }: { step: (typeof steps)[0]; index: number }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: "-80px 0px" })
  const { grade } = useGrade()
  const isOwn = grade === step.gradeId

  return (
    <m.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="relative flex flex-col items-center"
    >
      {index < steps.length - 1 && (
        <m.div
          className="absolute left-1/2 top-8 hidden h-0.5 w-full origin-left lg:block"
          style={{
            background: `linear-gradient(to right, ${step.color}80, ${steps[index + 1].color}80)`,
            translateX: "50%",
          }}
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : {}}
          transition={{ duration: 0.6, delay: index * 0.1 + 0.3 }}
        />
      )}

      <div
        className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-full border-2 ${step.bg} cursor-default select-none`}
        style={{ borderColor: step.color }}
      >
        <CountingNumber
          target={step.target}
          color={step.color}
          inView={inView}
          delay={index * 120 + 200}
        />
      </div>

      <BlenderLoop name={step.loop} className="mt-1 w-32 sm:mt-3 sm:w-40" />

      <div className="mt-2 w-full text-center lg:text-left">
        <span
          className="mb-2 inline-block rounded-full border px-3 py-0.5 text-sm font-semibold"
          style={isOwn ? { background: step.color, borderColor: step.color, color: "#0a0a0a" } : undefined}
        >
          {step.grade}
          {isOwn && " · deine Klasse"}
        </span>
        <h3 className="text-base font-bold text-foreground">{step.title}</h3>
        <p className="mt-1 text-base leading-6 text-muted-foreground">{step.desc}</p>

        <div className="mt-3 flex flex-wrap justify-center gap-1 lg:justify-start">
          {step.tools.map((t) => (
            <span
              key={t}
              className="rounded-full px-2 py-0.5 text-sm font-medium"
              style={{ background: `${step.color}18`, color: step.color }}
            >
              {t}
            </span>
          ))}
        </div>

        <a
          href={url(planHref(step.gradeId))}
          aria-label={`Lehrplan ${step.grade} ansehen`}
          className="mt-3 inline-flex min-h-11 items-center gap-1 text-base font-medium underline underline-offset-4"
        >
          Lehrplan ansehen
        </a>
      </div>
    </m.div>
  )
}

export default function LearningRoadmap() {
  return (
    <section id="roadmap" className="section-shell section-gap">
      <div className="mx-auto max-w-screen-xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Lernweg</p>
          <h2 className="mt-2 heading-2">Von Klasse 5 bis zum Abitur</h2>
          <p className="mt-4 lead">
            Schritt für Schritt aufgebaut — jede Stufe baut auf der vorherigen auf.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-4 lg:gap-4">
          {steps.map((step, i) => (
            <RoadmapStep key={step.num} step={step} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
