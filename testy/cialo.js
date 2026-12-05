// Sonda: lista sekcji + „Budowa ciała” (wzrost, masa, BMI). U=adres, JEDNO=1. Zegar strony ustawiony na 12.11.2026.
const { chromium, devices } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8702/';
const OCZ = require('./oczekiwane.json');
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };
const URZ_ALL = [['iPad 1180 (dotyk)', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['Laptop 1440 (mysz)', { viewport: { width: 1440, height: 900 } }], ['iPhone 15 Pro (dotyk)', devices['iPhone 15 Pro']], ['iPhone SE 320 (dotyk)', devices['iPhone SE']]];
const URZ = process.env.JEDNO ? URZ_ALL.slice(0, 1) : URZ_ALL;
const pl = (n) => n.toFixed(1).replace('.', ',');
(async () => { const b = await chromium.launch();
  for (const [nazwa, cfg] of URZ) { const przed = zle;
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce', locale: 'pl-PL' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    await p.clock.setFixedTime(new Date(2026, 10, 12, 12, 0, 0));
    const klik = (s) => cfg.hasTouch ? p.tap(s) : p.click(s); const punkt = (x, y) => cfg.hasTouch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
    const S = () => p.evaluate(() => { const q = (s) => document.querySelector(s), wid = (s) => { const e = q(s); return !!e && getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0; };
      return { open: q('#tp-profil').open, widok: q('#tp-profil').dataset.widokOkna, tytul: q('#tp-tyt-widoku').textContent, tytulWid: wid('#tp-tyt-widoku'), wstecz: wid('.tp-okno-wstecz'), edit: wid('.tp-edytuj'), awatar: wid('.tp-okno-awatar-p'), plec: wid('.tp-okno-plec'), stopka: wid('.tp-okno-st'),
        lista: wid('.tp-sekcje'), form: wid('#tp-cialo-form'), edycja: wid('#tp-profil-form'), opis: (q('[data-sekcja-opis="cialo"]') || {}).textContent || '', opisPusty: true,
        zapiszOff: q('[type=submit]').disabled, zapiszForm: q('[type=submit]').getAttribute('form'), stan: q('#tp-bmi').dataset.stan, karta: q('#tp-bmi').innerText.replace(/\s+/g, ' '),
        liczba: (q('.tp-bmi-l b') || {}).textContent, werdykt: (q('.tp-bmi-werdykt') || {}).innerText, poziom: (q('.tp-bmi-werdykt') || { dataset: {} }).dataset.poziom, werdyktIk: !!q('.tp-bmi-werdykt i'),
        progi: [...document.querySelectorAll('.tp-bmi-progi span')].map((e) => e.textContent), skala: wid('.tp-bmi-skala'),
        bw: q('#tp-wzrost-b').textContent, masa: q('#tp-masa-w').textContent, kiedy: q('#tp-cialo-kiedy').textContent, fokus: document.activeElement.id || document.activeElement.className,
        ls: JSON.parse(localStorage.getItem('k2.profil') || 'null'), przewijanie: q('.tp-okno-tresc').scrollWidth - q('.tp-okno-tresc').clientWidth }; });
    const wpisz = async (s, t) => { await p.fill(s, ''); await p.focus(s); await p.keyboard.type(t); };
    const ustawProfil = async (plec, d, m, r) => { await klik('.tp-edytuj'); await klik(`[data-plec="${plec}"]`); await p.fill('#tp-ur-d', d); await p.selectOption('#tp-ur-m', m); await p.fill('#tp-ur-r', r); await klik('[type=submit]'); await p.waitForTimeout(120); };

    // ── lista ──
    await klik('.tp-bok-ja'); await p.waitForTimeout(120); let s = await S();
    T(s.lista && s.opis === '' && s.opisPusty, `${nazwa}: lista z wierszem „Budowa ciała”, pusty opis „${s.opis}”`);
    const g = await p.evaluate(() => { const r = document.querySelector('.tp-sekcja').getBoundingClientRect(), t = document.querySelector('.tp-sekcja-t b').getBoundingClientRect(), st = document.querySelector('.tp-sekcja-s').getBoundingClientRect(), o = document.querySelector('.tp-okno-tresc').getBoundingClientRect();
      return { strzalkaZPrawej: st.left > t.right && o.right - st.right < 40, wOknie: r.left >= o.left && r.right <= o.right, wys: r.height, tytul: document.querySelector('.tp-sekcja-t b').textContent }; });
    T(g.tytul === 'Budowa ciała' && g.strzalkaZPrawej && g.wOknie && g.wys >= 44, `${nazwa}: wiersz w oknie, strzałka po prawej, wysokość ${Math.round(g.wys)} px`);
    // ── wejście w sekcję ──
    await klik('.tp-sekcja'); await p.waitForTimeout(120); s = await S();
    T(s.widok === 'cialo' && s.tytul === 'Budowa ciała' && s.tytulWid && s.wstecz && !s.edit && !s.awatar && !s.plec && s.stopka && s.form && !s.lista && !s.edycja, `${nazwa}: widok sekcji — tytuł, ‹, stopka; bez awatara, „Edit” i płci`);
    T(s.zapiszOff && s.zapiszForm === 'tp-cialo-form' && s.stan === 'brak-bmi' && s.liczba === '—' && /Wymaga wzrostu i masy ciała/.test(s.karta), `${nazwa}: start — „Zapisz” wyłączone, pusta karta: „${s.karta}”`);
    // masa pochodzi z dziennika: pomiar z dzisiaj przez okienko „Dodaj”, zapis wspólnym „Zapisz” i powrót do sekcji
    const masaPrzezDziennik = async (t) => { await klik('#tp-masa-pole'); await p.waitForTimeout(60); await klik('.tp-waga-dodaj'); await p.waitForTimeout(40);
      await p.fill('#tp-pomiar-kg', ''); await p.focus('#tp-pomiar-kg'); await p.keyboard.type(t); await klik('#tp-pomiar-ok'); await p.waitForTimeout(60); await klik('[type=submit]'); await p.waitForTimeout(100); };
    // ── wpisywanie ──
    await wpisz('#tp-wzrost', '17x8'); s = await S();
    T((await p.inputValue('#tp-wzrost')) === '178' && !s.zapiszOff && /Wymaga masy ciała/.test(s.karta) && s.masa === 'Dodaj', `${nazwa}: w polu tylko cyfry i przecinek; „${s.karta}”; masa „${s.masa}”`);
    await masaPrzezDziennik('68,5'); s = await S();
    T(s.widok === 'cialo' && (await p.inputValue('#tp-wzrost')) === '178' && s.masa === '68,5kg' && s.ls.masa === 68.5 && s.ls.wzrost == null && !s.zapiszOff,
      `${nazwa}: masa z dziennika (${s.masa}), po powrocie wpisany wzrost zostaje, niezapisany`);
    T(s.liczba === '21,6' && s.stan === 'brak-wieku' && /Ocena wymaga daty urodzenia/.test(s.karta) && !s.werdykt && !s.skala, `${nazwa}: BMI ${s.liczba}; bez daty urodzenia sama liczba i wyjaśnienie`);
    // ── błędy ──
    await wpisz('#tp-wzrost', '1,78'); await klik('#tp-talia'); s = await S();
    T(s.bw === 'Podaj wzrost w centymetrach', `${nazwa}: wzrost w metrach → „${s.bw}”`);
    await wpisz('#tp-wzrost', '99'); await klik('#tp-talia'); s = await S(); T(s.bw === 'Zakres 100–250 cm' && s.stan === 'brak-bmi', `${nazwa}: wzrost 99 → „${s.bw}”, BMI nie liczone`);
    await klik('[type=submit]'); await p.waitForTimeout(80); s = await S();
    T(s.widok === 'cialo' && s.ls.wzrost == null && s.fokus === 'tp-wzrost', `${nazwa}: z błędem nic się nie zapisuje, fokus na wzroście`);
    await wpisz('#tp-wzrost', '178'); s = await S(); T(s.bw === '', `${nazwa}: błąd znika przy poprawianiu`);
    // ── wyjście bez zapisu ──
    const r = await p.evaluate(() => { const r = document.getElementById('tp-profil').getBoundingClientRect(); return { x: Math.max(3, r.left - 30), y: Math.max(3, r.top - 20) }; });
    await punkt(r.x, r.y); await p.waitForTimeout(80); s = await S(); T(s.open && s.widok === 'cialo', `${nazwa}: stuknięcie w tło przy niezapisanych zmianach nie zamyka`);
    if (!cfg.hasTouch) { await p.keyboard.press('Escape'); await p.waitForTimeout(80); s = await S(); T(s.open && s.widok === 'profil' && s.opis === '' && s.ls.wzrost == null, `${nazwa}: Esc wraca do profilu bez zapisu wzrostu`); await klik('.tp-sekcja'); await wpisz('#tp-wzrost', '178'); }
    await klik('[data-akcja="anuluj"]'); s = await S(); T(s.widok === 'profil' && s.ls.wzrost == null && s.opis === '', `${nazwa}: Anuluj — wzrost nie zapisany, opis „${s.opis}”`);
    await klik('.tp-sekcja'); s = await S(); T((await p.inputValue('#tp-wzrost')) === '' && s.zapiszOff, `${nazwa}: po Anuluj pole znów puste`);
    // ── zapis ──
    await wpisz('#tp-wzrost', '178'); await klik('[type=submit]'); await p.waitForTimeout(100); s = await S();
    T(s.widok === 'profil' && s.opis === '' && s.opisPusty && s.ls.wzrost === 178 && s.ls.masa === 68.5 && s.ls.cialoData === '2026-11-12' && s.ls.imie === 'Fryderyk' && s.ls.plec === 'n' && s.ls.bmi === undefined,
      `${nazwa}: zapis → „${s.opis}”; w zapisie wzrost, masa, data, BMI NIE zapisane`);
    // ── ocena: chłopak 16 lat 2 mies. (wartości oczekiwane policzone osobno w Pythonie z pliku WHO) ──
    const o1 = OCZ.chlopak; await ustawProfil('m', '22', '8', '2010'); s = await S();
    T(s.opis === '' && s.ls.wzrost === 178 && s.ls.masa === 68.5, `${nazwa}: po dodaniu wieku i płci opis „${s.opis}”, pomiary nietknięte przez edycję`);
    await klik('.tp-sekcja'); await p.waitForTimeout(100); s = await S();
    T(s.stan === 'ok' && s.werdykt.trim() === 'W normie' && s.poziom === 'dobrze' && s.werdyktIk && s.skala, `${nazwa}: werdykt „${s.werdykt}” z ikoną i skalą`);
    T(s.progi.join('|') === [o1.norma_od, o1.norma_do, o1.otylosc].map(pl).join('|'), `${nazwa}: progi na skali ${s.progi} = Python ${[o1.norma_od, o1.norma_do, o1.otylosc]}`);
    T(s.karta.includes(`NORMA · WHO ${pl(o1.norma_od)}–${pl(o1.norma_do)}`) && s.karta.includes(`CENTYL ${o1.centyl}`), `${nazwa}: norma i ${o1.centyl}. centyl`);
    T(s.kiedy === 'Zaktualizowano 12 lis 2026' && s.zapiszOff, `${nazwa}: „${s.kiedy}”, „Zapisz” wyłączone bez zmian`);
    const geo = await p.evaluate(() => { const tor = document.querySelector('.tp-bmi-tor').getBoundingClientRect(), z = document.querySelector('.tp-bmi-znak').getBoundingClientRect(), n = document.querySelector('.tp-bmi-tor i.norma').getBoundingClientRect(), seg = document.querySelectorAll('.tp-bmi-tor i').length;
      const k = document.querySelector('#tp-bmi').getBoundingClientRect(), naz = [...document.querySelectorAll('#tp-bmi .tp-bmi-strefy span, #tp-bmi .tp-bmi-progi span')].map((e) => e.getBoundingClientRect());
      const rz = (sel) => [...document.querySelectorAll(sel)].map((e) => e.getBoundingClientRect()); const nak = (a) => a.some((x, i) => a.slice(i + 1).some((y) => x.left < y.right - 0.5 && y.left < x.right - 0.5));
      return { seg, wNormie: z.left + z.width / 2 > n.left && z.left + z.width / 2 < n.right, wKarcie: naz.every((x) => x.left >= k.left && x.right <= k.right), nakl: nak(rz('#tp-bmi .tp-bmi-strefy span')) || nak(rz('#tp-bmi .tp-bmi-progi span')), zielony: getComputedStyle(document.querySelector('.tp-bmi-tor i.norma')).backgroundColor }; });
    T(geo.seg === 4 && geo.wNormie && geo.wKarcie && !geo.nakl && geo.zielony === 'rgb(14, 159, 110)', `${nazwa}: 4 strefy, znacznik w zielonej, podpisy w karcie i bez nakładania (${JSON.stringify(geo)})`);
    // inna masa z dziennika → inny werdykt (dzisiejszy pomiar zastępowany)
    await masaPrzezDziennik('95'); s = await S();
    T(s.widok === 'cialo' && s.liczba === '30,0' && s.werdykt.trim() === 'Otyłość' && s.poziom === 'zle' && /CENTYL 99/.test(s.karta) && s.ls.masa === 95 && s.ls.masy.length === 1, `${nazwa}: 95 kg z dziennika → ${s.liczba}, „${s.werdykt}”, dzisiejszy pomiar zastąpiony`);
    await masaPrzezDziennik('130'); s = await S(); T(/CENTYL > 99/.test(s.karta), `${nazwa}: 130 kg → centyl „> 99”`);
    await masaPrzezDziennik('50'); s = await S(); T(s.werdykt.trim() === 'Niedowaga' && s.poziom === 'uwaga', `${nazwa}: 50 kg → „${s.werdykt}” (${s.liczba})`);
    await masaPrzezDziennik('68,5'); await klik('[data-akcja="anuluj"]');
    // ── dziewczyna 14 lat: nadwaga wg siatki, choć BMI < 25 ──
    const o2 = OCZ.dziewczyna; await ustawProfil('k', '5', '3', '2012'); await klik('.tp-sekcja'); await wpisz('#tp-wzrost', '160'); await masaPrzezDziennik('62'); s = await S();
    T(s.liczba === '24,2' && s.werdykt.trim() === 'Nadwaga' && s.progi.join('|') === [o2.norma_od, o2.norma_do, o2.otylosc].map(pl).join('|') && s.karta.includes(`CENTYL ${o2.centyl}`), `${nazwa}: dziewczyna 14 lat, BMI ${s.liczba} → „${s.werdykt}”, progi ${s.progi} = Python`);
    await masaPrzezDziennik('68,5'); await klik('[data-akcja="anuluj"]');
    // ── płeć niezdefiniowana w wieku nastoletnim ──
    await klik('.tp-edytuj'); await klik('[data-plec="n"]'); await klik('[type=submit]'); await p.waitForTimeout(100); s = await S();
    T(s.opis === '', `${nazwa}: bez płci opis bez oceny („${s.opis}”)`);
    await klik('.tp-sekcja'); s = await S(); T(s.stan === 'brak-plci' && /Ocena wymaga podania płci/.test(s.karta) && s.liczba === '21,6' && !s.werdykt, `${nazwa}: nastolatek bez płci → liczba i wyjaśnienie`);
    await klik('[data-akcja="anuluj"]');
    // ── dorosły: progi stałe, płeć bez znaczenia ──
    await ustawProfil('n', '3', '6', '1975'); await klik('.tp-sekcja'); s = await S();
    T(s.stan === 'ok' && s.werdykt.trim() === 'W normie' && s.progi.join('|') === '18,5|25,0|30,0' && /NORMA · WHO 18,5–24,9/.test(s.karta) && !/CENTYL/.test(s.karta), `${nazwa}: dorosły bez płci → „${s.werdykt}”, progi ${s.progi}`);
    await masaPrzezDziennik('79,1'); s = await S(); T(s.liczba === '25,0' && s.werdykt.trim() === 'Nadwaga', `${nazwa}: dorosły 79,1 kg → ${s.liczba} „${s.werdykt}” (liczba i werdykt zgodne na progu)`);
    await masaPrzezDziennik('112'); s = await S(); T(s.werdykt.trim() === 'Otyłość II stopnia', `${nazwa}: dorosły 112 kg → „${s.werdykt}”`);
    await masaPrzezDziennik('68,5'); await klik('[data-akcja="anuluj"]');
    // ── poza zakresem 13–99 ──
    await ustawProfil('m', '1', '1', '2015'); await klik('.tp-sekcja'); s = await S(); T(s.stan === 'poza-wiekiem' && /Ocena dla wieku 13–99 lat/.test(s.karta), `${nazwa}: 11 lat → „ocena od 13 do 99 lat”`); await klik('[data-akcja="anuluj"]');
    await ustawProfil('m', '1', '1', '1920'); await klik('.tp-sekcja'); s = await S(); T(s.stan === 'poza-wiekiem', `${nazwa}: 106 lat → poza zakresem`); await klik('[data-akcja="anuluj"]');
    // ── przeładowanie, wyczyszczenie (masa: usunięcie pomiaru w dzienniku), stary zapis ──
    await p.reload(); await p.waitForTimeout(200); await klik('.tp-bok-ja'); s = await S(); T(s.opis === '', `${nazwa}: po przeładowaniu „${s.opis}”`);
    await klik('.tp-sekcja'); await klik('#tp-masa-pole'); await p.waitForTimeout(60); await klik('.tp-waga-wiersz'); await p.waitForTimeout(40); await klik('.tp-pomiar-usun'); await p.waitForTimeout(40); await klik('[type=submit]'); await p.waitForTimeout(80);
    await p.fill('#tp-wzrost', ''); await p.dispatchEvent('#tp-wzrost', 'input'); await klik('[type=submit]'); await p.waitForTimeout(100); s = await S();
    T(s.widok === 'profil' && s.ls.wzrost === null && s.ls.masa === null && s.ls.masy.length === 0 && s.ls.cialoData === null && s.opisPusty, `${nazwa}: wyczyszczone pola i usunięty pomiar zapisują brak`);
    await p.evaluate(() => localStorage.setItem('k2.profil', JSON.stringify({ wersja: 1, imie: 'Anna', nazwisko: 'Nowak', plec: 'k', zdjecie: null, urodziny: '2000-01-01' }))); await p.reload(); await p.waitForTimeout(200); await klik('.tp-bok-ja'); s = await S();
    T((await p.textContent('.tp-tyt-profil')) === 'Anna Nowak' && s.opisPusty, `${nazwa}: zapis sprzed pomiarów wczytuje się dalej`);
    T(s.przewijanie <= 0 && bl.length === 0, `${nazwa}: bez przewijania w bok, błędy JS: ${bl.join(' ')}`);
    console.log((zle === przed ? '✓ ' : '✗ ') + nazwa); await c.close(); }
  await b.close(); console.log(`\n${ok} OK, ${zle} źle`); })();
