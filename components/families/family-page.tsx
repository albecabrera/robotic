import type { Metadata } from "next"
import { JsonLd } from "@/components/json-ld"
import { PageFrame } from "@/components/page-frame"
import { familyPages, familyPath, type FamilyLanguage } from "@/content/families"
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo"
import { url } from "@/lib/url"
import { cn } from "@/lib/utils"

const find = (code: FamilyLanguage) => familyPages.find((page) => page.code === code)!

export function familyMetadata(code: FamilyLanguage): Metadata {
  const page = find(code)
  return pageMetadata({
    path: familyPath(code),
    title: page.title,
    description: `${page.lead} ${page.sections.map((section) => section.title).slice(0, 3).join(" ")}`,
    locale: { de: "de_DE", en: "en_GB", tr: "tr_TR", ar: "ar", es: "es_ES" }[code],
    languages: Object.fromEntries(familyPages.map((other) => [other.code, familyPath(other.code)])),
  })
}

export function FamilyPageView({ code }: { code: FamilyLanguage }) {
  const page = find(code)
  return (
    <PageFrame title={page.title} lead={page.lead} lang={page.code} dir={page.dir}>
      <JsonLd data={breadcrumbJsonLd([page.title, familyPath(code)])} />
      <nav aria-label={page.choose} className="mt-8 print:hidden">
        <ul className="flex flex-wrap gap-2">
          {familyPages.map((other) => (
            <li key={other.code}>
              <a
                href={url(familyPath(other.code))}
                lang={other.code}
                hrefLang={other.code}
                aria-current={other.code === code ? "page" : undefined}
                className={cn(
                  "flex min-h-12 items-center rounded-full border px-5 text-lg",
                  other.code === code ? "border-primary bg-primary font-medium text-primary-foreground" : "border-white/25 hover:border-white/60",
                )}
              >
                {other.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {!page.reviewed && <p className="mt-8 max-w-3xl rounded-lg bg-card px-5 py-4 text-lg leading-8">{page.notice}</p>}

      <div className="mt-12 max-w-3xl space-y-12">
        {page.sections.map((section) => (
          <section key={section.title}>
            <h2 className="heading-2">{section.title}</h2>
            {section.text && <p className="mt-3 text-xl leading-9">{section.text}</p>}
            {section.points && (
              <ul className="mt-3 list-disc space-y-2 ps-6 text-xl leading-9 marker:text-muted-foreground">
                {section.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            )}
            {section.link && (
              <a
                href={section.link.href.startsWith("/") ? url(section.link.href) : section.link.href}
                className="mt-3 inline-flex min-h-12 items-center text-xl font-medium underline underline-offset-4 print:hidden"
              >
                {section.link.label}
              </a>
            )}
          </section>
        ))}
      </div>
      {page.germanPages && <p className="mt-12 text-lg text-muted-foreground print:hidden">{page.germanPages}</p>}
    </PageFrame>
  )
}
