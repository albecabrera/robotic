import type { Metadata } from "next"
import { JsonLd } from "@/components/json-ld"
import { PageFrame } from "@/components/page-frame"
import { WorksheetBuilder } from "@/components/teaching/worksheet"
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  path: "/arbeitsblatt/",
  title: "Arbeitsblätter Informatik zum Ausdrucken",
  description: "Arbeitsblätter zu Python, HTML und SQL zusammenstellen und drucken, mit QR-Code zur Aufgabe und Lösungen auf eigener Seite.",
})

export default function ArbeitsblattPage() {
  return (
    <PageFrame title="Arbeitsblätter" lead="Aufgaben ankreuzen und drucken. Der QR-Code auf dem Blatt führt direkt zur Aufgabe am Computer." printTitle={false}>
      <JsonLd data={breadcrumbJsonLd(["Arbeitsblätter", "/arbeitsblatt/"])} />
      <WorksheetBuilder />
    </PageFrame>
  )
}
