// tools/csp-hash.js : prints the sha256 of every inline <script> in the pages,
// in the form the Content-Security-Policy <meta> tag needs ('sha256-...').
// Run it after editing an inline script:   node tools/csp-hash.js
// then put the new value(s) into script-src in the CSP <meta> of every page.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const root = path.join(__dirname, '..');
const seen = new Map();
for (const file of fs.readdirSync(root).filter(f => f.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(root, file), 'utf8').replace(/<!--[\s\S]*?-->/g, '');   // skip comments
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (m[1].includes('ld+json')) continue;              // data, not code: doesn't need a hash
    const hash = "'sha256-" + crypto.createHash('sha256').update(m[2]).digest('base64') + "'";
    if (!seen.has(hash)) seen.set(hash, []);
    seen.get(hash).push(file);
  }
}
for (const [hash, files] of seen) console.log(hash, ' <-', files.join(', '));
