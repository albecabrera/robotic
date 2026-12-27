"use client"

import React, { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { SiteSearch } from "@/components/ui/site-search"
import { url } from "@/lib/url"

// Entries with a section are highlighted while that section of the home page is in view.
const navItems = [
  { label: "Lehrpläne", href: "/lehrplaene/" },
  { label: "Üben", href: "/ueben/" },
  { label: "Materialien", href: "/#materialien", section: "materialien" },
  { label: "Projekte", href: "/#projekte", section: "projekte" },
  { label: "Für Eltern", href: "/#eltern", section: "eltern" },
  { label: "Fragen", href: "/#fragen", section: "fragen" },
]

const AnimatedNavLink = ({
  href,
  active,
  children,
}: {
  href: string
  active: false | "page" | "location"
  children: React.ReactNode
}) => {
  return (
    <a
      href={url(href)}
      aria-current={active || undefined}
      className="group relative flex min-h-11 items-center rounded-full px-3 text-base"
    >
      <span className={active ? "text-white" : "text-gray-300 transition-colors group-hover:text-white"}>{children}</span>
      {active && <span className="absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-white/80" />}
    </a>
  )
}

const logoElement = (
  <div className="relative flex h-8 w-8 items-center justify-center" aria-hidden="true">
    <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-gray-100 opacity-80" />
    <span className="absolute left-0 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-gray-100 opacity-80" />
    <span className="absolute right-0 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-gray-100 opacity-80" />
    <span className="absolute bottom-0 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-gray-100 opacity-80" />
  </div>
)

const Navbar1 = () => {
  const { isAdmin, openLogin, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [section, setSection] = useState("")
  const pathname = usePathname()
  const progressRef = useRef<HTMLDivElement>(null)
  const [headerShapeClass, setHeaderShapeClass] = useState("rounded-full")
  const frame = useRef<number | null>(null)
  const shapeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (shapeTimeoutRef.current) {
      clearTimeout(shapeTimeoutRef.current)
    }

    if (isOpen) {
      setHeaderShapeClass("rounded-3xl")
    } else {
      shapeTimeoutRef.current = setTimeout(() => setHeaderShapeClass("rounded-full"), 300)
    }

    return () => {
      if (shapeTimeoutRef.current) clearTimeout(shapeTimeoutRef.current)
    }
  }, [isOpen])

  useEffect(() => {
    const sections = navItems
      .map((item) => item.section && document.getElementById(item.section))
      .filter(Boolean) as HTMLElement[]

    const observer = new IntersectionObserver(
      (entries) => {
        // The margins reduce the viewport to a line, so at most one section matches.
        for (const entry of entries) {
          const { id } = entry.target
          if (entry.isIntersecting) setSection(id)
          else setSection((current) => (current === id ? "" : current))
        }
      },
      { rootMargin: "-40% 0px -59% 0px" },
    )

    sections.forEach((section) => observer.observe(section))

    const onScroll = () => {
      if (frame.current !== null) return
      frame.current = window.requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
        // Written directly: a state update would re-render the navbar on every frame.
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${ratio})`
        frame.current = null
      })
    }

    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", onScroll)
      if (frame.current !== null) window.cancelAnimationFrame(frame.current)
    }
  }, [])

  const activeState = (item: (typeof navItems)[number]) => {
    if (!item.section) return pathname === item.href && "page"
    return section === item.section && "location"
  }

  return (
    <header
      className={`print:hidden fixed left-1/2 top-[max(1rem,env(safe-area-inset-top))] z-50 flex w-[calc(100%-1.25rem)] -translate-x-1/2 flex-col items-center border border-white/10 bg-[#1f1f1f70] px-4 py-3 text-white shadow-2xl shadow-black/10 backdrop-blur-md supports-backdrop-fallback transition-[border-radius] duration-300 sm:w-[calc(100%-2rem)] sm:max-w-screen-xl sm:px-6 md:px-8 ${headerShapeClass}`}
    >
      <div ref={progressRef} className="absolute inset-x-4 top-0 h-[2px] origin-left rounded-full bg-white/40" style={{ transform: "scaleX(0)" }} />

      <div className="flex w-full items-center justify-between gap-x-6 sm:gap-x-8">
        <a href={url("/")} aria-label="Zur Startseite" className="flex min-h-14 items-center gap-3">
          {logoElement}
          <span className="hidden text-sm font-semibold tracking-wide text-white/90 md:inline">ESG Informatik</span>
        </a>

        <nav className="hidden items-center lg:flex xl:gap-x-2">
          {navItems.map((item) => (
            <AnimatedNavLink key={item.href} href={item.href} active={activeState(item)}>
              {item.label}
            </AnimatedNavLink>
          ))}
        </nav>

        <div className="ml-auto lg:ml-0">
          <SiteSearch />
        </div>

        {/* Admin avatar — top-right */}
        {isAdmin ? (
          <div className="group/avatar relative flex items-center gap-2">
            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 pl-1 pr-3 py-1 hover:bg-white/15 transition-colors"
              aria-label="Abmelden"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm font-bold tracking-wide text-black select-none">
                CA
              </div>
              <span className="hidden text-sm font-semibold text-white sm:inline">Alberto Cabrera</span>
            </button>
          </div>
        ) : null}

        <button
          className="flex min-h-14 min-w-14 items-center justify-center text-gray-300 lg:hidden"
          onClick={() => setIsOpen((value) => !value)}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Menü schließen" : "Menü öffnen"}
        >
          {isOpen ? (
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      <div
        className={`flex w-full flex-col items-center overflow-hidden transition-all duration-300 ease-in-out lg:hidden ${
          isOpen ? "max-h-[600px] pt-5 opacity-100" : "max-h-0 pt-0 opacity-0 pointer-events-none"
        }`}
        inert={!isOpen}
      >
        <nav className="flex w-full flex-col items-center space-y-1 text-lg">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={url(item.href)}
              aria-current={activeState(item) || undefined}
              className={`w-full rounded-xl py-3 text-center transition-colors ${activeState(item) ? "bg-white/10 text-white" : "text-gray-300 hover:text-white"}`}
              onClick={() => setIsOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}

export { Navbar1 }
