import type { ReactNode } from "react"
import { ChevronLeft } from "lucide-react"
import { Navbar1 } from "@/components/ui/navbar-1"
import Footer4Col from "@/components/ui/footer-column"
import { url } from "@/lib/url"

interface PageFrameProps {
  title: string
  lead: string
  /** Overview page that this page belongs to. */
  parent?: { label: string; href: string }
  /** Set to false when only the content belongs on paper. */
  printTitle?: boolean
  /** Only for content in another language than the rest of the site. */
  lang?: string
  dir?: "ltr" | "rtl"
  children: ReactNode
}

/** Header, heading and footer shared by the pages next to the home page. */
export function PageFrame({ title, lead, parent, printTitle = true, lang, dir, children }: PageFrameProps) {
  return (
    <main id="top" className="relative min-h-screen overflow-x-clip">
      <Navbar1 />
      <div lang={lang} dir={dir} className="section-shell pb-16 pt-28 sm:pt-32">
        <div className="mx-auto max-w-screen-xl">
          {parent && (
            <a href={url(parent.href)} className="mb-2 inline-flex min-h-11 items-center gap-1 text-base text-muted-foreground underline-offset-4 hover:text-foreground hover:underline print:hidden">
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              {parent.label}
            </a>
          )}
          <div className={printTitle ? undefined : "print:hidden"}>
            <h1 className="heading-1">{title}</h1>
            <p className="mt-4 max-w-2xl lead">{lead}</p>
          </div>
          {children}
        </div>
      </div>
      <section id="kontakt" className="print:hidden">
        <Footer4Col />
      </section>
    </main>
  )
}
