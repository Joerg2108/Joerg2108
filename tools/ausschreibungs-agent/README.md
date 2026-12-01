# Ausschreibungs-Agent für Michael Fischer Art

Sucht automatisch nach Ausschreibungen, Wettbewerben und Anfragen für

- **Kunst am Bau** / Kunst im öffentlichen Raum
- **Fassaden- und Hausbemalung** (Wandbilder, Murals, Giebelwände)
- **Innenraum-Bemalung** und künstlerische Raumgestaltung
- **Stahlskulpturen** inkl. Errichtung, Pflege und Wartung

Keine Abhängigkeiten – nur Node.js ≥ 20. **Region: Deutschland, Österreich, Schweiz** (Quellen tragen ein Länderkürzel, Warnung bei „nur mit Sitz in der Schweiz“, Gebühr oder „nur auf Einladung“).

## Schnellstart

```bash
cd tools/ausschreibungs-agent
npm test            # Selbsttest (Scoring + Parser)
npm run check       # Welche Quellen liefern bei mir wirklich Daten?
npm run dry         # Suchlauf, nur Anzeige, nichts gespeichert
npm start           # echter Lauf: Bericht in out/, Merkliste in data/gesehen.json
```

Ergebnis: `out/ausschreibungen-DATUM.html` (schön lesbar) und `.md`.

> **Neu:** [docs/akquise-kanaele.md](docs/akquise-kanaele.md) – geprüfte Plattformen, Direktakquise-Zielgruppen und erste echte Treffer (Stand 01.12.2026). Abgelaufene Fristen filtert der Agent jetzt automatisch aus.

## So funktioniert's

1. **Quellen** (`config/quellen.json`): TED-API (EU-Ausschreibungen Deutschland, per CPV-Code *und* Stichwort), RSS-Feeds, HTML-Seiten (Links + Titel).
2. **Bewertung** (`config/profil.json`): Stichwortgruppen mit Gewicht. Treffer im Titel zählen doppelt. „Wartung/Pflege/Errichtung“ zählt nur, wenn schon ein Kunst-Begriff getroffen hat – sonst kämen alle Hausmeister-Ausschreibungen durch. Störbegriffe (Gerüstbau, WDVS, Reinigung …) ziehen ab. `minScore` steuert die Schwelle.
3. **Merkliste** (`data/gesehen.json`): Jeder Fund wird nur einmal gemeldet.
4. **Optional KI** (`ANTHROPIC_API_KEY`): Claude liest jeden neuen Treffer, sagt `passt: ja/vielleicht/nein`, begründet in 2 Sätzen und empfiehlt *Angebot vorbereiten / Beobachten / Ignorieren*. „nein“ fliegt raus.
5. **Meldung**: Bericht + optional Push (`NTFY_TOPIC` → App *ntfy* aufs Handy) oder `WEBHOOK_URL` (Slack, Discord, Make …).

## Automatisch jeden Werktag (GitHub Actions)

Workflow: `.github/workflows/ausschreibungs-agent.yml`. Läuft Mo–Fr morgens, committet die Merkliste und legt bei Treffern ein **GitHub-Issue** an – das landet per Benachrichtigung in deiner Mail. Optionale Secrets: `ANTHROPIC_API_KEY`, `NTFY_TOPIC`, `WEBHOOK_URL`.
Fällt *jede* Quelle aus, schlägt der Lauf rot fehl, und der Bericht nennt ausgefallene Quellen ausdrücklich – damit „keine Treffer“ nie mit „Agent war blind“ verwechselt wird.

## Eigene Quellen ergänzen

Das ist der Hebel für gute Treffer. Am besten in dieser Reihenfolge:

1. **RSS-Feeds** (`typ: "rss"`): Auf Portalen mit gespeicherter Suche („Kunst am Bau“, „Wandbild“, „Skulptur“) den RSS-Link kopieren (z. B. service.bund.de, Vergabeportale der Länder wie vergabe.nrw / evergabe.bayern / vergabe.niedersachsen). In `urls` eintragen, `enabled: true`.
2. **Portale ohne RSS, aber mit E-Mail-Alarm** (DTVP, e-Vergabe, Subreport, Auftragsberatungsstellen): Suchprofil dort anlegen. Danach kann man die Alarm-Mails per Gmail-Filter weiterleiten oder später als weitere Quelle einlesen.
3. **HTML-Seiten** (`typ: "html"`): Kategorie-/Suchseite eintragen. Funktioniert nur bei statischem HTML; Seiten mit Login oder JavaScript-Rendering lassen sich so nicht lesen.

Weitere sinnvolle Adressen zum Prüfen: Wohnungsbaugesellschaften und Kommunen (Kunst-am-Bau-Aufrufe stehen oft nur auf deren Websites), Landeskulturstiftungen, BBK-Landesverbände, Hochschulbauämter, Landesbauämter (Staatshochbau).

## Wichtig / ehrlich gesagt

- **Quellen teilweise geprüft.** Die in `quellen.json` mit ✓ markierten wurden am 01.12.2026 manuell als erreichbar und lesbar bestätigt. Beim Bau lief die Umgebung hinter einer Sperre, die TED, service.bund.de usw. blockiert hat. Parser und Scoring sind per Fixture-Tests abgesichert, aber **der echte Abruf wurde noch nicht getestet**. Deshalb zuerst `npm run check` bei dir ausführen. Die TED-Abfragesyntax (`config/quellen.json` → `abfragen`) und die Portal-URLs sind die wahrscheinlichsten Stellschrauben, falls eine Quelle Fehler meldet.
- Die CPV-Codes sind Vorschläge – bitte gegen die offizielle CPV-Liste prüfen.
- Der Agent **findet und bewertet**, er bewirbt sich nicht selbst. Bei öffentlichen Aufträgen gelten Fristen, Eignungsnachweise und Formvorschriften (VgV/UVgO, bei Kunst am Bau oft RPW/Wettbewerbsauslobung) – die Prüfung bleibt bei dir.
- Das Crawlen privater Portale kann deren Nutzungsbedingungen verletzen. Öffentliche Feeds und APIs (TED) sind unkritisch, bei HTML-Quellen vorher AGB prüfen.

## Dateien

```
config/profil.json     Suchbegriffe, Gewichte, Schwelle
config/quellen.json    Quellen ein-/ausschalten, eigene ergänzen
src/index.js           Ablauf
src/sources/           ted.js · rss.js · html.js
src/lib/               score · store · llm · report · notify
test/                  Fixture-Tests
```
