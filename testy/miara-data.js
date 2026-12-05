const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 320, height: 640 } });
  await p.goto('http://127.0.0.1:8702/#pulpit'); await p.evaluate(() => document.fonts.ready);
  await p.click('.tp-bok-ja'); await p.click('.tp-edytuj');
  for (const w of [320, 340, 360, 375, 390, 414, 500, 700, 1180]) { await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(50);
    console.log(w, await p.evaluate(() => { const c = document.createElement('canvas').getContext('2d');
      const ile = (sel, t) => { const e = document.querySelector(sel), cs = getComputedStyle(e); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; return `${Math.round(c.measureText(t).width)}/${Math.round(e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight))}`; };
      return `kontener ${document.querySelector('.tp-data').clientWidth} | Dzień ${ile('#tp-ur-d', 'Dzień')} | Październik ${ile('#tp-ur-m', 'Październik')} | Rok/2010 ${ile('#tp-ur-r', '2010')}`; })); }
  await b.close(); })();
