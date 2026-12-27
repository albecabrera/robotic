import type { Metadata } from "next"
import { JsonLd } from "@/components/json-ld"
import { Lab } from "@/components/labs/lab"
import { PageFrame } from "@/components/page-frame"
import { labs } from "@/content/labs"
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo"

interface Props {
  params: Promise<{ labor: string }>
}

export const dynamicParams = false
export const generateStaticParams = () => labs.map(({ id }) => ({ labor: id }))

const find = async ({ params }: Props) => {
  const { labor } = await params
  return labs.find((lab) => lab.id === labor)!
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const lab = await find(props)
  return pageMetadata({ path: `/labor/${lab.id}/`, title: `${lab.title} interaktiv ausprobieren`, description: lab.description })
}

export default async function LabPage(props: Props) {
  const lab = await find(props)
  return (
    <PageFrame title={lab.title} lead={lab.description} parent={{ label: "Labor", href: "/labor/" }}>
      <JsonLd data={breadcrumbJsonLd(["Labor", "/labor/"], [lab.title, `/labor/${lab.id}/`])} />
      <div className="mt-10">
        <Lab id={lab.id} />
      </div>
    </PageFrame>
  )
}
