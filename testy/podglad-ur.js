const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [n, cfg] of [['ipad', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['iphone', devices['iPhone 15 Pro']]]) {
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    await p.goto('http://127.0.0.1:8702/#pulpit'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.tap('.tp-bok-ja'); await p.waitForTimeout(200);
    await p.tap('.tp-okno-awatar-p'); await p.waitForTimeout(300); await p.screenshot({ path: `u-lupa-${n}.png` });
    await p.mouse.click(20, 20); await p.waitForTimeout(150);
    await p.tap('.tp-edytuj'); await p.waitForTimeout(200);
    await p.locator('.tp-okno-tresc').evaluate((e) => e.scrollTop = 9999); await p.waitForTimeout(100);
    await p.screenshot({ path: `u-pusta-${n}.png` });
    await p.fill('#tp-ur-d', '31'); await p.selectOption('#tp-ur-m', '4'); await p.fill('#tp-ur-r', '2010'); await p.tap('#tp-nazwisko'); await p.waitForTimeout(150);
    await p.locator('.tp-okno-tresc').evaluate((e) => e.scrollTop = 9999); await p.screenshot({ path: `u-blad-${n}.png` });
    await p.fill('#tp-ur-d', '22'); await p.selectOption('#tp-ur-m', '8'); await p.waitForTimeout(100);
    await p.locator('.tp-okno-tresc').evaluate((e) => e.scrollTop = 9999); await p.screenshot({ path: `u-ok-${n}.png` });
    console.log(n, 'błędy JS:', bl.length, bl.join(' '));
    await c.close();
  }
  await b.close();
})();
