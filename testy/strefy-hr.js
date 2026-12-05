// Sonda zakładki Strefy → Tętno: node strefy-hr.js   (U=adres, JEDNO=1 → jedno urządzenie)
// Oczekiwane granice liczone TU, arytmetyką całkowitą (setne części procentów), niezależnie od wspolne/strefy-tetna.js.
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
// ceil(p% × x) bez liczb zmiennoprzecinkowych: p w procentach całkowitych
const sufit = (licznik, mianownik) => Math.floor((licznik + mianownik - 1) / mianownik);
const OCZ = {
  hrmax: (d) => [60, 70, 80, 90].map((p) => sufit(p * d.hrmax, 100)),
  hrr: (d) => [60, 70, 80, 90].map((p) => d.hrspocz + sufit(p * (d.hrmax - d.hrspocz), 100)),
  friel: (d) => [81, 90, 94, 100, 103, 107].map((p) => sufit(p * d.lthr, 100)),
  coggan: (d) => [69, 84, 95, 106].map((p) => sufit(p * d.lthr, 100)),
};
// wiersze oczekiwane z początków: [od, do] jako teksty ('' = brak granicy)
const wierszeOcz = (pp) => [...pp, null].map((p, i) => [i ? String(pp[i - 1]) : '0', p == null ? '∞' : String(p - 1)]);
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
      const pan = document.getElementById('tp-strefy-tetno'), lista = pan.querySelector('#tp-hr-lista'), vis = (e) => !!e && e.offsetParent !== null;
      const kom = (k) => { const x = k.querySelector('input'); return x ? { pole: true, t: x.value, zly: x.classList.contains('zly') } : { pole: false, t: k.textContent.trim() }; };
      return {
        tryb: pan.dataset.tryb, auto: pan.querySelector('#tp-hr-auto').getAttribute('aria-checked'),
        metoda: [...pan.querySelectorAll('.tp-sk-metoda')].filter((x) => x.getAttribute('aria-checked') === 'true').map((x) => x.dataset.metoda).join(),
        kalk: vis(pan.querySelector('.tp-sk-kalk')), recznie: vis(pan.querySelector('.tp-sk-recznie')),
        pola: ['hrmax', 'hrspocz', 'lthr'].filter((k) => vis(pan.querySelector('#tp-hr-' + k))),
        brak: (lista.querySelector('.tp-sk-brak') || { textContent: '' }).textContent.trim(),
        wiersze: [...lista.querySelectorAll('.tp-sk-w:not(.tp-sk-nagl)')].map((r) => ({ z: r.querySelector('.tp-sk-z').textContent, n: r.querySelector('.tp-sk-nazwa').textContent,
          pr: (r.querySelector('small') || { textContent: '' }).textContent, od: kom(r.querySelector('.tp-sk-od')), do: kom(r.querySelector('.tp-sk-do')) })),
        blad: pan.querySelector('#tp-hr-wl-b').textContent, bladLthr: pan.querySelector('#tp-hr-lthr-b').textContent,
        zapiszOff: document.querySelector('#tp-profil [type=submit]').disabled, widok: document.getElementById('tp-profil').dataset.widokOkna, open: document.getElementById('tp-profil').open,
        ls: localStorage.getItem('k2.profil'), fokus: document.activeElement && (document.activeElement.id || document.activeElement.className),
        przewijanie: document.querySelector('.tp-okno-tresc').scrollWidth - document.querySelector('.tp-okno-tresc').clientWidth,
      };
    });
    const pary = (s) => s.wiersze.map((w) => [w.od.t, w.do.t]);
    const wpisz = async (sel, v) => { await p.fill(sel, v); await p.waitForTimeout(30); };
    const zostaw = async () => { await klik('#tp-hr-strefy-t'); await p.waitForTimeout(40); };   // wyjście z pola na neutralne miejsce

    await klik('.tp-bok-ja'); await klik('[data-sekcja="strefy"]'); await p.waitForTimeout(120);
    let s = await S();
    T(s.tryb === 'auto' && s.auto === 'true' && s.metoda === 'hrmax' && s.kalk && s.recznie, `${nazwa}: start — kalkulator włączony, metoda % tętna maks.`);
    T(JSON.stringify(s.pola) === '["hrmax","hrspocz"]', `${nazwa}: tętno maks. i spocz. w parametrach, metoda bez własnych pól (${s.pola})`);
    T(s.brak === 'Wymaga tętna maks.' && s.wiersze.length === 5 && s.wiersze.every((w, i) => w.od.t === (i ? '—' : '0') && w.do.t === (i === 4 ? '∞' : '—')), `${nazwa}: bez danych — „${s.brak}”, 5 stref z kreskami`);
    T(s.zapiszOff && s.przewijanie <= 0, `${nazwa}: „Zapisz” wyłączone, bez przewijania w bok`);
    T(s.wiersze[0].od.t === '0' && s.wiersze[4].do.t === '∞' && !s.wiersze[0].od.pole && !s.wiersze[4].do.pole, `${nazwa}: Z1 od 0, Z5 do ∞ — stałe, bez pola`);

    // A: % tętna maks.
    await wpisz('#tp-hr-hrmax', '207'); s = await S();
    T(JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(OCZ.hrmax({ hrmax: 207 }))) && !s.brak && !s.zapiszOff, `${nazwa}: HRmax 207 → ${pary(s).map((x) => x.join('–')).join(' | ')}`);
    T(s.wiersze.map((w) => w.pr).join() === '< 60%,60–70%,70–80%,80–90%,≥ 90%', `${nazwa}: podpisy procentowe % maks. (${s.wiersze.map((w) => w.pr)})`);
    // B: rezerwa tętna — dwa pola, HRmax przechodzi z metody A
    await klik('[data-metoda="hrr"]'); s = await S();
    T(s.metoda === 'hrr' && JSON.stringify(s.pola) === '["hrmax","hrspocz"]' && s.brak === 'Wymaga tętna spoczynkowego', `${nazwa}: rezerwa — pola maks. i spocz., „${s.brak}”`);
    await wpisz('#tp-hr-hrspocz', '55'); s = await S();
    T(JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(OCZ.hrr({ hrmax: 207, hrspocz: 55 }))), `${nazwa}: rezerwa 207/55 → ${pary(s).map((x) => x.join('–')).join(' | ')}`);
    // C: Friel — 7 stref
    await klik('[data-metoda="friel"]'); s = await S();
    T(JSON.stringify(s.pola) === '["hrmax","hrspocz","lthr"]' && s.brak === 'Wymaga tętna progowego', `${nazwa}: Friel — parametry zostają, dochodzi tętno progowe`);
    await wpisz('#tp-hr-lthr', '182'); s = await S();
    T(s.wiersze.map((w) => w.z).join() === 'Z1,Z2,Z3,Z4,Z5a,Z5b,Z5c' && JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(OCZ.friel({ lthr: 182 }))), `${nazwa}: Friel 182 → ${pary(s).map((x) => x.join('–')).join(' | ')}`);
    T(s.wiersze.map((w) => w.pr).join() === '< 81%,81–90%,90–94%,94–100%,100–103%,103–107%,≥ 107%', `${nazwa}: podpisy procentowe Friela`);
    // D: Coggan
    await klik('[data-metoda="coggan"]'); s = await S();
    T(s.wiersze.length === 5 && JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(OCZ.coggan({ lthr: 182 }))), `${nazwa}: Coggan 182 → ${pary(s).map((x) => x.join('–')).join(' | ')}`);
    // każda liczba: „do” strefy + 1 = „od” następnej (bez dziur i nakładania)
    T(s.wiersze.every((w, i) => !i || +w.od.t === +s.wiersze[i - 1].do.t + 1), `${nazwa}: strefy stykają się bez dziur`);

    // błędne pole: komunikat po wyjściu, strefy jak bez danych, „Zapisz” nie zapisuje
    await wpisz('#tp-hr-lthr', '300'); await zostaw(); s = await S();
    T(s.bladLthr === 'Zakres 100–230 ud./min' && s.brak === 'Wymaga tętna progowego', `${nazwa}: LTHR 300 → „${s.bladLthr}”, strefy bez liczb`);
    await klik('[type=submit]'); await p.waitForTimeout(60); s = await S();
    T(s.widok === 'strefy' && !s.ls && s.fokus === 'tp-hr-lthr', `${nazwa}: „Zapisz” z błędem nic nie zapisuje, fokus na polu`);
    await wpisz('#tp-hr-lthr', '182'); s = await S();
    T(s.bladLthr === '' && !s.brak, `${nazwa}: poprawka gasi błąd na żywo`);

    // „Dostosuj ręcznie” → strefy własne z wyliczonych, kalkulator wyłączony
    await klik('.tp-sk-recznie'); await p.waitForTimeout(60); s = await S();
    const cog = OCZ.coggan({ lthr: 182 });
    T(s.tryb === 'wlasne' && s.auto === 'false' && !s.kalk && !s.recznie && s.fokus === 'tp-hr-auto', `${nazwa}: „Dostosuj ręcznie” wyłącza kalkulator, fokus na przełączniku`);
    T(JSON.stringify(s.pola) === '["hrmax","hrspocz"]', `${nazwa}: przy strefach własnych tętno maks. i spocz. zostają (${s.pola})`);
    T(JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(cog)) && s.wiersze.every((w, i) => w.od.pole === (i > 0) && w.do.pole === (i < 4)), `${nazwa}: pola stref własnych wypełnione wyliczonymi; Z1 bez „od”, Z5 bez „do”`);
    T(s.wiersze.every((w) => !w.pr), `${nazwa}: strefy własne bez podpisów procentowych`);
    // pola połączone: „do” Z2 ↔ „od” Z3, „od” Z4 ↔ „do” Z3
    await wpisz('.tp-sk-wart[data-i="1"][data-gdzie="do"]', '150'); s = await S();
    T(s.wiersze[2].od.t === '151', `${nazwa}: Z2 do 150 → Z3 od ${s.wiersze[2].od.t}`);
    await wpisz('.tp-sk-wart[data-i="2"][data-gdzie="od"]', '180'); s = await S();
    T(s.wiersze[2].do.t === '179', `${nazwa}: Z4 od 180 → Z3 do ${s.wiersze[2].do.t}`);
    // błędy stref własnych: dopiero po wyjściu z listy
    await wpisz('.tp-sk-wart[data-i="2"][data-gdzie="do"]', '140'); s = await S();
    T(s.blad === '', `${nazwa}: w trakcie pisania bez komunikatu`);
    await zostaw(); s = await S();
    T(s.blad === 'Granice muszą rosnąć' && s.wiersze[2].do.zly && s.wiersze[3].od.zly && s.wiersze[1].do.zly && !s.wiersze[0].do.zly, `${nazwa}: Z3 do 140 < Z2 do 150 → „${s.blad}”, czerwone właściwe pola`);
    await wpisz('.tp-sk-wart[data-i="2"][data-gdzie="do"]', ''); s = await S();
    T(s.blad === 'Uzupełnij wszystkie granice' && s.wiersze[3].od.t === '', `${nazwa}: puste pole → „${s.blad}”, para też pusta`);
    await klik('[type=submit]'); await p.waitForTimeout(60); s = await S();
    T(s.widok === 'strefy' && !s.ls, `${nazwa}: „Zapisz” przy błędnych strefach własnych nic nie zapisuje`);
    await wpisz('.tp-sk-wart[data-i="2"][data-gdzie="do"]', '172'); s = await S();
    T(s.blad === '' && s.wiersze[3].od.t === '173', `${nazwa}: poprawka gasi błąd`);
    const wl = [cog[0] - 1, 150, 172, 192];
    T(JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(wl.map((g) => g + 1))), `${nazwa}: strefy własne ${pary(s).map((x) => x.join('–')).join(' | ')}`);

    // zapis
    await klik('[type=submit]'); await p.waitForTimeout(120); s = await S();
    const z = JSON.parse(s.ls || '{}');
    T(s.widok === 'profil' && JSON.stringify(z.strefyTetna) === JSON.stringify({ auto: false, metoda: 'coggan', hrmax: 207, hrspocz: 55, lthr: 182, wlasne: wl }), `${nazwa}: zapisane ${JSON.stringify(z.strefyTetna)}`);
    T(z.imie === 'Fryderyk' && Array.isArray(z.masy), `${nazwa}: reszta profilu nietknięta`);
    // ponowne wejście: to samo, „Zapisz” wyłączone
    await klik('[data-sekcja="strefy"]'); await p.waitForTimeout(80); s = await S();
    T(s.tryb === 'wlasne' && JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(wl.map((g) => g + 1))) && s.zapiszOff, `${nazwa}: ponowne wejście — zapisane strefy własne, „Zapisz” wyłączone`);
    // zmiana jednej granicy włącza „Zapisz”, cofnięcie jej znów wyłącza
    await wpisz('.tp-sk-wart[data-i="3"][data-gdzie="do"]', '191'); s = await S();
    T(!s.zapiszOff && s.wiersze[4].od.t === '192', `${nazwa}: zmiana granicy Z4 → „Zapisz” aktywne`);
    await wpisz('.tp-sk-wart[data-i="3"][data-gdzie="do"]', '192'); s = await S();
    T(s.zapiszOff, `${nazwa}: powrót do zapisanej wartości → „Zapisz” wyłączone`);
    // włączenie i wyłączenie kalkulatora nie kasuje stref własnych
    await klik('#tp-hr-auto'); s = await S();
    T(s.tryb === 'auto' && s.metoda === 'coggan' && JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(cog)) && !s.zapiszOff, `${nazwa}: włączenie → Coggan 182 z zapisu, „Zapisz” aktywne`);
    await klik('#tp-hr-auto'); s = await S();
    T(s.tryb === 'wlasne' && JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(wl.map((g) => g + 1))) && s.zapiszOff, `${nazwa}: wyłączenie → strefy własne bez zmian, „Zapisz” znów wyłączone`);
    // Friel → „Dostosuj ręcznie”: 7 stref scala się w 5 (Z5 = 5a + 5b + 5c)
    await klik('#tp-hr-auto'); await klik('[data-metoda="friel"]'); await klik('.tp-sk-recznie'); s = await S();
    const fr = OCZ.friel({ lthr: 182 });
    T(s.wiersze.length === 5 && JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(fr.slice(0, 4))), `${nazwa}: Friel → własne: ${pary(s).map((x) => x.join('–')).join(' | ')}`);
    // Anuluj porzuca
    await klik('[data-akcja="anuluj"]'); s = await S();
    T(s.widok === 'profil' && JSON.stringify(JSON.parse(s.ls).strefyTetna.wlasne) === JSON.stringify(wl), `${nazwa}: Anuluj — zapis bez zmian`);
    // tło nie zamyka przy zmianach
    await klik('[data-sekcja="strefy"]'); await klik('#tp-hr-auto'); await p.waitForTimeout(40);
    await p.mouse.click(4, 4); await p.waitForTimeout(80); s = await S();
    T(s.open && s.widok === 'strefy', `${nazwa}: przy niezapisanych zmianach tło nie zamyka okna`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(60); s = await S();
    T(s.open && s.widok === 'profil', `${nazwa}: Esc wraca do profilu bez zapisu`);
    // klawiatura na kafelkach (mysz)
    if (!cfg.hasTouch) {
      await klik('[data-sekcja="strefy"]'); await klik('#tp-hr-auto'); await p.focus('[data-metoda="coggan"]');
      await p.keyboard.press('ArrowLeft'); s = await S(); T(s.metoda === 'friel', `${nazwa}: ← na kafelkach wybiera poprzednią metodę`);
      await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); s = await S(); T(s.metoda === 'hrmax', `${nazwa}: → z ostatniej wraca na pierwszą`);
      await p.keyboard.press('Escape'); await p.waitForTimeout(40);
    }
    // przeładowanie
    await p.reload(); await p.waitForTimeout(250); await klik('.tp-bok-ja'); await klik('[data-sekcja="strefy"]'); s = await S();
    T(s.tryb === 'wlasne' && JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(wl.map((g) => g + 1))), `${nazwa}: po przeładowaniu strefy własne zostają`);
    // edycja imienia nie kasuje stref (zapis scala pola)
    await klik('.tp-okno-wstecz'); await klik('.tp-edytuj'); await p.fill('#tp-imie', 'Fryderykk'); await klik('[type=submit]'); await p.waitForTimeout(80);
    T(JSON.stringify(JSON.parse(await p.evaluate(() => localStorage.getItem('k2.profil'))).strefyTetna.wlasne) === JSON.stringify(wl), `${nazwa}: zapis imienia zostawia strefy`);
    // wyłączenie przy pustych własnych: start od wyliczonych; bez danych — puste pola, zapis dozwolony
    await p.evaluate(() => localStorage.removeItem('k2.profil')); await p.reload(); await p.waitForTimeout(250);
    await klik('.tp-bok-ja'); await klik('[data-sekcja="strefy"]'); await wpisz('#tp-hr-hrmax', '200'); await klik('#tp-hr-auto'); s = await S();
    T(JSON.stringify(pary(s)) === JSON.stringify(wierszeOcz(OCZ.hrmax({ hrmax: 200 }))), `${nazwa}: wyłączenie przy pustych własnych → start od wyliczonych (${pary(s).map((x) => x.join('–')).join(' | ')})`);
    await klik('[data-akcja="anuluj"]'); await klik('[data-sekcja="strefy"]'); await klik('#tp-hr-auto'); s = await S();
    T(s.wiersze.every((w, i) => w.od.t === (i ? '' : '0') && w.do.t === (i === 4 ? '∞' : '')), `${nazwa}: bez danych — puste pola stref własnych, 0 i ∞ stałe`);
    await klik('[type=submit]'); await p.waitForTimeout(80); s = await S();
    T(s.widok === 'profil' && JSON.stringify(JSON.parse(s.ls).strefyTetna) === JSON.stringify({ auto: false, metoda: 'hrmax', hrmax: null, hrspocz: null, lthr: null, wlasne: null }), `${nazwa}: zapis z pustymi strefami własnymi dozwolony`);
    // zepsute ustawienia stref nie kasują profilu
    await p.evaluate(() => { const z = JSON.parse(localStorage.getItem('k2.profil')); z.imie = 'Anna'; z.strefyTetna = { auto: 'tak', metoda: 'x' }; localStorage.setItem('k2.profil', JSON.stringify(z)); });
    await p.reload(); await p.waitForTimeout(250);
    const imie = await p.evaluate(() => document.querySelector('.tp-bok-ja [data-profil="pelne"]').textContent);
    await klik('.tp-bok-ja'); await klik('[data-sekcja="strefy"]'); s = await S();
    T(imie.startsWith('Anna') && s.tryb === 'auto' && s.metoda === 'hrmax', `${nazwa}: zepsute strefy w zapisie → domyślne strefy, imię „${imie}” zostaje`);
    T(bl.length === 0, `${nazwa}: błędy JS ${bl.join(' ')}`);
    console.log((zle === przed ? '✓ ' : '✗ ') + nazwa);
    await c.close();
  }
  await b.close(); console.log(`\n${ok} OK, ${zle} źle`);
})();
