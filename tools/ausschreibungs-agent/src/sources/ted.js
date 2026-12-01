import { holeJson } from '../lib/http.js';

const API = 'https://api.ted.europa.eu/v3/notices/search';
const FELDER = ['publication-number', 'notice-title', 'buyer-name', 'publication-date', 'deadline-receipt-tender-date-lot', 'classification-cpv', 'links'];

const text = (v) => {
  if (!v) return '';
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return text(v[0]);
  return text(v.deu ?? v.DEU ?? v.eng ?? v.ENG ?? Object.values(v)[0]);
};

export function parseTed(json, quelle) {
  return (json.notices || []).map((n) => {
    const nr = n['publication-number'];
    const html = n.links?.html || n.links?.htmlDirect || {};
    const url = html.DEU || html.deu || Object.values(html)[0] || `https://ted.europa.eu/de/notice/-/detail/${nr}`;
    const frist = String(text(n['deadline-receipt-tender-date-lot'])).slice(0, 10) || null;
    return {
      quelle: quelle.name,
      titel: text(n['notice-title']),
      beschreibung: `Auftraggeber: ${text(n['buyer-name'])}`,
      url, frist,
      cpv: [].concat(n['classification-cpv'] || []).map(String),
      datum: text(n['publication-date']),
    };
  }).filter((i) => i.titel);
}

export async function holeTed(quelle, { tageZurueck = 45 } = {}) {
  const von = new Date(Date.now() - tageZurueck * 864e5).toISOString().slice(0, 10).replaceAll('-', '');
  const laender = `buyer-country IN (${(quelle.laender || ['DEU']).join(' ')})`;
  const out = [];
  for (const q of quelle.abfragen) {
    const json = await holeJson(API, {
      method: 'POST',
      body: JSON.stringify({ query: q.replaceAll('{{VON}}', von).replaceAll('{{LAENDER}}', laender), fields: FELDER, page: 1, limit: 100 }),
    });
    out.push(...parseTed(json, quelle));
  }
  return out;
}
