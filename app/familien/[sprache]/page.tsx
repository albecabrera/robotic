import type { Metadata } from "next"
import { FamilyPageView, familyMetadata } from "@/components/families/family-page"
import { familyPages, type FamilyLanguage } from "@/content/families"

interface Props {
  params: Promise<{ sprache: string }>
}

export const dynamicParams = false
// Simple German is the page /familien/ itself.
export const generateStaticParams = () => familyPages.filter(({ code }) => code !== "de").map(({ code }) => ({ sprache: code }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return familyMetadata((await params).sprache as FamilyLanguage)
}

export default async function TranslatedPage({ params }: Props) {
  return <FamilyPageView code={(await params).sprache as FamilyLanguage} />
}
