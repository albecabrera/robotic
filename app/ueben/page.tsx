import type { Metadata } from "next"
import { PageFrame } from "@/components/page-frame"
import { ExerciseLab } from "@/components/exercises/exercise-lab"
import { OfflineButton } from "@/components/ui/offline-button"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  path: "/ueben/",
  title: "Python, HTML und SQL online üben",
  description: "Aufgaben zu Python, HTML und SQL direkt im Browser lösen und sofort prüfen. Ohne Installation und ohne Anmeldung.",
})

export default function UebenPage() {
  return (
    <PageFrame title="Üben" lead="Schreib Python, HTML und SQL direkt hier und lass deine Lösung prüfen. Du musst nichts installieren und dich nicht anmelden.">
      <JsonLd data={breadcrumbJsonLd(["Üben", "/ueben/"])} />
      <OfflineButton />
      <ExerciseLab />
    </PageFrame>
  )
}
