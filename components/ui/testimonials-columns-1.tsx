"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, Play } from "lucide-react"

type VideoCard = { text: string; name: string; role: string; href: string }

const videos: VideoCard[] = [
  { text: "Variablen, Datentypen und einfache Ausgaben verständlich wiederholen.", name: "Python-Grundlagen", role: "Video · Einstieg", href: "https://www.youtube.com/watch?v=7_k0M_wHvi8" },
  { text: "So zerlegst du ein Problem in klare Schritte und saubere Algorithmen.", name: "Algorithmisches Denken", role: "Video · Methode", href: "https://www.youtube.com/watch?v=2UvK-8DyXyc" },
  { text: "HTML-Struktur, CSS-Styling und erste eigene Webseiten Schritt für Schritt.", name: "Webentwicklung", role: "Video · Projekt", href: "https://www.youtube.com/watch?v=dOgFkZiVC8w" },
  { text: "Tabellen, Schlüssel und einfache SQL-Abfragen mit SELECT verstehen.", name: "Datenbanken & SQL", role: "Video · Übung", href: "https://www.youtube.com/watch?v=6XH5hAEqE4k" },
  { text: "KI sinnvoll nutzen: Chancen, Grenzen und verantwortungsvolle Prompts.", name: "KI im Unterricht", role: "Video · Reflexion", href: "https://www.youtube.com/watch?v=3yp3dVxiBzE" },
  { text: "Typische Fehler im Code erkennen, lesen und systematisch beheben.", name: "Debugging", role: "Video · Praxis", href: "https://www.youtube.com/watch?v=k4Ccdw-wJ9w" },
  { text: "So dokumentierst du dein Projekt nachvollziehbar und bewertbar.", name: "Dokumentation", role: "Video · Bewertung", href: "https://www.youtube.com/watch?v=dJmBppS_4Zc" },
  { text: "Git-Grundideen: Versionen, Änderungen und Zusammenarbeit verstehen.", name: "Versionierung", role: "Video · Fortgeschritten", href: "https://www.youtube.com/watch?v=V0bXqLxIivo" },
  { text: "Wie du dich auf Tests, Abgaben und Präsentationen gezielt vorbereitest.", name: "Lernstrategie", role: "Video · Vorbereitung", href: "https://www.youtube.com/watch?v=onEXvpip6Jw" },
]

const arrowClass =
  "flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-white/10 disabled:opacity-30"

function VideoRow() {
  const row = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })

  useEffect(() => {
    const el = row.current
    if (!el) return
    const update = () => {
      const start = el.scrollLeft < 8
      const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 8
      setEdge((prev) => (prev.start === start && prev.end === end ? prev : { start, end }))
    }
    update()
    el.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      el.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  const scroll = (direction: 1 | -1) => {
    const el = row.current
    if (!el) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: reduced ? "auto" : "smooth" })
  }

  return (
    <div>
      <ul ref={row} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 pt-1 [scrollbar-width:thin]">
        {videos.map(({ text, name, role, href }) => (
          <li key={name} className="w-[min(20rem,82vw)] shrink-0 snap-start">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col rounded-2xl border bg-card p-6 transition-colors hover:border-primary/50"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary group-hover:text-primary-foreground" aria-hidden="true">
                <Play className="h-5 w-5 translate-x-px fill-current" />
              </span>
              <h3 className="mt-4 heading-3">{name}</h3>
              <p className="mt-2 text-base text-muted-foreground">{text}</p>
              <p className="mt-auto pt-4 text-sm text-muted-foreground">{role} · öffnet YouTube</p>
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex justify-center gap-3">
        <button type="button" onClick={() => scroll(-1)} disabled={edge.start} aria-label="Vorherige Videos" className={arrowClass}>
          <ArrowLeft size={18} />
        </button>
        <button type="button" onClick={() => scroll(1)} disabled={edge.end} aria-label="Weitere Videos" className={arrowClass}>
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  )
}

export const Testimonials = () => (
  <section id="lernvideos" className="section-shell section-gap">
    <div className="mx-auto max-w-screen-xl">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Lernvideos</p>
        <h2 className="mt-2 heading-2">Kurz wiederholen, sicher anwenden</h2>
        <p className="mt-4 lead">Nutze die Videos zum Nacharbeiten, Üben und Vorbereiten.</p>
      </div>
      <div className="mt-8">
        <VideoRow />
      </div>
    </div>
  </section>
)
