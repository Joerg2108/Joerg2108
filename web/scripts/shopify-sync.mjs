// Holt beim Build die Produkte aus Shopify (Storefront API) und speichert sie in lib/shopify-products.json.
// Produktbilder werden nach public/images/shop/shopify/ kopiert – die Website lädt so nichts von Shopify-Servern
// (keine Einwilligung nötig, CSP bleibt streng). Gekauft wird auf der Shopify-Produktseite.
//
// Konfiguration: shopify.config.json (domain, collection, nextHandle) und .env.local: SHOPIFY_STOREFRONT_TOKEN=…
// Ohne domain passiert nichts. Bei Fehlern bleibt der letzte Stand erhalten, der Build läuft weiter.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"

// Hinter einem HTTPS-Proxy (z. B. Cloud-Umgebung) braucht Node dafür NODE_USE_ENV_PROXY=1 – dann einmal neu starten.
if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, process.argv.slice(1), { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1", NODE_NO_WARNINGS: "1" } })
  process.exit(r.status ?? 0)
}

const cfg = JSON.parse(fs.readFileSync("shopify.config.json", "utf8"))
const OUT_JSON = "lib/shopify-products.json"
const IMG_DIR = "public/images/shop/shopify"

function envToken() {
  if (process.env.SHOPIFY_STOREFRONT_TOKEN) return process.env.SHOPIFY_STOREFRONT_TOKEN
  for (const f of [".env.local", ".env"]) {
    if (!fs.existsSync(f)) continue
    const m = fs.readFileSync(f, "utf8").match(/^SHOPIFY_STOREFRONT_TOKEN=(.+)$/m)
    if (m) return m[1].trim()
  }
  return "proxy" // in der Cloud-Umgebung setzt der Proxy den echten Token ein
}

if (!cfg.domain) {
  console.log("Shopify: keine domain in shopify.config.json – übersprungen.")
  process.exit(0)
}

const productFields = `
  handle title description onlineStoreUrl availableForSale
  priceRange { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } }
  featuredImage { url altText width height }
`
const query = cfg.collection
  ? `{ collection(handle: ${JSON.stringify(cfg.collection)}) { products(first: ${cfg.maxProducts || 12}) { nodes { ${productFields} } } } }`
  : `{ products(first: ${cfg.maxProducts || 12}, sortKey: UPDATED_AT, reverse: true) { nodes { ${productFields} } } }`

async function saveImage(handle, url, width, height, alt) {
  if (!url) return null
  const file = `${handle.replace(/[^a-z0-9-]/gi, "-")}.${(url.split("?")[0].split(".").pop() || "jpg").toLowerCase()}`
  const src = new URL(url.startsWith("//") ? `https:${url}` : url)
  // Originale können sehr groß sein – Shopify-CDN liefert auf Wunsch eine verkleinerte Fassung
  if (src.hostname === "cdn.shopify.com" && !src.searchParams.has("width")) src.searchParams.set("width", "1200")
  const img = await fetch(src)
  if (!img.ok) return null
  fs.mkdirSync(IMG_DIR, { recursive: true })
  fs.writeFileSync(path.join(IMG_DIR, file), Buffer.from(await img.arrayBuffer()))
  return { src: `/images/shop/shopify/${file}`, width: width || 1200, height: height || 1200, alt: alt || "" }
}

// Weg 1: Storefront API (mit Token)
async function viaStorefrontApi() {
  const res = await fetch(`https://${cfg.domain}/api/${cfg.apiVersion}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": envToken() },
    body: JSON.stringify({ query }),
  })
  if (!res.ok) throw new Error(`Storefront API HTTP ${res.status}`)
  const json = await res.json()
  if (json.errors) throw new Error(JSON.stringify(json.errors).slice(0, 300))
  const nodes = (cfg.collection ? json.data.collection?.products.nodes : json.data.products.nodes) ?? []
  const out = []
  for (const p of nodes) {
    out.push({
      handle: p.handle,
      title: p.title,
      description: (p.description || "").slice(0, 280),
      url: p.onlineStoreUrl || `https://${cfg.domain}/products/${p.handle}`,
      available: p.availableForSale,
      price: p.priceRange.minVariantPrice,
      priceFrom: p.priceRange.minVariantPrice.amount !== p.priceRange.maxVariantPrice.amount,
      image: await saveImage(p.handle, p.featuredImage?.url, p.featuredImage?.width, p.featuredImage?.height, p.featuredImage?.altText || p.title),
    })
  }
  return out
}

