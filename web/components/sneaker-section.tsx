// Startseite: „Kunst trifft Sneaker“ – Flyer, Produktmerkmale, Preis, zwei Filme.
// Videos laden erst beim Abspielen (preload="none"), davor steht ein lokales Standbild.
import Image from "next/image"
import { getContent } from "@/lib/content"
import { sneaker } from "@/lib/sneaker"
import { waLink } from "@/lib/whatsapp"
import { shopSneaker } from "@/lib/shopify"
import { localeNames, lp, ui, type Locale } from "@/lib/i18n"
import { ButtonLink, Container, SectionTitle } from "@/components/page-hero"

const IMG = "/images/sneaker"

/** `page`: eigene Sneaker-Seite (Überschrift als H1); sonst Abschnitt der Startseite mit Link zur Seite. */
export function SneakerSection({ locale, page = false }: { locale: Locale; page?: boolean }) {
  const s = sneaker[locale]
  const { site } = getContent(locale)
  // Kauf direkt im Shop: Produktseite, solange noch keins angelegt ist die Kollektion „schuhe“
  const buyUrl = shopSneaker?.url ?? `${site.shopUrl}/collections/schuhe`
  const price = shopSneaker
    ? new Intl.NumberFormat(localeNames[locale].dateLocale, { style: "currency", currency: shopSneaker.price.currencyCode, maximumFractionDigits: 0 }).format(Number(shopSneaker.price.amount))
    : s.price
  return (
    <section id="sneaker" aria-labelledby="sneaker-titel" className={`relative isolate overflow-hidden ${page ? "pb-28 pt-40 sm:pb-40 sm:pt-52" : "py-28 sm:py-40"}`}>
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="nc-orb right-[-8%] top-[8%] h-[34rem] w-[34rem] bg-primary/25" />
        <div className="nc-orb bottom-[-10%] left-[-6%] h-[28rem] w-[28rem] bg-accent/15 [animation-delay:-8s]" />
      </div>
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <a
            data-reveal="scale"
            href={`${IMG}/sneaker-flyer.webp`}
            target="_blank"
            rel="noopener"
            aria-label={s.flyerOpen}
            className="group relative mx-auto block w-full max-w-md"
          >
            <span aria-hidden="true" className="absolute -inset-6 rounded-[2.5rem] bg-[image:var(--nc-gradient-aurora)] opacity-30 blur-2xl" />
            <span className="relative block overflow-hidden rounded-[1.75rem] border border-line shadow-[var(--nc-shadow-float)]">
              <Image
                src={`${IMG}/sneaker-flyer.webp`}
                alt={s.flyerAlt}
                width={1024}
                height={1536}
                sizes="(min-width: 1024px) 28rem, 92vw"
                className="h-auto w-full transition duration-700 ease-[var(--nc-ease-out)] group-hover:scale-[1.03]"
              />
            </span>
          </a>

          <div>
            <ul data-reveal className="mb-6 flex flex-wrap gap-2">
              {s.badges.map((b, i) => (
                <li key={b} className={`rounded-full px-3 py-1 text-xs font-semibold ${i === 0 ? "bg-[image:var(--nc-gradient-aurora)] text-bg" : "border border-line text-text"}`}>
                  {b}
                </li>
              ))}
            </ul>
            <SectionTitle kicker={s.kicker} title={s.title} id="sneaker-titel" lead={s.lead} as={page ? "h1" : "h2"} />
            <dl data-reveal className="mt-10 grid gap-x-10 gap-y-7 sm:grid-cols-2">
              {s.features.map(([name, text]) => (
                <div key={name} className="border-t border-line pt-5">
                  <dt className="font-display text-xl italic text-text">{name}</dt>
                  <dd className="mt-2 text-base leading-relaxed text-muted">{text}</dd>
                </div>
              ))}
            </dl>
            <div data-reveal className="glass mt-12 rounded-[var(--nc-radius-l)] p-6 sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
                <p>
                  <span className="text-aurora block font-display text-6xl font-medium leading-none sm:text-7xl">{price}</span>
                  <span className="kicker mt-3 block">
                    {s.priceNote} · {s.shipping}
                  </span>
                </p>
                <p className="max-w-[16rem] font-display text-xl italic leading-snug text-muted">{s.claim}</p>
              </div>
              {shopSneaker?.sizes.length ? (
                <div className="mt-6">
                  <p className="kicker">{s.sizes}</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {shopSneaker.sizes.map((z) => (
                      <li key={z.title} className={`min-w-11 rounded-full border px-3 py-1.5 text-center text-sm ${z.available ? "border-line text-text" : "border-line/40 text-muted line-through"}`}>
                        {z.title}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={buyUrl}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[image:var(--nc-gradient-aurora)] px-7 text-base font-semibold text-bg shadow-[var(--nc-shadow-glow)] transition duration-500 ease-[var(--nc-ease-spring)] hover:scale-[1.03]"
                >
                  {s.buy} <span aria-hidden="true">↗</span>
                </a>
                <ButtonLink href={waLink(site.whatsapp, s.whatsappText)} variant="ghost" external>
                  {s.whatsapp}
                </ButtonLink>
                {page ? null : (
                  <ButtonLink href={lp(locale, "/sneaker")} variant="ghost">
                    {ui[locale].more}
                  </ButtonLink>
                )}
              </div>
              <ul className="mt-6 grid gap-x-6 gap-y-2 border-t border-line pt-5 text-sm text-muted sm:grid-cols-2">
                {s.trust.map((x) => (
                  <li key={x} className="flex items-center gap-2">
                    <span aria-hidden="true" className="text-gold">✓</span>
                    {x}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                <a href={lp(locale, "/kauf")} className="inline-block py-2 text-gold underline underline-offset-4 hover:text-text">
                  {ui[locale].saleTerms}
                </a>
              </p>
            </div>
          </div>
        </div>

        <ul className="mt-20 grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-[1fr_0.62fr_1fr]">
          {/* Reihenfolge: Detailfilm · Breuninger-Clip (Hochformat, Mitte) · Tragefilm */}
          {[0, 2, 1].map((i, pos) => {
            const label = s.videos[i]
            const tall = i === 2 // Hochformat-Clip
            return (
              <li key={label} data-reveal style={{ ["--i" as string]: pos }} className={tall ? "mx-auto w-full max-w-xs sm:order-last sm:col-span-2 lg:order-none lg:col-span-1 lg:max-w-none" : ""}>
                <figure>
                  <video
                    controls
                    playsInline
                    preload="none"
                    poster={`${IMG}/sneaker-poster-${i + 1}.webp`}
                    aria-label={label}
                    className={`${tall ? "aspect-[9/16]" : "aspect-[10/7]"} w-full rounded-[1.5rem] border border-line bg-surface object-cover shadow-[var(--nc-shadow-float)]`}
                  >
                    <source src={`/media/sneaker/sneaker-${i + 1}.mp4`} type="video/mp4" />
                  </video>
                  <figcaption className="kicker mt-4">{label}</figcaption>
                </figure>
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}
