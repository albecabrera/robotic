import type { Metadata } from "next"

/**
 * Public address including the base path, for example "https://example.org/robotic".
 * Without it (local XAMPP, development) the site stays out of search engines,
 * because canonical links, the sitemap and share images need a real address.
 */
export const siteUrl = process.env.SITE_URL?.trim().replace(/\/+$/, "") || null

export const siteName = "ESG Informatik"

interface PageSeo {
  /** Route with leading and trailing slash. */
  path: string
  title: string
  description: string
  /** Language of the page and its translations as language to path. */
  locale?: string
  languages?: Record<string, string>
}

/** Everything a page needs to be found and shared. */
export function pageMetadata({ path, title, description, locale = "de_DE", languages }: PageSeo): Metadata {
  const image = {
    url: `${siteUrl ?? ""}/og.jpg`,
    width: 1200,
    height: 630,
    alt: "Informatik an der ESG Bonn: Lehrpläne, Übungen, Projekte und Lernvideos",
  }
  return {
    title,
    description,
    alternates: siteUrl
      ? {
          canonical: `${siteUrl}${path}`,
          ...(languages && { languages: Object.fromEntries(Object.entries(languages).map(([code, target]) => [code, `${siteUrl}${target}`])) }),
        }
      : undefined,
    openGraph: {
      type: "website",
      locale,
      siteName,
      title,
      description,
      ...(siteUrl && { url: `${siteUrl}${path}`, images: [image] }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(siteUrl && { images: [image] }),
    },
  }
}

const school = {
  "@type": "HighSchool",
  name: "Elisabeth-Selbert-Gesamtschule",
  address: { "@type": "PostalAddress", addressLocality: "Bonn", addressCountry: "DE" },
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: `${siteUrl}/`,
    inLanguage: "de",
    publisher: school,
  }
}

/** Takes the pages below the home page, from the overview down to the page itself. */
export function breadcrumbJsonLd(...pages: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startseite", item: `${siteUrl}/` },
      ...pages.map(([name, path], i) => ({ "@type": "ListItem", position: i + 2, name, item: `${siteUrl}${path}` })),
    ],
  }
}
