const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const [n, cfg] of [['ipad', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['iphone', devices['iPhone 15 Pro']], ['se', devices['iPhone SE']]]) {
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce', locale: 'pl-PL' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    await p.goto('http://127.0.0.1:8702/#pulpit'); await p.evaluate(() => document.fonts.ready);
    await p.tap('.tp-bok-ja'); await p.waitForTimeout(150); await p.screenshot({ path: `s-1-lista-${n}.png` });
    await p.tap('[data-sekcja="strefy"]'); await p.waitForTimeout(200); await p.screenshot({ path: `s-2-tetno-${n}.png` });
    await p.tap('[data-strefy="moc"]'); await p.waitForTimeout(400); await p.screenshot({ path: `s-3-moc-${n}.png` });
    console.log(n, 'błędy JS:', bl.length, bl.join(' ')); await c.close(); }
  await b.close(); })();
