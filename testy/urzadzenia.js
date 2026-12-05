// Sonda urządzeń: node urzadzenia.js <url> <katalog> [filtr]
const { chromium, devices } = require('playwright');
const fs = require('fs'); const path = require('path');
const [URL0, WYJ, FILTR] = process.argv.slice(2);
const dotyk = (w, h) => ({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: devices['iPad Pro 11'].userAgent });
const komp = (w, h) => ({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
const URZ = [
  ['iPhone SE (1. gen) 320', devices['iPhone SE']],
  ['iPhone SE (3. gen) 375', devices['iPhone SE (3rd gen)']],
  ['iPhone 15 Pro 393', devices['iPhone 15 Pro']],
  ['iPhone 15 Pro Max 430', devices['iPhone 15 Pro Max']],
  ['iPhone 15 Pro poziomo 852', devices['iPhone 15 Pro landscape']],
  ['iPad Mini 768', devices['iPad Mini']],
  ['iPad Mini poziomo 1024', devices['iPad Mini landscape']],
  ['iPad emulowany pion 656', devices['iPad (gen 11)']],
  ['iPad emulowany poziomo 944', devices['iPad (gen 11) landscape']],
  ['iPad Fryderyka pion 820', dotyk(820, 1180)],
  ['iPad Fryderyka poziomo 1180', dotyk(1180, 820)],
  ['iPad Fryderyka poziomo, pasek Safari 1180x700', dotyk(1180, 700)],
  ['iPad Pro 11 834', devices['iPad Pro 11']],
  ['iPad Pro 11 poziomo 1194', devices['iPad Pro 11 landscape']],
  ['iPad Pro 13 1032', dotyk(1032, 1376)],
  ['iPad Pro 13 poziomo 1376', dotyk(1376, 1032)],
  ['MacBook Air 13 1280', komp(1280, 800)],
  ['MacBook Pro 14 1512', komp(1512, 982)],
  ['Laptop 1440', komp(1440, 900)],
  ['Monitor FHD 1920', komp(1920, 1080)],
  ['Monitor 2K 2560', komp(2560, 1440)],
].filter(([n]) => !FILTR || n.includes(FILTR));
const WIDOKI = ['pulpit', 'kalendarz', 'jazdy', 'postepy', 'analiza'];

const audyt = () => {
  const vw = document.documentElement.clientWidth, wyn = { przewijanieX: document.documentElement.scrollWidth - vw, wystaje: [], uciete: [], male: [], drobne: [] };
  const opis = (el) => { const t = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40); return el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : '') + (t ? ` „${t}”` : ''); };
  const widoczny = (el) => { const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const wPrzewijanym = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(s.overflowX)) return true; } return false; };
  for (const el of document.querySelectorAll('body *')) {
    if (!widoczny(el) || el.closest('svg') && el.tagName !== 'svg') continue;
    const r = el.getBoundingClientRect();
    if ((r.right > vw + 1 || r.left < -1) && !wPrzewijanym(el)) wyn.wystaje.push(`${opis(el)} [${Math.round(r.left)}…${Math.round(r.right)}]`);
    const s = getComputedStyle(el);
    if (el.children.length === 0 && el.textContent.trim() && (s.overflow === 'hidden' || s.textOverflow === 'ellipsis' || s.overflowX === 'hidden') && el.scrollWidth > el.clientWidth + 1) wyn.uciete.push(`${opis(el)} (${el.scrollWidth}>${el.clientWidth})`);
    if (el.children.length === 0 && el.textContent.trim() && parseFloat(s.fontSize) < 11) wyn.drobne.push(`${opis(el)} ${s.fontSize}`);
  }
  for (const el of document.querySelectorAll('a[href], button, [role=link], [role=button], tr[tabindex], th.sort, input, select, [aria-pressed]')) {
    if (!widoczny(el)) continue; const r = el.getBoundingClientRect();
    if (r.height < 32 || r.width < 32) wyn.male.push(`${opis(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
  }
  // tekst wylewający się z własnego pudełka (np. liczby nachodzące na sąsiada)
  wyn.wylewa = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg') || !widoczny(el)) continue;
    const s = getComputedStyle(el); if (s.display.startsWith('inline') || s.overflowX !== 'visible') continue;
    if ([...el.children].some((c) => !getComputedStyle(c).display.startsWith('inline'))) continue;
    if (!el.textContent.trim()) continue;
    const rg = document.createRange(); rg.selectNodeContents(el); const rt = rg.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (rt.right > r.right + 1.5 || rt.left < r.left - 1.5) wyn.wylewa.push(`${opis(el)} (+${Math.round(Math.max(rt.right - r.right, r.left - rt.left))}px)`);
  }
  for (const k of ['wystaje', 'uciete', 'male', 'drobne', 'wylewa']) wyn[k] = [...new Set(wyn[k])];
  return wyn;
};

(async () => {
  fs.mkdirSync(WYJ, { recursive: true });
  const b = await chromium.launch(); const raport = {};
  for (const [nazwa, cfg] of URZ) {
    const ctx = await b.newContext({ ...cfg, reducedMotion: 'reduce', locale: 'pl-PL' });
    await ctx.route('**/*', (r) => {
      const u = new URL(r.request().url());
      if (u.hostname === '127.0.0.1') return r.continue();
      if (process.env.ZRODLA) { // stara wersja: ikony i czcionka z oryginalnych plików (unpkg/Google), jak w zrzuty.js
        const S = path.resolve(__dirname, '..');
        if (u.hostname === 'unpkg.com') return r.fulfill({ path: path.join(S, 'ph/pkg/package/src', u.pathname.replace('/@phosphor-icons/web@2.1.1/src/', '')), contentType: u.pathname.endsWith('.css') ? 'text/css' : 'font/woff2', headers: { 'access-control-allow-origin': '*' } });
        if (u.hostname === 'fonts.googleapis.com') return r.fulfill({ path: path.join(S, 'font/chrome.css'), contentType: 'text/css' });
        if (u.hostname === 'fonts.gstatic.com') return r.fulfill({ path: path.join(S, 'font', path.basename(u.pathname)), contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' } });
      }
      return r.abort();
    });
    const p = await ctx.newPage(); const bledy = []; p.on('pageerror', (e) => bledy.push(String(e)));
    await p.clock.setFixedTime(new Date('2026-11-11T17:30:00+01:00'));
    raport[nazwa] = { bledy };
    for (const v of WIDOKI) {
      await p.goto(URL0 + '#' + (v === 'analiza' ? 'jazdy' : v)); await p.waitForTimeout(300);
      if (v === 'analiza') { const id = await p.$eval('tr[data-jazda]', (t) => t.dataset.jazda); await p.goto(URL0 + '#analiza/' + id); }
      await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
      raport[nazwa][v] = await p.evaluate(audyt);
      await p.screenshot({ path: path.join(WYJ, `${nazwa.replace(/[^\w]+/g, '_')}-${v}.png`), fullPage: true });
    }
    raport[nazwa].dotyk = cfg.hasTouch ? true : false;
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync(path.join(WYJ, 'raport.json'), JSON.stringify(raport, null, 1));
  for (const [n, r] of Object.entries(raport)) {
    const linie = [];
    for (const v of WIDOKI) { const a = r[v]; const s = [];
      if (a.przewijanieX > 0) s.push(`STRONA PRZEWIJA SIĘ W BOK o ${a.przewijanieX}px`);
      if (a.wylewa.length) s.push(`TEKST WYLEWA SIĘ ${a.wylewa.length}: ${a.wylewa.slice(0, 3).join('; ')}`);
      if (a.wystaje.length) s.push(`wystaje ${a.wystaje.length}: ${a.wystaje.slice(0, 3).join('; ')}`);
      if (a.uciete.length) s.push(`ucięte ${a.uciete.length}: ${a.uciete.slice(0, 3).join('; ')}`);
      if (r.dotyk && a.male.length) s.push(`małe pod palec ${a.male.length}: ${a.male.slice(0, 4).join('; ')}`);
      if (a.drobne.length) s.push(`drobny tekst ${a.drobne.length}: ${a.drobne.slice(0, 3).join('; ')}`);
      if (s.length) linie.push(`  ${v}: ` + s.join(' | '));
    }
    console.log(`${n}${r.bledy.length ? ' BŁĘDY JS: ' + r.bledy.join(' ') : ''}\n${linie.join('\n') || '  OK'}`);
  }
})();
