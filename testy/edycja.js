// Sonda edycji profilu: node edycja.js
const { chromium, devices } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8702/';
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };
const URZ_ALL = [
  ['Laptop 1440×900 (mysz)', { viewport: { width: 1440, height: 900 } }],
  ['iPad Fryderyka 1180×820 (dotyk)', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }],
  ['iPad pionowo 820×1180 (dotyk)', { ...devices['iPad Pro 11'], viewport: { width: 820, height: 1180 } }],
  ['iPhone 15 Pro 393 (dotyk)', devices['iPhone 15 Pro']],
  ['iPhone SE 1. gen 320 (dotyk)', devices['iPhone SE']],
];
const URZ = process.env.JEDNO ? URZ_ALL.slice(1, 2) : URZ_ALL;
(async () => {
  const b = await chromium.launch();
  for (const [nazwa, cfg] of URZ) {
    const przed = zle;
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce' });
    await c.route('**/*', (r) => new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort());
    const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    const klik = (s) => cfg.hasTouch ? p.tap(s) : p.click(s);
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    const S = () => p.evaluate(() => ({
      widok: document.getElementById('tp-profil').dataset.widokOkna, open: document.getElementById('tp-profil').open,
      inicjaly: [...document.querySelectorAll('[data-profil="inicjaly"]')].map((e) => e.textContent),
      pelne: document.querySelector('[data-profil="pelne"]').textContent, powitanie: document.querySelector('.tp-dzien h1')?.textContent,
      podglad: document.querySelector('[data-podglad]').textContent, zapiszOff: document.querySelector('[type=submit]').disabled,
      imie: document.getElementById('tp-imie').value, nazwisko: document.getElementById('tp-nazwisko').value,
      plec: document.querySelector('[data-plec][aria-checked="true"]')?.dataset.plec,
      bladI: document.getElementById('tp-imie-b').textContent, bladN: document.getElementById('tp-nazwisko-b').textContent,
      licznikI: document.getElementById('tp-imie-l').textContent, pelnyI: document.getElementById('tp-imie-l').classList.contains('pelny'),
      ls: localStorage.getItem('k2.profil'), sy: scrollY, fokus: document.activeElement.className || document.activeElement.id,
    }));
    let s = await S();
    T(s.inicjaly.length === 3 && s.inicjaly.every((x) => x === 'FM') && /, Fryderyk$/.test(s.powitanie), `${nazwa}: start — FM ×3 (pole w rogu, nagłówek okna, powiększenie), powitanie „${s.powitanie}”`);

    // otwarcie: widok profilu, „Edit” zaraz za tytułem
    await klik('.tp-bok-ja'); await p.waitForTimeout(150); s = await S();
    T(s.open && s.widok === 'profil' && s.pelne === 'Fryderyk Marszałek', `${nazwa}: okno otwiera się w widoku profilu`);
    const g = await p.evaluate(() => { const t = document.querySelector('#tp-profil-t').getBoundingClientRect(), e = document.querySelector('.tp-edytuj').getBoundingClientRect(), x = document.querySelector('.tp-okno-x').getBoundingClientRect(), cs = getComputedStyle(document.querySelector('.tp-edytuj'));
      const pl = document.querySelector('.tp-okno-plec').getBoundingClientRect();
      return { waski: innerWidth <= 480, podPlcia: e.top >= pl.bottom - 1 && Math.abs(e.left - t.left) < 2 && e.right < x.left, odTytulu: e.left - t.right, przedX: x.left - e.right, srodekE: e.top + e.height / 2, srodekT: t.top + t.height / 2, tlo: cs.backgroundColor, tekst: document.querySelector('.tp-edytuj').innerText.trim(), svg: !!document.querySelector('.tp-edytuj svg') }; });
    // od 12.11 (płeć pod imieniem): szeroko „Edit” tuż za imieniem w jednej linii; wąsko (≤ 480) pod płcią, równo z imieniem
    if (g.waski) T(g.podPlcia, `${nazwa}: wąsko „Edit” pod płcią, równo z imieniem`);
    else T(g.odTytulu >= 6 && g.odTytulu <= 14 && g.przedX > 0 && Math.abs(g.srodekE - g.srodekT) < 3, `${nazwa}: „Edit” tuż za tytułem (${g.odTytulu.toFixed(1)} px), przed ×, w jednej linii`);
    T(g.tekst === 'Edit' && g.svg && g.tlo === 'rgb(238, 241, 245)', `${nazwa}: kredka + „Edit”, jasnoszare tło (${g.tlo})`);

    // wejście w edycję
    await klik('.tp-edytuj'); await p.waitForTimeout(150); s = await S();
    T(s.widok === 'edycja' && s.open, `${nazwa}: Edit przełącza widok w TYM SAMYM oknie`);
    T(s.imie === 'Fryderyk' && s.nazwisko === 'Marszałek' && s.plec === 'n' && s.licznikI === '8/30' && s.zapiszOff, `${nazwa}: pola wypełnione, płeć „n”, licznik 8/30, Zapisz wyłączony bez zmian`);
    T(cfg.hasTouch ? s.fokus.includes('tp-okno-wstecz') : s.fokus === 'tp-imie', `${nazwa}: fokus ${cfg.hasTouch ? 'na „wróć” (bez klawiatury na ekranie)' : 'w polu imienia'} (${s.fokus})`);
    const wid = await p.evaluate(() => { const st = document.querySelector('.tp-okno-st').getBoundingClientRect(), o = document.getElementById('tp-profil').getBoundingClientRect(), z = document.querySelector('[type=submit]').getBoundingClientRect(); return { stopkaNaDole: Math.abs(st.bottom - o.bottom) < 1, zapiszWidac: z.bottom <= o.bottom && z.height >= 44 }; });
    T(wid.stopkaNaDole && wid.zapiszWidac, `${nazwa}: „Zapisz” na dole okna, 44 px wysokości`);

    // limit znaków i walidacja
    await p.fill('#tp-imie', 'A'.repeat(45)); s = await S();
    T(s.imie.length === 30 && s.licznikI === '30/30' && s.pelnyI, `${nazwa}: limit 30 znaków (wpisane 45 → ${s.imie.length})`);
    await p.fill('#tp-imie', ''); await p.click('[type=submit]', { force: true }).catch(() => {}); s = await S();
    T(s.bladI === 'Wpisz imię' && s.widok === 'edycja' && !s.ls, `${nazwa}: puste imię → „${s.bladI}”, nic nie zapisane`);
    await p.fill('#tp-imie', 'Jan2'); await p.click('[type=submit]'); s = await S();
    T(s.bladI === 'Dozwolone są tylko litery' && !s.ls, `${nazwa}: cyfra w imieniu odrzucona`);

    // płeć: dotknięcie zmienia wybór, położenie stałe
    const poz0 = await p.evaluate(() => [...document.querySelectorAll('[data-plec]')].map((b) => b.offsetLeft).join());
    await klik('[data-plec="k"]'); s = await S();
    const poz1 = await p.evaluate(() => [...document.querySelectorAll('[data-plec]')].map((b) => b.offsetLeft).join());
    const kol = await p.evaluate(() => [...document.querySelectorAll('[data-plec]')].map((b) => getComputedStyle(b).color + '|' + getComputedStyle(b).transform));
    T(s.plec === 'k' && poz0 === poz1 && kol[1].startsWith('rgb(18, 24, 38)|matrix(1.12') && kol[0].startsWith('rgb(166, 176, 191)|none') && kol[2].startsWith('rgb(166, 176, 191)|none'), `${nazwa}: Kobieta wybrana — ciemna i powiększona, reszta jasna; położenie bez zmian`);

    // poprawne dane: podgląd inicjałów na żywo, reszta strony jeszcze NIE zmieniona
    await p.fill('#tp-imie', '  łucja  '); await p.fill('#tp-nazwisko', 'żak-Nowak'); s = await S();
    T(s.podglad === 'ŁŻ' && s.inicjaly.every((x) => x === 'FM') && !s.zapiszOff, `${nazwa}: podgląd „${s.podglad}” na żywo, strona dalej FM do zapisu`);
    const sy0 = s.sy;
    await klik('[type=submit]'); await p.waitForTimeout(150); s = await S();
    const zap = JSON.parse(s.ls || '{}');
    T(s.widok === 'profil' && s.pelne === 'łucja żak-Nowak' && s.inicjaly.every((x) => x === 'ŁŻ'), `${nazwa}: po Zapisz — widok profilu, „${s.pelne}”, inicjały ŁŻ wszędzie (${s.inicjaly})`);
    T(/, łucja$/.test(s.powitanie) && s.sy === sy0, `${nazwa}: powitanie na pulpicie „${s.powitanie}” bez przeładowania i bez przewinięcia`);
    T(zap.imie === 'łucja' && zap.nazwisko === 'żak-Nowak' && zap.plec === 'k', `${nazwa}: zapis: imię, nazwisko i płeć naraz (${s.ls && s.ls.slice(0, 70)})`);

    // Anuluj nie zapisuje
    await klik('.tp-edytuj'); await p.fill('#tp-imie', 'Zmiana'); await klik('[data-plec="m"]'); await klik('[data-akcja="anuluj"]'); s = await S();
    T(s.widok === 'profil' && s.pelne === 'łucja żak-Nowak' && JSON.parse(s.ls).plec === 'k', `${nazwa}: Anuluj — nic się nie zmienia`);
    await klik('.tp-edytuj'); s = await S();
    T(s.imie === 'łucja' && s.plec === 'k', `${nazwa}: ponowna edycja startuje od zapisanego, nie od porzuconego`);
    // Esc w edycji cofa do profilu, drugi Esc zamyka
    await p.keyboard.press('Escape'); s = await S(); T(s.open && s.widok === 'profil', `${nazwa}: Esc w edycji → profil`);
    await p.keyboard.press('Escape'); s = await S(); T(!s.open, `${nazwa}: drugi Esc zamyka okno`);
    // tło z niezapisanymi zmianami nie zamyka
    await klik('.tp-bok-ja'); await klik('.tp-edytuj'); await p.fill('#tp-nazwisko', 'Inne'); await p.mouse.click(3, 3); s = await S();
    T(s.open && s.widok === 'edycja' && s.nazwisko === 'Inne', `${nazwa}: stuknięcie w tło przy niezapisanych zmianach nie kasuje wpisanego`);
    await klik('.tp-okno-x'); s = await S(); T(!s.open && JSON.parse(s.ls).nazwisko === 'żak-Nowak', `${nazwa}: × zamyka, niezapisane przepada`);
    await klik('.tp-bok-ja'); s = await S(); T(s.widok === 'profil', `${nazwa}: ponowne otwarcie zaczyna od profilu`);
    await klik('.tp-okno-x');

    // klawiatura: strzałki w płci
    await klik('.tp-bok-ja'); await klik('.tp-edytuj'); await p.focus('[data-plec="k"]'); await p.keyboard.press('ArrowRight'); s = await S();
    T(s.plec === 'n', `${nazwa}: strzałka w prawo → Niezdefiniowana`);
    await klik('.tp-okno-x');

    // trwałość po przeładowaniu
    await p.reload(); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); s = await S();
    T(s.inicjaly.every((x) => x === 'ŁŻ') && /, łucja$/.test(s.powitanie), `${nazwa}: po przeładowaniu dalej ŁŻ i „łucja”`);

    // druga karta tej samej przeglądarki aktualizuje się sama
    const p2 = await c.newPage(); await p2.goto(U + '#pulpit'); await p2.waitForTimeout(300);
    await p.evaluate(() => P.zapisz({ imie: 'Henryk', nazwisko: 'Marszałek', plec: 'm' })); await p2.waitForTimeout(200);
    const s2 = await p2.evaluate(() => ({ i: [...document.querySelectorAll('[data-profil="inicjaly"]')].map((e) => e.textContent), h: document.querySelector('.tp-dzien h1').textContent }));
    T(s2.i.every((x) => x === 'HM') && /, Henryk$/.test(s2.h), `${nazwa}: druga karta przełącza się sama (${s2.i}, „${s2.h}”)`);
    await p2.close();

    // tryb prywatny: zapis do schowka zabroniony
    await p.evaluate(() => { localStorage.removeItem('k2.profil'); Storage.prototype.setItem = () => { throw new Error('QuotaExceeded'); }; });
    await klik('.tp-bok-ja'); await klik('.tp-edytuj'); await p.fill('#tp-imie', 'Ola'); await klik('[type=submit]'); await p.waitForTimeout(100); s = await S();
    const uw = await p.evaluate(() => getComputedStyle(document.querySelector('.tp-okno-uwaga'), '::after').content);
    T(s.inicjaly.every((x) => x === 'OM') && /Nie udało się zapisać na stałe/.test(uw), `${nazwa}: bez schowka zmiana działa do zamknięcia karty i strona to mówi`);
    T(bl.length === 0, `${nazwa}: błędy JS ${bl.join(' ')}`);
    console.log((zle === przed ? '✓ ' : '✗ ') + nazwa);
    await c.close();
  }
  await b.close(); console.log(`\n${ok} OK, ${zle} źle`);
})();
