'use strict';
// node --test euer/test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');

const g = {};
vm.runInNewContext(fs.readFileSync(`${__dirname}/Code.gs`, 'utf8') + '\nObject.assign(g, { liesText, fehlt, berechne });', { g });
const IBAN = 'DE02120300000000202051';
const lies = (t) => g.liesText(t, IBAN);

test('Beträge aus typischen Belegen', () => {
  const faelle = [
    ['Rechnungsnummer 11 2222 3333 4444 Grundpreise 19 % 99,90 € Rechnungsbetrag 100,08 € (davon 19 %) buchen wir am 15.05.2025 ab', 100.08],
    ['Nettopreis: EUR 2.000,00 MwSt (19%): EUR 380,00 Rechnungsbetrag: EUR 2.380,00', 2380],
    ['TOTAL / GESAMTBETRAG : 100,00 INVOICE TOTAL / RECHNUNGSGESAMTBETRAG EUR : 119,00', 119],
    ['KUNDENBELEG SUMME € 40.02 Bar € 40.02', 40.02],
    ['Rechnung Gesamtbetrag (EUR): 12,34', 12.34],
    ['Rechnung Zahlbetrag 10,00 € Zahlbetrag 12,00 €', ''],
    ['INVOICE Amount due $20.00', ''],
  ];
  for (const [text, soll] of faelle) assert.strictEqual(lies(text).betrag, soll, text);
});

test('Eigene Rechnung, Rechnungsnummer und Hinweise', () => {
  const eigene = lies('RECHNUNG ANGEBOT NR. 2025_099_001 ERGEBNIS 1.234,56 € IBAN: DE02 1203 0000 0000 2020 51');
  assert.deepStrictEqual({ ...eigene }, { art: 'Einnahme', betrag: 1234.56, nr: '2025_099_001', hinweis: '' });
  assert.strictEqual(lies('Rechnungsnummer 11 2222 3333 4444 x').nr, '11222233334444');
  assert.strictEqual(lies('Rechnungsnummer: Zahlungsart: 5').nr, '');
  assert.match(lies('INVOICE Amount due $20.00').hinweis, /Fremdwährung/);
  assert.match(lies('Rechnungsbetrag 5,00 € buchen wir am 15.05.2025 ab').hinweis, /15\.05\.2025/);
});

const beleg = (x) => ({ zeile: 2, geprueft: 'ja', art: 'Ausgabe', kategorie: '43 Telefon und Internet', zahltag: '2025-06-01', betrag: 100, anteil: 100, nr: '', ...x });

test('Fehlende Angaben werden nie ersetzt', () => {
  assert.strictEqual(g.fehlt(beleg({ geprueft: '', kategorie: '', zahltag: '', betrag: '', anteil: '' })), 'Kategorie, Zahltag, Betrag, Betrieblich %, Geprüft');
  assert.strictEqual(g.fehlt(beleg({ anteil: 0 })), '');
  const e = g.berechne([beleg({ anteil: '' })], [{ zeile: 2, datum: '2025-01-01', ziel: 'A nach B', zweck: '', km: 10 }]);
  assert.strictEqual(e.ausgaben, 0);
  assert.strictEqual(e.offen, 2);
});

test('EÜR rechnet brutto, mit Anteil, nach Zahltag', () => {
  const e = g.berechne([
    beleg({ art: 'Einnahme', kategorie: '', anteil: '', betrag: 1000.1, nr: 'R1' }),
    beleg({ zeile: 3, art: 'Einnahme', kategorie: '', anteil: '', betrag: 500, nr: 'R1' }),
    beleg({ zeile: 4, art: 'Einnahme', kategorie: '', anteil: '', betrag: 999, zahltag: '2026-01-05' }),
    beleg({ zeile: 5, betrag: 100.08, anteil: 50 }),
    beleg({ zeile: 6, kategorie: '51 Arbeitsmittel', betrag: 900 }),
    beleg({ zeile: 7, zahltag: '2026-01-05' }),
    beleg({ zeile: 8, art: 'Ignorieren', betrag: '' }),
  ], [{ zeile: 2, datum: '2025-08-10', ziel: 'A nach B', zweck: 'Kunde', km: 42 }]);
  assert.strictEqual(e.einnahmen, 150010);
  assert.strictEqual(e.ausgaben, 5004 + 90000 + 1260);
  assert.strictEqual(e.gewinn, 150010 - 96264);
  assert.strictEqual(e.offen, 0);
  assert.deepStrictEqual([...e.zeilen].map((z) => z.zeile + ':' + z.kz), ['43:280', '51:229', '71:147']);
  const w = e.warnungen.join('\n');
  for (const t of ['Zeile 3: Rechnungsnummer R1', 'Zeile 4: Nicht gezählt', 'Zeile 6: Über 800', 'Zeile 7: Regelmäßige', 'Zeile 7: Nicht gezählt']) assert.ok(w.includes(t), t);
});

test('Bewirtung zählt zu 70 %, der Rest steht nur im Hinweis', () => {
  const e = g.berechne([beleg({ kategorie: '63 Bewirtung von Geschäftspartnern (70 % zählen)', betrag: 80.35 })], []);
  assert.strictEqual(e.ausgaben, 5625);
  assert.match(e.warnungen.join('\n'), /Kennzahl 165\): 24,10 €/);
});
