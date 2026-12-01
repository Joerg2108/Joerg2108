// Optionale KI-Nachbewertung (nur aktiv, wenn ANTHROPIC_API_KEY gesetzt ist).
// Das Keyword-Scoring sortiert grob vor, Claude liest dann Titel/Beschreibung und sagt in
// zwei Sätzen, ob die Ausschreibung wirklich zu Michael Fischer Art passt.
const MODELL = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';

const SYSTEM = `Du prüfst Ausschreibungen für den Künstler "Michael Fischer Art".
Sein Angebot: Kunst am Bau, Fassaden-/Hausbemalung (Wandbilder), Innenraum-Bemalung, Stahlskulpturen
inklusive Errichtung, Pflege und Wartung. Antworte NUR mit JSON:
{"passt":"ja|vielleicht|nein","grund":"max. 2 Sätze, deutsch","aktion":"Angebot vorbereiten|Beobachten|Ignorieren","hinweis":"Frist/Teilnahmebedingungen/Besonderheiten oder leer"}
Der Künstler sitzt in Borna (Sachsen, Deutschland). Prüfe, ob er teilnehmen darf (Sitz/Wohnsitz/Land, offenes vs. geladenes Verfahren) und ob Gebühren anfallen; nenne das im Feld hinweis.\nReine Handwerks-Malerarbeiten, Reinigung oder Bauleistungen ohne künstlerischen Anteil: "nein".`;

export async function kiPruefung(item) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: AbortSignal.timeout(30000),
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: MODELL, max_tokens: 300, system: SYSTEM,
        messages: [{ role: 'user', content: `Titel: ${item.titel}\nQuelle: ${item.quelle}\nBeschreibung: ${(item.beschreibung || '').slice(0, 1500)}\nFrist: ${item.frist || 'unbekannt'}\nURL: ${item.url}` }],
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const txt = (await res.json()).content?.[0]?.text || '';
    return JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1));
  } catch (e) {
    console.warn(`  KI-Prüfung übersprungen (${e.message})`);
    return null;
  }
}
