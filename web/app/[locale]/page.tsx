import Image from "next/image"
import Link from "next/link"
import { getContent } from "@/lib/content"
import { getWorks } from "@/lib/works"
import { localeNames, lp, ui, type Locale } from "@/lib/i18n"
import { getLocale, type LocaleParams } from "@/lib/locale-params"
import { homeJsonLd, jsonLdProps, pageMeta } from "@/lib/seo"
import { ButtonLink, Container, SectionTitle } from "@/components/page-hero"
import { ContactSection } from "@/components/contact-section"
import { preload } from "react-dom"
import { isPast } from "@/lib/events"
import { inquiryHref } from "@/lib/inquiry"
import { serviceSlugs, services as serviceData } from "@/lib/services"
import { formatPrice, nextProduct, shopifyProducts } from "@/lib/shopify"
import { CinemaVideo } from "@/components/cinema-video"
import { HeroScene } from "@/components/hero-scene"
import { HorizontalWorks } from "@/components/horizontal-works"
import { Faq } from "@/components/faq"
import { AmbientClip } from "@/components/ambient-clip"
import { YouTubeConsent } from "@/components/youtube-consent"
import { SneakerSection } from "@/components/sneaker-section"
import { Counter, Magnetic, SplitWords, Tilt } from "@/components/motion"

export async function generateMetadata({ params }: LocaleParams) {
  return pageMeta(await getLocale(params), "/")
}

const statUnits: Record<Locale, { pre: string[]; unit: string[] }> = {
  de: { pre: ["über", "fast", "über"], unit: ["qm", "Liter", ""] },
  en: { pre: ["over", "almost", "over"], unit: ["m²", "litres", ""] },
  zh: { pre: ["逾", "近", "逾"], unit: ["平方米", "升", "座"] },
}

function Quote({ text, author, open }: { text: string; author: string; open: string }) {
  return (
    <section className="relative isolate overflow-hidden py-32 sm:py-48">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="nc-orb left-[30%] top-[10%] h-[34rem] w-[34rem] bg-secondary/20" />
      </div>
      <Container>
        <figure className="mx-auto max-w-5xl text-center">
          <span aria-hidden="true" className="text-metal block font-display text-8xl leading-none">
            {open}
          </span>
          <blockquote>
            <SplitWords as="p" text={text} className="font-display text-[clamp(2rem,4.6vw,4.2rem)] italic leading-[1.12]" />
          </blockquote>
          <figcaption data-reveal className="kicker mt-10">
            — {author}
          </figcaption>
        </figure>
      </Container>
    </section>
  )
}

