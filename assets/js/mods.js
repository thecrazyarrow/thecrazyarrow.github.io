/*
  ============================================================
  mods.js : the hidden extras (loaded on every page, after site.js)
  ============================================================
   1. The egg hunt: remembers which Easter eggs a visitor has found
      and pops an "achievement unlocked" note the first time.
   2. The terminal: press ` (or ~), or click the little >_ in the
      footer. Type "help" to see the commands.
   3. New eggs:
        Konami code  (↑ ↑ ↓ ↓ ← → ← → B A)  -> Ava does a wheelie across the screen
        type "chaos" anywhere                -> the page falls apart, then rebuilds itself
        type "nani"  anywhere                -> a manga impact frame (for the anime club)
      Phones have no keyboard, so the terminal can run all of them too
      (commands: ride, chaos, nani).

  It uses helpers from site.js ($, $$, t, setTheme, setLanguage, ...).
  Both files are loaded with "defer", so site.js always runs first.
  Everything here is in English on purpose, like the other eggs.
*/


// ===================== 1. THE EGG HUNT =====================

// Every egg on the site. "hint" is what the terminal's "eggs" command shows
// for the ones a visitor hasn't found yet.
const EGGS = [
  { id: 'terminal', name: 'Root access',      hint: 'Some sites have a back door. Try the key under Esc.' },
  { id: 'light',    name: 'Flashbanged',      hint: 'Light mode exists. It just doesn\'t want you.' },
  { id: 'cat',      name: 'That\'s all folks', hint: 'Keep scrolling after the end.' },
  { id: 'twin',     name: 'Twin',             hint: 'Hold the logo on the home page. Patiently.' },
  { id: 'featured', name: 'Hari san',         hint: 'Featured things like to be clicked. Twice.' },
  { id: 'konami',   name: 'Wheelie',          hint: 'Up up down down, and you know the rest.' },
  { id: 'chaos',    name: 'Engineered',       hint: 'Type the one word this site is built on.' },
  { id: 'nani',     name: 'NANI?!',           hint: 'Ask the site "what?!" the way anime does.' },
];

function foundEggs() {
  try { return JSON.parse(storageGet('eggsFound')) || []; } catch (e) { return []; }
}

// The achievement note (bottom corner, so it never covers the light-mode jokes at the top)
let modToast = null;
let modToastTimer = 0;
function modToastShow(title, sub) {
  if (!modToast) {
    modToast = document.createElement('div');
    modToast.className = 'mod-toast';
    modToast.setAttribute('role', 'status');
    modToast.innerHTML = '<span class="egg-gear" aria-hidden="true"></span><span><b class="mod-toast-title"></b><span class="mod-toast-sub"></span></span>';
    document.body.appendChild(modToast);
    void modToast.offsetWidth;   // so it slides in the very first time too
  }
  $('.mod-toast-title', modToast).textContent = title;
  $('.mod-toast-sub', modToast).textContent = sub;
  modToast.classList.add('show');
  clearTimeout(modToastTimer);
  modToastTimer = setTimeout(() => modToast.classList.remove('show'), 4200);
}

// site.js (and this file) send an "eggfound" event; only the FIRST find gets a note
document.addEventListener('eggfound', e => {
  const egg = EGGS.find(x => x.id === e.detail);
  const found = foundEggs();
  if (!egg || found.includes(egg.id)) return;
  found.push(egg.id);
  storageSet('eggsFound', JSON.stringify(found));
  // Let the other jokes (cat, toast, ...) play first, then show the score
  setTimeout(() => {
    const all = found.length === EGGS.length;
    modToastShow(`Achievement unlocked: ${egg.name}`,
      all ? `All ${EGGS.length} eggs found. You're as chaotic as me.` : `${found.length} / ${EGGS.length} eggs found`);
  }, 900);
});


// ===================== 2. THE TERMINAL =====================

// t() gives HTML (like "Ava &amp; Toraa"). This turns it into plain text.
function plain(html) {
  const el = document.createElement('textarea');
  el.innerHTML = html || '';
  return el.value.replace(/<[^>]*>/g, '');
}

