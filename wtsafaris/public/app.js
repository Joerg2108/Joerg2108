// Wildnis Tours and Safaris · Interaktionen (ohne Abhängigkeiten)
document.documentElement.classList.add('js');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Texte je Seitensprache (<html lang>), Deutsch als Standard
const T = {
  de: { open: 'Menü öffnen', close: 'Menü schließen', voice: 'Stimme', name: 'Bitte gib deinen Namen an.', email: 'Bitte gib eine gültige E-Mail-Adresse an.', phone: 'Bitte prüfe deine Telefonnummer.', message: 'Erzähl uns in ein paar Sätzen von deiner Reiseidee (mind. 10 Zeichen).', consent: 'Bitte stimme der Verarbeitung deiner Angaben zu.', sent: 'Ich melde mich innerhalb von 24 Stunden persönlich bei dir. Bis dahin: Pack schon mal das Fernglas ein.', fail: 'Da ist etwas schiefgelaufen. Bitte versuch es erneut oder schreib per WhatsApp an +254 712 845397.', offline: 'Keine Verbindung. Bitte prüfe dein Internet und versuch es erneut.' },
  en: { open: 'Open menu', close: 'Close menu', voice: 'Review', name: 'Please enter your name.', email: 'Please enter a valid email address.', phone: 'Please check your phone number.', message: 'Tell us about your trip idea in a few sentences (at least 10 characters).', consent: 'Please agree to the processing of your details.', sent: 'I will get back to you personally within 24 hours. Until then: start packing your binoculars.', fail: 'Something went wrong. Please try again or message us on WhatsApp at +254 712 845397.', offline: 'No connection. Please check your internet and try again.' },
  it: { open: 'Apri menu', close: 'Chiudi menu', voice: 'Recensione', name: 'Inserisci il tuo nome.', email: 'Inserisci un indirizzo email valido.', phone: 'Controlla il tuo numero di telefono.', message: 'Raccontaci la tua idea di viaggio in poche frasi (almeno 10 caratteri).', consent: 'Acconsenti al trattamento dei tuoi dati.', sent: 'Ti rispondo personalmente entro 24 ore. Nel frattempo: prepara il binocolo.', fail: 'Qualcosa è andato storto. Riprova o scrivici su WhatsApp al +254 712 845397.', offline: 'Nessuna connessione. Controlla internet e riprova.' },
};
const LANG = document.documentElement.lang;
const t = T[LANG] || T.de;

$('#year').textContent = new Date().getFullYear();

/* Fotos fehlen (z. B. vor dem ersten Build): Illustration zeigen bzw. Bildfläche leer lassen */
$$('main img').forEach((img) => {
  const fail = () => {
    if (img.dataset.fallback) { img.removeAttribute('srcset'); img.src = img.dataset.fallback; delete img.dataset.fallback; }
    else img.parentElement.classList.add('is-missing');
  };
  if (img.complete && !img.naturalWidth) fail(); else img.addEventListener('error', fail, { once: true });
});

/* Navbar: Glas-Hintergrund beim Scrollen */
const nav = $('.nav');
const onScrollNav = () => nav.classList.toggle('is-scrolled', scrollY > 24);
addEventListener('scroll', onScrollNav, { passive: true });
onScrollNav();

/* Mobiles Menü */
const burger = $('.burger');
const menu = $('#menu');
const outside = [$('main'), $('footer')];
function setMenu(open) {
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? t.close : t.open);
  document.body.classList.toggle('menu-open', open);
  outside.forEach((el) => (el.inert = open));
  if (open) {
    menu.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
    $('a', menu).focus({ preventScroll: true });
  } else {
    menu.classList.remove('is-open');
    setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, reduced ? 0 : 700);
  }
}
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); }
});
matchMedia('(min-width: 861px)').addEventListener('change', (e) => e.matches && setMenu(false));

/* Scroll-Reveal */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
}, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
$$('.reveal').forEach((el) => io.observe(el));

/* Prozess: Linie füllt sich beim Scrollen */
const steps = $('.steps');
const stepItems = $$('.step');
let ticking = false;
function updateSteps() {
  ticking = false;
  const r = steps.getBoundingClientRect();
  const mark = innerHeight * 0.6;
  steps.style.setProperty('--progress', Math.min(1, Math.max(0, (mark - r.top) / r.height)).toFixed(3));
  stepItems.forEach((li) => li.classList.toggle('is-active', li.getBoundingClientRect().top + 28 < mark));
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateSteps); } }, { passive: true });
updateSteps();

