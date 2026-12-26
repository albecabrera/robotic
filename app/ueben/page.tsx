import type { Metadata } from "next"
import { PageFrame } from "@/components/page-frame"
import { ExerciseLab } from "@/components/exercises/exercise-lab"

export const metadata: Metadata = {
  title: "Üben",
  description: "Python und HTML direkt im Browser ausprobieren, mit Tipps und Lösungen. Ohne Installation und ohne Anmeldung.",
}

export default function UebenPage() {
  return (
    <PageFrame title="Üben" lead="Schreib Python und HTML direkt hier. Du musst nichts installieren und dich nicht anmelden.">
      <ExerciseLab />
    </PageFrame>
  )
}
