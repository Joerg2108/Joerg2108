// Startseite: Kalender 2027 groß in Szene gesetzt. Preis und Kauf-Link kommen aus dem Shop (lib/shopify), sonst aus den Inhalten.
import Image from "next/image"
import { getContent } from "@/lib/content"
import { formatPrice, nextProduct } from "@/lib/shopify"
import { localeNames, ui, type Locale } from "@/lib/i18n"
import { ButtonLink, Container, SectionTitle } from "@/components/page-hero"

export function CalendarSection({ locale }: { locale: Locale }) {
  const { shop, site } = getContent(locale)
  const n = shop.next
  const t = ui[locale]
  if (!n) return null
  const buyUrl = nextProduct?.url ?? site.shopUrl
  return (
    <section id="kalender" aria-labelledby="kalender-titel" className="relative isolate overflow-hidden py-28 sm:py-40">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="nc-orb left-[-8%] top-[10%] h-[34rem] w-[34rem] bg-[rgb(242_198_109/0.18)]" />
        <div className="nc-orb bottom-[-8%] right-[-4%] h-[28rem] w-[28rem] bg-primary/20 [animation-delay:-10s]" />
      </div>
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <div className="lg:order-2">
            <a
              data-reveal="scale"
              href={n.image.src}
              target="_blank"
              rel="noopener"
              aria-label={t.calendarZoom}
              className="group relative mx-auto block w-full max-w-md [perspective:1600px]"
            >
              <span aria-hidden="true" className="absolute -inset-8 rounded-[2.5rem] bg-[image:var(--nc-gradient-aurora)] opacity-35 blur-3xl" />
              <span className="relative block overflow-hidden rounded-[1.25rem] border border-line shadow-[var(--nc-shadow-float)] transition duration-700 ease-[var(--nc-ease-out)] [transform:rotate(-2deg)] group-hover:[transform:rotate(0deg)_scale(1.02)]">
                <Image src={n.image.src} alt={n.image.alt} width={n.image.width} height={n.image.height} sizes="(min-width: 1024px) 28rem, 88vw" className="h-auto w-full" />
              </span>
              <span className="absolute -right-3 -top-3 rotate-6 rounded-full bg-[image:var(--nc-gradient-aurora)] px-4 py-2 text-sm font-semibold text-bg shadow-lg sm:-right-6">
                {n.badge}
              </span>
            </a>
          </div>
          <div>
            <SectionTitle kicker={t.calendarKicker} title={n.title} id="kalender-titel" lead={n.lead} />
            <dl data-reveal className="mt-10 grid gap-x-10 gap-y-7 sm:grid-cols-2">
              {n.features.map(([name, text]) => (
                <div key={name} className="border-t border-line pt-5">
                  <dt className="font-display text-xl italic text-text">{name}</dt>
                  <dd className="mt-2 text-base leading-relaxed text-muted">{text}</dd>
                </div>
              ))}
            </dl>
            <div data-reveal className="mt-12 flex flex-wrap items-end gap-x-10 gap-y-6">
              <p>
                <span className="text-metal block font-display text-6xl font-medium leading-none sm:text-7xl">
                  {nextProduct?.available ? formatPrice(nextProduct, localeNames[locale].dateLocale) : n.price}
                </span>
                <span className="kicker mt-3 block">{n.priceNote}</span>
              </p>
              <ButtonLink href={buyUrl} external>
                {t.buyInShop}
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
