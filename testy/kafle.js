// Sonda: sekcje profilu jako trzy kafle (5.12.2026). U=adres, JEDNO=1 (tylko pierwsze urządzenie), BEZ_MIARY=1 (bez przeglądu szerokości)
// Sprawdza: trzy kafle w JEDNYM rzędzie (lewo · środek · prawo), równe, oddzielone odstępem, wypełniające resztę okna;
// nazwa na górze, rysunek pod nią zajmuje resztę; ruch po najechaniu i dokończenie taktu po zjechaniu; dotyk bez ruchu;
// „Sprzęt” otwiera widok sekcji (zakładki A · B · C i treść — szczegóły w sprzet.js); układ co 10 px od 320 do 1400 bez wylewania się i przewijania w bok.
const { chromium, devices } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8702/';
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };
const URZ_ALL = [['iPad 1180 (kursor)', { viewport: { width: 1180, height: 820 } }], ['iPad 1180 (dotyk)', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }],
  ['iPhone 15 Pro', devices['iPhone 15 Pro']], ['iPhone SE', devices['iPhone SE']]];
const URZ = process.env.JEDNO ? URZ_ALL.slice(0, 1) : URZ_ALL;

const UKLAD = () => {
  const q = (s) => document.querySelector(s), tr = q('.tp-okno-tresc').getBoundingClientRect(), pad = parseFloat(getComputedStyle(q('.tp-okno-tresc')).paddingBottom);
  const k = [...document.querySelectorAll('.tp-kafel')].map((e) => {
    const r = e.getBoundingClientRect(), t = e.querySelector('.tp-kafel-t'), tr2 = t.getBoundingClientRect(), s = e.querySelector('svg').getBoundingClientRect();
    return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height, tytB: tr2.bottom, tytT: tr2.top, tytWylewa: t.scrollWidth > t.clientWidth + 1 || tr2.left < r.left || tr2.right > r.right,
      svgL: s.left, svgR: s.right, svgT: s.top, svgB: s.bottom, svgW: s.width, nazwa: t.textContent };
  });
  return { k, trL: tr.left, trR: tr.right, trB: tr.bottom - pad, przewija: q('.tp-okno-tresc').scrollWidth > q('.tp-okno-tresc').clientWidth || document.documentElement.scrollWidth > document.documentElement.clientWidth };
};
const sprawdzUklad = (u, opis) => {
  const [a, b, c] = u.k;
  T(u.k.length === 3 && a.nazwa === 'Budowa ciała' && b.nazwa === 'Strefy treningowe' && c.nazwa === 'Sprzęt', `${opis}: trzy kafle w kolejności (${u.k.map((x) => x.nazwa)})`);
  if (u.k.length !== 3) return;
  T(Math.abs(a.t - b.t) < 1 && Math.abs(b.t - c.t) < 1 && a.r < b.l && b.r < c.l, `${opis}: jeden rząd, lewo · środek · prawo`);
  T(b.l - a.r >= 6 && c.l - b.r >= 6, `${opis}: kafle oddzielone (${Math.round(b.l - a.r)} px)`);
  T(Math.abs(a.w - c.w) < 1 && Math.abs(a.h - b.h) < 1 && Math.abs(b.h - c.h) < 1, `${opis}: kafle równe`);
  T(a.l >= u.trL - 1 && c.r <= u.trR + 1 && !u.przewija, `${opis}: w oknie, bez przewijania w bok`);
  T(u.k.every((x) => x.b >= u.trB - 2), `${opis}: kafle sięgają dołu okna (${Math.round(a.b)} / ${Math.round(u.trB)})`);
  T(u.k.every((x) => !x.tytWylewa), `${opis}: nazwy mieszczą się w kaflach`);
  T(u.k.every((x) => x.tytB <= x.svgT + 1 && x.tytT - x.t < 30), `${opis}: nazwa na górze, rysunek pod nią`);
  T(u.k.every((x) => x.svgL >= x.l - 1 && x.svgR <= x.r + 1 && x.svgB <= x.b + 1 && x.svgW >= Math.min(0.75 * x.w, 150)), `${opis}: rysunek duży i w kaflu (${Math.round(a.svgW)} px przy kaflu ${Math.round(a.w)})`);
  T(Math.abs(a.svgT - b.svgT) < 1 && Math.abs(b.svgT - c.svgT) < 1, `${opis}: rysunki na jednej wysokości`);
};

