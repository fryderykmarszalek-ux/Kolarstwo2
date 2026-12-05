const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); let zle = 0, n = 0;
  await p.clock.setFixedTime(new Date(2026, 10, 12, 12)); await p.goto('http://127.0.0.1:8702/#pulpit'); await p.evaluate(() => document.fonts.ready);
  for (const [plec, ur, masa] of [['m', '2010-08-22', 68.5], ['k', '2012-03-05', 120], ['n', '1975-06-03', 55], ['m', '2010-08-22', 30], ['n', null, 70]]) {
    await p.evaluate(([plec, ur, masa]) => localStorage.setItem('k2.profil', JSON.stringify({ wersja: 1, imie: 'A', nazwisko: 'B', plec, zdjecie: null, urodziny: ur, wzrost: 178, masa, cialoData: null })), [plec, ur, masa]);
    for (let w = 320; w <= 1400; w += 20) { await p.setViewportSize({ width: w, height: 800 }); await p.reload(); await p.click('.tp-bok-ja'); await p.click('.tp-sekcja'); n++;
      const r = await p.evaluate(() => { const el = [...document.querySelectorAll('.tp-bmi-wsk dt, .tp-bmi-wsk dd, .tp-bmi-brak, .tp-bmi-werdykt, .tp-bmi-l b')];
        const k = document.querySelector('#tp-bmi').getBoundingClientRect();
        return el.filter((e) => e.scrollWidth > e.clientWidth + 1 || e.getClientRects().length > 1 || e.getBoundingClientRect().right > k.right + 0.5).map((e) => e.className + ':' + e.textContent); });
      if (r.length) { zle++; if (zle < 6) console.log(plec, ur, masa, w, r); } } }
  console.log(`${n - zle} z ${n} OK`); await b.close(); })();
