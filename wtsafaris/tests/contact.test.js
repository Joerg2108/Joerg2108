const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'wts-'));
const { app, SUBMISSIONS } = require('../server');

test('Kontakt-API: validiert, speichert, Honeypot', async (t) => {
  const server = app.listen(0);
  t.after(() => server.close());
  const url = `http://127.0.0.1:${server.address().port}/api/contact`;
  const post = (body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

  const bad = await post({ name: 'A', email: 'nope', message: 'kurz' });
  assert.equal(bad.status, 422);
  assert.deepEqual(Object.keys((await bad.json()).errors).sort(), ['consent', 'email', 'message', 'name']);

  const ok = await post({ name: 'Julia Muster', email: 'julia@example.com', phone: '+49 40 123456', message: 'Zwei Wochen Tansania im September, bitte.', consent: true });
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { ok: true, mailed: false });
  const saved = fs.readFileSync(SUBMISSIONS, 'utf8').trim().split('\n').map(JSON.parse);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].email, 'julia@example.com');

  const bot = await post({ website: 'spam.example', name: 'x' });
  assert.equal(bot.status, 200);
  assert.equal(fs.readFileSync(SUBMISSIONS, 'utf8').trim().split('\n').length, 1);

  const page = await fetch(url.replace('/api/contact', '/impressum'));
  assert.equal(page.status, 200);
});
