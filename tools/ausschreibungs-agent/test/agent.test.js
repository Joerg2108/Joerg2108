import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bewerte, istRelevant, istAbgelaufen } from '../src/lib/score.js';
import { parseTed } from '../src/sources/ted.js';
import { parseFeed } from '../src/sources/rss.js';
import { parseLinks } from '../src/sources/html.js';
import { enthaelt, findeFrist } from '../src/lib/text.js';

const profil = JSON.parse(readFileSync(new URL('../config/profil.json', import.meta.url)));
const fix = (n) => readFileSync(new URL(`./fixtures/${n}`, import.meta.url), 'utf8');
const q = { name: 'test' };

test('TED: Kunst-am-Bau-Stahlskulptur wird erkannt, Reinigung nicht', () => {
  const [a, b] = parseTed(JSON.parse(fix('ted.json')), q).map((i) => bewerte(i, profil));
  assert.ok(istRelevant(a, profil), `Score ${a.score}`);
  assert.equal(a.frist, '2027-01-15');
  assert.ok(a.treffer.some((t) => t.gruppe === 'service'), 'Wartung/Fundament zählt als Service-Bonus');
  assert.ok(!istRelevant(b, profil), `Score ${b.score}`);
});

test('RSS: Wandbild relevant, Gerüstbau/WDVS nicht', () => {
  const [a, b] = parseFeed(fix('feed.xml'), q).map((i) => bewerte(i, profil));
  assert.ok(istRelevant(a, profil));
  assert.equal(a.frist, '2027-02-28');
  assert.ok(!istRelevant(b, profil));
});

test('HTML: nur sinnvolle Links, Treffer per Profil', () => {
  const items = parseLinks(fix('seite.html'), 'https://example.org/liste', q);
  assert.equal(items.length, 2); // Nav (<12 Zeichen) und mailto fliegen raus
  const [a, b] = items.map((i) => bewerte(i, profil));
  assert.equal(a.url, 'https://example.org/wettbewerb/12');
  assert.ok(istRelevant(a, profil));
  assert.ok(!istRelevant(b, profil));
});

test('Service-Begriffe allein (Hausmeister-Wartung) lösen nichts aus', () => {
  const r = bewerte({ quelle: 'x', titel: 'Wartung und Pflege der Heizungsanlage', url: 'u' }, profil);
  assert.ok(!istRelevant(r, profil));
});

test('Hilfsfunktionen', () => {
  assert.ok(enthaelt('großes mural am haus', 'mural'));
  assert.ok(!enthaelt('rommuralien', 'mural'));
  assert.ok(enthaelt('edelstahlskulpturen', 'skulptur'));
  assert.equal(findeFrist('Angebotsfrist: 05.03.2027, 12 Uhr'), '2027-03-05');
});

test('Schrottkunst-Figuren (wie das ARCOS-Exposé) werden erkannt', () => {
  const a = bewerte({ quelle: 'x', titel: 'Schrottkunstfiguren als Wahrzeichen für Fachmarktzentrum gesucht', beschreibung: 'Figur aus Altmetall in Rostoptik, Aufstellung und Pflege', url: 'u' }, profil);
  assert.ok(istRelevant(a, profil), `Score ${a.score}`);
  const k = bewerte({ quelle: 'x', titel: 'Konfiguration der Software-Umgebung', url: 'u2' }, profil);
  assert.ok(!istRelevant(k, profil), 'Konfiguration darf nicht als Figur zählen');
});

test('Abgelaufene Fristen werden aussortiert (Freiberg-Fall 2022)', () => {
  const alt = bewerte({ quelle: 'x', titel: 'Skulpturenpfad Silberstadtweg Wettbewerb', beschreibung: 'Bewerbungsfrist 15.05.2022', url: 'u' }, profil);
  assert.ok(istRelevant(alt, profil));
  assert.equal(alt.frist, '2022-05-15');
  assert.ok(istAbgelaufen(alt, '2026-12-01'));
  assert.ok(!istAbgelaufen({ frist: '2027-03-31' }, '2026-12-01'));
  assert.ok(!istAbgelaufen({ frist: null }, '2026-12-01'));
});

test('Fristen: österreichisches "Jänner" und ausgeschriebene Monate', () => {
  assert.equal(findeFrist('Einreichfrist 15. Jänner 2027'), '2027-01-15');
  assert.equal(findeFrist('Bewerbungsfrist: 3. März 2027, 12 Uhr'), '2027-03-03');
  assert.equal(findeFrist('Deadline 30.11.2026'), '2026-11-30');
  assert.equal(findeFrist('keine Angabe'), null);
});

test('Warnungen: Schweiz-Sitz, Gebühr, nur auf Einladung', () => {
  const r = bewerte({ quelle: 'x', titel: 'Kunst und Bau Schulhaus – nichtoffener Wettbewerb', beschreibung: 'Teilnahmeberechtigt sind Künstler mit Sitz in der Schweiz. Teilnahmegebühr 50 CHF.', url: 'u' }, profil);
  assert.equal(r.warnungen.length, 3, r.warnungen.join('|'));
  const ok = bewerte({ quelle: 'x', titel: 'Offener Wettbewerb Kunst am Bau Rathaus', url: 'u2' }, profil);
  assert.equal(ok.warnungen.length, 0);
});

test('TED-Länderfilter für DE+AT wird eingesetzt', async () => {
  const { holeTed } = await import('../src/sources/ted.js');
  let body;
  const orig = globalThis.fetch;
  globalThis.fetch = async (u, o) => { body = JSON.parse(o.body); return new Response('{"notices":[]}', { status: 200 }); };
  await holeTed({ name: 't', laender: ['DEU', 'AUT'], abfragen: ['{{LAENDER}} AND publication-date>={{VON}}'] });
  globalThis.fetch = orig;
  assert.match(body.query, /^buyer-country IN \(DEU AUT\) AND publication-date>=\d{8}$/);
});
