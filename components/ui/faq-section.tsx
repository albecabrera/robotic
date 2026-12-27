"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { faqs } from "@/content/faq"
import { scrollToId, useHash } from "@/lib/use-hash"
import { url } from "@/lib/url"

export default function FaqSection() {
  const [open, setOpen] = useState<string | null>(null)

  useHash((hash) => {
    const faq = faqs.find((f) => `frage-${f.id}` === hash)
    if (!faq) return
    setOpen(faq.id)
    scrollToId(hash)
  })

  return (
    <section id="fragen" className="section-shell section-gap">
      <div className="mx-auto max-w-3xl">
        <h2 className="heading-2 text-center">Häufige Fragen</h2>
        <div className="mt-8 border-b border-border">
          {faqs.map((faq) => (
            <details
              key={faq.id}
              id={`frage-${faq.id}`}
              open={open === faq.id}
              onToggle={(e) => {
                const isOpen = e.currentTarget.open
                setOpen((current) => (isOpen ? faq.id : current === faq.id ? null : current))
              }}
              className="group scroll-mt-28 border-t border-border"
            >
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {faq.question}
                <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="pb-6 text-base leading-7 text-neutral-300">
                <p>{faq.answer}</p>
                {faq.link && (
                  <a
                    href={faq.link.href.startsWith("/") ? url(faq.link.href) : faq.link.href}
                    className="mt-2 inline-flex min-h-11 items-center font-medium text-foreground underline underline-offset-4"
                  >
                    {faq.link.label}
                  </a>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
