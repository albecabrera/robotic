import { FamilyPageView, familyMetadata } from "@/components/families/family-page"

export const metadata = familyMetadata("de")

export default function FamilienPage() {
  return <FamilyPageView code="de" />
}
