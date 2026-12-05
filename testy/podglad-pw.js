const { chromium, devices } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8702/';
(async () => { const b = await chromium.launch();
  const URZ = [['ipad', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['iphone', devices['iPhone 15 Pro']], ['se', devices['iPhone SE']]];
  for (const [n, cfg] of URZ.filter(([n]) => !process.env.TYLKO || process.env.TYLKO.includes(n))) {
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce', locale: 'pl-PL' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready);
    if (!process.env.BEZ_MASY) await p.evaluate(() => P.zapisz({ masy: [{ d: '2026-11-10', kg: 68.5 }] }));
    const calosc = async (nazwa) => {
      const vp = p.viewportSize(); await p.setViewportSize({ width: vp.width, height: 2600 });
      await p.evaluate(() => { const o = document.getElementById('tp-profil'), t = o.querySelector('.tp-okno-tresc'); o.style.maxHeight = 'none'; o.style.height = (o.querySelector('.tp-okno-g').offsetHeight + t.scrollHeight + o.querySelector('.tp-okno-st').offsetHeight + 2) + 'px'; });
      await p.waitForTimeout(150); await (await p.$('#tp-profil')).screenshot({ path: `pw-${nazwa}-${n}.png` });
      await p.evaluate(() => { const o = document.getElementById('tp-profil'); o.style.height = ''; o.style.maxHeight = ''; }); await p.setViewportSize(vp); };
    await p.tap('.tp-bok-ja'); await p.waitForTimeout(150);
    await p.tap('[data-sekcja="strefy"]'); await p.tap('[data-strefy="moc"]'); await p.waitForTimeout(200); await calosc('1-pusto');
    await p.fill('#tp-pw-ftp', '210'); await calosc('2-ftp');
    await p.tap('#tp-strefy-moc [data-metoda="test20"]'); await p.fill('#tp-pw-p20', '222'); await calosc('3-test20');
    await p.tap('#tp-strefy-moc [data-metoda="rampa"]'); await p.fill('#tp-pw-pmin', '280'); await calosc('4-rampa');
    await p.tap('#tp-strefy-moc [data-metoda="cp"]'); await calosc('5-cp-pusto');
    await p.fill('#tp-pw-t1', '5'); await p.fill('#tp-pw-w1', '258'); await p.fill('#tp-pw-t2', '20'); await p.fill('#tp-pw-w2', '222'); await calosc('6-cp');
    await p.fill('#tp-pw-w1', '200'); await p.tap('#tp-pw-strefy-t'); await calosc('7-cp-blad');
    await p.fill('#tp-pw-w1', '258'); await p.tap('#tp-strefy-moc .tp-sk-recznie'); await calosc('8-wlasne'); await p.tap('#tp-pw-ftpAuto'); await calosc('9-ftpauto');
    console.log(n, 'błędy JS:', bl.length, bl.join(' ')); await c.close(); }
  await b.close(); })();
