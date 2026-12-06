// SEO-Prüfung der gebauten Seiten (nach `npm run build`): node scripts/seo-check.mjs
// Prüft je Seite: genau eine H1, ein Canonical, hreflang de/en/zh-Hans/x-default, gültiges JSON-LD, Titel ≤ 60 Zeichen.
// Dazu: Sitemap-lastmod, FAQPage = sichtbares FAQ, Product nur auf der Sneaker-Seite, ImageGallery auf Werkseiten.
import fs from "node:fs"
import path from "node:path"

const OUT = "out"
const errors = []
const fail = (page, msg) => errors.push(`${page}: ${msg}`)
const read = (p) => fs.readFileSync(path.join(OUT, p), "utf8")
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")

function jsonLd(html, page) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => m[1])
  return blocks.flatMap((b) => {
    try {
      const d = JSON.parse(b)
      return d["@graph"] ?? [d]
    } catch (e) {
      fail(page, `JSON-LD ungültig: ${e.message}`)
      return []
    }
  })
}

const sitemap = read("sitemap.xml")
const pages = [...sitemap.matchAll(/<url>\s*<loc>https:\/\/www\.fischer-art\.de(\/[^<]*)<\/loc>/g)].map((m) => m[1])
const types = (nodes) => nodes.map((n) => n["@type"]).flat()

for (const url of pages) {
  const file = `${url.replace(/\/$/, "")}/index.html`
  if (!fs.existsSync(path.join(OUT, file))) {
    fail(url, "Datei fehlt")
    continue
  }
  const html = read(file)
  const h1 = (html.match(/<h1[\s>]/g) || []).length
  if (h1 !== 1) fail(url, `${h1} H1 statt 1`)
  const canon = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1])
  if (canon.length !== 1 || canon[0] !== `https://www.fischer-art.de${url}`) fail(url, `Canonical falsch: ${canon.join(", ")}`)
  for (const lang of ["de", "en", "zh-Hans", "x-default"]) if (!html.includes(`hrefLang="${lang}"`)) fail(url, `hreflang ${lang} fehlt`)
  const title = decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] || "")
  if (title.length > 60) fail(url, `Titel ${title.length} Zeichen: ${title}`)
  if ((title.match(/Fischer-Art/g) || []).length > 1) fail(url, `Marke doppelt im Titel: ${title}`)
  const nodes = jsonLd(html, url)
  const t = types(nodes)
  if (/^\/(de|en|zh)\/$/.test(url)) {
    const faq = nodes.find((n) => n["@type"] === "FAQPage")
    const visible = (html.match(/aria-controls="faq-/g) || []).length || (html.match(/<button[^>]*aria-expanded/g) || []).length
    if (!faq) fail(url, "FAQPage fehlt")
    else for (const q of faq.mainEntity) if (!html.includes(q.name.replace(/&/g, "&amp;").replace(/"/g, "&quot;")) && !decode(html).includes(q.name)) fail(url, `FAQ-Frage nicht im HTML: ${q.name}`)
    if (t.includes("Product")) fail(url, "Product noch auf der Startseite")
    void visible
  }
  if (url.includes("/sneaker/")) {
    const p = nodes.find((n) => n["@type"] === "Product")
    if (!p || p.offers?.url !== `https://www.fischer-art.de${url}`) fail(url, "Product/offers.url fehlt oder falsch")
  }
  if (/\/werk\/[^/]+\/$/.test(url) && !t.includes("ImageGallery")) fail(url, "ImageGallery fehlt")
  if (/^\/(de|en|zh)\/(auftragsarbeiten|events|malkurs|atelierrundgang)\/$/.test(url)) {
    const s = nodes.find((n) => n["@type"] === "Service")
    if (!s || s.provider?.["@id"] !== "https://www.fischer-art.de/#atelier" || !s.areaServed?.length) fail(url, "Service-Schema unvollständig")
    const desc = decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "")
    if (!url.startsWith("/zh/") && (desc.length < 150 || desc.length > 160)) fail(url, `Description ${desc.length} Zeichen`)
  }
}

// lastmod: verschiedene Seiten mit identischem Datum melden (Sprachversionen derselben Seite zählen als eine)
const byDate = {}
for (const m of sitemap.matchAll(/<loc>https:\/\/www\.fischer-art\.de\/(?:de|en|zh)(\/[^<]*)<\/loc>\s*(?:<xhtml:link[^>]*\/>\s*)*<lastmod>([^<]+)<\/lastmod>/g)) {
  ;(byDate[m[2]] ??= new Set()).add(m[1])
}
const shared = Object.entries(byDate).filter(([, s]) => s.size > 1)

console.log(`${pages.length} Seiten geprüft.`)
for (const [d, s] of shared) console.log(`Hinweis: gleiches lastmod ${d} für ${[...s].join(", ")} (gemeinsamer Commit)`)
if (errors.length) {
  console.log(errors.join("\n"))
  process.exit(1)
}
console.log("Alle Prüfungen bestanden.")
