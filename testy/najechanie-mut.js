// Każde klikalne pole w ramie strony i w mechanizmie profilu musi WIDOCZNIE zareagować na kursor.
const { chromium, devices } = require('playwright');
const fs = require('fs');
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };
(async () => {
  // 1) statycznie: żadna reguła najechania nie może zależeć od „(hover: hover)” — iPad z kursorem ma tam fałsz
  for (const f of ['style.css', 'wspolne/web.css']) {
    const css = fs.readFileSync('./mut3/' + f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const n = (css.match(/@media[^{]*\(hover:\s*hover\)/g) || []).length;
    T(n === 0, `${f}: reguł zależnych od (hover: hover): ${n}`);
  }
  const b = await chromium.launch();
  // 2) mysz: każde pole zmienia wygląd po najechaniu
  const c = await b.newContext({ viewport: { width: 1180, height: 820 }, reducedMotion: 'reduce' });
  const p = await c.newPage(); await p.goto('http://127.0.0.1:8704/#pulpit'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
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
  await p.click('.tp-edytuj'); await p.waitForTimeout(150);
  await sprawdz('.tp-okno-wstecz', '‹ wróć'); await sprawdz('#tp-nazwisko', 'pole Nazwisko', 'text');
  await sprawdz('[data-plec="m"]', 'płeć: Mężczyzna'); await sprawdz('[data-plec="k"]', 'płeć: Kobieta');
  await sprawdz('[data-akcja="anuluj"]', 'Anuluj');
  T((await p.evaluate(() => getComputedStyle(document.querySelector('[type=submit]')).cursor)) === 'not-allowed', 'Zapisz wyłączony: kursor „nie można”');
  await p.click('[data-plec="m"]'); await sprawdz('[type=submit]', 'Zapisz (aktywny)');
  await c.close();
  // 3) sam dotyk: po stuknięciu nic się nie „przykleja”
  const d = await b.newContext({ ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 }, reducedMotion: 'reduce' });
  const q = await d.newPage(); await q.goto('http://127.0.0.1:8704/#pulpit'); await q.waitForTimeout(300);
  const tlo = () => q.evaluate(() => getComputedStyle(document.querySelector('.tp-bok-ja')).backgroundColor);
  const t0 = await tlo(); await q.tap('.tp-bok-ja'); await q.waitForTimeout(150); await q.keyboard.press('Escape'); await q.waitForTimeout(150);
  T(await tlo() === t0, `dotyk: pole profilu po stuknięciu wraca do wyglądu (${t0} → ${await tlo()})`);
  T(await q.evaluate(() => +getComputedStyle(document.querySelector('.tp-bok-ja-s')).opacity) > 0.5, 'dotyk: strzałka „otwórz” widoczna stale (bez kursora nie ma czego najechać)');
  await b.close(); console.log(`\n${ok} OK, ${zle} źle`);
})();
