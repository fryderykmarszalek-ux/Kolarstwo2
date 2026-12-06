// Strażnik zasady „profesjonalnie, bez notatek” (12.11.2026): w oknie profilu, pytaniu i powiększeniu żaden
// widoczny tekst nie może być zdaniem-wyjaśnieniem. Reguła: ≤ 40 znaków na kawałek tekstu, bez kropki na końcu,
// bez myślnika-wtrącenia i bez zwrotów do czytelnika. Przechodzi przez wszystkie stany, które budowaliśmy (od 5.12 także Sprzęt, od 6.12 kreator
// roweru: trenażer, rower smart, nowy rower, Garaż z niezapisanymi zmianami i z sześcioma rowerami).
const { chromium, devices } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8702/';
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };
(async () => { const b = await chromium.launch();
  for (const [nazwa, cfg] of [['iPad 1180', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['iPhone SE', devices['iPhone SE']]]) {
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce', locale: 'pl-PL' }); const p = await c.newPage(); await p.clock.setFixedTime(new Date(2026, 10, 12, 12));
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready);
    const widoczne = () => p.evaluate(() => {
      const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const korzenie = ['#tp-profil', '#tp-pyt-usun', '#tp-pyt-rower', '#tp-pyt-wyglad', '#tp-lupa', '#tp-pomiar'].map((s) => document.querySelector(s)).filter((d) => d && d.open);
      while (w.nextNode()) { const n = w.currentNode, t = n.textContent.replace(/\s+/g, ' ').trim(); if (!t) continue;
        const el = n.parentElement; if (!korzenie.some((k) => k.contains(el)) || el.closest('option')) continue;
        const r = el.getBoundingClientRect(), cs = getComputedStyle(el); if (!r.width || cs.visibility === 'hidden' || cs.opacity === '0' || el.closest('[hidden]')) continue;
        let x = el, ukryty = false; while (x) { if (getComputedStyle(x).display === 'none') { ukryty = true; break; } x = x.parentElement; } if (ukryty) continue;
        if (getComputedStyle(el).color === 'rgba(0, 0, 0, 0)') continue;     // inicjały pod zdjęciem
        out.push(t); }
      document.querySelectorAll('.tp-okno-uwaga').forEach((e) => { const a = getComputedStyle(e, '::after').content; if (a && a !== 'none' && e.offsetParent) out.push(a.replace(/^"|"$/g, '')); });
      return out; });
    const sprawdz = async (stan) => { const t = await widoczne();
      for (const x of t) { const skrot = /^\d* ?[a-ząćęłńóśźż]{2,6}\.$/i.test(x) || (/\s(maks|spocz|mies|min)\.$/.test(x) && x.split(/\s+/).length <= 3)   // „3 mies.”, „wt.”, „Tętno maks.” — skrót, nie zdanie
        || (/\d\s(mies|min)\.$/.test(x) && x.split(/\s+/).length <= 4);                                                 // liczba z jednostką: „Po terminie 7 mies.”, „5 / 12 mies.” — dłuższe to już zdanie
      T(x.length <= 40 && (skrot || !/[.!]$/.test(x)) && !/ — /.test(x) && !/\b(Ty|Twój|Twoja|Twoje|Dotknij|Kliknij|Pamiętaj|Uwaga:)\b/.test(x), `${nazwa} / ${stan}: „${x}”`); }
      T(t.length > 0, `${nazwa} / ${stan}: brak tekstów — stan nie otworzył się`); };
    const klik = (s) => p.tap(s);
    await klik('.tp-bok-ja'); await sprawdz('profil');
    await klik('[data-sekcja="strefy"]'); await sprawdz('strefy — tętno, bez danych');
    await p.fill('#tp-hr-hrmax', '207'); await sprawdz('tętno — % maks.'); await klik('[data-metoda="hrr"]'); await sprawdz('tętno — rezerwa bez spocz.');
    await p.fill('#tp-hr-hrspocz', '20'); await klik('#tp-hr-hrmax'); await sprawdz('tętno — błąd pola'); await p.fill('#tp-hr-hrspocz', '55');
    await klik('[data-metoda="friel"]'); await p.fill('#tp-hr-lthr', '182'); await sprawdz('tętno — Friel'); await klik('[data-metoda="coggan"]'); await sprawdz('tętno — Coggan');
    await klik('.tp-sk-recznie'); await sprawdz('tętno — strefy własne');
    await p.fill('.tp-sk-wart[data-i="2"][data-gdzie="do"]', '140'); await klik('#tp-hr-strefy-t'); await sprawdz('tętno — własne, błąd');
    await p.fill('.tp-sk-wart[data-i="2"][data-gdzie="do"]', ''); await klik('#tp-hr-strefy-t'); await sprawdz('tętno — własne, niepełne');
    await klik('[data-strefy="moc"]'); await sprawdz('moc — bez danych');
    await p.fill('#tp-pw-ftp', '210'); await sprawdz('moc — FTP'); await klik('#tp-strefy-moc [data-metoda="test20"]'); await sprawdz('moc — test 20 min bez danych');
    await p.fill('#tp-pw-p20', '222'); await sprawdz('moc — test 20 min'); await klik('#tp-strefy-moc [data-metoda="rampa"]'); await p.fill('#tp-pw-pmin', '1000'); await klik('#tp-pw-strefy-t'); await sprawdz('moc — rampa, błąd pola');
    await klik('#tp-strefy-moc [data-metoda="cp"]'); await p.fill('#tp-pw-t1', '5'); await p.fill('#tp-pw-w1', '200'); await p.fill('#tp-pw-t2', '20'); await p.fill('#tp-pw-w2', '222'); await klik('#tp-pw-strefy-t'); await sprawdz('moc — CP sprzeczne');
    await p.fill('#tp-pw-w1', '258'); await sprawdz('moc — CP'); await klik('#tp-strefy-moc .tp-sk-recznie'); await sprawdz('moc — strefy własne');
    await p.fill('#tp-strefy-moc .tp-sk-wart[data-i="2"][data-gdzie="do"]', ''); await klik('#tp-pw-strefy-t'); await sprawdz('moc — własne, niepełne');
    await klik('.tp-okno-wstecz');
    await klik('.tp-okno-awatar-p'); await sprawdz('powiększenie'); await p.touchscreen.tap(5, 5);
    await klik('[data-sekcja="cialo"]'); await sprawdz('budowa ciała — pusta');
    await p.fill('#tp-wzrost', '1,78'); await klik('#tp-talia'); await sprawdz('budowa ciała — błędy');
    await p.fill('#tp-wzrost', '178');
    await klik('#tp-masa-pole'); await sprawdz('dziennik — pusty'); await klik('.tp-waga-dodaj'); await sprawdz('arkusz — nowy');
    await klik('#tp-pomiar-ok'); await p.fill('#tp-pomiar-d', '2026-11-13'); await p.dispatchEvent('#tp-pomiar-d', 'change'); await klik('#tp-pomiar-ok'); await sprawdz('arkusz — błędy');
    await p.fill('#tp-pomiar-d', '2026-11-12'); await p.dispatchEvent('#tp-pomiar-d', 'change'); await p.fill('#tp-pomiar-kg', '68,5'); await klik('#tp-pomiar-ok'); await sprawdz('dziennik — jeden pomiar');
    for (const [d, k] of [['2026-03-01', '70,1'], ['2026-04-02', '69,2'], ['2026-08-20', '69,6'], ['2026-10-01', '68,9']]) { await klik('.tp-waga-dodaj'); await p.fill('#tp-pomiar-d', d); await p.dispatchEvent('#tp-pomiar-d', 'change'); await p.fill('#tp-pomiar-kg', k); await klik('#tp-pomiar-ok'); }
    await sprawdz('dziennik — kilka pomiarów'); await klik('[data-zakres="3m"]'); await sprawdz('dziennik — 3 mies.');
    const bx = await p.locator('.tp-waga-svg').boundingBox(); await p.touchscreen.tap(bx.x + bx.width * 0.5, bx.y + bx.height / 2); await sprawdz('dziennik — wskazany punkt');
    await klik('.tp-waga-dodaj'); await p.fill('#tp-pomiar-d', '2026-10-01'); await p.dispatchEvent('#tp-pomiar-d', 'change'); await sprawdz('arkusz — zajęty dzień'); await klik('#tp-pomiar [data-odp="anuluj"]');
    await klik('.tp-waga-wiersz'); await sprawdz('arkusz — edycja'); await klik('.tp-pomiar-usun'); await sprawdz('dziennik — pasek Cofnij'); await klik('#tp-toast-cofnij');
    await klik('[type=submit]'); await sprawdz('budowa ciała — bez wieku');
    await p.fill('#tp-talia', '39'); await klik('#tp-wzrost'); await sprawdz('talia — błąd'); await p.fill('#tp-talia', '76'); await sprawdz('talia — ocena bez wieku'); await klik('[type=submit]');
    await klik('.tp-edytuj'); await sprawdz('edycja');
    await p.fill('#tp-imie', ''); await p.fill('#tp-ur-d', '31'); await p.selectOption('#tp-ur-m', '2'); await p.fill('#tp-ur-r', '2011'); await klik('[type=submit]'); await sprawdz('edycja — błędy');
    await klik('.tp-zdj-kredka'); await sprawdz('okienko zdjęcia');
    await p.setInputFiles('.tp-zdj-plik', 'dane/t-tekst.txt'); await p.waitForTimeout(150); await sprawdz('zły plik');
    await p.setInputFiles('.tp-zdj-plik', 'dane/t-portret.jpg'); await p.waitForTimeout(300); await klik('.tp-zdj-usun'); await sprawdz('pytanie o usunięcie'); await klik('[data-odp="nie"]');
    await p.fill('#tp-imie', 'Fryderyk'); await p.fill('#tp-ur-d', '22'); await p.selectOption('#tp-ur-m', '8'); await p.fill('#tp-ur-r', '2010'); await klik('[data-plec="m"]'); await klik('[type=submit]');
    await klik('[data-sekcja="cialo"]'); await sprawdz('budowa ciała — ocena nastolatka');
    await p.fill('#tp-talia', '120'); await sprawdz('budowa ciała — skrajny centyl, talia wysoka'); await p.fill('#tp-talia', '66'); await sprawdz('talia — poza klasyfikacją'); await klik('[data-akcja="anuluj"]');
    await klik('.tp-edytuj'); await p.fill('#tp-ur-r', '1975'); await klik('[type=submit]'); await klik('[data-sekcja="cialo"]'); await sprawdz('budowa ciała — dorosły'); await p.fill('#tp-talia', '120'); await sprawdz('talia — dorosły'); await klik('[data-akcja="anuluj"]');
    await klik('.tp-edytuj'); await p.fill('#tp-ur-r', '2015'); await klik('[type=submit]'); await klik('[data-sekcja="cialo"]'); await sprawdz('budowa ciała — poza wiekiem'); await klik('[data-akcja="anuluj"]');
    await klik('.tp-edytuj'); await klik('[data-plec="n"]'); await p.fill('#tp-ur-r', '2010'); await klik('[type=submit]'); await klik('[data-sekcja="cialo"]'); await sprawdz('budowa ciała — bez płci');
    // Sprzęt — A Garaż · B Części · C Wyposażenie (5.12.2026)
    await klik('[data-akcja="anuluj"]'); await klik('[data-sekcja="sprzet"]'); await sprawdz('sprzęt — A');
    // kreator roweru (6.12.2026)
    await klik('.sp-a-karta.aktywna .sp-a-rys'); await sprawdz('kreator — rama'); await klik('.rk-zak [data-zak="kola"]'); await sprawdz('kreator — koła');
    await klik('.rk-zak [data-zak="kolor"]'); await sprawdz('kreator — kolor jednolity'); await klik('.rk-tryb [data-w="wzor"]'); await sprawdz('kreator — wzór');
    await klik('.rk-sloty [data-w="1"]'); await sprawdz('kreator — część wzoru');
    await klik('.rk-sloty .rk-slot-napis'); await sprawdz('kreator — napis (Auto, Brak, barwy)'); await klik('.rk-paleta [data-w="brak"]'); await sprawdz('kreator — napis Brak');
    await klik('[type=submit]'); await sprawdz('kreator — okienko „Zapisać nowy wygląd?”'); await klik('#tp-pyt-wyglad [data-odp="nie"]');
    await p.fill('#rk-nazwa', 'Szybki'); await klik('[type=submit]'); await sprawdz('kreator — okienko, wygląd i nazwa'); await klik('#tp-pyt-wyglad [data-odp="nie"]');
    await p.fill('#rk-nazwa', 'Zła<nazwa'); await klik('.rk-zak [data-zak="rama"]'); await sprawdz('kreator — zły znak w nazwie');
    await p.fill('#rk-nazwa', ''); await klik('[type=submit]'); await sprawdz('kreator — pusta nazwa'); await klik('[data-akcja="anuluj"]');
    // trenażer, rower smart, nowy rower (trzecia runda, 6.12.2026)
    await klik('.sp-a-kropki [data-i="1"]'); await p.waitForTimeout(300); await klik('.sp-a-karta.aktywna .sp-a-rys'); await sprawdz('kreator trenażera — trenażery');
    await klik('.rk-zak [data-zak="kola"]'); await sprawdz('kreator trenażera — przednie koło'); await klik('.rk-zak [data-zak="kolor"]'); await sprawdz('kreator trenażera — kolor');
    await klik('.rk-zak [data-zak="trenazer"]'); await klik('.rk-siatka [data-w="smart-modul"]'); await sprawdz('kreator — Moduł w zakładce Trenażer'); await klik('.rk-zak [data-zak="kolor"]'); await sprawdz('kreator — rower smart, kolor');
    await klik('[type=submit]'); await sprawdz('kreator — okienko, trenażer → rower smart'); await klik('#tp-pyt-wyglad [data-odp="nie"]'); await klik('[data-akcja="anuluj"]');
    await klik('.sp-a-kropki [data-i="2"]'); await p.waitForTimeout(300); await sprawdz('sprzęt — A, Dodaj rower');
    await klik('.sp-a-karta.aktywna .sp-a-dodaj'); await sprawdz('kreator — nowy rower'); await klik('[type=submit]'); await sprawdz('kreator — nowy rower bez nazwy');
    await p.fill('#rk-nazwa', 'Zwift Ride'); await klik('.rk-rodzaj [data-w="trenazer"]'); await klik('[type=submit]'); await p.waitForTimeout(300); await sprawdz('sprzęt — A, dodano rower');
    await klik('.sp-a-kropki [data-i="0"]'); await p.waitForTimeout(300); await klik('.sp-a-karta.aktywna .sp-a-usun'); await sprawdz('sprzęt — A, pytanie o usunięcie roweru');
    await klik('#tp-pyt-rower [data-odp="tak"]'); await sprawdz('sprzęt — A, pasek Cofnij i niezapisane zmiany'); await klik('.sp-toast button');
    await klik('.sp-zak [data-zak="czesci"]'); await sprawdz('sprzęt — B');
    await klik('.sp-tresc .sp-wiersz[data-cz="s-lan"]'); await sprawdz('sprzęt — B, rozwinięty wiersz');
    await klik('.sp-wiecej [data-akcja="wymien"][data-cz="s-lan"]'); await sprawdz('sprzęt — B, pasek Cofnij'); await klik('.sp-toast button');
    await klik('.sp-rowery [data-i="1"]'); await sprawdz('sprzęt — B, rower 2');
    await klik('.sp-zak [data-zak="wyposazenie"]'); await sprawdz('sprzęt — C');
    await klik('.sp-tresc .sp-wiersz[data-cz="k-wym"]'); await sprawdz('sprzęt — C, rozwinięty wiersz');
    await klik('.sp-zak [data-zak="garaz"]'); for (let i = 0; i < 3; i++) { await klik('.sp-a-karta.aktywna .sp-a-usun'); await klik('#tp-pyt-rower [data-odp="tak"]'); }
    await sprawdz('sprzęt — A bez rowerów'); await klik('.sp-zak [data-zak="czesci"]'); await sprawdz('sprzęt — B bez rowerów');
    // sześć rowerów: „Dodaj rower” nieczynne, przewijany pasek rowerów w B
    await klik('[data-akcja="anuluj"]'); await p.evaluate(() => { const r = (i) => ({ id: `n-bez${i}0`, nazwa: `Rower Numer ${i}`, rodzaj: i % 2 ? 'trenazer' : 'szosa', masa: null, km: 0, czas: 0, jazdy: 0, od: '2026-12-06', kmTydz: 0, czesci: [], wyglad: i % 2 ? { tryb: 'smart', smart: 'modul' } : {} });
      localStorage.setItem('k2.rowery', JSON.stringify({ wersja: 2, dodane: [1, 2, 3, 4].map(r) })); });
    await p.reload(); await p.evaluate(() => document.fonts.ready); await klik('.tp-bok-ja'); await klik('[data-sekcja="sprzet"]');
    await klik('.sp-a-kropki .plus'); await p.waitForTimeout(300); await sprawdz('sprzęt — A, sześć rowerów'); await klik('.sp-zak [data-zak="czesci"]'); await sprawdz('sprzęt — B, sześć rowerów');
    await c.close(); }
  await b.close(); console.log(`\n${ok} OK, ${zle} źle`); })();
