# Exposé-Generator „Ihr Wahrzeichen“

Erzeugt aus **einer JSON-Datei** ein komplettes Exposé mit Anschreiben, Steckbriefen, Visualisierungen, Angebot und Zahlungsplan. Das Layout entspricht dem ARCOS-Exposé (11 Seiten, A4). Statt 2 Tagen Handarbeit: Datei ausfüllen, Bilder reinlegen, ein Befehl.

## So geht's

```bash
cd tools/wahrzeichen-expose
npm install                          # einmalig; holt Playwright für den PDF-Export
npx playwright install chromium      # einmalig

npm run demo                         # Beispiel mit Platzhalter-Bildern ansehen
cp beispiel/beispiel-projekt.json projekte/musterkunde.json
# 1. projekte/musterkunde.json anpassen (Kunde, Figuren, Preise, Texte)
# 2. Bilder in bilder/ legen und in der JSON eintragen
npm run neu -- projekte/musterkunde.json
```

Ergebnis: `out/Expose_<Kunde>_<Datum>.pdf` (+ `.html`). Fehlende Bilder erscheinen als gestrichelte Platzhalter, der Befehl listet sie auf.
**Ohne Playwright:** die `.html` im Browser öffnen → Drucken → „Als PDF speichern“ (Hintergrundgrafiken an).

## Direktakquise (Briefe)

`akquise/` enthält eine geprüfte Lead-Liste (Center, Fachmarktzentren, Wohnungsgesellschaften in SN/TH) und einen Brief-Generator: `npm run briefe`. Anleitung und Rechtsrahmen: [akquise/README.md](akquise/README.md).

## Was automatisch passiert

- **Netto/Brutto/MwSt.** aus dem Brutto-Preis je Position, mit gemischten Steuersätzen (7 % Kunstlieferung, 19 % für Dienstleistungen wie Wartung). Die Summen sind so gerechnet wie im ARCOS-Angebot (45.000 € brutto → 42.056,07 netto + 2.943,93 MwSt.), per Test abgesichert.
- **Zahlungsplan** (z. B. 50/25/25) mit Beträgen und Zahlungsstand. Ergibt er nicht 100 %, bricht der Generator ab. Rundungsreste landen in der letzten Rate.
- **Optionale Positionen** (z. B. Pflege-/Wartungsvertrag) erscheinen separat und zählen nicht in die Gesamtsumme.
- **Zeitstrahl** aus Lieferzeit und Zahlungsplan.

## Wichtig

- Der **Wartungsvertrag im Beispiel (590 €/Jahr) ist ein Platzhalterpreis.** Kalkuliere ihn selbst (Anfahrt, Prüfaufwand, Rostschutz).
- **Steuer:** 7 % gelten für die Lieferung von Kunstgegenständen durch den Urheber. Montage und Wartung können abweichend mit 19 % zu behandeln sein, und bei Kunden im Ausland (AT/CH) gelten andere Regeln (Ort der Lieferung, Zoll, ggf. Reverse-Charge). **Lass das mit dem Steuerberater klären**, bevor du ein Auslandsangebot rausschickst.
- `projekte/` und `bilder/` sind per `.gitignore` vom Repository ausgeschlossen: Kundennamen, Preise und Adressen gehören nicht ins Repo. Das mitgelieferte Beispiel ist frei erfunden.
- Absender, Referenzen und USt-IdNr.: `config/absender.json`.
