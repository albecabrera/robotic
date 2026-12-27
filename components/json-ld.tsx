import { siteUrl } from "@/lib/seo"

/** Structured data for search engines; left out while the site has no public address. */
export function JsonLd({ data }: { data: object }) {
  if (!siteUrl) return null
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  )
}
