// Kontakt-API auf Netlify: validieren, in Netlify Blobs (EU) speichern, Bestätigungsmail senden
import { getStore } from '@netlify/blobs';
import contact from '../../lib/contact.js';
// Statischer Import, damit der Bundler nodemailer ins Function-Paket aufnimmt (require in lib/ allein reicht nicht)
import 'nodemailer';

const { validate, sendMails } = contact;
// Region bei jedem Zugriff angeben, sonst landen/suchen die Daten in us-east-2
const store = () => getStore({ name: 'submissions', region: 'eu-central-1', consistency: 'strong' });

export default async (req) => {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: 'Ungültige Anfrage.' }, { status: 400 });
  }
  if (body.website) return Response.json({ ok: true }); // Honeypot

  const { v, errors } = validate(body);
  if (Object.keys(errors).length) return Response.json({ ok: false, errors }, { status: 422 });

  const entry = { ...v, createdAt: new Date().toISOString() };
  try {
    await store().setJSON(`${entry.createdAt}-${crypto.randomUUID().slice(0, 8)}`, entry);
  } catch (err) {
    console.error('Speichern fehlgeschlagen', err);
    return Response.json({ ok: false, error: 'Deine Nachricht konnte nicht gespeichert werden. Bitte schreib uns direkt per E-Mail.' }, { status: 500 });
  }
  const mailed = await sendMails(entry).catch((err) => (console.error('Mailversand fehlgeschlagen', err), false));
  return Response.json({ ok: true, mailed });
};

export const config = {
  path: '/api/contact',
  method: 'POST',
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
