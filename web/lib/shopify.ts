// Produkte aus Shopify (erzeugt von scripts/shopify-sync.mjs beim Build) und Einstellungen.
import products from "./shopify-products.json"
import config from "../shopify.config.json"
import sneakerJson from "./shopify-sneaker.json"

export type ShopifyProduct = {
  handle: string
  title: string
  description: string
  url: string
  available: boolean
  price: { amount: string; currencyCode: string }
  priceFrom: boolean
  image: { src: string; width: number; height: number; alt: string } | null
}

export const shopifyProducts = products as ShopifyProduct[]
export const shopifyConfig = config as { domain: string; nextHandle: string; featuredHandles?: string[] }

/** Produkt per Handle (z. B. für hervorgehobene Kalender) */
export const productByHandle = (handle: string) => shopifyProducts.find((p) => p.handle === handle)

/** Handles, die eigene Abschnitte haben und nicht im Produktraster erscheinen */
export const featuredHandles = [shopifyConfig.nextHandle, ...(shopifyConfig.featuredHandles ?? [])].filter(Boolean)

/** Produkt zum angekündigten Kalender (nextHandle in shopify.config.json) */
export const nextProduct = shopifyConfig.nextHandle ? shopifyProducts.find((p) => p.handle === shopifyConfig.nextHandle) : undefined

export function formatPrice(p: ShopifyProduct, locale: string) {
  return new Intl.NumberFormat(locale, { style: "currency", currency: p.price.currencyCode }).format(Number(p.price.amount))
}

/** Sneaker aus der Shop-Kollektion „schuhe“ (null, solange dort kein Produkt liegt) */
export const shopSneaker = sneakerJson as null | {
  url: string
  price: { amount: string; currencyCode: string }
  available: boolean
  sizes: { title: string; available: boolean }[]
}
