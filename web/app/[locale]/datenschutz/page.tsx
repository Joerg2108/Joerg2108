import { CrumbsLd } from "@/components/crumbs-ld"
import type { Metadata } from "next"
import { operator } from "@/lib/legal"
import { getContent } from "@/lib/content"
import { Container, PageHero } from "@/components/page-hero"
import { LegalDraftNote } from "@/components/legal-draft-note"
import { ui } from "@/lib/i18n"
import { alternates, getLocale, type LocaleParams } from "@/lib/locale-params"

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await getLocale(params)
  return { title: ui[locale].privacy, robots: { index: false }, alternates: alternates(locale, "/datenschutz") }
}

function S({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-2xl font-extrabold">{title}</h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  )
}

export default async function DatenschutzPage({ params }: LocaleParams) {
  const locale = await getLocale(params)
  const shopLive = getContent("de").site.shopLive
  return (
    <>
      <CrumbsLd locale={locale} path="/datenschutz" />
      <PageHero kicker={locale === "de" ? undefined : ui[locale].privacy} title="Datenschutzerklärung" />
      <Container className="max-w-3xl space-y-8 pb-32 leading-relaxed text-muted [&_h2]:text-text [&_h2]:font-display [&_h2]:italic [&_a]:text-gold">
        <LegalDraftNote t={ui[locale]} />
        <div lang="de" className="space-y-8">
        <p className="kicker">Stand: November 2026</p>
        <S title="1. Verantwortlicher">
          <p>
            {operator.name}, {operator.street}, {operator.city}, E-Mail:{" "}
            <a className="underline" href={`mailto:${operator.email}`}>{operator.email}</a>, Telefon: {operator.phone}
          </p>
        </S>
        <S title="2. Grundsätze">
          <p>
            Diese Website setzt selbst keine Cookies, verwendet keine Analyse- oder Trackingdienste und bindet Inhalte von
            Drittanbietern nur nach Ihrer ausdrücklichen Einwilligung ein (YouTube-Videos und Google Maps, siehe Abschnitte 6 bis 8). Schriftarten werden vom eigenen Server geladen, es findet keine Verbindung zu Google Fonts statt.
          </p>
        </S>
        <S title="3. Server-Logfiles">
          <p>
            Beim Aufruf der Website verarbeitet der Hosting-Anbieter technisch notwendige Daten (IP-Adresse, Datum und Uhrzeit, aufgerufene
            Seite, Referrer, Browser und Betriebssystem). Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes Interesse liegt
            im sicheren und stabilen Betrieb der Website. Die Daten werden nach spätestens 14 Tagen gelöscht, sofern keine längere
            Aufbewahrung zu Beweiszwecken erforderlich ist.
          </p>
          <p>
            Sicherheitsmeldungen: Blockiert oder beanstandet Ihr Browser ein Skript oder einen Inhalt aufgrund unserer
            Sicherheitsrichtlinie (Content Security Policy), sendet er automatisch eine technische Meldung an unseren Server. Gespeichert
            werden nur Zeitpunkt, betroffene Seite, beanstandete Adresse und Art des Verstoßes, keine IP-Adresse. Die Meldungen dienen
            der Fehlersuche (Art. 6 Abs. 1 lit. f DSGVO) und werden nach spätestens 3 Monaten gelöscht.
          </p>
          <p>
            Hosting-Anbieter ist die STRATO GmbH, Otto-Ostrowski-Straße 7, 10249 Berlin. Die Verarbeitung erfolgt auf Grundlage eines
            Vertrags zur Auftragsverarbeitung nach Art. 28 DSGVO; die Server stehen in Deutschland.
          </p>
        </S>
        <section id="kontaktformular" className="scroll-mt-28">
        <S title="4. Anfrageformular, E-Mail und Telefon">
          <p>
            Über das Anfrageformular können Sie uns Ihren Namen, Ihre E-Mail-Adresse, Ihr Anliegen und Ihre Nachricht sowie freiwillig
            Telefonnummer, Wunschtermin, Personenzahl, Budget und das angefragte Werk übermitteln. Das Formular wird verschlüsselt (HTTPS) an unseren
            Webserver bei STRATO gesendet und von dort als E-Mail an uns weitergeleitet. Die Angaben werden auf dem Webserver nicht
            gespeichert; zum Schutz vor Missbrauch wird lediglich für eine Stunde ein anonymer Zähler geführt, der aus einem
            verschlüsselten Wert (Hash) Ihrer IP-Adresse gebildet wird.
          </p>
          <p>
            Wir verarbeiten Ihre Angaben, um Ihre Anfrage zu beantworten und ggf. ein Angebot zu erstellen. Rechtsgrundlage ist Art. 6
            Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen) bzw. Art. 6 Abs. 1 lit. f DSGVO (unser berechtigtes Interesse an der
            Beantwortung von Anfragen). Gleiches gilt, wenn Sie uns per E-Mail, WhatsApp oder Telefon kontaktieren. Eine gesonderte
            Einwilligung ist dafür nicht erforderlich.
          </p>
          <p>
            Speicherdauer: Die weitergeleitete E-Mail liegt in unserem Postfach bei STRATO (Server in Deutschland). Entsteht aus Ihrer
            Anfrage kein Auftrag, löschen wir sie spätestens 12 Monate nach dem letzten Kontakt. Kommt ein Vertrag zustande, bewahren
            wir die dazugehörige Korrespondenz, Angebote und Rechnungen so lange auf, wie es das Handels- und Steuerrecht vorschreibt
            (je nach Unterlage 6, 8 oder 10 Jahre, § 257 HGB, § 147 AO), und löschen sie danach.
          </p>
        </S>
        </section>
        <S title="5. Links zu sozialen Netzwerken und WhatsApp">
          <p>
            Wir verlinken auf unsere Profile bei Instagram und Facebook (Meta Platforms Ireland Ltd.) sowie bei TikTok (TikTok
            Technology Limited, Irland). Es handelt sich um einfache Links; Daten werden erst übertragen, wenn Sie den Link anklicken
            und die Seite des Anbieters aufrufen. Dort gilt die Datenschutzerklärung des jeweiligen Anbieters.
          </p>
          <p>
            Über die WhatsApp-Links (wa.me) können Sie uns eine Nachricht über WhatsApp (WhatsApp Ireland Limited, Merrion Road,
            Dublin 4, Irland) schicken. Auch das ist ein einfacher Link: Erst wenn Sie ihn anklicken, öffnet sich WhatsApp, und erst
            wenn Sie eine Nachricht absenden, verarbeiten WhatsApp und wir Ihre Telefonnummer, Ihren Namen und den Inhalt der Nachricht
            zur Beantwortung Ihrer Anfrage (Art. 6 Abs. 1 lit. b bzw. f DSGVO). WhatsApp verschlüsselt Nachrichten Ende-zu-Ende,
            verarbeitet aber Metadaten; eine Übermittlung in die USA ist möglich (Meta ist nach dem EU-US Data Privacy Framework
            zertifiziert). Wenn Sie das nicht möchten, schreiben Sie uns bitte per E-Mail oder rufen Sie an.
          </p>
        </S>
        <section id="youtube" className="scroll-mt-28">
        <S title="6. YouTube-Videos">
          <p>
            Auf der Startseite zeigen wir Videos von YouTube (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland). Wir
            nutzen den erweiterten Datenschutzmodus (youtube-nocookie.com) und eine Zwei-Klick-Lösung: Beim Seitenaufruf wird nur ein
            lokales Vorschaubild angezeigt, es besteht keine Verbindung zu YouTube. Erst wenn Sie auf „Video abspielen“ klicken, wird der
            Player geladen. Dabei werden u. a. Ihre IP-Adresse, die aufgerufene Seite und technische Browserdaten an Google übertragen;
            eine Übermittlung in die USA ist möglich (Google ist nach dem EU-US Data Privacy Framework zertifiziert). YouTube kann
            dabei Cookies bzw. lokalen Speicher nutzen.
          </p>
          <p>
            Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG): entweder durch den Klick auf ein
            einzelnes Video – dann gilt sie nur dafür und für den aktuellen Seitenaufruf – oder über die Datenschutz-Einstellungen
            („Externe Medien“, siehe Abschnitt 8). Weitere
            Informationen: <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">policies.google.com/privacy</a>.
          </p>
        </S>
        </section>
        <section id="google-maps" className="scroll-mt-28">
        <S title="7. Google Maps">
          <p>
            Im Kontaktbereich können Sie eine Karte von Google Maps (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4,
            Irland) anzeigen lassen. Beim Seitenaufruf sehen Sie nur eine lokal gespeicherte Platzhaltergrafik, es besteht keine
            Verbindung zu Google. Erst wenn Sie auf „Karte laden“ klicken, wird die Karte geladen. Dabei werden u. a. Ihre IP-Adresse
            und technische Browserdaten an Google übertragen; eine Übermittlung in die USA ist möglich (Google ist nach dem EU-US Data
            Privacy Framework zertifiziert). Google kann dabei Cookies bzw. lokalen Speicher nutzen.
          </p>
          <p>
            Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG), entweder durch den Klick auf
            „Karte laden“ für den aktuellen Seitenaufruf oder über die Datenschutz-Einstellungen („Externe Medien“, siehe Abschnitt 8). Der Link „Route in Google Maps“ öffnet Google Maps in einem neuen Fenster; erst dann werden
            Daten an Google übertragen. Weitere Informationen:{" "}
            <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">policies.google.com/privacy</a>.
          </p>
        </S>
        </section>
        <section id="einwilligungen" className="scroll-mt-28">
        <S title="8. Datenschutz-Einstellungen (Cookie-Banner)">
          <p>
            Beim ersten Besuch fragen wir in einem Hinweisfenster, ob externe Medien (YouTube-Videos und Google Maps) direkt angezeigt
            werden dürfen. Ihre Auswahl („Alle akzeptieren“, „Nur notwendige“ oder eine eigene Auswahl) speichern wir mit Datum im
            lokalen Speicher Ihres Browsers (localStorage, Eintrag „fa-consent“), damit das Fenster nicht bei jedem Aufruf erscheint.
            Dieser Eintrag wird nicht an uns übertragen und enthält keine Kennung Ihrer Person. Die Speicherung ist technisch erforderlich,
            um Ihre Entscheidung zu beachten (§ 25 Abs. 2 Nr. 2 TDDDG, Art. 6 Abs. 1 lit. c DSGVO i. V. m. Art. 7 Abs. 1 DSGVO).
          </p>
          <p>
            Speicherdauer: Der Eintrag bleibt höchstens 12 Monate gespeichert. Danach wird er automatisch entfernt und wir fragen
            erneut. Löschen Sie vorher den Speicher Ihres Browsers, fragen wir beim nächsten Besuch wieder.
          </p>
          <p>
            Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen oder ändern: über den Link
            „Cookie-Einstellungen“ im Seitenfuß oder{" "}
            <a className="underline" href="#cookie-einstellungen">
              hier
            </a>
            . Alternativ können Sie den lokalen Speicher in Ihrem Browser löschen.
          </p>
        </S>
        </section>
        {shopLive ? (
        <S title="9. Online-Shop">
          <p>
            Unser Online-Shop unter{" "}
            <a className="underline" href="https://www.fischer-art-shop.de/shop/" target="_blank" rel="noopener noreferrer">
              www.fischer-art-shop.de
            </a>{" "}
            ist eine eigene Website. Wir verlinken ihn nur; beim Aufruf dieser Seite werden keine Daten an den Shop übertragen. Für
            Bestellungen im Shop gelten die Datenschutzerklärung und die Bedingungen, die dort veröffentlicht sind.
          </p>
        </S>
        ) : null}
        <S title={`${shopLive ? 10 : 9}. Ihre Rechte`}>
          <p>
            Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung
            (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch gegen Verarbeitungen auf Grundlage berechtigter Interessen (Art. 21).
            Eine erteilte Einwilligung können Sie jederzeit mit Wirkung für die Zukunft widerrufen (Art. 7 Abs. 3 DSGVO). Wenden Sie sich
            dazu einfach an die oben genannten Kontaktdaten.
          </p>
          <p>
            Sie haben außerdem das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren (Art. 77 DSGVO). Zuständig für uns
            ist:
          </p>
          <p>
            Die Sächsische Datenschutz- und Transparenzbeauftragte
            <br />
            Devrientstraße 5, 01067 Dresden
            <br />
            Website:{" "}
            <a className="underline" href="https://www.datenschutz.sachsen.de" target="_blank" rel="noopener noreferrer">
              www.datenschutz.sachsen.de
            </a>
          </p>
        </S>
        </div>
      </Container>
    </>
  )
}
