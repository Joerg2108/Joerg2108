# WT Safaris · Landingpage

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
| `MAIL_FROM` | Absender, z. B. `WT Safaris <hallo@wtsafaris.de>` |
| `OWNER_EMAIL` | Empfänger der Benachrichtigung |
| `TRUST_PROXY` | `1` hinter einem Proxy (Render, Nginx), damit das Rate-Limit echte IPs sieht |

## Deployment (z. B. Render, Region Frankfurt)

Web Service mit Root `wtsafaris`, Build `npm ci --omit=dev`, Start `node server.js`, Health-Check `/healthz`.
Für dauerhaft gespeicherte Anfragen eine Disk einhängen und `DATA_DIR` darauf zeigen lassen (im Free-Tarif gehen Daten bei jedem Deploy verloren).

## Vor dem Livegang austauschen

- Bilder: `public/img/hero.svg` und `about.svg` sind Illustrationen als Platzhalter. Echte Fotos als WebP/AVIF (ca. 1600 px breit) ablegen und `src` anpassen; `og.png` neu erzeugen.
- Name, Zahlen, Bewertungen, Preise, Telefonnummer: alles Platzhalter, bitte mit echten Werten ersetzen (Bewertungen nur echte, sonst UWG-Problem).
- `impressum.html` und `datenschutz.html` mit echten Angaben füllen, Insolvenzabsicherer eintragen.
- Social-Links im Footer.
