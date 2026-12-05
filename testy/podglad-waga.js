const { chromium, devices } = require('playwright'); const MASY = require('./waga-dane.js');
(async () => { const b = await chromium.launch();
  for (const uklad of (process.env.UKLADY || 'a,b,c').split(',')) for (const [n, cfg] of [['ipad', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['iphone', devices['iPhone 15 Pro']]]) {
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce', locale: 'pl-PL' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    await p.clock.setFixedTime(new Date(2026, 10, 12, 12)); await p.goto('http://127.0.0.1:8702/#pulpit');
    await p.evaluate(([MASY, uklad]) => { localStorage.setItem('k2.uklad-wagi', uklad); localStorage.setItem('k2.profil', JSON.stringify({ wersja: 1, imie: 'Fryderyk', nazwisko: 'Marszałek', plec: 'm', zdjecie: null, urodziny: '2010-08-22', wzrost: 178, talia: 76, cialoData: '2026-11-07', masy: MASY })); }, [MASY, uklad]);
    await p.reload(); await p.evaluate(() => document.fonts.ready); await p.tap('.tp-bok-ja'); await p.tap('.tp-sekcja'); await p.waitForTimeout(150);
    if (uklad === 'a') await p.screenshot({ path: `w-0-cialo-${n}.png` });
    await p.tap('#tp-masa-pole'); await p.waitForTimeout(300);
    await p.screenshot({ path: `w-${uklad}-1-${n}.png` });
    await p.locator('.tp-okno-tresc').evaluate((e) => e.scrollTop = 9999); await p.waitForTimeout(100); await p.screenshot({ path: `w-${uklad}-2-${n}.png` });
    await p.locator('.tp-okno-tresc').evaluate((e) => e.scrollTop = 0); const box = await p.locator('.tp-waga-svg').boundingBox();
    await p.touchscreen.tap(box.x + box.width * 0.42, box.y + box.height / 2); await p.waitForTimeout(150); await p.screenshot({ path: `w-${uklad}-3-${n}.png` });
    console.log(uklad, n, 'błędy JS:', bl.length, bl.join(' ')); await c.close(); }
  await b.close(); })();
