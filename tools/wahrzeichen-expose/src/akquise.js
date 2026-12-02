// Brief-Generator für die Direktakquise: CSV mit Leads -> pro Lead ein Anschreiben (PDF/HTML).
// Reine Funktionen (csv, text) sind exportiert und getestet.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
/** Kurzname eines Objekts: alles vor ':' bzw. vor einer Klammer. */
export const kurz = (o = '') => o.split(':')[0].replace(/\s*\(.*$/, '').trim();
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Semikolon-CSV mit optionalen "Anführungszeichen" (inkl. "" als Escape). */
export function parseCsv(text, sep = ';') {
  const rows = []; let row = [], f = '', q = false;
  const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"' && s[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true;
    else if (c === sep) { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(f); f = ''; if (row.some((x) => x !== '')) rows.push(row); row = []; }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f); if (row.some((x) => x !== '')) rows.push(row); }
  const [kopf, ...daten] = rows;
  return daten.map((r) => Object.fromEntries(kopf.map((k, i) => [k.trim(), (r[i] ?? '').trim()])));
}

const TEXTE = {
  center: (l, cfg) => [
    `jedes Center braucht etwas, das man nicht verwechselt und von dem Besucher ein Foto machen. Für das ${kurz(l.objekt)} in ${l.ort} stelle ich mir ein solches Wahrzeichen vor: eine ca. 3 m hohe Figur aus Altmetall und ausgedienten Maschinenteilen, handgeschweißt als Unikat, mit einer Geschichte, die zu Ihrem Standort gehört.`,
    `Mein Ansatz für Ihr Haus: ${l.regionalbezug}`,
    `Zu meinen Arbeiten zählen u. a. ${cfg.referenzen.slice(0, 3).join(', ')}: Kunst, die Besucher anzieht und zu dem Ort gehört, an dem sie steht.`,
    cfg.preisorientierung,
    `${cfg.skizzeAngebot} Gern komme ich auch für ein kurzes Gespräch vorbei. Ein Anruf oder eine Nachricht genügt.`,
  ],
  wohnung: (l, cfg) => [
    `Wandbilder und Figuren geben einem Quartier ein Gesicht, mit dem sich die Bewohner identifizieren. Als Künstler aus Borna gestalte ich Fassaden, Innenräume und Skulpturen aus Stahl, einschließlich Errichtung sowie Pflege und Wartung.`,
    `Für ${kurz(l.objekt)} (${l.ort}) denke ich an Folgendes: ${l.regionalbezug}`,
    `Referenzen aus der Region: ${cfg.referenzen.join('; ')}.`,
    cfg.preisorientierung,
    `Gern stelle ich Ihnen meine Arbeit in einem kurzen Gespräch oder bei einem Termin vor Ort vor. ${cfg.skizzeAngebot} Ein Anruf oder eine Nachricht genügt.`,
  ],
  zentrale: (l, cfg) => [
    `Standorte wie die Ihrer Center konkurrieren um Aufmerksamkeit. Ich schlage Ihnen deshalb kein einzelnes Kunstwerk vor, sondern eine Serie: Je Standort eine ca. 3 m hohe Figur aus Altmetall und ausgedienten Maschinenteilen, handgeschweißt als Unikat. Die gemeinsame Handschrift macht Ihre Häuser als Familie erkennbar, und jede Figur erzählt die Geschichte ihres Ortes, damit jedes Haus sein eigenes Wahrzeichen bekommt.`,
    `Als Einstieg schlage ich einen Pilotstandort vor: ${l.regionalbezug}`,
    `Zu meinen Arbeiten zählen u. a. ${cfg.referenzen.slice(0, 3).join(', ')}: Kunst, die Besucher anzieht und zu dem Ort gehört, an dem sie steht.`,
    `${cfg.preisorientierung} ${cfg.rahmenangebot}`,
    `${cfg.skizzeAngebot} Gern stelle ich das Konzept auch persönlich vor. Die Kontaktdaten der Center-Teams vor Ort reichen Sie bei Interesse gern weiter. Ein Anruf oder eine Nachricht genügt.`,
  ],
  kommune: (l, cfg) => [
    `ich bin bildender Künstler aus Borna und realisiere Skulpturen aus Stahl und Wandbilder im öffentlichen Raum, einschließlich Errichtung sowie Pflege und Wartung.`,
    `Für ${kurz(l.objekt)} (${l.ort}) schlage ich vor: ${l.regionalbezug}`,
    `Referenzen: ${cfg.referenzen.join('; ')}.`,
    `Gern stelle ich Ihnen meine Arbeit vor. Ein Anruf oder eine Nachricht genügt.`,
  ],
};

