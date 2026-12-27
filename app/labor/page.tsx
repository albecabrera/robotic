import type { Metadata } from "next"
import { ChevronRight } from "lucide-react"
import { JsonLd } from "@/components/json-ld"
import { PageFrame } from "@/components/page-frame"
import { labs } from "@/content/labs"
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo"
import { url } from "@/lib/url"

export const metadata: Metadata = pageMetadata({
  path: "/labor/",
  title: "Informatik-Labor zum Ausprobieren",
  description: "Interaktive Modelle für den Informatikunterricht: Dualzahlen, Caesar-Verschlüsselung, Sortierverfahren, endliche Automaten und SQL.",
})

export default function LaborPage() {
  return (
    <PageFrame title="Labor" lead="Hier kannst du Informatik anfassen: verändern, zuschauen, verstehen.">
      <JsonLd data={breadcrumbJsonLd(["Labor", "/labor/"])} />
      <ul className="mt-10 border-b border-border">
        {labs.map((lab) => (
          <li key={lab.id} className="border-t border-border">
            <a href={url(`/labor/${lab.id}/`)} className="group flex items-center justify-between gap-6 py-5">
              <span>
                <span className="block text-xl font-semibold underline-offset-4 group-hover:underline sm:text-2xl">{lab.title}</span>
                <span className="mt-1 block text-base leading-7 text-muted-foreground sm:text-lg">{lab.description}</span>
              </span>
              <ChevronRight className="h-6 w-6 shrink-0 text-muted-foreground" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </PageFrame>
  )
}
