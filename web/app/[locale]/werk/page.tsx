// Übersicht aller Werkbereiche – auch Zwischenebene im Breadcrumb (Start › Werk › Bereich).
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { breadcrumbJsonLd, jsonLdProps, pageMeta } from "@/lib/seo"
import { getWorks } from "@/lib/works"
import { getContent } from "@/lib/content"
import { lp, ui } from "@/lib/i18n"
import { getLocale, type LocaleParams } from "@/lib/locale-params"
import { Container, PageHero } from "@/components/page-hero"

const imagesWord = { de: "Bilder", en: "images", zh: "幅作品" } as const

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await getLocale(params)
  return pageMeta(locale, "/werk")
}

export default async function WorksPage({ params }: LocaleParams) {
  const locale = await getLocale(params)
  const t = ui[locale]
  const { site } = getContent(locale)
  const works = getWorks(locale)
  const crumbs = breadcrumbJsonLd(site.url, [
    { name: site.name, path: `/${locale}/` },
    { name: t.work, path: `/${locale}/werk/` },
  ])
  return (
    <>
      <script {...jsonLdProps(crumbs)} />
      <PageHero kicker={t.allWorks} title={t.work}>
        <p>{t.worksLead}</p>
      </PageHero>
      <Container className="pb-32">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {works.map((w, i) => {
            const href = lp(locale, w.slug === "kunst-am-bau" ? "/kunst-am-bau" : `/werk/${w.slug}`)
            return (
              <li key={w.slug} data-reveal style={{ ["--i" as string]: i % 3 }}>
                <Link href={href} className="group glass block h-full overflow-hidden rounded-[var(--nc-radius-l)]">
                  {w.cover ? (
                    <span className="relative block aspect-[4/3] overflow-hidden bg-surface">
                      <Image
                        src={w.cover.src}
                        alt={`${w.title} – Michael Fischer-Art`}
                        fill
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
                        className="object-cover transition duration-[1200ms] ease-[var(--nc-ease-out)] group-hover:scale-[1.05]"
                      />
                    </span>
                  ) : null}
                  <span className="flex items-baseline justify-between gap-4 p-6">
                    <span className="font-display text-3xl italic">{w.title}</span>
                    <span className="kicker shrink-0">
                      {w.images.length} {imagesWord[locale]}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </Container>
    </>
  )
}
