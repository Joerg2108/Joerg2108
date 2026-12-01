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

// Abgabefrist grob aus dem Text ziehen: "Frist ... 15.01.2027"
export function findeFrist(text = '') {
  const m = /(?:frist|abgabe|einreichung|angebotsfrist|bewerbungsschluss|bis(?:\s+zum)?)[^0-9]{0,40}(\d{1,2})\.(\d{1,2})\.(\d{4})/i.exec(text);
  if (!m) return null;
  const [, d, mo, y] = m;
  return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`;
}
