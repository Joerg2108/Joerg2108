// Startseite: Kalender 2027 „Frieden – Mitgefühl“ groß, darunter Ägypten-Kalender und Originalzeichnungen. Preise und Links aus dem Shop (lib/shopify), sonst aus den Texten.
import Image from "next/image"
import { getContent } from "@/lib/content"
import { formatPrice, nextProduct, productByHandle, shopifyProducts } from "@/lib/shopify"
import { originalsCollection, peaceCalendar, peaceHandle } from "@/lib/calendar"
import { localeNames, ui, type Locale } from "@/lib/i18n"
import { ButtonLink, Container, SectionTitle } from "@/components/page-hero"

export function CalendarSection({ locale }: { locale: Locale }) {
  const { shop, site } = getContent(locale)
  const n = shop.next
  const t = ui[locale]
  const c = peaceCalendar[locale]
  const dl = localeNames[locale].dateLocale
  const peace = productByHandle(peaceHandle)
  const peaceUrl = peace?.url ?? `${site.shopUrl}/products/${peaceHandle}`
  const original = shopifyProducts.find((p) => /originalzeichnung/i.test(p.title))
  const egyptUrl = nextProduct?.url ?? site.shopUrl
  return (
    <section id="kalender" aria-labelledby="kalender-titel" className="relative isolate overflow-hidden py-28 sm:py-40">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="nc-orb left-[-8%] top-[10%] h-[34rem] w-[34rem] bg-[rgb(242_198_109/0.18)]" />
        <div className="nc-orb bottom-[-8%] right-[-4%] h-[28rem] w-[28rem] bg-primary/20 [animation-delay:-10s]" />
      </div>
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
          <a
            data-reveal="scale"
            href="/images/shop/kalender-2027-frieden.webp"
            target="_blank"
            rel="noopener"
            aria-label={t.calendarZoom}
            className="group relative block [perspective:1600px]"
          >
            <span aria-hidden="true" className="absolute -inset-8 rounded-[2.5rem] bg-[image:var(--nc-gradient-aurora)] opacity-35 blur-3xl" />
            <span className="relative block overflow-hidden rounded-[1.25rem] border border-line shadow-[var(--nc-shadow-float)] transition duration-700 ease-[var(--nc-ease-out)] [transform:rotate(-1.5deg)] group-hover:[transform:rotate(0deg)_scale(1.02)]">
              <Image src="/images/shop/kalender-2027-frieden.webp" alt={c.alt} width={2000} height={1404} sizes="(min-width: 1024px) 44rem, 92vw" className="h-auto w-full" priority={false} />
            </span>
            <span className="absolute -right-3 -top-4 rotate-6 rounded-full bg-[image:var(--nc-gradient-aurora)] px-4 py-2 text-sm font-semibold text-bg shadow-lg sm:-right-6">
              {c.badge}
            </span>
          </a>
          <div>
            <SectionTitle kicker={c.kicker} title={c.title} id="kalender-titel" lead={c.lead} />
            <ul data-reveal className="mt-8 space-y-2 text-base text-muted">
              {c.features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span aria-hidden="true" className="text-gold">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <div data-reveal className="mt-10 flex flex-wrap items-end gap-x-8 gap-y-6">
              <p>
                <span className="text-metal block font-display text-6xl font-medium leading-none sm:text-7xl">
                  {peace?.available ? formatPrice(peace, dl) : c.price}
                </span>
                <span className="kicker mt-3 block">{c.priceNote}</span>
              </p>
              <ButtonLink href={peaceUrl} external>
                {t.buyInShop}
              </ButtonLink>
            </div>
            <p data-reveal className="mt-6 text-sm font-semibold text-gold">
              {c.limited}
            </p>
          </div>
        </div>

        <div data-reveal className="mt-16">
          <h3 className="kicker">{c.motifsTitle}</h3>
          <ol className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">
            {c.motifs.map(([m, name]) => (
              <li key={m} className="border-t border-line pt-3">
                <span className="block text-xs text-muted">{m}</span>
                <span className="font-display text-lg italic text-text">{name}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-20">
          <h3 data-reveal className="font-display text-2xl text-text sm:text-3xl">
            {c.moreTitle}
          </h3>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {n ? (
              <a data-reveal href={egyptUrl} target="_blank" rel="noopener" className="glass group flex items-center gap-5 rounded-[var(--nc-radius-l)] p-5 transition hover:border-gold/60">
                <Image src={n.image.src} alt={n.image.alt} width={n.image.width} height={n.image.height} sizes="6rem" className="h-32 w-auto rounded-lg border border-line" />
                <span>
                  <span className="block font-display text-xl text-text">{c.egypt}</span>
                  <span className="mt-1 block text-sm text-muted">{nextProduct?.available ? formatPrice(nextProduct, dl) : n.price}</span>
                  <span className="mt-3 inline-block text-sm font-semibold text-gold group-hover:text-text">{t.buyInShop} ↗</span>
                </span>
              </a>
            ) : null}
            <a data-reveal href={`${site.shopUrl}/collections/${originalsCollection}`} target="_blank" rel="noopener" className="glass group flex items-center gap-5 rounded-[var(--nc-radius-l)] p-5 transition hover:border-gold/60">
              {original?.image ? (
                <Image src={original.image.src} alt={original.image.alt} width={original.image.width} height={original.image.height} sizes="8rem" className="h-32 w-32 rounded-lg border border-line object-cover" />
              ) : null}
              <span>
                <span className="block font-display text-xl text-text">{c.originals}</span>
                <span className="mt-1 block text-sm text-muted">
                  {c.originalsText}
                  {original ? ` ${c.each} ${formatPrice(original, dl)}` : ""}
                </span>
                <span className="mt-3 inline-block text-sm font-semibold text-gold group-hover:text-text">{t.buyInShop} ↗</span>
              </span>
            </a>
          </div>
        </div>
      </Container>
    </section>
  )
}