/** Gibt { ok, grund, absaetze } zurück. Ohne Adresse oder Regionalbezug wird nicht gerendert (außer im Entwurfsmodus). */
export function bauePost(lead, cfg, { entwurf = false } = {}) {
  const fehlt = [];
  if (!lead.anschrift) fehlt.push('Anschrift (aus Impressum eintragen)');
  if (!lead.regionalbezug) fehlt.push('Regionalbezug (eigene Idee für diesen Standort)');
  if (fehlt.length && !entwurf) return { ok: false, grund: `fehlt: ${fehlt.join(', ')}` };
  const l = { ...lead, anschrift: lead.anschrift || '[Anschrift laut Impressum]', regionalbezug: lead.regionalbezug || '[Regionalbezug ergänzen]' };
  const vorlage = TEXTE[l.typ] || TEXTE.kommune;
  return { ok: true, markiert: fehlt.length > 0, absaetze: vorlage(l, cfg).filter(Boolean), lead: l };
}

function briefHtml(post, absender, cfg, datum) {
  const l = post.lead;
  const mark = (t) => esc(t).replace(/\[([^\]]+)\]/g, '<mark>[$1]</mark>');
  return `<section class="page"><div class="balken"></div>
    <div class="rueck">${esc(absender.rueckzeile)}</div>
    <div class="adr"><div class="empf"><strong>${mark(l.betreiber.replace(/\s*\(.*\)/, ''))}</strong><br>${mark(l.zielfunktion)}<br>${l.anschrift.split(',').map((x) => mark(x.trim())).join('<br>')}</div>
      <div class="absender"><strong>${esc(absender.name)}</strong><br>${esc(absender.zeile1)}<br>${esc(absender.strasse)}<br>${esc(absender.ort)}<br>Tel. ${esc(absender.telefon)}<br>${esc(absender.email)}</div></div>
    <p class="ort-datum">Borna, ${datum}</p>
    <h2 class="betreff">${l.typ === 'zentrale' ? 'Eine Wahrzeichen-Serie für Ihre Standorte' : `Ein Wahrzeichen für ${mark(kurz(l.objekt))}`}</h2>
    <p>Sehr geehrte Damen und Herren,</p>
    ${post.absaetze.map((a) => `<p>${mark(a)}</p>`).join('')}
    <p>Mit freundlichen Grüßen</p><p class="sig">${esc(absender.name)}</p>
    <p class="klein">Anlage: ${esc(l.typ === 'zentrale' ? cfg.anlageSerie : cfg.anlage)}</p>
    <p class="klein dsgvo">${esc(cfg.datenschutz)}</p>
    <footer><span>${esc(absender.rueckzeile)}</span><span>USt-IdNr. ${esc(absender.ustid)}</span></footer></section>`;
}

/** Filter: --land=SN,TH  --gruppe=MEC  --typ=zentrale  --prio=1  --max=10. Ergebnis nach Priorität, dann ID sortiert. */
export function filtere(leads, argv) {
  const opt = (n) => argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
  const lander = opt('land')?.toUpperCase().split(',');
  const gruppen = opt('gruppe')?.toLowerCase().split(',');
  const typen = opt('typ')?.toLowerCase().split(',');
  const prio = opt('prio');
  const max = Number(opt('max')) || Infinity;
  return leads
    .filter((l) => !lander || lander.some((x) => l.land.toUpperCase().split('/').includes(x)))
    .filter((l) => !gruppen || gruppen.includes((l.gruppe || '').toLowerCase()))
    .filter((l) => !typen || typen.includes(l.typ))
    .filter((l) => !prio || l.prio === prio)
    .sort((a, b) => Number(a.prio) - Number(b.prio) || Number(a.id) - Number(b.id))
    .slice(0, max);
}

