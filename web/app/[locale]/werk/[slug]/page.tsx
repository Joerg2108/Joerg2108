import type { Metadata } from "next"
import { breadcrumbJsonLd, galleryJsonLd, jsonLdProps, pageMeta } from "@/lib/seo"
import { inquiryHref } from "@/lib/inquiry"
import { waLink } from "@/lib/whatsapp"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getWork, getWorks, workSlugs } from "@/lib/works"
import { getContent } from "@/lib/content"
import { locales, lp, ui, isLocale } from "@/lib/i18n"
import { ButtonLink, Container, PageHero } from "@/components/page-hero"
import { Gallery } from "@/components/gallery"

// Anliegen im Formular je Kategorie; Kategorien mit verkäuflichen Werken bekommen „Dieses Werk anfragen“ in der Lightbox.
const topicFor: Record<string, string> = { originale: "original", skulpturen: "original", "new-art": "original", portraets: "auftrag", events: "event" }
const sellable = new Set(["originale", "skulpturen", "new-art"])

type P = { params: Promise<{ locale: string; slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return locales.flatMap((locale) => workSlugs.filter((slug) => slug !== "kunst-am-bau").map((slug) => ({ locale, slug })))
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const w = getWork(locale, slug)
  return w ? pageMeta(locale, `/werk/${slug}`) : {}
}

export default async function WorkPage({ params }: P) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const w = getWork(locale, slug)
  if (!w) notFound()
  const t = ui[locale]
  const { contact, site } = getContent(locale)
  const works = getWorks(locale)
  const i = works.findIndex((x) => x.slug === w.slug)
  const next = works[(i + 1) % works.length]
  const nextHref = lp(locale, next.slug === "kunst-am-bau" ? "/kunst-am-bau" : `/werk/${next.slug}`)
  const crumbs = breadcrumbJsonLd(site.url, [
    { name: site.name, path: `/${locale}/` },
    { name: t.work, path: `/${locale}/werk/` },
    { name: w.title, path: `/${locale}/werk/${w.slug}/` },
  ])
  const pageUrl = `${site.url}/${locale}/werk/${w.slug}/`
  const images = galleryJsonLd(site.url, locale, pageUrl, w.title, w.images.filter((img) => !img.video))
  const topic = topicFor[w.slug] ?? "auftrag"
  const mailSubject = `${t.requestAbout} ${w.title}`
  return (
    <>
      <script {...jsonLdProps(crumbs)} />
      <script {...jsonLdProps(images)} />
      <PageHero kicker={`${t.chapter} ${String(i + 1).padStart(2, "0")} · ${t.work}`} title={w.title}>
        {w.text.map((p) => (
          <p key={p} className="mb-4">
            {p}
          </p>
        ))}
      </PageHero>
      <Container className="pb-24">
        <Gallery images={w.images} title={w.title} t={t} inquireBase={sellable.has(w.slug) ? `/${locale}/?anliegen=original` : undefined} />
        <div data-reveal className="mt-20 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-10">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={inquiryHref(locale, topic, w.title)}>
                {t.requestAbout} {w.title}
              </ButtonLink>
              <ButtonLink href={waLink(site.whatsapp, mailSubject)} variant="ghost" external>
                WhatsApp
              </ButtonLink>
            </div>
            <a
              href={`mailto:${contact.email}?subject=${encodeURIComponent(mailSubject)}`}
              className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4 hover:text-text"
            >
              {t.orEmail}: {contact.email}
            </a>
          </div>
          <Link href={nextHref} className="group text-right">
            <span className="kicker">{t.nextWork}</span>
            <span className="mt-2 block font-display text-4xl italic transition-colors duration-500 group-hover:text-gold sm:text-6xl">
              {next.title} <span className="inline-block transition-transform duration-500 group-hover:translate-x-2">→</span>
            </span>
          </Link>
        </div>
      </Container>
    </>
  )
}
