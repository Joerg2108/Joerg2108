import type { Metadata } from "next"
import { CrumbsLd } from "@/components/crumbs-ld"
import { SneakerSection } from "@/components/sneaker-section"
import { getContent } from "@/lib/content"
import { getLocale, type LocaleParams } from "@/lib/locale-params"
import { jsonLdProps, pageMeta, sneakerJsonLd } from "@/lib/seo"

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await getLocale(params)
  return pageMeta(locale, "/sneaker")
}

export default async function SneakerPage({ params }: LocaleParams) {
  const locale = await getLocale(params)
  return (
    <>
      <CrumbsLd locale={locale} path="/sneaker" />
      <script {...jsonLdProps(sneakerJsonLd(locale, getContent(locale).site.url))} />
      <SneakerSection locale={locale} page />
    </>
  )
}
