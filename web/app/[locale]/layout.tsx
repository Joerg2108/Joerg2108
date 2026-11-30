import type { Metadata } from "next"
import { notFound } from "next/navigation"
import "../globals.css"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { CookieBanner } from "@/components/cookie-banner"
import { waLink } from "@/lib/whatsapp"
import { RevealObserver, SmoothScroll } from "@/components/motion"
import { getContent } from "@/lib/content"
import { isLocale, localeNames, locales, ui, type Locale } from "@/lib/i18n"

export const dynamicParams = false

export const viewport = { themeColor: "#06060a", colorScheme: "dark" as const }

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

const descriptions: Record<Locale, string> = {
  de: "Michael Fischer-Art – Maler, Bildhauer, Illustrator, Zeichner. Originale, Skulpturen, Kunst am Bau, Porträts und Events aus der Kunstfabrik Borna.",
  en: "Michael Fischer-Art – painter, sculptor, illustrator, draughtsman. Originals, sculptures, art in architecture, portraits and events from the Kunstfabrik in Borna, Germany.",
  zh: "Michael Fischer-Art——画家、雕塑家、插画家、素描艺术家。来自德国博尔纳艺术工厂的原作、雕塑、建筑艺术、肖像与活动。",
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { site } = getContent(locale)
  return {
    metadataBase: new URL(site.url),
    title: { default: `${site.name} | ${site.claim}`, template: `%s | ${site.name}` },
    description: descriptions[locale],
    icons: { icon: [{ url: "/favicon-48.png", sizes: "48x48", type: "image/png" }], apple: "/apple-touch-icon.png" },
    alternates: {
      canonical: `/${locale}/`,
      languages: { de: "/de/", en: "/en/", "zh-Hans": "/zh/", "x-default": "/de/" },
    },
    twitter: { card: "summary_large_image" },
    // Nutzungsvorbehalt für Text und Data Mining / KI-Training (W3C TDMRep, § 44b Abs. 3 UrhG)
    other: { "tdm-reservation": "1" },
    openGraph: {
      type: "website",
      locale: localeNames[locale].ogLocale,
      siteName: site.name,
      url: `/${locale}/`,
      images: [{ url: "/og/default.jpg", width: 1200, height: 630 }],
    },
  }
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return (
    <html lang={localeNames[locale].htmlLang}>
      <body className="nc-grain antialiased">
        <SmoothScroll />
        <RevealObserver />
        <a
          href="#inhalt"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-text focus:px-4 focus:py-2 focus:font-semibold focus:text-bg"
        >
          {ui[locale].skip}
        </a>
        <SiteHeader locale={locale} />
        <main id="inhalt" className="overflow-x-clip">
          {children}
        </main>
        <SiteFooter locale={locale} />
        <CookieBanner labels={ui[locale].cookie} privacyHref={`/${locale}/datenschutz/`} />
        <WhatsAppButton href={waLink(getContent(locale).site.whatsapp, ui[locale].whatsappText)} label={ui[locale].whatsappLabel} />
      </body>
    </html>
  )
}