// "garage.html" -> "garage", and "index.html" -> "home"
const pageName = file => (file === 'index.html' ? 'home' : file.replace('.html', ''));
const currentPage = () => pageName(location.pathname.split('/').pop() || 'index.html');

const TERM_COMMANDS = {
  help:     'show this list',
  whoami:   'who built this place',
  neofetch: 'system info, chaos edition',
  ls:       'list the pages',
  cd:       'go to a page (cd garage, cd ..)',
  pwd:      'where am I',
  projects: 'the builds',
  garage:   'Ava & Toraa, the bikes',
  cv:       'download my CV',
  contact:  'how to reach me',
  lang:     'switch language (lang en | ja | ar)',
  theme:    'theme dark | theme light',
  eggs:     'your Easter egg score',
  ride:     'take Ava out',
  chaos:    'unleash it',
  nani:     '...',
  history:  'commands you typed',
  date:     'today',
  echo:     'say something',
  clear:    'clean the screen',
  exit:     'close the terminal',
};

let term = null;            // the panel, built the first time it opens
let termOut = null;         // where the lines go
let termInput = null;
let termReturnFocus = null; // what had focus before, so closing puts you back there
const termHistory = (() => { try { return JSON.parse(sessionGet('termHistory')) || []; } catch (e) { return []; } })();
let termHistoryPos = termHistory.length;

function termPrompt() { return `aaron@chaos:~${currentPage() === 'home' ? '' : '/' + currentPage()}$`; }

// Prints one line. cls = 'ok' | 'err' | 'dim' | 'accent' for colour.
// Pass an array of strings and {text, href} objects to mix in links.
function termPrint(parts, cls) {
  const line = document.createElement('div');
  line.className = 'term-line' + (cls ? ' term-' + cls : '');
  (Array.isArray(parts) ? parts : [parts]).forEach(p => {
    if (typeof p === 'string') { line.appendChild(document.createTextNode(p)); return; }
    const a = document.createElement('a');
    a.href = p.href;
    a.textContent = p.text;
    if (/^https?:/.test(p.href)) { a.target = '_blank'; a.rel = 'noopener'; }
    line.appendChild(a);
  });
  termOut.appendChild(line);
  termOut.scrollTop = termOut.scrollHeight;
}

function buildTerminal() {
  term = document.createElement('div');
  term.className = 'term';
  term.setAttribute('role', 'dialog');
  term.setAttribute('aria-label', 'Terminal');
  term.innerHTML = `
    <div class="term-bar">
      <span class="term-dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="term-title">aaron@thecrazyarrow: ~</span>
      <button type="button" class="term-close" aria-label="Close terminal">×</button>
    </div>
    <div class="term-out" aria-live="polite"></div>
    <form class="term-form" autocomplete="off">
      <label class="term-prompt" for="term-input"></label>
      <input id="term-input" class="term-input" type="text" spellcheck="false"
             autocapitalize="off" autocorrect="off" enterkeyhint="send">
    </form>`;
  document.body.appendChild(term);
  termOut = $('.term-out', term);
  termInput = $('.term-input', term);

  $('.term-close', term).addEventListener('click', closeTerminal);
  // clicking anywhere in the panel (but not on a link) puts the cursor back in the input
  term.addEventListener('click', e => { if (!e.target.closest('a, button') && !getSelection().toString()) termInput.focus(); });

  $('.term-form', term).addEventListener('submit', e => {
    e.preventDefault();
    const raw = termInput.value;
    termInput.value = '';
    termPrint(`${termPrompt()} ${raw}`, 'dim');
    if (raw.trim()) {
      termHistory.push(raw);
      if (termHistory.length > 50) termHistory.shift();
      sessionSet('termHistory', JSON.stringify(termHistory));
    }
    termHistoryPos = termHistory.length;
    runCommand(raw.trim());
  });

  termInput.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); closeTerminal(); }
    else if (e.key === 'ArrowUp' && termHistoryPos > 0) {
      e.preventDefault();
      termInput.value = termHistory[--termHistoryPos];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      termHistoryPos = Math.min(termHistoryPos + 1, termHistory.length);
      termInput.value = termHistory[termHistoryPos] || '';
    } else if (e.key === 'Tab') {
      e.preventDefault();
      tabComplete();
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      termOut.textContent = '';
    }
  });

  termPrint('chaos-os v2 · type "help" to see what you can do.', 'accent');
}

