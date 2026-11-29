import { getContent } from "@/lib/content"
import { lp, ui, type Locale } from "@/lib/i18n"
import { Container } from "@/components/page-hero"
import { Magnetic, SplitWords } from "@/components/motion"
import { MapConsent } from "@/components/map-consent"
import { waLink } from "@/lib/whatsapp"
import { InquiryForm } from "@/components/inquiry-form"

export function ContactSection({ locale }: { locale: Locale }) {
  const { contact, site } = getContent(locale)
  const t = ui[locale]

  return (
    <section id="kontakt" aria-labelledby="kontakt-titel" className="relative isolate overflow-hidden py-28 sm:py-40">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="nc-orb left-[5%] top-[10%] h-[30rem] w-[30rem] bg-primary/25" />
        <div className="nc-orb bottom-[0%] right-[5%] h-[34rem] w-[34rem] bg-secondary/25 [animation-delay:-9s]" />
      </div>
      <Container className="grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <p data-reveal className="kicker mb-6 flex items-center gap-3">
            <span className="h-px w-8 bg-[image:var(--nc-gradient-metal)]" />
            {t.contact} · {contact.atelier}
          </p>
          <SplitWords as="h2" id="kontakt-titel" text={t.contactTitle} className="font-display text-[clamp(2.6rem,6vw,5.4rem)] font-medium leading-[0.95]" />
          <p data-reveal className="mt-8 max-w-md text-lg text-muted">{contact.intro}</p>
          <dl data-reveal className="mt-12 grid gap-6 sm:grid-cols-2">
            <div>
              <dt className="kicker">{contact.place}</dt>
              <dd className="mt-2 leading-relaxed">
                {contact.street}
                <br />
                {contact.city}
                <span className="mt-2 block text-sm text-muted">{t.byAppointment}</span>
              </dd>
            </div>
            <div>
              <dt className="kicker">{t.email}</dt>
              <dd className="mt-2">
                <a href={`mailto:${contact.email}`} className="inline-flex min-h-11 items-center bg-[image:linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 hover:bg-[length:100%_1px]">
                  {contact.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="kicker">{t.phone}</dt>
              <dd className="mt-2">
                <a href={contact.phoneHref} className="inline-flex min-h-11 items-center hover:text-gold">
                  {contact.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="kicker">{t.vatId}</dt>
              <dd className="mt-2 text-muted">{contact.vatId}</dd>
            </div>
          </dl>
          <div data-reveal className="mt-10 flex flex-wrap gap-3">
            {[
              ["Instagram", site.instagram],
              ["Facebook", site.facebook],
              ["TikTok", site.tiktok],
              ["WhatsApp", waLink(site.whatsapp, t.whatsappText)],
            ].map(([l, h]) => (
              <Magnetic key={l}>
                <a href={h} target="_blank" rel="noopener noreferrer" className="glass-soft inline-block rounded-full px-5 py-2.5 text-sm transition-colors hover:border-white/30">
                  {l} ↗
                </a>
              </Magnetic>
            ))}
          </div>
        </div>

        <InquiryForm locale={locale} />

        <div data-reveal className="lg:col-span-2">
          <MapConsent
            embedUrl={site.mapsEmbed}
            openUrl={site.maps}
            title={`${contact.atelier} · ${contact.street}, ${contact.city}`}
            address={[contact.atelier, contact.place, contact.street, contact.city]}
            privacyHref={`${lp(locale, "/datenschutz")}#google-maps`}
            labels={{ load: t.mapLoad, consent: t.mapConsent, open: t.mapOpen, privacy: t.filmPrivacy, kicker: t.mapKicker }}
          />
        </div>
      </Container>
    </section>
  )
}