(async () => { const b = await chromium.launch();
  for (const [nazwa, cfg] of URZ) { const przed = zle;
    const c = await b.newContext({ ...cfg, locale: 'pl-PL' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    const klik = (s) => cfg.hasTouch ? p.tap(s) : p.click(s);
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready);
    await klik('.tp-bok-ja'); await p.waitForTimeout(350);
    sprawdzUklad(await p.evaluate(UKLAD), nazwa);
    const zyje = () => p.$$eval('.tp-kafel', (k) => k.map((e) => e.classList.contains('zyje')));
    const kat = () => p.evaluate(() => { const m = getComputedStyle(document.querySelector('.tk-wskazowka')).transform; if (m === 'none') return 0; const [a, b2] = m.slice(7).split(',').map(parseFloat); return Math.round(Math.atan2(b2, a) * 180 / Math.PI); });
    if (!cfg.hasTouch) {
      // najechanie: każdy kafel ożywa, tło się zmienia, kursor „pointer”
      for (let i = 0; i < 3; i++) {
        const k = (await p.$$('.tp-kafel'))[i], tlo0 = await k.evaluate((e) => getComputedStyle(e).backgroundColor);
        await k.hover(); await p.waitForTimeout(300);
        const st = await k.evaluate((e) => ({ tlo: getComputedStyle(e).backgroundColor, kursor: getComputedStyle(e).cursor, anim: [...e.querySelectorAll('svg *')].filter((x) => getComputedStyle(x).animationName !== 'none').length }));
        T((await zyje())[i] && st.anim > 0 && st.tlo !== tlo0 && st.kursor === 'pointer', `${nazwa}: kafel ${i + 1} ożywa po najechaniu (animacji ${st.anim}, tło ${st.tlo}, kursor ${st.kursor})`);
      }
      // wskazówka rzeczywiście się rusza
      await p.hover('[data-sekcja="strefy"]'); await p.waitForTimeout(100); const k1 = await kat(); await p.waitForTimeout(600); const k2 = await kat();
      T(Math.abs(k2 - k1) > 20, `${nazwa}: wskazówka się rusza (${k1}° → ${k2}°)`);
      // zjechanie w połowie taktu: ruch trwa do końca taktu, potem staje w spoczynku (−58°), bez skoku
      await p.mouse.move(2, 2); await p.waitForTimeout(80);
      T((await zyje())[1], `${nazwa}: po zjechaniu ruch nie urywa się w połowie`);
      await p.waitForTimeout(2200);
      T((await zyje()).every((x) => !x) && Math.abs((await kat()) + 58) <= 1, `${nazwa}: po takcie wszystko staje, wskazówka w spoczynku (${await kat()}°)`);
      // klawiatura: fokus z Tab ożywia kafel
      await p.focus('[data-sekcja="sprzet"]'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(100);
      T((await zyje())[2], `${nazwa}: fokus z klawiatury ożywia kafel`);
    } else {
      await p.tap('.tp-okno-g h2'); await p.waitForTimeout(200);
      T((await zyje()).every((x) => !x), `${nazwa}: dotyk — rysunki stoją`);
    }
    // „Sprzęt” — widok sekcji: zakładki A Garaż · B Części · C Wyposażenie (5.12.2026; szczegóły w testy/sprzet.js)
    await klik('[data-sekcja="sprzet"]'); await p.waitForTimeout(300);
    const s = await p.evaluate(() => { const q = (x) => document.querySelector(x), wid = (e) => !!e && e.getClientRects().length > 0;
      return { widok: q('#tp-profil').dataset.widokOkna, tytul: q('#tp-tyt-widoku').textContent, wstecz: wid(q('.tp-okno-wstecz')), stopka: wid(q('.tp-okno-st')), zapiszOff: q('[type=submit]').disabled,
        form: q('[type=submit]').getAttribute('form'), tresc: wid(q('#tp-sprzet-form .sp-zak')) && wid(q('#tp-sprzet-form .sp-tresc')) && q('#tp-sprzet-form .sp-tresc').children.length > 0, kafle: wid(q('.tp-kafle')) }; });
    T(s.widok === 'sprzet' && s.tytul === 'Sprzęt' && s.wstecz && s.stopka && s.zapiszOff && s.form === 'tp-sprzet-form' && s.tresc && !s.kafle, `${nazwa}: „Sprzęt” — zakładki i treść, tytuł, ‹, „Zapisz” wyłączone (${JSON.stringify(s)})`);
    await klik('.tp-okno-wstecz'); await p.waitForTimeout(300);
    T(await p.$eval('#tp-profil', (d) => d.dataset.widokOkna === 'profil'), `${nazwa}: ‹ wraca do kafli`);
    if (cfg.hasTouch) T((await zyje()).every((x) => !x), `${nazwa}: dotknięcie kafla nie uruchamia ruchu (${await zyje()})`);
    if (!cfg.hasTouch) { await klik('[data-sekcja="sprzet"]'); await p.keyboard.press('Escape'); await p.waitForTimeout(200); T(await p.$eval('#tp-profil', (d) => d.open && d.dataset.widokOkna === 'profil'), `${nazwa}: Esc wraca do kafli`); }
    await klik('[data-sekcja="cialo"]'); await p.waitForTimeout(200); T(await p.$eval('#tp-profil', (d) => d.dataset.widokOkna === 'cialo'), `${nazwa}: lewy kafel otwiera Budowę ciała`);
    await klik('.tp-okno-wstecz'); await p.waitForTimeout(200);
    await klik('[data-sekcja="strefy"]'); await p.waitForTimeout(200); T(await p.$eval('#tp-profil', (d) => d.dataset.widokOkna === 'strefy'), `${nazwa}: środkowy kafel otwiera Strefy`);
    T(bl.length === 0, `${nazwa}: bez błędów JS (${bl})`);
    console.log(`${nazwa}: ${zle === przed ? 'OK' : (zle - przed) + ' błędów'}`);
    await c.close();
  }
  if (!process.env.BEZ_MIARY && !process.env.JEDNO) {
    const c = await b.newContext({ locale: 'pl-PL', reducedMotion: 'reduce' }); const p = await c.newPage(); const przed = zle;
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready);
    for (const h of [820, 568]) for (let w = 320; w <= 1400; w += 10) {
      await p.setViewportSize({ width: w, height: h });
      await p.evaluate(() => { const d = document.getElementById('tp-profil'); if (!d.open) document.querySelector('.tp-bok-ja').click(); });
      await p.waitForTimeout(30);
      sprawdzUklad(await p.evaluate(UKLAD), `${w}×${h}`);
    }
    console.log(`szerokości 320–1400 × 2 wysokości: ${zle === przed ? 'OK' : (zle - przed) + ' błędów'}`);
    await c.close();
  }
  await b.close(); console.log(`kafle: ${ok} OK, ${zle} błędów`); process.exit(zle ? 1 : 0);
})();
