// Sonda: obwód talii (opcjonalny) + drugi przelicznik WHtR (NICE). U=adres, JEDNO=1. Zegar 12.11.2026.
const { chromium, devices } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8702/';
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };
const URZ_ALL = [['iPad 1180 (dotyk)', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['Laptop 1440 (mysz)', { viewport: { width: 1440, height: 900 } }], ['iPhone SE 320 (dotyk)', devices['iPhone SE']]];
const URZ = process.env.JEDNO ? URZ_ALL.slice(0, 1) : URZ_ALL;
// oczekiwania liczone tu, niezależnie od strony: talia/wzrost zaokrąglone do 0,01, przedziały NICE NG246
const nice = (t, w) => { const r = Math.round((t / w) * 100) / 100; return { r: r.toFixed(2).replace('.', ','), k: r < 0.4 ? 'Poza klasyfikacją' : r < 0.5 ? 'W normie' : r < 0.6 ? 'Podwyższony' : 'Wysoki' }; };
(async () => { const b = await chromium.launch();
  for (const [nazwa, cfg] of URZ) { const przed = zle;
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    await p.clock.setFixedTime(new Date(2026, 10, 12, 12));
    const klik = (s) => cfg.hasTouch ? p.tap(s) : p.click(s);
    const ustaw = (o) => p.evaluate((o) => localStorage.setItem('k2.profil', JSON.stringify(Object.assign({ wersja: 1, imie: 'Fryderyk', nazwisko: 'Marszałek', plec: 'm', zdjecie: null, urodziny: '2010-08-22', wzrost: 178, masa: 68.5, talia: null, cialoData: '2026-11-12' }, o))), o);
    const otworz = async () => { await p.reload(); await p.evaluate(() => document.fonts.ready); await klik('.tp-bok-ja'); await klik('.tp-sekcja'); await p.waitForTimeout(60); };
    const S = () => p.evaluate(() => { const q = (s) => document.querySelector(s), k = q('#tp-whtr'), kb = q('#tp-bmi');
      return { stan: k.dataset.stan, liczba: (k.querySelector('.tp-bmi-l b') || {}).textContent, etyk: (k.querySelector('.tp-bmi-l small') || {}).textContent, werdykt: ((k.querySelector('.tp-bmi-werdykt') || {}).innerText || '').trim(),
        brak: (k.querySelector('.tp-bmi-brak') || {}).textContent, skala: !!k.querySelector('.tp-bmi-skala'), progi: [...k.querySelectorAll('.tp-bmi-progi span')].map((e) => e.textContent), wsk: k.querySelector('.tp-bmi-wsk') ? k.querySelector('.tp-bmi-wsk').innerText.replace(/\s+/g, ' ') : '',
        bmiStan: kb.dataset.stan, bmi: (kb.querySelector('.tp-bmi-l b') || {}).textContent, bt: q('#tp-talia-b').textContent, opcja: (q('.tp-pole-talia .tp-opcja') || {}).textContent,
        zapiszOff: q('[type=submit]').disabled, widok: q('#tp-profil').dataset.widokOkna, opis: (q('[data-sekcja-opis="cialo"]') || {}).textContent || '', ls: JSON.parse(localStorage.getItem('k2.profil') || 'null') }; });
    const wpisz = async (sel, t) => { await p.fill(sel, ''); await p.focus(sel); await p.keyboard.type(t); };
    await p.goto(U + '#pulpit'); await ustaw({}); await otworz(); let s = await S();
    // ── pole opcjonalne, bez talii BMI działa jak dotąd ──
    T(s.opcja === 'Opcjonalnie' && s.stan === 'brak-talii' && s.liczba === '—' && s.brak === 'Wymaga obwodu talii' && !s.skala, `${nazwa}: bez talii — druga karta „—” i „${s.brak}”`);
    T(s.bmiStan === 'ok' && s.bmi === '21,6' && s.zapiszOff, `${nazwa}: bez talii BMI ocenione jak dotąd (${s.bmi})`);
    // ── na żywo ──
    for (const t of ['76', '80,1', '88,9', '89', '95', '106,7', '107', '68']) { await wpisz('#tp-talia', t); s = await S(); const e = nice(+t.replace(',', '.'), 178);
      T(s.stan === 'ok' && s.liczba === e.r && s.werdykt === e.k && s.skala && s.progi.join('|') === '0,40|0,50|0,60' && /NORMA · NICE 0,40–0,49/.test(s.wsk) && /CEL · NICE < 89 cm/.test(s.wsk), `${nazwa}: talia ${t} → ${s.liczba} „${s.werdykt}” (oczekiwane ${e.r} „${e.k}”)`); }
    T(!s.zapiszOff && s.ls.talia === null, `${nazwa}: zmiana talii włącza „Zapisz”, w zapisie jeszcze brak`);
    // ── błędy pola ──
    for (const [t, bl_] of [['39', 'Zakres 40–200 cm'], ['201', 'Zakres 40–200 cm'], ['80,55', 'Nieprawidłowa wartość']]) { await wpisz('#tp-talia', t); await klik('#tp-wzrost'); s = await S();
      T(s.bt === bl_ && s.stan === 'brak-talii', `${nazwa}: talia „${t}” → „${s.bt}”, ocena wstrzymana`); }
    await klik('[type=submit]'); await p.waitForTimeout(60); s = await S(); T(s.widok === 'cialo' && s.ls.talia === null, `${nazwa}: z błędem talii nic się nie zapisuje`);
    // ── zapis i lista ──
    await wpisz('#tp-talia', '76'); await klik('[type=submit]'); await p.waitForTimeout(80); s = await S();
    T(s.widok === 'profil' && s.ls.talia === 76 && s.ls.wzrost === 178 && s.ls.masa === 68.5 && s.ls.whtr === undefined, `${nazwa}: zapis talii 76; WHtR nie zapisywany`);
    T(s.opis === '', `${nazwa}: opis „${s.opis}”`);
    await otworz(); s = await S(); T((await p.inputValue('#tp-talia')) === '76' && s.werdykt === 'W normie', `${nazwa}: po przeładowaniu talia wraca`);
    // ── wyczyszczenie talii: pole opcjonalne wraca do braku ──
    await p.fill('#tp-talia', ''); await p.dispatchEvent('#tp-talia', 'input'); await klik('[type=submit]'); await p.waitForTimeout(80); s = await S();
    T(s.ls.talia === null && s.ls.masa === 68.5 && s.opis === '', `${nazwa}: wyczyszczona talia → brak, reszta nietknięta`);
    // ── stany zakresu NICE ──
    await ustaw({ talia: 80, masa: null }); await otworz(); s = await S(); T(s.stan === 'ok' && s.liczba === '0,45', `${nazwa}: 16 lat bez masy — ocena bez warunku BMI`);
    await ustaw({ talia: 80, masa: 120 }); await otworz(); s = await S(); T(s.stan === 'ok', `${nazwa}: 16 lat, BMI 37,9 — ocena (warunek BMI < 35 tylko dla dorosłych)`);
    await ustaw({ urodziny: '1975-06-03', talia: 80, masa: null }); await otworz(); s = await S(); T(s.stan === 'brak-masy' && s.liczba === '0,45' && s.brak === 'Ocena wymaga masy ciała', `${nazwa}: dorosły bez masy → „${s.brak}”`);
    await ustaw({ urodziny: '1975-06-03', talia: 120, masa: 111 }); await otworz(); s = await S(); T(s.stan === 'bmi-35' && s.brak === 'Klasyfikacja dla BMI poniżej 35' && !s.werdykt, `${nazwa}: dorosły BMI 35,0 → „${s.brak}”`);
    await ustaw({ urodziny: '1975-06-03', talia: 120, masa: 110.8 }); await otworz(); s = await S(); T(s.stan === 'ok' && s.werdykt === 'Wysoki', `${nazwa}: dorosły BMI 34,97 → ocena „${s.werdykt}”`);
    await ustaw({ urodziny: null, talia: 80 }); await otworz(); s = await S(); T(s.stan === 'ok' && s.werdykt === 'W normie' && s.bmiStan === 'brak-wieku', `${nazwa}: bez daty urodzenia przy BMI < 35 WHtR oceniony, BMI nie`);
    await ustaw({ urodziny: null, talia: 120, masa: 120 }); await otworz(); s = await S(); T(s.stan === 'brak-wieku' && s.brak === 'Ocena wymaga daty urodzenia', `${nazwa}: bez daty przy BMI ≥ 35 → „${s.brak}”`);
    await ustaw({ urodziny: '2015-01-01', talia: 70 }); await otworz(); s = await S(); T(s.stan === 'poza-wiekiem' && s.brak === 'Ocena dla wieku 13–99 lat', `${nazwa}: 11 lat → poza zakresem`);
    await ustaw({ talia: 80, wzrost: null }); await otworz(); s = await S(); T(s.stan === 'brak-wzrostu' && s.brak === 'Wymaga wzrostu', `${nazwa}: talia bez wzrostu → „${s.brak}”`);
    await ustaw({ plec: 'n', talia: 80 }); await otworz(); s = await S(); T(s.stan === 'ok' && s.bmiStan === 'brak-plci', `${nazwa}: płeć niezdefiniowana — WHtR oceniony (ten sam dla obu płci), BMI nastolatka nie`);
    await ustaw({ talia: 69 }); await otworz(); s = await S(); T(s.werdykt === 'Poza klasyfikacją' && s.liczba === '0,39', `${nazwa}: 0,39 → „${s.werdykt}”`);
    // stary zapis bez pola talia
    await p.evaluate(() => localStorage.setItem('k2.profil', JSON.stringify({ wersja: 1, imie: 'Anna', nazwisko: 'Nowak', plec: 'k', zdjecie: null, urodziny: '2000-01-01', wzrost: 165, masa: 60, cialoData: null }))); await otworz(); s = await S();
    T(s.stan === 'brak-talii' && s.bmi === '22,0', `${nazwa}: zapis sprzed talii wczytuje się dalej`);
    T(bl.length === 0, `${nazwa}: błędy JS ${bl.join(' ')}`);
    console.log((zle === przed ? '✓ ' : '✗ ') + nazwa); await c.close(); }
  await b.close(); console.log(`\n${ok} OK, ${zle} źle`); })();
