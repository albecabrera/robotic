import type { MetadataRoute } from "next"
import { familyPages, familyPath } from "@/content/families"
import { labs } from "@/content/labs"
import { learningPaths } from "@/content/paths"
import { siteUrl } from "@/lib/seo"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return []
  const paths = [
    "/",
    "/lernpfade/",
    ...learningPaths.map((path) => `/lernpfade/${path.slug}/`),
    "/ueben/",
    "/labor/",
    ...labs.map((lab) => `/labor/${lab.id}/`),
    "/lehrplaene/",
    "/unterricht/",
    "/arbeitsblatt/",
    ...familyPages.map((page) => familyPath(page.code)),
  ]
  return paths.map((path) => ({ url: `${siteUrl}${path}` }))
}
