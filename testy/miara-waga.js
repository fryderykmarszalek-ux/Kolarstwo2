const { chromium } = require('playwright'); const MASY = require('./waga-dane.js');
const ZESTAWY = { przyklad: MASY, dwa_lata: Array.from({ length: 40 }, (_, i) => ({ d: new Date(Date.UTC(2024, 10, 20) + i * 18 * 864e5).toISOString().slice(0, 10), kg: +(72 - i * 0.08 + Math.sin(i) * 0.6).toFixed(1) })),
  plaski: [{ d: '2026-10-01', kg: 70 }, { d: '2026-10-15', kg: 70 }, { d: '2026-11-01', kg: 70 }], skok: [{ d: '2026-01-01', kg: 45 }, { d: '2026-11-10', kg: 120.5 }] };
(async () => { const b = await chromium.launch(); const p = await b.newPage({ locale: 'pl-PL' }); let zle = 0, n = 0;
  await p.clock.setFixedTime(new Date(2026, 10, 12, 12)); await p.goto('http://127.0.0.1:8702/#pulpit');
  for (const [nazwa, masy] of Object.entries(ZESTAWY)) {
    await p.evaluate((masy) => localStorage.setItem('k2.profil', JSON.stringify({ wersja: 1, imie: 'A', nazwisko: 'B', plec: 'm', zdjecie: null, urodziny: '2010-08-22', wzrost: 178, talia: null, cialoData: null, masy })), masy);
    for (let w = 320; w <= 1400; w += 40) for (const z of ['3m', '1r', 'all']) { await p.setViewportSize({ width: w, height: 800 }); n++;
      if (z === '3m') { await p.reload(); await p.evaluate(() => document.fonts.ready); await p.click('.tp-bok-ja'); await p.click('.tp-sekcja'); await p.click('#tp-masa-pole'); }
      await p.click(`[data-zakres="${z}"]`); await p.waitForTimeout(30);
      const r = await p.evaluate(() => { const out = [], k = document.querySelector('.tp-waga-karta').getBoundingClientRect(), tr = document.querySelector('.tp-okno-tresc');
        const rz = (s) => [...document.querySelectorAll(s)].map((e) => ({ t: e.textContent, r: e.getBoundingClientRect() }));
        const nak = (a) => { for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const x = a[i].r, y = a[j].r; if (x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) out.push(`nakładają się „${a[i].t}” i „${a[j].t}”`); } };
        const t = rz('.tp-waga-os, .tp-waga-osx text'); nak(t);
        t.forEach((e) => { if (e.r.left < k.left - 0.5 || e.r.right > k.right + 0.5) out.push(`„${e.t}” poza kartą`); });
        document.querySelectorAll('.tp-waga-pkt').forEach((c) => { const r = c.getBoundingClientRect(); if (r.left < k.left || r.right > k.right || r.top < k.top) out.push('punkt poza kartą'); });
        document.querySelectorAll('.tp-waga-stat dd, .tp-waga-stat dt, .tp-waga-zm, .tp-waga-wiersz > *').forEach((e) => { if (e.scrollWidth > e.clientWidth + 1) out.push(`obcięte „${e.textContent}”`); });
        if (tr.scrollWidth > tr.clientWidth) out.push('przewijanie w bok');
        if (document.querySelectorAll('.tp-waga-osx text').length < 2 && document.querySelectorAll('.tp-waga-pkt').length) out.push('mniej niż 2 podpisy osi czasu');
        return out; });
      if (r.length) { zle++; if (zle < 10) console.log(nazwa, w, z, r.slice(0, 3)); } } }
  console.log(`${n - zle} z ${n} OK`); await b.close(); })();
