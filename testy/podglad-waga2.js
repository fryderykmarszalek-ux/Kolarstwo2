const { chromium, devices } = require('playwright'); const MASY = require('./waga-dane.js');
(async () => { const b = await chromium.launch();
  for (const [n, cfg] of [['ipad', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['iphone', devices['iPhone 15 Pro']]]) {
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce', locale: 'pl-PL' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    await p.clock.setFixedTime(new Date(2026, 10, 12, 12)); await p.goto('http://127.0.0.1:8702/#pulpit');
    const ustaw = (masy) => p.evaluate((masy) => localStorage.setItem('k2.profil', JSON.stringify({ wersja: 1, imie: 'Fryderyk', nazwisko: 'Marszałek', plec: 'm', zdjecie: null, urodziny: '2010-08-22', wzrost: 178, talia: 76, cialoData: '2026-11-07', masy })), masy);
    const wejdz = async () => { await p.reload(); await p.evaluate(() => document.fonts.ready); await p.tap('.tp-bok-ja'); await p.tap('.tp-sekcja'); await p.tap('#tp-masa-pole'); await p.waitForTimeout(250); };
    await ustaw([]); await wejdz(); await p.screenshot({ path: `x-1-pusto-${n}.png` });
    await p.tap('.tp-waga-dodaj'); await p.waitForTimeout(150); await p.screenshot({ path: `x-2-arkusz-${n}.png` });
    await p.fill('#tp-pomiar-kg', '68,5'); await p.tap('#tp-pomiar-ok'); await p.waitForTimeout(250); await p.screenshot({ path: `x-3-jeden-${n}.png` });
    await ustaw(MASY); await wejdz();
    await p.tap('.tp-waga-dodaj'); await p.fill('#tp-pomiar-d', '2026-11-07'); await p.dispatchEvent('#tp-pomiar-d', 'change'); await p.fill('#tp-pomiar-kg', '68,2'); await p.waitForTimeout(100); await p.screenshot({ path: `x-4-kolizja-${n}.png` });
    await p.tap('[data-odp="anuluj"]'); await p.tap('[data-zakres="3m"]'); await p.waitForTimeout(200); await p.screenshot({ path: `x-5-3m-${n}.png` });
    await p.locator('.tp-okno-tresc').evaluate((e) => e.scrollTop = 600); await p.tap('.tp-waga-wiersz >> nth=1'); await p.waitForTimeout(150); await p.screenshot({ path: `x-6-edycja-${n}.png` });
    await p.tap('.tp-pomiar-usun'); await p.waitForTimeout(200); await p.screenshot({ path: `x-7-toast-${n}.png` });
    console.log(n, 'błędy JS:', bl.length, bl.join(' ')); await c.close(); }
  await b.close(); })();
