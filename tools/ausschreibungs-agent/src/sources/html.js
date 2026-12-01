import { holeText } from '../lib/http.js';
import { norm } from '../lib/text.js';

/** Zieht alle Links (Text + URL) aus einer Seite. Bewertung/Filter passiert danach zentral per Profil. */
export function parseLinks(html, basisUrl, quelle) {
  const out = new Map();
  const re = /<a\s[^>]*href=["']([^"'#][^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html))) {
    const text = norm(m[2]);
    if (text.length < 12) continue; // Navigations-Krümel raus
    let url;
    try { url = new URL(m[1], basisUrl).href; } catch { continue; }
    if (/^(mailto|tel|javascript):/i.test(url)) continue;
    if (!out.has(url)) out.set(url, { quelle: quelle.name, titel: text, url, beschreibung: '' });
  }
  return [...out.values()];
}

export async function holeHtml(quelle) {
  const out = [];
  for (const url of quelle.urls || []) out.push(...parseLinks(await holeText(url), url, quelle));
  return out;
}
