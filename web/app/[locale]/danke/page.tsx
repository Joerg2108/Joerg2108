import type { Metadata } from "next"
import { getContent } from "@/lib/content"
import { inquiry } from "@/lib/inquiry"
import { lp, ui } from "@/lib/i18n"
import { waLink } from "@/lib/whatsapp"
import { getLocale, type LocaleParams } from "@/lib/locale-params"
import { ButtonLink, Container, PageHero } from "@/components/page-hero"

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await getLocale(params)
  return { title: inquiry[locale].thanksTitle, robots: { index: false }, alternates: null }
}

export default async function DankePage({ params }: LocaleParams) {
  const locale = await getLocale(params)
  const t = inquiry[locale]
  const { site } = getContent(locale)
  return (
    <>
      <PageHero kicker={t.thanksKicker} title={t.thanksTitle}>
        <p>{t.thanksText}</p>
      </PageHero>
      <Container className="flex flex-wrap gap-3 pb-32">
        <ButtonLink href={lp(locale, "/")}>{t.thanksBack}</ButtonLink>
        <ButtonLink href={waLink(site.whatsapp, ui[locale].whatsappText)} variant="ghost" external>
          {t.thanksWhatsapp}
        </ButtonLink>
      </Container>
    </>
  )
}
