import { ChevronRight } from "lucide-react"
import { audiences } from "@/content/audiences"
import { url } from "@/lib/url"

export default function AudienceLinks() {
  return (
    <section id="einstieg" aria-labelledby="einstieg-titel" className="section-shell section-gap">
      <div className="mx-auto max-w-screen-xl">
        <h2 id="einstieg-titel" className="heading-2">Was suchst du?</h2>
        <div className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-3">
          {audiences.map((audience) => (
            <div key={audience.id}>
              <h3 className="text-xl font-semibold">{audience.title}</h3>
              <ul className="mt-3 border-b border-border">
                {audience.tasks.map((task) => (
                  <li key={task.label} className="border-t border-border">
                    <a
                      href={task.href.startsWith("/") ? url(task.href) : task.href}
                      className="group flex min-h-13 items-center justify-between gap-3 py-2 text-base sm:text-lg"
                    >
                      <span className="underline-offset-4 group-hover:underline">{task.label}</span>
                      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
