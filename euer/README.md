# EÜR 2025 mit Google Tabelle

Liest Rechnungen aus Google Drive, listet auf, was noch fehlt, und rechnet die Anlage EÜR 2025 für Kleinunternehmer (§ 19 UStG) aus.
Betrag, Art und Rechnungsnummer sind Vorschläge aus der Texterkennung. Gezählt wird nur, was du mit `ja` geprüft hast und was vollständig ist.

## Einrichten (einmalig, am Computer)

1. Neue Tabelle anlegen: https://sheets.new
2. **Erweiterungen > Apps Script** öffnen, den Beispielcode löschen, den Inhalt von `Code.gs` einfügen.
3. Links neben **Dienste** auf **+** klicken, **Drive API** wählen, Version **v3**, **Hinzufügen**.
4. Speichern, Apps Script schließen, die Tabelle neu laden. Oben erscheint das Menü **EÜR**.
5. **EÜR > 1. Einrichten** klicken und den Zugriff erlauben. Google warnt vor einer nicht überprüften App, weil es dein eigenes Skript ist: **Erweitert > ... öffnen**. Danach **1. Einrichten** nochmal klicken.
6. Im Blatt **Einstellungen** deine IBAN und die Links der Belegordner eintragen. Unterordner werden nicht durchsucht, sie brauchen einen eigenen Link.

## Benutzen

1. **EÜR > 2. Belege einlesen**. Kommt die Meldung, dass es noch mehr gibt, einfach nochmal klicken.
2. Im Blatt **Belege** jede Zeile mit dem Original vergleichen und ausfüllen:
   - **Zahltag**: Tag der Abbuchung oder des Geldeingangs laut Konto, nicht das Rechnungsdatum.
   - **Betrag brutto**: der volle Betrag mit Mehrwertsteuer.
   - **Betrieblich %**: 100 bei rein betrieblich, sonst dein Anteil. Rein privat: Art `Ignorieren`.
   - **Geprüft**: `ja`, wenn alles stimmt.
   - Geschäftsessen: Kategorie `63`. Die App zählt davon 70 %, der Rest steht unter **Bitte prüfen**. Anlass und Teilnehmer müssen auf dem Beleg stehen.
   - Fehlt eine Rechnung in Drive, trag sie einfach in die nächste freie Zeile ein.
3. Im Blatt **Fahrten** jede betriebliche Fahrt mit dem Privatauto eintragen (0,30 € je Kilometer). Tanken und Reparaturen zählen dann nicht extra.
4. **EÜR > 3. EÜR berechnen**. Die Spalte **Fehlt noch** zeigt offene Angaben, das Blatt **EÜR** zeigt Zeilen, Kennzahlen und Hinweise.
5. **EÜR > 4. Kopien sortieren** legt den Ordner `EÜR 2025` mit Kopien der geprüften Belege an. Originale bleiben, wo sie sind.

Die Zahlen trägst du selbst in ELSTER ein. Die App schickt nichts ans Finanzamt.

## Was die App nicht kann

- Abschreibung für Geräte über 800 € netto, Geschenke, Verpflegungspauschalen, Homeoffice, Löhne, eigenes Betriebsauto
- Entnahmen und Einlagen (Zeilen 106 und 107)
- andere Jahre als 2025 und Regelbesteuerung mit Umsatzsteuer

Sie ersetzt keine Steuerberatung.

## Test

```bash
node --test euer/test.js
```