/* Testimonial-Karussell mit Autoplay */
(() => {
  const root = $('.carousel');
  const track = $('.carousel__track', root);
  const slides = $$('.quote', track);
  const dotsWrap = $('.carousel__dots', root);
  const DELAY = 6000;
  root.style.setProperty('--autoplay', DELAY + 'ms');
  let index = 0;
  let timer = null;
  let paused = reduced;

  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', `${t.voice} ${i + 1}`);
    b.addEventListener('click', () => goTo(i));
    dotsWrap.append(b);
    return b;
  });

  function render(i) {
    index = i;
    slides.forEach((s, n) => s.classList.toggle('is-current', n === i));
    dots.forEach((d, n) => {
      d.setAttribute('aria-selected', 'false');
      d.tabIndex = n === i ? 0 : -1;
    });
    // Neustart der Fortschrittsanimation: erst im nächsten Frame aktiv setzen
    requestAnimationFrame(() => dots[i].setAttribute('aria-selected', 'true'));
    schedule();
  }
  function goTo(i) {
    const n = (i + slides.length) % slides.length;
    track.scrollTo({ left: slides[n].offsetLeft - slides[0].offsetLeft, behavior: reduced ? 'auto' : 'smooth' });
    render(n);
  }
  function schedule() {
    clearTimeout(timer);
    if (!paused) timer = setTimeout(() => goTo(index + 1), DELAY);
  }
  function setPaused(p) {
    paused = p || reduced;
    root.classList.toggle('is-paused', paused);
    schedule();
  }

  $$('[data-dir]').forEach((b) => b.addEventListener('click', () => goTo(index + Number(b.dataset.dir))));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1); }
  });
  // Manuelles Wischen: aktuelle Folie aus der Scrollposition ableiten
  let scrollEnd;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollEnd);
    scrollEnd = setTimeout(() => {
      const x = track.scrollLeft;
      const nearest = slides.reduce((best, s, n) => Math.abs(s.offsetLeft - slides[0].offsetLeft - x) < Math.abs(slides[best].offsetLeft - slides[0].offsetLeft - x) ? n : best, 0);
      if (nearest !== index) render(nearest);
    }, 120);
  }, { passive: true });
  root.addEventListener('pointerenter', () => setPaused(true));
  root.addEventListener('pointerleave', () => setPaused(false));
  root.addEventListener('focusin', () => setPaused(true));
  root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget)) setPaused(false); });
  document.addEventListener('visibilitychange', () => setPaused(document.hidden));
  // Erst laufen lassen, wenn sichtbar
  new IntersectionObserver(([en]) => setPaused(!en.isIntersecting), { threshold: 0.3 }).observe(root);
  render(0);
})();

/* FAQ: nur eine Antwort offen (Fallback für Browser ohne <details name>) */
$$('.accordion details').forEach((d, _, all) => d.addEventListener('toggle', () => {
  if (d.open) all.forEach((o) => o !== d && (o.open = false));
}));

/* Kontaktformular */
(() => {
  const form = $('#contact-form');
  const status = $('.form__status', form);
  const success = $('#form-success');
  const rules = {
    name: (v) => (v.trim().length >= 2 ? '' : t.name),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : t.email),
    phone: (v) => (!v.trim() || /^[+()\d\s/-]{6,30}$/.test(v.trim()) ? '' : t.phone),
    message: (v) => (v.trim().length >= 10 ? '' : t.message),
    consent: (_, el) => (el.checked ? '' : t.consent),
  };
  function showError(name, msg) {
    const el = form.elements[name];
    el.closest('.field').classList.toggle('has-error', !!msg);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    $(`#e-${name}`).textContent = msg || '';
  }
  const check = (name) => { const el = form.elements[name]; const msg = rules[name](el.value, el); showError(name, msg); return !msg; };

  Object.keys(rules).forEach((name) => {
    const el = form.elements[name];
    el.addEventListener('blur', () => el.value && check(name));
    el.addEventListener('input', () => el.closest('.field').classList.contains('has-error') && check(name));
    el.addEventListener('change', () => name === 'consent' && check(name));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    const invalid = Object.keys(rules).filter((n) => !check(n));
    if (invalid.length) { form.elements[invalid[0]].focus(); return; }

    const data = Object.fromEntries(new FormData(form));
    data.consent = form.elements.consent.checked;
    form.classList.add('is-loading');
    try {
      const res = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        if (!json.mailed) $('p', success).textContent = t.sent;
        form.hidden = true;
        success.hidden = false;
        success.focus();
        return;
      }
      if (json.errors) {
        Object.entries(json.errors).forEach(([n, m]) => showError(n, LANG === 'de' ? m : t[n] || m));
        form.elements[Object.keys(json.errors)[0]]?.focus();
      } else {
        status.textContent = (LANG === 'de' && json.error) || t.fail;
      }
    } catch {
      status.textContent = t.offline;
    } finally {
      form.classList.remove('is-loading');
    }
  });
})();

// Cookie-Einstellungen: Auswahl liegt in localStorage (technisch notwendig, keine Einwilligung nötig)
(() => {
  const dlg = $('#cookie');
  if (!dlg) return;
  const KEY = 'wt-consent';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const sync = (c) => { dlg.querySelector('[name=stats]').checked = !!c?.stats; dlg.querySelector('[name=media]').checked = !!c?.media; };
  dlg.addEventListener('close', () => {
    const v = dlg.returnValue;
    if (!v) return; // Escape: nichts speichern, Banner kommt beim nächsten Besuch wieder
    const all = v === 'all', none = v === 'none';
    const c = { v: 1, date: new Date().toISOString(), stats: all || (!none && dlg.querySelector('[name=stats]').checked), media: all || (!none && dlg.querySelector('[name=media]').checked) };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {}
    sync(c);
  });
  $$('[data-cookie-open]').forEach((b) => b.addEventListener('click', () => { sync(read()); dlg.returnValue = ''; dlg.show(); }));
  if (!read()) dlg.show();
})();
