// Każde klikalne pole w ramie strony i w mechanizmie profilu musi WIDOCZNIE zareagować na kursor.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const U = process.env.U || 'http://127.0.0.1:8702/';   // inna kopia strony (mutacje)
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };
(async () => {
  // 1) statycznie: żadna reguła najechania nie może zależeć od „(hover: hover)” — iPad z kursorem ma tam fałsz
  for (const f of ['style.css', 'wspolne/web.css']) {
    const css = fs.readFileSync('/home/user/kolarstwo2/' + f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const n = (css.match(/@media[^{]*\(hover:\s*hover\)/g) || []).length;
    T(n === 0, `${f}: reguł zależnych od (hover: hover): ${n}`);
  }
  const b = await chromium.launch();
  // 2) mysz: każde pole zmienia wygląd po najechaniu
  const c = await b.newContext({ viewport: { width: 1180, height: 820 }, reducedMotion: 'reduce' });
  const p = await c.newPage(); await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const wyglad = (s) => p.evaluate((s) => { const e = document.querySelector(s); const st = (x, ps) => { const c = getComputedStyle(x, ps); return [c.backgroundColor, c.color, c.boxShadow, c.borderColor, c.opacity, c.transform, c.textDecorationLine].join('|'); };
    return [e, ...e.querySelectorAll('*')].map((x) => st(x) + st(x, '::before') + st(x, '::after')).join('#') + '§' + getComputedStyle(e).cursor; }, s);
  const sprawdz = async (s, opis, kursor = 'pointer') => {
    await p.mouse.move(2, 818); await p.waitForTimeout(60);
    const przed = await wyglad(s); await p.hover(s); await p.waitForTimeout(220); const po = await wyglad(s);
    T(przed.split('§')[0] !== po.split('§')[0], `${opis}: brak widocznej zmiany po najechaniu`);
    T(po.split('§')[1] === kursor, `${opis}: kursor ${po.split('§')[1]} zamiast ${kursor}`);
  };
  await sprawdz('.tp-logo', 'logo');
  await sprawdz('.tp-nav a[data-widok="kalendarz"]', 'menu: Kalendarz');
  await sprawdz('.tp-bok-ja', 'pole profilu');
  await p.click('.tp-bok-ja'); await p.waitForTimeout(150);
  await sprawdz('.tp-edytuj', 'Edit'); await sprawdz('.tp-okno-x', '×');
  await sprawdz('.tp-okno-awatar-p', 'awatar w profilu (powiększa)', 'zoom-in');
  await sprawdz('.tp-sekcja', 'wiersz sekcji „Budowa ciała”');
  await sprawdz('[data-sekcja="strefy"]', 'wiersz sekcji „Strefy treningowe”');
  await p.click('[data-sekcja="strefy"]'); await p.waitForTimeout(120);
  await sprawdz('#tp-hr-auto', 'tętno: przełącznik kalkulatora (włączony)'); await sprawdz('[data-metoda="friel"]', 'tętno: kafelek metody (niewybrany)');
  await sprawdz('#tp-hr-hrmax', 'tętno: pole tętna maks.', 'text'); await p.fill('#tp-hr-hrmax', '207'); await p.focus('#tp-hr-auto');
  await sprawdz('.tp-sk-recznie', 'tętno: Dostosuj ręcznie'); await p.click('.tp-sk-recznie'); await p.waitForTimeout(80);
  await sprawdz('#tp-hr-auto', 'tętno: przełącznik kalkulatora (wyłączony)'); await sprawdz('.tp-sk-wart[data-i="1"][data-gdzie="do"]', 'tętno: pole strefy własnej', 'text');
  await sprawdz('[data-strefy="moc"]', 'podzakładka Moc (nieaktywna)'); await p.click('[data-strefy="moc"]'); await p.waitForTimeout(80);
  await sprawdz('#tp-pw-auto', 'moc: przełącznik kalkulatora'); await sprawdz('#tp-pw-ftpAuto', 'moc: przełącznik aktualizacji FTP'); await sprawdz('#tp-strefy-moc [data-metoda="cp"]', 'moc: kafelek Critical Power');
  await p.click('#tp-strefy-moc [data-metoda="cp"]'); await sprawdz('#tp-pw-t1', 'moc: pole czasu', 'text');
  await p.click('#tp-strefy-moc [data-metoda="test20"]'); await p.fill('#tp-pw-p20', '222'); await p.focus('#tp-pw-auto'); await sprawdz('#tp-strefy-moc .tp-sk-ustaw', 'moc: Ustaw jako FTP');
  { const o = '#tp-strefy-moc .tp-sk-prog-okno'; await p.mouse.move(2, 818); const w0 = await wyglad(o); await p.hover(o); await p.waitForTimeout(220); const w1 = await wyglad(o);
    T(w0 === w1 && w1.endsWith('§not-allowed'), `moc: okienko „Moc progowa” bez reakcji na kursor, kursor „niedostępne” (${w1.split('§')[1]})`); }
  await p.click('#tp-strefy-moc [data-metoda="ftp"]'); await p.fill('#tp-pw-ftp', '210'); await p.focus('#tp-pw-auto'); await sprawdz('#tp-strefy-moc .tp-sk-recznie', 'moc: Dostosuj ręcznie');
  await p.click('#tp-strefy-moc .tp-sk-recznie'); await sprawdz('#tp-strefy-moc .tp-sk-wart[data-i="3"][data-gdzie="do"]', 'moc: pole strefy własnej', 'text');
  { const st = '#tp-strefy-moc .tp-sk-wart.staly'; await p.mouse.move(2, 818); const w0 = await wyglad(st); await p.hover(st); await p.waitForTimeout(220); const w1 = await wyglad(st);
    T(w0 === w1 && w1.endsWith('§not-allowed'), `moc: okienko 0 bez reakcji na kursor i z kursorem „niedostępne” (${w1.split('§')[1]})`); }
  await p.click('[data-strefy="tetno"]'); await p.waitForTimeout(80); await p.click('[data-strefy="moc"]'); await sprawdz('[data-strefy="tetno"]', 'podzakładka Tętno (nieaktywna)'); await p.click('.tp-okno-wstecz'); await p.waitForTimeout(120);
  await p.click('.tp-sekcja'); await p.waitForTimeout(150);
  await sprawdz('#tp-talia', 'sekcja: pole Talia', 'text'); await p.focus('#tp-talia'); await sprawdz('#tp-wzrost', 'sekcja: pole Wzrost (bez fokusu)', 'text'); await sprawdz('.tp-okno-wstecz', 'sekcja: ‹ wróć');
  await sprawdz('#tp-masa-pole', 'sekcja: pole masy (otwiera dziennik)');
  await p.click('#tp-masa-pole'); await p.waitForTimeout(150);
  await sprawdz('.tp-waga-dodaj', 'dziennik: Dodaj'); await sprawdz('[data-zakres="3m"]', 'dziennik: zakres 3 mies.');
  await p.click('.tp-waga-dodaj'); await p.waitForTimeout(100);
  await p.focus('#tp-pomiar-d'); await sprawdz('#tp-pomiar-kg', 'arkusz: pole masy (bez fokusu)', 'text'); await sprawdz('#tp-pomiar [data-odp="anuluj"]', 'arkusz: Anuluj');
  await p.fill('#tp-pomiar-kg', '68'); await sprawdz('#tp-pomiar-ok', 'arkusz: Dodaj'); await p.click('#tp-pomiar-ok'); await p.waitForTimeout(100);
  await sprawdz('.tp-waga-wiersz', 'dziennik: wiersz pomiaru');
  await p.click('.tp-waga-wiersz'); await p.waitForTimeout(100); await sprawdz('.tp-pomiar-usun', 'arkusz: Usuń'); await p.click('.tp-pomiar-usun'); await p.waitForTimeout(100);
  await sprawdz('#tp-toast-cofnij', 'pasek: Cofnij');
  await p.click('[data-akcja="anuluj"]'); await p.waitForTimeout(100);
  await p.click('.tp-okno-wstecz'); await p.waitForTimeout(150);
  await p.click('.tp-edytuj'); await p.waitForTimeout(150);
  await sprawdz('.tp-okno-wstecz', '‹ wróć'); await sprawdz('#tp-nazwisko', 'pole Nazwisko', 'text');
  await sprawdz('#tp-ur-d', 'data: dzień', 'text'); await sprawdz('#tp-ur-m', 'data: miesiąc'); await sprawdz('#tp-ur-r', 'data: rok', 'text');
  await sprawdz('[data-plec="m"]', 'płeć: Mężczyzna'); await sprawdz('[data-plec="k"]', 'płeć: Kobieta');
  await sprawdz('[data-akcja="anuluj"]', 'Anuluj');
  T((await p.evaluate(() => getComputedStyle(document.querySelector('[type=submit]')).cursor)) === 'not-allowed', 'Zapisz wyłączony: kursor „nie można”');
  await p.click('[data-plec="m"]'); await sprawdz('[type=submit]', 'Zapisz (aktywny)');
  // kredka zdjęcia: po najechaniu ciemnieje SAMA — żadnego tła, obwódki, cienia ani obrysu, ani przed, ani po
  const goly = () => p.evaluate(() => { const c = getComputedStyle(document.querySelector('.tp-zdj-kredka')); return [c.backgroundColor, c.borderStyle, c.boxShadow, c.outlineStyle].join('|') + '§' + c.color; });
  await p.mouse.move(2, 818); await p.waitForTimeout(60); const k0 = await goly();
  await sprawdz('.tp-zdj-kredka', 'kredka zdjęcia'); const k1 = await goly();
  T(k0.split('§')[0] === 'rgba(0, 0, 0, 0)|none|none|none' && k1.split('§')[0] === k0.split('§')[0], `kredka: bez tła/obwódki przed i po najechaniu (${k0} → ${k1})`);
  T(k0.split('§')[1] === 'rgb(174, 182, 195)' && k1.split('§')[1] === 'rgb(126, 136, 152)', `kredka: jasnoszara → lekko ciemniejsza (${k0.split('§')[1]} → ${k1.split('§')[1]})`);
  await p.click('.tp-zdj-kredka'); await p.waitForTimeout(100);
  await sprawdz('.tp-zdj-wybierz', 'okienko: Wybierz zdjęcie');
  await p.setInputFiles('.tp-zdj-plik', './dane/t-portret.jpg'); await p.waitForTimeout(400);
  await sprawdz('.tp-zdj-usun', 'Usuń profilowe');
  // Sprzęt — A Garaż · B Części · C Wyposażenie (5.12.2026)
  await p.click('[data-akcja="anuluj"]'); await p.waitForTimeout(150);
  await sprawdz('[data-sekcja="sprzet"]', 'kafel „Sprzęt”');
  await p.click('[data-sekcja="sprzet"]'); await p.waitForTimeout(350);
  await sprawdz('.sp-zak [data-zak="czesci"]', 'sprzęt: zakładka B (nieaktywna)'); await sprawdz('.sp-zak [data-zak="wyposazenie"]', 'sprzęt: zakładka C (nieaktywna)');
  await sprawdz('.sp-a-strz.prawo', 'sprzęt A: strzałka karuzeli'); await sprawdz('.sp-a-kropki [data-i="1"]', 'sprzęt A: kropka karuzeli');
  await sprawdz('.sp-a-kropki [data-i="2"]', 'sprzęt A: kropka z plusem („Dodaj rower”)');
  await sprawdz('.sp-a-karta.aktywna .sp-a-usun', 'sprzęt A: Usuń rower');
  { // karta drugiego roweru wystaje zza krawędzi toru — kursor na widoczny kawałek (nad strzałką), bez przewijania toru
    const s = '.sp-a-karta:not(.aktywna)';
    const xy = await p.evaluate((s) => { document.querySelector('.tp-okno-tresc').scrollTop = 0;   // najechanie na kropkę przewinęło treść — karta była ponad widokiem
      const k = document.querySelector(s).getBoundingClientRect(), t = document.querySelector('.sp-a-tor').getBoundingClientRect(); const l = Math.max(k.left, t.left), r = Math.min(k.right, t.right); return [(l + r) / 2, k.top + 40, r - l]; }, s);
    await p.mouse.move(2, 818); await p.waitForTimeout(60); const w0 = await wyglad(s); await p.mouse.move(xy[0], xy[1]); await p.waitForTimeout(400); const w1 = await wyglad(s);
    const pod = await p.evaluate(([x, y, s]) => { const e = document.elementFromPoint(x, y), k = document.querySelector(s); return `pod kursorem ${e ? e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] : '—'}, w karcie: ${!!(e && k && k.contains(e))}, krycie ${k && getComputedStyle(k).opacity}`; }, [xy[0], xy[1], s]);
    T(xy[2] > 6 && w0.split('§')[0] !== w1.split('§')[0] && w1.split('§')[1] === 'pointer', `sprzęt A: karta drugiego roweru (wystaje ${Math.round(xy[2])} px): zmiana po najechaniu, kursor ${w1.split('§')[1]}; ${pod}`);
  }
  { // okienko „Dodaj rower” na środku: nieczynne — kursor „niedostępne”, bez udawania reakcji
    await p.click('.sp-a-kropki [data-i="2"]'); await p.waitForTimeout(500);
    const s = '.sp-a-nowy .sp-a-dodaj'; await p.mouse.move(2, 818); await p.waitForTimeout(60); const w0 = await wyglad(s); await p.hover(s, { force: true }); await p.waitForTimeout(220); const w1 = await wyglad(s);
    T(w1.split('§')[1] === 'not-allowed' && w0.split('§')[0] === w1.split('§')[0], `sprzęt A: nieczynne „Dodaj rower” — kursor ${w1.split('§')[1]}, ${w0.split('§')[0] === w1.split('§')[0] ? 'bez zmiany wyglądu' : 'zmienia wygląd'}`);
    await p.click('.sp-a-kropki [data-i="0"]'); await p.waitForTimeout(500);
  }
  // kreator roweru (6.12.2026): wejście z rysunku na aktywnej karcie, wszystkie pola wyboru
  await sprawdz('.sp-a-karta.aktywna .sp-a-rys', 'sprzęt A: rysunek roweru („Dostosuj”)');
  await p.click('.sp-a-karta.aktywna .sp-a-rys'); await p.waitForTimeout(400);
  await p.evaluate(() => document.activeElement.blur());      // fokus po otwarciu stoi w nazwie — sprawdzamy najechanie, nie fokus
  await sprawdz('.rk-nazwa', 'kreator: nazwa', 'text'); await sprawdz('.rk-losuj', 'kreator: Losuj');
  await sprawdz('.rk-chip[data-zak="kolor"]', 'kreator: pigułka podsumowania'); await sprawdz('.rk-zak [data-zak="kola"]', 'kreator: zakładka Koła (nieaktywna)');
  await sprawdz('.rk-siatka [aria-checked="false"]', 'kreator: model ramy');
  { const s = '.rk-rodzaj [data-w="trenazer"]'; await p.mouse.move(2, 818); await p.waitForTimeout(60); const w0 = await wyglad(s); await p.hover(s); await p.waitForTimeout(220); const w1 = await wyglad(s);
    T(w1.split('§')[1] === 'not-allowed' && w0.split('§')[0] === w1.split('§')[0], `kreator: nieczynny Trenażer — kursor ${w1.split('§')[1]}, ${w0.split('§')[0] === w1.split('§')[0] ? 'bez zmiany wyglądu' : 'zmienia wygląd'}`); }
  await p.click('.rk-zak [data-zak="kola"]'); await p.waitForTimeout(250); await sprawdz('.rk-siatka.kola [aria-checked="false"]', 'kreator: koła');
  await p.click('.rk-zak [data-zak="kolor"]'); await p.waitForTimeout(250);
  await sprawdz('.rk-tryb [aria-checked="false"]', 'kreator: Wzór'); await sprawdz('.rk-barwa[aria-checked="false"]:not(.rk-wlasna)', 'kreator: barwa z palety');
  await sprawdz('.rk-wlasna', 'kreator: własny kolor'); await sprawdz('.rk-wyk [aria-checked="false"]', 'kreator: wykończenie');
  // 0,9 s po kliknięciu: straż przewijania kreatora cofa przez 0,8 s każde przewinięcie bez palca i kółka — także to,
  // którym Playwright podsuwa element pod kursor
  await p.click('.rk-tryb [data-w="wzor"]'); await p.waitForTimeout(900);
  await sprawdz('.rk-siatka.wzory [aria-checked="false"]', 'kreator: wzór'); await sprawdz('.rk-sloty [aria-checked="false"]', 'kreator: część wzoru');
  await p.click('.rk-sloty .rk-slot-napis'); await p.waitForTimeout(900); await sprawdz('.rk-paleta [data-w="brak"]', 'kreator: napis Brak');
  // okienko zapisu: „Nie” szare, „Tak, zapisz” niebieskie — także pod kursorem (reguła szarego najechania w okienku go nie łapie)
  await p.click('[type=submit]'); await p.waitForTimeout(250);
  await sprawdz('#tp-pyt-wyglad [data-odp="nie"]', 'okienko zapisu: Nie'); await sprawdz('#tp-pyt-wyglad [data-odp="tak"]', 'okienko zapisu: Tak, zapisz');
  { await p.hover('#tp-pyt-wyglad [data-odp="tak"]'); await p.waitForTimeout(220);
    const t = await p.evaluate(() => { const c = getComputedStyle(document.querySelector('#tp-pyt-wyglad [data-odp="tak"]')); return [c.backgroundColor, c.color].join(' / '); });
    T(t === 'rgb(34, 89, 200) / rgb(255, 255, 255)', `okienko zapisu: „Tak, zapisz” pod kursorem zostaje niebieskie (${t})`); }
  await p.click('#tp-pyt-wyglad [data-odp="nie"]'); await p.waitForTimeout(200);
  await p.click('[data-akcja="anuluj"]'); await p.waitForTimeout(300);
  await p.click('.sp-a-karta.aktywna .sp-a-usun'); await p.waitForTimeout(200);
  await sprawdz('#tp-pyt-rower [data-odp="nie"]', 'pytanie o rower: Nie'); await sprawdz('#tp-pyt-rower [data-odp="tak"]', 'pytanie o rower: Tak, usuń');
  await p.click('#tp-pyt-rower [data-odp="nie"]'); await p.waitForTimeout(200);
  await p.click('.sp-zak [data-zak="czesci"]'); await p.waitForTimeout(300);
  await sprawdz('.sp-rowery [data-i="1"]', 'sprzęt B: zakładka roweru (nieaktywna)');
  await sprawdz('.sp-tresc .sp-wiersz[data-cz="s-kas"]', 'sprzęt B: wiersz części');
  await p.click('.sp-tresc .sp-wiersz[data-cz="s-kas"]'); await p.waitForTimeout(350); await sprawdz('.sp-wiecej [data-akcja="wymien"][data-cz="s-kas"]', 'sprzęt B: Wymieniono');
  await p.click('.sp-wiecej [data-akcja="wymien"][data-cz="s-kas"]'); await p.waitForTimeout(200); await sprawdz('.sp-toast button', 'sprzęt B: Cofnij'); await p.click('.sp-toast button');
  await p.click('.sp-zak [data-zak="wyposazenie"]'); await p.waitForTimeout(300);
  await sprawdz('.sp-zak [data-zak="garaz"]', 'sprzęt: zakładka A (nieaktywna)'); await sprawdz('.sp-tresc .sp-wiersz[data-cz="z-kal"]', 'sprzęt C: wiersz wyposażenia');
  await c.close();
  // 3) sam dotyk: po stuknięciu nic się nie „przykleja”
  const d = await b.newContext({ ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 }, reducedMotion: 'reduce' });
  const q = await d.newPage(); await q.goto(U + '#pulpit'); await q.waitForTimeout(300);
  const tlo = () => q.evaluate(() => getComputedStyle(document.querySelector('.tp-bok-ja')).backgroundColor);
  const t0 = await tlo(); await q.tap('.tp-bok-ja'); await q.waitForTimeout(150); await q.keyboard.press('Escape'); await q.waitForTimeout(150);
  T(await tlo() === t0, `dotyk: pole profilu po stuknięciu wraca do wyglądu (${t0} → ${await tlo()})`);
  T(await q.evaluate(() => +getComputedStyle(document.querySelector('.tp-bok-ja-s')).opacity) > 0.5, 'dotyk: strzałka „otwórz” widoczna stale (bez kursora nie ma czego najechać)');
  await q.tap('.tp-bok-ja'); await q.tap('.tp-edytuj'); await q.waitForTimeout(100); await q.tap('.tp-zdj-kredka'); await q.waitForTimeout(150);
  const kd = await q.evaluate(() => { const c = getComputedStyle(document.querySelector('.tp-zdj-kredka')); return [c.color, c.backgroundColor, c.outlineStyle].join('|'); });
  T(kd === 'rgb(126, 136, 152)|rgba(0, 0, 0, 0)|none', `dotyk: kredka przy otwartym okienku ciemniejsza, dalej goła (${kd})`);
  await q.tap('.tp-zdj-kredka'); await q.waitForTimeout(250);
  const kz = await q.evaluate(() => { const c = getComputedStyle(document.querySelector('.tp-zdj-kredka')); return [c.color, c.backgroundColor, c.outlineStyle, document.querySelector('.tp-zdj-menu').hidden].join('|'); });
  T(kz === 'rgb(174, 182, 195)|rgba(0, 0, 0, 0)|none|true', `dotyk: po zamknięciu okienka kredka wraca do jasnej, nic się nie przykleja (${kz})`);
  await b.close(); console.log(`\n${ok} OK, ${zle} źle`);
})();
