import type { Metadata } from "next"
import { PageFrame } from "@/components/page-frame"
import { CurriculumView } from "@/components/curriculum/curriculum-view"

export const metadata: Metadata = {
  title: "Lehrpläne",
  description: "Was im Informatikunterricht der Klassen 5/6, 7/8, 9/10 und der Oberstufe gelernt wird: Themen, Dauer, Kompetenzen und passende Übungen.",
}

export default function LehrplaenePage() {
  return (
    <PageFrame title="Lehrpläne Informatik" lead="Was wann gelernt wird, wie lange es dauert und womit du dazu üben kannst.">
      <CurriculumView />
    </PageFrame>
  )
}
