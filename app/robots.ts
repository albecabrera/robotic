import type { MetadataRoute } from "next"
import { siteUrl } from "@/lib/seo"

export const dynamic = "force-static"

// Crawling stays allowed without a public address: a blocked page could not show its "noindex".
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(siteUrl && { sitemap: `${siteUrl}/sitemap.xml` }),
  }
}
