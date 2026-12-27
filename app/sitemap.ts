import type { MetadataRoute } from "next"
import { siteUrl } from "@/lib/seo"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return []
  return ["/", "/lehrplaene/", "/ueben/"].map((path) => ({ url: `${siteUrl}${path}` }))
}
