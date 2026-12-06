// Leistungsseiten: Auftragsarbeiten, Events, Malkurs, Atelierrundgang (Daten: lib/services.ts).
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { breadcrumbJsonLd, jsonLdProps, pageMeta } from "@/lib/seo"
import { getContent } from "@/lib/content"
import { inquiryHref } from "@/lib/inquiry"
import { isLocale, locales, lp } from "@/lib/i18n"
import { isTodo, serviceLabels, serviceSlugs, services, type ServiceSlug } from "@/lib/services"
import { ButtonLink, Container, PageHero, SectionTitle } from "@/components/page-hero"
import { Faq } from "@/components/faq"

type P = { params: Promise<{ locale: string; service: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return locales.flatMap((locale) => serviceSlugs.map((service) => ({ locale, service })))
}

const isService = (s: string): s is ServiceSlug => (serviceSlugs as readonly string[]).includes(s)

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, service } = await params
  if (!isLocale(locale) || !isService(service)) return {}
  return pageMeta(locale, `/${service}`)
}

export default async function ServicePage({ params }: P) {
  const { locale, service } = await params
  if (!isLocale(locale) || !isService(service)) notFound()
  const sv = services[service]
  const t = serviceLabels[locale]
  const { site, services: cards, faq } = getContent(locale)
  const url = `${site.url}/${locale}/${service}/`
  const steps = sv.steps[locale].filter((s) => !isTodo(s))
  const price = isTodo(sv.price[locale]) ? "" : sv.price[locale]
  const questions = sv.faq.map((i) => faq[i]).filter(Boolean)

  const ld = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#leistung`,
    name: sv.h1[locale],
    serviceType: sv.serviceType,
    description: sv.description[locale],
    url,
    provider: { "@id": `${site.url}/#atelier` },
    areaServed: [
      { "@type": "City", name: "Leipzig" },
      { "@type": "State", name: "Sachsen" },
    ],
  }
  const crumbs = breadcrumbJsonLd(site.url, [
    { name: site.name, path: `/${locale}/` },
    { name: cards.items[sv.card]?.title ?? sv.h1[locale], path: `/${locale}/${service}/` },
  ])

  return (
    <>
      <script {...jsonLdProps(ld)} />
      <script {...jsonLdProps(crumbs)} />
      <PageHero kicker={t.kicker} title={sv.h1[locale]}>
        <p>{cards.items[sv.card]?.text}</p>
      </PageHero>
      <Container className="space-y-24 pb-32">
        {steps.length ? (
          <section>
            <SectionTitle title={t.steps} />
            <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s} className="glass rounded-[var(--nc-radius-l)] p-7">
                  <span className="font-mono text-xs tracking-widest text-dim">{String(i + 1).padStart(2, "0")}</span>
                  <p className="mt-4 text-base leading-relaxed text-muted">{s}</p>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
        {price ? (
          <section>
            <SectionTitle title={t.price} />
            <p className="text-metal font-display text-3xl">{price}</p>
          </section>
        ) : null}
        {sv.references.length ? (
          <section>
            <SectionTitle title={t.references} />
            <ul className="flex flex-wrap gap-3">
              {sv.references.map((r) => (
                <li key={r.href}>
                  <Link href={lp(locale, r.href)} className="glass-soft inline-flex min-h-11 items-center rounded-full px-5 text-sm hover:text-gold">
                    {r.label[locale]} →
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {questions.length ? (
          <section className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionTitle title={t.faq} />
            <Faq items={questions} />
          </section>
        ) : null}
        <section className="glass flex flex-col gap-6 rounded-[var(--nc-radius-l)] p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <p className="max-w-2xl text-lg leading-relaxed text-muted">{t.ctaText}</p>
          <ButtonLink href={inquiryHref(locale, sv.topic)}>{t.cta}</ButtonLink>
        </section>
      </Container>
    </>
  )
}
