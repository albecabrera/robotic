"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"

const BASE = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/pioniere`

type Pioneer = {
  id: string
  name: string
  role: string
  beitrag: string
  credit: { author: string; license: string; licenseHref?: string; source: string }
}

const people: Pioneer[] = [
  {
    id: "turing",
    name: "Alan Turing",
    role: "Vater der Informatik",
    beitrag: "Turingmaschine, künstliche Intelligenz",
    credit: { author: "vermutlich Arthur Reginald Chaffin", license: "Gemeinfrei", source: "https://commons.wikimedia.org/wiki/File:Alan_Turing_Aged_16.jpg" },
  },
  {
    id: "lovelace",
    name: "Ada Lovelace",
    role: "Erste Programmiererin der Welt",
    beitrag: "Erster Algorithmus für eine Maschine",
    credit: { author: "Alfred Edward Chalon", license: "Gemeinfrei", source: "https://commons.wikimedia.org/wiki/File:Ada_Lovelace_portrait.jpg" },
  },
  {
    id: "hopper",
    name: "Grace Hopper",
    role: "Pionierin der Softwareentwicklung",
    beitrag: "Erfand den ersten Compiler",
    credit: { author: "unbekannt", license: "CC BY 2.0", licenseHref: "https://creativecommons.org/licenses/by/2.0", source: "https://commons.wikimedia.org/wiki/File:Grace_Hopper_and_UNIVAC.jpg" },
  },
  {
    id: "berners-lee",
    name: "Tim Berners-Lee",
    role: "Erfinder des World Wide Web",
    beitrag: "HTML, HTTP und das WWW",
    credit: { author: "Paul Clarke", license: "CC BY-SA 4.0", licenseHref: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:Sir_Tim_Berners-Lee_(cropped).jpg" },
  },
  {
    id: "torvalds",
    name: "Linus Torvalds",
    role: "Schöpfer des Linux-Kernels",
    beitrag: "Linux, Git — Open Source Ikone",
    credit: { author: "Krd, Von Sprat", license: "CC BY-SA 4.0", licenseHref: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:LinuxCon_Europe_Linus_Torvalds_03_(cropped).jpg" },
  },
  {
    id: "hamilton",
    name: "Margaret Hamilton",
    role: "NASA Software-Pionierin",
    beitrag: "Apollo-Software, prägte den Begriff „Software Engineering“",
    credit: { author: "Adam Cuerden (Restaurierung)", license: "Gemeinfrei", source: "https://commons.wikimedia.org/wiki/File:Margaret_Hamilton_-_restoration.jpg" },
  },
  {
    id: "knuth",
    name: "Donald Knuth",
    role: "Algorithmen-Legende",
    beitrag: "The Art of Computer Programming",
    credit: { author: "Jacob Appelbaum", license: "CC BY-SA 2.5", licenseHref: "https://creativecommons.org/licenses/by-sa/2.5", source: "https://commons.wikimedia.org/wiki/File:KnuthAtOpenContentAlliance.jpg" },
  },
  {
    id: "dijkstra",
    name: "Edsger Dijkstra",
    role: "Pionier strukturierter Programmierung",
    beitrag: "Dijkstra-Algorithmus, Semaphore",
    credit: { author: "Hamilton Richards", license: "CC BY-SA 3.0", licenseHref: "https://creativecommons.org/licenses/by-sa/3.0/", source: "https://commons.wikimedia.org/wiki/File:Edsger_Wybe_Dijkstra.jpg" },
  },
]

export default function Pioneers() {
  const [active, setActive] = useState(0)
  const person = people[active]

  return (
    <div className="mx-auto max-w-3xl">
      <div role="group" aria-label="Person auswählen" className="grid grid-cols-4 justify-items-center gap-4 sm:grid-cols-8">
        {people.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={i === active}
            aria-label={p.name}
            onClick={() => setActive(i)}
            className={cn(
              "h-16 w-16 overflow-hidden rounded-full border-4 transition-[border-color,opacity] sm:h-18 sm:w-18",
              i === active ? "border-primary" : "border-transparent opacity-60 hover:opacity-100 focus-visible:opacity-100",
            )}
          >
            <img src={`${BASE}/${p.id}.webp`} alt="" width={112} height={112} loading="lazy" decoding="async" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-8 min-h-32 text-center">
        <h3 className="heading-3">{person.name}</h3>
        <p className="mt-2 text-base text-foreground">{person.role}</p>
        <p className="mt-1 text-base text-muted-foreground">{person.beitrag}</p>
      </div>

      <details data-search-ignore className="mt-4 text-center text-sm text-muted-foreground">
        <summary className="cursor-pointer py-2 hover:text-foreground">Bildnachweise</summary>
        <ul className="mt-2 space-y-1">
          {people.map(({ id, name, credit }) => (
            <li key={id}>
              <a href={credit.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{name}</a>
              : {credit.author},{" "}
              {credit.licenseHref ? (
                <a href={credit.licenseHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{credit.license}</a>
              ) : credit.license}
              , zugeschnitten
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}
