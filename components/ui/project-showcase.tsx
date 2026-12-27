"use client"

import { useEffect, useRef, useState } from "react"
import * as m from "motion/react-m"
import { AnimatePresence, useInView } from "motion/react"
import { projects } from "@/content/projects"
import { BlenderLoop } from "@/components/ui/blender-loop"
import { GradePicker } from "@/components/ui/grade-picker"
import { gradeLabel, useGrade } from "@/contexts/grade-context"
import { url } from "@/lib/url"

const xlogoGallery: { file: string; alt: string }[] = [
  { file: "stadtlandschaft1", alt: "Stadtlandschaft mit Kirche, Turm und Hochhaus in xLogo" },
  { file: "stadtlandschaft2", alt: "Skyline mit Fernsehturm, Uhrturm und Autos in xLogo" },
  { file: "stadtlandschaft3", alt: "Stadtansicht mit Big Ben, Kirche und Bäumen in xLogo" },
]

const galleryUrl = (file: string, suffix = "") => url(`/projekte/xlogo/${file}${suffix}.webp`)

function ProjectCard({ project, index }: { project: typeof projects[0]; index: number }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: "-60px 0px" })

  return (
    <m.article
      id={`projekt-${project.id}`}
      ref={ref}
      initial={{ opacity: 0, y: 28, scale: 0.93 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ type: "spring", stiffness: 260, damping: 22, delay: index * 0.09 }}
      className="relative flex scroll-mt-24 flex-col gap-3 rounded-2xl border bg-card p-5 shadow-sm overflow-hidden"
    >
      {/* No z-index here: a stacking context would isolate the loop from the card background. */}
      <div className="relative flex items-start justify-between gap-2">
        <BlenderLoop name={project.loop} className="-mb-3 -ml-2 -mt-2 w-32" />
        <span
          className="rounded-full px-2.5 py-0.5 text-sm font-semibold"
          style={{ background: `${project.color}18`, color: project.color }}
        >
          {project.grade}
        </span>
      </div>
      <h3 className="relative z-10 text-base font-bold text-foreground">{project.title}</h3>
      <p className="relative z-10 text-base leading-6 text-muted-foreground">{project.desc}</p>
      <div className="relative z-10 mt-auto flex flex-wrap gap-1.5 pt-1">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-border px-2 py-0.5 text-sm font-medium text-muted-foreground"
          >
            {tag}
          </span>
        ))}
      </div>
    </m.article>
  )
}

function FeaturedXLogo() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: "-60px 0px" })
  const [lightbox, setLightbox] = useState<number | null>(null)

  useEffect(() => {
    if (lightbox === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null)
      else if (e.key === "ArrowRight") setLightbox((i) => (i === null ? i : (i + 1) % xlogoGallery.length))
      else if (e.key === "ArrowLeft") setLightbox((i) => (i === null ? i : (i - 1 + xlogoGallery.length) % xlogoGallery.length))
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [lightbox])

  return (
    <m.article
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ type: "spring", stiffness: 220, damping: 24 }}
      className="relative mb-8 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm sm:p-7"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl"
        style={{ background: `radial-gradient(circle at 50% 0%, #22c55e12, transparent 60%)` }}
      />
      <div className="relative z-10 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-sm font-semibold text-emerald-400">
          WP-Informatik 7
        </span>
        <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-sm font-semibold text-muted-foreground">
          Schülerprojekt
        </span>
      </div>
      <h3 className="relative z-10 mt-3 heading-3 text-foreground">Eine Stadtlandschaft mit xLogo bauen</h3>
      <p className="relative z-10 mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
        Mit der Turtle-Grafik in xLogo haben die Schülerinnen und Schüler aus Befehlen, Schleifen und
        Winkeln ganze Stadtlandschaften gezeichnet — Kirchen, Türme, Hochhäuser und Bäume entstehen
        Zeile für Zeile aus reiner Geometrie.
      </p>

      <div className="relative z-10 swipe-row mt-5 grid gap-3 sm:grid-cols-3">
        {xlogoGallery.map((img, i) => (
          <m.button
            key={img.alt}
            type="button"
            onClick={() => setLightbox(i)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="group relative overflow-hidden rounded-xl border bg-[#0b0b0c]"
            aria-label={`${img.alt} — vergrößern`}
          >
            <img
              src={galleryUrl(img.file, "-800")}
              alt={img.alt}
              width={800}
              height={450}
              loading="lazy"
              decoding="async"
              className="h-auto w-full invert hue-rotate-180"
            />
            <span className="pointer-events-none absolute inset-0 bg-white/0 transition-colors group-hover:bg-white/5" />
          </m.button>
        ))}
      </div>

      <div className="relative z-10 mt-4 flex flex-wrap gap-1.5">
        {["xLogo", "Turtle-Grafik", "Geometrie", "Schleifen"].map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-border px-2 py-0.5 text-sm font-medium text-muted-foreground"
          >
            {tag}
          </span>
        ))}
      </div>

      <AnimatePresence>
        {lightbox !== null && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4"
            onClick={() => setLightbox(null)}
          >
            <m.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="relative w-full max-w-5xl overflow-hidden rounded-xl bg-[#0b0b0c]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={galleryUrl(xlogoGallery[lightbox].file)}
                alt={xlogoGallery[lightbox].alt}
                width={1920}
                height={1080}
                className="h-auto w-full invert hue-rotate-180"
              />
            </m.div>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Schließen"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </m.article>
  )
}

export default function ProjectShowcase() {
  const { grade, setGrade } = useGrade()
  const visible = projects.filter((p) => !grade || p.grades.includes(grade))

  return (
    <section id="projekte" className="section-shell section-gap">
      <div className="mx-auto max-w-screen-xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Projekte</p>
          <h2 className="mt-2 heading-2">Was Schülerinnen und Schüler bauen</h2>
          <p className="mt-4 lead">
            Echte Projekte aus dem Unterricht — von der ersten App bis zur Datenbank.
          </p>
        </div>
        <div className="mt-10">
          <FeaturedXLogo />
          <GradePicker className="justify-center" />
          <p aria-live="polite" className="mb-6 mt-4 text-center text-base text-muted-foreground">
            {!grade
              ? `${visible.length} weitere Projekte`
              : visible.length
                ? `${visible.length} von ${projects.length} Projekten für ${gradeLabel(grade)}`
                : `Für ${gradeLabel(grade)} ist hier noch kein Projekt dabei.`}
          </p>
          {visible.length === 0 && (
            <button
              type="button"
              onClick={() => setGrade(null)}
              className="mx-auto block min-h-11 rounded-full border border-border px-5 text-base font-medium hover:border-primary/60"
            >
              Alle Projekte anzeigen
            </button>
          )}
          <div className="swipe-row grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((p, i) => (
              <ProjectCard key={p.title} project={p} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
