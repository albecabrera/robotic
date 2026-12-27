import type { Metadata } from "next"
import { JsonLd } from "@/components/json-ld"
import { PageFrame } from "@/components/page-frame"
import { PathPlayer } from "@/components/paths/path-player"
import { findPath, learningPaths } from "@/content/paths"
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo"

interface Props {
  params: Promise<{ pfad: string }>
}

export const dynamicParams = false
export const generateStaticParams = () => learningPaths.map(({ slug }) => ({ pfad: slug }))

const find = async ({ params }: Props) => findPath((await params).pfad)!

export async function generateMetadata(props: Props): Promise<Metadata> {
  const path = await find(props)
  return pageMetadata({ path: `/lernpfade/${path.slug}/`, title: path.title, description: `${path.description} Lernpfad mit ${path.steps.length} Schritten und sofortiger Rückmeldung.` })
}

export default async function LernpfadPage(props: Props) {
  const path = await find(props)
  return (
    <PageFrame title={path.title} lead={path.description} parent={{ label: "Lernpfade", href: "/lernpfade/" }}>
      <JsonLd data={breadcrumbJsonLd(["Lernpfade", "/lernpfade/"], [path.title, `/lernpfade/${path.slug}/`])} />
      <PathPlayer slug={path.slug} />
    </PageFrame>
  )
}
