import { lower, enthaelt, findeFrist } from './text.js';

// Hinweise, die vor der Bewerbung geprüft werden müssen (v. a. bei CH/AT-Verfahren).
const WARNUNGEN = [
  [/(wohnsitz|sitz|niederlassung|wohnhaft)[^.]{0,40}(in der )?schweiz|schweizer (staatsangeh|bürger)|im kanton [a-zäöü]+ (wohnhaft|ansässig)/, 'Teilnahme evtl. nur mit Sitz/Wohnsitz in der Schweiz'],
  [/(wohnsitz|sitz|niederlassung)[^.]{0,40}österreich/, 'Teilnahme evtl. nur mit Sitz in Österreich'],
  [/(teilnahmegebühr|bearbeitungsgebühr|anmeldegebühr|einreichgebühr)/, 'Gebühr für die Teilnahme'],
  [/(nicht offen|nichtoffen|auf einladung|geladener wettbewerb|einladungswettbewerb)/, 'Verfahren evtl. nur auf Einladung'],
];

/**
 * Bewertet einen Fund gegen das Profil.
 * Treffer im Titel zählen doppelt. Die Gruppe "service" (Errichtung/Pflege/Wartung)
 * zählt nur, wenn mindestens eine Kerngruppe getroffen hat – sonst käme jede Hausmeister-
 * Ausschreibung durch.
 */
export function bewerte(item, profil) {
  const titel = lower(item.titel);
  const volltext = lower(`${item.titel} ${item.beschreibung || ''}`);
  const treffer = [];
  let score = 0;
  const kernGetroffen = new Set();

  for (const [key, g] of Object.entries(profil.gruppen)) {
    if (g.nurMitKern) continue;
    const hits = g.begriffe.filter((b) => enthaelt(volltext, b));
    if (!hits.length) continue;
    const imTitel = hits.some((b) => enthaelt(titel, b));
    score += g.gewicht * (imTitel ? 2 : 1) + Math.min(hits.length - 1, 2) * 0.5;
    kernGetroffen.add(key);
    treffer.push({ gruppe: key, label: g.label, begriffe: hits });
  }

  for (const [key, g] of Object.entries(profil.gruppen)) {
    if (!g.nurMitKern) continue;
    if (!kernGetroffen.size) continue;
    const hits = g.begriffe.filter((b) => enthaelt(volltext, b));
    if (!hits.length) continue;
    score += g.gewicht * Math.min(hits.length, 3);
    treffer.push({ gruppe: key, label: g.label, begriffe: hits });
  }

  const neg = profil.negativ.begriffe.filter((b) => enthaelt(volltext, b));
  if (neg.length) {
    score += profil.negativ.gewicht * Math.min(neg.length, 2);
    treffer.push({ gruppe: 'negativ', label: 'Störbegriffe', begriffe: neg });
  }

  const cpvs = item.cpv || [];
  if (cpvs.some((c) => profil.cpvPraefixe.some((p) => String(c).startsWith(p)))) {
    score += profil.cpvBonus;
    treffer.push({ gruppe: 'cpv', label: 'CPV-Code passt', begriffe: cpvs });
  }

  const regionen = profil.regionen?.bevorzugt || [];
  if (regionen.some((r) => volltext.includes(r.toLowerCase()))) score += 1;

  const warnungen = WARNUNGEN.filter(([re]) => re.test(volltext)).map(([, t]) => t);

  return {
    ...item,
    warnungen,
    score: Math.round(score * 10) / 10,
    treffer,
    frist: item.frist || findeFrist(`${item.titel} ${item.beschreibung || ''}`),
  };
}

export const istRelevant = (b, profil) => b.score >= profil.minScore;

/** Abgelaufene Fristen aussortieren (z. B. alte PDF-Ausschreibungen von 2022, die noch verlinkt sind). */
export const istAbgelaufen = (b, heute = new Date().toISOString().slice(0, 10)) => Boolean(b.frist && b.frist < heute);
