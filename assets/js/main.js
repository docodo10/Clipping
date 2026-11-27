/* WantedClips — behaviour for the page built on the Opus + Restream markup.
   The originals relied on Webflow, Swiper, GSAP and Finsweet scripts; this file
   re-creates only what the page needs (Swiper itself comes from the original bundle). */
(() => {
  'use strict';

  /* ------------------------------------------------------------------
     CONFIG — the two values to fill in to make the link box "real".
     - appUrl: once the clipping app exists, visitors who paste a link are
       sent to `${appUrl}?source=<their link>`.
     - waitlistEndpoint: until then, the early-access form POSTs
       { email, source, lang } as JSON to this URL.
     With both empty the page is in demo mode: nothing is sent anywhere
     and the dialog says so.
     ------------------------------------------------------------------ */
  const CONFIG = {
    appUrl: '',
    waitlistEndpoint: '',
  };

  const T = {
    fr: {
      title: 'WantedClips — Clipper IA pour GTA 6',
      desc: "Colle le lien de ton stream GTA 6 : l'IA repère les meilleurs moments, recadre en 9:16, ajoute les sous-titres et te sort des clips prêts pour TikTok, Shorts et Reels.",
      errEmpty: "Colle d'abord un lien",
      errInvalid: 'Lien invalide',
      errHost: 'Lien Twitch, YouTube ou Kick attendu',
      errEmail: 'Entre une adresse e-mail valide.',
      errSend: "L'envoi a échoué. Réessaie dans un instant.",
      demoNote: "Mode démo\u00a0: ce formulaire n'est pas encore relié à un service d'inscription.",
      lang: 'Français', mb: 'Mo', gb: 'Go',
      billMonth: 'Facturé chaque mois', billYear: "Facturé à l'année", billFree: 'Sans carte bancaire',
    },
    en: {
      title: 'WantedClips — AI clipper for GTA 6',
      desc: 'Paste your GTA 6 stream link: AI finds the best moments, reframes them to 9:16, adds captions and hands you clips ready for TikTok, Shorts and Reels.',
      errEmpty: 'Paste a link first',
      errInvalid: 'Invalid URL',
      errHost: 'Twitch, YouTube or Kick link expected',
      errEmail: 'Enter a valid email address.',
      errSend: 'Sending failed. Try again in a moment.',
      demoNote: "Demo mode: this form isn't connected to a sign-up service yet.",
      lang: 'English', mb: 'MB', gb: 'GB',
      billMonth: 'Billed monthly', billYear: 'Billed yearly', billFree: 'No credit card',
    },
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  // The sections taken from the third source site live in shadow roots, which keeps its
  // stylesheets and the main page's stylesheets from overriding each other.
  const shadowRoots = () => $$('.pk-host').map((h) => h.shadowRoot).filter(Boolean);
  const $$deep = (s) => [document, ...shadowRoots()].flatMap((r) => Array.from(r.querySelectorAll(s)));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EN = window.WC_EN || {};
  const FR = {};
  let lang = 'fr';

  /* ------------------------------------------------------------- i18n */
  function eachAttr(el, fn) {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const i = pair.indexOf(':');
      fn(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
    });
  }
  function captureFrench() {
    $$deep('[data-i18n]').forEach((el) => { if (!(el.dataset.i18n in FR)) FR[el.dataset.i18n] = el.innerHTML; });
    $$deep('[data-i18n-attr]').forEach((el) => eachAttr(el, (attr, key) => { if (!(key in FR)) FR[key] = el.getAttribute(attr); }));
  }
  function applyLang(next, persist) {
    lang = next === 'en' ? 'en' : 'fr';
    const dict = lang === 'en' ? EN : FR;
    document.documentElement.lang = lang;
    document.title = T[lang].title;
    const meta = $('meta[name="description"]');
    if (meta) meta.setAttribute('content', T[lang].desc);
    $$deep('[data-i18n]').forEach((el) => { const v = dict[el.dataset.i18n]; if (v != null) el.innerHTML = v; });
    $$deep('[data-i18n-attr]').forEach((el) => eachAttr(el, (attr, key) => { if (dict[key] != null) el.setAttribute(attr, dict[key]); }));
    $$('[data-lang-label]').forEach((el) => { el.textContent = T[lang].lang; });
    // The illustrations contain text, so each language has its own set of media.
    $$deep('[src*="assets/media/"], [poster*="assets/media/"], [data-src*="assets/media/"]').forEach((el) => {
      ['src', 'poster', 'data-src'].forEach((attr) => {
        const v = el.getAttribute(attr);
        if (!v) return;
        const n = v.replace(/assets\/media\/(fr|en)\//, 'assets/media/' + lang + '/');
        if (n !== v) el.setAttribute(attr, n);
      });
    });
    paintBilling();
    if (persist) { try { localStorage.setItem('wc-lang', lang); } catch (e) { /* private mode */ } }
  }
  function initialLang() {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'fr' || q === 'en') return q;
    try { const s = localStorage.getItem('wc-lang'); if (s === 'fr' || s === 'en') return s; } catch (e) { /* ignore */ }
    return (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en';
  }
  function initLang() {
    const tog = $('#lang-toggle');
    if (!tog) return;
    const flip = (e) => { e.preventDefault(); applyLang(lang === 'fr' ? 'en' : 'fr', true); };
    tog.addEventListener('click', flip);
    tog.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') flip(e); });
  }

  /* ------------------------------------------------------ shadow roots */
  // Browsers without declarative shadow DOM leave the <template> in place: attach it by hand.
  function initShadow() {
    $$('template[shadowrootmode]').forEach((t) => {
      const host = t.parentElement;
      if (!host || host.shadowRoot) return;
      host.attachShadow({ mode: t.getAttribute('shadowrootmode') }).appendChild(t.content);
      t.remove();
    });
  }

  /* ------------------------------------------------------------ pricing */
  let billing = 'month';
  function paintBilling() {
    shadowRoots().forEach((root) => {
      $$('[data-price]', root).forEach((el) => { el.textContent = el.dataset[billing]; });
      $$('[data-bill-note]', root).forEach((el) => {
        el.textContent = el.hasAttribute('data-free') ? T[lang].billFree : (billing === 'year' ? T[lang].billYear : T[lang].billMonth);
      });
      $$('[data-bill]', root).forEach((b) => {
        const on = b.dataset.bill === billing;
        b.className = on ? b.dataset.on : b.dataset.off;
        b.setAttribute('aria-checked', String(on));
      });
      $$('[data-pill]', root).forEach((p) => { p.style.transform = billing === 'year' ? 'translateX(100%)' : 'translateX(0)'; });
    });
  }
  function initPricing() {
    shadowRoots().forEach((root) => $$('[data-bill]', root).forEach((b) => {
      b.addEventListener('click', () => { billing = b.dataset.bill; paintBilling(); });
    }));
  }

  /* ------------------------------------------------- lazy / in-view video */
  function initVideos() {
    const play = (v, on) => {
      if (on) {
        if (!v.getAttribute('src')) v.src = v.dataset.src;
        if (!reduceMotion) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      } else if (!v.paused) v.pause();
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => play(e.target, e.isIntersecting && e.intersectionRatio >= 0.55)), { threshold: [0, 0.55, 1] });
    $$('video[data-src]').forEach((v) => { v.muted = true; io.observe(v); });
  }

  /* ------------------------------------------------------- carousels */
  function initCarousels() {
    if (typeof window.Swiper !== 'function') return;
    const thumbsEl = $('[data-element="home-hero-anim-swiper-thumbs"]');
    const mainEl = $('[data-element="home-hero-anim-swiper"]');
    if (thumbsEl && mainEl) {
      const thumbs = new window.Swiper(thumbsEl, { slidesPerView: 'auto', spaceBetween: 12, watchSlidesProgress: true, slideToClickedSlide: true });
      new window.Swiper(mainEl, {
        slidesPerView: 'auto', spaceBetween: 24, speed: 500,
        navigation: { prevEl: $('.swiper-button-prev', mainEl), nextEl: $('.swiper-button-next', mainEl) },
        thumbs: { swiper: thumbs },
        a11y: { prevSlideMessage: 'Précédent', nextSlideMessage: 'Suivant' },
      });
    }
    const strip = $('[data-element="ca-customers-swiper"]');
    if (strip) {
      const n = $$('.swiper-slide', strip).length;
      new window.Swiper(strip, {
        loop: true, loopedSlides: n, slidesPerView: 'auto', speed: 3000, allowTouchMove: false,
        autoplay: reduceMotion ? false : { delay: 0, disableOnInteraction: false },
      });
    }
  }

  /* --------------------------------------------------------- mobile nav */
  function initNav() {
    // "Sign in" stays hidden until the app exists.
    $$('[data-app-link]').forEach((a) => { if (CONFIG.appUrl) { a.href = CONFIG.appUrl; a.style.display = ''; } });
    // Links that point at the link box also put the cursor in it.
    $$deep('a[href="#start"]').forEach((a) => a.addEventListener('click', () => {
      const input = $('#start input[name="url"]');
      if (input) setTimeout(() => input.focus({ preventScroll: true }), 650);
    }));
    const btn = $('.w-nav-button');
    const menu = $('.w-nav-menu');
    if (!btn || !menu) return;
    const set = (open) => {
      btn.classList.toggle('w--open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (open) menu.setAttribute('data-nav-menu-open', ''); else menu.removeAttribute('data-nav-menu-open');
      document.documentElement.classList.toggle('wc-nav-open', open);
    };
    btn.addEventListener('click', () => set(!btn.classList.contains('w--open')));
    btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(!btn.classList.contains('w--open')); } });
    menu.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a) return;
      if (a.getAttribute('href') === '#') e.preventDefault();
      set(false);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  }

  /* ---------------------------------------------------------------- FAQ */
  function initFaq() {
    $$('[fs-accordion-element="accordion"]').forEach((acc) => {
      const trig = $('[fs-accordion-element="trigger"]', acc);
      const arrow = $('[fs-accordion-element="arrow"]', acc);
      if (!trig) return;
      const toggle = () => {
        const open = !acc.classList.contains('is-open');
        acc.classList.toggle('is-open', open);
        trig.setAttribute('aria-expanded', String(open));
        if (arrow) arrow.classList.toggle('is-active-accordion', open);
      };
      trig.addEventListener('click', toggle);
      trig.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
  }

  /* ------------------------------------- floating link box + CTA section */
  function initCta() {
    const heroBox = $('.a_home1n_header_input_wrapper');
    const floating = $('[data-element="0625-cta-input-section"]');
    const cta = $('[data-element="0625-cta-section"]');
    const trigger = $('[data-element="0625-cta-anim-trigger"]');
    const box = floating && $('[data-element="0625-cta-input-wrapper"]', floating);
    if (!heroBox || !floating || !cta || !trigger || !box) return;
    let ticking = false;
    const update = () => {
      ticking = false;
      const h = heroBox.getBoundingClientRect();
      floating.classList.toggle('is-visible', h.bottom < 0);
      const docked = trigger.getBoundingClientRect().top - box.getBoundingClientRect().top < 12;
      floating.classList.toggle('is-animated', docked);
      cta.classList.toggle('is-animated', docked);
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* -------------------------------------------------------------- forms */
  const HOSTS = /(^|\.)(twitch\.tv|youtube\.com|youtu\.be|kick\.com)$/i;
  function parseLink(raw) {
    let v = (raw || '').trim();
    if (!v) return { err: 'errEmpty' };
    if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
    let u;
    try { u = new URL(v); } catch (e) { return { err: 'errInvalid' }; }
    if (!u.hostname.includes('.')) return { err: 'errInvalid' };
    if (!HOSTS.test(u.hostname)) return { err: 'errHost' };
    const path = u.pathname === '/' ? '' : u.pathname;
    return { url: u.href, label: u.hostname.replace(/^www\./, '') + path + u.search };
  }

  let pendingSource = '';
  function openAccess(label, source) {
    if (CONFIG.appUrl && /^https?:/i.test(source)) {
      location.href = `${CONFIG.appUrl}${CONFIG.appUrl.includes('?') ? '&' : '?'}source=${encodeURIComponent(source)}`;
      return;
    }
    pendingSource = source;
    const dlg = $('#access');
    $('#access-src').textContent = label;
    $('[data-view="form"]', dlg).hidden = false;
    $('[data-view="done"]', dlg).hidden = true;
    $('#waitlist-msg').hidden = true;
    if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
    const email = $('input[type="email"]', dlg);
    if (email) email.focus();
  }

  function initForms() {
    $$('form[data-import]').forEach((form) => {
      const input = $('input[name="url"]', form);
      const wrap = input.closest('.a-ca_form_input_wrapper');
      const errText = $('[data-error-text]', form);
      const clear = () => wrap.classList.remove('is-invalid');
      const submit = (e) => {
        if (e) e.preventDefault();
        const res = parseLink(input.value);
        if (res.err) { errText.textContent = T[lang][res.err]; wrap.classList.add('is-invalid'); input.focus(); return; }
        clear();
        openAccess(res.label, res.url);
      };
      input.addEventListener('input', clear);
      form.addEventListener('submit', submit);
      const btn = $('[data-submit]', form);
      if (btn) btn.addEventListener('click', submit);
    });

    const file = $('#wc-file');
    $$('[data-upload]').forEach((el) => {
      el.addEventListener('click', (e) => { e.preventDefault(); file.click(); });
    });
    file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      if (!f) return;
      const size = f.size >= 1e9 ? `${(f.size / 1e9).toFixed(1)} ${T[lang].gb}` : `${Math.max(1, Math.round(f.size / 1e6))} ${T[lang].mb}`;
      openAccess(`${f.name} · ${size}`, f.name);
      file.value = '';
    });

    const dlg = $('#access');
    const close = () => { if (dlg.open && dlg.close) dlg.close(); else dlg.removeAttribute('open'); };
    $$('[data-close]', dlg).forEach((b) => b.addEventListener('click', close));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });

    const wl = $('#waitlist');
    const msg = $('#waitlist-msg');
    const say = (key, note) => { msg.textContent = T[lang][key]; msg.classList.toggle('is-note', !!note); msg.hidden = false; };
    wl.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = $('input[type="email"]', wl).value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say('errEmail'); return; }
      if (!CONFIG.waitlistEndpoint) { say('demoNote', true); return; }
      const btn = $('button[type="submit"]', wl);
      btn.disabled = true;
      try {
        const r = await fetch(CONFIG.waitlistEndpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, source: pendingSource, lang }),
        });
        if (!r.ok) throw new Error(String(r.status));
        msg.hidden = true; wl.reset();
        $('[data-view="form"]', dlg).hidden = true;
        $('[data-view="done"]', dlg).hidden = false;
      } catch (err) { say('errSend'); } finally { btn.disabled = false; }
    });
  }

  /* --------------------------------------------------------------- boot */
  initShadow();
  captureFrench();
  initLang();
  initPricing();
  initCarousels();
  initVideos();
  initNav();
  initFaq();
  initCta();
  initForms();
  applyLang(initialLang(), false);
})();
