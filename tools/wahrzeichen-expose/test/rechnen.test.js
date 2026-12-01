import test from 'node:test';
import assert from 'node:assert/strict';
import { berechne, nettoVon } from '../src/rechnen.js';

const basis = (extra = {}) => ({
  figuren: [{ name: 'A', preisBrutto: 22500, mwst: 7 }, { name: 'B', preisBrutto: 22500, mwst: 7 }],
  zahlung: [{ label: '1', faellig: 'x', prozent: 50 }, { label: '2', faellig: 'y', prozent: 25 }, { label: '3', faellig: 'z', prozent: 25 }],
  ...extra,
});

test('Rechnung stimmt mit dem ARCOS-Angebot überein (45.000 € brutto @7 %)', () => {
  const r = berechne(basis());
  assert.equal(nettoVon(22500, 7), 21028.04);
  assert.equal(r.summe.netto, 42056.07);
  assert.equal(r.summe.ust, 2943.93);
  assert.equal(r.summe.brutto, 45000);
  assert.deepEqual(r.zahlungen.map((z) => z.betrag), [22500, 11250, 11250]);
  assert.deepEqual(r.zahlungen.map((z) => z.stand), [50, 75, 100]);
});

test('Optionale Zusatzleistung (Wartung 19 %) zählt nicht in die Summe', () => {
  const r = berechne(basis({ zusatzleistungen: [{ name: 'Wartung', brutto: 590, mwst: 19, optional: true }] }));
  assert.equal(r.summe.brutto, 45000);
  assert.equal(r.zeilen.find((z) => z.optional).netto, 495.8);
});

test('Gemischte Steuersätze werden getrennt ausgewiesen', () => {
  const r = berechne(basis({ zusatzleistungen: [{ name: 'Montage', brutto: 1190, mwst: 19 }] }));
  assert.deepEqual(r.proSatz.map((p) => p.satz), [7, 19]);
  assert.equal(r.proSatz[1].netto, 1000);
  assert.equal(r.summe.brutto, 46190);
});

test('Zahlungsplan ungleich 100 % wirft Fehler; Rundungsrest landet in der letzten Rate', () => {
  assert.throws(() => berechne(basis({ zahlung: [{ label: 'a', faellig: 'b', prozent: 60 }] })), /100/);
  const r = berechne({ figuren: [{ name: 'A', preisBrutto: 100.01, mwst: 7 }], zahlung: [{ label: 'a', faellig: 'a', prozent: 33 }, { label: 'b', faellig: 'b', prozent: 33 }, { label: 'c', faellig: 'c', prozent: 34 }] });
  assert.equal(Math.round(r.zahlungen.reduce((a, z) => a + z.betrag, 0) * 100) / 100, 100.01);
});
