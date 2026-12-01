// Textnormalisierung: Kleinbuchstaben, HTML-Reste raus, Leerraum glätten.
export function norm(s = '') {
  return String(s)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&auml;/g, 'ä').replace(/&ouml;/g, 'ö').replace(/&uuml;/g, 'ü').replace(/&szlig;/g, 'ß')
    .replace(/&Auml;/g, 'Ä').replace(/&Ouml;/g, 'Ö').replace(/&Uuml;/g, 'Ü')
    .replace(/\s+/g, ' ')
    .trim();
}

export const lower = (s) => norm(s).toLowerCase();

// Kurze Begriffe (<=5 Zeichen) nur am Wortanfang matchen ("mural" ja, "kunstmural"-Unsinn egal),
// längere Begriffe als Teilstring, damit Komposita wie "Edelstahlskulpturen" greifen.
export function enthaelt(text, begriff) {
  const b = begriff.toLowerCase();
  if (b.length <= 5) {
    const esc = b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?<![a-zäöüß])${esc}`, 'i').test(text);
  }
  return text.includes(b);
}

const MONATE = { januar: 1, jänner: 1, jaenner: 1, februar: 2, feber: 2, märz: 3, maerz: 3, april: 4, mai: 5, juni: 6, juli: 7, august: 8, september: 9, oktober: 10, november: 11, dezember: 12 };
const pad = (n) => String(n).padStart(2, '0');

// Abgabefrist grob aus dem Text ziehen. Versteht "15.01.2027" ebenso wie "15. Jänner 2027" (AT) / "15. Januar 2027".
export function findeFrist(text = '') {
  const kw = '(?:frist|abgabe|einreichung|einreichfrist|angebotsfrist|bewerbungsschluss|bewerbungsfrist|deadline|bis(?:\\s+zum)?|endet am)';
  let m = new RegExp(`${kw}[^0-9]{0,40}(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})`, 'i').exec(text);
  if (m) return `${m[3]}-${pad(m[2])}-${pad(m[1])}`;
  m = new RegExp(`${kw}[^0-9]{0,40}(\\d{1,2})\\.?\\s*(${Object.keys(MONATE).join('|')})\\s+(\\d{4})`, 'i').exec(text);
  if (m) return `${m[3]}-${pad(MONATE[m[2].toLowerCase()])}-${pad(m[1])}`;
  return null;
}
