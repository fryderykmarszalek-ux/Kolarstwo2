const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const [n, cfg] of [['ipad', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['se', devices['iPhone SE']]]) {
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    await p.clock.setFixedTime(new Date(2026, 10, 12, 12)); await p.goto('http://127.0.0.1:8702/#pulpit'); await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => localStorage.setItem('k2.profil', JSON.stringify({ wersja: 1, imie: 'Fryderyk', nazwisko: 'Marszałek', plec: 'm', zdjecie: null, urodziny: '2010-08-22', wzrost: 178, masa: 68.5, talia: null, cialoData: '2026-11-12' })));
    await p.reload(); await p.evaluate(() => document.fonts.ready); await p.tap('.tp-bok-ja'); await p.tap('.tp-sekcja'); await p.waitForTimeout(150);
    await p.screenshot({ path: `t-1-bez-talii-${n}.png` });
    await p.fill('#tp-talia', '76'); await p.waitForTimeout(100); await p.locator('.tp-okno-tresc').evaluate((e) => e.scrollTop = 9999); await p.screenshot({ path: `t-2-z-talia-${n}.png` });
    await p.tap('[type=submit]'); await p.waitForTimeout(150); await p.screenshot({ path: `t-3-lista-${n}.png` });
    console.log(n, 'błędy JS:', bl.length, bl.join(' ')); await c.close(); }
  await b.close(); })();
