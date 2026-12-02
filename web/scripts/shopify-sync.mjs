// Holt beim Build die Produkte aus Shopify (Storefront API) und speichert sie in lib/shopify-products.json.
// Produktbilder werden nach public/images/shop/shopify/ kopiert – die Website lädt so nichts von Shopify-Servern
// (keine Einwilligung nötig, CSP bleibt streng). Gekauft wird auf der Shopify-Produktseite.
//
// Konfiguration: shopify.config.json (domain, collection, nextHandle) und .env.local: SHOPIFY_STOREFRONT_TOKEN=…
// Ohne domain passiert nichts. Bei Fehlern bleibt der letzte Stand erhalten, der Build läuft weiter.
import fs from "node:fs"
import path from "node:path"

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

try {
  const res = await fetch(`https://${cfg.domain}/api/${cfg.apiVersion}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": envToken() },
    body: JSON.stringify({ query }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json()
  if (json.errors) throw new Error(JSON.stringify(json.errors).slice(0, 300))
  const nodes = (cfg.collection ? json.data.collection?.products.nodes : json.data.products.nodes) ?? []

  fs.mkdirSync(IMG_DIR, { recursive: true })
  const products = []
  for (const p of nodes) {
    let image = null
    if (p.featuredImage?.url) {
      const file = `${p.handle.replace(/[^a-z0-9-]/gi, "-")}.${(p.featuredImage.url.split("?")[0].split(".").pop() || "jpg").toLowerCase()}`
      const target = path.join(IMG_DIR, file)
      const img = await fetch(p.featuredImage.url)
      if (img.ok) {
        fs.writeFileSync(target, Buffer.from(await img.arrayBuffer()))
        image = { src: `/images/shop/shopify/${file}`, width: p.featuredImage.width, height: p.featuredImage.height, alt: p.featuredImage.altText || p.title }
      }
    }
    products.push({
      handle: p.handle,
      title: p.title,
      description: (p.description || "").slice(0, 280),
      url: p.onlineStoreUrl || `https://${cfg.domain}/products/${p.handle}`,
      available: p.availableForSale,
      price: p.priceRange.minVariantPrice,
      priceFrom: p.priceRange.minVariantPrice.amount !== p.priceRange.maxVariantPrice.amount,
      image,
    })
  }
  fs.writeFileSync(OUT_JSON, JSON.stringify(products, null, 2) + "\n")
  console.log(`Shopify: ${products.length} Produkte von ${cfg.domain} übernommen.`)
} catch (e) {
  console.warn(`Shopify: Abruf fehlgeschlagen (${e.message}) – letzter Stand bleibt erhalten.`)
}
