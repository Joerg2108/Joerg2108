import type { MetadataRoute } from "next"
import { getContent } from "@/lib/content"

export const dynamic = "force-static"

// Danke- und 404-Seiten tragen noindex – nicht sperren, sonst sieht Google das noindex nicht.
export default function robots(): MetadataRoute.Robots {
  const base = getContent("de").site.url
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${base}/sitemap.xml`,
  }
}
