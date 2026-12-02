# Pflege: Termine und Werke

## Neuer Termin (z. B. Atelierfest, Workshop, Ausstellung)

1. **Aktuelles-Beitrag** in `lib/content/de.ts` unter `news` ganz oben eintragen (EN/ZH in `en.ts`/`zh.ts` ergänzen).
   - `date`: Veröffentlichungsdatum, `until`: letzter Veranstaltungstag (JJJJ-MM-TT).
2. **Strukturierte Daten** in `lib/events.ts` eintragen (Name, Beschreibung, Datum mit Uhrzeit, Ort).
3. `npm run build && npm run package:apache`, dann hochladen.

Was automatisch passiert (jeweils beim nächsten Build):

- Der Hero-Teaser auf der Startseite zeigt den nächsten Termin. Gibt es keinen, erscheint „Atelierrundgang – nach Vereinbarung“.
- Vergangene Termine fallen aus dem JSON-LD und bekommen auf „Aktuelles“ das Etikett „Rückblick“; der Buchungslink verschwindet.

**Wichtig:** Die Seite ist statisch. „Vergangen“ wird beim Bauen berechnet. Nach jedem Termin also einmal neu bauen und hochladen,
sonst steht der abgelaufene Termin bis zum nächsten Upload im Teaser.

**Rhythmus:** einmal im Monat prüfen (z. B. am 1.) – neue Termine eintragen, Paket bauen, hochladen.

## Werke: Titel, Technik, Jahr, Status, Preis

1. `docs/werkliste.csv` in Excel oder Numbers öffnen (Trennzeichen Semikolon, UTF-8).
2. Spalten ausfüllen – leere Felder sind erlaubt:
   - `titel` z. B. „Taxi“
   - `technik` z. B. „Acryl auf Leinwand“
   - `jahr` z. B. „2019“
   - `status`: `verfuegbar`, `verkauft` oder leer
   - `preis`: z. B. „Preis auf Anfrage“ oder „2.000 – 4.000 €“
3. Als CSV speichern, dann `npm run werkliste:import` und `npm run build && npm run package:apache`.

Daraus entstehen automatisch: Alt-Text „Titel – Technik, Jahr – Michael Fischer-Art“, Infoblock in der Lightbox mit
„Verfügbar/Verkauft“ und Preis, Link „Dieses Werk anfragen“ (füllt Anliegen und Werk im Formular vor) und
schema.org/VisualArtwork für die Suchmaschinen.

## CSP-Meldungen auswerten

Browser melden Verstöße an `/api/csp-report.php`. Die Meldungen liegen auf dem Server in `api/csp-log/reports.log`
(per SFTP herunterladen; im Web gesperrt, ohne IP-Adressen). Datei nach spätestens 3 Monaten löschen.
Sind nach 1–2 Wochen keine echten Verstöße drin: `npm run package:apache -- --csp-enforce`.

## Online-Shop wieder verlinken

In `web/lib/content/de.ts` steht `shopLive: false`. Erst auf `true` setzen, wenn fischer-art-shop.de fertig ist
(korrekte Kontaktdaten statt Platzhalter, Impressum, AGB, Widerrufsbelehrung, Datenschutz). Dann erscheinen Footer-Link,
Shop-Buttons, der Hinweis auf der Kauf-Seite und Abschnitt 9 der Datenschutzerklärung automatisch wieder.

## Shopify-Produkte

1. In `shopify.config.json` die Shop-Adresse eintragen (`domain`, z. B. `fischer-art.myshopify.com`), optional `collection`
   (nur diese Kollektion zeigen) und `nextHandle` (Handle des Kalenders 2027 – dann führt die Vorankündigung direkt zum Produkt).
2. Den Storefront-Token in `.env.local` eintragen: `SHOPIFY_STOREFRONT_TOKEN=…` (Datei wird nicht ins Git übernommen).
3. `npm run build && npm run package:apache` – der Build holt Produkte, Preise und Bilder, dann hochladen.

Preise und Verfügbarkeit stehen auf der Website im Stand des letzten Builds. Nach Preisänderungen im Shop neu bauen und hochladen.