// Tab finishes a command name, or a page name after "cd"
function tabComplete() {
  const v = termInput.value;
  const cdMatch = v.match(/^(cd|open)\s+(\S*)$/);
  const pool = cdMatch ? PAGES.map(p => pageName(p.file)) : Object.keys(TERM_COMMANDS);
  const word = cdMatch ? cdMatch[2] : v.trim();
  const hits = pool.filter(x => x.startsWith(word));
  if (hits.length === 1) termInput.value = cdMatch ? `${cdMatch[1]} ${hits[0]}` : hits[0] + ' ';
  else if (hits.length > 1) termPrint(hits.join('   '), 'dim');
}

function openTerminal() {
  if (!term) buildTerminal();
  $('.term-prompt', term).textContent = termPrompt();
  termReturnFocus = document.activeElement;
  term.classList.add('open');
  setTimeout(() => termInput.focus(), 30);
  eggFound('terminal');
}

function closeTerminal() {
  if (!term) return;
  term.classList.remove('open');
  sessionSet('termReopen', '');
  if (termReturnFocus && termReturnFocus.focus) termReturnFocus.focus();
}

function runCommand(line) {
  if (!line) return;
  const [cmd, ...args] = line.split(/\s+/);
  const arg = args.join(' ');
  const c = cmd.toLowerCase();

  switch (c) {
    case 'help':
      Object.entries(TERM_COMMANDS).forEach(([name, what]) => termPrint(`  ${name.padEnd(10)} ${what}`));
      termPrint('Tab completes, ↑ ↓ scroll your history, Esc closes.', 'dim');
      break;

    case 'whoami':
      termPrint('Aaron Angel Netto · the crazy arrow', 'accent');
      termPrint(plain(t('footer.about')) || 'Engineer, maker and creator, based in Kuwait.');
      termPrint('ADHD as a weapon. Engineered by chaos.', 'dim');
      break;

    case 'neofetch': {
      const logo = [
        '   ___  ___  ___ ',
        '  | __|| _ \\/ __|',
        '  | _| | _ \\ (__ ',
        '  |___||___/\\___|',
        '                 ',
        '  engineered by  ',
        '      chaos      ',
      ];
      const found = foundEggs().length;
      const info = [
        ['aaron@thecrazyarrow', ''],
        ['-------------------', ''],
        ['OS', 'chaos-os v2 (static, no framework)'],
        ['Host', location.host || 'thecrazyarrow.com'],
        ['Shell', 'ADHD (hyperfocus edition)'],
        ['Bikes', 'Ava (135cc Splendor), Toraa (Hunter 350)'],
        ['Languages', 'EN · 日本語 · عربي'],
        ['Theme', isLight() ? 'light (you chose this)' : 'dark (as it should be)'],
        ['Eggs', `${found} / ${EGGS.length} found`],
      ];
      logo.forEach((row, i) => {
        const [k, v] = info[i] || ['', ''];
        termPrint(row + '  ' + (v ? `${k}: ${v}` : k), i < 4 ? 'accent' : '');
      });
      info.slice(logo.length).forEach(([k, v]) => termPrint(' '.repeat(19) + `${k}: ${v}`));
      break;
    }

    case 'ls':
      termPrint(PAGES.map(p => pageName(p.file) + '/').join('   '));
      termPrint('cv.pdf   secrets/', 'dim');
      break;

    case 'pwd':
      termPrint('/home/aaron' + (currentPage() === 'home' ? '' : '/' + currentPage()));
      break;

    case 'cd':
    case 'open': {
      let target = arg.toLowerCase().replace(/\/$/, '').replace(/\.html$/, '');
      if (!target || target === '~' || target === '..' || target === '/' || target === 'index') target = 'home';
      if (target === 'secrets') { termPrint('cd: secrets: Permission denied (find them yourself)', 'err'); break; }
      const page = PAGES.find(p => pageName(p.file) === target);
      if (!page) { termPrint(`cd: ${arg}: No such page. Try "ls".`, 'err'); break; }
      if (target === currentPage()) { termPrint('You are already here.', 'dim'); break; }
      termPrint(`→ ${plain(page.en)}`, 'ok');
      sessionSet('termReopen', '1');   // the terminal opens again on the next page
      setTimeout(() => { location.href = page.file; }, 250);
      break;
    }

    case 'projects':
      ['cement', 'splint', 'guitar', 'arm'].forEach(k => {
        const title = plain(t(`projects.${k}.title`));
        if (title) termPrint(`  ▸ ${title}`);
      });
      termPrint(['More on the ', { text: 'projects page', href: 'projects.html' }, '.'], 'dim');
      break;

    case 'garage':
      [['ava', 'Ava'], ['toraa', 'Toraa']].forEach(([key, name]) => {
        termPrint(`${name} · ${plain(t(`garage.${key}.model`))} · ${plain(t(`garage.${key}.badge`))}`, 'accent');
        // every mod line that exists for this bike: e1, e2 ... i1 ... m1 ... b1 ... el1 ...
        ['e', 'i', 'm', 'b', 'el'].forEach(group => {
          for (let n = 1; n <= 8; n++) {
            const text = plain(t(`garage.${key}.${group}${n}`));
            if (text) termPrint(`  ▸ ${text}`);
          }
        });
      });
      termPrint(['Photos in the ', { text: 'garage', href: 'garage.html' }, '. Or type "ride".'], 'dim');
      break;

    case 'cv': {
      const a = document.createElement('a');
      a.href = CV;
      a.download = '';
      document.body.appendChild(a);
      a.click();
      a.remove();
      termPrint('Downloading Aaron_Angel_Netto_CV.pdf ...', 'ok');
      break;
    }

    case 'contact':
    case 'hire':
      termPrint(['email     ', { text: EMAIL, href: 'mailto:' + EMAIL }]);
      termPrint(['linkedin  ', { text: 'aaron-angel-netto', href: LINKEDIN }]);
      termPrint(['form      ', { text: 'about.html#contact', href: 'about.html#contact' }]);
      break;

    case 'lang': {
      const code = arg.toLowerCase();
      if (!(code in LANGS)) { termPrint('usage: lang en | ja | ar', 'err'); break; }
      storageSet('lang', code);
      setLanguage(code);
      termPrint({ en: 'Language: English', ja: '言語：日本語', ar: 'اللغة: العربية' }[code], 'ok');
      break;
    }

    case 'theme':
      if (arg === 'dark') {
        if (!isLight()) { termPrint('Already dark. Your eyes thank you.', 'dim'); break; }
        setTheme(false);
        syncToggle();
        termPrint('Welcome back to the dark side.', 'ok');
      } else if (arg === 'light') {
        if (isLight()) { termPrint('Already light. Somehow.', 'dim'); break; }
        termPrint(plain(t('egg.3')) || 'Nope. I won\'t allow it.', 'err');
        termPrint('(only root can do that)', 'dim');
      } else termPrint('usage: theme dark | theme light', 'err');
      break;

    case 'sudo':
      if (args[0] === 'theme' && args[1] === 'light') {
        if (isLight()) { termPrint('Already light. Somehow.', 'dim'); break; }
        termPrint('[sudo] password for aaron: ********', 'dim');
        termPrint('Fine. You asked for it.', 'accent');
        setTimeout(() => { setTheme(true); syncToggle(); }, 500);
      } else if (args[0] === 'rm') {
        runCommand(args.join(' '));
      } else if (!args.length) {
        termPrint('usage: sudo <command>', 'err');
      } else {
        termPrint('you are not in the sudoers file. This incident will be reported.', 'err');
      }
      break;

    case 'rm':
      if (/-\w*r\w*f|-\w*f\w*r/.test(arg)) termPrint('Nice try. Chaos is load-bearing here.', 'err');
      else termPrint('rm: nothing here is disposable.', 'err');
      break;

    case 'eggs': {
      const found = foundEggs();
      termPrint(`Easter eggs: ${found.length} / ${EGGS.length}`, 'accent');
      EGGS.forEach(egg => {
        if (found.includes(egg.id)) termPrint(`  [x] ${egg.name}`, 'ok');
        else termPrint(`  [ ] ???  hint: ${egg.hint}`, 'dim');
      });
      break;
    }

    case 'ride':  closeTerminal(); setTimeout(rideAva, 250); break;
    case 'chaos': closeTerminal(); setTimeout(unleashChaos, 250); break;
    case 'nani':  closeTerminal(); setTimeout(naniFrame, 250); break;

    case 'history':
      termHistory.forEach((h, i) => termPrint(`  ${String(i + 1).padStart(3)}  ${h}`));
      break;

    case 'date':
      termPrint(new Date().toString());
      break;

    case 'echo':
      termPrint(arg);
      break;

    case 'clear':
    case 'cls':
      termOut.textContent = '';
      break;

    case 'exit':
    case 'quit':
    case 'q':
      closeTerminal();
      break;

    case 'hello': case 'hi': case 'hey':
      termPrint('hello boyo konnichiwa 👋', 'accent');
      break;

    case 'vim': case 'vi': case 'nano':
      termPrint('No editors here. Everything is final. (It\'s a website.)', 'dim');
      break;

    default:
      termPrint(`command not found: ${cmd}. Try "help".`, 'err');
  }
}

