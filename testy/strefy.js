// Sonda: lista sekcji bez podpisów + „Strefy treningowe” z podzakładkami Tętno / Moc. U=adres, JEDNO=1
const { chromium, devices } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8702/';
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };
const URZ_ALL = [['iPad 1180 (dotyk)', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }], ['Laptop 1440 (mysz)', { viewport: { width: 1440, height: 900 } }], ['iPhone 15 Pro (dotyk)', devices['iPhone 15 Pro']], ['iPhone SE 320 (dotyk)', devices['iPhone SE']]];
const URZ = process.env.JEDNO ? URZ_ALL.slice(0, 1) : URZ_ALL;
(async () => { const b = await chromium.launch();
  for (const [nazwa, cfg] of URZ) { const przed = zle;
    const c = await b.newContext({ ...cfg, reducedMotion: 'reduce', locale: 'pl-PL' }); const p = await c.newPage(); const bl = []; p.on('pageerror', (e) => bl.push(String(e)));
    const klik = (s) => cfg.hasTouch ? p.tap(s) : p.click(s); const punkt = (x, y) => cfg.hasTouch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
    await p.goto(U + '#pulpit'); await p.evaluate(() => localStorage.setItem('k2.profil', JSON.stringify({ wersja: 1, imie: 'Fryderyk', nazwisko: 'Marszałek', plec: 'm', zdjecie: null, urodziny: '2010-08-22', wzrost: 178, talia: 76, cialoData: '2026-11-07', masy: [{ d: '2026-11-07', kg: 68.5 }] })));
    await p.reload(); await p.evaluate(() => document.fonts.ready);
    const S = () => p.evaluate(() => { const q = (s) => document.querySelector(s), wid = (e) => !!e && e.getClientRects().length > 0 && !e.closest('[hidden]');
      const t = [...document.querySelectorAll('.tp-podzakladki [role="tab"]')], pasek = q('.tp-podzakladki-pasek').getBoundingClientRect();
      const akt = t.find((x) => x.getAttribute('aria-selected') === 'true'), ar = akt && akt.getBoundingClientRect(), sp = akt && akt.querySelector('span').getBoundingClientRect(), ik = akt && akt.querySelector('i').getBoundingClientRect();
      return { widok: q('#tp-profil').dataset.widokOkna, open: q('#tp-profil').open, tytul: q('#tp-tyt-widoku').textContent, wstecz: wid(q('.tp-okno-wstecz')), stopka: wid(q('.tp-okno-st')), zapiszOff: q('[type=submit]').disabled,
        wiersze: [...document.querySelectorAll('.tp-sekcja')].map((w) => w.innerText.trim()), podpisy: document.querySelectorAll('.tp-sekcja-t small, [data-sekcja-opis]').length,
        ikony: document.querySelectorAll('.tp-sekcja .tp-sekcja-ik i').length, kreski: [...document.querySelectorAll('.tp-sekcje li')].map((li) => getComputedStyle(li).borderTopStyle),
        taby: t.map((x) => x.innerText.trim()), akt: akt && akt.dataset.strefy, ikonyTab: t.map((x) => !!x.querySelector('i')),
        panele: [...document.querySelectorAll('.tp-strefy-panel')].map((x) => wid(x)), fokus: document.activeElement.dataset.strefy || document.activeElement.id,
        pasekPod: !!ar && Math.abs(pasek.bottom - ar.bottom) < 3 && pasek.left <= ik.left && pasek.right >= sp.right && pasek.width < ar.width, pasekW: pasek.width,
        role: t.every((x) => x.getAttribute('aria-controls') && document.getElementById(x.getAttribute('aria-controls'))?.getAttribute('role') === 'tabpanel'),
        przewijanie: q('.tp-okno-tresc').scrollWidth - q('.tp-okno-tresc').clientWidth }; });
    await klik('.tp-bok-ja'); await p.waitForTimeout(100); let s = await S();
    T(JSON.stringify(s.wiersze) === JSON.stringify(['Budowa ciała', 'Strefy treningowe']) && s.podpisy === 0 && s.ikony === 2, `${nazwa}: lista — „${s.wiersze.join(' / ')}”, bez podpisów pod nazwą, z ikonami`);
    T(s.kreski[0] === 'none' && s.kreski[1] === 'solid', `${nazwa}: kreska między wierszami (${s.kreski})`);
    await klik('[data-sekcja="strefy"]'); await p.waitForTimeout(120); s = await S();
    T(s.widok === 'strefy' && s.tytul === 'Strefy treningowe' && s.wstecz && s.stopka && s.zapiszOff, `${nazwa}: widok sekcji — tytuł, ‹, stopka, „Zapisz” wyłączone`);
    T(JSON.stringify(s.taby) === JSON.stringify(['Tętno', 'Moc']) && s.ikonyTab.every(Boolean) && s.role, `${nazwa}: podzakładki „${s.taby.join(' · ')}” z ikonami i panelami`);
    T(s.akt === 'tetno' && s.panele[0] && !s.panele[1] && s.pasekPod, `${nazwa}: domyślnie Tętno, jego panel widoczny, pasek pod napisem (${Math.round(s.pasekW)} px)`);
    await klik('[data-strefy="moc"]'); await p.waitForTimeout(60); s = await S();
    T(s.akt === 'moc' && !s.panele[0] && s.panele[1] && s.pasekPod && s.widok === 'strefy' && s.zapiszOff, `${nazwa}: Moc — panel przełączony, pasek przesunięty pod „Moc”`);
    await klik('[data-strefy="tetno"]'); await p.waitForTimeout(60); s = await S(); T(s.akt === 'tetno' && s.panele[0] && s.pasekPod, `${nazwa}: z powrotem Tętno`);
    if (!cfg.hasTouch) { await p.focus('[data-strefy="tetno"]'); await p.keyboard.press('ArrowRight'); s = await S(); T(s.akt === 'moc' && s.fokus === 'moc', `${nazwa}: → przełącza na Moc z fokusem`);
      await p.keyboard.press('ArrowRight'); s = await S(); T(s.akt === 'tetno', `${nazwa}: → z ostatniej wraca na pierwszą`);
      await p.keyboard.press('Escape'); await p.waitForTimeout(60); s = await S(); T(s.open && s.widok === 'profil', `${nazwa}: Esc wraca do profilu`); await klik('[data-sekcja="strefy"]'); }
    // zmiana szerokości: pasek dalej pod aktywnym napisem
    await klik('[data-strefy="moc"]'); const vp = p.viewportSize(); await p.setViewportSize({ width: Math.max(320, vp.width - 200), height: vp.height }); await p.waitForTimeout(150); s = await S();
    T(s.pasekPod, `${nazwa}: po zmianie szerokości pasek dalej pod „Moc”`); await p.setViewportSize(vp); await p.waitForTimeout(100);
    // tło bez zmian zamyka; ‹ i Anuluj wracają do profilu
    await klik('.tp-okno-wstecz'); s = await S(); T(s.widok === 'profil', `${nazwa}: ‹ → profil`);
    await klik('[data-sekcja="strefy"]'); s = await S(); T(s.akt === 'moc', `${nazwa}: wybrana podzakładka pamiętana w obrębie wizyty na stronie`);
    await klik('[data-akcja="anuluj"]'); s = await S(); T(s.widok === 'profil', `${nazwa}: Anuluj → profil`);
    await klik('[data-sekcja="strefy"]'); const r = await p.evaluate(() => { const r = document.getElementById('tp-profil').getBoundingClientRect(); return { x: Math.max(3, r.left - 30), y: Math.max(3, r.top - 20) }; });
    await punkt(r.x, r.y); await p.waitForTimeout(80); s = await S(); T(!s.open, `${nazwa}: bez zmian tło zamyka okno`);
    // Budowa ciała dalej działa
    await klik('.tp-bok-ja'); await klik('[data-sekcja="cialo"]'); s = await S(); T(s.widok === 'cialo' && s.tytul === 'Budowa ciała', `${nazwa}: Budowa ciała otwiera się jak dotąd`);
    T(s.przewijanie <= 0 && bl.length === 0, `${nazwa}: bez przewijania w bok, błędy JS ${bl.join(' ')}`);
    console.log((zle === przed ? '✓ ' : '✗ ') + nazwa); await c.close(); }
  await b.close(); console.log(`\n${ok} OK, ${zle} źle`); })();
