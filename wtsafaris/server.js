// WT Safaris: statische Landingpage + Kontakt-API (Speichern + Bestätigungsmail)
const path = require('node:path');
const fs = require('node:fs');
const express = require('express');
const helmet = require('helmet');
const nodemailer = require('nodemailer');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const SUBMISSIONS = path.join(DATA_DIR, 'submissions.jsonl');
const OWNER_EMAIL = process.env.OWNER_EMAIL || '';
const MAIL_FROM = process.env.MAIL_FROM || 'WT Safaris <hallo@wtsafaris.de>';

fs.mkdirSync(DATA_DIR, { recursive: true });

const mailer = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === '1',
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    })
  : null;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\d\s/-]{6,30}$/;

function validate(b) {
  const v = {
    name: String(b.name || '').trim(),
    email: String(b.email || '').trim().toLowerCase(),
    phone: String(b.phone || '').trim(),
    message: String(b.message || '').trim(),
    consent: b.consent === true || b.consent === 'on',
  };
  const errors = {};
  if (v.name.length < 2 || v.name.length > 100) errors.name = 'Bitte gib deinen Namen an.';
  if (!EMAIL_RE.test(v.email) || v.email.length > 200) errors.email = 'Bitte gib eine gültige E-Mail-Adresse an.';
  if (v.phone && !PHONE_RE.test(v.phone)) errors.phone = 'Bitte prüfe deine Telefonnummer.';
  if (v.message.length < 10 || v.message.length > 3000) errors.message = 'Erzähl uns in ein paar Sätzen von deiner Reiseidee (mind. 10 Zeichen).';
  if (!v.consent) errors.consent = 'Bitte stimme der Verarbeitung deiner Angaben zu.';
  return { v, errors };
}

// shortcut: Rate-Limit im Speicher, gilt pro Instanz; bei mehreren Instanzen auf Redis o. Ä. umstellen
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

async function sendMails(entry) {
  if (!mailer) return false;
  const firstName = entry.name.split(' ')[0];
  await mailer.sendMail({
    from: MAIL_FROM,
    to: entry.email,
    subject: 'Deine Safari-Anfrage ist angekommen',
    text:
      `Hallo ${firstName},\n\n` +
      'danke für deine Nachricht! Ich melde mich innerhalb von 24 Stunden (werktags) persönlich bei dir, ' +
      'um einen Termin für dein kostenloses Erstgespräch zu finden.\n\n' +
      `Deine Nachricht:\n${entry.message}\n\n` +
      'Bis bald,\nWiebke Thomsen\nWT Safaris · wtsafaris.de',
  });
  if (OWNER_EMAIL) {
    await mailer.sendMail({
      from: MAIL_FROM,
      to: OWNER_EMAIL,
      replyTo: entry.email,
      subject: `Neue Anfrage: ${entry.name}`,
      html: `<p><b>${esc(entry.name)}</b> &lt;${esc(entry.email)}&gt; ${esc(entry.phone)}</p><p>${esc(entry.message).replace(/\n/g, '<br>')}</p>`,
    });
  }
  return true;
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
  app.listen(port, () => console.log(`WT Safaris läuft auf http://localhost:${port}${mailer ? '' : ' (ohne SMTP: keine Mails)'}`));
}

module.exports = { app, validate, SUBMISSIONS };