// The light-mode switch in the header keeps its own on/off state; keep it in step
function syncToggle() {
  const toggle = $('.theme-toggle');
  if (toggle) toggle.setAttribute('aria-checked', String(isLight()));
}

// True when someone is typing into a box (so ` and letters don't trigger anything)
function typingInField(e) {
  const el = e.target;
  return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
}

function setupTerminal() {
  document.addEventListener('keydown', e => {
    if (typingInField(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '`' || e.key === '~') {
      e.preventDefault();
      if (term && term.classList.contains('open')) closeTerminal(); else openTerminal();
    }
  });

  // The little >_ in the footer: the way in for phones
  const copyright = $('.site-footer .copyright');
  if (copyright) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'term-launch';
    btn.setAttribute('aria-label', 'Open terminal');
    btn.title = 'Terminal';
    btn.textContent = '>_';
    btn.addEventListener('click', openTerminal);
    copyright.append(' ', btn);
  }

  // Came here with "cd"? Open again where we left off.
  if (sessionGet('termReopen') === '1') {
    openTerminal();
    termPrint(`Now in ~/${currentPage()}`, 'ok');
  }
}


// ===================== 3a. KONAMI CODE: AVA DOES A WHEELIE =====================
// A side view of Ava (the Splendor) drawn in SVG: no headlight (it got deleted
// in real life too), tall forks, dual-sport tyres. She rides across the bottom
// of the screen, pops a wheelie in the middle and leaves a trail of exhaust.

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

