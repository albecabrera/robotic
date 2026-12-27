import type { Metadata } from "next"
import { ContentEditor } from "@/components/admin/content-editor"
import { PageFrame } from "@/components/page-frame"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = {
  ...pageMetadata({ path: "/verwaltung/", title: "Inhalte verwalten", description: "Material und Lehrplan-Einheiten ergänzen." }),
  robots: { index: false, follow: false },
}

export default function VerwaltungPage() {
  return (
    <PageFrame title="Inhalte verwalten" lead="Arbeitsblätter, Videos und Lehrplan-Einheiten ergänzen. Hier braucht es kein Passwort: Speichern kann nur, wer den Projektordner auf dem eigenen Computer hat.">
      <ContentEditor />
    </PageFrame>
  )
}
