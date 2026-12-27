import type { Metadata } from "next"
import { JsonLd } from "@/components/json-ld"
import { PageFrame } from "@/components/page-frame"
import { OfflineButton } from "@/components/ui/offline-button"
import { PathList } from "@/components/paths/path-list"
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  path: "/lernpfade/",
  title: "Lernpfade: Programmieren Schritt für Schritt",
  description: "Python, HTML, SQL und Grundlagen der Informatik in kleinen Schritten lernen. Mit Erklärung, Aufgabe und sofortiger Rückmeldung, ohne Anmeldung.",
})

export default function LernpfadePage() {
  return (
    <PageFrame title="Lernpfade" lead="Kleine Schritte mit Erklärung und Aufgabe. Du siehst sofort, ob deine Lösung stimmt. Dein Fortschritt bleibt nur auf diesem Gerät.">
      <JsonLd data={breadcrumbJsonLd(["Lernpfade", "/lernpfade/"])} />
      <div className="mt-10">
        <PathList />
      </div>
      <OfflineButton />
    </PageFrame>
  )
}