function wheelSVG(cx, cy) {
  // tyre, rim, and spokes (the spokes spin)
  let spokes = '';
  for (let a = 0; a < 180; a += 30) spokes += `<rect x="${cx - 0.5}" y="${cy - 7}" width="1" height="14" transform="rotate(${a} ${cx} ${cy})"/>`;
  return `<circle class="ava-tyre" cx="${cx}" cy="${cy}" r="8"/>
    <circle class="ava-rim" cx="${cx}" cy="${cy}" r="5.5"/>
    <g class="ava-spokes">${spokes}</g>
    <circle class="ava-hub" cx="${cx}" cy="${cy}" r="1.5"/>`;
}

const AVA_SVG = `<svg class="ava-bike" viewBox="0 0 64 40" aria-hidden="true">
  <line class="ava-pipe"   x1="31" y1="28" x2="5" y2="23"/>
  <line class="ava-frame"  x1="14" y1="30" x2="29" y2="26"/>
  <polyline class="ava-frame" points="8,12 22,13 43,13 47,8"/>
  <line class="ava-frame"  x1="42" y1="13" x2="37" y2="25"/>
  <rect class="ava-engine" x="26" y="17" width="12" height="10" rx="1"/>
  <line class="ava-fins"   x1="28" y1="20" x2="36" y2="20"/>
  <line class="ava-fins"   x1="28" y1="23" x2="36" y2="23"/>
  <rect class="ava-seat"   x="13" y="9.5" width="16" height="3.5" rx="1.5"/>
  <path class="ava-tank"   d="M28 13 L30 7 H40 Q44 7 44 11 L43 13 Z"/>
  <rect class="ava-plate"  x="5" y="11" width="5" height="4"/>
  <line class="ava-fork"   x1="47" y1="6" x2="50" y2="30"/>
  <line class="ava-bar"    x1="44" y1="6" x2="51" y2="3"/>
  ${wheelSVG(14, 30)}
  ${wheelSVG(50, 30)}
</svg>`;

