const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); let zle = 0, n = 0, minOdst = 99;
  for (const [naz, cfg] of [['SE 320', devices['iPhone SE']], ['iPhone 393', devices['iPhone 15 Pro']], ['iPad 1180', { viewport: { width: 1180, height: 820 }, hasTouch: true }]]) {
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce' }); const p = await c.newPage(); await p.clock.setFixedTime(new Date(2026, 10, 12, 12)); await p.goto('http://127.0.0.1:8702/#pulpit'); await p.evaluate(() => document.fonts.ready);
    for (const plec of ['m', 'k']) for (const rok of [2013, 2012, 2011, 2010, 2009, 2008, 2007, 1980]) for (const masa of [40, 62, 110]) { n++;
      await p.evaluate(([plec, rok, masa]) => { localStorage.setItem('k2.profil', JSON.stringify({ wersja: 1, imie: 'A', nazwisko: 'B', plec, zdjecie: null, urodziny: rok + '-06-15', wzrost: 165, masa, cialoData: '2026-11-12' })); }, [plec, rok, masa]);
      await p.reload(); await p.click('.tp-bok-ja'); await p.click('.tp-sekcja');
      const r = await p.evaluate(() => { const rz = (s) => [...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect()); const k = document.querySelector('#tp-bmi').getBoundingClientRect();
        const odst = (a) => Math.min(...a.slice(1).map((x, i) => x.left - a[i].right)); const st = rz('.tp-bmi-strefy span'), pr = rz('.tp-bmi-progi span'), z = document.querySelector('.tp-bmi-znak').getBoundingClientRect();
        return { st: odst(st), pr: odst(pr), wK: [...st, ...pr, z].every((x) => x.left >= k.left && x.right <= k.right), ok: document.querySelector('#tp-bmi').dataset.stan }; });
      minOdst = Math.min(minOdst, r.st, r.pr);
      if (r.ok !== 'ok' || r.st < 3 || r.pr < 3 || !r.wK) { zle++; console.log(naz, plec, rok, masa, JSON.stringify(r)); } }
    await c.close(); }
  console.log(`${n - zle} z ${n} OK, najmniejszy odstęp między podpisami ${minOdst.toFixed(1)} px`); await b.close(); })();
