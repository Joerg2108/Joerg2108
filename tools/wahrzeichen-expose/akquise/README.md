# Direktakquise: Fachmarktzentren, Center, Wohnungsgesellschaften

Stand: 01.12.2026. `leads.csv` enthält **16 Leads in Sachsen/Thüringen**, jeder mit Quelle. Ansprechpartner stehen nur als **Funktion** drin (z. B. „Centermanagement“), keine Privatpersonen.

## Ablauf (je Lead ca. 15 Minuten)

1. `leads.csv` nach `leads.local.csv` kopieren (die lokale Datei wird nicht ins Repo committet).
2. Pro Lead im **Impressum** der Kontakt-URL die **Postanschrift** der Betreiberfirma in `anschrift` eintragen.
3. In `regionalbezug` **deine Idee für genau diesen Standort** schreiben: eine konkrete Figur mit Ortsgeschichte (wie Döllnitzbahn → „Wilder Robert“). Das ist dein Alleinstellungsmerkmal. Die Spalte `idee_hinweis` liefert Anhaltspunkte, aber **keine geprüfte Geschichte**. Recherchiere sie selbst.
4. `npm run briefe` → `out/Akquisebriefe_<Datum>.pdf`, eine Seite pro Brief.
5. Ausdrucken, unterschreiben, per Post. In 7–10 Tagen telefonisch nachfassen.
6. In `status` eintragen (`gesendet`, `Absage`, `Gespräch` …). Der Generator überspringt alles außer `neu`.

Der Generator **verweigert Briefe ohne Anschrift und Regionalbezug**, damit kein Serienbrief-Blindflug entsteht. `npm run briefe:entwurf` zeigt Briefe mit gelben Platzhaltern an.

## Prioritäten

| Prio | Warum |
|---|---|
| **1** | Fachmarktzentren und regionale Betreiber (Seidnitz Center, Sachsenpark, MEC-Portfolio, NeißePark, Riesapark, Thüringen Park). Das ist das ARCOS-Profil, kurze Entscheidungswege. **BGL Leipzig** hat nachweislich 2026 Fassadenkunst in Grünau beauftragt und ist damit der heißeste Lead. |
| **2** | Große Malls mit Betreiber wie CMC, ECE, URW. Marketing oft zentral, längerer Weg. LWB ist kommunal und kann Vergabeprozesse haben (zusätzlich im Ausschreibungs-Agenten beobachten). |
| **3** | ECE-Zentrale: erst nach ersten Referenzen aus Prio 1. |

**Nicht verifiziert (vor dem Brief selbst prüfen):** GERA Arcaden (Webseite beim Test nicht erreichbar), GIEAG/Gera Bieblach (Projekt auf der Startseite nicht bestätigt), Sachsenpark-Betreiber und NeißePark/Vita-Center-Betreiber (nur laut Wikipedia-Liste). Betreiber und Anschrift **immer im Impressum der Center-Webseite** gegenprüfen.

## Recht: bitte lesen

- **Brief ja, E-Mail nein.** Werbe-E-Mails ohne vorherige Einwilligung sind in Deutschland auch gegenüber Unternehmen unzulässig (§ 7 UWG). Briefwerbung ist erlaubt, solange der Empfänger nicht widersprochen hat. Deshalb arbeitet der Generator mit Briefen.
- **Telefon:** Anrufe bei Unternehmen setzen eine zumindest mutmaßliche Einwilligung voraus. Ein Nachfassen nach einem Brief, der zum Geschäft passt, ist üblich, aber nicht risikofrei. Halte dich kurz und frage nach, ob Interesse besteht.
- **Datenschutz:** Jeder Brief enthält den Hinweis zur Datenquelle und das Widerspruchsrecht. Wer widerspricht, wird sofort in `status` auf `Sperre` gesetzt und nie wieder angeschrieben.
- **Preisangabe im Brief:** In `config/akquise.json` → `preisorientierung`. Leere den Text, wenn du keinen Preis nennen willst. Der Preis (ab ca. 22.500 € brutto je Figur) ist dein Wert aus dem ARCOS-Angebot. Prüfe ihn vor dem Versand für deine heutige Kalkulation.
- Dies ist keine Rechtsberatung. Lass Vorlage und Ablauf einmal von einer Rechtsanwältin oder einem Rechtsanwalt prüfen.
