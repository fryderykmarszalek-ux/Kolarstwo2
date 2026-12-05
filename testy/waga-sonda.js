// Sonda: dziennik masy ciała. U=adres, JEDNO=1. Zegar strony 12.11.2026, przykładowe dane z waga-dane.js.
const { chromium, devices } = require('playwright'); const MASY = require('./waga-dane.js');
const U = process.env.U || 'http://127.0.0.1:8702/';
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };
const URZ_ALL = [['iPad 1180 (dotyk)', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['Laptop 1440 (mysz)', { viewport: { width: 1440, height: 900 } }], ['iPhone 15 Pro (dotyk)', devices['iPhone 15 Pro']], ['iPhone SE 320 (dotyk)', devices['iPhone SE']]];
const URZ = process.env.JEDNO ? URZ_ALL.slice(0, 1) : URZ_ALL;
// ── oczekiwania liczone tutaj, niezależnie od strony ──
const DZ = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8)) / 864e5, DZIS = DZ('2026-11-12');
const pl = (n) => n.toFixed(1).replace('.', ','), zn = (n) => (n > 0.04 ? '+' : n < -0.04 ? '−' : '±') + pl(Math.abs(n));
const zakresOcz = (dni) => MASY.filter((x) => !dni || DZ(x.d) >= DZIS - dni);
const statOcz = (pts) => { const v = pts.map((x) => x.kg); return `ZMIANA ${zn(v[v.length - 1] - v[0])} kg MIN. ${pl(Math.min(...v))} kg MAKS. ${pl(Math.max(...v))} kg`; };
const LUKI = MASY.slice(1).filter((x, i) => DZ(x.d) - DZ(MASY[i].d) > 30).length;
(async () => { const b = await chromium.launch();
  for (const [nazwa, cfg] of URZ) { const przed = zle;
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce', locale: 'pl-PL' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    await p.clock.setFixedTime(new Date(2026, 10, 12, 12));
    const klik = (s) => cfg.hasTouch ? p.tap(s) : p.click(s); const punkt = (x, y) => cfg.hasTouch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
    const ustaw = (masy) => p.evaluate((masy) => localStorage.setItem('k2.profil', JSON.stringify({ wersja: 1, imie: 'Fryderyk', nazwisko: 'Marszałek', plec: 'm', zdjecie: null, urodziny: '2010-08-22', wzrost: 178, talia: 76, cialoData: '2026-11-07', masy })), masy);
    const wejdz = async () => { await p.reload(); await p.evaluate(() => document.fonts.ready); await klik('.tp-bok-ja'); await klik('.tp-sekcja'); await klik('#tp-masa-pole'); await p.waitForTimeout(150); };
    const S = () => p.evaluate(() => { const q = (s) => document.querySelector(s), wid = (s) => { const e = q(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; };
      const svg = q('.tp-waga-svg'), pkt = [...document.querySelectorAll('.tp-waga-pkt')].map((c) => [+c.getAttribute('cx'), +c.getAttribute('cy'), +c.getAttribute('r')]);
      return { widok: q('#tp-profil').dataset.widokOkna, tytul: q('#tp-tyt-widoku').textContent, wstecz: wid('.tp-okno-wstecz'), stopka: wid('.tp-okno-st'), zapiszOff: q('[type=submit]').disabled, zapiszForm: q('[type=submit]').getAttribute('form'),
        liczba: q('#tp-waga-liczba').textContent, data: q('#tp-waga-data').textContent, zm: q('#tp-waga-zm').hidden ? '' : q('#tp-waga-zm').textContent,
        pkt, linie: document.querySelectorAll('.tp-waga-linia:not(.luka)').length, luki: document.querySelectorAll('.tp-waga-linia.luka').length, pola: document.querySelectorAll('.tp-waga-pole').length,
        krzyz: !!svg && q('.tp-waga-krzyz').getAttribute('visibility') === 'visible', krzyzX: svg ? +q('.tp-waga-krzyz').getAttribute('x1') : null,
        pusto: (q('.tp-waga-pusto') || {}).textContent || '', stat: q('#tp-waga-stat').hidden ? '' : q('#tp-waga-stat').innerText.replace(/\s+/g, ' ').trim(),
        wiersze: [...document.querySelectorAll('.tp-waga-wiersz')].map((w) => w.dataset.d), rozn: [...document.querySelectorAll('.tp-waga-roz')].map((e) => e.textContent),
        miesiace: [...document.querySelectorAll('.tp-waga-mies h4')].map((e) => e.textContent), zakres: (q('[data-zakres][aria-checked="true"]') || {}).dataset?.zakres,
        ark: q('#tp-pomiar').open, arkTytul: q('#tp-pomiar-t').textContent, arkD: q('#tp-pomiar-d').value, arkMax: q('#tp-pomiar-d').max, arkKg: q('#tp-pomiar-kg').value, arkPh: q('#tp-pomiar-kg').placeholder,
        arkOk: q('#tp-pomiar-ok').textContent, arkJest: q('#tp-pomiar-jest').textContent, arkDb: q('#tp-pomiar-db').textContent, arkKgb: q('#tp-pomiar-kgb').textContent, usun: !q('.tp-pomiar-usun').hidden,
        toast: q('#tp-toast').hidden ? '' : q('#tp-toast-t').textContent, masaPole: q('#tp-masa-w').textContent, bmi: (q('#tp-bmi .tp-bmi-l b') || {}).textContent,
        ls: JSON.parse(localStorage.getItem('k2.profil') || 'null'), przewijanie: q('.tp-okno-tresc').scrollWidth - q('.tp-okno-tresc').clientWidth, open: q('#tp-profil').open }; });
    const pktXY = async (i) => { const r = await p.locator('.tp-waga-svg').boundingBox(); const s = await S(); return [r.x + s.pkt[i][0], r.y + s.pkt[i][1]]; };
    const arkusz = async (d, kgT) => { if (d != null) { await p.fill('#tp-pomiar-d', d); await p.dispatchEvent('#tp-pomiar-d', 'change'); } if (kgT != null) { await p.fill('#tp-pomiar-kg', ''); await p.focus('#tp-pomiar-kg'); await p.keyboard.type(kgT); } };

    // ── wejście z „Budowy ciała” ──
    await p.goto(U + '#pulpit'); await ustaw(MASY); await p.reload(); await klik('.tp-bok-ja'); await klik('.tp-sekcja'); let s = await S();
    T(s.masaPole === '68,5kg' && s.bmi === '21,6', `${nazwa}: pole masy w sekcji = ostatni pomiar (${s.masaPole}), BMI z niego (${s.bmi})`);
    await klik('#tp-masa-pole'); await p.waitForTimeout(150); s = await S();
    T(s.widok === 'waga' && s.tytul === 'Masa ciała' && s.wstecz && s.stopka && s.zapiszOff && s.zapiszForm === 'tp-waga-form', `${nazwa}: dziennik — tytuł, ‹, stopka, „Zapisz” wyłączone`);
    T(s.liczba === '68,5' && s.data === '7 lis 2026' && s.zm === '−0,3 kg od 24 paź', `${nazwa}: nagłówek „${s.liczba} · ${s.data} · ${s.zm}”`);
    // ── wykres: oś prawdziwego czasu ──
    T(s.zakres === 'all' && s.pkt.length === MASY.length, `${nazwa}: „Wszystko” — ${s.pkt.length} punktów z ${MASY.length}`);
    const dx = s.pkt.slice(1).map((q, i) => q[0] - s.pkt[i][0]), dd = MASY.slice(1).map((x, i) => DZ(x.d) - DZ(MASY[i].d)), skala = (s.pkt[s.pkt.length - 1][0] - s.pkt[0][0]) / (DZ(MASY[MASY.length - 1].d) - DZ(MASY[0].d));
    T(dx.every((v, i) => Math.abs(v - dd[i] * skala) < 0.6), `${nazwa}: odstępy w poziomie proporcjonalne do dni (${dx.map((v) => v.toFixed(0))})`);
    T(MASY.every((x, i) => MASY.every((y, j) => x.kg === y.kg ? Math.abs(s.pkt[i][1] - s.pkt[j][1]) < 0.01 : (x.kg > y.kg) === (s.pkt[i][1] < s.pkt[j][1]))), `${nazwa}: wyżej na wykresie = większa masa`);
    T(s.luki === LUKI && s.linie === MASY.length - 1 - LUKI && s.pola === LUKI + 1, `${nazwa}: ${s.linie} odcinków ciągłych, ${s.luki} przerywany (> 30 dni), ${s.pola} pola pod linią`);
    T(s.pkt[s.pkt.length - 1][2] > s.pkt[0][2], `${nazwa}: ostatni punkt wyróżniony`);
    const g = await p.evaluate(() => { const svg = document.querySelector('.tp-waga-svg').getBoundingClientRect(), k = document.querySelector('.tp-waga-karta').getBoundingClientRect();
      const rz = (s) => [...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect()), nak = (a) => a.some((x, i) => a.slice(i + 1).some((y) => x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1));
      const t = rz('.tp-waga-os, .tp-waga-osx text'); return { nak: nak(t), wKarcie: t.every((r) => r.left >= k.left - 0.5 && r.right <= k.right + 0.5) && svg.right <= k.right + 0.5 }; });
    T(!g.nak && g.wKarcie, `${nazwa}: podpisy osi bez nakładania i w karcie (${JSON.stringify(g)})`);
    T(s.stat === statOcz(MASY), `${nazwa}: wskaźniki „${s.stat}”`);
    // lista
    T(JSON.stringify(s.wiersze) === JSON.stringify(MASY.map((x) => x.d).reverse()) && s.miesiace[0] === 'Listopad 2026' && s.miesiace.length === new Set(MASY.map((x) => x.d.slice(0, 7))).size, `${nazwa}: lista od najnowszego, ${s.miesiace.length} miesięcy`);
    const rozOcz = MASY.map((x, i) => (i ? zn(x.kg - MASY[i - 1].kg) : '')).reverse();
    T(JSON.stringify(s.rozn) === JSON.stringify(rozOcz), `${nazwa}: różnice do poprzedniego pomiaru (${s.rozn.slice(0, 4)}…)`);
    // ── zakresy ──
    for (const [z, dni] of [['3m', 92], ['1r', 366], ['all', null]]) { await klik(`[data-zakres="${z}"]`); await p.waitForTimeout(60); s = await S(); const o = zakresOcz(dni);
      T(s.zakres === z && s.pkt.length === o.length && s.stat === statOcz(o) && s.wiersze.length === MASY.length, `${nazwa}: zakres ${z} — ${s.pkt.length} punktów (oczekiwane ${o.length}), „${s.stat}”, lista cała`); }
    // ── wskazywanie palcem / myszą / klawiaturą ──
    let [x, y] = await pktXY(7); await punkt(x, y); await p.waitForTimeout(60); s = await S();
    T(s.liczba === pl(MASY[7].kg) && s.data === '11 maj 2026' && s.zm === `${zn(MASY[7].kg - MASY[6].kg)} kg od 20 kwi` && s.krzyz && Math.abs(s.krzyzX - s.pkt[7][0]) < 0.5, `${nazwa}: wskazany punkt 8 → „${s.liczba} · ${s.data} · ${s.zm}”`);
    if (cfg.hasTouch) { await p.tap('.tp-waga-hero'); } else { await p.mouse.move(5, 5); }
    await p.waitForTimeout(60); s = await S(); T(s.liczba === '68,5' && !s.krzyz && s.open && s.widok === 'waga', `${nazwa}: poza wykresem nagłówek wraca do ostatniego pomiaru`);
    await p.focus('.tp-waga-svg'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); s = await S();
    T(s.liczba === pl(MASY[MASY.length - 2].kg) && s.krzyz, `${nazwa}: klawiatura ← ← → przedostatni pomiar (${s.liczba})`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(60); s = await S(); T(!s.krzyz && s.widok === 'waga' && s.open, `${nazwa}: Esc na wykresie zdejmuje wskazanie, dziennik zostaje`);
    // ── dodawanie ──
    await klik('.tp-waga-dodaj'); await p.waitForTimeout(80); s = await S();
    T(s.ark && s.arkTytul === 'Nowy pomiar' && s.arkD === '2026-11-12' && s.arkMax === '2026-11-12' && s.arkKg === '' && s.arkPh === '68,5' && s.arkOk === 'Dodaj' && !s.usun, `${nazwa}: arkusz — dziś, pusta masa z podpowiedzią ostatniej (${s.arkPh})`);
    await klik('#tp-pomiar-ok'); s = await S(); T(s.ark && s.arkKgb === 'Wpisz masę ciała', `${nazwa}: pusta masa → „${s.arkKgb}”`);
    await arkusz(null, '500'); await klik('#tp-pomiar-ok'); s = await S(); T(s.ark && s.arkKgb === 'Zakres 20–300 kg', `${nazwa}: 500 → „${s.arkKgb}”`);
    await arkusz(null, '68,25'); await klik('#tp-pomiar-ok'); s = await S(); T(s.ark && s.arkKgb === 'Nieprawidłowa wartość', `${nazwa}: 68,25 → „${s.arkKgb}”`);
    await arkusz('2026-11-13', '68,1'); await klik('#tp-pomiar-ok'); s = await S(); T(s.ark && s.arkDb === 'Data nie może być z przyszłości', `${nazwa}: jutro → „${s.arkDb}”`);
    await arkusz('2026-11-12', '68.1'); await klik('#tp-pomiar-ok'); await p.waitForTimeout(80); s = await S();
    T(!s.ark && s.wiersze.length === MASY.length + 1 && s.wiersze[0] === '2026-11-12' && s.liczba === '68,1' && s.zm === '−0,4 kg od 7 lis' && !s.zapiszOff && s.ls.masy.length === MASY.length, `${nazwa}: dodany pomiar z dziś (kropka jak przecinek), robocze do „Zapisz”`);
    // ten sam dzień = zastąpienie
    await klik('.tp-waga-dodaj'); await arkusz('2026-11-07', '68,2'); s = await S();
    T(s.arkJest === 'Ten dzień ma już pomiar 68,5 kg' && s.arkOk === 'Zastąp', `${nazwa}: data z pomiarem → „${s.arkJest}”, przycisk „${s.arkOk}”`);
    await klik('#tp-pomiar-ok'); await p.waitForTimeout(60); s = await S();
    T(s.wiersze.length === MASY.length + 1 && s.wiersze.filter((d) => d === '2026-11-07').length === 1, `${nazwa}: zastąpienie nie dubluje dnia`);
    // Esc w arkuszu zamyka tylko arkusz
    if (!cfg.hasTouch) { await klik('.tp-waga-dodaj'); await p.keyboard.press('Escape'); await p.waitForTimeout(60); s = await S(); T(!s.ark && s.widok === 'waga' && s.wiersze.length === MASY.length + 1, `${nazwa}: Esc zamyka sam arkusz`); }
    // ── edycja ──
    await klik('.tp-waga-wiersz >> nth=2'); await p.waitForTimeout(60); s = await S();   // 24 paź 68,8
    T(s.ark && s.arkTytul === 'Edytuj pomiar' && s.arkD === '2026-10-24' && s.arkKg === '68,8' && s.arkOk === 'Gotowe' && s.usun, `${nazwa}: edycja — ${s.arkD}, ${s.arkKg}, „${s.arkOk}”, „Usuń”`);
    await arkusz('2026-10-25', '68,7'); await klik('#tp-pomiar-ok'); await p.waitForTimeout(60); s = await S();
    T(s.wiersze.includes('2026-10-25') && !s.wiersze.includes('2026-10-24') && s.wiersze.length === MASY.length + 1, `${nazwa}: przeniesienie na inny dzień`);
    await klik('.tp-waga-wiersz >> nth=2'); await arkusz('2026-10-10', null); s = await S(); T(s.arkOk === 'Zastąp' && /68,3 kg/.test(s.arkJest), `${nazwa}: przeniesienie na zajęty dzień → „Zastąp”`);
    await klik('#tp-pomiar-ok'); await p.waitForTimeout(60); s = await S(); T(s.wiersze.length === MASY.length && s.wiersze.filter((d) => d === '2026-10-10').length === 1, `${nazwa}: scalenie dwóch dni w jeden`);
    // ── usuwanie i cofanie ──
    const ile = s.wiersze.length; await klik('.tp-waga-wiersz >> nth=1'); await klik('.tp-pomiar-usun'); await p.waitForTimeout(60); s = await S();
    T(!s.ark && s.wiersze.length === ile - 1 && s.toast === 'Usunięto pomiar z 7 lis', `${nazwa}: usunięcie → pasek „${s.toast}”`);
    await klik('#tp-toast-cofnij'); await p.waitForTimeout(60); s = await S(); T(s.wiersze.length === ile && s.wiersze.includes('2026-11-07') && s.toast === '', `${nazwa}: „Cofnij” przywraca pomiar`);
    // ── porzucenie: tło nie zamyka, Anuluj wraca do sekcji bez zapisu ──
    const r = await p.evaluate(() => { const r = document.getElementById('tp-profil').getBoundingClientRect(); return { x: Math.max(3, r.left - 30), y: Math.max(3, r.top - 20) }; });
    await punkt(r.x, r.y); await p.waitForTimeout(60); s = await S(); T(s.open && s.widok === 'waga', `${nazwa}: tło przy niezapisanych zmianach nie zamyka`);
    await klik('[data-akcja="anuluj"]'); await p.waitForTimeout(60); s = await S();
    T(s.widok === 'cialo' && s.ls.masy.length === MASY.length && s.ls.masy[s.ls.masy.length - 1].kg === 68.5 && s.masaPole === '68,5kg', `${nazwa}: Anuluj → „Budowa ciała”, nic nie zapisane (${s.widok}, ${s.ls.masy.length}, ${s.ls.masa}, ${s.masaPole})`);
    // ‹ z sekcji-dziecka wraca do rodzica; wpisany wzrost w rodzicu przeżywa wizytę w dzienniku
    await p.fill('#tp-wzrost', '180'); await p.dispatchEvent('#tp-wzrost', 'input'); await klik('#tp-masa-pole'); await klik('.tp-okno-wstecz'); await p.waitForTimeout(60); s = await S();
    T(s.widok === 'cialo' && (await p.inputValue('#tp-wzrost')) === '180' && !s.zapiszOff, `${nazwa}: ‹ z dziennika → sekcja, wpisany wzrost zostaje`);
    if (!cfg.hasTouch) { await klik('#tp-masa-pole'); await p.keyboard.press('Escape'); await p.waitForTimeout(60); s = await S(); T(s.widok === 'cialo' && s.open, `${nazwa}: Esc z dziennika → sekcja`); }
    // ── zapis ──
    await klik('#tp-masa-pole'); await klik('.tp-waga-dodaj'); await arkusz(null, '67,9'); await klik('#tp-pomiar-ok'); await klik('.tp-waga-wiersz >> nth=3'); await klik('.tp-pomiar-usun'); await p.waitForTimeout(60);
    s = await S(); const robocze = s.wiersze.slice().reverse();
    await klik('[type=submit]'); await p.waitForTimeout(100); s = await S();
    T(s.widok === 'cialo' && JSON.stringify(s.ls.masy.map((x) => x.d)) === JSON.stringify(robocze) && s.ls.masa === 67.9 && s.masaPole === '67,9kg' && s.bmi === '21,0' && (await p.inputValue('#tp-wzrost')) === '180',
      `${nazwa}: „Zapisz” → ${s.ls.masy.length} pomiarów w zapisie, masa ${s.masaPole}, BMI ${s.bmi} (wzrost 180 wpisany, niezapisany)`);
    await p.reload(); await klik('.tp-bok-ja'); await klik('.tp-sekcja'); await klik('#tp-masa-pole'); await p.waitForTimeout(100); s = await S();
    T(s.liczba === '67,9' && s.wiersze.length === robocze.length, `${nazwa}: po przeładowaniu dziennik taki sam`);
    // ── stany brzegowe ──
    await ustaw([]); await wejdz(); s = await S();
    T(s.liczba === '—' && s.data === '' && s.zm === '' && s.pusto === 'Brak pomiarów' && s.stat === '' && !s.wiersze.length && s.pkt.length === 0, `${nazwa}: pusty dziennik — „—”, „${s.pusto}”`);
    await klik('.tp-waga-dodaj'); s = await S(); T(s.arkPh === '', `${nazwa}: pierwszy pomiar bez podpowiedzi`);
    await arkusz(null, '70'); await klik('#tp-pomiar-ok'); await p.waitForTimeout(60); s = await S();
    T(s.pkt.length === 1 && s.linie === 0 && s.luki === 0 && s.stat === '' && s.liczba === '70,0' && s.zm === '', `${nazwa}: jeden pomiar — jeden punkt, bez linii i wskaźników`);
    await ustaw([{ d: '2024-03-01', kg: 72 }, { d: '2024-05-01', kg: 71 }]); await wejdz(); await klik('[data-zakres="3m"]'); s = await S();
    T(s.pusto === 'Brak pomiarów w tym okresie' && s.stat === '' && s.wiersze.length === 2, `${nazwa}: zakres bez pomiarów → „${s.pusto}”, lista dalej pełna`);
    // stary zapis z jedną masą → jeden pomiar
    await p.evaluate(() => localStorage.setItem('k2.profil', JSON.stringify({ wersja: 1, imie: 'A', nazwisko: 'B', plec: 'm', zdjecie: null, urodziny: null, wzrost: 178, masa: 70.4, talia: null, cialoData: '2026-10-01' })));
    await wejdz(); s = await S(); T(s.wiersze.length === 1 && s.wiersze[0] === '2026-10-01' && s.liczba === '70,4', `${nazwa}: zapis sprzed dziennika → jeden pomiar z ${s.wiersze[0]}`);
    T(s.przewijanie <= 0 && bl.length === 0, `${nazwa}: bez przewijania w bok, błędy JS: ${bl.join(' ')}`);
    console.log((zle === przed ? '✓ ' : '✗ ') + nazwa); await c.close(); }
  await b.close(); console.log(`\n${ok} OK, ${zle} źle`); })();
