# Shopify-Theme „Fischer-Art“

Design der Website www.fischer-art.de für den Shopify-Shop. Basis: [Dawn](https://github.com/Shopify/dawn) 16.2.0 von Shopify
(Lizenz: LICENSE-Dawn.md).

Geändert gegenüber Dawn:

- `assets/fischer-art.css.liquid` – Farben, Glas-Karten, Pillen-Buttons mit Aurora-Hover, Blattgold-Preise, Mono-Kicker
- `assets/fa-*.woff2` – Schriften der Website (Bodoni Moda, Inter, JetBrains Mono; SIL Open Font License), selbst gehostet
- `layout/theme.liquid` – bindet das Stylesheet ein und lädt die Schriften vor
- `config/settings_data.json` – Farbschemata (Obsidian, Graphit, Glut, Blattgold), Radien, Karten
- `config/settings_schema.json` – Theme-Name
- `sections/header-group.json` – Ankündigungsleiste (Kalender 2027, Link zur Website)

ZIP zum Hochladen bauen (nur die Theme-Ordner, ohne README/Lizenzdatei im Wurzelverzeichnis):

    cd shopify-theme && zip -qr ../web/upload/fischer-art-shopify-theme.zip assets config layout locales sections snippets templates

## Verkaufsfunktionen (Theme „Fischer-Art Verkauf“)

Eigene Umsetzung, angelehnt an die Funktionsliste eines Conversion-Themes, ohne dessen Code. Nur Trigger mit echten Daten:

| Funktion | Wo | Einstellen |
|---|---|---|
| Lagerbestand „Nur noch X verfügbar“ (echter Bestand, ab 3 Stück) | Produktseite, Dawn-Block „Inventar“ | Block-Einstellung Schwelle |
| Zahlungsarten-Icons (echte, aktivierte Zahlungsarten) | Produktseite, Block „FA: Zahlungsarten“ | – |
| Vertrauenszeile: Direkt vom Künstler · 14 Tage Widerrufsrecht · Sichere Bezahlung | Produktseite, Block „Symbol mit Text“ | Texte im Editor |
| „Passt dazu“ (Shopify-Ergänzungsprodukte, Schnellkauf) | Produktseite, Block „Ergänzende Produkte“ | App „Search & Discovery“ → Produktempfehlungen |
| Fixierte Kaufleiste beim Scrollen | Produktseite, Sektion „FA: Kaufleiste“ | Button-Text |
| Lieferfenster in Werktagen | Block „FA: Lieferzeit“ (nicht voreingestellt) | echte Versandtage eintragen |
| Countdown für echte, befristete Aktionen | Block „FA: Countdown“ (nicht voreingestellt) | festes Enddatum |
| Fortschrittsbalken kostenloser Versand | Warenkorb (Schublade + Seite) | Theme-Einstellungen → Fischer-Art: Verkauf |
| „Passt dazu“ im Warenkorb (AJAX) | Warenkorb-Schublade | Theme-Einstellungen → Fischer-Art: Verkauf |

Bewusst nicht übernommen (irreführend nach § 5 UWG / Anhang Nr. 7 UWG): erfundene Kauf-Pop-ups („Anna aus Berlin hat gekauft“),
Countdown, der täglich neu startet, künstliche Reservierungs-Timer, erfundene Bewertungen. Bewertungen nur über eine echte Bewertungs-App.

Code: `assets/fa-conversion.js`, `snippets/fa-free-shipping.liquid`, `snippets/fa-cart-upsell.liquid`, `sections/fa-sticky-atc.liquid`,
Blöcke `fa_*` in `sections/main-product.liquid`, Styles in `assets/fischer-art.css.liquid`.
