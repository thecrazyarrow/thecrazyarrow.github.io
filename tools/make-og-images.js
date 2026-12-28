/*
  tools/make-og-images.js : the picture people see when a page is shared
  ------------------------------------------------------------------------
  Makes one 1200 x 630 picture per page in assets/og/, using the page's own
  title, fonts and photo. Run it after changing a page title or a main photo:

      node tools/make-og-images.js

  Needs Playwright (npm install playwright). Not published with the site.
*/
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'og');

// page -> what goes on the right: a photo (and which part of it to show),
// 'model' = the live 3D model on that page, or nothing = the gear drawing
const PAGES = {
  index: { photo: 'zynx/hero .webp', at: '60% 50%' },
  projects: { photo: 'assets/images/projects/cement-printer/WhatsApp Image 2026-11-19 at 11.26.08 PM (1).webp', at: '88% 50%' },
  content: {},
  manufacturing: { model: 1 },
  industrial: { photo: 'assets/images/industrial/SPLENDOR BUILD PICS DURING UPGRADATION PROCESS/WhatsApp Image 2026-11-19 at 11.46.34 PM (1).webp', at: '50% 50%' },
  garage: { photo: 'assets/images/bikes/ava/MAIN ONE ON THE WEBSITE AVA.webp', at: '50% 45%' },
  guitar: { photo: 'assets/images/music/WhatsApp Image 2026-11-19 at 11.40.44 PM.webp', at: '50% 60%' },
  versatility: {},
  growth: {},
  about: { photo: 'assets/images/about/WhatsApp Image 2026-11-15 at 8.51.36 PM.webp', at: '50% 40%' },
};

const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] || 'application/octet-stream' });
    res.end(data);
  });
});

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise(done => server.listen(0, done));
  const site = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const only = process.argv.slice(2);

  await Promise.all(Object.entries(PAGES).filter(([name]) => !only.length || only.includes(name)).map(async ([name, right]) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
    await page.route(url => !url.href.startsWith(site), route => route.abort());      // nothing from other websites is needed
    await page.goto(`${site}${name}.html?season=off&lang=en`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('.site-header') && document.querySelector('.gears svg') && document.fonts.status === 'loaded');
    await page.evaluate(({ right, home }) => {
      const title = home ? 'Aaron Angel Netto' : document.querySelector('h1').textContent;
      const label = (document.querySelector('main .eyebrow, main .badge') || {}).textContent || '';
      const art = right.model ? document.querySelectorAll('.model-frame')[right.model] : document.querySelector('.gears svg');
      const card = document.createElement('div');
      card.className = 'og';
      card.innerHTML = `
        <p class="og-label"></p>
        <h1></h1>
        <p class="og-foot"><i class="brand-gear"></i><b>${home ? 'engineered by chaos' : 'Aaron Angel Netto'}</b><span>thecrazyarrow.com</span></p>
        <div class="og-right"></div>`;
      card.querySelector('h1').textContent = title;
      card.querySelector('.og-label').textContent = label;
      const box = card.querySelector('.og-right');
      if (right.photo) { const img = new Image(); img.src = encodeURI(right.photo); img.style.objectPosition = right.at; box.append(img); }
      else if (art) box.append(art);
      const css = document.createElement('style');
      css.textContent = `
        html { scrollbar-gutter: auto; }
        body > :not(.og) { display: none !important; }
        .og { position: relative; width: 1200px; height: 630px; overflow: hidden; background: var(--bg); padding: 56px 0 0 60px; }
        .og-label { font: 500 23px/1 var(--font-mono); color: var(--muted); margin: 0; }
        .og h1 { width: 610px; max-width: none; margin: 34px 0 0 -3px; font-size: ${home ? 118 : title.length > 34 ? 72 : 84}px; line-height: ${home ? 0.98 : 1.02}; font-stretch: ${home ? 118 : 110}%; letter-spacing: -0.04em; text-wrap: balance; }
        .og-foot { position: absolute; left: 60px; bottom: 54px; margin: 0; display: flex; align-items: center; font-size: 25px; line-height: 1; color: var(--text); max-width: none; }
        .og-foot .brand-gear { width: 25px; height: 25px; margin: 0 12px 0 0; }
        .og-foot b { font-weight: 650; }
        .og-foot span { font: 500 21px/1 var(--font-mono); color: var(--accent-light); margin-left: 22px; }
        .og-right { position: absolute; right: 0; top: 0; width: 500px; height: 630px; }
        .og-right img, .og-right .model-frame { width: 100%; height: 100%; object-fit: cover; aspect-ratio: auto; margin: 0; }
        .og-right .viewer-btn, .og-right .viewer-tap { display: none; }
        .og-right > svg { position: absolute; right: 48px; top: 62px; width: 440px; height: 506px; overflow: visible; }
        .og-right .gear-body { stroke: #625e56; }`;
      document.head.append(css);
      document.body.append(card);
    }, { right, home: name === 'index' });
    if (right.model) await page.waitForFunction(() => document.querySelector('.og .viewer-status').hidden, null, { timeout: 20000 });
    await page.evaluate(() => Promise.all([...document.querySelectorAll('.og img')].map(i => i.decode().catch(() => {}))));
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 86 });
    await page.close();
    console.log('  assets/og/' + name + '.jpg');
  }));

  await browser.close();
  server.close();
})();
