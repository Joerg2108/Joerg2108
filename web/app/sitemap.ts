import { execSync } from "node:child_process"
import type { MetadataRoute } from "next"
import { getContent } from "@/lib/content"
import { locales } from "@/lib/i18n"
import { getWorks, workSlugs } from "@/lib/works"
import { serviceSlugs as services } from "@/lib/services"

export const dynamic = "force-static"

// All public pages in all languages, each with its hreflang alternates.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = getContent("de").site.url
  const paths = ["/", ...services.map((s) => `/${s}`), "/sneaker", "/werk", "/person", "/vita", "/ausstellungen", "/kunst-am-bau", "/publikationen", "/aktuelles", ...workSlugs.filter((s) => s !== "kunst-am-bau").map((s) => `/werk/${s}`)]
  // lastmod je Seite = Datum des letzten Commits ihrer eigenen Dateien (Seite + seitenspezifische Daten).
  // shortcut: Texte in lib/content/*.ts teilen sich eine Datei, deshalb zählen sie nur bei Startseite und Aktuelles mit.
  const content = ["lib/content/de.ts", "lib/content/en.ts", "lib/content/zh.ts"]
  const sources: Record<string, string[]> = {
    "/": ["app/[locale]/page.tsx", ...content],
    "/aktuelles": ["app/[locale]/aktuelles/page.tsx", "lib/events.ts", ...content],
    "/werk": ["app/[locale]/werk/page.tsx", "lib/works.ts"],
    "/sneaker": ["app/[locale]/sneaker/page.tsx", "lib/sneaker.ts"],
    "/kunst-am-bau": ["app/[locale]/kunst-am-bau/page.tsx", "lib/works-images.json"],
  }
  const fileFor = (p: string) =>
    sources[p] ??
    (p.startsWith("/werk/") ? ["app/[locale]/werk/[slug]/page.tsx", "lib/works-images.json", "lib/works-i18n.ts"] : (services as readonly string[]).includes(p.slice(1)) ? ["app/[locale]/[service]/page.tsx", "lib/services.ts"] : [`app/[locale]${p}/page.tsx`])
  const lastmod = (p: string) => {
    try {
      const d = execSync(`git log -1 --format=%cI -- ${fileFor(p).map((f) => `'${f}'`).join(" ")}`, { encoding: "utf8" }).trim()
      return d ? new Date(d) : undefined
    } catch {
      return undefined // ohne Git kein lastmod statt eines falschen Datums
    }
  }
  // Bild-Sitemap: alle Werkbilder der jeweiligen Seite (ohne Videos)
  const images: Record<string, string[]> = {}
  for (const w of getWorks("de")) {
    const key = w.slug === "kunst-am-bau" ? "/kunst-am-bau" : `/werk/${w.slug}`
    images[key] = w.images.filter((i) => !i.video).map((i) => `${base}${i.src}`)
  }
  const dates = Object.fromEntries(paths.map((p) => [p, lastmod(p)]))
  const at = (l: string, p: string) => `${base}/${l}${p === "/" ? "/" : `${p}/`}`
  return paths.flatMap((p) =>
    locales.map((l) => ({
      url: at(l, p),
      ...(dates[p] ? { lastModified: dates[p] } : {}),
      changeFrequency: p === "/aktuelles" ? ("weekly" as const) : ("monthly" as const),
      priority: p === "/" ? 1 : p.startsWith("/werk") ? 0.8 : 0.6,
      alternates: { languages: { de: at("de", p), en: at("en", p), "zh-Hans": at("zh", p), "x-default": at("de", p) } },
      ...(images[p]?.length ? { images: images[p] } : {}),
    })),
  )
}
