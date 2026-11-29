import { execSync } from "node:child_process"
import type { MetadataRoute } from "next"
import { getContent } from "@/lib/content"
import { locales } from "@/lib/i18n"
import { getWorks, workSlugs } from "@/lib/works"

export const dynamic = "force-static"

// All public pages in all languages, each with its hreflang alternates.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = getContent("de").site.url
  const paths = ["/", "/werk", "/kauf", "/person", "/vita", "/ausstellungen", "/kunst-am-bau", "/publikationen", "/aktuelles", ...workSlugs.filter((s) => s !== "kunst-am-bau").map((s) => `/werk/${s}`)]
  // lastmod = Datum des letzten Commits (Stand der Inhalte), sonst Build-Datum
  let lastModified: Date
  try {
    lastModified = new Date(execSync("git log -1 --format=%cI", { encoding: "utf8" }).trim())
  } catch {
    lastModified = new Date()
  }
  // Bild-Sitemap: alle Werkbilder der jeweiligen Seite (ohne Videos)
  const images: Record<string, string[]> = {}
  for (const w of getWorks("de")) {
    const key = w.slug === "kunst-am-bau" ? "/kunst-am-bau" : `/werk/${w.slug}`
    images[key] = w.images.filter((i) => !i.video).map((i) => `${base}${i.src}`)
  }
  const at = (l: string, p: string) => `${base}/${l}${p === "/" ? "/" : `${p}/`}`
  return paths.flatMap((p) =>
    locales.map((l) => ({
      url: at(l, p),
      lastModified,
      changeFrequency: p === "/aktuelles" ? ("weekly" as const) : ("monthly" as const),
      priority: p === "/" ? 1 : p.startsWith("/werk") ? 0.8 : 0.6,
      alternates: { languages: { de: at("de", p), en: at("en", p), "zh-Hans": at("zh", p), "x-default": at("de", p) } },
      ...(images[p]?.length ? { images: images[p] } : {}),
    })),
  )
}
