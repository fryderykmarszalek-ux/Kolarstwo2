// Sonda pola profilu i okna. node profil.js
const { chromium, devices } = require('playwright');
const U = 'http://127.0.0.1:8702/';
const S = './';
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };
const URZ = [
  ['Monitor 1920×1080', { viewport: { width: 1920, height: 1080 } }],
  ['Laptop 1440×900', { viewport: { width: 1440, height: 900 } }],
  ['MacBook 1280×800', { viewport: { width: 1280, height: 800 } }],
  ['iPadFryderyka poziomo 1180×820 (pasek Safari zwinięty)', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }],
  ['iPadFryderyka-pasek poziomo 1180×700 (pasek Safari rozwinięty)', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 700 } }],
  ['iPadFryderyka-pion 820×1180', { ...devices['iPad Pro 11'], viewport: { width: 820, height: 1180 } }],
  ['iPad emulowany 944×656', devices['iPad (gen 11) landscape']],
  ['iPad Pro 11 poziomo', devices['iPad Pro 11 landscape']],
  ['Niski ekran 1100×480', { viewport: { width: 1100, height: 480 } }],
  ['iPad pionowo 820', devices['iPad (gen 11)']],
  ['iPad Mini 768', devices['iPad Mini']],
  ['iPhone 15 Pro Max 430', devices['iPhone 15 Pro Max']],
  ['iPhone 15 Pro 393', devices['iPhone 15 Pro']],
  ['iPhone SE 3. gen 375', devices['iPhone SE (3rd gen)']],
  ['iPhone SE 1. gen 320', devices['iPhone SE']],
];
(async () => {
  const b = await chromium.launch();
  for (const [nazwa, cfg] of URZ) {
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce' });
    await c.route('**/*', (r) => new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort());
    const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    const przed = zle;
    for (const widok of ['#pulpit', '#postepy']) {
      await p.goto(U + widok); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
      const stan = () => p.evaluate(() => { const e = document.querySelector('.tp-bok-ja'), r = e.getBoundingClientRect(), a = e.querySelector('.tp-awatar').getBoundingClientRect(), n = document.querySelector('.tp-nav');
        return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, vh: innerHeight, vw: document.documentElement.clientWidth, tekst: e.querySelector('small').textContent.trim(), imie: e.querySelector('b').textContent.trim(), aw: a.width, trafia: (() => { const x = document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2); return !!x && e.contains(x); })(), navOK: n.scrollWidth <= n.clientWidth, sx: document.documentElement.scrollWidth - document.documentElement.clientWidth, stare: document.body.innerText.includes('Fryderyk Marszałek') }; });
      let s = await stan();
      T(s.top >= 0 && s.bottom <= s.vh && s.left >= 0 && s.right <= s.vw && s.trafia, `${nazwa} ${widok}: pole widoczne na starcie (${Math.round(s.top)}–${Math.round(s.bottom)} z ${s.vh})`);
      T(s.aw === 36, `${nazwa}: awatar 36 px (${s.aw})`); T(s.navOK, `${nazwa} ${widok}: menu mieści się bez przewijania`); T(s.sx <= 0, `${nazwa}: brak przewijania w bok (${s.sx})`);
      if (s.vw > 1000) T(s.imie === 'Fryderyk Marszałek', `${nazwa}: imię i nazwisko w polu (${s.imie})`);
      if (s.vw > 1000) T(s.tekst === 'Athlete’s profile', `${nazwa}: napis „${s.tekst}”`);
      // po przewinięciu na dół i w środek — dalej widoczne
      for (const y of [0.5, 1]) { await p.evaluate((y) => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * y); }, y); await p.waitForTimeout(120); s = await stan();
        T(s.top >= 0 && s.bottom <= s.vh && s.trafia, `${nazwa} ${widok}: pole widoczne po przewinięciu ${y * 100}% (${Math.round(s.top)}–${Math.round(s.bottom)} z ${s.vh})`); }
    }
    // okno
    const okno = () => p.evaluate(() => { const d = document.getElementById('tp-profil'), r = d.getBoundingClientRect(), x = d.querySelector('.tp-okno-x').getBoundingClientRect();
      return { open: d.open, l: r.left, r: innerWidth - r.right, t: r.top, b: innerHeight - r.bottom, w: r.width, h: r.height, tytul: d.querySelector('h2').innerText, xPrawo: r.right - x.right, xGora: x.top - r.top, xw: x.width,
        naWierzchu: d.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)), tlo: getComputedStyle(d, '::backdrop').backgroundColor, sy: scrollY, blok: getComputedStyle(document.documentElement).overflowY,
        karta: document.querySelector('.s-karta, .tp-dzien')?.getBoundingClientRect().left, stronaWidac: getComputedStyle(document.querySelector('.tp')).visibility === 'visible' && getComputedStyle(document.querySelector('.tp')).display !== 'none' }; });
    if (nazwa.startsWith('iPadFryderyka-pasek')) { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(150); await p.screenshot({ path: S + 'pole-pasek-rozwiniety.png' }); }
    const o0 = await okno(); T(!o0.open && o0.w === 0, `${nazwa}: okno zamknięte na starcie`);
    const sy0 = o0.sy, karta0 = o0.karta;
    if (cfg.hasTouch) await p.tap('.tp-bok-ja'); else await p.click('.tp-bok-ja');
    await p.waitForTimeout(150); let o = await okno();
    T(o.open, `${nazwa}: otwiera się po dotknięciu`);
    T(Math.abs(o.l - o.r) <= 1 && Math.abs(o.t - o.b) <= 1, `${nazwa}: na środku (lewo ${o.l.toFixed(1)}, prawo ${o.r.toFixed(1)}, góra ${o.t.toFixed(1)}, dół ${o.b.toFixed(1)})`);
    T(o.l >= 16 && o.t >= 24 - 1, `${nazwa}: mieści się z marginesem`);
    T(o.naWierzchu && o.stronaWidac && /rgba\(18, 24, 38, 0\.4/.test(o.tlo), `${nazwa}: na pierwszym planie, strona widoczna pod przyciemnieniem (${o.tlo})`);
    T(o.tytul === 'Fryderyk Marszałek', `${nazwa}: na górze okna imię i nazwisko (${o.tytul})`);
    T(o.xw === 40 && o.xPrawo > 0 && o.xPrawo <= 20 && o.xGora <= 36, `${nazwa}: × w prawym górnym rogu (${o.xPrawo.toFixed(0)} px od prawej, ${o.xGora.toFixed(0)} od góry)`);
    T(o.blok === 'hidden' && o.sy === sy0 && Math.abs(o.karta - karta0) < 0.5, `${nazwa}: strona pod spodem nie skacze i nie przewija się (karta ${karta0} → ${o.karta})`);
    if (nazwa.startsWith('Laptop') || nazwa.startsWith('iPadFryderyka') || nazwa.startsWith('iPhone 15 Pro 393')) await p.screenshot({ path: S + 'okno-' + nazwa.split(' ')[0] + '.png' });
    // klik w środek nie zamyka
    await p.mouse.click(o.l + o.w / 2, o.t + o.h / 2); await p.waitForTimeout(80); T((await okno()).open, `${nazwa}: klik w okno go nie zamyka`);
    // ×
    if (cfg.hasTouch) await p.tap('.tp-okno-x'); else await p.click('.tp-okno-x'); await p.waitForTimeout(80); o = await okno();
    T(!o.open && o.blok !== 'hidden', `${nazwa}: × zamyka i odblokowuje stronę`);
    // Esc
    await p.click('.tp-bok-ja'); await p.waitForTimeout(80); await p.keyboard.press('Escape'); await p.waitForTimeout(80); o = await okno();
    T(!o.open && o.blok !== 'hidden', `${nazwa}: Esc zamyka i odblokowuje`);
    // tło
    await p.click('.tp-bok-ja'); await p.waitForTimeout(80); await p.mouse.click(6, 6); await p.waitForTimeout(80); o = await okno();
    T(!o.open && o.blok !== 'hidden', `${nazwa}: dotknięcie tła zamyka`);
    // klawiatura: Enter na polu otwiera, fokus wraca na pole po zamknięciu
    await p.focus('.tp-bok-ja'); await p.keyboard.press('Enter'); await p.waitForTimeout(80); T((await okno()).open, `${nazwa}: Enter otwiera`);
    // od 12.11 pierwszym przyciskiem w oknie jest „Edit” (przed ×) — tam stoi fokus po otwarciu
    T(await p.evaluate(() => document.activeElement.id === 'tp-profil'), `${nazwa}: po otwarciu fokus na samym oknie (bez obwódki na „Edit”)`);
    await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(80);   // Tab → awatar (powiększa, od 12.11), Tab → Edit, Tab → ×
    T(!(await okno()).open && await p.evaluate(() => document.activeElement.classList.contains('tp-bok-ja')), `${nazwa}: Tab → ×, Enter zamyka, fokus wraca na pole`);
    T(bl.length === 0, `${nazwa}: błędy JS ${bl.join(' ')}`);
    console.log((zle === przed ? '✓ ' : '✗ ') + nazwa);
    await c.close();
  }
  await b.close(); console.log(`\n${ok} OK, ${zle} źle`);
})();
