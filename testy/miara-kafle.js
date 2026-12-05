const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.goto('http://127.0.0.1:8702/#pulpit'); await p.evaluate(() => document.fonts.ready);
  console.log(await p.evaluate(() => { const c = document.createElement('canvas').getContext('2d'); const o = {};
    for (const f of ['700 15px', '700 14.5px', '700 14px']) { c.font = f + " 'Plus Jakarta Sans'"; o[f] = ['% tętna maks.', 'Rezerwa tętna', 'Friel', 'Coggan'].map((t) => Math.ceil(c.measureText(t).width)); }
    c.font = "600 12.5px 'Plus Jakarta Sans'"; o.sub = ['Karvonen · 5 stref', '% progu · 7 stref'].map((t) => Math.ceil(c.measureText(t).width)); return JSON.stringify(o); }));
  await b.close(); })();
