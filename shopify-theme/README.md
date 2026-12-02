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
