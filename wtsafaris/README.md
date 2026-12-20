# Wildnis Tours and Safaris · Landingpage

Statische Landingpage (HTML/CSS/JS, ohne Framework) plus kleiner Node.js-Server für das Kontaktformular.

```
public/        Seite, Styles, Skript, Bilder, lokal gehostete Schriften (DSGVO: kein Google-Fonts-Abruf)
server.js      Express: statische Auslieferung + POST /api/contact
tests/         API-Test (npm test)
data/          Anfragen als submissions.jsonl (wird automatisch angelegt, nicht im Git)
```

## Lokal starten

```bash
npm install
npm run dev        # http://localhost:3000
npm test
```

## Kontaktformular

- Validierung im Browser **und** auf dem Server, Honeypot gegen Bots, Rate-Limit (5 Anfragen / 10 Min. pro IP)
- Jede Anfrage wird als Zeile in `DATA_DIR/submissions.jsonl` gespeichert
- Mit SMTP-Daten gehen zwei Mails raus: Bestätigung an die anfragende Person + Benachrichtigung an `OWNER_EMAIL`

| Variable | Bedeutung |
|---|---|
| `PORT` | Port (Standard 3000) |
| `DATA_DIR` | Speicherort der Anfragen (auf Render: Disk-Pfad, z. B. `/var/data`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Mailserver; ohne `SMTP_HOST` werden keine Mails verschickt |
| `MAIL_FROM` | Absender, z. B. `Wildnis Tours and Safaris <hallo@wtsafaris.de>` |
| `OWNER_EMAIL` | Empfänger der Benachrichtigung |
| `TRUST_PROXY` | `1` hinter einem Proxy (Render, Nginx), damit das Rate-Limit echte IPs sieht |

## Fotos

Die Fotos stammen von Unsplash (Unsplash License: kommerziell frei, keine Namensnennung nötig).
`npm install` / `npm ci` lädt sie über `scripts/fetch-images.js` (postinstall) als WebP in mehreren Größen nach `public/img/photos/` herunter.
Die Seite liefert sie danach selbst aus, Besucher bauen also keine Verbindung zu Unsplash auf.
Fehlt ein Foto (z. B. ohne Internet beim Build), zeigt die Seite automatisch die SVG-Illustration bzw. eine ruhige Farbfläche.

Fotografen: Evan Jones (Hero), Eric Heininger (Über mich), Jorge Tung (Migration), Wynand Uys (Okavango), Mulberry Digital (Sansibar).
Eigene Fotos: Datei gleichen Namens ablegen oder die Liste in `scripts/fetch-images.js` anpassen.

## Deployment auf Netlify (live: https://wtsafaris.netlify.app)

- Projekt `wtsafaris`, Konfiguration in `netlify.toml`: Build lädt die Fotos, veröffentlicht `public/`.
- Kontakt-API: `netlify/functions/contact.mjs` unter `/api/contact`, gleiche Validierung wie der Express-Server (`lib/contact.js`).
- Anfragen landen in Netlify Blobs, Store `submissions`, Region `eu-central-1` (Frankfurt). Ansehen unter Data & Storage > Blobs.
- Rate-Limit: 5 Anfragen pro Minute und IP (Netlify-Config der Function).
- Für Mails im Netlify-Dashboard die SMTP-Variablen (Tabelle oben) mit Scope „Functions“ setzen und neu deployen.

## Alternative: eigener Node-Server (z. B. Render, Region Frankfurt)

Web Service mit Root `wtsafaris`, Build `npm ci --omit=dev`, Start `node server.js`, Health-Check `/healthz`.
Für dauerhaft gespeicherte Anfragen eine Disk einhängen und `DATA_DIR` darauf zeigen lassen (im Free-Tarif gehen Daten bei jedem Deploy verloren).

## Vor dem Livegang austauschen

- Name, Zahlen, Bewertungen, Preise, Telefonnummer: alles Platzhalter, bitte mit echten Werten ersetzen (Bewertungen nur echte, sonst UWG-Problem).
- `impressum.html` und `datenschutz.html` mit echten Angaben füllen, Insolvenzabsicherer eintragen.
- Social-Links im Footer.
