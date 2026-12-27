"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Search, X } from "lucide-react"
import { useGrade } from "@/contexts/grade-context"
import type * as SearchModule from "@/content/search-index"
import type { SearchEntry } from "@/content/search-index"
import { TEACHER_MAIL, url } from "@/lib/url"
import { scrollToId } from "@/lib/use-hash"

const MAX_PER_GROUP = 5
const suggestions = ["Python", "Bewertung", "Klasse 7", "Verschlüsselung", "Webseite", "KI"]

export function SiteSearch() {
  const { grade, setGrade } = useGrade()
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState("")
  // Loaded on first use, so the index does not slow down the page.
  const [index, setIndex] = useState<typeof SearchModule | null>(null)
  const [failed, setFailed] = useState(false)

  const open = useCallback(() => {
    if (dialog.current?.open) return
    dialog.current?.showModal()
    input.current?.select()
    setFailed(false)
    import("@/content/search-index").then(setIndex, () => setFailed(true))
  }, [])

  const close = () => dialog.current?.close()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  const results = useMemo(() => index?.search(query) ?? [], [index, query])
  // Results are sorted by quality, so the group with the best match comes first.
  const groups = [...new Set(results.map((entry) => entry.group))]
    .map((name) => ({ name, entries: results.filter((entry) => entry.group === name) }))
  const hasQuery = query.trim().length > 0

  const onSelect = (entry: SearchEntry) => {
    // The target would not be on the page while another grade is selected.
    if (grade && entry.grades && !entry.grades.includes(grade)) {
      setGrade(null)
      // The browser jumps before the target is back, so scroll again afterwards.
      scrollToId(entry.href.split("#")[1])
    }
    close()
  }

  const moveFocus = (e: React.KeyboardEvent, step: 1 | -1) => {
    const stops = [input.current, ...(dialog.current?.querySelectorAll<HTMLElement>("[data-result]") ?? [])]
    const next = stops[stops.indexOf(document.activeElement as HTMLElement) + step]
    if (!next) return
    e.preventDefault()
    next.focus()
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="Suchen"
        className="flex h-11 items-center gap-2 rounded-full border border-white/20 px-3 text-base text-gray-300 transition-colors hover:border-white/60 hover:text-white"
      >
        <Search className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">Suchen</span>
      </button>

      <dialog
        ref={dialog}
        aria-label="Seite durchsuchen"
        onClick={(e) => e.target === e.currentTarget && close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") moveFocus(e, 1)
          if (e.key === "ArrowUp") moveFocus(e, -1)
        }}
        className="mx-auto mb-0 mt-[8vh] w-[min(42rem,calc(100%-1.5rem))] max-w-none rounded-2xl border border-white/20 bg-[#1a1a1a] p-0 text-white shadow-2xl backdrop:bg-black/70"
      >
        <div className="flex max-h-[80dvh] flex-col">
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              dialog.current?.querySelector<HTMLElement>("[data-result]")?.click()
            }}
            className="flex items-center gap-3 border-b border-white/15 px-4"
          >
            <Search className="h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
            <input
              ref={input}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              type="text"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              aria-label="Suchbegriff"
              placeholder="Thema, Klasse oder Frage"
              className="h-14 w-full bg-transparent text-lg outline-none placeholder:text-gray-400"
            />
            <button type="button" onClick={close} aria-label="Suche schließen" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>

          <div className="overflow-y-auto p-4">
            <p role="status" className="sr-only">
              {hasQuery && index ? `${results.length} Treffer` : ""}
            </p>
            {failed && <p className="text-base">Die Suche konnte nicht geladen werden. Prüfe deine Internetverbindung und öffne sie noch einmal.</p>}

            {!hasQuery && !failed && (
              <>
                <p className="text-base text-gray-300">Oft gesucht</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {suggestions.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setQuery(term)
                        input.current?.focus()
                      }}
                      className="min-h-11 rounded-full border border-white/20 px-4 text-base hover:border-white/60"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </>
            )}

            {hasQuery && index && results.length === 0 && (
              <div className="text-base leading-7">
                <p>Zu „{query.trim()}“ gibt es hier noch nichts. Versuch es mit einem kürzeren Wort.</p>
                <a href={TEACHER_MAIL} className="mt-2 inline-flex min-h-11 items-center font-medium underline underline-offset-4">
                  Herrn Cabrera fragen
                </a>
              </div>
            )}

            {hasQuery && groups.map((group) => (
              <section key={group.name} aria-label={group.name} className="mb-5 last:mb-0">
                <h2 className="px-3 text-base font-semibold text-gray-400">{group.name}</h2>
                <ul className="mt-1">
                  {group.entries.slice(0, MAX_PER_GROUP).map((entry) => {
                    const external = !entry.href.startsWith("/")
                    return (
                      <li key={entry.href}>
                        <a
                          data-result
                          href={external ? entry.href : url(entry.href)}
                          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          onClick={() => onSelect(entry)}
                          className="block rounded-xl px-3 py-2.5 hover:bg-white/10 focus-visible:bg-white/10"
                        >
                          <span className="block text-lg leading-6">{entry.title}</span>
                          {entry.detail && <span className="block text-base text-gray-400">{entry.detail}</span>}
                        </a>
                      </li>
                    )
                  })}
                </ul>
                {group.entries.length > MAX_PER_GROUP && (
                  <p className="px-3 text-base text-gray-400">{group.entries.length - MAX_PER_GROUP} weitere. Ein zweites Wort grenzt die Suche ein.</p>
                )}
              </section>
            ))}
          </div>
        </div>
      </dialog>
    </>
  )
}
