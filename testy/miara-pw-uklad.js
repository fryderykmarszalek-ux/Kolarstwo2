// Układ zakładki Tętno: szerokości 320–1400 co 10 px × 5 stanów. Nic nie ucięte, nic nie nachodzi, bez przewijania w bok.
const { chromium } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8702/';
let ok = 0, zle = 0, min = 1e9; const T = (w, o) => { if (w) ok++; else { zle++; if (zle < 25) console.log('  ✗ ' + o); } };
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1180, height: 900 }, reducedMotion: 'reduce' }); const p = await c.newPage();
  await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => P.zapisz({ masy: [{ d: '2026-11-10', kg: 68.5 }] })); await p.click('.tp-bok-ja'); await p.click('[data-sekcja="strefy"]'); await p.click('[data-strefy="moc"]');
  const M = (m) => p.click(`#tp-strefy-moc [data-metoda="${m}"]`);
  const STANY = [['FTP', async () => { await M('ftp'); await p.fill('#tp-pw-ftp', '210'); }],
    ['test 20 min', async () => { await M('test20'); await p.fill('#tp-pw-p20', '737'); }],
    ['rampa', async () => { await M('rampa'); await p.fill('#tp-pw-pmin', '950'); }],
    ['CP bez danych', async () => { await M('cp'); }],
    ['CP', async () => { await p.fill('#tp-pw-t1', '5'); await p.fill('#tp-pw-w1', '1500'); await p.fill('#tp-pw-t2', '40'); await p.fill('#tp-pw-w2', '722'); }],
    ['CP błąd', async () => { await p.fill('#tp-pw-w1', '700'); await p.click('#tp-pw-strefy-t'); }],
    ['własne', async () => { await p.fill('#tp-pw-w1', '1500'); await p.click('#tp-strefy-moc .tp-sk-recznie'); }]];
  for (const [stan, ustaw] of STANY) {
    await p.setViewportSize({ width: 1180, height: 900 }); await ustaw(); await p.waitForTimeout(60);
    for (let w = 320; w <= 1400; w += 10) {
      await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(20);
      const r = await p.evaluate(() => {
        const R = (e) => e.getBoundingClientRect(), bledy = [], pan = document.getElementById('tp-strefy-moc'), tr = document.querySelector('.tp-okno-tresc');
        let luz = 1e9;
        const nachodza = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
        const uciety = (e) => e.scrollWidth > e.clientWidth + 0.5;
        if (tr.scrollWidth > tr.clientWidth) bledy.push('przewijanie w bok ' + (tr.scrollWidth - tr.clientWidth));
        for (const w of pan.querySelectorAll('.tp-sk-w:not(.tp-sk-nagl)')) {
          const n = w.querySelector('.tp-sk-nazwa'), z = w.querySelector('.tp-sk-z'), sm = w.querySelector('small'), blok = R(w.querySelector('.tp-sk-n'));
          if (uciety(n)) bledy.push(`ucięta nazwa ${z.textContent}`);
          luz = Math.min(luz, blok.right - R(n).right);
          if (sm && R(sm).right > blok.right + 0.5) bledy.push(`procent poza blokiem ${z.textContent}`);
          const od = w.querySelector('.tp-sk-od > *'), do_ = w.querySelector('.tp-sk-do > *');
          for (const x of [od, do_]) if (x) { if (nachodza(R(x), R(n))) bledy.push(`liczba na nazwie ${z.textContent}`); if (R(x).right > R(w).right || R(x).left < R(w).left) bledy.push(`liczba poza wierszem ${z.textContent}`);
            if (x.tagName === 'INPUT' && x.value) { const c = document.createElement('canvas').getContext('2d'); c.font = getComputedStyle(x).font; if (c.measureText(x.value).width > x.clientWidth - 4) bledy.push(`liczba nie mieści się w polu ${z.textContent}`); } }
          if (od && do_ && nachodza(R(od), R(do_))) bledy.push(`od/do nachodzą ${z.textContent}`);
        }
        for (const k of pan.querySelectorAll('.tp-sk-metoda')) { if (!k.offsetParent) continue;
          const t = k.querySelector('b'), s = k.querySelector('small'), kr = getComputedStyle(k, '::after'), rk = R(k);
          const kolo = R(k).right - 1.5 - parseFloat(kr.right) - parseFloat(kr.width);
          if (uciety(t) || uciety(s) || R(s).right > rk.right - 12 + 0.5) bledy.push(`kafelek ${t.textContent} wychodzi`);
          if (R(t).right > kolo - 4) bledy.push(`tytuł na kółku ${t.textContent} (${(kolo - R(t).right).toFixed(1)} px)`);
          if (t.getClientRects().length !== 1 || R(t).height > 20 || R(s).height > 18) bledy.push(`tytuł lub podpis w dwóch liniach ${t.textContent}`); }
        for (const d of pan.querySelectorAll('.tp-sk-wynik > div')) { if (!d.offsetParent) continue; const dd = d.querySelector('dd'), dt = d.querySelector('dt');
          if (uciety(dd) || uciety(dt) || R(dd).right > R(d).right - 8 || R(dt).right > R(d).right - 8) bledy.push(`kafelek wyniku ${dt.textContent} ${dd.textContent} wychodzi`); }
        const rel = pan.querySelector('.tp-sk-rel'); if (rel.textContent && R(rel).height > 20) bledy.push('komunikat CP w dwóch liniach');
        for (const a2 of pan.querySelectorAll('.tp-sk-auto')) { const t = a2.querySelector('.tp-sk-auto-t'); if (nachodza(R(t), R(a2.querySelector('.tp-przel'))) || R(t).height > 40) bledy.push('napis przełącznika na przełączniku albo w 3 liniach'); }
        { const par = pan.querySelector('.tp-sk-param'), kol = [...par.children].filter((x) => x.offsetParent);
          kol.forEach((k) => { const g = k.querySelector('.tp-pole-g'); if (R(g).height > 20) bledy.push(`etykieta parametru w dwóch liniach: ${g.textContent}`);
            const sp = [...g.children]; if (sp.length > 1 && nachodza(R(sp[0]), R(sp[1]))) bledy.push(`etykieta na W/kg: ${g.textContent}`);
            for (const x of k.querySelectorAll('.tp-sk-prog-pod > *')) if (x.offsetParent && (R(x).right > R(k).right + 6 || R(x).left < R(k).left - 6)) bledy.push(`podpis okienka poza kolumną: ${x.textContent}`); });
          const pola = kol.map((k) => k.querySelector('input, .tp-sk-prog-okno')); if (pola.length === 2 && Math.abs(R(pola[0]).top - R(pola[1]).top) > 0.5) bledy.push('pola parametrów nierówno');
          if (R(par).right > R(pan).right + 0.5) bledy.push('parametry poza panelem'); }
        const a = pan.querySelector('#tp-pw-auto'); if (nachodza(R(a.querySelector('.tp-sk-auto-t')), R(a.querySelector('.tp-przel')))) bledy.push('napis na przełączniku');
        const rr = pan.querySelector('.tp-sk-recznie'); if (rr.offsetParent) { if (nachodza(R(rr), R(pan.querySelector('#tp-pw-strefy-t'))) || uciety(rr) || R(rr).right > R(pan).right + 0.5) bledy.push('„Dostosuj ręcznie” nachodzi/ucięte'); }
        for (const x of pan.querySelectorAll('.tp-jedn-hr input')) if (x.offsetParent) { const j = R(x.nextElementSibling); if (j.left < R(x).left + 14 + 30) bledy.push('jednostka za blisko liczby'); }
        return { bledy, luz };
      });
      T(r.bledy.length === 0, `${stan} @${w}: ${r.bledy.join('; ')}`); if (r.luz < min) min = r.luz;
    }
  }
  await b.close(); console.log(`\n${ok} OK, ${zle} źle; najmniejszy luz za nazwą strefy ${min.toFixed(1)} px`);
})();
