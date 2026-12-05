const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const [n, cfg] of [['ipad', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['iphone', devices['iPhone 15 Pro']], ['se', devices['iPhone SE']]]) {
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    await p.goto('http://127.0.0.1:8702/#pulpit'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.tap('.tp-bok-ja'); await p.tap('.tp-edytuj'); await p.tap('[data-plec="m"]'); await p.tap('.tp-zdj-kredka'); await p.setInputFiles('.tp-zdj-plik', 'dane/t-portret.jpg'); await p.waitForTimeout(400);
    await p.tap('[type=submit]'); await p.waitForTimeout(250); await p.screenshot({ path: `v-plec-${n}.png` });
    await p.tap('.tp-edytuj'); await p.tap('.tp-zdj-usun'); await p.waitForTimeout(250); await p.screenshot({ path: `v-pyt-${n}.png` });
    console.log(n, 'błędy JS:', bl.length, bl.join(' ')); await c.close(); }
  await b.close(); })();
