const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const [n, cfg] of [['ipad', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['se', devices['iPhone SE']]]) {
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    await p.goto('http://127.0.0.1:8702/#pulpit'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.tap('.tp-bok-ja'); await p.waitForTimeout(200); await p.screenshot({ path: `c-1-lista-pusta-${n}.png` });
    await p.tap('.tp-sekcja'); await p.waitForTimeout(200); await p.screenshot({ path: `c-2-pusta-${n}.png` });
    await p.fill('#tp-wzrost', '178'); await p.fill('#tp-masa', '68,5'); await p.waitForTimeout(100); await p.screenshot({ path: `c-3-bez-wieku-${n}.png` });
    await p.tap('[type=submit]'); await p.waitForTimeout(150);
    await p.tap('.tp-edytuj'); await p.tap('[data-plec="m"]'); await p.fill('#tp-ur-d', '22'); await p.selectOption('#tp-ur-m', '8'); await p.fill('#tp-ur-r', '2010'); await p.tap('[type=submit]'); await p.waitForTimeout(200);
    await p.screenshot({ path: `c-4-lista-${n}.png` });
    await p.tap('.tp-sekcja'); await p.waitForTimeout(250); await p.locator('.tp-okno-tresc').evaluate((e) => e.scrollTop = 9999); await p.screenshot({ path: `c-5-ocena-${n}.png` });
    await p.fill('#tp-masa', '95'); await p.waitForTimeout(350); await p.screenshot({ path: `c-6-otylosc-${n}.png` });
    console.log(n, 'błędy JS:', bl.length, bl.join(' ')); await c.close(); }
  await b.close(); })();
