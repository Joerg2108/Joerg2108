// Gemeinsame Logik für Express-Server und Netlify-Function: Validierung + Mails
const nodemailer = require('nodemailer');

const OWNER_EMAIL = process.env.OWNER_EMAIL || '';
const MAIL_FROM = process.env.MAIL_FROM || 'Wildnis Tours and Safaris <hallo@wtsafaris.de>';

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
      'Bis bald,\nWiebke Thomsen\nWildnis Tours and Safaris · wtsafaris.de',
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

module.exports = { validate, sendMails };
