// Benachrichtigung per ntfy.sh (Push aufs Handy) und/oder beliebigen Webhook (Slack, Discord, Make …).
// Beides optional über Umgebungsvariablen: NTFY_TOPIC, WEBHOOK_URL
export async function benachrichtige(items, md) {
  if (!items.length) return;
  const top = [...items].sort((a, b) => b.score - a.score).slice(0, 5);
  const kurz = `${items.length} neue Ausschreibung(en):\n` + top.map((i) => `• ${i.titel}${i.frist ? ` (bis ${i.frist})` : ''}`).join('\n');
  if (process.env.NTFY_TOPIC) {
    await fetch(`https://ntfy.sh/${encodeURIComponent(process.env.NTFY_TOPIC)}`, {
      method: 'POST', headers: { Title: 'Neue Ausschreibungen', Click: top[0].url }, body: kurz,
    }).catch((e) => console.warn('ntfy fehlgeschlagen:', e.message));
  }
  if (process.env.WEBHOOK_URL) {
    await fetch(process.env.WEBHOOK_URL, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: kurz, content: kurz, markdown: md }),
    }).catch((e) => console.warn('Webhook fehlgeschlagen:', e.message));
  }
}
