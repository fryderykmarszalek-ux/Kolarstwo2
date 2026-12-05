const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://127.0.0.1:8702/#pulpit'); await p.evaluate(() => document.fonts.ready);
  const r = await p.evaluate(() => {
    const m = (t, font) => { const c = document.createElement('canvas').getContext('2d'); c.font = font; return Math.ceil(c.measureText(t).width); };
    const out = {};
    for (const [z, n] of [['Z1','Regeneracja'],['Z2','Wytrzymałość'],['Z4','Podprogowa'],['Z5a','Nadprogowa'],['Z5c','Beztlenowa'],['Z5b','VO2max']])
      out[z + ' ' + n] = { z14: m(z, "800 14px 'Plus Jakarta Sans'"), n13: m(n, "600 13px 'Plus Jakarta Sans'"), n125: m(n, "600 12.5px 'Plus Jakarta Sans'") };
    out.liczba16 = m('188', "700 16px 'Plus Jakarta Sans'"); out.procent = m('100–103%', "600 12px 'Plus Jakarta Sans'");
    return out; });
  console.log(JSON.stringify(r, null, 1)); await b.close(); })();
