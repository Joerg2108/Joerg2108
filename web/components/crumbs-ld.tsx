// Unsichtbare strukturierte Daten für Unterseiten: BreadcrumbList (Start › Seite), auf /person zusätzlich ProfilePage.
import { getContent } from "@/lib/content"
import { ui, type Locale } from "@/lib/i18n"
import { breadcrumbJsonLd, jsonLdProps } from "@/lib/seo"

const extra: Record<string, keyof (typeof ui)["de"]> = {
  "/impressum": "imprint",
  "/datenschutz": "privacy",
  "/kauf": "saleTerms",
  "/sneaker": "sneakerNav",
}

export function CrumbsLd({ locale, path }: { locale: Locale; path: string }) {
  const { site, nav } = getContent(locale)
  const t = ui[locale]
  const name = nav.find((n) => n.href === path)?.label ?? (extra[path] ? String(t[extra[path]]) : path)
  const url = `/${locale}${path}/`
  const crumbs = breadcrumbJsonLd(site.url, [
    { name: site.name, path: `/${locale}/` },
    { name, path: url },
  ])
  const profile =
    path === "/person"
      ? {
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: `${site.url}${url}`,
          name,
          inLanguage: locale === "zh" ? "zh-Hans" : locale,
          mainEntity: { "@id": `${site.url}/#artist` },
        }
      : null
  return (
    <>
      <script {...jsonLdProps(crumbs)} />
      {profile ? <script {...jsonLdProps(profile)} /> : null}
    </>
  )
}
