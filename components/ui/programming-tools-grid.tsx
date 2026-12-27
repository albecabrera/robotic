"use client"

import React, { useRef } from "react"
import * as m from "motion/react-m"
import { useInView } from "motion/react"
import { SiScratch, SiPython, SiHtml5 } from "react-icons/si"
import { Coffee } from "lucide-react"
import type { IconType } from "react-icons"
import type { LucideIcon } from "lucide-react"
import cubiImg from "@/app/img/cubi.webp"
import appInventorImg from "@/app/img/appinventor.webp"
import calliopeImg from "@/app/img/calliope.webp"
import xlogoImg from "@/app/img/xlogo.webp"
import tigerjythonImg from "@/app/img/tigerjython.webp"
import { accent } from "@/lib/accents"

type ToolEntry = {
  name: string
  level: string
  tag: string
  href: string
  Icon?: IconType | LucideIcon
  imgSrc?: string
  color: string
}

const programmingTools: ToolEntry[] = [
  { name: "Cubi",               level: "Kl. 5–7",  tag: "Blockprogrammierung", href: "https://it-for-kids.org/cubi/",                imgSrc: cubiImg.src,         color: accent.blue },
  { name: "Scratch",            level: "Kl. 5–7",  tag: "Blockprogrammierung", href: "https://scratch.mit.edu/",                     Icon: SiScratch,             color: "#ff8c1a" },
  { name: "App Inventor",       level: "WP",        tag: "App-Entwicklung",     href: "https://appinventor.mit.edu/",                 imgSrc: appInventorImg.src,  color: accent.green },
  { name: "Calliope / Callibot",level: "WP",        tag: "Physical Computing",  href: "https://calliope.cc/",                         imgSrc: calliopeImg.src,     color: accent.purple },
  { name: "XLogo",              level: "WP",        tag: "Turtle-Grafik",       href: "https://xlogo.inf.ethz.ch/release/latest/#/",  imgSrc: xlogoImg.src,        color: "#2ecc71" },
  { name: "TigerJython",        level: "WP",        tag: "Python-Einführung",   href: "https://tigerjython.ch/",                      imgSrc: tigerjythonImg.src,  color: accent.amber },
  { name: "HTML & CSS",         level: "WP 9/10",   tag: "Webentwicklung",      href: "https://developer.mozilla.org/en-US/docs/Web/HTML", Icon: SiHtml5,          color: accent.red },
  { name: "Python",             level: "Kl. 9+",    tag: "Skriptsprache",       href: "https://www.python.org/",                      Icon: SiPython,              color: accent.blue },
  { name: "Java",               level: "EF–Q2",     tag: "OOP",                 href: "https://www.java.com/",                        Icon: Coffee,                color: accent.orange },
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
}

const cardVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.88 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring" as const, stiffness: 280, damping: 22 },
  },
}

function ToolCard({ tool }: { tool: ToolEntry }) {
  const Icon = tool.Icon as React.ElementType | undefined

  return (
    <m.li variants={cardVariants}>
      <m.a
        href={tool.href}
        target="_blank"
        rel="noopener noreferrer"
        className="relative flex flex-col h-full gap-1 rounded-xl border bg-card p-4 shadow-sm overflow-hidden"
        style={{ "--tool-color": tool.color } as React.CSSProperties}
        whileHover={{
          y: -3,
          borderColor: `${tool.color}90`,
        }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: "spring", stiffness: 380, damping: 24 }}
      >

        {tool.imgSrc ? (
          <img
            src={tool.imgSrc}
            alt=""
            width={24}
            height={24}
            loading="lazy"
            decoding="async"
            className="relative z-10 h-6 w-6 shrink-0 rounded object-contain"
          />
        ) : Icon ? (
          <m.span
            className="relative z-10"
            whileHover={{ rotate: [0, -8, 8, 0] }}
            transition={{ duration: 0.4 }}
          >
            <Icon aria-hidden="true" role="presentation" className="h-6 w-6 shrink-0" style={{ color: tool.color }} />
          </m.span>
        ) : null}

        <span className="relative z-10 mt-1 text-base font-semibold leading-tight text-foreground">
          {tool.name}
        </span>
        <span className="relative z-10 text-sm text-muted-foreground">
          {tool.level}
        </span>

        <span className="relative z-10 text-sm" style={{ color: tool.color }}>{tool.tag}</span>
      </m.a>
    </m.li>
  )
}

export default function ProgrammingToolsGrid() {
  const ref = useRef<HTMLUListElement>(null)
  const inView = useInView(ref, { once: true, margin: "-60px 0px" })

  return (
    <m.ul
      ref={ref}
      className="grid grid-cols-2 gap-3 sm:grid-cols-3"
      variants={container}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
    >
      {programmingTools.map((tool) => (
        <ToolCard key={tool.name} tool={tool} />
      ))}
    </m.ul>
  )
}
