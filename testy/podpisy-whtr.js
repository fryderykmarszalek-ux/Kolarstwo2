// podpisy obu skal (BMI i WHtR) + wskaźniki: bez nakładania i bez obcinania, każda szerokość 320–1400, różne wyniki
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); let zle = 0, n = 0, minOdst = 99;
  await p.clock.setFixedTime(new Date(2026, 10, 12, 12)); await p.goto('http://127.0.0.1:8702/#pulpit'); await p.evaluate(() => document.fonts.ready);
  for (const [ur, talia] of [['2010-08-22', 60], ['2010-08-22', 76], ['1975-06-03', 95], ['1975-06-03', 125], ['2012-03-05', 88]]) {
    await p.evaluate(([ur, talia]) => localStorage.setItem('k2.profil', JSON.stringify({ wersja: 1, imie: 'A', nazwisko: 'B', plec: 'm', zdjecie: null, urodziny: ur, wzrost: 178, masa: 72, talia, cialoData: null })), [ur, talia]);
    for (let w = 320; w <= 1400; w += 10) { await p.setViewportSize({ width: w, height: 800 }); await p.reload(); await p.click('.tp-bok-ja'); await p.click('.tp-sekcja'); n++;
      const r = await p.evaluate(() => { const out = []; let mo = 99;
        for (const k of document.querySelectorAll('.tp-bmi')) { const kr = k.getBoundingClientRect();
          for (const sel of ['.tp-bmi-strefy span', '.tp-bmi-progi span']) { const a = [...k.querySelectorAll(sel)].map((e) => e.getBoundingClientRect()); for (let i = 1; i < a.length; i++) { const o = a[i].left - a[i - 1].right; mo = Math.min(mo, o); if (o < 3) out.push(k.id + ' ' + sel + ' odstęp ' + o.toFixed(1)); } }
          for (const e of k.querySelectorAll('.tp-bmi-strefy span, .tp-bmi-progi span, .tp-bmi-wsk dt, .tp-bmi-wsk dd, .tp-bmi-werdykt, .tp-bmi-l, .tp-bmi-brak')) { const r = e.getBoundingClientRect();
            if (r.left < kr.left - 0.5 || r.right > kr.right + 0.5 || e.scrollWidth > e.clientWidth + 1) out.push(k.id + ' ' + e.className + ' „' + e.textContent + '” poza/obcięte'); } }
        return { out, mo }; });
      minOdst = Math.min(minOdst, r.mo); if (r.out.length) { zle++; if (zle < 8) console.log(ur, talia, w, r.out.slice(0, 3)); } } }
  console.log(`${n - zle} z ${n} OK, najmniejszy odstęp ${minOdst.toFixed(1)} px`); await b.close(); })();
