import type { Metadata } from "next"
import { PageFrame } from "@/components/page-frame"
import { url } from "@/lib/url"

export const metadata: Metadata = {
  title: "Seite nicht gefunden",
  // Do not inherit the home page's address and indexing from the layout.
  alternates: { canonical: null },
  robots: { index: false },
}

const links = [
  { label: "Startseite", href: "/" },
  { label: "Lehrpläne", href: "/lehrplaene/" },
  { label: "Üben", href: "/ueben/" },
  { label: "Materialien", href: "/#materialien" },
]

export default function NotFound() {
  return (
    <PageFrame title="Seite nicht gefunden" lead="Diese Adresse gibt es hier nicht. Vielleicht findest du es auf einer dieser Seiten:">
      <ul className="mt-6 flex flex-wrap gap-3">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={url(link.href)}
              className="inline-flex min-h-11 items-center rounded-full border border-border px-5 text-base font-medium hover:border-primary/60"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </PageFrame>
  )
}