export function uebersicht(leads) {
  const zaehle = (f) => Object.entries(leads.reduce((m, l) => ((m[f(l) || '–'] = (m[f(l) || '–'] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`).join('  ·  ');
  console.log(`\n${leads.length} Leads`);
  console.log(`Bundesland: ${zaehle((l) => l.land)}`);
  console.log(`Priorität:  ${zaehle((l) => `Prio ${l.prio}`)}`);
  console.log(`Gruppe:     ${zaehle((l) => l.gruppe)}`);
  console.log(`Status:     ${zaehle((l) => l.status)}\n`);
}

function serieHtml(absender, cfg) {
  return `<section class="page"><div class="balken"></div>
    <h1>Wahrzeichen-Serie</h1><div class="linie"><i></i><span>Konzeptblatt · ${esc(absender.name)}</span></div>
    <p>Ein Wahrzeichen pro Standort, eine gemeinsame Handschrift: So läuft es ab.</p>
    <h3>SO LÄUFT ES AB</h3>
    <ol class="schritte">${cfg.serieSchritte.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
    <h3>ECKDATEN JE FIGUR</h3>
    <table class="sb">${Object.entries(cfg.eckdaten).map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table>
    <h3>REFERENZEN</h3>
    <ul>${cfg.referenzen.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
    <p class="klein" style="margin-top:6mm">Angaben als Orientierung. Maße, Gewicht und Details können als handgefertigtes Unikat künstlerisch bedingt abweichen. Ein verbindliches Angebot folgt nach Abstimmung des Standorts.</p>
    <footer><span>${esc(absender.rueckzeile)}</span><span>USt-IdNr. ${esc(absender.ustid)}</span></footer></section>`;
}

export async function main(argv) {
  const entwurf = argv.includes('--entwurf');
  const alle = argv.includes('--alle');
  const lokal = join(ROOT, 'akquise/leads.local.csv');
  const quelle = argv.find((a) => a.endsWith('.csv')) || (existsSync(lokal) ? lokal : join(ROOT, 'akquise/leads.csv'));
  const gesamt = parseCsv(readFileSync(quelle, 'utf8'));
  if (argv.includes('--uebersicht')) { uebersicht(gesamt); return; }
  const leads = filtere(gesamt, argv);
  const cfg = JSON.parse(readFileSync(join(ROOT, 'config/akquise.json'), 'utf8'));
  const absender = JSON.parse(readFileSync(join(ROOT, 'config/absender.json'), 'utf8'));
  const datum = new Date().toISOString().slice(0, 10).split('-').reverse().join('.');
  console.log(`Leads: ${leads.length} von ${gesamt.length} (Filter) aus ${quelle}`);

  const sektionen = [], uebersprungen = [];
  for (const lead of leads) {
    if (!alle && !['neu', ''].includes(lead.status)) { uebersprungen.push(`#${lead.id} ${lead.objekt}: Status "${lead.status}"`); continue; }
    const p = bauePost(lead, cfg, { entwurf });
    if (!p.ok) { uebersprungen.push(`#${lead.id} ${lead.objekt.slice(0, 50)}: ${p.grund}`); continue; }
    sektionen.push(briefHtml(p, absender, cfg, datum));
    if (lead.typ === 'zentrale') sektionen.push(serieHtml(absender, cfg));
  }
  console.log(`Briefe erzeugt: ${sektionen.length}, übersprungen: ${uebersprungen.length}`);
  uebersprungen.forEach((u) => console.log(`  – ${u}`));
  if (!sektionen.length) { console.log('\nTipp: In akquise/leads.csv Spalten "anschrift" und "regionalbezug" ausfüllen (Kopie als leads.local.csv), oder mit --entwurf Platzhalter-Briefe ansehen.'); return; }

  const css = readFileSync(join(ROOT, 'src/expose.css'), 'utf8') + 'mark{background:#fff3a3;padding:0 1mm} ol.schritte{padding-left:6mm;margin:0} ol.schritte li{margin-bottom:2.4mm;font-size:10.4pt} table.sb td{font-size:9.6pt} .dsgvo{margin-top:6mm} .page{padding-top:16mm} p{margin-bottom:3mm}';
  mkdirSync(join(ROOT, 'out'), { recursive: true });
  const name = `Akquisebriefe_${new Date().toISOString().slice(0, 10)}${entwurf ? '_ENTWURF' : ''}`;
  const htmlPfad = join(ROOT, 'out', `${name}.html`);
  writeFileSync(htmlPfad, `<!doctype html><html lang="de"><meta charset="utf-8"><title>${name}</title><style>${css}</style><body>${sektionen.join('')}</body></html>`);
  console.log(`HTML: ${htmlPfad}`);
  try {
    const { chromium } = createRequire(import.meta.url)('playwright');
    const b = await chromium.launch(); const pg = await b.newPage();
    await pg.goto(pathToFileURL(htmlPfad).href);
    await pg.pdf({ path: htmlPfad.replace('.html', '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
    await b.close(); console.log(`PDF:  ${htmlPfad.replace('.html', '.pdf')}  (eine Seite pro Brief)`);
  } catch { console.log('PDF nicht erzeugt (Playwright fehlt). HTML im Browser öffnen → Drucken → Als PDF.'); }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await main(process.argv.slice(2));
