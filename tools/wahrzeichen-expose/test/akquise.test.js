import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCsv, bauePost, kurz, filtere, freigabeSektionen } from '../src/akquise.js';

const cfg = JSON.parse(readFileSync(new URL('../config/akquise.json', import.meta.url)));
const leads = parseCsv(readFileSync(new URL('../akquise/leads.csv', import.meta.url), 'utf8'));

test('CSV: Quotes, Semikolon im Feld und Zeilenumbruch', () => {
  const r = parseCsv('a;b;c\n1;"x;y";"sag ""hi"""\n2;;z\n');
  assert.deepEqual(r, [{ a: '1', b: 'x;y', c: 'sag "hi"' }, { a: '2', b: '', c: 'z' }]);
});

test('Lead-Liste: vollständig, eindeutige IDs, gültige Typen, Quelle belegt', () => {
  assert.ok(leads.length >= 100, `nur ${leads.length} Leads`);
  assert.equal(new Set(leads.map((l) => l.id)).size, leads.length);
  for (const l of leads) {
    assert.ok(['center', 'wohnung', 'kommune', 'zentrale'].includes(l.typ), `Typ ${l.typ} bei #${l.id}`);
    assert.match(l.quelle_url, /^https?:\/\//, `Quelle fehlt bei #${l.id}`);
    assert.ok(l.betreiber && l.zielfunktion, `Betreiber/Zielfunktion fehlt bei #${l.id}`);
  }
});

test('Ohne Anschrift/Regionalbezug wird kein Brief erzeugt (Schutz vor Serienbrief-Blindflug)', () => {
  const p = bauePost(leads[0], cfg);
  assert.equal(p.ok, false);
  assert.match(p.grund, /Anschrift/);
  assert.match(p.grund, /Regionalbezug/);
});

test('Entwurfsmodus markiert Platzhalter; vollständiger Lead rendert ohne Platzhalter', () => {
  const e = bauePost(leads[0], cfg, { entwurf: true });
  assert.ok(e.ok && e.markiert);
  assert.ok(e.absaetze.join(' ').includes('[Regionalbezug ergänzen]'));
  const voll = bauePost({ ...leads[0], anschrift: 'Musterstr. 1, 01234 Dresden', regionalbezug: 'Eine Figur zur Geschichte des Stadtteils.' }, cfg);
  assert.ok(voll.ok && !voll.markiert);
  assert.ok(!voll.absaetze.join(' ').includes('['));
  assert.ok(voll.absaetze.join(' ').includes('22.500'), 'Preisorientierung aus config');
});

test('Wohnungsgesellschaft nutzt eigene Vorlage', () => {
  const w = leads.find((l) => l.typ === 'wohnung');
  const p = bauePost({ ...w, anschrift: 'x, 04109 Leipzig', regionalbezug: 'Wandbild am Giebel.' }, cfg);
  assert.match(p.absaetze[0], /Quartier/);
});

test('Briefe enthalten keine unbelegten Behauptungen über bestellte Aufträge', () => {
  for (const typ of ['center', 'wohnung', 'kommune', 'zentrale']) {
    const p = bauePost({ typ, objekt: 'Testobjekt', ort: 'Ort', betreiber: 'B', zielfunktion: 'Z', anschrift: 'A, 1', regionalbezug: 'Idee.' }, cfg);
    assert.ok(!/bestellt|beauftragt haben mir|zuletzt/i.test(p.absaetze.join(' ')), `Typ ${typ}`);
  }
});

test('Kurzname kürzt Objektbeschreibungen', () => {
  assert.equal(kurz('Seidnitz Center (Fachmarktzentrum, ca. 34.000 m²)'), 'Seidnitz Center');
  assert.equal(kurz('Baugenossenschaft Leipzig (BGL): KunstWANDerung Grünau'), 'Baugenossenschaft Leipzig');
  assert.equal(kurz('Riesapark'), 'Riesapark');
});

test('Bundesweite Liste: Prioritäten gültig, jede Gruppe mit Quelle, keine doppelten Objekte je Ort', () => {
  for (const l of leads) assert.ok(['1', '2', '3'].includes(l.prio), `Prio bei #${l.id}`);
  const schluessel = leads.map((l) => `${l.objekt}|${l.ort}`);
  assert.equal(new Set(schluessel).size, schluessel.length, 'Duplikate');
  const bl = new Set(leads.flatMap((l) => l.land.split('/')));
  for (const k of ['SN', 'TH', 'BY', 'NW', 'BW', 'BE', 'BB', 'MV', 'NI', 'RP', 'SH', 'ST', 'HE', 'SL', 'HB']) assert.ok(bl.has(k), `Bundesland ${k} fehlt`);
});

test('Filter nach Bundesland, Gruppe, Priorität, Maximum und Sortierung', () => {
  const sn = filtere(leads, ['--land=SN']);
  assert.ok(sn.length > 5 && sn.every((l) => l.land.split('/').includes('SN')));
  assert.ok(sn.every((l, i) => i === 0 || Number(sn[i - 1].prio) <= Number(l.prio)), 'nach Prio sortiert');
  const mec = filtere(leads, ['--gruppe=MEC']);
  assert.ok(mec.length > 50 && mec.every((l) => l.gruppe === 'MEC'));
  assert.equal(filtere(leads, ['--prio=1', '--max=3']).length, 3);
  assert.ok(filtere(leads, ['--land=SN,TH']).length > sn.length - 1);
  assert.equal(filtere(leads, ['--land=XX']).length, 0);
});

test('Zentralen-Brief: Serie statt Einzelwerk, Pilotstandort, Rahmenangebot ohne erfundene Rabatte', () => {
  const z = leads.filter((l) => l.typ === 'zentrale');
  assert.ok(z.length >= 5, `nur ${z.length} Zentralen`);
  const p = bauePost({ ...z[0], anschrift: 'Zentrale 1, 50667 Köln', regionalbezug: 'Pilotstandort Jena mit Figur zur Optik-Geschichte.' }, cfg);
  const txt = p.absaetze.join(' ');
  assert.ok(p.ok && !p.markiert);
  assert.match(txt, /Serie/);
  assert.match(txt, /Pilotstandort Jena/);
  assert.match(txt, /Rahmenangebot/);
  assert.ok(!/\d+\s?% (Rabatt|Nachlass)|Mengenrabatt/i.test(txt), 'keine erfundenen Rabatte');
});

test('Konfigurierbare Zusagen: kostenlose Skizze und Preis stehen nur dort, wo config sie nennt', () => {
  const l = { ...leads.find((x) => x.typ === 'center'), anschrift: 'A, 1', regionalbezug: 'Idee.' };
  const ohne = bauePost(l, { ...cfg, skizzeAngebot: '', preisorientierung: '' }).absaetze.join(' ');
  assert.ok(!/kostenlos|22\.500/.test(ohne));
  const mit = bauePost(l, cfg).absaetze.join(' ');
  assert.match(mit, /kostenlos/);
});

test('Filter nach Typ liefert nur Zentralen', () => {
  const z = filtere(leads, ['--typ=zentrale']);
  assert.ok(z.length >= 5 && z.every((l) => l.typ === 'zentrale'));
});

test('Freigabemappe: Checkliste mit allen Zusagen, Lead-Zahl, 4 Briefarten als MUSTER, Freigabeseite', () => {
  const absender = JSON.parse(readFileSync(new URL('../config/absender.json', import.meta.url)));
  const s = freigabeSektionen(leads, cfg, absender, '06.12.2026');
  const html = s.join('');
  assert.equal(s.length, 1 + 1 + 5 + 1, 'Cover, Übersicht, 4 Briefe + Konzeptblatt, Freigabe');
  for (const z of [cfg.skizzeAngebot, cfg.preisorientierung, cfg.rahmenangebot, cfg.datenschutz]) assert.ok(html.includes(z.replace(/&/g, '&amp;')), z.slice(0, 30));
  assert.ok(html.includes(`${leads.length} Leads`));
  assert.equal((html.match(/MUSTER · zur Freigabe/g) || []).length, 4);
  assert.match(html, /Wahrzeichen-Serie/);
  assert.match(html, /Unterschrift/);
});
