const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.goto('http://127.0.0.1:8702/#pulpit'); await p.evaluate(() => document.fonts.ready);
  console.log(await p.evaluate(() => { const c = document.createElement('canvas').getContext('2d'); const m = (t, f) => { c.font = f + " 'Plus Jakarta Sans'"; return t + ' ' + Math.ceil(c.measureText(t).width); };
    return [...['FTP', 'Test 20 min', 'Test rampowy', 'Critical Power'].map((t) => m(t, '700 14.5px')),
      ...['Wpisana wartość', '95% średniej mocy', '75% najlepszej minuty', 'Dwa wysiłki · CP i W′', 'CP i W′ · 2 wysiłki', '95% · 20 min', '75% · najlepsza minuta'].map((t) => m(t, '600 12.5px')),
      ...['Regeneracja', 'Wytrzymałość', 'Beztlenowa', 'Sprint', 'Nerwowo-mięśniowa', 'VO2max'].map((t) => m(t, '600 13px')),
      ...['Średnia moc 20 min', 'Najlepsza minuta', 'Krótki wysiłek', 'Długi wysiłek', 'Średnia moc'].map((t) => m(t, '700 13px')), m('1050', '700 16px')].join('\n'); }));
  await b.close(); })();
