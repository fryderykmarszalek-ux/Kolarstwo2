// imię nigdy nie łamie się w środku wyrazu, nic nie wychodzi poza nagłówek — co 10 px od 320 do 1400, dwa imiona
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); let zle = 0, n = 0;
  await p.goto('http://127.0.0.1:8702/#pulpit'); await p.evaluate(() => document.fonts.ready);
  for (const imie of [['Fryderyk', 'Marszałek'], ['Maksymilian', 'Brzęczyszczykiewicz-Kowalski']]) {
    await p.evaluate(([i, nz]) => { localStorage.setItem('k2.profil', JSON.stringify({ wersja: 1, imie: i, nazwisko: nz, plec: 'm', zdjecie: null, urodziny: null })); }, imie);
    await p.reload(); await p.evaluate(() => document.fonts.ready); await p.click('.tp-bok-ja');
    for (let w = 320; w <= 1400; w += 10) { await p.setViewportSize({ width: w, height: 800 }); n++;
      const r = await p.evaluate(() => { const h = document.querySelector('.tp-tyt-profil'), g = document.querySelector('.tp-okno-g').getBoundingClientRect();
        const rg = document.createRange(); rg.selectNodeContents(h); const linie = [...rg.getClientRects()].map((x) => Math.round(x.top)); const ile = new Set(linie).size;
        const slowa = h.textContent.split(/[ -]/).length; const e = document.querySelector('.tp-edytuj').getBoundingClientRect(), x = document.querySelector('.tp-okno-x').getBoundingClientRect(), pl = document.querySelector('.tp-okno-plec').getBoundingClientRect();
        return { ile, slowa, poza: [e, pl].some((q) => q.right > x.left + 1 || q.right > g.right) }; });
      if (r.ile > r.slowa || r.poza) { zle++; console.log(imie.join(' '), w, JSON.stringify(r)); } } }
  console.log(`${n - zle} z ${n} szerokości OK`); await b.close(); })();
