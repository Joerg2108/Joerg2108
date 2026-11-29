import { CrumbsLd } from "@/components/crumbs-ld"
import type { Metadata } from "next"
import { operator } from "@/lib/legal"
import { sale } from "@/lib/sale"
import { Container, PageHero } from "@/components/page-hero"
import { LegalDraftNote } from "@/components/legal-draft-note"
import { ui } from "@/lib/i18n"
import { getContent } from "@/lib/content"
import { alternates, getLocale, type LocaleParams } from "@/lib/locale-params"

// Verbraucherinformationen für Kaufverträge per E-Mail/WhatsApp (Fernabsatz, § 312c BGB, Art. 246a EGBGB),
// Widerrufsbelehrung und Muster-Widerrufsformular nach den amtlichen Mustern (Anlage 1 und 2 zu Art. 246a EGBGB).
// Geschäftsdaten (Versand, Zahlung, Lieferzeit) zentral in lib/sale.ts.

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await getLocale(params)
  return { title: ui[locale].saleTerms, robots: { index: false }, alternates: alternates(locale, "/kauf") }
}

function S({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="font-display text-2xl font-extrabold">{title}</h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  )
}

export default async function KaufPage({ params }: LocaleParams) {
  const locale = await getLocale(params)
  const address = `${operator.name}, ${operator.business}, ${operator.street}, ${operator.city}`
  return (
    <>
      <CrumbsLd locale={locale} path="/kauf" />
      <PageHero kicker={locale === "de" ? undefined : ui[locale].saleTerms} title="Kauf & Widerruf" />
      <Container className="max-w-3xl space-y-8 pb-32 leading-relaxed text-muted [&_h2]:text-text [&_h2]:font-display [&_h2]:italic [&_a]:text-gold">
        <LegalDraftNote t={ui[locale]} />
        <div lang="de" className="space-y-8">
          <p>
            Hier finden Sie die Verbraucherinformationen, die Widerrufsbelehrung und das Muster-Widerrufsformular für Käufe bei
            Fischer-Art per E-Mail, WhatsApp, Telefon oder über das Anfrageformular (z. B. Sneaker oder Originale).
            {getContent("de").site.shopLive ? " Für Bestellungen im Online-Shop unter fischer-art-shop.de gelten die dort angegebenen Bedingungen." : null}
          </p>

          <S title="1. Verkäufer">
            <p>
              {operator.name}
              <br />
              {operator.business}
              <br />
              {operator.street}, {operator.city}, {operator.country}
              <br />
              Telefon: {operator.phone}
              <br />
              E-Mail: <a className="underline" href={`mailto:${operator.email}`}>{operator.email}</a>
              <br />
              USt-IdNr.: {operator.vatId}
            </p>
          </S>

          <S title="2. Wie ein Kauf zustande kommt">
            <p>
              Die Darstellung von Werken und Produkten auf dieser Website ist noch kein verbindliches Angebot. Sie können uns per E-Mail,
              WhatsApp oder Telefon mitteilen, welche Ware Sie kaufen möchten. Wir antworten Ihnen mit einem Angebot, das Ware, Preis,
              Versand, Zahlungsart und Lieferzeit nennt. Der Kaufvertrag kommt zustande, wenn Sie dieses Angebot annehmen. Anschließend
              erhalten Sie von uns eine Bestätigung des Vertrags mit allen Angaben und dieser Widerrufsbelehrung per E-Mail (oder auf
              Wunsch auf Papier).
            </p>
            <p>Vertragssprache ist Deutsch. Den Vertragstext speichern wir; er ist für Sie in unserer Bestätigung enthalten.</p>
          </S>

          <S title="3. Preise und Versand">
            <p>
              Alle Preise sind Endpreise in Euro und enthalten die gesetzliche Umsatzsteuer von 19 %. {sale.shippingDe} {sale.shippingAbroad}
            </p>
            <p>{sale.pickup}</p>
          </S>

          <S title="4. Zahlung">
            <ul className="list-disc space-y-1 pl-5">
              {sale.payment.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </S>

          <S title="5. Lieferung">
            <p>{sale.delivery}</p>
            <p>Die Ware bleibt bis zur vollständigen Bezahlung unser Eigentum.</p>
          </S>

          <S title="6. Gewährleistung">
            <p>
              Es gilt das gesetzliche Mängelhaftungsrecht (§§ 434 ff. BGB). Die Werke und Sneaker von Michael Fischer-Art sind von Hand
              gestaltet; kleine Abweichungen in Farbe, Linienführung und Motiv gegenüber Abbildungen sind künstlerisch bedingt und
              gewollt. Ihre gesetzlichen Rechte bleiben davon unberührt.
            </p>
          </S>

          <S title="7. Widerrufsbelehrung" id="widerruf">
            <p>
              Verbraucherinnen und Verbrauchern steht bei Verträgen, die ausschließlich per E-Mail, WhatsApp, Telefon oder Brief
              geschlossen werden, ein Widerrufsrecht nach folgender Maßgabe zu:
            </p>
            <div className="rounded-[var(--nc-radius-m)] border border-line p-5 sm:p-6">
              <h3 className="font-display text-xl italic text-text">Widerrufsrecht</h3>
              <p className="mt-2">Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen.</p>
              <p className="mt-2">
                Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag, an dem Sie oder ein von Ihnen benannter Dritter, der nicht der
                Beförderer ist, die Waren in Besitz genommen haben bzw. hat.
              </p>
              <p className="mt-2">
                Um Ihr Widerrufsrecht auszuüben, müssen Sie uns ({address}, Telefon: {operator.phone}, E-Mail:{" "}
                <a className="underline" href={`mailto:${operator.email}`}>{operator.email}</a>) mittels einer eindeutigen Erklärung
                (z. B. ein mit der Post versandter Brief oder E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren.
                Sie können dafür das beigefügte Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist.
              </p>
              <p className="mt-2">
                Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf
                der Widerrufsfrist absenden.
              </p>
              <h3 className="mt-5 font-display text-xl italic text-text">Folgen des Widerrufs</h3>
              <p className="mt-2">
                Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, einschließlich
                der Lieferkosten (mit Ausnahme der zusätzlichen Kosten, die sich daraus ergeben, dass Sie eine andere Art der Lieferung
                als die von uns angebotene, günstigste Standardlieferung gewählt haben), unverzüglich und spätestens binnen vierzehn
                Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist. Für
                diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es
                sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart; in keinem Fall werden Ihnen wegen dieser Rückzahlung
                Entgelte berechnet.
              </p>
              <p className="mt-2">
                Wir können die Rückzahlung verweigern, bis wir die Waren wieder zurückerhalten haben oder bis Sie den Nachweis erbracht
                haben, dass Sie die Waren zurückgesandt haben, je nachdem, welches der frühere Zeitpunkt ist.
              </p>
              <p className="mt-2">
                Sie haben die Waren unverzüglich und in jedem Fall spätestens binnen vierzehn Tagen ab dem Tag, an dem Sie uns über den
                Widerruf dieses Vertrags unterrichten, an uns ({address}) zurückzusenden oder zu übergeben. Die Frist ist gewahrt, wenn
                Sie die Waren vor Ablauf der Frist von vierzehn Tagen absenden.
              </p>
              <p className="mt-2">Sie tragen die unmittelbaren Kosten der Rücksendung der Waren.</p>
              <p className="mt-2">
                Sie müssen für einen etwaigen Wertverlust der Waren nur aufkommen, wenn dieser Wertverlust auf einen zur Prüfung der
                Beschaffenheit, Eigenschaften und Funktionsweise der Waren nicht notwendigen Umgang mit ihnen zurückzuführen ist.
              </p>
              <p className="mt-4 kicker">Ende der Widerrufsbelehrung</p>
            </div>
            <p>
              <strong className="text-text">Kein Widerrufsrecht</strong> besteht nach § 312g Abs. 2 Nr. 1 BGB bei Waren, die nach Ihren
              persönlichen Wünschen angefertigt werden – etwa ein Sneaker oder Porträt, das Michael Fischer-Art auf Ihren Wunsch
              individuell gestaltet. Darauf weisen wir Sie vor einer solchen Bestellung ausdrücklich hin. Bei einem Kauf persönlich im
              Atelier (nicht per Fernkommunikation) besteht ebenfalls kein gesetzliches Widerrufsrecht.
            </p>
          </S>

          <S title="8. Muster-Widerrufsformular" id="widerrufsformular">
            <div className="rounded-[var(--nc-radius-m)] border border-line p-5 sm:p-6">
              <p>(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)</p>
              <ul className="mt-3 space-y-2">
                <li>
                  – An {address}, E-Mail: {operator.email}:
                </li>
                <li>
                  – Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf der folgenden Waren
                  (*)/die Erbringung der folgenden Dienstleistung (*)
                </li>
                <li>– Bestellt am (*)/erhalten am (*)</li>
                <li>– Name des/der Verbraucher(s)</li>
                <li>– Anschrift des/der Verbraucher(s)</li>
                <li>– Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)</li>
                <li>– Datum</li>
              </ul>
              <p className="mt-3">(*) Unzutreffendes streichen.</p>
            </div>
            <p>
              Am einfachsten per E-Mail:{" "}
              <a
                className="underline"
                href={`mailto:${operator.email}?subject=${encodeURIComponent("Widerruf")}&body=${encodeURIComponent(
                  "Hiermit widerrufe ich den von mir abgeschlossenen Vertrag über den Kauf der folgenden Waren:\n\nBestellt am / erhalten am:\nName:\nAnschrift:\nDatum:",
                )}`}
              >
                Widerruf per E-Mail senden
              </a>
            </p>
          </S>

          <S title="9. Streitbeilegung">
            <p>
              Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle
              teilzunehmen (§ 36 VSBG). Bei Fragen oder Problemen erreichen Sie uns direkt unter{" "}
              <a className="underline" href={`mailto:${operator.email}`}>{operator.email}</a> oder {operator.phone}.
            </p>
          </S>
        </div>
      </Container>
    </>
  )
}
