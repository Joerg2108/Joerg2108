import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bewerte, istRelevant } from '../src/lib/score.js';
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
