import { CrumbsLd } from "@/components/crumbs-ld"
import type { Metadata } from "next"
import { operator } from "@/lib/legal"
import { Container, PageHero } from "@/components/page-hero"
import { LegalDraftNote } from "@/components/legal-draft-note"
import { ui } from "@/lib/i18n"
import { alternates, getLocale, type LocaleParams } from "@/lib/locale-params"

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await getLocale(params)
  return { title: ui[locale].imprint, robots: { index: false }, alternates: alternates(locale, "/impressum") }
}

export default async function ImpressumPage({ params }: LocaleParams) {
  const locale = await getLocale(params)
  return (
    <>
      <CrumbsLd locale={locale} path="/impressum" />
      <PageHero kicker={locale === "de" ? undefined : ui[locale].imprint} title="Impressum" />
      <Container className="max-w-3xl space-y-8 pb-32 leading-relaxed text-muted [&_h2]:text-text [&_h2]:font-display [&_h2]:italic [&_a]:text-gold">
        <LegalDraftNote t={ui[locale]} />
        <div lang="de" className="space-y-8">
        <section>
          <h2 className="font-display text-2xl font-extrabold">Angaben gemäß § 5 DDG</h2>
          <p className="mt-2">
            {operator.name}
            <br />
            {operator.business}
            <br />
            {operator.street}
            <br />
            {operator.city}
            <br />
            {operator.country}
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-extrabold">Kontakt</h2>
          <p className="mt-2">
            Telefon: {operator.phone}
            <br />
            E-Mail: <a className="underline" href={`mailto:${operator.email}`}>{operator.email}</a>
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-extrabold">Umsatzsteuer-ID</h2>
          <p className="mt-2">Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz: {operator.vatId}</p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-extrabold">Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
          <p className="mt-2">{operator.responsibleForContent}</p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-extrabold">Verbraucherstreitbeilegung</h2>
          <p className="mt-2">
            Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
          </p>
        </section>
        <section id="urheberrecht" className="scroll-mt-28">
          <h2 className="font-display text-2xl font-extrabold">Urheberrecht</h2>
          <p className="mt-2">
            Alle auf dieser Website gezeigten Werke, Fotografien und Texte sind urheberrechtlich geschützt. Jede Verwertung außerhalb der
            Grenzen des Urheberrechts bedarf der vorherigen schriftlichen Zustimmung von Michael Fischer-Art.
          </p>
        </section>
        <section id="ki" className="scroll-mt-28">
          <h2 className="font-display text-2xl font-extrabold">Nutzungsvorbehalt für KI-Training (Text und Data Mining)</h2>
          <p className="mt-2">
            Die Vervielfältigung der Inhalte dieser Website (Werke, Fotos, Texte) zum Zweck des Text und Data Mining, insbesondere zum
            Trainieren von Systemen der künstlichen Intelligenz, ist nicht gestattet. Dies ist ein Nutzungsvorbehalt nach § 44b Abs. 3
            UrhG bzw. Art. 4 Abs. 3 der Richtlinie (EU) 2019/790. Er ist zusätzlich maschinenlesbar erklärt: in der Datei robots.txt,
            über das TDM-Reservation-Protokoll (Datei /.well-known/tdmrep.json, HTTP-Header und Meta-Angabe „tdm-reservation“).
            Anbieter von KI-Modellen sind nach Art. 53 Abs. 1 lit. c der Verordnung (EU) 2024/1689 (KI-Verordnung) verpflichtet,
            solche Vorbehalte zu beachten. Lizenzen für eine Nutzung können beim Atelier angefragt werden.
          </p>
          <h2 className="mt-8 font-display text-2xl font-extrabold">Einsatz von künstlicher Intelligenz auf dieser Website</h2>
          <p className="mt-2">
            Transparenzhinweis im Sinne der KI-Verordnung (EU) 2024/1689:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              Alle gezeigten Kunstwerke – Gemälde, Skulpturen, Porträts, Fassaden – sind von Michael Fischer-Art von Hand geschaffen.
              Es werden keine mit KI erzeugten Kunstwerke gezeigt.
            </li>
            <li>
              Ausnahme: Die „Fantasie-Kurzfilme“ auf der Startseite (YouTube Shorts) sind mit KI erzeugte Fantasie-Szenen und dort
              als solche gekennzeichnet. Die gezeigten Begegnungen, etwa mit Salvador Dalí oder Pablo Picasso, haben so nicht
              stattgefunden.
            </li>
            <li>
              Die Website wurde mit Unterstützung von KI-Werkzeugen programmiert. Texte wurden teilweise mit KI-Unterstützung
              formuliert und redaktionell vom Atelier geprüft; die Verantwortung für alle Inhalte liegt beim Atelier.
            </li>
            <li>Die englische und die chinesische Fassung wurden mit KI-Unterstützung übersetzt. Maßgeblich ist die deutsche Fassung.</li>
            <li>
              Auf der Website selbst arbeitet kein KI-System: kein Chatbot, keine automatisierte Entscheidung, keine Auswertung von
              Besuchern oder Anfragen durch KI.
            </li>
          </ul>
        </section>
        <section>
          <h2 className="font-display text-2xl font-extrabold">Haftung für Links</h2>
          <p className="mt-2">
            Diese Website enthält Links zu externen Websites Dritter (z. B. Instagram, Facebook), auf deren Inhalte wir keinen Einfluss
            haben. Für diese fremden Inhalte ist stets der jeweilige Anbieter verantwortlich. Bei Bekanntwerden von Rechtsverletzungen
            werden wir derartige Links umgehend entfernen.
          </p>
        </section>
        </div>
      </Container>
    </>
  )
}
