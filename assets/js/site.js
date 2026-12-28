/*
  ============================================================
  site.js : everything the site DOES (shared by every page)
  ============================================================
   1. Header, "Hire me" band and footer  (written ONCE here, used on every page)
   2. Language switch: EN / 日本語 / عربي
   3. Photos: hero, galleries, placeholders, lightbox
   4. Videos found in assets/video, and YouTube posters
   5. Scroll fade-in + tap feedback on phones
   6. Orange sparks (home + industrial heroes)
   7. Contact form (Formspree, or email fallback)
   8. Song embed ("Twenty Three") and progress bars

  WHERE TEXT LIVES: every visible sentence has a data-i18n="some.key"
  attribute. The words for each language are in assets/i18n/*.json.
  The English written inside the HTML is only a backup, shown if the
  JSON file can't be loaded (for example when you double-click a page
  instead of using Live Server).
*/


// ===================== SMALL HELPERS =====================

// $ and $$ are short names for "find one" and "find all"
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// localStorage can throw in private windows, so every use is wrapped in try/catch
function storageGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
function storageSet(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* ignore */ } }
// sessionStorage = like localStorage, but forgotten when the tab is closed
function sessionGet(key) { try { return sessionStorage.getItem(key); } catch (e) { return null; } }
function sessionSet(key, value) { try { sessionStorage.setItem(key, value); } catch (e) { /* ignore */ } }

// Reads a JSON file. Returns null instead of crashing if it's missing.
async function getJSON(path) {
  try {
    const response = await fetch(path, { cache: 'no-cache' });
    return response.ok ? await response.json() : null;
  } catch (e) {
    return null;
  }
}

// Tells assets/js/mods.js that someone found an Easter egg (it keeps score)
function eggFound(id) { document.dispatchEvent(new CustomEvent('eggfound', { detail: id })); }

// Little line icons, drawn as SVG so they're sharp at any size and take the orange colour.
const ICONS = {
  printer: '<path d="M6 3h12v4H6zM4 7h16v8H4zM7 15v6h10v-6M12 11v3"/>',
  cube: '<path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  bike: '<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17 9 9h6l3.5 8M9 9 7 6H4M15 9l-3 8"/>',
  guitar: '<path d="m14 10 6-6M18 2l4 4M9.5 9.5a4.5 4.5 0 0 0-6.4 6.4l5 5a4.5 4.5 0 0 0 6.4-6.4 2 2 0 0 1 0-2.8l-2.2-2.2a2 2 0 0 1-2.8 0z"/><circle cx="9" cy="15" r="1.5"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  sprout: '<path d="M12 22V11M12 11C12 6 8 4 3 4c0 5 4 7 9 7zM12 13c0-4 3-6 8-6 0 4-3 6-8 6z"/>',
  photo: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-8 8"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  link: '<path d="M4 4h16v16H4zM8 10v6M8 7v.01M12 16v-4a2 2 0 0 1 4 0v4M12 12v4"/>',
  full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  camera: '<rect x="2" y="7" width="14" height="11" rx="2"/><path d="m16 11 6-3v9l-6-3"/><circle cx="9" cy="12.5" r="2.5"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
}
// Pages can write <span data-icon="bike"></span> and get the icon drawn in.
function drawIcons() {
  $$('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
}


// ===================== 1. HEADER, CTA, FOOTER =====================
// Every page has three empty placeholders:
//   <div id="site-header"></div>  <div id="site-cta"></div>  <div id="site-footer"></div>
// and we fill them here, so to add a page to the menu you only edit THIS list.

const EMAIL = 'aaronnetto78@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/in/aaron-angel-netto-86199b244';
const CV = 'assets/resume/Aaron_Angel_Netto_CV.pdf';

const PAGES = [
  { file: 'index.html',         key: 'nav.home',          en: 'Home' },
  { file: 'projects.html',      key: 'nav.projects',      en: 'Projects' },
  { file: 'content.html',       key: 'nav.content',       en: 'Video &amp; Content' },
  { file: 'manufacturing.html', key: 'nav.manufacturing', en: '3D &amp; Manufacturing' },
  { file: 'industrial.html',    key: 'nav.industrial',    en: 'Industrial' },
  { file: 'garage.html',        key: 'nav.garage',        en: 'Garage' },
  { file: 'guitar.html',        key: 'nav.guitar',        en: 'Guitar' },
  { file: 'versatility.html',   key: 'nav.versatility',   en: 'Versatility' },
  { file: 'growth.html',        key: 'nav.growth',        en: 'Growth Log' },
  { file: 'about.html',         key: 'nav.about',         en: 'About' },
];

// The text logo. When assets/logo/logo.svg exists, buildMedia() swaps in the image.
const BRAND_HTML =
  '<span class="brand-main"><i class="brand-gear" aria-hidden="true"></i>engineered by <b>chaos</b></span>' +
  '<span class="brand-sub">the crazy arrow</span>';

function buildChrome() {
  // Which page are we on? "/portfolio/garage.html" -> "garage.html"
  const here = location.pathname.split('/').pop() || 'index.html';

  // For the title block in the footer: this page's number, and the page after it
  const at = Math.max(0, PAGES.findIndex(p => p.file === here));
  const next = PAGES[(at + 1) % PAGES.length];

  const links = PAGES.map(p =>
    `<li><a href="${p.file}"${p.file === here ? ' aria-current="page"' : ''} data-i18n="${p.key}">${p.en}</a></li>`
  ).join('');

  const header = $('#site-header');
  if (header) {
    header.outerHTML = `
      <a class="skip-link" href="#main" data-i18n="common.skip">Skip to content</a>
      <header class="site-header">
        <div class="container header-inner">
          <a href="index.html" class="brand" aria-label="Aaron Angel Netto, home">${BRAND_HTML}</a>
          <!-- The "light mode" switch. It refuses a few times first (see setupLightModeEgg) -->
          <button class="theme-toggle" type="button" role="switch" aria-checked="false"
                  data-i18n-attr="aria-label:egg.label" aria-label="Light mode">
            <span class="tt-sun" aria-hidden="true">${icon('sun')}</span>
            <span class="tt-knob" aria-hidden="true">${icon('moon')}</span>
          </button>
          <div class="egg-lines" hidden>
            <span data-i18n="egg.1">No, we don’t like to blind ourselves.</span>
            <span data-i18n="egg.2">Really? You want to get flashbanged with light mode?</span>
            <span data-i18n="egg.3">Nope. I won’t allow it.</span>
            <span data-i18n="egg.4">You sure you want to blind yourself?</span>
            <span data-i18n="egg.blind">Yo, you chose to blind yourself.</span>
            <span data-i18n="egg.end">That’s it, folks!</span>
          </div>
          <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav"
                  data-i18n-attr="aria-label:nav.menu" aria-label="Open menu"><span class="menu-bars" aria-hidden="true"><i></i><i></i><i></i></span></button>
          <nav class="nav" id="main-nav" aria-label="Main">
            <ul class="nav-links">${links}</ul>
            <div class="nav-actions">
              <div class="lang-switch" role="group" aria-label="Language">
                <button type="button" data-lang="en" lang="en">EN</button>
                <button type="button" data-lang="ja" lang="ja">日本語</button>
                <button type="button" data-lang="ar" lang="ar">عربي</button>
              </div>
              <a href="about.html#contact" class="btn btn-hire" data-i18n="nav.hire">Hire me</a>
            </div>
          </nav>
        </div>
      </header>`;
  }

  const cta = $('#site-cta');
  if (cta) {
    cta.outerHTML = `
      <div class="container">
        <section class="cta-band reveal" aria-labelledby="cta-title">
          <span class="eyebrow" data-i18n="cta.eyebrow">Hire me</span>
          <h2 id="cta-title" data-i18n="cta.title">Let’s build something</h2>
          <div class="cta-side">
            <p data-i18n="cta.text">A project, a part nobody makes anymore, or a fault someone called impossible. I’m in.</p>
            <div class="btn-row">
              <a href="about.html#contact" class="btn btn-primary" data-i18n="cta.button">Get in touch</a>
              <a href="${CV}" download class="btn btn-ghost" data-i18n="common.cv">Download CV</a>
            </div>
          </div>
        </section>
      </div>`;
  }

  const footer = $('#site-footer');
  if (footer) {
    footer.outerHTML = `
      <footer class="site-footer">
        <div class="container">
          <!-- A title block, like the corner of an engineering drawing -->
          <dl class="title-block">
            <div class="tb-cell tb-brand">
              <dt class="sr-only">Site</dt>
              <dd><a href="index.html" class="brand" aria-label="Aaron Angel Netto, home">${BRAND_HTML}</a>
              <p class="footer-note" data-i18n="footer.about">Aaron Angel Netto. Engineer, brother, best friend and artist, based in Kuwait. Greatest of all time, and he knows it.</p></dd>
            </div>
            <div class="tb-cell tb-contact">
              <dt data-i18n="footer.contact">Contact</dt>
              <dd class="footer-links">
                <a href="mailto:${EMAIL}">${EMAIL}</a>
                <a href="${LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a>
                <a href="${CV}" download data-i18n="common.cv">Download CV</a>
              </dd>
            </div>
            <div class="tb-cell tb-drawn">
              <dt data-i18n="footer.drawn">Drawn by</dt>
              <dd>Aaron Angel Netto</dd>
            </div>
            <div class="tb-cell tb-sheet">
              <dt data-i18n="footer.sheet">Sheet</dt>
              <dd dir="ltr">${here === '404.html' ? '404' : at + 1} / ${PAGES.length}</dd>
            </div>
            <div class="tb-cell tb-next">
              <dt data-i18n="footer.next">Next sheet</dt>
              <dd><a href="${next.file}" data-i18n="${next.key}">${next.en}</a></dd>
            </div>
          </dl>
          <p class="season-greeting" hidden></p>
          <p class="copyright">&copy; <span id="year"></span> Aaron Angel Netto · engineered by chaos</p>
        </div>
      </footer>`;
  }

  $('#year') && ($('#year').textContent = new Date().getFullYear());

  // Mobile menu
  const toggle = $('.menu-toggle');
  const nav = $('#main-nav');
  if (toggle && nav) {
    const setOpen = open => {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.documentElement.style.overflow = open ? 'hidden' : '';   // the page behind the menu stays put
      $$('main, .cta-band, .site-footer').forEach(el => { el.inert = open; });   // ...and Tab doesn't wander into it
    };
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    window.matchMedia('(min-width: 1200px)').addEventListener('change', () => setOpen(false));   // screen turned or resized
    $$('a', nav).forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); toggle.focus(); } });

    // Touching anywhere outside the open menu closes it.
    // That touch ONLY closes the menu: it won't also press whatever was under
    // your finger (so you don't open a project by accident).
    const isOpen = () => nav.classList.contains('open');
    const outside = target => !nav.contains(target) && !toggle.contains(target);
    let swallowNextClick = false;
    document.addEventListener('pointerdown', e => {
      if (!isOpen() || !outside(e.target)) return;
      setOpen(false);
      swallowNextClick = true;
      setTimeout(() => (swallowNextClick = false), 600);
    }, true);   // true = "capture": we hear about the touch before anything else on the page does
    document.addEventListener('click', e => {
      if (!swallowNextClick || !outside(e.target)) return;
      swallowNextClick = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);
  }
}


