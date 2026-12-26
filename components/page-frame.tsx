import type { ReactNode } from "react"
import { Navbar1 } from "@/components/ui/navbar-1"
import Footer4Col from "@/components/ui/footer-column"

/** Header, heading and footer shared by the pages next to the home page. */
export function PageFrame({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <main id="top" className="relative min-h-screen overflow-x-clip">
      <Navbar1 />
      <div className="section-shell pb-16 pt-28 sm:pt-32">
        <div className="mx-auto max-w-screen-xl">
          <h1 className="heading-1">{title}</h1>
          <p className="mt-4 max-w-2xl lead">{lead}</p>
          {children}
        </div>
      </div>
      <section id="kontakt" className="print:hidden">
        <Footer4Col />
      </section>
    </main>
  )
}