let riding = false;
function rideAva() {
  if (riding) return;
  riding = true;
  eggFound('konami');

  const ride = document.createElement('div');
  ride.className = 'mod-ride' + (reducedMotion ? ' still' : '');
  ride.setAttribute('role', 'status');
  ride.innerHTML = `<div class="ava-body">${AVA_SVG}<span class="ava-bubble">BRAAAP!</span></div>`;
  document.body.appendChild(ride);

  // Exhaust puffs: little squares left behind the pipe, drifting up and fading
  let puffTimer = 0;
  if (!reducedMotion) {
    puffTimer = setInterval(() => {
      const bike = $('.ava-bike', ride);
      if (!bike) return;
      const r = bike.getBoundingClientRect();
      const puff = document.createElement('i');
      puff.className = 'ava-puff';
      puff.style.left = (r.left + r.width * 0.06) + 'px';
      puff.style.top = (r.top + r.height * 0.55) + 'px';
      document.body.appendChild(puff);
      puff.addEventListener('animationend', () => puff.remove());
    }, 70);
  }

  const done = () => {
    clearInterval(puffTimer);
    ride.remove();
    riding = false;
  };
  if (reducedMotion) setTimeout(done, 2600);
  else ride.addEventListener('animationend', e => { if (e.target === ride) done(); });
}


// ===================== 3b. TYPE "CHAOS": THE PAGE FALLS APART =====================
// Every block on the page gets knocked a bit out of place and every heading
// scrambles into symbols. Then it all snaps back and decodes: engineered.

let chaosRunning = false;
function unleashChaos() {
  if (chaosRunning) return;
  chaosRunning = true;
  eggFound('chaos');

  // Knock things out of place (skipped for people who turn motion off)
  const blocks = reducedMotion ? [] : $$('main section, main .card, main h1, main h2, main img, .site-header, .site-footer').slice(0, 80);
  blocks.forEach(el => {
    el.classList.add('chaos-piece');
    el.style.setProperty('--cx', ((Math.random() - 0.5) * 60).toFixed(1) + 'px');
    el.style.setProperty('--cy', ((Math.random() - 0.5) * 40).toFixed(1) + 'px');
    el.style.setProperty('--cr', ((Math.random() - 0.5) * 10).toFixed(1) + 'deg');
  });
  document.documentElement.classList.add('chaos-on');

  // Scramble headings that are plain text (ones with icons inside are left alone)
  const heads = $$('main h1, main h2, main h3').filter(h => h.children.length === 0 && h.textContent.trim());
  const saved = heads.map(h => h.textContent);
  const glyphs = typeof STATIC_GLYPHS === 'string' ? STATIC_GLYPHS : '!<>-_/\\[]{}=+*^?#%01';
  const scrambleOnce = settledShare => heads.forEach((h, i) => {
    const text = saved[i];
    const settled = Math.floor(settledShare * text.length);
    h.textContent = [...text].map((ch, j) => (ch === ' ' || j < settled ? ch : glyphs[(Math.random() * glyphs.length) | 0])).join('');
  });

  const start = performance.now();
  const MESS = 1400, FIX = 900;                 // ms of mess, then ms to put it back
  function step(now) {
    const elapsed = now - start;
    if (elapsed < MESS) scrambleOnce(0);
    else if (elapsed < MESS + FIX) {
      document.documentElement.classList.remove('chaos-on');
      scrambleOnce((elapsed - MESS) / FIX);
    } else {
      heads.forEach((h, i) => { h.textContent = saved[i]; });
      setTimeout(() => {
        blocks.forEach(el => { el.classList.remove('chaos-piece'); ['--cx', '--cy', '--cr'].forEach(p => el.style.removeProperty(p)); });
      }, 700);
      modToastShow('...engineered.', 'Order restored. For now.');
      chaosRunning = false;
      return;
    }
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}


// ===================== 3c. TYPE "NANI": A MANGA IMPACT FRAME =====================
// For the anime club. Speed lines burst out from the middle, "NANI?!" slams
// onto the screen, and it fades away. Click or press anything to skip.

function naniFrame() {
  if ($('.mod-nani')) return;
  eggFound('nani');
  const el = document.createElement('div');
  el.className = 'mod-nani' + (reducedMotion ? ' still' : '');
  el.setAttribute('role', 'status');
  el.innerHTML = '<div class="nani-lines" aria-hidden="true"></div><p class="nani-text"><span lang="ja">何？！</span><b>NANI?!</b></p>';
  document.body.appendChild(el);
  const close = () => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 400);
    document.removeEventListener('keydown', close);
  };
  el.addEventListener('click', close);
  document.addEventListener('keydown', close);
  setTimeout(close, 2200);
}


