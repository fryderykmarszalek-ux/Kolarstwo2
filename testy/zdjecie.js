// Sonda zdjęcia profilowego: node zdjecie.js   (U=adres, JEDNO=1 → jedno urządzenie)
const { chromium, devices } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8702/';
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };
const URZ_ALL = [
  ['iPad Fryderyka 1180×820 (dotyk)', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }],
  ['Laptop 1440×900 (mysz)', { viewport: { width: 1440, height: 900 } }],
  ['iPhone 15 Pro 393 (dotyk)', devices['iPhone 15 Pro']],
  ['iPhone SE 1. gen 320 (dotyk)', devices['iPhone SE']],
];
const URZ = process.env.JEDNO ? URZ_ALL.slice(0, 1) : URZ_ALL;
(async () => {
  const b = await chromium.launch();
  for (const [nazwa, cfg] of URZ) {
    const przed = zle;
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce' });
    await c.route('**/*', (r) => new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort());
    const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    const klik = (s) => cfg.hasTouch ? p.tap(s) : p.click(s);
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
    const S = () => p.evaluate(() => {
      const tlo = (el) => el.style.backgroundImage.slice(0, 30);
      return {
        strona: [...document.querySelectorAll('[data-profil="inicjaly"]')].map(tlo),
        podglad: tlo(document.querySelector('[data-podglad]')), podgladKl: document.querySelector('[data-podglad]').classList.contains('ma-zdjecie'),
        usun: !document.querySelector('.tp-zdj-usun').hidden && getComputedStyle(document.querySelector('.tp-zdj-usun')).display !== 'none',
        menu: !document.querySelector('.tp-zdj-menu').hidden && getComputedStyle(document.querySelector('.tp-zdj-menu')).display !== 'none',
        zapiszOff: document.querySelector('[type=submit]').disabled, widok: document.getElementById('tp-profil').dataset.widokOkna,
        open: document.getElementById('tp-profil').open, blad: document.getElementById('tp-zdj-b').textContent,
        ls: localStorage.getItem('k2.profil'),
      };
    });
    await klik('.tp-bok-ja'); await klik('.tp-edytuj'); await p.waitForTimeout(150);
    let s = await S();
    T(!s.usun && !s.menu && !s.podgladKl, `${nazwa}: start — bez zdjęcia, bez „Usuń”, okienko zamknięte`);

    // kredka: po prawej od awatara, sama — bez tła, obwódki, cienia
    const k = await p.evaluate(() => { const a = document.querySelector('[data-podglad]').getBoundingClientRect(), e = document.querySelector('.tp-zdj-kredka'), r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      return { obok: r.left > a.right && r.left - a.right < 24 && Math.abs((r.top + r.height / 2) - (a.top + a.height / 2)) < 3, tlo: cs.backgroundColor, ramka: cs.borderStyle, cien: cs.boxShadow, obrys: cs.outlineStyle, kolor: cs.color, svg: !!e.querySelector('svg'), tekst: e.innerText.trim() }; });
    T(k.obok && k.svg && k.tekst === '', `${nazwa}: kredka po prawej od awatara, na środku jego wysokości, sam rysunek`);
    T(k.tlo === 'rgba(0, 0, 0, 0)' && k.ramka === 'none' && k.cien === 'none' && k.obrys === 'none' && k.kolor === 'rgb(174, 182, 195)', `${nazwa}: kredka bez tła/ramki/cienia/obrysu, jasnoszara (${k.tlo}, ${k.ramka}, ${k.cien}, ${k.obrys}, ${k.kolor})`);

    // okienko
    await klik('.tp-zdj-kredka'); await p.waitForTimeout(120); s = await S();
    const m = await p.evaluate(() => { const r = document.querySelector('.tp-zdj-menu').getBoundingClientRect(), o = document.getElementById('tp-profil').getBoundingClientRect(), k = document.querySelector('.tp-zdj-kredka').getBoundingClientRect();
      return { wOknie: r.left >= o.left && r.right <= o.right, podKredka: r.top > k.bottom - 1, tekst: document.querySelector('.tp-zdj-menu').innerText }; });
    T(s.menu && m.wOknie && m.podKredka && m.tekst.trim() === 'Wybierz zdjęcie', `${nazwa}: kredka otwiera okienko pod sobą, w granicach okna`);
    const ko = await p.evaluate(() => getComputedStyle(document.querySelector('.tp-zdj-kredka')).outlineStyle);
    T(ko === 'none', `${nazwa}: po dotknięciu kredka dalej bez obrysu (${ko})`);
    // Esc zamyka tylko okienko
    await p.keyboard.press('Escape'); await p.waitForTimeout(80); s = await S();
    T(!s.menu && s.open && s.widok === 'edycja', `${nazwa}: Esc zamyka samo okienko, edycja zostaje`);
    // stuknięcie obok zamyka okienko
    await klik('.tp-zdj-kredka'); await p.waitForTimeout(80); await klik('#tp-nazwisko'); await p.waitForTimeout(80); s = await S();
    T(!s.menu, `${nazwa}: stuknięcie obok zamyka okienko`);

    // wybór zdjęcia: podgląd od razu, strona dopiero po Zapisz
    await klik('.tp-zdj-kredka'); await p.setInputFiles('.tp-zdj-plik', 'dane/t-pasy.png'); await p.waitForTimeout(400); s = await S();
    T(!s.menu && s.podgladKl && s.podglad.startsWith('url("data:image/jpeg'), `${nazwa}: po wyborze okienko się zamyka, podgląd w oknie ma zdjęcie`);
    T(s.strona.every((x) => x === ''), `${nazwa}: reszta strony jeszcze BEZ zdjęcia (przed „Zapisz”)`);
    T(s.usun && !s.zapiszOff, `${nazwa}: pojawia się „Usuń profilowe”, „Zapisz” aktywne`);
    const u = await p.evaluate(() => { const k = document.querySelector('.tp-zdj-kredka').getBoundingClientRect(), u = document.querySelector('.tp-zdj-usun').getBoundingClientRect(); return u.left >= k.right - 1 && Math.abs((u.top + u.height / 2) - (k.top + k.height / 2)) < 3; });
    T(u, `${nazwa}: „Usuń profilowe” po prawej od kredki, w jednej linii`);

    // Anuluj — nic się nie zapisuje
    await klik('[data-akcja="anuluj"]'); s = await S();
    T(s.strona.every((x) => x === '') && !s.ls, `${nazwa}: Anuluj — zdjęcie przepada, strona bez zmian`);
    await klik('.tp-edytuj'); s = await S();
    T(!s.podgladKl && !s.usun, `${nazwa}: ponowna edycja startuje bez porzuconego zdjęcia`);

    // Zapisz
    await klik('.tp-zdj-kredka'); await p.setInputFiles('.tp-zdj-plik', 'dane/t-pasy.png'); await p.waitForTimeout(400);
    await klik('[type=submit]'); await p.waitForTimeout(200); s = await S();
    const z = JSON.parse(s.ls || '{}');
    T(s.widok === 'profil' && s.strona.length === 3 && s.strona.every((x) => x.startsWith('url("data:image/jpeg')), `${nazwa}: po „Zapisz” zdjęcie w polu w rogu i w nagłówku okna`);
    T(typeof z.zdjecie === 'string' && z.zdjecie.startsWith('data:image/jpeg;base64,') && z.imie === 'Fryderyk', `${nazwa}: zapisane razem z imieniem (${s.ls && s.ls.length} znaków)`);
    // wycięcie ze środka: pasy 1200×800 → kwadrat x 200..1000 → lewy brzeg czerwony, środek zielony, prawy niebieski; 800×800 (bok do 1024)
    const px = await p.evaluate(async (d) => { const i = new Image(); i.src = d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0);
      const k = (a, bb) => [...x.getImageData(a, bb, 1, 1).data].slice(0, 3); return { w: i.width, h: i.height, lewo: k(30, 400), srodek: k(400, 400), prawo: k(770, 400) }; }, z.zdjecie);
    const blisko = (a, w) => a.every((v, i) => Math.abs(v - w[i]) < 30);
    T(px.w === 800 && px.h === 800 && blisko(px.lewo, [229, 57, 53]) && blisko(px.srodek, [67, 160, 71]) && blisko(px.prawo, [30, 136, 229]), `${nazwa}: kwadrat 800×800 (krótszy bok, bez powiększania) wycięty ze środka (${px.w}×${px.h}; ${px.lewo} | ${px.srodek} | ${px.prawo})`);

    // przeładowanie
    await p.reload(); await p.waitForTimeout(300); s = await S();
    T(s.strona.every((x) => x.startsWith('url("data:image/jpeg')), `${nazwa}: po przeładowaniu zdjęcie zostaje`);

    // Usuń profilowe → domyślne inicjały, dopiero po Zapisz
    await klik('.tp-bok-ja'); await klik('.tp-edytuj'); await p.waitForTimeout(100); s = await S();
    T(s.podgladKl && s.usun && s.zapiszOff, `${nazwa}: edycja zaczyna od zapisanego zdjęcia, „Usuń” widoczne, „Zapisz” wyłączone`);
    await klik('.tp-zdj-usun'); await p.waitForTimeout(80); await klik('[data-odp="tak"]'); await p.waitForTimeout(80); s = await S();   // od 12.11 „Usuń” pyta Tak/Nie
    const ini = await p.evaluate(() => getComputedStyle(document.querySelector('[data-podglad]')).color);
    T(!s.podgladKl && !s.usun && !s.zapiszOff && ini !== 'rgba(0, 0, 0, 0)' && s.strona.every((x) => x.startsWith('url("data')), `${nazwa}: „Usuń” → podgląd wraca do inicjałów, strona do „Zapisz” jeszcze ze zdjęciem`);
    await klik('[type=submit]'); await p.waitForTimeout(150); s = await S();
    T(s.strona.every((x) => x === '') && JSON.parse(s.ls).zdjecie === null, `${nazwa}: po „Zapisz” wszędzie znów inicjały, w zapisie zdjecie: null`);

    // zły plik
    await klik('.tp-edytuj'); await klik('.tp-zdj-kredka'); await p.setInputFiles('.tp-zdj-plik', 'dane/t-tekst.txt'); await p.waitForTimeout(250); s = await S();
    T(s.blad === 'Nieobsługiwany format pliku' && !s.podgladKl && s.zapiszOff, `${nazwa}: plik tekstowy → „${s.blad}”, nic się nie zmienia`);
    // duże zdjęcie z aparatu
    const t0 = Date.now(); await klik('.tp-zdj-kredka'); await p.setInputFiles('.tp-zdj-plik', 'dane/t-duze.jpg'); await p.waitForFunction(() => document.querySelector('[data-podglad]').classList.contains('ma-zdjecie'), null, { timeout: 8000 }); const ms = Date.now() - t0; s = await S();
    T(s.blad === '' && s.podgladKl, `${nazwa}: 4000×3000 (830 kB) przyjęte, błąd wyczyszczony (${ms} ms)`);
    await klik('[type=submit]'); await p.waitForTimeout(150); s = await S();
    T(s.ls.length < 200000, `${nazwa}: zapis po dużym zdjęciu ${Math.round(s.ls.length / 1024)} kB (< 200 kB)`);
    T(bl.length === 0, `${nazwa}: błędy JS ${bl.join(' ')}`);
    console.log((zle === przed ? '✓ ' : '✗ ') + nazwa);
    await c.close();
  }
  await b.close(); console.log(`\n${ok} OK, ${zle} źle`);
})();
