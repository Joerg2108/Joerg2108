#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { render, euro } from './render.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const eingabe = process.argv[2];
if (!eingabe) {
  console.error('Aufruf: node src/generate.js projekte/<kunde>.json\n(Vorlage: beispiel/beispiel-projekt.json nach projekte/ kopieren und anpassen)');
  process.exit(2);
}
const pfad = resolve(eingabe);
const projekt = JSON.parse(readFileSync(pfad, 'utf8'));
const absender = JSON.parse(readFileSync(join(ROOT, 'config/absender.json'), 'utf8'));
const { html, fehlend, rechnung } = render(projekt, absender, dirname(pfad));

const name = `Expose_${(projekt.kunde.firma || 'Kunde').replace(/[^\wäöüÄÖÜß]+/g, '_').slice(0, 40)}_${projekt.datum}`;
mkdirSync(join(ROOT, 'out'), { recursive: true });
const htmlPfad = join(ROOT, 'out', `${name}.html`);
writeFileSync(htmlPfad, html);
console.log(`HTML:  ${htmlPfad}`);
console.log(`Summe: ${euro(rechnung.summe.brutto)} brutto (${euro(rechnung.summe.netto)} netto)`);
rechnung.zahlungen.forEach((z) => console.log(`  ${z.label}: ${euro(z.betrag)} (${z.prozent} %)`));
if (fehlend.length) console.warn(`\n⚠ ${fehlend.length} Bild(er) fehlen (Platzhalter im PDF):\n  - ${fehlend.join('\n  - ')}`);

// PDF über Playwright/Chromium (optional). Ohne Playwright: HTML im Browser öffnen -> Drucken -> Als PDF speichern.
try {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch();
  const seite = await browser.newPage();
  await seite.goto(pathToFileURL(htmlPfad).href);
  const pdfPfad = join(ROOT, 'out', `${name}.pdf`);
  await seite.pdf({ path: pdfPfad, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log(`PDF:   ${pdfPfad}`);
} catch (e) {
  console.warn(`\nPDF nicht erzeugt (${e.code === 'MODULE_NOT_FOUND' ? 'Playwright fehlt: npm i playwright && npx playwright install chromium' : e.message}).\nÖffne die HTML-Datei im Browser → Drucken → "Als PDF speichern" (Hintergrundgrafiken aktivieren).`);
}
