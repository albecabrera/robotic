import type { Metadata } from "next"
import { PageFrame } from "@/components/page-frame"
import { ExerciseLab } from "@/components/exercises/exercise-lab"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  path: "/ueben/",
  title: "Python und HTML online üben",
  description: "Python und HTML direkt im Browser ausprobieren, mit Tipps und Lösungen. Ohne Installation und ohne Anmeldung.",
})

export default function UebenPage() {
  return (
    <PageFrame title="Üben" lead="Schreib Python und HTML direkt hier. Du musst nichts installieren und dich nicht anmelden.">
      <JsonLd data={breadcrumbJsonLd(["Üben", "/ueben/"])} />
      <ExerciseLab />
    </PageFrame>
  )
}
