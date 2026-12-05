// Sonda zakładki Strefy → Moc: node strefy-moc.js   (U=adres, JEDNO=1 → jedno urządzenie)
// Oczekiwane granice liczone TU wprost z definicji (najmniejsza moc w, dla której 100·w > p·próg), bez modułu strony.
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
const PR = [55, 75, 90, 105, 120, 150];
const poczatki = (f) => PR.map((p) => { let w = 0; while (!(100 * w > p * f)) w++; return w; });
const wierszeOcz = (pp) => [...pp, null].map((p, i) => [i ? String(pp[i - 1]) : '0', p == null ? '∞' : String(p - 1)]);
const pol = (x) => (Math.round(x * 100) / 100).toFixed(2).replace('.', ',');
(async () => {
  const b = await chromium.launch();
  for (const [nazwa, cfg] of URZ) {
    const przed = zle;
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce' });
    await c.route('**/*', (r) => new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort());
    const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    const klik = (s) => cfg.hasTouch ? p.tap(s) : p.click(s);
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
    const S = () => p.evaluate(() => {
      const pan = document.getElementById('tp-strefy-moc'), lista = pan.querySelector('#tp-pw-lista'), vis = (e) => !!e && e.offsetParent !== null;
      const kom = (k) => { const x = k.querySelector('input'); return x ? { pole: true, t: x.value, zly: x.classList.contains('zly') } : { pole: false, t: k.textContent.trim() }; };
      return {
        widac: !pan.hidden, tryb: pan.dataset.tryb, auto: pan.querySelector('#tp-pw-auto').getAttribute('aria-checked'),
        metoda: [...pan.querySelectorAll('.tp-sk-metoda')].filter((x) => x.getAttribute('aria-checked') === 'true').map((x) => x.dataset.metoda).join(),
        kalk: vis(pan.querySelector('.tp-sk-kalk')), recznie: vis(pan.querySelector('.tp-sk-recznie')),
        pola: ['ftp', 'p20', 'pmin', 't1', 'w1', 't2', 'w2'].filter((k) => vis(pan.querySelector('#tp-pw-' + k))),
        brak: (lista.querySelector('.tp-sk-brak') || { textContent: '' }).textContent.trim(),
        sekcje: [...pan.querySelectorAll('.tp-sk-sekcja')].map((x) => x.textContent), paramWidac: vis(pan.querySelector('#tp-pw-ftp')) && vis(pan.querySelector('.tp-sk-prog-okno')),
        prog: { w: pan.querySelector('.tp-sk-prog-w').textContent + (vis(pan.querySelector('.tp-sk-prog-j')) ? 'W' : ''), z: pan.querySelector('.tp-sk-prog-z').textContent, ustaw: getComputedStyle(pan.querySelector('.tp-sk-ustaw')).visibility === 'visible', ustawT: pan.querySelector('.tp-sk-ustaw').textContent, podH: Math.round(pan.querySelector('.tp-sk-prog-pod').getBoundingClientRect().height), listaY: Math.round(pan.querySelector('#tp-pw-auto').getBoundingClientRect().top) },
        kg: pan.querySelector('#tp-pw-ftp-kg').textContent,
        wynik: vis(pan.querySelector('.tp-sk-wynik')) ? [...pan.querySelectorAll('.tp-sk-wynik > div')].map((d) => d.querySelector('dt').textContent + ' ' + d.querySelector('dd').textContent) : [],
        wiersze: [...lista.querySelectorAll('.tp-sk-w:not(.tp-sk-nagl)')].map((r) => ({ z: r.querySelector('.tp-sk-z').textContent, n: r.querySelector('.tp-sk-nazwa').textContent,
          pr: (r.querySelector('small') || { textContent: '' }).textContent, od: kom(r.querySelector('.tp-sk-od')), do: kom(r.querySelector('.tp-sk-do')) })),
        blad: pan.querySelector('#tp-pw-wl-b').textContent, rel: pan.querySelector('#tp-pw-rel-b').textContent,
        bledy: Object.fromEntries(['ftp', 't1'].map((k) => [k, pan.querySelector(`#tp-pw-${k}-b`).textContent])),
        tetnoWidac: !document.getElementById('tp-strefy-tetno').hidden,
        zapiszOff: document.querySelector('#tp-profil [type=submit]').disabled, widok: document.getElementById('tp-profil').dataset.widokOkna, open: document.getElementById('tp-profil').open,
        ls: localStorage.getItem('k2.profil'), fokus: document.activeElement && (document.activeElement.id || document.activeElement.className),
        przewijanie: document.querySelector('.tp-okno-tresc').scrollWidth - document.querySelector('.tp-okno-tresc').clientWidth,
      };
    });
    const pary = (s) => s.wiersze.map((w) => [w.od.t, w.do.t]);
    const opisz = (s) => pary(s).map((x) => x.join('–')).join(' | ');
    const wpisz = async (sel, v) => { await p.fill(sel, v); await p.waitForTimeout(30); };
    const zostaw = async () => { await klik('#tp-pw-strefy-t'); await p.waitForTimeout(40); };
    const metoda = (m) => klik(`#tp-strefy-moc [data-metoda="${m}"]`);

    await klik('.tp-bok-ja'); await klik('[data-sekcja="strefy"]'); await klik('[data-strefy="moc"]'); await p.waitForTimeout(120);
    let s = await S();
    T(s.widac && !s.tetnoWidac && s.tryb === 'auto' && s.auto === 'true' && s.metoda === 'ftp' && s.kalk && s.recznie, `${nazwa}: Moc — kalkulator włączony, metoda FTP`);
    T(JSON.stringify(s.pola) === '["ftp"]' && s.brak === 'Wymaga FTP' && s.wiersze.length === 7 && s.wynik.length === 0, `${nazwa}: tylko pole FTP, „${s.brak}”, 7 stref, bez kafelków — ${JSON.stringify(s.wynik)}`);
    T(JSON.stringify(s.sekcje) === '["Parametry","Strefy"]' && s.paramWidac && s.prog.w === '—' && s.prog.z === 'FTP' && !s.prog.ustaw && s.kg === '', `${nazwa}: sekcje Parametry i Strefy; FTP i okienko „Moc progowa” (— · FTP) na górze`);
    const gora = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); return [r('#tp-pw-ftp').top < r('#tp-pw-auto').top, r('.tp-sk-prog-okno').top < r('#tp-pw-auto').top]; });
    T(gora.every(Boolean), `${nazwa}: FTP i moc progowa nad przełącznikiem kalkulatora`);
    T(s.wiersze.map((w) => w.z + ' ' + w.n).join() === 'Z1 Regeneracja,Z2 Wytrzymałość,Z3 Tempo,Z4 Próg,Z5 VO2max,Z6 Beztlenowa,Z7 Sprint' && s.wiersze[0].od.t === '0' && s.wiersze[6].do.t === '∞', `${nazwa}: nazwy stref, Z1 od 0, Z7 do ∞`);
    T(s.zapiszOff && s.przewijanie <= 0, `${nazwa}: „Zapisz” wyłączone, bez przewijania w bok`);
    // FTP
    await wpisz('#tp-pw-ftp', '210'); s = await S();
    T(JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(poczatki(210))) && !s.brak && !s.zapiszOff, `${nazwa}: FTP 210 → ${opisz(s)}`);
    T(s.wiersze.map((w) => w.pr).join() === '≤ 55%,55–75%,75–90%,90–105%,105–120%,120–150%,> 150%', `${nazwa}: podpisy procentowe`);
    T(s.wiersze.every((w, i) => !i || +w.od.t === +s.wiersze[i - 1].do.t + 1), `${nazwa}: strefy stykają się bez dziur`);
    await wpisz('#tp-pw-ftp', '200'); s = await S();
    T(s.wiersze[0].do.t === '110' && s.wiersze[3].do.t === '210' && s.wiersze[6].od.t === '301', `${nazwa}: FTP 200 — 110, 210 i 300 W zostają w niższej strefie (${opisz(s)})`);
    await wpisz('#tp-pw-ftp', '210');
    // test 20 min: 0,95 × 222 = 210,9 → 211
    await metoda('test20'); s = await S();
    T(JSON.stringify(s.pola) === '["ftp","p20"]' && s.brak === 'Wymaga średniej mocy 20 min' && s.prog.w === '—' && s.prog.z === 'Test 20 min' && !s.prog.ustaw, `${nazwa}: test 20 min — FTP zostaje, dochodzi pole testu; moc progowa — · Test 20 min`);
    await wpisz('#tp-pw-p20', '222'); s = await S();
    T(s.prog.w === '211W' && s.prog.ustaw && await p.inputValue('#tp-pw-ftp') === '210' && JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(poczatki(211))), `${nazwa}: 222 W → FTP 211 (210,9) i strefy od 211: ${opisz(s)}`);
    // rampa: 0,75 × 282 = 211,5 → 212
    await metoda('rampa'); await wpisz('#tp-pw-pmin', '282'); s = await S();
    T(JSON.stringify(s.pola) === '["ftp","pmin"]' && s.prog.w === '212W' && s.prog.z === 'Test rampowy' && JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(poczatki(212))), `${nazwa}: rampa 282 W → FTP 212 (211,5 w górę)`);
    // Critical Power: (222·20 − 258·5)/15 = 210; W′ = 36·5·20·60/15 J = 14,4 kJ
    await metoda('cp'); s = await S();
    T(JSON.stringify(s.pola) === '["ftp","t1","w1","t2","w2"]' && s.brak === 'Wymaga dwóch wysiłków', `${nazwa}: CP — cztery pola, „${s.brak}”`);
    await wpisz('#tp-pw-t1', '5'); await wpisz('#tp-pw-w1', '258'); await wpisz('#tp-pw-t2', '20'); await wpisz('#tp-pw-w2', '222'); s = await S();
    T(s.prog.w === '210W' && s.prog.z === 'Critical Power' && !s.prog.ustaw && JSON.stringify(s.wynik) === '["W′ 14,4kJ"]' && JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(poczatki(210))), `${nazwa}: CP z 5 min 258 W i 20 min 222 W → ${s.prog.w}, ${JSON.stringify(s.wynik)}; równe FTP, więc bez „Ustaw jako FTP”`);
    await wpisz('#tp-pw-t1', '3'); await wpisz('#tp-pw-w1', '400'); await wpisz('#tp-pw-t2', '12'); await wpisz('#tp-pw-w2', '300'); s = await S();
    T(s.prog.w === '267W' && JSON.stringify(s.wynik) === '["W′ 24,0kJ"]' && s.prog.ustaw, `${nazwa}: CP 3/12 min 400/300 W → 266,7 → 267, W′ 24 kJ (${s.prog.w}, ${JSON.stringify(s.wynik)})`);
    // sprzeczne wysiłki: informacja na liście od razu, komunikat pod polami po wyjściu z grupy, „Zapisz” blokuje
    await wpisz('#tp-pw-w1', '250'); s = await S();
    T(s.brak === 'Wymaga poprawnych wysiłków' && s.rel === '' && s.prog.w === '—' && JSON.stringify(s.wynik) === '["W′ —"]', `${nazwa}: krótszy słabszy — „${s.brak}”, kreski, bez krzyku w trakcie`);
    await zostaw(); s = await S();
    T(s.rel === 'Krótszy wysiłek musi mieć wyższą moc', `${nazwa}: po wyjściu z pól — „${s.rel}”`);
    await klik('[type=submit]'); await p.waitForTimeout(60); s = await S();
    T(s.widok === 'strefy' && !s.ls && s.fokus === 'tp-pw-t1', `${nazwa}: „Zapisz” przy sprzecznych wysiłkach nic nie zapisuje, fokus na pierwszym polu`);
    await wpisz('#tp-pw-w1', '400'); s = await S();
    T(s.rel === '' && !s.brak, `${nazwa}: poprawka gasi komunikat na żywo`);
    await wpisz('#tp-pw-t2', '7'); await zostaw(); s = await S();
    T(s.rel === 'Różnica czasów min. 5 min' || /Zakres 8–40 min/.test(await p.textContent('#tp-pw-t2-b')), `${nazwa}: 3 i 7 min → „${s.rel || await p.textContent('#tp-pw-t2-b')}”`);
    await wpisz('#tp-pw-t2', '8'); await zostaw(); s = await S();
    T(s.rel === '' && /^\d+W$/.test(s.prog.w), `${nazwa}: 3 i 8 min — różnica równo 5 min dozwolona (${s.prog.w})`);
    await wpisz('#tp-pw-t1', '4'); await zostaw(); s = await S();
    T(s.rel === 'Różnica czasów min. 5 min', `${nazwa}: 4 i 8 min → „${s.rel}”`);
    await wpisz('#tp-pw-t2', '20'); await wpisz('#tp-pw-w1', '258'); await wpisz('#tp-pw-t1', '5'); await wpisz('#tp-pw-w2', '222');
    await wpisz('#tp-pw-t1', '1'); await zostaw(); s = await S();
    T(s.bledy.t1 === 'Zakres 2–10 min', `${nazwa}: czas 1 min → „${s.bledy.t1}”`);
    await wpisz('#tp-pw-t1', '5'); s = await S();
    T(s.bledy.t1 === '' && s.prog.w === '210W' && JSON.stringify(s.wynik) === '["W′ 14,4kJ"]', `${nazwa}: poprawka gasi błąd pola`);

    // „Dostosuj ręcznie” z CP 210 → 7 stref własnych
    await klik('#tp-strefy-moc .tp-sk-recznie'); await p.waitForTimeout(60); s = await S();
    T(s.tryb === 'wlasne' && s.auto === 'false' && !s.kalk && !s.recznie && s.fokus === 'tp-pw-auto', `${nazwa}: „Dostosuj ręcznie” wyłącza kalkulator`);
    T(JSON.stringify(s.pola) === '["ftp"]' && await p.inputValue('#tp-pw-ftp') === '210' && s.prog.w === '—' && s.prog.z === 'Strefy własne' && s.paramWidac, `${nazwa}: przy strefach własnych FTP i okienko progu zostają na miejscu (${s.pola}, ${s.prog.w} · ${s.prog.z})`);
    T(s.wiersze[0].od.t === '0' && !s.wiersze[0].od.pole && s.wiersze[6].do.t === '∞' && !s.wiersze[6].do.pole, `${nazwa}: okienka 0 i ∞ są, ale bez edycji`);
    T(JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(poczatki(210))) && s.wiersze.every((w, i) => w.od.pole === (i > 0) && w.do.pole === (i < 6)) && s.wiersze.every((w) => !w.pr), `${nazwa}: pola własne z wyliczonych; Z1 bez „od”, Z7 bez „do”`);
    await wpisz('#tp-strefy-moc .tp-sk-wart[data-i="1"][data-gdzie="do"]', '160'); s = await S();
    T(s.wiersze[2].od.t === '161', `${nazwa}: Z2 do 160 → Z3 od ${s.wiersze[2].od.t}`);
    await wpisz('#tp-strefy-moc .tp-sk-wart[data-i="5"][data-gdzie="od"]', '330'); s = await S();
    T(s.wiersze[5].do.t === '329', `${nazwa}: Z7 od 330 → Z6 do ${s.wiersze[5].do.t}`);
    await wpisz('#tp-strefy-moc .tp-sk-wart[data-i="3"][data-gdzie="do"]', '150'); await zostaw(); s = await S();
    T(s.blad === 'Granice muszą rosnąć' && s.wiersze[3].do.zly && s.wiersze[2].do.zly && !s.wiersze[0].do.zly, `${nazwa}: Z4 do 150 < Z3 → „${s.blad}”`);
    await wpisz('#tp-strefy-moc .tp-sk-wart[data-i="3"][data-gdzie="do"]', '220'); s = await S();
    T(s.blad === '', `${nazwa}: poprawka gasi błąd stref własnych`);
    const wl = [115, 160, 189, 220, 252, 329];
    // FTP przy strefach własnych: walidacja i przełącznik aktualizacji z jazd
    await wpisz('#tp-pw-ftp', '20'); await zostaw(); s = await S();
    T(s.bledy.ftp === 'Zakres 50–700 W', `${nazwa}: FTP 20 przy strefach własnych → „${s.bledy.ftp}”`);
    await klik('[type=submit]'); await p.waitForTimeout(60); s = await S();
    T(s.widok === 'strefy' && !s.ls && s.fokus === 'tp-pw-ftp', `${nazwa}: „Zapisz” z błędnym FTP nic nie zapisuje`);
    await wpisz('#tp-pw-ftp', '214'); await klik('#tp-pw-ftpAuto'); s = await S();
    T((await p.getAttribute('#tp-pw-ftpAuto', 'aria-checked')) === 'true', `${nazwa}: przełącznik „Aktualizuj FTP z jazd” włączony`);
    // zapis — tylko moc (tętna nikt nie ruszał)
    await klik('[type=submit]'); await p.waitForTimeout(120); s = await S();
    const z = JSON.parse(s.ls || '{}');
    T(s.widok === 'profil' && JSON.stringify(z.strefyMocy) === JSON.stringify({ auto: false, metoda: 'cp', ftp: 214, p20: 222, pmin: 282, t1: 5, w1: 258, t2: 20, w2: 222, wlasne: wl, ftpAuto: true }), `${nazwa}: zapisane ${JSON.stringify(z.strefyMocy)}`);
    T(z.strefyTetna === null && z.imie === 'Fryderyk', `${nazwa}: strefy tętna i reszta profilu nietknięte (${JSON.stringify(z.strefyTetna)})`);
    await klik('[data-sekcja="strefy"]'); await p.waitForTimeout(80); s = await S();
    T(s.widac && s.tryb === 'wlasne' && JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(wl.map((g) => g + 1))) && s.zapiszOff, `${nazwa}: ponowne wejście — zakładka Moc, zapisane strefy, „Zapisz” wyłączone`);
    // masa w profilu → W/kg (210 / 68,5 = 3,066 → 3,07)
    await p.evaluate(() => P.zapisz({ masy: [{ d: '2026-11-10', kg: 68.5 }] }));
    await klik('.tp-okno-wstecz'); await klik('[data-sekcja="strefy"]'); await klik('#tp-pw-auto'); await metoda('ftp'); s = await S();
    T(s.kg === `${pol(214 / 68.5)} W/kg` && s.wynik.length === 0 && s.prog.w === '214W', `${nazwa}: FTP 214 przy masie 68,5 kg → ${s.kg}, moc progowa ${s.prog.w}`);
    await metoda('cp'); s = await S();
    T(s.prog.w === '210W' && JSON.stringify(s.wynik) === '["W′ 14,4kJ"]' && s.kg === `${pol(214 / 68.5)} W/kg` && s.prog.ustaw, `${nazwa}: CP 210 przy FTP 214 → „Ustaw jako FTP” widoczne`);
    // zapis obu zakładek naraz; błąd w zakładce Tętno przy otwartej Mocy przełącza na Tętno
    await klik('[data-strefy="tetno"]'); await wpisz('#tp-hr-hrmax', '300'); await klik('[data-strefy="moc"]');
    await klik('[type=submit]'); await p.waitForTimeout(60); s = await S();
    T(s.tetnoWidac && !s.widac && s.fokus === 'tp-hr-hrmax' && s.widok === 'strefy', `${nazwa}: błąd w Tętnie przy otwartej Mocy → przełącza na Tętno, fokus na polu`);
    await wpisz('#tp-hr-hrmax', '207'); await klik('[type=submit]'); await p.waitForTimeout(100); s = await S();
    const z2 = JSON.parse(s.ls);
    T(s.widok === 'profil' && z2.strefyTetna && z2.strefyTetna.hrmax === 207 && z2.strefyMocy.auto === true && z2.strefyMocy.metoda === 'cp', `${nazwa}: jeden „Zapisz” zapisuje obie zakładki`);
    // „Ustaw jako FTP”: wynik testu przechodzi do pola FTP
    await klik('[data-sekcja="strefy"]'); await klik('[data-strefy="moc"]'); await metoda('test20'); s = await S();
    T(s.prog.w === '211W' && s.prog.ustaw, `${nazwa}: test 20 min (222 W) → moc progowa 211, „Ustaw jako FTP” widoczne`);
    await klik('#tp-strefy-moc .tp-sk-ustaw'); await p.waitForTimeout(40); s = await S();
    const przedU = s.prog;
    T(await p.inputValue('#tp-pw-ftp') === '211' && s.prog.ustaw && s.prog.ustawT === 'Cofnij' && s.kg === `${pol(211 / 68.5)} W/kg` && !s.zapiszOff, `${nazwa}: po „Ustaw jako FTP” pole FTP = 211, przycisk zmienia się w „Cofnij”`);
    await klik('#tp-strefy-moc .tp-sk-ustaw'); await p.waitForTimeout(40); s = await S();
    T(await p.inputValue('#tp-pw-ftp') === '214' && s.prog.ustaw && s.prog.ustawT === 'Ustaw jako FTP', `${nazwa}: „Cofnij” przywraca FTP 214, wraca „Ustaw jako FTP” (${await p.inputValue('#tp-pw-ftp')}, ${s.prog.ustawT})`);
    await klik('#tp-strefy-moc .tp-sk-ustaw'); await wpisz('#tp-pw-ftp', '205'); s = await S();
    T(s.prog.ustawT === 'Ustaw jako FTP' && s.prog.ustaw, `${nazwa}: ręczna zmiana FTP po „Ustaw” kasuje „Cofnij”`);
    await wpisz('#tp-pw-ftp', '211'); s = await S();
    T(!s.prog.ustaw, `${nazwa}: FTP równe progowi — przycisk niewidoczny`);
    T(s.prog.podH === przedU.podH && s.prog.listaY === przedU.listaY, `${nazwa}: pojawianie się i znikanie przycisku nic nie przesuwa (${przedU.podH}→${s.prog.podH} px)`);
    await klik('[data-akcja="anuluj"]'); await p.waitForTimeout(40);
    // klawiatura (mysz)
    if (!cfg.hasTouch) {
      await klik('[data-sekcja="strefy"]'); await klik('[data-strefy="moc"]'); await p.focus('#tp-strefy-moc [data-metoda="cp"]');
      await p.keyboard.press('ArrowRight'); s = await S(); T(s.metoda === 'ftp', `${nazwa}: → z ostatniej metody na pierwszą`);
      await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); s = await S(); T(s.metoda === 'rampa', `${nazwa}: ← ← → test rampowy`);
      await p.keyboard.press('Escape'); await p.waitForTimeout(40);
    }
    // zepsute ustawienia mocy nie kasują profilu
    await p.evaluate(() => { const z = JSON.parse(localStorage.getItem('k2.profil')); z.strefyMocy = { auto: true, metoda: 'cp', ftp: 5 }; localStorage.setItem('k2.profil', JSON.stringify(z)); });
    await p.reload(); await p.waitForTimeout(250);
    await klik('.tp-bok-ja'); await klik('[data-sekcja="strefy"]'); await klik('[data-strefy="moc"]'); s = await S();
    const z3 = await p.evaluate(() => P.dane());
    T(s.metoda === 'ftp' && s.auto === 'true' && z3.strefyMocy === null && z3.strefyTetna && z3.strefyTetna.hrmax === 207 && z3.masa === 68.5, `${nazwa}: zepsute strefy mocy → domyślne, tętno i masa zostają`);
    T(bl.length === 0, `${nazwa}: błędy JS ${bl.join(' ')}`);
    console.log((zle === przed ? '✓ ' : '✗ ') + nazwa);
    await c.close();
  }
  await b.close(); console.log(`\n${ok} OK, ${zle} źle`);
})();
