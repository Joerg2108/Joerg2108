// Startseite: Fantasie-Kurzfilme (YouTube Shorts, Hochformat), Zwei-Klick-Lösung wie bei den Filmen.
// Vorschaubilder liegen lokal unter /images/filme/shorts – vor dem Klick kein Kontakt zu Google.
import { YouTubeConsent } from "@/components/youtube-consent"
import { Container, SectionTitle } from "@/components/page-hero"
import { lp, ui, type Locale } from "@/lib/i18n"

// Reihenfolge = Reihenfolge auf der Seite; Titel wie auf YouTube (ohne Emojis)
const shorts = [
  { id: "AEyCgOU5NZ4", title: "Dalí vs. Michael Fischer-Art: Der Kampf der Träume" },
  { id: "WJpVWH3oRnw", title: "Picasso vs. Michael Fischer-Art" },
  { id: "qcdXpbtUjkg", title: "The Last Auction" },
  { id: "5Rpqwvmrt1E", title: "Die letzte Kugel" },
  { id: "AD5SzC6k8vA", title: "Robin Zöffzig vs. Michael Fischer-Art" },
  { id: "iYUBKLTVODo", title: "Happy New Year 2027" },
]

export function ShortsSection({ locale }: { locale: Locale }) {
  const t = ui[locale]
  return (
    <section id="kurzfilme" aria-labelledby="kurzfilme-titel" className="relative isolate overflow-hidden py-28 sm:py-40">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="nc-orb left-[10%] top-[12%] h-[30rem] w-[30rem] bg-accent/20" />
        <div className="nc-orb bottom-[5%] right-[-5%] h-[26rem] w-[26rem] bg-primary/20 [animation-delay:-6s]" />
      </div>
      <Container>
        <SectionTitle kicker={t.shortsKicker} title={t.shortsTitle} id="kurzfilme-titel" lead={t.shortsLead} />
        <p data-reveal className="-mt-6 max-w-2xl rounded-2xl border border-line px-4 py-2 text-xs leading-relaxed text-muted sm:inline-block">
          {t.shortsAi}
        </p>
      </Container>
      {/* Handy: waagerecht wischen; ab Tablet Raster */}
      <ul className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 [scrollbar-width:none] md:mx-auto md:grid md:max-w-[90rem] md:grid-cols-3 md:overflow-visible md:px-10 xl:grid-cols-6">
        {shorts.map((s, i) => (
          <li key={s.id} data-reveal style={{ ["--i" as string]: i % 6 }} className="w-[68vw] max-w-[18rem] shrink-0 snap-center md:w-auto md:max-w-none">
            <YouTubeConsent
              tall
              film={{ ...s, poster: `/images/filme/shorts/${s.id}.webp`, channel: "Jörg Noack" }}
              privacyHref={`${lp(locale, "/datenschutz")}#youtube`}
              labels={{ play: t.filmPlay, consent: t.filmConsent, privacy: t.filmPrivacy, onYoutube: t.filmOnYoutube }}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