export default async function Home({ params }: LocaleParams) {
  const locale = await getLocale(params)
  const { about, news, person, quotes, services, shop, site, contact, faq } = getContent(locale)
  const works = getWorks(locale)
  const t = ui[locale]
  const open = locale === "de" ? "„" : "“"
  // Größtes Bild beim Laden (LCP): Standbild des Hero-Films mit hoher Priorität vorladen
  preload("/media/hero-poster.webp", { as: "image", fetchPriority: "high" })
  // Hero-Teaser: nächster noch nicht vergangener Termin, sonst das Evergreen-Angebot „Atelierrundgang“
  const latest = news.find((n) => n.until && !isPast(n))
  const units = statUnits[locale]
  const stats = [30000, 600, 100]
  // Titel, Kanal und Vorschaubild von YouTube (Vorschaubilder lokal gespeichert: kein Google-Kontakt vor dem Klick)
  const films: { id: string; poster: string; title?: string; channel?: string }[] = [
    { id: "xxYlNeUwyns", poster: "/images/filme/xxYlNeUwyns.webp", title: "Michael Fischer-Art", channel: "Sportstadt Leipzig" },
    { id: "LNdfSqG9ciE", poster: "/images/filme/LNdfSqG9ciE.webp", title: "Michael Fischer-Art | Sunshine Art Factory", channel: "tmcMedien" },
    { id: "gRqQbvGbAlI", poster: "/images/filme/gRqQbvGbAlI.webp", title: "20 Jahre LaVita – 20 Etiketten: Michael Fischer-Art", channel: "LaVita" },
  ]
  const dots = ["#ff5b3a", "#8b7bff", "#3ee6c8", "#f2c66d"]

  return (
    <>
      <script {...jsonLdProps(homeJsonLd(locale, getContent(locale)))} />
      {/* ───── Hero: Film + 3D + Typografie ───── */}
      <section className="relative isolate flex min-h-svh items-end overflow-hidden pb-16 pt-32 sm:items-center sm:pb-0">
        <CinemaVideo film={{ base: "/media/hero" }} className="-z-20 opacity-40" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_45%,rgb(139_123_255/0.18),transparent_60%)]" />
        <HeroScene className="-z-10" />
        {/* ruhige, abgedunkelte Fläche hinter dem Text – Tagline und Unterzeile bleiben auf jedem Bildausschnitt lesbar */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-bg/90 via-bg/55 to-transparent md:via-bg/35" />
        <Container className="relative">
          <p className="nc-intro kicker mb-8 flex items-center gap-3 text-text/85 [text-shadow:0_1px_12px_rgb(0_0_0/0.7)]">
            <span className="h-px w-10 bg-[image:var(--nc-gradient-metal)]" />
            {site.tagline} · Leipzig · Borna
          </p>
          <h1 id="hero-title" className="font-display font-medium leading-[0.86] tracking-[-0.03em]">
            <SplitWords text="Michael" className="nc-intro block text-[clamp(3.6rem,12vw,11rem)]" />{" "}
            <SplitWords text="Fischer-Art" delay={160} className="nc-intro text-aurora block text-[clamp(3.6rem,12vw,11rem)] italic" />
            <span className="sr-only"> – </span>
            <span
              style={{ ["--i" as string]: 4 }}
              className="nc-intro mt-8 block max-w-md font-sans text-lg font-normal not-italic leading-normal tracking-normal text-muted sm:text-xl"
            >
              {t.heroRole}
            </span>
          </h1>
          <div style={{ ["--i" as string]: 5 }} className="nc-intro mt-10 flex flex-wrap gap-3">
            <Magnetic>
              <ButtonLink href="#werk">{t.discover}</ButtonLink>
            </Magnetic>
            <Magnetic>
              <ButtonLink href="#kontakt" variant="ghost">
                {t.request}
              </ButtonLink>
            </Magnetic>
          </div>
        </Container>

        <Link
          href={latest ? lp(locale, "/aktuelles") : inquiryHref(locale, "atelier")}
          className="glass group absolute bottom-8 right-5 hidden max-w-xs animate-[nc-float_7s_ease-in-out_infinite] rounded-[var(--nc-radius-m)] p-5 sm:right-8 md:block"
        >
          <span className="kicker flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            {latest ? (latest.badge ?? t.upcoming) : t.byAppointment}
          </span>
          <span className="mt-3 block font-display text-lg italic leading-snug">{latest ? latest.title : t.evergreen}</span>
          <span className="mt-2 block text-xs text-muted transition-colors group-hover:text-text">{latest ? t.more : t.request}</span>
        </Link>

        <a href="#ueber" aria-label={t.scrollCue} className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 sm:flex">
          <span className="kicker text-xs">{t.scrollCue}</span>
          <span className="relative h-12 w-px overflow-hidden bg-line">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[nc-scrollcue_2.2s_var(--nc-ease-in-out)_infinite] bg-text" />
          </span>
        </a>
      </section>

      {/* ───── Kunst trifft Sneaker ───── */}
      <SneakerSection locale={locale} />

      {/* ───── Laufband der Disziplinen ───── */}
      <div aria-hidden="true" className="relative overflow-hidden border-y border-line py-6">
        <div className="flex w-max animate-[nc-marquee_40s_linear_infinite] whitespace-nowrap font-display text-4xl italic text-muted sm:text-6xl">
          {[0, 1].map((k) => (
            <span key={k} className="flex">
              {about.fields.concat(about.fields).map((f, i) => (
                <span key={i} className="flex items-center gap-12 pr-12">
                  {f.title}
                  <span className="text-metal text-3xl not-italic">✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ───── Über ───── */}
      <section id="ueber" aria-labelledby="ueber-titel" className="relative py-28 sm:py-40">
        <Container className="grid gap-16 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionTitle kicker={t.artistKicker} title={about.title} id="ueber-titel" />
            <p data-reveal className="font-display text-2xl leading-[1.35] text-text/90 sm:text-3xl">
              {about.text}
            </p>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2">
            {about.fields.map((f, i) => (
              <li key={f.title} data-reveal style={{ ["--i" as string]: i % 2 }} className={i % 2 ? "sm:translate-y-16" : ""}>
                <Tilt max={6} className="h-full rounded-[var(--nc-radius-l)]">
                  <article className="glass h-full rounded-[var(--nc-radius-l)] p-7">
                    <p className="font-mono text-xs tracking-widest text-dim">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="mt-10 font-display text-3xl italic">{f.title}</h3>
                    <p className="mt-4 text-base leading-relaxed text-muted">{f.text}</p>
                  </article>
                </Tilt>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Quote {...quotes.bach} open={open} />

      {/* ───── Werk: horizontale Kamerafahrt ───── */}
      <section id="werk" aria-labelledby="werk-titel" className="relative py-24 lg:py-0">
        <Container className="lg:pt-32">
          <SectionTitle kicker={t.work} title={t.workTitle} id="werk-titel" lead={t.worksLead} />
        </Container>
        <HorizontalWorks
          cards={works.map((w) => ({
            href: lp(locale, w.slug === "kunst-am-bau" ? "/kunst-am-bau" : `/werk/${w.slug}`),
            title: w.title,
            count: `${w.images.length} ${t.images}`,
            image: w.cover?.src,
          }))}
        />
      </section>

      {/* ───── Zahlen über Fassaden-Film ───── */}
      <section aria-labelledby="stats-titel" className="relative isolate overflow-hidden py-32 sm:py-44">
        <CinemaVideo film={{ base: "/media/fassaden" }} className="-z-10 opacity-50" />
        <Container>
          <SectionTitle kicker={t.statsKicker} title={t.statsTitle} id="stats-titel" align="center" />
          <dl className="grid gap-5 md:grid-cols-3">
            {stats.map((n, i) => (
              <div key={i} data-reveal="scale" style={{ ["--i" as string]: i }} className="glass flex flex-col-reverse rounded-[var(--nc-radius-l)] p-8 text-center">
                <dt className="kicker mt-5">{t.stats[i][1]}</dt>
                <dd>
                  <span className="block text-sm text-muted">{units.pre[i]}</span>
                  <span className="text-metal font-display text-6xl font-medium sm:text-7xl">
                    <Counter to={n} locale={localeNames[locale].dateLocale} />
                  </span>
                  {units.unit[i] ? <span className="ml-2 font-display text-2xl italic text-muted">{units.unit[i]}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
          <div data-reveal className="mt-12 text-center">
            <ButtonLink href={lp(locale, "/kunst-am-bau")} variant="ghost">
              {t.kunstAmBau}
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* ───── Leistungen + Atelier-Film ───── */}
      <section id="leistungen" aria-labelledby="leistungen-titel" className="relative py-28 sm:py-40">
        <Container>
          <SectionTitle kicker={t.services} title={t.servicesTitle} id="leistungen-titel" lead={services.intro} />
          <div className="grid gap-5 lg:grid-cols-[1fr_1fr_0.85fr]">
            <ul className="grid gap-5 sm:grid-cols-2 lg:col-span-2">
              {services.items.map((s, i) => (
                <li key={s.title} data-reveal style={{ ["--i" as string]: i }}>
                  <Tilt max={5} className="h-full rounded-[var(--nc-radius-l)]">
                    <article className="glass flex h-full flex-col rounded-[var(--nc-radius-l)] p-7">
                      <span className="flex items-center justify-between">
                        <span className="font-mono text-xs tracking-widest text-dim">{String(i + 1).padStart(2, "0")}</span>
                        <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: dots[i], boxShadow: `0 0 18px ${dots[i]}` }} />
                      </span>
                      <h3 className="mt-8 font-display text-3xl italic">{s.title}</h3>
                      <p className="mt-4 flex-1 text-base leading-relaxed text-muted">{s.text}</p>
                      <Link href={lp(locale, `/${serviceSlugs.find((k) => serviceData[k].card === i) ?? ""}`)} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-gold transition-all duration-300 hover:gap-3">
                        {t.more}
                      </Link>
                    </article>
                  </Tilt>
                </li>
              ))}
            </ul>
            <figure data-reveal="scale" className="relative min-h-[28rem] overflow-hidden rounded-[var(--nc-radius-l)] border border-line shadow-[var(--nc-shadow-float)]">
              <AmbientClip className="absolute inset-0 h-full w-full object-cover" src="/media/atelier-loop.mp4" poster="/media/atelier-loop-poster.webp" />
              <span className="absolute inset-0 bg-gradient-to-t from-bg via-bg/20 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 p-7">
                <span className="kicker">{t.studioKicker}</span>
                <span className="mt-3 block font-display text-3xl italic leading-tight">{t.studioTitle}</span>
              </figcaption>
            </figure>
          </div>
        </Container>
      </section>

      {/* ───── Person ───── */}
      <section id="person" aria-labelledby="person-titel" className="relative overflow-hidden py-28 sm:py-40">
        <Container className="grid items-center gap-16 lg:grid-cols-2">
          <div data-reveal="scale" className="relative mx-auto aspect-[4/5] w-full max-w-md">
            <div aria-hidden="true" className="absolute -inset-6 rounded-[2.5rem] bg-[image:var(--nc-gradient-metal)] opacity-40 blur-2xl" />
            <div aria-hidden="true" className="absolute -inset-px rounded-[2rem] bg-[image:var(--nc-gradient-metal)]" />
            <div className="relative h-full overflow-hidden rounded-[2rem] bg-surface">
              <Image src={person.image} alt="Michael Fischer-Art" fill sizes="(min-width: 1024px) 28rem, 90vw" className="object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-bg/70 to-transparent" />
            </div>
          </div>
          <div>
            <SectionTitle kicker={t.person} title={person.claim} id="person-titel" />
            <p data-reveal className="text-lg leading-relaxed text-muted">
              {person.text}
            </p>
            <div data-reveal className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href={lp(locale, "/person")}>{t.morePerson}</ButtonLink>
              <ButtonLink href={lp(locale, "/vita")} variant="ghost">
                {t.vita}
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* ───── Filme (YouTube, Zwei-Klick-Lösung) ───── */}
      <section id="filme" aria-labelledby="filme-titel" className="relative py-28 sm:py-40">
        <Container>
          <SectionTitle kicker={t.filmsKicker} title={t.filmsTitle} id="filme-titel" lead={t.filmsLead} />
          <div className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {films.map((f, i) => (
              <div key={f.id} data-reveal style={{ ["--i" as string]: i }}>
                <YouTubeConsent
                  film={{ ...f, title: f.title ?? `${t.film} ${i + 1}` }}
                  privacyHref={`${lp(locale, "/datenschutz")}#youtube`}
                  labels={{ play: t.filmPlay, consent: t.filmConsent, privacy: t.filmPrivacy, onYoutube: t.filmOnYoutube }}
                />
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Quote {...quotes.twain} open={open} />

      {/* ───── Shop / Preise ───── */}
      <section id="shop" aria-labelledby="shop-titel" className="relative py-28 sm:py-40">
        <Container>
          <SectionTitle kicker={t.shop} title={t.shopTitle} id="shop-titel" lead={shop.intro} />
          <div data-reveal className="-mt-4 mb-14">
            {site.shopLive ? (
              <ButtonLink href={site.shopUrl} external>
                {t.toShop}
              </ButtonLink>
            ) : (
              <ButtonLink href={inquiryHref(locale, "kauf")}>{t.request}</ButtonLink>
            )}
          </div>
          {shop.next ? (
            <article data-reveal className="glass mb-10 grid items-center gap-8 overflow-hidden rounded-[var(--nc-radius-l)] p-6 sm:p-10 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
              <a href={shop.next.image.src} target="_blank" rel="noopener" className="relative mx-auto block w-full max-w-sm">
                <span aria-hidden="true" className="absolute -inset-5 rounded-[2rem] bg-[image:var(--nc-gradient-aurora)] opacity-25 blur-2xl" />
                <Image
                  src={shop.next.image.src}
                  alt={shop.next.image.alt}
                  width={shop.next.image.width}
                  height={shop.next.image.height}
                  sizes="(min-width: 768px) 24rem, 88vw"
                  className="relative h-auto w-full rounded-[var(--nc-radius-m)] border border-line shadow-[var(--nc-shadow-float)]"
                />
              </a>
              <div>
                <span className="inline-block rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold text-text">{shop.next.badge}</span>
                <h3 className="mt-4 font-display text-4xl italic leading-tight sm:text-5xl">{shop.next.title}</h3>
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{shop.next.text}</p>
                <p className="text-metal mt-6 font-display text-2xl">
                  {nextProduct?.available ? formatPrice(nextProduct, localeNames[locale].dateLocale) : shop.next.price}
                </p>
                <p className="mt-1 text-xs text-muted">{nextProduct?.available ? t.priceNote : shop.next.priceNote}</p>
                <div className="mt-8">
                  {nextProduct ? (
                    <ButtonLink href={nextProduct.url} external>
                      {t.buyInShop}
                    </ButtonLink>
                  ) : site.shopLive ? (
                    <ButtonLink href={site.shopUrl} external>
                      {t.toShop}
                    </ButtonLink>
                  ) : (
                    <ButtonLink href={inquiryHref(locale, "kauf", shop.next.title)}>{t.request}</ButtonLink>
                  )}
                </div>
              </div>
            </article>
          ) : null}
          {shopifyProducts.filter((p) => p.handle !== nextProduct?.handle).length ? (
            <ul className="mb-14 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {shopifyProducts
                .filter((p) => p.handle !== nextProduct?.handle)
                .map((p, i) => (
                  <li key={p.handle} data-reveal style={{ ["--i" as string]: i % 4 }}>
                    <article className="glass flex h-full flex-col overflow-hidden rounded-[var(--nc-radius-l)]">
                      {p.image ? (
                        <div className="relative aspect-square bg-surface">
                          <Image src={p.image.src} alt={p.image.alt} fill sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 90vw" className="object-contain p-4" />
                        </div>
                      ) : null}
                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="font-display text-2xl italic leading-tight">{p.title}</h3>
                        {p.description ? <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{p.description}</p> : <span className="flex-1" />}
                        <p className="text-metal mt-5 font-display text-2xl">
                          {p.priceFrom ? `${t.priceFrom} ` : ""}
                          {formatPrice(p, localeNames[locale].dateLocale)}
                        </p>
                        <p className="mt-1 text-xs text-muted">{t.priceNote}</p>
                        {p.available ? (
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener"
                            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-text px-5 text-sm font-semibold text-bg transition-colors hover:bg-white"
                          >
                            {t.buyInShop} ↗
                          </a>
                        ) : (
                          <span className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-line px-5 text-sm text-muted">{t.soldOut}</span>
                        )}
                      </div>
                    </article>
                  </li>
                ))}
            </ul>
          ) : null}
          <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {shop.items.map((item, i) => (
              <li key={item.image} data-reveal style={{ ["--i" as string]: i }}>
                <Tilt max={6} className="h-full rounded-[var(--nc-radius-l)]">
                  <article className="glass flex h-full flex-col overflow-hidden rounded-[var(--nc-radius-l)]">
                    <div className="relative aspect-[4/3] bg-surface">
                      <Image src={item.image} alt={item.title} fill sizes="(min-width: 1280px) 22vw, (min-width: 768px) 45vw, 90vw" className="object-contain p-5" />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-display text-2xl italic leading-tight">{item.title}</h3>
                      <p className="mt-3 line-clamp-4 flex-1 text-sm leading-relaxed text-muted">{item.text}</p>
                      <p className="kicker mt-5">{item.price}</p>
                    </div>
                  </article>
                </Tilt>
              </li>
            ))}
          </ul>
          <div data-reveal className="mt-10 flex flex-col gap-5 rounded-[var(--nc-radius-l)] border border-line p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <p className="max-w-2xl text-base leading-relaxed text-muted">{shop.order}</p>
            {site.shopLive ? (
              <ButtonLink href={site.shopUrl} external>
                {t.toShop}
              </ButtonLink>
            ) : (
              <ButtonLink href={inquiryHref(locale, "kauf")}>{t.request}</ButtonLink>
            )}
          </div>
        </Container>
      </section>

      {/* ───── FAQ ───── */}
      <section aria-labelledby="faq-titel" className="relative py-28 sm:py-40">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionTitle kicker={t.faqKicker} title={t.faqTitle} id="faq-titel" />
          <Faq items={faq} />
        </Container>
      </section>

      <ContactSection locale={locale} />
    </>
  )
}
