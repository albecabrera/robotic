import type { MetadataRoute } from "next"
import { url } from "@/lib/url"

export const dynamic = "force-static"

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: url("/"),
    name: "Informatik an der ESG Bonn",
    short_name: "ESG Informatik",
    description: "Lernpfade, Übungen und Labore für den Informatikunterricht.",
    lang: "de",
    start_url: url("/"),
    scope: url("/"),
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#171717",
    categories: ["education"],
    icons: [
      { src: url("/app-icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: url("/app-icon-512.png"), sizes: "512x512", type: "image/png" },
      { src: url("/app-icon-maskable.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Lernpfade", url: url("/lernpfade/") },
      { name: "Üben", url: url("/ueben/") },
      { name: "Labor", url: url("/labor/") },
    ],
  }
}
