// Sonda: data urodzenia + powiększenie awatara. U=adres, JEDNO=1
const { chromium, devices } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8702/';
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };
const URZ_ALL = [
  ['iPad 1180 (dotyk)', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }],
  ['Laptop 1440 (mysz)', { viewport: { width: 1440, height: 900 } }],
  ['iPhone 15 Pro (dotyk)', devices['iPhone 15 Pro']],
  ['iPhone SE 320 (dotyk)', devices['iPhone SE']],
];
const URZ = process.env.JEDNO ? URZ_ALL.slice(0, 1) : URZ_ALL;
(async () => {
  const b = await chromium.launch();
  for (const [nazwa, cfg] of URZ) {
    const przed = zle;
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce' });
    const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    const klik = (s) => cfg.hasTouch ? p.tap(s) : p.click(s);
    const punkt = (x, y) => cfg.hasTouch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
    const S = () => p.evaluate(() => ({ lupa: document.getElementById('tp-lupa').open, okno: document.getElementById('tp-profil').open,
      widok: document.getElementById('tp-profil').dataset.widokOkna, blad: document.getElementById('tp-ur-b').textContent, wiek: document.getElementById('tp-wiek').textContent,
      zapiszOff: document.querySelector('[type=submit]').disabled, ls: JSON.parse(localStorage.getItem('k2.profil') || 'null'),
      zle: [...document.querySelectorAll('.tp-data .zly')].length }));

    // ── powiększenie ──
    await klik('.tp-bok-ja'); await p.waitForTimeout(120);
    await klik('.tp-okno-awatar-p'); await p.waitForTimeout(150);
    const g = await p.evaluate(() => { const r = document.querySelector('.tp-lupa-a').getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height, vw: innerWidth, vh: innerHeight, txt: document.querySelector('.tp-lupa-a').textContent }; });
    let s = await S();
    T(s.lupa && Math.abs(g.cx - g.vw / 2) < 2 && Math.abs(g.cy - g.vh / 2) < 2 && g.w === g.h && g.w >= Math.min(200, g.vw * .6) && g.txt === 'FM', `${nazwa}: kółko na środku ekranu, duże (${Math.round(g.w)} px)`);
    await punkt(g.cx, g.cy); await p.waitForTimeout(100); s = await S();
    T(s.lupa, `${nazwa}: dotknięcie środka kółka NIE zamyka`);
    const rog = g.w / 2 * 0.85; await punkt(g.cx + rog, g.cy - rog); await p.waitForTimeout(100); s = await S();   // róg kwadratu, poza okręgiem
    T(!s.lupa && s.okno && s.widok === 'profil', `${nazwa}: dotknięcie w rogu (poza okręgiem) zamyka, profil zostaje`);
    await klik('.tp-okno-awatar-p'); await p.waitForTimeout(100); await punkt(8, 8); await p.waitForTimeout(100); s = await S();
    T(!s.lupa && s.okno, `${nazwa}: dotknięcie daleko w tło zamyka samo powiększenie`);
    if (!cfg.hasTouch) { await klik('.tp-okno-awatar-p'); await p.keyboard.press('Escape'); await p.waitForTimeout(100); s = await S();
      T(!s.lupa && s.okno, `${nazwa}: Esc zamyka samo powiększenie`); }
    // ze zdjęciem
    await klik('.tp-edytuj'); await klik('.tp-zdj-kredka'); await p.setInputFiles('.tp-zdj-plik', 'dane/t-portret.jpg'); await p.waitForTimeout(400);
    await klik('[type=submit]'); await p.waitForTimeout(150);
    await klik('.tp-okno-awatar-p'); await p.waitForTimeout(150);
    const z = await p.evaluate(() => { const e = document.querySelector('.tp-lupa-a'); return { tlo: e.style.backgroundImage.slice(0, 26), kl: e.classList.contains('ma-zdjecie') }; });
    T(z.kl && z.tlo.startsWith('url("data:image/jpeg'), `${nazwa}: powiększenie pokazuje zapisane zdjęcie`);
    const bok = await p.evaluate(async () => { const s = JSON.parse(localStorage.getItem('k2.profil')).zdjecie; const i = new Image(); i.src = s; await i.decode(); return i.width; });
    T(bok === 800, `${nazwa}: zdjęcie 800×1200 → kwadrat ${bok} (krótszy bok, bez powiększania)`);
    await punkt(8, 8); await p.waitForTimeout(100);

    // ── data urodzenia ──
    await klik('.tp-edytuj'); await p.waitForTimeout(100); s = await S();
    T(s.zapiszOff && s.wiek === '' && s.blad === '', `${nazwa}: start — data pusta, bez wieku i błędu`);
    await p.focus('#tp-ur-d'); await p.keyboard.type('2a2'); s = await S();
    T((await p.inputValue('#tp-ur-d')) === '22' && !s.zapiszOff, `${nazwa}: w dniu same cyfry („2a2” → „${await p.inputValue('#tp-ur-d')}”), „Zapisz” aktywne`);
    await klik('#tp-nazwisko'); await p.waitForTimeout(80); s = await S();
    T(s.blad === 'Niepełna data' && s.zle === 3, `${nazwa}: wyjście z niepełnej daty → „${s.blad}”`);
    await klik('[type=submit]'); await p.waitForTimeout(80); s = await S();
    T(s.widok === 'edycja' && (!s.ls || s.ls.urodziny == null), `${nazwa}: niepełnej daty nie da się zapisać`);
    await p.selectOption('#tp-ur-m', '2'); await p.fill('#tp-ur-r', '2011'); s = await S();
    T(s.blad === '' && s.zle === 0 && s.wiek !== '', `${nazwa}: 22.02.2011 poprawny — błąd „Uzupełnij” znika na żywo, wiek „${s.wiek}”`);
    await p.fill('#tp-ur-d', '29'); s = await S();
    T(s.blad === '', `${nazwa}: w trakcie pisania (bez wyjścia z pól) błąd się nie pojawia`);
    await klik('#tp-nazwisko'); s = await S();
    T(s.blad === 'Nieprawidłowa data', `${nazwa}: 29 lutego 2011 po wyjściu z pól → „${s.blad}”`);
    await klik('[type=submit]'); await p.waitForTimeout(80); s = await S();
    T(s.widok === 'edycja' && (!s.ls || s.ls.urodziny == null) && await p.evaluate(() => document.activeElement.id) === 'tp-ur-r', `${nazwa}: „Zapisz” z błędną datą nic nie zapisuje, fokus na roku`);
    await p.fill('#tp-ur-r', '2012'); s = await S();
    T(s.blad === '' && s.zle === 0 && s.wiek === '14 lat', `${nazwa}: 29.02.2012 poprawny, błąd znika na żywo, wiek „${s.wiek}”`);
    await p.fill('#tp-ur-d', '1'); await p.fill('#tp-ur-r', '2030'); await klik('#tp-nazwisko'); s = await S();
    T(s.blad === 'Data nie może być z przyszłości', `${nazwa}: data z przyszłości → „${s.blad}”`);
    await p.fill('#tp-ur-d', '22'); await p.selectOption('#tp-ur-m', '8'); await p.fill('#tp-ur-r', '2010'); s = await S();
    T(s.blad === '' && /^1[6-9] lat$/.test(s.wiek), `${nazwa}: 22.08.2010 → wiek „${s.wiek}”`);
    // anuluj
    await klik('[data-akcja="anuluj"]'); s = await S();
    T(!s.ls || s.ls.urodziny == null, `${nazwa}: Anuluj — data nie zapisana`);
    await klik('.tp-edytuj'); s = await S();
    T((await p.inputValue('#tp-ur-d')) === '' && (await p.inputValue('#tp-ur-r')) === '' && s.wiek === '', `${nazwa}: po Anuluj pola znów puste`);
    // zapisz
    await p.fill('#tp-ur-d', '22'); await p.selectOption('#tp-ur-m', '8'); await p.fill('#tp-ur-r', '2010');
    await klik('[type=submit]'); await p.waitForTimeout(120); s = await S();
    T(s.widok === 'profil' && s.ls.urodziny === '2010-08-22' && s.ls.imie === 'Fryderyk' && s.ls.zdjecie, `${nazwa}: zapis „${s.ls && s.ls.urodziny}” razem z resztą profilu`);
    await p.reload(); await p.waitForTimeout(250); await klik('.tp-bok-ja'); await klik('.tp-edytuj'); s = await S();
    T((await p.inputValue('#tp-ur-d')) === '22' && (await p.inputValue('#tp-ur-m')) === '8' && (await p.inputValue('#tp-ur-r')) === '2010' && s.zapiszOff, `${nazwa}: po przeładowaniu pola wypełnione, „Zapisz” wyłączone`);
    // wyczyszczenie wszystkich trzech = brak daty (wolno)
    await p.fill('#tp-ur-d', ''); await p.selectOption('#tp-ur-m', ''); await p.fill('#tp-ur-r', ''); await klik('#tp-nazwisko'); s = await S();
    T(s.blad === '' && !s.zapiszOff, `${nazwa}: trzy puste pola to nie błąd`);
    await klik('[type=submit]'); await p.waitForTimeout(100); s = await S();
    T(s.ls.urodziny === null, `${nazwa}: wyczyszczona data zapisana jako brak`);
    // układ: trzy pola w jednym rzędzie, w granicach okna
    await klik('.tp-edytuj'); await p.locator('.tp-okno-tresc').evaluate((e) => e.scrollTop = 9999);
    const u = await p.evaluate(() => { const o = document.querySelector('.tp-panel-edycja').getBoundingClientRect(); const r = ['#tp-ur-d', '#tp-ur-m', '#tp-ur-r'].map((x) => document.querySelector(x).getBoundingClientRect());
      const m = document.querySelector('#tp-ur-m'); const zm = m.scrollWidth <= m.clientWidth + 1;
      return { rzad: r.every((x) => Math.abs(x.top - r[0].top) < 1), wOknie: r[0].left >= o.left - 1 && r[2].right <= o.right + 1, kol: r[0].right < r[1].left && r[1].right < r[2].left, w: r.map((x) => Math.round(x.width)), zm }; });
    T(u.rzad && u.wOknie && u.kol, `${nazwa}: dzień · miesiąc · rok w jednym rzędzie, w oknie (${u.w})`);
    const dlugi = await p.evaluate(() => { const m = document.querySelector('#tp-ur-m'); m.value = '10'; const c = document.createElement('canvas').getContext('2d'); const cs = getComputedStyle(m); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const d = document.querySelector('#tp-ur-d'), ds = getComputedStyle(d);
      return { tekst: c.measureText('Październik').width, miejsce: m.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
        dz: c.measureText('Dzień').width,
        // szerokość z pudełka, nie z clientWidth: Chromium podaje clientWidth pola <input> już BEZ paddingu,
        // więc odejmowanie go drugi raz zaniżało miejsce o 12 px (6.12.2026: 32 px zamiast prawdziwych 44)
        dzM: d.getBoundingClientRect().width - parseFloat(ds.borderLeftWidth) - parseFloat(ds.borderRightWidth) - parseFloat(ds.paddingLeft) - parseFloat(ds.paddingRight) }; });
    T(dlugi.dz <= dlugi.dzM, `${nazwa}: podpowiedź „Dzień” mieści się w polu (${Math.round(dlugi.dz)} ≤ ${Math.round(dlugi.dzM)} px)`);
    T(dlugi.tekst <= dlugi.miejsce, `${nazwa}: „Październik” mieści się w polu (${Math.round(dlugi.tekst)} ≤ ${Math.round(dlugi.miejsce)} px)`);
    T(bl.length === 0, `${nazwa}: błędy JS ${bl.join(' ')}`);
    console.log((zle === przed ? '✓ ' : '✗ ') + nazwa);
    await c.close();
  }
  await b.close(); console.log(`\n${ok} OK, ${zle} źle`);
})();
