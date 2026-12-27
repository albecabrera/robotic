import { ArrowUpRight, FileDown, FlaskConical, Globe, Pencil, Play, Route, Wrench } from "lucide-react"
import { isExternal, type Resource, type ResourceKind } from "@/content/materials"
import { url } from "@/lib/url"

const icons: Record<ResourceKind, typeof Play> = {
  Lernpfad: Route,
  Labor: FlaskConical,
  Übung: Pencil,
  Video: Play,
  Werkzeug: Wrench,
  Webseite: Globe,
  Datei: FileDown,
}

/** List of links to exercises, videos, tools, pages and files. */
export function ResourceLinks({ resources }: { resources: Resource[] }) {
  return (
    <ul>
      {resources.map(({ kind, label, href }) => {
        const Icon = icons[kind]
        const external = isExternal(href)
        return (
          <li key={`${label} ${href}`} className="border-t border-border first:border-t-0">
            <a
              href={external ? href : url(href)}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group flex min-h-12 items-center gap-3 py-2 text-base text-foreground"
            >
              <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="underline-offset-4 group-hover:underline">{label}</span>
              <span className="ml-auto flex items-center gap-1 text-sm text-muted-foreground">
                {kind}
                {external && <ArrowUpRight className="h-4 w-4" aria-label="öffnet neuen Tab" />}
              </span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