// ===================== 2. LANGUAGE SWITCH =====================

const LANGS = { en: 'ltr', ja: 'ltr', ar: 'rtl' };
const dictCache = {};
let dict = {};        // the language currently shown
let baseDict = {};    // English, used whenever a translation is missing
const originals = new WeakMap();   // the English that was written in the HTML

// t('common.close') gives the text for a key in the current language
function t(key, fallback = '') {
  return dict[key] ?? baseDict[key] ?? fallback;
}

async function loadDict(code) {
  if (!(code in dictCache)) dictCache[code] = (await getJSON(`assets/i18n/${code}.json`)) || {};
  return dictCache[code];
}

// Japanese and Arabic need extra fonts. Load them only when someone needs them.
function loadFontFor(code) {
  const families = {
    ja: 'Noto+Sans+JP:wght@400;500;700',
    ar: 'IBM+Plex+Sans+Arabic:wght@400;500;700',
  };
  if (!families[code] || $(`link[data-font="${code}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${families[code]}&display=swap`;
  link.dataset.font = code;
  document.head.appendChild(link);
}

async function setLanguage(code) {
  if (!(code in LANGS)) code = 'en';
  loadFontFor(code);
  [baseDict, dict] = await Promise.all([loadDict('en'), loadDict(code)]);

  // Text content
  $$('[data-i18n]').forEach(el => {
    if (!originals.has(el)) originals.set(el, { html: el.innerHTML, attrs: {} });
    const value = dict[el.dataset.i18n] ?? baseDict[el.dataset.i18n] ?? originals.get(el).html;
    if (el.tagName === 'TITLE') {
      // a <textarea> turns "&amp;" back into "&" for the browser tab
      const decode = document.createElement('textarea');
      decode.innerHTML = value;
      document.title = decode.value;
    } else if (el.innerHTML !== value) {
      el.innerHTML = value;
    }
    // "i18n-optional" elements hide themselves when their text is empty
    if (el.classList.contains('i18n-optional')) el.hidden = !el.textContent.trim();
  });

  // Attributes, written as data-i18n-attr="alt:key; aria-label:other.key"
  $$('[data-i18n-attr]').forEach(el => {
    if (!originals.has(el)) originals.set(el, { html: null, attrs: {} });
    const saved = originals.get(el).attrs;
    el.dataset.i18nAttr.split(';').forEach(pair => {
      const [attr, key] = pair.split(':').map(s => s.trim());
      if (!attr || !key) return;
      if (!(attr in saved)) saved[attr] = el.getAttribute(attr) || '';
      el.setAttribute(attr, dict[key] ?? baseDict[key] ?? saved[attr]);
    });
  });

  // The <html> tag: language and direction. dir="rtl" flips the layout.
  document.documentElement.lang = code;
  document.documentElement.dir = LANGS[code];

  $$('.lang-switch button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === code)));
  storageSet('lang', code);

  document.documentElement.classList.remove('lang-wait');    // the words are in: show the page

  // Let other parts (galleries, progress bars) refresh their text
  document.dispatchEvent(new CustomEvent('langchange', { detail: code }));
}

function setupLanguageSwitch() {
  $$('.lang-switch button').forEach(b => b.addEventListener('click', () => setLanguage(b.dataset.lang)));
}


// ===================== 3. PHOTOS =====================
// assets/media.json lists the photos in every folder. It's written by
// tools/build-media.js:  run  node tools/build-media.js  after adding photos.

let media = { folders: {}, videos: [], logo: null };

function photosIn(folder) {
  return (media.folders && media.folders[folder]) || [];
}

// <picture> uses the small .webp copy when there is one, the original otherwise
function pictureHTML(photo, alt, eager) {
  // encodeURI: file names with spaces (like WhatsApp photos) become safe web addresses
  const webp = photo.webp ? `<source srcset="${encodeURI(photo.webp)}" type="image/webp">` : '';
  const loading = eager ? 'eager' : 'lazy';
  const size = photo.w && photo.h ? ` width="${photo.w}" height="${photo.h}"` : '';
  return `<picture>${webp}<img src="${encodeURI(photo.src)}" alt="${alt}"${size} loading="${loading}" decoding="async"></picture>`;
}

function placeholderHTML() {
  return `<div class="ph">${icon('photo')}<span>${t('common.photoSoon', 'Photo coming soon')}</span></div>`;
}

// Fills every <div class="gallery" data-folder="..."> on the page
function renderGalleries() {
  $$('.gallery[data-folder]').forEach(gallery => {
    const limit = Number(gallery.dataset.limit) || Infinity;
    // data-skip: leave out a photo that's already shown big elsewhere on the page
    const photos = photosIn(gallery.dataset.folder).filter(p => p.src !== gallery.dataset.skip).slice(0, limit);
    const altBase = gallery.dataset.alt || '';

    if (photos.length === 0) {
      const count = gallery.dataset.placeholders === undefined ? 3 : Number(gallery.dataset.placeholders);
      if (count === 0) {                  // data-placeholders="0": just hide it
        gallery.hidden = true;
        const wrap = gallery.closest('.hide-if-no-photos');   // ...and its whole section, heading included
        if (wrap) wrap.hidden = true;
        return;
      }
      gallery.innerHTML = placeholderHTML().repeat(Math.min(count, limit));
      return;
    }

    // data-ar = the photo's shape (width ÷ height), from media.json when known
    gallery.innerHTML = photos.map((p, i) => {
      const ar = p.w && p.h ? (p.w / p.h).toFixed(4) : '';
      return `<button type="button" data-full="${encodeURI(p.src)}" data-ar="${ar}" aria-label="${altBase} ${i + 1}">${pictureHTML(p, `${altBase} ${i + 1}`)}</button>`;
    }).join('');
    if (gallery.dataset.limit !== '1') justify(gallery);
  });
}


// ===================== 3b. JUSTIFIED GALLERIES =====================
// Like Google Photos: photos are shown WHOLE (no cropping) and arranged in
// rows that are each stretched to fill the full width exactly, so there are
// no empty gaps, on any screen. When the screen size changes, the rows are
// worked out again (a phone gets more, shorter rows; a laptop fewer, wider ones).

const justified = new Set();
const galleryWatcher = 'ResizeObserver' in window ? new ResizeObserver(entries => {
  entries.forEach(entry => {
    const g = entry.target;
    const w = Math.round(entry.contentRect.width);
    if (w && w !== Number(g.dataset.laidOutAt)) layoutGallery(g);
  });
}) : null;

function justify(gallery) {
  gallery.classList.add('is-justified');
  // Photos without a known shape: measure them once they load, then redo the rows
  $$('button', gallery).forEach(btn => {
    if (btn.dataset.ar) return;
    const img = $('img', btn);
    const measure = () => {
      if (img.naturalWidth) { btn.dataset.ar = (img.naturalWidth / img.naturalHeight).toFixed(4); layoutGallery(gallery); }
    };
    if (img.complete) measure(); else img.addEventListener('load', measure, { once: true });
  });
  layoutGallery(gallery);
  if (galleryWatcher && !justified.has(gallery)) { galleryWatcher.observe(gallery); justified.add(gallery); }
}

// Splits the shapes into k rows whose total widths are as even as possible
// (keeps the photo order). "Dynamic programming": try every split, remember the best.
function balancedRows(ars, k) {
  const n = ars.length;
  const prefix = [0];
  ars.forEach(a => prefix.push(prefix[prefix.length - 1] + a));
  const ideal = prefix[n] / k;
  const cost = (i, j) => (prefix[j] - prefix[i] - ideal) ** 2;        // row = items i..j-1
  const best = Array.from({ length: k + 1 }, () => Array(n + 1).fill(Infinity));
  const cut = Array.from({ length: k + 1 }, () => Array(n + 1).fill(0));
  best[0][0] = 0;
  for (let r = 1; r <= k; r++) {
    for (let j = r; j <= n; j++) {
      for (let i = r - 1; i < j; i++) {
        const c = best[r - 1][i] + cost(i, j);
        if (c < best[r][j]) { best[r][j] = c; cut[r][j] = i; }
      }
    }
  }
  const rows = [];
  for (let r = k, j = n; r > 0; r--) { const i = cut[r][j]; rows.unshift([i, j]); j = i; }
  return rows;
}

function layoutGallery(gallery) {
  const buttons = $$('button[data-full]', gallery);
  const width = gallery.clientWidth;
  if (!buttons.length || !width) return;
  gallery.dataset.laidOutAt = Math.round(width);

  const gap = parseFloat(getComputedStyle(gallery).rowGap) || 14;
  // data-size="large" on a gallery = bigger photos, more rows
  const target = gallery.dataset.size === 'large' ? Math.max(240, Math.min(620, width * 0.42)) : Math.max(180, Math.min(300, width * 0.3));   // ideal row height: ~180px phone, ~300px laptop
  const maxRow = target * 1.7;                                   // never taller than this (a lone photo stays sensible)
  const ars = buttons.map(b => Number(b.dataset.ar) || 4 / 3);

  // how many rows: the photos' total width at the ideal height, divided by the screen width
  const natural = ars.reduce((s, a) => s + a * target, 0) + gap * (ars.length - 1);
  const k = Math.max(1, Math.min(ars.length, Math.round(natural / width)));

  const frag = document.createDocumentFragment();
  balancedRows(ars, k).forEach(([i, j]) => {
    const row = document.createElement('div');
    row.className = 'g-row';
    const sum = ars.slice(i, j).reduce((s, a) => s + a, 0);
    const height = (width - gap * (j - i - 1)) / sum;
    // A row that would be too tall (e.g. one wide photo) is capped and centred instead
    // (a row of just 1-2 photos may grow bigger: up to ~70% of the screen height)
    const cap = j - i <= 2 ? Math.max(maxRow, Math.min(window.innerHeight * 0.7, 640)) : maxRow;
    if (height > cap) row.style.maxWidth = Math.round(sum * cap + gap * (j - i - 1)) + 'px';
    for (let x = i; x < j; x++) {
      buttons[x].style.setProperty('--ar', ars[x]);
      buttons[x].style.flexGrow = (ars[x] * 100).toFixed(2);   // x100: shares under 1 would leave part of the row empty
      row.appendChild(buttons[x]);
    }
    frag.appendChild(row);
  });
  gallery.replaceChildren(frag);
}

// Click a photo: show it big. <dialog> has showModal() and close() built in.
// Arrow keys, the two arrow buttons or a sideways swipe move through that gallery.
function setupLightbox() {
  let box = null;
  let set = [];      // the photos of the gallery that was opened
  let at = 0;

  function show(i) {
    at = (i + set.length) % set.length;
    $('img', box).src = set[at].dataset.full;
    $('img', box).alt = set[at].getAttribute('aria-label') || '';
    $('.lb-count', box).textContent = `${at + 1} / ${set.length}`;
  }

  function build() {
    box = document.createElement('dialog');
    box.className = 'lightbox';
    box.innerHTML = `<img alt=""><div class="lb-bar">
      <button type="button" class="lb-prev">←</button><span class="lb-count" dir="ltr"></span><button type="button" class="lb-next">→</button>
      <button type="button" class="lb-close"></button></div>`;
    document.body.appendChild(box);
    $('.lb-prev', box).addEventListener('click', () => show(at - 1));
    $('.lb-next', box).addEventListener('click', () => show(at + 1));
    $('.lb-close', box).addEventListener('click', () => box.close());
    box.addEventListener('click', e => { if (e.target === box) box.close(); });
    box.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
    let startX = null;
    box.addEventListener('touchstart', e => { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    box.addEventListener('touchend', e => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 60 && set.length > 1) show(at + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('.gallery button[data-full]');
    if (!btn) return;
    if (!box) build();
    set = $$('button[data-full]', btn.closest('.gallery'));
    $('.lb-close', box).textContent = t('common.close', 'Close');
    $('.lb-prev', box).setAttribute('aria-label', t('common.prev', 'Previous photo'));
    $('.lb-next', box).setAttribute('aria-label', t('common.next', 'Next photo'));
    ['.lb-prev', '.lb-next', '.lb-count'].forEach(c => { $(c, box).hidden = set.length < 2; });
    show(set.indexOf(btn));
    box.showModal();
  });
}

// The home hero photo: the first image in zynx/. It's already written in the HTML so
// it shows instantly; this only swaps it if you've put a different photo first.
function renderHero() {
  const slot = $('.hero-photo[data-folder]');
  const img = slot && $('img', slot);
  if (!img) return;
  // data-pick chooses a specific photo; otherwise the first one in the folder
  const list = photosIn(slot.dataset.folder);
  const first = (slot.dataset.pick && list.find(p => p.src === slot.dataset.pick)) || list[0];
  if (!first || encodeURI(first.src) === img.getAttribute('src')) return;
  const source = $('source', slot);
  if (source) { if (first.webp) source.srcset = encodeURI(first.webp); else source.remove(); }
  img.src = encodeURI(first.src);
}

// Swap the text logo for the real logo (and favicon) once logo.svg exists
function renderLogo() {
  if (!media.logo) return;
  $$('.brand').forEach(b => {
    b.innerHTML = `<img src="${media.logo}" alt="engineered by chaos, the crazy arrow" width="160" height="40">`;
  });
  const fav = $('link[rel="icon"]');
  if (fav) fav.href = media.logo;
}


// ===================== 4. VIDEOS FROM assets/video =====================
// <div class="video-list" data-prefix="guitar"> shows every video whose file
// name starts with "guitar". If there are none, the whole section (marked
// with data-hide-if-empty) stays hidden.

function renderVideos() {
  $$('.video-list[data-prefix]').forEach(list => {
    const prefix = list.dataset.prefix.toLowerCase();
    const found = (media.videos || []).filter(v => v.split('/').pop().toLowerCase().startsWith(prefix));
    const section = list.closest('[data-hide-if-empty]');
    if (section) section.hidden = found.length === 0;
    list.innerHTML = found.map(src =>
      `<div class="video-frame"><video src="${encodeURI(src)}#t=0.1" controls preload="metadata" playsinline></video></div>`
    ).join('');
  });
}


// ===================== 4b. YOUTUBE POSTERS =====================
// content.html: <a class="yt" href="https://www.youtube.com/watch?v=ID" data-yt="ID" data-title="...">
// Shows only the video's picture. Press it and the real player loads in its place,
// so the page never has to load ten players at once. (Without JavaScript the link
// simply opens YouTube.)
function setupVideoPosters() {
  $$('.yt[data-yt]').forEach(link => {
    const id = link.dataset.yt;
    const img = document.createElement('img');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = '';
    // The tall version of the picture first. Not every video has one: YouTube then sends
    // a tiny grey image or an error, and we use the normal one (always there).
    const fallback = () => {
      if (img.dataset.fallback) { img.remove(); return; }       // no picture at all: just the play button
      img.dataset.fallback = '1';
      img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    };
    img.addEventListener('error', fallback);
    img.addEventListener('load', () => { if (img.naturalWidth <= 120) fallback(); });
    img.src = `https://i.ytimg.com/vi/${id}/oardefault.jpg`;
    link.prepend(img);

    link.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;     // open in a new tab still works
      e.preventDefault();
      const box = document.createElement('div');
      box.className = 'yt';
      box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1" title="${link.dataset.title}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
      link.replaceWith(box);
      $('iframe', box).focus();
    });
  });
}


// ===================== 5. SCROLL FADE-IN + TAP FEEDBACK =====================

// Everything in one section fades in at the same moment, as one piece.
function setupReveal() {
  const items = $$('.reveal');
  document.documentElement.classList.add('js-ready');     // switches off the "show anyway" safety net in site.css
  if (reducedMotion || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }
  const groupOf = el => el.closest('section, .rows') || el;
  const watcher = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const group = entry.target;
      items.filter(el => groupOf(el) === group).forEach(el => el.classList.add('is-visible'));
      watcher.unobserve(group);          // animate once, then stop watching
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  new Set(items.map(groupOf)).forEach(group => watcher.observe(group));
}

// Card spotlight: as the mouse moves over a card, tell the card WHERE the
// mouse is (--mx, --my). The CSS draws a soft light on that spot, so the
// row lights up most right under the cursor (section 7 in site.css).
function setupCardSpotlight() {
  if (!window.matchMedia('(hover: hover)').matches) return;   // phones: no mouse, no spotlight
  let pending = 0;
  let last = null;
  document.addEventListener('pointermove', e => {
    last = e;
    if (pending) return;
    pending = requestAnimationFrame(() => {   // at most once per screen refresh
      pending = 0;
      const card = last.target instanceof Element && last.target.closest('.card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${Math.round(last.clientX - r.left)}px`);
      card.style.setProperty('--my', `${Math.round(last.clientY - r.top)}px`);
    });
  }, { passive: true });
}

// Phones have no "hover", so a tap lights the row's line up for a moment
function setupTapFeedback() {
  document.addEventListener('touchstart', e => {
    const card = e.target.closest('.card');
    if (!card) return;
    card.classList.add('is-tapped');
    setTimeout(() => card.classList.remove('is-tapped'), 600);
  }, { passive: true });
}


// ===================== 6. ORANGE SPARKS =====================
// A <canvas class="sparks"> inside a hero gets a few slow drifting sparks.
// Light on purpose: ~30 dots, paused when off screen or the tab is hidden.

function setupSparks() {
  if (reducedMotion) return;
  $$('canvas.sparks').forEach(canvas => {
    const ctx = canvas.getContext('2d');
    // spark colours follow the theme
    let sparkRGB, sparkGlow;
    const readColours = () => {
      const css = getComputedStyle(canvas);
      sparkRGB = css.getPropertyValue('--spark-rgb').trim() || '255, 165, 82';
      sparkGlow = css.getPropertyValue('--spark-glow-rgb').trim() || '255, 110, 20';
    };
    readColours();
    document.addEventListener('themechange', readColours);
    const count = Number(canvas.dataset.count) || 28;
    let w = 0, h = 0, running = false, sparks = [];

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * ratio; canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    function newSpark(anywhere) {
      return {
        x: w * Math.random(),
        y: anywhere ? Math.random() * h : h + 10,
        r: 0.6 + Math.random() * 1.6,
        vy: 0.15 + Math.random() * 0.45,
        vx: (Math.random() - 0.5) * 0.25,
        life: Math.random() * Math.PI * 2,
      };
    }
    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      sparks.forEach((s, i) => {
        s.y -= s.vy; s.x += s.vx; s.life += 0.03;
        if (s.y < -10) sparks[i] = newSpark(false);
        const alpha = 0.35 + Math.sin(s.life) * 0.3;    // gentle flicker
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${sparkRGB}, ${alpha})`;
        ctx.shadowColor = `rgba(${sparkGlow}, 0.9)`;
        ctx.shadowBlur = 8;
        ctx.fill();
      });
      requestAnimationFrame(frame);
    }
    function start() { if (!running && !document.hidden) { running = true; requestAnimationFrame(frame); } }
    function stop() { running = false; }

    resize();
    sparks = Array.from({ length: count }, () => newSpark(true));
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(canvas);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  });
}


// ===================== 6b. TURNING GEARS =====================
// Draws a cluster of gears that really mesh: same tooth size, and each
// gear turns the opposite way at a speed set by its number of teeth.
// (A 30-tooth gear driving a 15-tooth gear makes it spin twice as fast.)

const MODULE = 6;   // tooth size. Pitch radius = teeth × MODULE / 2

// The outline of one gear, centred on (0,0), as an SVG path
function gearPath(teeth) {
  const pitch = (teeth * MODULE) / 2;
  const outer = pitch + MODULE;            // tip of the teeth
  const root = pitch - 1.25 * MODULE;      // bottom of the gaps
  const step = (Math.PI * 2) / teeth;      // angle from one tooth to the next
  const pt = (r, a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = i * step;                    // each tooth: up the flank, across the tip, down
    d += `${i ? 'L' : 'M'}${pt(root, a)} L${pt(outer, a + step * 0.15)} L${pt(outer, a + step * 0.45)} L${pt(root, a + step * 0.6)} `;
  }
  d += 'Z ';
  // a circle as a path (two half arcs). With fill-rule:evenodd these become HOLES.
  const hole = (cx, cy, r) => `M${(cx - r).toFixed(2)} ${cy.toFixed(2)} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 `;
  d += hole(0, 0, MODULE * 1.6);           // the axle hole
  if (teeth >= 18) {                       // big gears get lightening holes
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      d += hole(Math.cos(a) * root * 0.58, Math.sin(a) * root * 0.58, root * 0.2);
    }
  }
  return d;
}

function addGears() {
  // [teeth, which gear it meshes with (index), direction from that gear in degrees]
  const layout = [
    [30, null, 0],
    [14, 0, 120],
    [22, 0, 200],
    [10, 1, 40],
  ];
  const PERIOD = 60;     // seconds for the big gear to turn once
  const gears = [];

  layout.forEach(([teeth, parentIndex, angleDeg]) => {
    const step = (Math.PI * 2) / teeth;
    const g = { teeth, step, x: 0, y: 0, rot: 0, dir: 1 };
    if (parentIndex !== null) {
      const p = gears[parentIndex];
      const theta = (angleDeg * Math.PI) / 180;
      const dist = ((p.teeth + teeth) * MODULE) / 2;          // the pitch circles touch
      g.x = p.x + Math.cos(theta) * dist;
      g.y = p.y + Math.sin(theta) * dist;
      g.dir = -p.dir;                                          // meshing gears turn opposite ways
      // Line the teeth up: where the parent has tooth fraction f, the child needs 0.5 − f
      const f = (((theta - p.rot) / p.step - 0.3) % 1 + 1) % 1;
      g.rot = theta + Math.PI - (0.8 - f) * step;
    }
    gears.push(g);
  });

  const deg = r => ((r * 180) / Math.PI).toFixed(2);
  const svgGears = gears.map(g => {
    const start = Number(deg(g.rot));
    const spin = reducedMotion ? '' :
      `<animateTransform attributeName="transform" type="rotate" from="${start}" to="${start + 360 * g.dir}"
        dur="${(PERIOD * g.teeth) / gears[0].teeth}s" repeatCount="indefinite"/>`;
    const reach = (g.teeth * MODULE) / 2 + 16;          // centre lines poke out past the teeth
    return `<g transform="translate(${g.x.toFixed(2)} ${g.y.toFixed(2)})">
        <g transform="rotate(${start})"><path class="gear-body" d="${gearPath(g.teeth)}"/>${spin}</g>
        <path class="gear-centre" d="M${-reach} 0H${reach}M0 ${-reach}V${reach}"/>
        <circle class="gear-axle" r="${MODULE * 0.7}"/>
      </g>`;
  }).join('');

  $$('.page-hero, [data-decor]').forEach(hero => {   // data-decor: an extra spot for them (home, guitar page)
    const box = document.createElement('div');
    box.className = 'gears';
    box.setAttribute('aria-hidden', 'true');
    // The guitar page gets floating instruments instead of gears
    const music = document.body.classList.contains('theme-guitar');
    // viewBox = the frame around the whole drawing, so no tooth is ever cut off.
    // The drawing sits at the page's outer edge (home: under its heading, on the inner edge).
    const side = hero.classList.contains('gear-slot') ? 'xMinYMin' : 'xMaxYMid';
    box.innerHTML = music
      ? `<svg viewBox="0 0 220 380" preserveAspectRatio="xMaxYMid meet" xmlns="http://www.w3.org/2000/svg">${musicSVG()}</svg>`
      : `<svg viewBox="-236 -142 343 356" preserveAspectRatio="${side} meet" xmlns="http://www.w3.org/2000/svg">${svgGears}</svg>`;
    hero.prepend(box);

    // Off screen? Then they stand still, so they never cost battery for nothing.
    const svg = $('svg', box);
    if ('IntersectionObserver' in window && svg.pauseAnimations) {
      new IntersectionObserver(([e]) => (e.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations())).observe(box);
    }
  });
}

// ---- Musical instruments, drawn as simple line art (guitar page only) ----
// Each shape is drawn around (0, 0) at a small size; MUSIC_LAYOUT places,
// scales and tilts it. They bob gently up and down instead of turning.
const MUSIC_SHAPES = {
  // an acoustic guitar: figure-8 body, sound hole, neck, headstock, strings
  guitar: `<path class="music-fill" d="M0 -22 C9 -22 11 -14 8 -8 C16 -4 18 10 10 18 C4 24 -4 24 -10 18 C-18 10 -16 -4 -8 -8 C-11 -14 -9 -22 0 -22 Z"/>
           <circle class="music-line" cx="0" cy="2" r="4.5"/>
           <rect class="music-fill" x="-2.2" y="-54" width="4.4" height="33"/>
           <rect class="music-fill" x="-3.8" y="-64" width="7.6" height="10" rx="1.5"/>
           <path class="music-line" d="M-6 12 h12 M-1 -54 V12 M1 -54 V12"/>`,
  // an electric guitar: offset body, two pickups, long neck
  electric: `<path class="music-fill" d="M-6 -16 C-2 -22 4 -20 5 -14 C9 -18 15 -16 14 -9 C13 -3 9 0 11 6 C14 14 8 22 -1 22 C-12 22 -17 13 -13 4 C-11 -1 -14 -6 -12 -11 C-11 -15 -8 -17 -6 -16 Z"/>
             <rect class="music-line" x="-5" y="-6" width="10" height="3" rx="1"/>
             <rect class="music-line" x="-5" y="3" width="10" height="3" rx="1"/>
             <rect class="music-fill" x="-1.8" y="-52" width="3.6" height="36"/>
             <path class="music-fill" d="M-2 -52 l-3 -10 h7 l1 10 z"/>`,
  // a drum (side view) with crossed sticks
  drum: `<ellipse class="music-fill" cx="0" cy="-8" rx="22" ry="7"/>
         <path class="music-fill" d="M-22 -8 V12 C-22 16 -12 20 0 20 C12 20 22 16 22 12 V-8 C22 -4 12 -1 0 -1 C-12 -1 -22 -4 -22 -8 Z"/>
         <path class="music-line" d="M-16 -2 L-8 18 L0 -1 L8 19 L16 -2"/>
         <path class="music-line" d="M-26 -34 L-4 -12 M26 -34 L4 -12"/>
         <circle class="music-dot" cx="-26" cy="-34" r="2.2"/><circle class="music-dot" cx="26" cy="-34" r="2.2"/>`,
  // a tuning fork: two prongs joined in a U, with a handle
  fork: `<path class="music-line" d="M-5 -34 V-6 C-5 2 5 2 5 -6 V-34 M0 -2 V26" style="stroke-width:2.2"/>
         <circle class="music-dot" cx="0" cy="27" r="2.6"/>
         <path class="music-line" d="M-12 -30 c-4 4 -4 10 0 14 M12 -30 c4 4 4 10 0 14" style="opacity:.6"/>`,
  // a single eighth note
  note: `<ellipse class="music-fill" cx="0" cy="0" rx="6.5" ry="4.8" transform="rotate(-22)"/>
         <path class="music-line" d="M5.8 -1.5 V-30 C12 -27 17 -21 13 -12"/>`,
  // two beamed notes
  notes: `<ellipse class="music-fill" cx="0" cy="0" rx="6" ry="4.4" transform="rotate(-22)"/>
          <ellipse class="music-fill" cx="20" cy="-5" rx="6" ry="4.4" transform="rotate(-22 20 -5)"/>
          <path class="music-line" d="M5.4 -1.5 V-28 M25.4 -6.5 V-33"/>
          <path class="music-fill" d="M5.4 -28 L25.4 -33 V-28 L5.4 -23 Z"/>`,
};
// [shape, x, y, scale, tilt in degrees, seconds per bob, 'gold' = drawn in gold]
const MUSIC_LAYOUT = [
  ['guitar',    80, 150, 2.3,  24, 9],
  ['drum',      60, 318, 1.55, -6, 7],
  ['fork',     196,  66, 1.5, -16, 8],
  ['note',      28,  62, 1.8,  10, 6],
  ['notes',    142, 350, 1.6,  -8, 7.5],
  ['electric', 172, 248, 1.5, -28, 10, 'gold'],
  ['note',     194, 160, 1.2, -12, 5.5, 'gold'],
  ['fork',      20, 226, 1.1,  18, 6.5],
];

function musicSVG() {
  return MUSIC_LAYOUT.map(([shape, x, y, scale, tilt, secs, gold], i) => {
    const bob = reducedMotion ? '' :
      `<animateTransform attributeName="transform" type="translate" values="0 0; 0 -9; 0 0"
        dur="${secs}s" begin="-${(i * 1.3).toFixed(1)}s" repeatCount="indefinite"/>`;
    return `<g transform="translate(${x} ${y})"${gold ? ' class="music-gold"' : ''}><g>${bob}
        <g transform="rotate(${tilt}) scale(${scale})" vector-effect="non-scaling-stroke">${MUSIC_SHAPES[shape]}</g>
      </g></g>`;
  }).join('');
}


// ===================== 6c. EASTER EGG: "LIGHT MODE" =====================
// The switch in the header refuses to turn on light mode... for a while.
//   1st try: the knob slides over, gets yanked back   -> line egg.1
//   2nd try: same, plus a faint "flashbang"           -> line egg.2
//   3rd try: the switch shakes its head "no"          -> line egg.3
//   4th try: one last warning                         -> line egg.4
//   5th try: fine. Light mode (warm off-white) switches on, and a pixel
//            cat in the middle of the screen says egg.blind, then turns to dust.
// Going back to dark is one click. Turning light mode on again means going
// through the whole joke again (the old Easter egg always stays). The tries are
// counted in sessionStorage. The chosen mode carries over between pages during
// a visit (sessionStorage), but every new visit starts in dark mode.
// The lines themselves are in the i18n files (egg.1 ... egg.4, egg.blind).
// The colours for light mode are at the top of site.css.


const isLight = () => document.documentElement.dataset.theme === 'light';

// The browser bar colour on phones follows the mode
function syncThemeColor() {
  const meta = $('meta[name="theme-color"]');
  if (!meta) return;
  if (!meta.dataset.dark) meta.dataset.dark = meta.content;
  meta.content = isLight() ? '#f3f1eb' : meta.dataset.dark;
}

function setTheme(light) {
  const root = document.documentElement;
  root.classList.add('theme-switching');            // colours fade over instead of snapping
  if (light) root.dataset.theme = 'light'; else delete root.dataset.theme;
  sessionSet('theme', light ? 'light' : 'dark');    // kept while browsing; a new visit always starts dark
  syncThemeColor();
  document.dispatchEvent(new Event('themechange')); // sparks and snow pick up the new colours
  setTimeout(() => root.classList.remove('theme-switching'), 600);
  if (light) { blindCat(); eggFound('light'); }
}

function setupLightModeEgg() {
  const toggle = $('.theme-toggle');
  if (!toggle) return;
  const sync = () => toggle.setAttribute('aria-checked', String(isLight()));
  sync();
  syncThemeColor();

  // The little message box (role="status" so screen readers read it out too)
  const toast = document.createElement('div');
  toast.className = 'egg-toast';
  toast.setAttribute('role', 'status');
  toast.innerHTML = '<span class="egg-gear" aria-hidden="true"></span><span class="egg-text"></span>';
  document.body.appendChild(toast);

  let hideTimer = 0;
  let resetTimer = 0;

  toggle.addEventListener('click', () => {
    // Going back to dark is always allowed, straight away
    if (isLight()) {
      setTheme(false);
      sync();
      return;
    }

    const tries = (Number(sessionGet('lightModeTries')) || 0) + 1;
    sessionSet('lightModeTries', String(tries));

    // 5th try: they really want it. The count starts over, so the whole joke
    // plays again the next time someone tries to turn light mode on.
    if (tries >= 5) {
      sessionSet('lightModeTries', '0');
      toast.classList.remove('show');
      setTheme(true);
      sync();
      return;
    }

    // Restart the animation: remove the classes, force the browser to notice, add again
    toggle.classList.remove('is-trying', 'is-refusing');
    void toggle.offsetWidth;
    toggle.classList.add(tries === 3 ? 'is-refusing' : 'is-trying');
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => toggle.classList.remove('is-trying', 'is-refusing'), 1000);

    // Attempt 2: a quick, faint white flash. (Skipped for people who turn motion off.)
    if (tries === 2 && !reducedMotion) {
      const flash = document.createElement('div');
      flash.className = 'egg-flash';
      document.body.appendChild(flash);
      flash.addEventListener('animationend', () => flash.remove());
    }

    const line = $(`.egg-lines [data-i18n="egg.${tries}"]`);
    $('.egg-text', toast).textContent = line ? line.textContent : '';
    toast.classList.add('show');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => toast.classList.remove('show'), 3800);
  });
}

// ---- The cat that turns to dust ----
// A big pixel-art "flashbanged" white cat (the wide-eyed, over-exposed cat meme)
// pops up in the middle of the screen with a speech bubble, holds for a
// moment, then breaks into tiny squares that drift up and away, one side
// first, like dust in the wind.
//   w = white face   s = soft shadow   o = outline (orange, the theme colour)
//   e = eye rim      k = pupil         c = the little light in each eye
//   n = nose         x = whiskers      . = empty
const BLIND_HOLD_MS = 2200;   // how long the cat stays before crumbling
const BLIND_CAT_PIXELS = [
  '.....o................o.....',
  '.....oo..............oo.....',
  '.....owo............owo.....',
  '.....owwo..........owwo.....',
  '.....owswo........owswo.....',
  '....owsswoooooooooowsswo....',
  '....owwwwwwwwwwwwwwwwwwo....',
  '...owwwwwwwwwwwwwwwwwwwwo...',
  '...owwwwwwwwwwwwwwwwwwwwo...',
  '..owwwwweewwwwwwwweewwwwwo..',
  '..owwwweckewwwwwweckewwwwo..',
  '..owwwwekkewwwwwwekkewwwwo..',
  '..owwwwweewwwwwwwweewwwwwo..',
  'xxowwwwwwwwwwwwwwwwwwwwwwoxx',
  '..owwwwwwwwwwnnwwwwwwwwwwo..',
  'xxowwwwwwwwwwwwwwwwwwwwwwoxx',
  '...oswwwwwwwwwwwwwwwwwwso...',
  '....oswwwwwwwwwwwwwwwwso....',
  '...owwwwwwwwwwwwwwwwwwwwo...',
  '..owwwwwwwwwwwwwwwwwwwwwwo..',
  '..owwwwwwwwwwwwwwwwwwwwwwo..',
];

function blindCat() {
  $$('.blind-cat').forEach(c => c.remove());        // never two at once
  const line = $('.egg-lines [data-i18n="egg.blind"]');
  const text = line ? line.textContent : 'Yo, you chose to blind yourself.';

  const W = window.innerWidth, H = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement('canvas');
  canvas.className = 'blind-cat';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', text);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  // ---- 1. Paint the cat and the bubble once, on a hidden canvas ----
  const art = document.createElement('canvas');
  art.width = canvas.width; art.height = canvas.height;
  const a = art.getContext('2d', { willReadFrequently: true });
  a.scale(dpr, dpr);
  const css = getComputedStyle(document.documentElement);
  const col = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  const accent = col('--accent', '#f26a1b');
  const colors = {
    w: '#ffffff', s: '#e4e0d6', o: accent,
    e: '#625e56', k: '#1a1917', c: '#ffffff',
    n: '#e9c3c9', x: '#8f897e',
  };

  const cols = BLIND_CAT_PIXELS[0].length, rows = BLIND_CAT_PIXELS.length;
  const px = Math.max(6, Math.min(22, Math.floor(Math.min(W * 0.86 / cols, H * 0.58 / rows))));  // size of one "pixel": big
  const catW = cols * px, catH = rows * px;
  const fs = Math.max(15, Math.min(22, W / 26));
  a.font = `600 ${fs}px Archivo, "Segoe UI", sans-serif`;
  a.direction = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';

  // wrap the text to fit narrow phones
  const maxW = Math.min(W - 72, 440);
  const lines = [];
  const joiner = text.includes(' ') ? ' ' : '';      // Japanese has no spaces: wrap between characters
  (joiner ? text.split(' ') : [...text]).forEach(word => {
    const last = lines[lines.length - 1];
    if (last && a.measureText(last + joiner + word).width <= maxW) lines[lines.length - 1] = last + joiner + word;
    else lines.push(word);
  });
  const lineH = fs * 1.35;
  const bubW = Math.max(...lines.map(l => a.measureText(l).width)) + 40;
  const bubH = lines.length * lineH + 26;
  const tail = 14, gap = 10;
  const cx = (W - catW) / 2;
  const top = (H - (bubH + tail + gap + catH)) / 2;  // bubble + cat, together in the middle of the screen
  const cy = top + bubH + tail + gap;                // the cat sits under its bubble
  const bx = (W - bubW) / 2;

  // the bubble
  a.fillStyle = col('--surface', '#eae7df');
  a.strokeStyle = accent;
  a.lineWidth = 2;
  a.beginPath();
  if (a.roundRect) a.roundRect(bx, top, bubW, bubH, 12); else a.rect(bx, top, bubW, bubH);
  a.fill();
  a.stroke();
  a.beginPath();                                       // the little tail pointing at the cat
  a.moveTo(W / 2 - 10, top + bubH);
  a.lineTo(W / 2, top + bubH + tail);
  a.lineTo(W / 2 + 10, top + bubH);
  a.fill();
  a.stroke();
  a.fillRect(W / 2 - 9, top + bubH - 2, 18, 3);        // hide the bubble's edge where the tail joins
  a.fillStyle = col('--text', '#1a1917');
  a.textAlign = 'center';
  a.textBaseline = 'middle';
  lines.forEach((l, i) => a.fillText(l, W / 2, top + 13 + lineH * (i + 0.5)));

  // the cat: painted on its own canvas first, then stamped down with a glow
  // around the outside (like it just looked straight into light mode)
  const catCanvas = document.createElement('canvas');
  catCanvas.width = art.width; catCanvas.height = art.height;
  const k = catCanvas.getContext('2d');
  k.scale(dpr, dpr);
  BLIND_CAT_PIXELS.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const c = row[x];
      let run = 1;
      while (row[x + run] === c) run++;              // one wide block per run of the same colour
      if (colors[c]) {
        k.fillStyle = colors[c];
        k.fillRect(cx + x * px, cy + y * px, run * px, px);
      }
      x += run;
    }
  });
  a.save();
  a.shadowColor = `rgba(${col('--accent-rgb', '242, 106, 27')}, 0.45)`;
  a.shadowBlur = px * 2.5 * dpr;
  a.drawImage(catCanvas, 0, 0, W, H);
  a.restore();
  a.drawImage(catCanvas, 0, 0, W, H);                // once more on top so the white stays crisp

  const area = { x: Math.min(bx, cx) - px * 3, y: top - 4, w: Math.max(bubW, catW) + px * 6, h: cy + catH + px * 3 - top + 4 };
  const start = performance.now();

  // People who turn motion off: show it, then simply fade it out
  if (reducedMotion) {
    ctx.drawImage(art, 0, 0);
    setTimeout(() => {
      canvas.style.transition = 'opacity 0.6s';
      canvas.style.opacity = '0';
      setTimeout(() => canvas.remove(), 700);
    }, BLIND_HOLD_MS);
    return;
  }

  // ---- 2. Pop in, then hold ----
  let dust = null;
  function frame() {
    const t = Math.max(0, performance.now() - start);  // never negative (a negative scale would flip the cat)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (t < BLIND_HOLD_MS) {
      const p = Math.min(t / 320, 1);
      const s = 1 + 0.12 * Math.sin(p * Math.PI) - (1 - p) * 0.35;   // grows in with a little overshoot
      ctx.globalAlpha = p;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.scale(s, s);
      ctx.translate(-canvas.width / 2, -canvas.height / 2);
      ctx.drawImage(art, 0, 0);
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
      return;
    }

    // ---- 3. Turn to dust ----
    if (!dust) dust = makeDust();
    const dt = t - BLIND_HOLD_MS;
    let alive = 0;
    for (let i = 0; i < dust.count; i++) {
      const life = (dt - dust.delay[i]) / dust.life[i];   // below 0: still in place, 0..1: blowing away
      if (life >= 1) continue;
      alive++;
      let x = dust.x[i], y = dust.y[i], size = dust.size;
      if (life > 0) {
        const e = life * life;
        x += dust.vx[i] * e * 260 * dpr + Math.sin(life * 6 + i) * 6 * dpr * life;
        y += dust.vy[i] * e * 200 * dpr;
        size = dust.size * (1 - life * 0.5);
        const k = Math.min(life * 1.6, 1);                // the colour fades towards grey dust
        const r = Math.round(dust.r[i] + (120 - dust.r[i]) * k);
        const g = Math.round(dust.g[i] + (118 - dust.g[i]) * k);
        const b = Math.round(dust.b[i] + (112 - dust.b[i]) * k);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${1 - life})`;
      } else {
        ctx.fillStyle = `rgb(${dust.r[i]}, ${dust.g[i]}, ${dust.b[i]})`;
      }
      ctx.fillRect(x, y, size, size);
    }
    if (alive) requestAnimationFrame(frame);
    else canvas.remove();
  }
  requestAnimationFrame(frame);

  // Cut the picture into little squares, each with its own moment to leave
  function makeDust() {
    // grain size: small, but never more than ~22,000 grains so it stays smooth on phones
    const step = Math.round(Math.max(W < 700 ? 3 : 2, Math.ceil(Math.sqrt(area.w * area.h / 22000))) * dpr);
    const x0 = Math.max(0, Math.floor(area.x * dpr)), y0 = Math.max(0, Math.floor(area.y * dpr));
    const w = Math.min(art.width - x0, Math.ceil(area.w * dpr)), h = Math.min(art.height - y0, Math.ceil(area.h * dpr));
    const data = a.getImageData(x0, y0, w, h).data;
    const list = [];
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const o = (y * w + x) * 4;
        if (data[o + 3] < 40) continue;
        list.push([x0 + x, y0 + y, data[o], data[o + 1], data[o + 2], x / w]);
      }
    }
    const count = list.length;
    const d = {
      count, size: step,
      x: new Float32Array(count), y: new Float32Array(count),
      vx: new Float32Array(count), vy: new Float32Array(count),
      delay: new Float32Array(count), life: new Float32Array(count),
      r: new Uint8Array(count), g: new Uint8Array(count), b: new Uint8Array(count),
    };
    const rtl = document.documentElement.dir === 'rtl';
    list.forEach(([x, y, r, g, b, fx], i) => {
      d.x[i] = x; d.y[i] = y; d.r[i] = r; d.g[i] = g; d.b[i] = b;
      const side = rtl ? 1 - fx : fx;                    // which side crumbles first
      d.delay[i] = side * 1100 + Math.random() * 600;
      d.life[i] = 900 + Math.random() * 700;
      d.vx[i] = (rtl ? -1 : 1) * (0.3 + Math.random() * 1.2);
      d.vy[i] = -(0.2 + Math.random() * 1.1);
    });
    return d;
  }
}


// ===================== 6d. EASTER EGG: THE CAT BELOW THE FOOTER =====================
// There is nothing below the footer. But if a visitor is already at the very
// bottom and KEEPS trying to scroll down, a black pixel cat pops up from the
// bottom edge and tells them "That's it, folks!" (line egg.end in the i18n files).
// It isn't in the page at all until that happens. Scrolling back up sends it away.
//   mouse/trackpad: keep scrolling down at the bottom
//   phone/tablet:   keep swiping up at the bottom
//   keyboard:       press End / Page Down / Down arrow / Space a few more times
// Try to touch the cat (hover or click/tap) and it swipes its claws at you.

// The cat and its paw, drawn one "pixel" per letter:
//   o = orange outline   b = black fur   e = eye / claw   p = pupil   n = nose   . = empty
const CAT_PIXELS = [
  '.o.........o....',
  '.oo.......oo....',
  '.obo.....obo....',
  '.obbooooobbo....',
  '.obbbbbbbbbo....',
  'obbbbbbbbbbbo...',
  'obbeebbbeebbo...',
  'obbepbbbpebbo...',
  'obbbbbnbbbbbo...',
  '.obbbbbbbbbo..o.',
  '..obbbbbbbo...o.',
  '.obbbbbbbbbo.o..',
  'obbbbbbbbbbboo..',
  'obbbbbbbbbbbo...',
  'obbobbbbbobbo...',
  '.ooooooooooo....',
];
const PAW_PIXELS = [
  '.e.e.e.',
  '.e.e.e.',
  'ooooooo',
  'obbbbbo',
  'obbbbbo',
  '.obbbo.',
  '.obbbo.',
  '.obbbo.',
];
const CAT_COLORS = { o: '#ff7a1a', b: '#0b0907', e: '#ffa552', p: '#0b0907', n: '#ff7a1a' };

// Turns a letter grid into an SVG made of little squares
function pixelSVG(pixels, className) {
  let rects = '';
  pixels.forEach((row, y) => {
    // join runs of the same colour into one wide rectangle (fewer shapes)
    for (let x = 0; x < row.length;) {
      const c = row[x];
      let run = 1;
      while (row[x + run] === c) run++;
      if (CAT_COLORS[c]) {
        rects += `<rect class="px-${c}" x="${x}" y="${y}" width="${run}" height="1" fill="${CAT_COLORS[c]}"/>`;
      }
      x += run;
    }
  });
  return `<svg class="${className}" viewBox="0 0 ${pixels[0].length} ${pixels.length}"
    shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

function setupFooterCat() {
  const doc = document.documentElement;
  // "at the bottom" = less than 4px of page left below the screen
  const atBottom = () => window.innerHeight + window.scrollY >= doc.scrollHeight - 4;

  let cat = null;        // created the first time it's needed
  let shown = false;
  let hideTimer = 0;
  let reachedBottomAt = 0;
  let push = 0;          // how hard they've tried to scroll past the end (in px)
  let lastPushAt = 0;
  let lastSwipeAt = 0;

  function show() {
    if (!cat) build();
    const line = $('.egg-lines [data-i18n="egg.end"]');
    $('.egg-bubble', cat).textContent = line ? line.textContent : "That's it, folks!";
    cat.classList.add('show');
    eggFound('cat');
    shown = true;
    push = 0;
    scheduleHide();
  }

  function hide() {
    if (cat) cat.classList.remove('show');
    shown = false;
    push = 0;
  }

  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, 6000);
  }

  function build() {
    cat = document.createElement('div');
    cat.className = 'egg-cat';
    cat.setAttribute('role', 'status');
    cat.innerHTML = `<p class="egg-bubble"></p>
      <div class="egg-cat-body">${pixelSVG(CAT_PIXELS, 'egg-cat-art')}${pixelSVG(PAW_PIXELS, 'egg-paw')}</div>`;
    document.body.appendChild(cat);
    void cat.offsetWidth;   // let the browser place it off-screen first, so it slides in

    const body = $('.egg-cat-body', cat);
    // Hovering: the cat swipes at the pointer (and stays while you're near it)
    body.addEventListener('pointermove', e => {
      clearTimeout(hideTimer);
      if (e.pointerType === 'mouse' && Date.now() - lastSwipeAt > 650) swipe(e.clientX, e.clientY);
    });
    body.addEventListener('pointerleave', scheduleHide);
    // Clicking or tapping: always swipes
    body.addEventListener('pointerdown', e => {
      e.preventDefault();
      clearTimeout(hideTimer);
      swipe(e.clientX, e.clientY);
      if (e.pointerType !== 'mouse') scheduleHide();
    });
  }

  // One claw swipe toward the point (x, y) on the screen
  function swipe(x, y) {
    lastSwipeAt = Date.now();
    const body = $('.egg-cat-body', cat);
    const paw = $('.egg-paw', cat);
    const box = body.getBoundingClientRect();
    // the paw starts at the cat's chest
    const fromX = box.left + box.width * 0.4;
    const fromY = box.top + box.height * 0.55;
    let dx = x - fromX;
    let dy = y - fromY;
    const reach = Math.hypot(dx, dy) || 1;
    const max = 70;   // how far a cat arm stretches, in px
    if (reach > max) { dx *= max / reach; dy *= max / reach; }
    // angle so the claws point at the pointer (0deg = claws straight up)
    const angle = Math.atan2(dx, -dy) * 180 / Math.PI;
    paw.style.setProperty('--dx', dx + 'px');
    paw.style.setProperty('--dy', dy + 'px');
    paw.style.setProperty('--rot', angle + 'deg');

    // restart the animation
    cat.classList.remove('is-clawing');
    void cat.offsetWidth;
    cat.classList.add('is-clawing');
    cat.classList.toggle('lean-left', dx < 0);

    // three scratch marks right where the pointer is
    const marks = document.createElement('div');
    marks.className = 'egg-scratch';
    marks.style.left = x + 'px';
    marks.style.top = y + 'px';
    marks.innerHTML = '<span></span><span></span><span></span>';
    document.body.appendChild(marks);
    setTimeout(() => marks.remove(), 700);
  }

  // Count "extra" scrolling. A short pause resets the count, so a single
  // flick that happens to land on the footer doesn't set it off.
  function addPush(amount) {
    const now = Date.now();
    if (now - lastPushAt > 1200) push = 0;
    lastPushAt = now;
    if (now - reachedBottomAt < 350) return;   // ignore the scroll that just arrived here
    push += amount;
    if (push > 500 && !shown) show();
  }

  window.addEventListener('scroll', () => {
    if (atBottom()) {
      if (!reachedBottomAt) reachedBottomAt = Date.now();
    } else {
      reachedBottomAt = 0;
      push = 0;
      // they scrolled back up a bit: off you go, cat
      if (shown && window.innerHeight + window.scrollY < doc.scrollHeight - 80) hide();
    }
  }, { passive: true });

  // Mouse wheel / trackpad
  window.addEventListener('wheel', e => {
    if (e.deltaY <= 0 || !atBottom()) return;
    if (!reachedBottomAt) reachedBottomAt = Date.now() - 1000;   // page too short to scroll at all
    addPush(e.deltaMode === 1 ? e.deltaY * 16 : Math.min(e.deltaY, 150));
  }, { passive: true });

  // Touch: once at the bottom, measure how far the finger keeps pushing up
  let anchorY = null;
  window.addEventListener('touchmove', e => {
    const y = e.touches[0].clientY;
    if (!atBottom()) { anchorY = null; return; }
    if (anchorY === null) { anchorY = y; return; }
    if (anchorY - y > 110 && !shown) show();
  }, { passive: true });
  window.addEventListener('touchend', () => (anchorY = null), { passive: true });

  // Keyboard
  let keyTries = 0;
  window.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (!['End', 'PageDown', 'ArrowDown', ' '].includes(e.key) || !atBottom()) { keyTries = 0; return; }
    if (++keyTries >= 3 && !shown) show();
  });
}


// ===================== 6d2. EASTER EGG: THE "FEATURED" BADGE (PROJECTS PAGE) =====================
// Click "★ Featured" on the cement printer → it says "Click me".
// Click again → "hello boyo konnichiwa hari san". Click once more → back to normal.
// Clicking the badge doesn't open/close the project box. Not translated on purpose.
const FEATURED_STEPS = [null, 'Click me', 'hello boyo konnichiwa hari san'];

function setupFeaturedEgg() {
  const badge = $('.project.featured [data-i18n="projects.featured"]');
  if (!badge) return;
  let step = 0;
  badge.classList.add('egg-badge');
  badge.setAttribute('role', 'button');
  badge.tabIndex = 0;
  const next = (e) => {
    e.preventDefault();
    e.stopPropagation();                         // don't toggle the <details>
    step = (step + 1) % FEATURED_STEPS.length;
    if (step === 0) {
      badge.removeAttribute('data-egg');
      badge.textContent = t('projects.featured') || '★ Featured';
    } else {
      badge.setAttribute('data-egg', step);
      badge.textContent = FEATURED_STEPS[step];
      if (step === 2) eggFound('featured');
    }
    badge.classList.remove('egg-pop');
    void badge.offsetWidth;                      // restart the little pop animation
    badge.classList.add('egg-pop');
  };
  badge.addEventListener('click', next);
  badge.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') next(e); });
}


// ===================== 6d3. "ENGINEERED BY CHAOS": THE LIVE SIGNAL (HOME PAGE) =====================
// Every few seconds the line scrambles into random symbols, then decodes back
// to "engineered by chaos" from left to right. The static grain, scanline and
// cursor are pure CSS (site.css section 21). It only runs while the line is on
// screen and the tab is visible, and not at all for people who turn motion off.
const STATIC_GLYPHS = '!<>-_/\\[]{}=+*^?#%01';

function setupStaticMark() {
  const el = $('.static-mark .sm-text');
  if (!el || reducedMotion) return;
  const target = el.textContent;
  let visible = true, timer = 0, raf = 0;

  function scramble() {
    const start = performance.now();
    const len = target.length;
    const dur = 900;                                 // how long one decode takes
    function step(now) {
      const p = Math.min((now - start) / dur, 1);
      const settled = Math.floor(p * len);          // letters already decoded, left to right
      let out = '';
      for (let i = 0; i < len; i++) {
        const c = target[i];
        if (c === ' ' || i < settled) out += c;
        else out += STATIC_GLYPHS[(Math.random() * STATIC_GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) raf = requestAnimationFrame(step);
      else { el.textContent = target; queue(); }
    }
    raf = requestAnimationFrame(step);
  }
  function queue() {
    clearTimeout(timer);
    timer = setTimeout(() => (visible && !document.hidden ? scramble() : queue()), 4500 + Math.random() * 2500);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(el);
  }
  setTimeout(scramble, 1200);                        // first one shortly after the page opens
}


// ===================== 6e. EASTER EGG: HOLD THE LOGO (HOME PAGE ONLY) =====================
// Press and HOLD the "engineered by chaos" logo in the header for 5 seconds
// on the home page, and a little message pops up. While you hold, the logo's
// gear spins faster and faster. Let go early and nothing happens (a normal
// quick click still just goes to the home page).
// The message isn't translated on purpose; it's the same in every language.
const TWIN_MESSAGE = 'anneyong twin 😉 i see u lynne';
const TWIN_HOLD_MS = 5000;

function setupTwinEgg() {
  if (!$('.hero-photo[data-folder="zynx"]')) return;   // only the home page (its hero photo comes from zynx/)
  const brand = $('.site-header .brand');
  if (!brand) return;

  let holdTimer = 0;
  let fired = false;                    // true right after the message popped
  let popup = null;
  let hideTimer = 0;

  function startHold(e) {
    if (e.button > 0) return;           // left mouse button / finger only
    fired = false;
    brand.classList.add('is-holding');
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      fired = true;
      brand.classList.remove('is-holding');
      show();
    }, TWIN_HOLD_MS);
  }
  function stopHold() {
    clearTimeout(holdTimer);
    brand.classList.remove('is-holding');
  }

  function show() {
    if (!popup) {
      popup = document.createElement('div');
      popup.className = 'egg-twin';
      popup.setAttribute('role', 'status');
      popup.innerHTML = '<p class="egg-twin-text"></p>';
      popup.addEventListener('click', hide);
      document.body.appendChild(popup);
      void popup.offsetWidth;           // so the pop-in animation plays the first time too
    }
    $('.egg-twin-text', popup).textContent = TWIN_MESSAGE;
    popup.classList.add('show');
    eggFound('twin');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, 6000);
  }
  function hide() {
    if (popup) popup.classList.remove('show');
  }

  brand.addEventListener('pointerdown', startHold);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(type => brand.addEventListener(type, stopHold));
  // After a successful hold, don't also follow the logo's link
  brand.addEventListener('click', e => {
    if (fired) { e.preventDefault(); fired = false; }
  });
  // Phones: a long press normally opens the "open link / copy link" menu. Not here.
  brand.addEventListener('contextmenu', e => e.preventDefault());
  brand.addEventListener('dragstart', e => e.preventDefault());
}


// ===================== 7. CONTACT FORM =====================
// Until you paste your Formspree ID into the form's action (see README),
// pressing Send opens the visitor's email app with the message filled in.

function setupContactForm() {
  const form = $('#contact-form');
  if (!form) return;
  const status = $('.form-status', form);
  form.noValidate = true;                 // we show our own messages, in the visitor's language
  const fields = $$('input[required], textarea[required]', form);

  // What exactly is wrong with this box? Returns a text key, or '' when it's fine.
  const problem = el => {
    if (!el.value.trim()) return `contact.need.${el.name}`;
    if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim())) return 'contact.badEmail';
    return '';
  };
  const check = el => {
    const key = problem(el);
    el.setAttribute('aria-invalid', String(!!key));
    const note = $('#' + el.getAttribute('aria-describedby'));
    note.textContent = key ? t(key) : '';
    return !key;
  };
  // once a box has been marked wrong, it clears the moment it's fixed
  fields.forEach(el => el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); }));
  document.addEventListener('langchange', () => fields.forEach(el => { if (el.getAttribute('aria-invalid') === 'true') check(el); }));
  const say = (text, bad) => { status.textContent = text; status.classList.toggle('is-error', !!bad); };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const wrong = fields.filter(el => !check(el));
    if (wrong.length) { say(''); wrong[0].focus(); return; }
    const data = new FormData(form);

    if (form.action.includes('YOUR_FORM_ID')) {
      const subject = encodeURIComponent('Portfolio contact from ' + (data.get('name') || ''));
      const body = encodeURIComponent(`${data.get('message') || ''}\n\n${data.get('name') || ''}\n${data.get('email') || ''}`);
      location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
      return;
    }

    say(t('contact.sending', 'Sending…'));
    try {
      const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      say(t('contact.sent', 'Thanks! Your message is on its way.'));
    } catch (err) {
      say(navigator.onLine ? t('contact.error', 'That didn’t send. Please email me directly.') : t('contact.offline', 'You’re offline, so nothing was sent. Reconnect and press Send again.'), true);
    }
  });
}


// ===================== 8. SONG EMBED + PROGRESS BARS =====================
// guitar.html: paste a YouTube or Spotify link into data-song-url="" and
// the player appears in place of "Coming soon".

function songEmbedURL(url) {
  const yt = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
  if (yt) return { src: `https://www.youtube-nocookie.com/embed/${yt[1]}`, height: 360 };
  const sp = url.match(/open\.spotify\.com\/(track|album|playlist|episode)\/(\w+)/);
  if (sp) return { src: `https://open.spotify.com/embed/${sp[1]}/${sp[2]}`, height: 152 };
  return null;
}

function setupSong() {
  const panel = $('.song-panel[data-song-url]');
  if (!panel) return;
  const embed = songEmbedURL(panel.dataset.songUrl.trim());
  if (!embed) return;
  $$('.song-soon', panel).forEach(el => (el.hidden = true));
  $('.song-embed', panel).innerHTML =
    `<iframe src="${embed.src}" height="${embed.height}" title="Twenty Three" loading="lazy"
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
}

// <div class="progress" data-value="80"><span></span></div>
function renderProgress() {
  $$('.progress[data-value]').forEach(bar => {
    const value = Math.max(0, Math.min(100, parseFloat(bar.dataset.value) || 0));
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuenow', String(value));
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');
    // wait one frame so the bar animates from 0
    const rtl = document.documentElement.dir === 'rtl';
    requestAnimationFrame(() => ($('span', bar).style.clipPath = `inset(0 ${rtl ? 0 : 100 - value}% 0 ${rtl ? 100 - value : 0}%)`));
  });
}


// ===================== 9. HOLIDAY SEASON =====================
// From 20 November to 5 January every year the site dresses up for
// Christmas and New Year: falling snow, a Santa hat on the logo's gear,
// fairy lights along the header and a greeting in the footer.
// On 6 January it goes back to normal BY ITSELF (nothing to push), and it
// comes back on its own next November.
// Preview it any day with ?season=xmas, or switch it off with ?season=off.

function isHolidaySeason(d) {
  const m = d.getMonth();                 // 0 = January ... 10 = November, 11 = December
  const day = d.getDate();
  return (m === 10 && day >= 20) || m === 11 || (m === 0 && day <= 5);
}

function setupSeason() {
  const force = new URLSearchParams(location.search).get('season');
  const now = new Date();
  if (force === 'off' || (force !== 'xmas' && !isHolidaySeason(now))) return;

  document.documentElement.classList.add('season-xmas');

  // Footer greeting: Christmas until the 25th, then New Year
  const newYear = (now.getMonth() === 11 && now.getDate() >= 26) || now.getMonth() === 0;
  const greet = $('.season-greeting');
  if (greet) {
    greet.dataset.i18n = newYear ? 'season.newyear' : 'season.xmas';
    greet.textContent = newYear ? '✨ Happy New Year from the workshop ✨' : '🎄 Merry Christmas & happy holidays 🎄';
    greet.hidden = false;
  }

  if (!reducedMotion) letItSnow();
}

// Falling snow: one see-through canvas over the page that never blocks clicks.
// Light on purpose (fewer flakes on phones), and it pauses when the tab is hidden.
function letItSnow() {
  const canvas = document.createElement('canvas');
  canvas.className = 'snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, flakes = [];
  // flake colour follows the theme (pale blue in light mode, so it still shows)
  const readSnow = () => getComputedStyle(canvas).getPropertyValue('--snow-rgb').trim() || '255, 255, 255';
  let snowRGB = readSnow();
  document.addEventListener('themechange', () => { snowRGB = readSnow(); });

  function size() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = w < 700 ? 24 : 48;
    while (flakes.length < count) flakes.push(newFlake(true));
    flakes.length = count;
  }
  function newFlake(anywhere) {
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: 0.7 + Math.random() * 2,                 // size
      speed: 0.25 + Math.random() * 0.75,         // falling speed
      drift: Math.random() * Math.PI * 2,         // where it is in its side-to-side sway
      alpha: 0.35 + Math.random() * 0.5,
    };
  }
  function frame() {
    if (!document.hidden) {
      ctx.clearRect(0, 0, w, h);
      flakes.forEach((f, i) => {
        f.y += f.speed;
        f.drift += 0.01;
        f.x += Math.sin(f.drift) * 0.35;
        if (f.y > h + 10) flakes[i] = newFlake(false);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${snowRGB}, ${f.alpha})`;
        ctx.fill();
      });
    }
    requestAnimationFrame(frame);
  }
  size();
  window.addEventListener('resize', size);
  requestAnimationFrame(frame);
}


// ===================== START EVERYTHING =====================
async function init() {
  buildChrome();
  setupSeason();          // Christmas & New Year look, only during the holidays
  drawIcons();
  addGears();
  setupLanguageSwitch();
  setupLightbox();
  setupTapFeedback();
  setupCardSpotlight();
  setupContactForm();
  setupLightModeEgg();
  setupFooterCat();
  setupTwinEgg();
  setupFeaturedEgg();
  setupStaticMark();
  setupSong();
  setupVideoPosters();
  setupReveal();
  setupSparks();

  // A link like about.html?lang=ja opens straight in Japanese
  const fromLink = new URLSearchParams(location.search).get('lang');
  await setLanguage(fromLink || storageGet('lang') || 'en');

  media = (await getJSON('assets/media.json')) || media;
  renderLogo();
  renderHero();
  renderGalleries();
  renderVideos();
  renderProgress();

  // Placeholder text and progress bars follow the language
  document.addEventListener('langchange', () => { renderGalleries(); renderProgress(); });
}

// If anything above ever breaks, the page still shows all its content
init().catch(err => {
  console.error(err);
  document.documentElement.classList.remove('lang-wait');
  $$('.reveal').forEach(el => el.classList.add('is-visible'));
});