// Weg 2: öffentliche Produktliste /products.json – ohne Token, funktioniert, sobald der Shop nicht mehr passwortgeschützt ist
async function viaPublicJson() {
  const base = cfg.collection ? `https://${cfg.domain}/collections/${cfg.collection}` : `https://${cfg.domain}`
  // Alle holen (max. 250), damit das angekündigte Produkt (nextHandle) sicher dabei ist; gekürzt wird unten
  const res = await fetch(`${base}/products.json?limit=250`, { redirect: "manual" })
  if ((res.status >= 300 && res.status < 400) || res.status === 401)
    throw new Error("Shop ist noch passwortgeschützt – Produkte erscheinen, sobald der Shop live ist")
  if (!res.ok) throw new Error(`products.json HTTP ${res.status}`)
  const { products: all = [] } = await res.json()
  const max = cfg.maxProducts || 12
  // Gemischte Auswahl: pro Serie nur ein Werk („Valentino 2“ … „Valentino 10“ zählen als eine Serie)
  const series = new Set()
  const mixed = all.filter((p) => {
    if (p.handle === cfg.nextHandle || (cfg.featuredHandles || []).includes(p.handle)) return false
    // Originalzeichnungen aus dem Kalender zählen als eine Serie (haben eigenen Abschnitt)
    const key = /originalzeichnung/i.test(p.title) ? "originalzeichnung" : p.title.replace(/\s+(\d+|[IVX]+)$/, "").trim().toLowerCase()
    if (series.has(key)) return false
    series.add(key)
    return true
  })
  // Hervorgehobene Produkte (nextHandle, featuredHandles) immer dabei, danach die gemischte Auswahl
  const featured = [cfg.nextHandle, ...(cfg.featuredHandles || [])].filter(Boolean)
  const products = [...featured.map((h) => all.find((p) => p.handle === h)).filter(Boolean), ...mixed].slice(0, max + featured.length - 1)
  const strip = (h) => (h || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim()
  const out = []
  for (const p of products) {
    const prices = p.variants.map((v) => Number(v.price))
    const min = Math.min(...prices)
    const img = p.images?.[0]
    out.push({
      handle: p.handle,
      title: p.title,
      description: strip(p.body_html).slice(0, 280),
      url: `https://${cfg.domain}/products/${p.handle}`,
      available: p.variants.some((v) => v.available),
      price: { amount: min.toFixed(2), currencyCode: cfg.currency || "EUR" },
      priceFrom: Math.max(...prices) !== min,
      image: await saveImage(p.handle, img?.src, img?.width, img?.height, img?.alt || p.title),
    })
  }
  return out
}

// Sneaker: erstes Produkt der Kollektion „schuhe“ (Link, Preis, Größen) – sonst null, die Website verlinkt dann die Kollektion
async function syncSneaker() {
  const res = await fetch(`https://${cfg.domain}/collections/${cfg.sneakerCollection || "schuhe"}/products.json?limit=1`, { redirect: "manual" })
  if (!res.ok) throw new Error(`Sneaker-Kollektion HTTP ${res.status}`)
  const p = (await res.json()).products?.[0]
  const out = p
    ? {
        url: `https://${cfg.domain}/products/${p.handle}`,
        price: { amount: Math.min(...p.variants.map((v) => Number(v.price))).toFixed(2), currencyCode: cfg.currency || "EUR" },
        available: p.variants.some((v) => v.available),
        sizes: p.variants.filter((v) => v.title !== "Default Title").map((v) => ({ title: v.title, available: v.available })),
      }
    : null
  fs.writeFileSync("lib/shopify-sneaker.json", JSON.stringify(out, null, 2) + "\n")
  console.log(`Shopify: Sneaker ${out ? "gefunden: " + out.url : "noch nicht im Shop – Link auf die Kollektion"}`)
}
try {
  await syncSneaker()
} catch (e) {
  console.warn(`Shopify (Sneaker): ${e.message} – letzter Stand bleibt erhalten`)
}

let products = null
for (const [name, fn] of [["Storefront API", viaStorefrontApi], ["products.json", viaPublicJson]]) {
  try {
    products = await fn()
    console.log(`Shopify: ${products.length} Produkte von ${cfg.domain} über ${name} übernommen.`)
    break
  } catch (e) {
    console.warn(`Shopify (${name}): ${e.message}`)
  }
}
if (products) fs.writeFileSync(OUT_JSON, JSON.stringify(products, null, 2) + "\n")
else console.warn("Shopify: kein Abruf möglich – letzter Stand bleibt erhalten, der Build läuft weiter.")
