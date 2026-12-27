import type { Metadata } from "next"
import { JsonLd } from "@/components/json-ld"
import { PageFrame } from "@/components/page-frame"
import { LessonList } from "@/components/teaching/lesson-list"
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo"
import { url } from "@/lib/url"

export const metadata: Metadata = pageMetadata({
  path: "/unterricht/",
  title: "Informatikunterricht am Beamer",
  description: "Fertige Stunden für den Beamer: Ziel, Erklärung, Aufgabe mit QR-Code und Zeitanzeige, Lösung auf Knopfdruck.",
})

export default function UnterrichtPage() {
  return (
    <PageFrame title="Für den Unterricht" lead="Stunde aussuchen und am Beamer zeigen: Ziel, Erklärung, Aufgabe mit QR-Code und Zeit. Tipp und Lösung erscheinen erst, wenn Sie es möchten.">
      <JsonLd data={breadcrumbJsonLd(["Für den Unterricht", "/unterricht/"])} />
      <p className="mt-6 text-lg">
        Lieber auf Papier?{" "}
        <a href={url("/arbeitsblatt/")} className="font-medium underline underline-offset-4">Arbeitsblätter zusammenstellen</a>
      </p>
      <LessonList />
    </PageFrame>
  )
}
