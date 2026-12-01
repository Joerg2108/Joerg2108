const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const sortiere = (items) => [...items].sort((a, b) => b.score - a.score);

export function alsMarkdown(items, meta) {
  const warn = (meta.fehler || []).length
    ? `\n> ⚠️ **${meta.fehler.length} Quelle(n) nicht erreichbar:** ${meta.fehler.map((f) => `${f.q} (${f.fehler})`).join('; ')}\n`
    : '';
  const kopf = `# Ausschreibungen für ${meta.kuenstler} – ${meta.datum}\n\n${items.length} neue Treffer (von ${meta.geprueft} geprüften Einträgen).\n${warn}`;
  if (!items.length) return `${kopf}\nHeute nichts Neues.\n`;
  return kopf + sortiere(items).map((i) => {
    const gr = i.treffer.filter((t) => t.gruppe !== 'negativ' && t.gruppe !== 'cpv').map((t) => t.label).join(', ');
    return [
      `\n## ${i.ki?.aktion === 'Angebot vorbereiten' ? '⭐ ' : ''}${i.titel}`,
      `- **Quelle:** ${i.quelle}${i.land ? ` (${i.land})` : ''} · **Score:** ${i.score}${i.frist ? ` · **Frist:** ${i.frist}` : ''}`,
      (i.warnungen || []).length ? `- ⚠️ **Prüfen:** ${i.warnungen.join('; ')}` : '',
      gr ? `- **Passt zu:** ${gr}` : '',
      i.ki ? `- **KI-Einschätzung (${i.ki.passt}):** ${i.ki.grund}${i.ki.hinweis ? ` _${i.ki.hinweis}_` : ''}` : '',
      `- ${i.url}`,
    ].filter(Boolean).join('\n');
  }).join('\n') + '\n';
}

export function alsHtml(items, meta) {
  const karten = sortiere(items).map((i) => `
  <article>
    <h2><a href="${esc(i.url)}">${esc(i.titel)}</a></h2>
    <p class="meta">${esc(i.quelle)}${i.land ? ` (${esc(i.land)})` : ''} · Score ${i.score}${i.frist ? ` · <strong>Frist ${esc(i.frist)}</strong>` : ''}</p>
    <p>${i.treffer.filter((t) => t.gruppe !== 'negativ' && t.gruppe !== 'cpv').map((t) => `<span class="tag">${esc(t.label)}</span>`).join(' ')}</p>
    ${(i.warnungen || []).length ? `<p class="ki">⚠️ ${i.warnungen.map(esc).join('; ')}</p>` : ''}
    ${i.ki ? `<p class="ki"><strong>${esc(i.ki.aktion)}</strong> (${esc(i.ki.passt)}): ${esc(i.ki.grund)}</p>` : ''}
  </article>`).join('');
  return `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ausschreibungen ${esc(meta.datum)}</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:760px;margin:2rem auto;padding:0 1rem;color:#222}
article{border:1px solid #ddd;border-radius:8px;padding:.8rem 1rem;margin:1rem 0}h2{font-size:1.05rem;margin:.2rem 0}
.meta{color:#666;font-size:.9rem;margin:.2rem 0}.tag{background:#eef;border-radius:4px;padding:1px 6px;font-size:.8rem}.ki{background:#fffbe6;padding:.4rem .6rem;border-radius:6px}</style>
<h1>Ausschreibungen für ${esc(meta.kuenstler)}</h1><p>${items.length} neue Treffer am ${esc(meta.datum)}.</p>${(meta.fehler || []).length ? `<p class="ki">⚠️ Nicht erreichbar: ${meta.fehler.map((f) => esc(f.q)).join(', ')}</p>` : ''}${karten || '<p>Heute nichts Neues.</p>'}</html>`;
}
