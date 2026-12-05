const { chromium, devices } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8702/';
(async () => { const b = await chromium.launch();
  const URZ = [['ipad', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['iphone', devices['iPhone 15 Pro']], ['se', devices['iPhone SE']]];
  for (const [n, cfg] of URZ.filter(([n]) => !process.env.TYLKO || process.env.TYLKO.includes(n))) {
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce', locale: 'pl-PL' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready);
    const zrzut = async (nazwa) => { await p.waitForTimeout(150); const t = await p.$('.tp-okno-tresc'); await p.screenshot({ path: `hr-${nazwa}-${n}.png`, fullPage: false }); };
    const calosc = async (nazwa) => { // całe okno: wysoki ekran i okno bez limitu wysokości na czas zrzutu
      const vp = p.viewportSize(); await p.setViewportSize({ width: vp.width, height: 2600 });
      await p.evaluate(() => { const o = document.getElementById('tp-profil'); const t = o.querySelector('.tp-okno-tresc'); o.style.maxHeight = 'none'; o.style.height = (o.querySelector('.tp-okno-g').offsetHeight + t.scrollHeight + o.querySelector('.tp-okno-st').offsetHeight + 2) + 'px'; });
      await p.waitForTimeout(150); await (await p.$('#tp-profil')).screenshot({ path: `hr-${nazwa}-${n}.png` });
      await p.evaluate(() => { const o = document.getElementById('tp-profil'); o.style.height = ''; o.style.maxHeight = ''; }); await p.setViewportSize(vp); };
    await p.tap('.tp-bok-ja'); await p.waitForTimeout(150);
    await p.tap('[data-sekcja="strefy"]'); await p.waitForTimeout(200); await calosc('1-pusto');
    await p.fill('#tp-hr-hrmax', '207'); await p.waitForTimeout(100); await calosc('2-hrmax');
    await p.tap('[data-metoda="hrr"]'); await p.fill('#tp-hr-hrspocz', '55'); await calosc('3-hrr');
    await p.tap('[data-metoda="friel"]'); await p.fill('#tp-hr-lthr', '182'); await calosc('4-friel');
    await p.tap('[data-metoda="coggan"]'); await calosc('5-coggan');
    await p.tap('#tp-hr-auto'); await calosc('6-wlasne');
    console.log(n, 'błędy JS:', bl.length, bl.join(' ')); await c.close(); }
  await b.close(); })();
