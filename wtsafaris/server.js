// Wildnis Tours and Safaris: statische Landingpage + Kontakt-API (Speichern + Bestätigungsmail)
const path = require('node:path');
const fs = require('node:fs');
const express = require('express');
const helmet = require('helmet');
const { validate, sendMails } = require('./lib/contact');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const SUBMISSIONS = path.join(DATA_DIR, 'submissions.jsonl');

fs.mkdirSync(DATA_DIR, { recursive: true });

// shortcut: Rate-Limit im Speicher, gilt pro Instanz; bei mehreren Instanzen auf Redis o. Ä. umstellen
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const app = express();
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));
app.use(helmet({ contentSecurityPolicy: { directives: { 'img-src': ["'self'", 'data:'] } } }));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '7d', extensions: ['html'] }));

app.get('/healthz', (_req, res) => res.send('ok'));

app.post('/api/contact', express.json({ limit: '16kb' }), async (req, res) => {
  const body = req.body || {};
  if (body.website) return res.json({ ok: true }); // Honeypot: Bots bekommen ein stilles "ok"
  if (rateLimited(req.ip)) return res.status(429).json({ ok: false, error: 'Zu viele Anfragen. Bitte versuch es später erneut.' });

  const { v, errors } = validate(body);
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, errors });

  const entry = { ...v, createdAt: new Date().toISOString() };
  try {
    await fs.promises.appendFile(SUBMISSIONS, JSON.stringify(entry) + '\n');
  } catch (err) {
    console.error('Speichern fehlgeschlagen', err);
    return res.status(500).json({ ok: false, error: 'Deine Nachricht konnte nicht gespeichert werden. Bitte schreib uns direkt per E-Mail.' });
  }
  // Mailversand darf die bereits gespeicherte Anfrage nicht scheitern lassen
  const mailed = await sendMails(entry).catch((err) => (console.error('Mailversand fehlgeschlagen', err), false));
  res.json({ ok: true, mailed });
});

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => console.log(`Wildnis Tours and Safaris läuft auf http://localhost:${port}${process.env.SMTP_HOST ? '' : ' (ohne SMTP: keine Mails)'}`));
}

module.exports = { app, validate, SUBMISSIONS };
