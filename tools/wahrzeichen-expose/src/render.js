import { readFileSync, existsSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { berechne } from './rechnen.js';

const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const euro = (n) => `${n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const datum = (iso) => (iso ? iso.split('-').reverse().join('.') : '');
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

export function render(projekt, absender, basis) {
  const r = berechne(projekt);
  const fehlend = [];
  const bild = (pfad, titel, extra = '') => {
    const abs = pfad && resolve(basis, pfad);
    if (abs && existsSync(abs) && MIME[extname(abs).toLowerCase()]) {
      return `<img class="bild ${extra}" src="data:${MIME[extname(abs).toLowerCase()]};base64,${readFileSync(abs).toString('base64')}" alt="${esc(titel)}">`;
    }
    fehlend.push(titel);
    return `<div class="bild platzhalter ${extra}"><span>Bild hier einfügen<br><small>${esc(titel)}</small></span></div>`;
  };

  let seite = 0;
  const footer = () => `<footer><span>${esc(absender.rueckzeile.replace(/ · Am .*/, ''))} · ${esc(absender.strasse)} · ${esc(absender.ort)} · ${esc(absender.telefon)} · ${esc(absender.email)}</span><span>Seite ${seite}</span></footer>`;
  const page = (inhalt, { cover = false } = {}) => { seite += 1; return `<section class="page ${cover ? 'cover' : ''}">${cover ? '' : '<div class="balken"></div>'}${inhalt}${cover ? '' : footer()}</section>`; };
  const h1 = (t, sub) => `<h1>${esc(t)}</h1><div class="linie"><i></i>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;

  const k = projekt.kunde;
  const seiten = [];

  // 1 Cover
  seiten.push(page(`
    <div class="balken"></div>
    <div class="cover-in">
      <div class="kopf">${esc(projekt.kopfzeile || 'EXPOSÉ & ANGEBOT')}</div>
      <h1 class="titel">${esc(projekt.titel).replace(/ &amp; /, ' <span class="und">&amp;</span><br>')}</h1>
      <p class="untertitel">${esc(projekt.untertitel)}</p>
      <div class="cover-bilder">${(projekt.coverBilder?.length ? projekt.coverBilder : ['', '']).map((b, i) => bild(b, `Cover-Visualisierung ${i + 1}`, 'hoch')).join('')}</div>
      <div class="cover-fuss"><div><strong>${esc(absender.name)} · ${esc(absender.zeile1)} ${esc(absender.ort.replace(/^\d+ /, ''))}</strong><br>für ${esc(k.firma)}</div><div class="rechts">${datum(projekt.datum)}${projekt.abgabefrist ? `<br>Abgabefrist: ${datum(projekt.abgabefrist)}` : ''}</div></div>
    </div>`, { cover: true }));

  // 2 Anschreiben
  seiten.push(page(`
    <div class="rueck">${esc(absender.rueckzeile)}</div>
    <div class="adr"><div class="empf"><strong>${esc(k.firma)}</strong><br>${esc(k.ansprechpartner)}<br>${esc(k.strasse)}<br>${esc(k.ort)}</div>
      <div class="absender"><strong>${esc(absender.name)}</strong><br>${esc(absender.zeile1)}<br>${esc(absender.strasse)}<br>${esc(absender.ort)}<br>Tel. ${esc(absender.telefon)}<br>${esc(absender.email)}<br>USt-IdNr. ${esc(absender.ustid)}</div></div>
    <p class="ort-datum">${esc(absender.ort.replace(/^\d+ /, ''))}, ${datum(projekt.datum)}</p>
    <h2 class="betreff">${esc(projekt.betreff)}</h2><p class="betr-sub">${esc(projekt.betreffUnterzeile || '')}</p>
    <p>${esc(k.anrede)},</p>
    ${projekt.anschreiben.map((a) => `<p>${esc(a)}</p>`).join('')}
    <p>Auf den folgenden Seiten finden Sie ${projekt.originalzeichnungen?.length ? 'meine Originalzeichnungen, ' : ''}die Werkzeichnungen und Visualisierungen${projekt.farbigeAlternative?.aktiv ? ', eine farbige Alternative' : ''}, den Leistungsumfang mit Angebot sowie eine Auswahl meiner realisierten Arbeiten im öffentlichen Raum.</p>
    <p>Für Rückfragen oder ein persönliches Gespräch – gern auch vor Ort oder in meiner Kunstfabrik in Borna – stehe ich Ihnen jederzeit zur Verfügung.</p>
    <p>Mit freundlichen Grüßen</p><p class="sig">${esc(absender.name)}</p>`));

  // 3 Originalzeichnungen
  if (projekt.originalzeichnungen?.length) {
    seiten.push(page(`${h1('Die Originalzeichnungen', 'Tusche auf Papier · ' + absender.name)}
      <p>Am Anfang jeder Figur steht die Zeichnung von Hand. Die Originalentwürfe zeigen die künstlerische Idee in ihrer ursprünglichen Form. Sie bilden zusammen mit Ihren Vorlagen die Grundlage für die Werkzeichnungen und die Ausführung in Stahl.</p>
      <div class="zwei">${projekt.originalzeichnungen.map((o) => `<figure>${bild(o.bild, o.unterschrift, 'hoch')}<figcaption>${esc(o.unterschrift)}</figcaption></figure>`).join('')}</div>`));
  }

  // Figuren
  for (const f of projekt.figuren) {
    const sb = { ...(projekt.standard?.steckbrief || {}), ...(f.steckbrief || {}) };
    seiten.push(page(`${h1(f.name, f.untertitel)}
      <div class="steck-raster">
        <figure>${bild(f.werkzeichnung, `Werkzeichnung ${f.name}`, 'hoch')}<figcaption>Werkzeichnung</figcaption></figure>
        <div><h3>STECKBRIEF</h3><table class="sb">${Object.entries(sb).map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table>
        <h3>MOTIVE &amp; DETAILS</h3><ul>${(f.motive || []).map((m) => `<li>${esc(m)}</li>`).join('')}</ul></div>
      </div>
      <h2 class="idee">Die Idee</h2><p>${esc(f.idee)}</p>`));
    const [haupt, ...rest] = f.visualisierungen?.length ? f.visualisierungen : ['', '', '', ''];
    seiten.push(page(`${h1(f.name, `${projekt.stil || 'Rostoptik'} auf ca. 1 m Betonsockel · vorne, hinten, links, rechts`)}
      <div class="vis"><div class="haupt">${bild(haupt, `Hauptansicht ${f.name}`, 'voll')}</div><div class="neben">${['Rückansicht', 'Seitenansicht links', 'Seitenansicht rechts'].map((t, i) => bild(rest[i], `${t} ${f.name}`, 'voll')).join('')}</div></div>
      <p class="bu">Links: Hauptansicht · rechts von oben: Rückansicht, Seitenansicht links, Seitenansicht rechts · Visualisierung zur Veranschaulichung</p>`));
  }

  // Farbig
  if (projekt.farbigeAlternative?.aktiv) {
    const fa = projekt.farbigeAlternative;
    seiten.push(page(`${h1('Alternative: farbige Fassung', 'auf Wunsch · im typischen Fischer-Art-Stil')}
      <p>${esc(fa.text)}</p>
      <div class="zwei">${(fa.bilder?.length ? fa.bilder : ['', '']).map((b, i) => `<figure>${bild(b, `Farbige Fassung ${i + 1}`, 'hoch')}<figcaption>Entwurfsidee „${esc(projekt.figuren[i]?.name || '')}“, farbig</figcaption></figure>`).join('')}</div>
      <p class="preis-hinweis">${esc(fa.preisHinweis || 'Preis für die farbige Fassung auf Anfrage')}</p>`));
  }

  // Leistungsumfang & Angebot
  const fest = r.zeilen.filter((z) => !z.optional), opt = r.zeilen.filter((z) => z.optional);
  const mw = (s) => `${s} % MwSt.`;
  seiten.push(page(`${h1('Leistungsumfang & Angebot')}
    <h3 class="orange">Im Angebot enthalten</h3>
    <ul class="punkte"><li>Künstlerischer Entwurf und Ausarbeitung der Figuren nach Ihren Vorlagen, mit künstlerischer Freiheit und Interpretation</li>
    <li>Herstellung als Unikate aus Stahl, Altmetall und Maschinenteilen in geschweißter Konstruktion</li>
    <li>Oberfläche in ${esc(projekt.stil || 'Schrott- und Rostoptik')}</li>
    ${projekt.figuren.map((f) => `<li>${esc(f.name)}: ${esc(f.steckbrief?.Höhe || projekt.standard?.steckbrief?.Höhe || '')}, ${esc(f.steckbrief?.Gewicht || projekt.standard?.steckbrief?.Gewicht || '')}</li>`).join('')}
    <li>Anlieferung an den Aufstellungsort</li></ul>
    <h3 class="orange">Bauseits</h3><ul class="punkte grau">${(projekt.bauseits || []).map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
    <h3 class="orange">Preise</h3>
    <table class="preise"><thead><tr><th>Pos.</th><th>Leistung</th><th class="r">Menge</th><th class="r">Netto</th><th class="r">Brutto (inkl. ${[...new Set(fest.map((z) => z.mwst))].join(' / ')} % MwSt.)</th></tr></thead><tbody>
    ${fest.map((z, i) => `<tr><td>${i + 1}</td><td><strong>${esc(z.name)}</strong><br><small>${esc(z.beschreibung)}</small></td><td class="r">${z.menge} Stk.</td><td class="r">${euro(z.netto)}</td><td class="r">${euro(z.bruttoGesamt)}</td></tr>`).join('')}</tbody></table>
    <table class="summen"><tr><td>Summe netto</td><td class="r">${euro(r.summe.netto)}</td></tr>
    ${r.proSatz.map((p) => `<tr><td>zzgl. ${p.satz} % Mehrwertsteuer</td><td class="r">${euro(p.ust)}</td></tr>`).join('')}
    <tr class="gesamt"><td>Gesamtsumme brutto</td><td class="r">${euro(r.summe.brutto)}</td></tr></table>
    ${opt.length ? `<h3 class="orange">Optional</h3><table class="preise opt"><tbody>${opt.map((z) => `<tr><td><strong>${esc(z.name)}</strong><br><small>${esc(z.beschreibung)}</small></td><td class="r">${euro(z.bruttoGesamt)} brutto${z.einheit ? `<br><small>${esc(z.einheit)} (${mw(z.mwst)})</small>` : ''}</td></tr>`).join('')}</tbody></table>` : ''}
    <p class="klein">Preis je Figur inkl. ${projekt.figuren[0]?.mwst ?? 7} % MwSt. (ermäßigter Steuersatz für die Lieferung von Kunstgegenständen durch den Urheber, § 12 Abs. 2 UStG) · USt-IdNr. ${esc(absender.ustid)}${projekt.gueltigBis ? ` · Angebot gültig bis ${datum(projekt.gueltigBis)}` : ''}</p>
    <p class="klein">${esc(projekt.hinweisKunst || '')}</p>`));

  // Termine & Zahlung
  const W = projekt.lieferzeitWochen || 8, z = r.zahlungen;
  const pos = z.length === 3 ? [0, 66, 100] : z.map((_, i) => (i / Math.max(z.length - 1, 1)) * 100);
  const wochen = z.length === 3 ? [0, Math.round(W * 0.75), W] : z.map((_, i) => Math.round((i / Math.max(z.length - 1, 1)) * W));
  seiten.push(page(`${h1('Termine & Zahlung')}
    <h3 class="orange">Lieferzeit</h3><p><strong>${W} Wochen nach Auftragserteilung</strong>, inklusive Anlieferung an den Aufstellungsort.</p>
    <div class="zeit"><div class="strecke"></div>${z.map((p, i) => `<div class="punkt" style="left:${pos[i]}%"><b></b><small class="w">${i === 0 ? 'Woche 0' : `${i === z.length - 1 ? '' : 'ca. '}Woche ${wochen[i]}`}</small><strong>${esc(p.faellig.replace(/\s*\(.*\)/, ''))}</strong><em>${esc(p.label)} ${p.prozent} %</em></div>`).join('')}</div>
    <h3 class="orange">Zahlungsplan</h3>
    <table class="preise"><thead><tr><th>Zahlungsplan</th><th>fällig bei</th><th class="r">Anteil</th><th class="r">Betrag brutto</th></tr></thead><tbody>
    ${z.map((p) => `<tr><td>${esc(p.label)}</td><td>${esc(p.faellig)} (Zahlungsstand dann ${p.stand} %)</td><td class="r">${p.prozent} %</td><td class="r">${euro(p.betrag)}</td></tr>`).join('')}</tbody></table>
    ${projekt.terminHinweis ? `<div class="hinweis"><h3>Wichtig für Ihre Terminplanung: Fundament &amp; Betonsockel</h3><p>${esc(projekt.terminHinweis)}</p></div>` : ''}`));

  // Referenzen
  seiten.push(page(`${h1('Referenzen')}
    <p>Eine Auswahl realisierter Arbeiten von ${esc(absender.name)} im öffentlichen und halböffentlichen Raum:</p>
    <div class="refs">${absender.referenzen.map(([a, b]) => `<div><strong>${esc(a)}</strong><br><small>${esc(b)}</small></div>`).join('')}</div>
    <hr><h3 class="orange">Kontakt</h3>
    <table class="kontakt"><tr><td>Künstler</td><td>${esc(absender.name)}</td></tr><tr><td>Atelier</td><td>${esc(absender.zeile1)}, ${esc(absender.strasse)}, ${esc(absender.ort)}</td></tr><tr><td>Telefon</td><td>${esc(absender.telefon)}</td></tr><tr><td>E-Mail</td><td>${esc(absender.email)}</td></tr><tr><td>USt-IdNr.</td><td>${esc(absender.ustid)}</td></tr></table>
    <p>${esc(projekt.schlusssatz || '')}</p>`));

  const css = readFileSync(new URL('./expose.css', import.meta.url), 'utf8');
  return { html: `<!doctype html><html lang="de"><meta charset="utf-8"><title>${esc(projekt.titel)} – Exposé</title><style>${css}</style><body>${seiten.join('')}</body></html>`, fehlend, rechnung: r };
}
