// Fischer-Art: Countdown, Lieferzeit, fixierte Kaufleiste, „Passt dazu“ im Warenkorb.
(() => {
  const pad = (n) => String(n).padStart(2, '0');

  // Countdown bis zu einem festen Enddatum. Nach Ablauf wird der Block entfernt – kein Neustart.
  function initCountdowns(root = document) {
    root.querySelectorAll('[data-fa-countdown]:not([data-ready])').forEach((el) => {
      el.dataset.ready = '1';
      const end = Number(el.dataset.faCountdown) * 1000;
      const parts = ['d', 'h', 'm', 's'].map((k) => el.querySelector(`[data-${k}]`));
      const tick = () => {
        const left = end - Date.now();
        if (left <= 0) {
          clearInterval(timer);
          el.remove();
          return;
        }
        const s = Math.floor(left / 1000);
        [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((v, i) => {
          parts[i].textContent = i === 0 ? v : pad(v);
        });
      };
      const timer = setInterval(tick, 1000);
      tick();
    });
  }

  // Werktage (Mo–Fr) addieren. Feiertage werden nicht berücksichtigt.
  function addWorkdays(date, days) {
    const d = new Date(date);
    while (days > 0) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) days--;
    }
    return d;
  }

  function initDelivery(root = document) {
    root.querySelectorAll('[data-fa-delivery]').forEach((el) => {
      const now = new Date();
      let start = new Date(now);
      const weekend = now.getDay() === 0 || now.getDay() === 6;
      // Nach Bestellschluss oder am Wochenende zählt der Versand ab dem nächsten Werktag.
      if (weekend || now.getHours() >= Number(el.dataset.cutoff)) start = addWorkdays(now, 1);
      const fmt = new Intl.DateTimeFormat(document.documentElement.lang || 'de', { weekday: 'short', day: 'numeric', month: 'numeric' });
      const from = addWorkdays(start, Number(el.dataset.min));
      const to = addWorkdays(start, Number(el.dataset.max));
      el.textContent = el.dataset.text.replace('[von]', fmt.format(from)).replace('[bis]', fmt.format(to));
    });
  }

  function initSticky() {
    const bar = document.querySelector('[data-fa-sticky]');
    const mainBtn = document.querySelector('.product-form__submit[name="add"]');
    if (!bar || !mainBtn) return;
    bar.hidden = false;
    new IntersectionObserver(([e]) => {
      const show = !e.isIntersecting && e.boundingClientRect.top < 0;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', String(!show));
      bar.querySelector('button').tabIndex = show ? 0 : -1;
    }).observe(mainBtn);
    bar.querySelector('[data-fa-sticky-btn]').addEventListener('click', () => {
      const btn = document.querySelector('.product-form__submit[name="add"]');
      if (btn && !btn.disabled) btn.click();
      else btn?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    // Preis der gewählten Variante übernehmen (Dawn-Ereignis).
    if (typeof subscribe === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
      subscribe(PUB_SUB_EVENTS.variantChange, ({ data }) => {
        const target = bar.querySelector('[data-fa-sticky-price]');
        const currency = window.Shopify?.currency?.active;
        if (target && currency && Number.isFinite(data?.variant?.price)) {
          target.textContent = new Intl.NumberFormat(document.documentElement.lang || 'de', {
            style: 'currency',
            currency,
          }).format(data.variant.price / 100);
        }
      });
    }
  }

  // „Passt dazu“: Artikel per AJAX in den Warenkorb, Warenkorb-Drawer neu zeichnen.
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-fa-add]');
    if (!btn) return;
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    const drawer = document.querySelector('cart-drawer');
    try {
      const res = await fetch(`${window.routes?.cart_add_url || '/cart/add'}.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          items: [{ id: Number(btn.dataset.faAdd), quantity: 1 }],
          sections: drawer ? 'cart-drawer,cart-icon-bubble' : undefined,
          sections_url: window.location.pathname,
        }),
      });
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      if (drawer && data.sections) drawer.renderContents({ id: data.items?.[0]?.id, sections: data.sections });
      else window.location.href = window.routes?.cart_url || '/cart';
    } catch {
      btn.disabled = false;
      btn.removeAttribute('aria-busy');
    }
  });

  const init = () => {
    initCountdowns();
    initDelivery();
    initSticky();
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
  document.addEventListener('shopify:section:load', (e) => {
    initCountdowns(e.target);
    initDelivery(e.target);
  });
})();
