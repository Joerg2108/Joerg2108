import type { MetadataRoute } from "next"
import { getContent } from "@/lib/content"

export const dynamic = "force-static"

// Crawler, die Inhalte zum Trainieren von KI-Modellen sammeln. Für sie gilt der Nutzungsvorbehalt nach § 44b Abs. 3 UrhG
// (Art. 4 Abs. 3 DSM-Richtlinie); Anbieter von KI-Modellen müssen ihn nach Art. 53 Abs. 1 lit. c KI-Verordnung beachten.
// Nicht gesperrt: normale Suchmaschinen und KI-Suchdienste, die Seiten nur live für eine Antwort mit Quellenlink abrufen.
const AI_TRAINING_BOTS = [
  "GPTBot", // OpenAI (Training)
  "ClaudeBot", // Anthropic (Training)
  "anthropic-ai",
  "Google-Extended", // Google Gemini/Vertex (Training), Google-Suche bleibt erlaubt
  "Applebot-Extended", // Apple Intelligence (Training), Applebot für Suche bleibt erlaubt
  "CCBot", // Common Crawl (Grundlage vieler Trainingsdaten)
  "meta-externalagent", // Meta (Training)
  "Bytespider", // ByteDance
  "Amazonbot",
  "cohere-ai",
  "cohere-training-data-crawler",
  "Diffbot",
  "AI2Bot",
  "Omgilibot",
  "Timpibot",
  "ImagesiftBot",
  "PanguBot",
]

// Danke- und 404-Seiten tragen noindex – nicht sperren, sonst sieht Google das noindex nicht.
export default function robots(): MetadataRoute.Robots {
  const base = getContent("de").site.url
  return {
    rules: [
      { userAgent: AI_TRAINING_BOTS, disallow: "/" },
      { userAgent: "*", allow: "/", disallow: ["/api/"] },
    ],
    sitemap: `${base}/sitemap.xml`,
  }
}