// ===================== 3d. LISTENING FOR THE SECRET INPUTS =====================
function setupSecretInputs() {
  let konamiPos = 0;
  let typed = '';
  document.addEventListener('keydown', e => {
    if (typingInField(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;

    // Konami code: each key must be the next one in the list, or it starts over
    if (key === KONAMI[konamiPos]) {
      konamiPos++;
      if (konamiPos === KONAMI.length) { konamiPos = 0; rideAva(); }
    } else konamiPos = key === KONAMI[0] ? 1 : 0;

    // Words typed straight onto the page (no box needed)
    if (key.length === 1 && /[a-z]/.test(key)) {
      typed = (typed + key).slice(-10);
      if (typed.endsWith('chaos')) { typed = ''; unleashChaos(); }
      else if (typed.endsWith('nani')) { typed = ''; naniFrame(); }
    }
  });
}



// ===================== 4. LIGHT MODE WEARS OFF =====================
// Light mode doesn't last. From the moment it switches on, the page slowly
// slides back to dark over 2 minutes: the grey-white dims towards black and
// the sky blue warms back into orange, a tiny step every quarter second, so
// you never see it move, you just notice it's darker. At the end it's fully
// dark mode again. It keeps counting across pages (sessionStorage), and
// flipping the switch back to dark yourself stops it straight away.
const LIGHT_LIFETIME_MS = 2 * 60 * 1000;

// Every colour that changes, as [light, dark]. Hex colours or "r, g, b" lists.
// Text needs care: navy text going to cream while the page goes grey-white to
// black would meet the page at the same grey halfway and vanish. So text gets
// [light, dark, darkest-before-the-flip, lightest-after-the-flip]: it deepens
// while the page dims, flips to light at the halfway point (a quick 0.6 s
// crossfade), then settles to its dark-mode colour. Readable the whole way.
const FADE_COLOURS = {
  '--bg':              ['#e9edf1', '#0b0907'],
  '--surface':         ['#f6f8fa', '#16110d'],
  '--surface-2':       ['#e0e8ef', '#1f1812'],
  '--line':            ['#bcd6ea', '#4a2e18'],
  '--accent':          ['#1497e0', '#ff7a1a'],
  '--accent-light':    ['#0a7cc0', '#ffa552'],
  '--text':            ['#0c2238', '#f5ebe0', '#000000', '#ffffff'],
  '--muted':           ['#4b6378', '#a8927e', '#0c2238', '#efe3d6'],
  '--rivet-hi':        ['#d3e3ef', '#6b4426'],
  '--rivet-lo':        ['#9cc4e0', '#3a2416'],
  '--accent-rgb':      ['20, 151, 224', '255, 122, 26'],
  '--accent-light-rgb':['86, 190, 245', '255, 165, 82'],
  '--line-rgb':        ['188, 214, 234', '74, 46, 24'],
  '--spot-core-rgb':   ['186, 230, 255', '255, 214, 170'],
  '--spark-rgb':       ['56, 168, 235', '255, 165, 82'],
  '--spark-glow-rgb':  ['20, 151, 224', '255, 110, 20'],
  '--snow-rgb':        ['120, 175, 215', '255, 255, 255'],
  // only used while fading (site.css section 36): bits that light mode draws without variables
  '--fade-sky':        ['#d3e6f5', '#0b0907'],   // the glow at the top of the page
  '--fade-on-accent':  ['#ffffff', '#0b0907', '#ffffff', '#0b0907'],   // text on blue/orange buttons
  '--fade-ind-surface':['#f6f8fa', '#130f0b'],   // cards on the industrial page
};

const toRGB = v => v.startsWith('#')
  ? [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16))
  : v.split(',').map(Number);
const FADE_PARSED = Object.entries(FADE_COLOURS).map(([name, [a, b, before, after]]) =>
  [name, toRGB(a), toRGB(b), a.startsWith('#'), before && toRGB(before), after && toRGB(after)]);
const mixRGB = (a, b, k) => a.map((x, i) => Math.round(x + (b[i] - x) * k));
let fadeFlipped = false;   // has the text flipped to light yet?

let fadeTimer = 0;
let fadeApplying = false;   // true while WE change the theme, so our own event doesn't restart the clock

function clearFade() {
  clearInterval(fadeTimer);
  fadeTimer = 0;
  const root = document.documentElement;
  FADE_PARSED.forEach(([name]) => root.style.removeProperty(name));
  root.classList.remove('light-fading');
}

function fadeStep() {
  const since = Number(sessionGet('lightSince')) || Date.now();
  const p = Math.min((Date.now() - since) / LIGHT_LIFETIME_MS, 1);
  // a gentle start and a gentle landing (smoothstep), steady in the middle
  const k = p * p * (3 - 2 * p);
  const root = document.documentElement;
  // the text flip at halfway: switch on a short colour crossfade for it
  if ((k >= 0.5) !== fadeFlipped) {
    fadeFlipped = k >= 0.5;
    root.classList.add('theme-switching');
    setTimeout(() => root.classList.remove('theme-switching'), 650);
  }
  FADE_PARSED.forEach(([name, a, b, hex, before, after]) => {
    const mix = !before ? mixRGB(a, b, k)
      : k < 0.5 ? mixRGB(a, before, k * 2)
      : mixRGB(after, b, (k - 0.5) * 2);
    root.style.setProperty(name, hex ? `rgb(${mix.join(',')})` : mix.join(', '));
  });
  // phone browser bar follows the page colour
  const meta = $('meta[name="theme-color"]');
  if (meta && !document.body.classList.contains('theme-guitar')) meta.content = root.style.getPropertyValue('--bg');
  fadeApplying = true;
  document.dispatchEvent(new Event('themechange'));   // sparks and snow re-read their colours
  fadeApplying = false;

  if (p >= 1) {
    clearFade();
    fadeApplying = true;
    setTheme(false);          // officially dark again (switch, storage, everything)
    fadeApplying = false;
    syncToggle();
    sessionSet('lightSince', '');
    modToastShow('Light mode wore off.', 'Your eyes are safe again. You\'re welcome.');
  }
}

function startFade(fresh) {
  if (fresh || !sessionGet('lightSince')) sessionSet('lightSince', String(Date.now()));
  fadeFlipped = false;
  clearInterval(fadeTimer);
  document.documentElement.classList.add('light-fading');
  fadeTimer = setInterval(fadeStep, 250);
  fadeStep();
}

function setupLightFade() {
  document.addEventListener('themechange', () => {
    if (fadeApplying) return;
    const light = isLight();
    if (light && !fadeTimer) startFade(true);          // just switched on: the clock starts
    else if (!light && fadeTimer) { clearFade(); sessionSet('lightSince', ''); }   // switched off by hand
  });
  // Opened a new page while light mode was still on: carry on where it was
  if (isLight()) startFade(false);
}

// ===================== START =====================
setupTerminal();
setupSecretInputs();
setupLightFade();

// A hello for anyone who opens the browser's developer tools
console.log('%cengineered by chaos', 'color:#ff7a1a;font:700 16px monospace');
console.log('%cLooking under the hood? Press ` to open the terminal. Type "help".', 'color:#a8927e;font:12px monospace');
