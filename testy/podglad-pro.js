const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const [n, cfg] of [['ipad', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['se', devices['iPhone SE']]]) {
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    await p.clock.setFixedTime(new Date(2026, 10, 12, 12)); await p.goto('http://127.0.0.1:8702/#pulpit'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.tap('.tp-bok-ja'); await p.waitForTimeout(150); await p.screenshot({ path: `p-1-lista-${n}.png` });
    await p.tap('.tp-sekcja'); await p.waitForTimeout(150); await p.screenshot({ path: `p-2-pusta-${n}.png` });
    await p.fill('#tp-wzrost', '178'); await p.fill('#tp-masa', '68,5'); await p.waitForTimeout(80); await p.screenshot({ path: `p-3-bez-wieku-${n}.png` });
    await p.tap('[type=submit]'); await p.waitForTimeout(120);
    await p.tap('.tp-edytuj'); await p.waitForTimeout(80); await p.screenshot({ path: `p-4-edycja-${n}.png` });
    await p.tap('[data-plec="m"]'); await p.fill('#tp-ur-d', '22'); await p.selectOption('#tp-ur-m', '8'); await p.fill('#tp-ur-r', '2030'); await p.tap('#tp-imie'); await p.locator('.tp-okno-tresc').evaluate((e) => e.scrollTop = 9999); await p.screenshot({ path: `p-5-blad-${n}.png` });
    await p.fill('#tp-ur-r', '2010'); await p.tap('.tp-zdj-kredka'); await p.locator('.tp-okno-tresc').evaluate((e) => e.scrollTop = 0); await p.waitForTimeout(100); await p.screenshot({ path: `p-6-menu-${n}.png` });
    await p.setInputFiles('.tp-zdj-plik', 'dane/t-portret.jpg'); await p.waitForTimeout(300); await p.tap('[type=submit]'); await p.waitForTimeout(120);
    await p.tap('.tp-sekcja'); await p.waitForTimeout(150); await p.locator('.tp-okno-tresc').evaluate((e) => e.scrollTop = 9999); await p.screenshot({ path: `p-7-ocena-${n}.png` });
    await p.tap('[data-akcja="anuluj"]'); await p.tap('.tp-edytuj'); await p.tap('.tp-zdj-usun'); await p.waitForTimeout(150); await p.screenshot({ path: `p-8-pytanie-${n}.png` });
    console.log(n, 'błędy JS:', bl.length, bl.join(' ')); await c.close(); }
  await b.close(); })();
