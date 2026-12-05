// Sonda: płeć pod imieniem + pytanie przed „Usuń profilowe”. U=adres, JEDNO=1
const { chromium, devices } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8702/';
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };
const URZ_ALL = [['iPad 1180 (dotyk)', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['Laptop 1440 (mysz)', { viewport: { width: 1440, height: 900 } }], ['iPhone SE 320 (dotyk)', devices['iPhone SE']]];
const URZ = process.env.JEDNO ? URZ_ALL.slice(0, 1) : URZ_ALL;
(async () => { const b = await chromium.launch();
  for (const [nazwa, cfg] of URZ) { const przed = zle;
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    const klik = (s) => cfg.hasTouch ? p.tap(s) : p.click(s); const punkt = (x, y) => cfg.hasTouch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
    const S = () => p.evaluate(() => ({ plec: document.querySelector('.tp-okno-plec').textContent, plecWid: getComputedStyle(document.querySelector('.tp-okno-plec')).display !== 'none',
      pyt: document.getElementById('tp-pyt-usun').open, okno: document.getElementById('tp-profil').open, widok: document.getElementById('tp-profil').dataset.widokOkna,
      podglad: document.querySelector('[data-podglad]').classList.contains('ma-zdjecie'), strona: document.querySelector('.tp-bok-ja .tp-awatar').classList.contains('ma-zdjecie'),
      usun: !document.querySelector('.tp-zdj-usun').hidden, zapiszOff: document.querySelector('[type=submit]').disabled }));
    await klik('.tp-bok-ja'); await p.waitForTimeout(100); let s = await S();
    T(s.plec === 'Płeć niezdefiniowana' && s.plecWid, `${nazwa}: pod imieniem „${s.plec}”`);
    const pol = await p.evaluate(() => { const i = document.querySelector('.tp-tyt-profil').getBoundingClientRect(), g = document.querySelector('.tp-okno-plec').getBoundingClientRect(); return g.top >= i.bottom - 1 && Math.abs(g.left - i.left) < 2; });
    T(pol, `${nazwa}: płeć pod imieniem, równo z jego lewą krawędzią`);
    for (const [k, t] of [['m', 'Mężczyzna'], ['k', 'Kobieta']]) {
      await klik('.tp-edytuj'); await klik(`[data-plec="${k}"]`); s = await S();
      T(!s.plecWid, `${nazwa}: w edycji podpisu płci nie widać`);
      await klik('[type=submit]'); await p.waitForTimeout(100); s = await S();
      T(s.plec === t && s.plecWid, `${nazwa}: po zapisie „${t}” → „${s.plec}”`);
    }
    await klik('.tp-edytuj'); await klik('[data-plec="m"]'); await klik('[data-akcja="anuluj"]'); s = await S();
    T(s.plec === 'Kobieta', `${nazwa}: Anuluj nie zmienia podpisu („${s.plec}”)`);
    await p.reload(); await p.waitForTimeout(200); await klik('.tp-bok-ja'); s = await S();
    T(s.plec === 'Kobieta', `${nazwa}: po przeładowaniu „${s.plec}”`);
    // zdjęcie + pytanie
    await klik('.tp-edytuj'); await klik('.tp-zdj-kredka'); await p.setInputFiles('.tp-zdj-plik', 'dane/t-portret.jpg'); await p.waitForTimeout(400);
    await klik('[type=submit]'); await p.waitForTimeout(100); await klik('.tp-edytuj'); await p.waitForTimeout(80);
    await klik('.tp-zdj-usun'); await p.waitForTimeout(120); s = await S();
    const pp = await p.evaluate(() => { const r = document.getElementById('tp-pyt-usun').getBoundingClientRect(); return { srodek: Math.abs(r.left + r.width / 2 - innerWidth / 2) < 2 && Math.abs(r.top + r.height / 2 - innerHeight / 2) < 2, txt: document.getElementById('tp-pyt-usun').innerText, fokus: document.activeElement.id }; });
    T(s.pyt && s.podglad && pp.srodek && /Usunąć zdjęcie profilowe\?/.test(pp.txt) && /Nie/.test(pp.txt) && /Tak/.test(pp.txt) && pp.fokus === 'tp-pyt-usun', `${nazwa}: „Usuń” otwiera pytanie na środku, zdjęcie jeszcze jest, fokus na okienku`);
    await klik('[data-odp="nie"]'); await p.waitForTimeout(80); s = await S();
    T(!s.pyt && s.podglad && s.usun && s.zapiszOff && s.widok === 'edycja', `${nazwa}: „Nie” — nic się nie zmienia`);
    await klik('.tp-zdj-usun'); await p.waitForTimeout(80); await punkt(6, 6); await p.waitForTimeout(80); s = await S();
    T(!s.pyt && s.podglad && s.okno && s.widok === 'edycja', `${nazwa}: dotknięcie obok = „Nie”, okno edycji zostaje`);
    if (!cfg.hasTouch) { await klik('.tp-zdj-usun'); await p.keyboard.press('Escape'); await p.waitForTimeout(80); s = await S();
      T(!s.pyt && s.podglad && s.okno && s.widok === 'edycja', `${nazwa}: Esc = „Nie”, edycja zostaje`); }
    await klik('.tp-zdj-usun'); await p.waitForTimeout(80); await klik('[data-odp="tak"]'); await p.waitForTimeout(80); s = await S();
    T(!s.pyt && !s.podglad && !s.usun && !s.zapiszOff && s.strona, `${nazwa}: „Tak” — z podglądu znika, strona ma zdjęcie do „Zapisz”`);
    await klik('[type=submit]'); await p.waitForTimeout(100); s = await S();
    T(!s.strona && JSON.parse(await p.evaluate(() => localStorage.getItem('k2.profil'))).zdjecie === null, `${nazwa}: po „Zapisz” zdjęcia nie ma nigdzie`);
    T(bl.length === 0, `${nazwa}: błędy JS ${bl.join(' ')}`);
    console.log((zle === przed ? '✓ ' : '✗ ') + nazwa); await c.close(); }
  await b.close(); console.log(`\n${ok} OK, ${zle} źle`); })();
