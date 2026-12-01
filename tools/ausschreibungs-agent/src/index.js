#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { HOLER } from './sources/index.js';
import { bewerte, istRelevant, istAbgelaufen } from './lib/score.js';
import { Store } from './lib/store.js';
import { kiPruefung } from './lib/llm.js';
import { alsMarkdown, alsHtml } from './lib/report.js';
import { benachrichtige } from './lib/notify.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const lies = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const args = new Set(process.argv.slice(2));
const CHECK = args.has('--check'), DRY = args.has('--dry');

const profil = lies('config/profil.json');
const { quellen } = lies('config/quellen.json');
const store = new Store(join(ROOT, 'data/gesehen.json'));
const datum = new Date().toISOString().slice(0, 10);

let geprueft = 0;
const neu = [];
const status = [];

for (const q of quellen.filter((x) => x.enabled)) {
  try {
    const roh = await HOLER[q.typ](q, { tageZurueck: profil.maxAgeDays });
    const bewertet = roh.map((i) => bewerte({ land: q.land, ...i }, profil));
    const relevant = bewertet.filter((b) => istRelevant(b, profil) && !istAbgelaufen(b, datum));
    geprueft += roh.length;
    status.push({ q: q.name, ok: true, roh: roh.length, relevant: relevant.length });
    for (const r of relevant) if (store.istNeu(r)) neu.push(r);
  } catch (e) {
    status.push({ q: q.name, ok: false, fehler: e.message });
  }
}

// Doppelte (gleiche URL aus mehreren Abfragen) entfernen
const eindeutig = [...new Map(neu.map((i) => [i.url || i.titel, i])).values()];

if (!CHECK) for (const i of eindeutig) i.ki = await kiPruefung(i);
const final = eindeutig.filter((i) => i.ki?.passt !== 'nein');

console.log('\nQuellen-Status:');
for (const s of status) console.log(s.ok ? `  ✓ ${s.q}: ${s.roh} Einträge, ${s.relevant} relevant` : `  ✗ ${s.q}: ${s.fehler}`);
if (CHECK) process.exit(status.some((s) => !s.ok) ? 1 : 0);

const fehler = status.filter((s) => !s.ok);
const meta = { kuenstler: profil.kuenstler, datum, geprueft, fehler };
const md = alsMarkdown(final, meta);
console.log(`\n${final.length} neue relevante Treffer.\n`);

if (!DRY) {
  mkdirSync(join(ROOT, 'out'), { recursive: true });
  writeFileSync(join(ROOT, 'out', `ausschreibungen-${datum}.md`), md);
  writeFileSync(join(ROOT, 'out', `ausschreibungen-${datum}.html`), alsHtml(final, meta));
  writeFileSync(join(ROOT, 'out', 'letzter-lauf.md'), md);
  for (const i of eindeutig) store.merke(i); // auch KI-"nein" merken, damit sie nicht täglich wiederkommen
  store.speichern();
  await benachrichtige(final, md);
  // Alles ausgefallen? Dann Lauf als fehlgeschlagen markieren, damit CI/GitHub dich warnt.
  if (fehler.length === status.length && status.length) process.exitCode = 1;
} else {
  console.log(md);
}
