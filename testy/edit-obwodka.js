// „Edit” bez obwódki: po otwarciu klawiaturą, myszą i palcem; po powrocie z edycji; po najechaniu lekko ciemniej
const { chromium, devices } = require('playwright');
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };
(async () => { const b = await chromium.launch();
  for (const [n, cfg] of [['mysz', { viewport: { width: 1180, height: 820 } }], ['dotyk', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }]]) {
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce' }); const p = await c.newPage();
    await p.goto(process.env.U || 'http://127.0.0.1:8702/#pulpit'); await p.waitForTimeout(300);
    const e = () => p.evaluate(() => { const x = document.querySelector('.tp-edytuj'), s = getComputedStyle(x), o = getComputedStyle(document.getElementById('tp-profil'));
      return { obw: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0, cien: s.boxShadow, tlo: s.backgroundColor, oknoObw: o.outlineStyle !== 'none' && parseFloat(o.outlineWidth) > 0 }; });
    // otwarcie klawiaturą (najgorszy przypadek: przeglądarka pokazuje fokus)
    await p.focus('.tp-bok-ja'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); let s = await e();
    T(!s.obw && s.cien === 'none' && !s.oknoObw, `${n}: po otwarciu klawiaturą brak obwódki (Edit: ${s.obw}/${s.cien}, okno: ${s.oknoObw})`);
    T(s.tlo === 'rgb(238, 241, 245)', `${n}: jasnoszare tło spoczynkowe (${s.tlo})`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(80);
    if (cfg.hasTouch) await p.tap('.tp-bok-ja'); else await p.click('.tp-bok-ja'); await p.waitForTimeout(150); s = await e();
    T(!s.obw && !s.oknoObw, `${n}: po otwarciu ${cfg.hasTouch ? 'palcem' : 'myszą'} brak obwódki`);
    if (cfg.hasTouch) await p.tap('.tp-edytuj'); else await p.click('.tp-edytuj'); await p.waitForTimeout(80);
    if (cfg.hasTouch) await p.tap('.tp-okno-wstecz'); else await p.click('.tp-okno-wstecz'); await p.waitForTimeout(120); s = await e();
    T(!s.obw && !s.oknoObw, `${n}: po powrocie z edycji brak obwódki`);
    if (!cfg.hasTouch) { await p.hover('.tp-edytuj'); await p.waitForTimeout(220); s = await e(); T(s.tlo === 'rgb(227, 232, 239)' && !s.obw, `mysz: po najechaniu odrobinę ciemniejszy szary (${s.tlo})`); }
    await c.close(); }
  await b.close(); console.log(`${ok} OK, ${zle} źle`); })();
