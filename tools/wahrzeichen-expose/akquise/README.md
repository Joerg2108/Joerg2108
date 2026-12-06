# Direktakquise: Fachmarktzentren, Center, Wohnungsgesellschaften

Stand: 02.12.2026. `leads.csv` enthält **115 Leads bundesweit**, jeder mit Quelle. Ansprechpartner stehen nur als **Funktion** drin (z. B. „Centermanagement“), keine Privatpersonen. Die Datei öffnet sich direkt in Excel (UTF-8, Semikolon).

## Woher die Leads kommen

| Gruppe | Anzahl | Quelle | Hinweis |
|---|---|---|---|
| **MEC** | 66 | [mec-cm.com](https://mec-cm.com/handelsimmobilien-overview/) (Portfolioseite, Stand 27.08.2026) | 63 Einzelstandorte plus Zentrale. **Ein zentraler Brief** kann mehrere Standorte öffnen. |
| **DKR** (Deutsche Konsum) | 24 | Objektliste Excel vom 30.06.2026: 140 Objekte, davon SN 28, ST 25, BB 19, MV 15 | Darin **Grimma, ca. 20 km von Borna**. Vorsicht: iz.de berichtete, die DKR müsse Immobilien verkaufen, die Investitionsbereitschaft ist fraglich. |
| Hahn, Habona, Union Investment | 3 | Firmenwebsites | Hahn (Retail-Park-Spezialist) hat Prio 1. |
| Jagdfeld | 2 | deal-magazin 19.11.2026 | Neuer Centermanager von **Riesapark und PEP Torgau**: Neustart-Zeitpunkt. |
| Wohnungswirtschaft | 6 | je eigene Quelle | BGL Leipzig, BBWBG, WG Fürth (haben eigene Kunst-am-Bau-Seiten), HOWOGE, Deutsche Wohnen, LWB. |
| Gartenschauen | 3 | buga29.de u. a. | BUGA 2029, LGS Günzburg 2029, LGS Neustadt 2027. |
| Einzelcenter (CMC u. a.) | Rest | Wikipedia-Liste, Center-Websites | Betreiber teils nur laut Wikipedia: im Impressum prüfen. |

**Auswahl und Filter:**

```bash
npm run leads                                      # Übersicht nach Bundesland, Prio, Gruppe
node src/akquise.js --land=SN,TH --prio=1 --entwurf   # nur Sachsen/Thüringen, Prio 1
node src/akquise.js --gruppe=MEC --max=5 --entwurf    # die ersten 5 MEC-Leads
```

Die Liste ist nach Priorität sortiert, dann nach ID.

## Zum Abzeichnen: Freigabemappe

```bash
npm run freigabe    # -> out/Freigabemappe_<Datum>.pdf (8 Seiten)
```

Entscheidungsliste mit Ankreuzfeldern (kostenlose Skizze, Preis, Rahmenangebot, Zahlungsplan, Jena-Entwurf, Datenschutz), Lead-Übersicht, je ein **MUSTER-Brief pro Briefart** (Einzelcenter, Eigentümer mit Konzeptblatt, Wohnungsunternehmen, Kommune) und eine Freigabe-/Unterschriftsseite. **Als Word-Dokument zum Bearbeiten:** `npm run freigabe:word` → `out/Freigabemappe_<Datum>.docx` (braucht [pandoc](https://pandoc.org/installing.html); Layout aus `config/word-vorlage.docx`, Schrift und Farben dort änderbar). Änderungen machst du in `config/akquise.json` und `akquise/leads.csv`, dann Mappe neu erzeugen.

## Ablauf (je Lead ca. 15 Minuten)

1. `leads.csv` nach `leads.local.csv` kopieren (die lokale Datei wird nicht ins Repo committet).
2. Pro Lead im **Impressum** der Kontakt-URL die **Postanschrift** der Betreiberfirma in `anschrift` eintragen.
3. In `regionalbezug` **deine Idee für genau diesen Standort** schreiben: eine konkrete Figur mit Ortsgeschichte (wie Döllnitzbahn → „Wilder Robert“). Das ist dein Alleinstellungsmerkmal. Die Spalte `idee_hinweis` liefert Anhaltspunkte, aber **keine geprüfte Geschichte**. Recherchiere sie selbst.
4. `npm run briefe` → `out/Akquisebriefe_<Datum>.pdf`, eine Seite pro Brief.
5. Ausdrucken, unterschreiben, per Post. In 7–10 Tagen telefonisch nachfassen.
6. In `status` eintragen (`gesendet`, `Absage`, `Gespräch` …). Der Generator überspringt alles außer `neu`.

Der Generator **verweigert Briefe ohne Anschrift und Regionalbezug**, damit kein Serienbrief-Blindflug entsteht. `npm run briefe:entwurf` zeigt Briefe mit gelben Platzhaltern an.

## Zentralen-Brief (Typ `zentrale`)

Für Eigentümer und Portfolio-Manager mit mehreren Standorten (MEC, DKR, Hahn, Habona, Union, ECE) gibt es einen eigenen Brief mit **zweiter Seite „Wahrzeichen-Serie“**: Ablauf in 4 Schritten (Pilotstandort → Skizze → Umsetzung → weitere Standorte), Eckdaten je Figur und Referenzen. Im Feld `regionalbezug` steht hier der **Vorschlag für einen Pilotstandort**.

```bash
node src/akquise.js --typ=zentrale --prio=1 --entwurf    # Zentralen-Briefe ansehen
```

## Was im Brief zugesagt wird (bitte prüfen!)

Alle Zusagen stehen in `config/akquise.json`, damit nichts gegen deinen Willen im Brief steht:

| Feld | Inhalt | Wenn du es nicht anbieten willst |
|---|---|---|
| `skizzeAngebot` | „kostenlos und unverbindlich eine erste Skizze“ | Text ändern oder leeren |
| `preisorientierung` | ab ca. 22.500 € brutto je Figur | leeren |
| `rahmenangebot` | „Für mehrere Standorte erarbeite ich gern ein Rahmenangebot.“ (keine Rabatt-Zahlen) | leeren |
| `eckdaten` | Maße, Zahlungsplan 50/25/25, Wartung auf Wunsch | an dein Angebot anpassen |

Die Werte stammen aus deinem ARCOS-Exposé. Ob du sie jedem Anfrager so anbietest, entscheidest du.

## Prioritäten

| Prio | Warum |
|---|---|
| **1** | Fachmarktzentren und Spezialisten: Hahn Gruppe, MEC-Zentrale und MEC-„Fachmarktzentren“, Jagdfeld (Riesapark, PEP Torgau), Thüringen Park, NeißePark. Dazu Wohnungsunternehmen mit eigener Kunst-am-Bau-Seite (**BGL Leipzig**, BBWBG, WG Fürth). Das ist das ARCOS-Profil bzw. nachweislicher Kunst-Käufer. |
| **2** | Große Malls mit Betreiber wie CMC, ECE, URW. Marketing oft zentral, längerer Weg. LWB ist kommunal und kann Vergabeprozesse haben (zusätzlich im Ausschreibungs-Agenten beobachten). |
| **3** | ECE-Zentrale: erst nach ersten Referenzen aus Prio 1. |

**Gartenschau-Hinweis:** Die Landesgartenschau Rottweil 2028 sucht mit dem „skulpTOURhang“ mindestens zwölf Skulpturen (Bewerbung bis 31.05.2027), laut Presse **ohne Honorar**. Das ist eine Ausschreibung und kein Lead. Lohnt nur als Sichtbarkeit.

**Nicht verifiziert (vor dem Brief selbst prüfen):** Bei zwei MEC-Standorten (Linden/Kuhn-Center, Frankenberg/Frankenberger Tor) ist das Bundesland unsicher (`?`).

**Weitere nicht verifizierte Punkte:** GERA Arcaden (Webseite beim Test nicht erreichbar), GIEAG/Gera Bieblach (Projekt auf der Startseite nicht bestätigt), Sachsenpark-Betreiber und NeißePark/Vita-Center-Betreiber (nur laut Wikipedia-Liste). Betreiber und Anschrift **immer im Impressum der Center-Webseite** gegenprüfen.

## Recht: bitte lesen

- **Brief ja, E-Mail nein.** Werbe-E-Mails ohne vorherige Einwilligung sind in Deutschland auch gegenüber Unternehmen unzulässig (§ 7 UWG). Briefwerbung ist erlaubt, solange der Empfänger nicht widersprochen hat. Deshalb arbeitet der Generator mit Briefen.
- **Telefon:** Anrufe bei Unternehmen setzen eine zumindest mutmaßliche Einwilligung voraus. Ein Nachfassen nach einem Brief, der zum Geschäft passt, ist üblich, aber nicht risikofrei. Halte dich kurz und frage nach, ob Interesse besteht.
- **Datenschutz:** Jeder Brief enthält den Hinweis zur Datenquelle und das Widerspruchsrecht. Wer widerspricht, wird sofort in `status` auf `Sperre` gesetzt und nie wieder angeschrieben.
- **Preisangabe im Brief:** In `config/akquise.json` → `preisorientierung`. Leere den Text, wenn du keinen Preis nennen willst. Der Preis (ab ca. 22.500 € brutto je Figur) ist dein Wert aus dem ARCOS-Angebot. Prüfe ihn vor dem Versand für deine heutige Kalkulation.
- Dies ist keine Rechtsberatung. Lass Vorlage und Ablauf einmal von einer Rechtsanwältin oder einem Rechtsanwalt prüfen.
