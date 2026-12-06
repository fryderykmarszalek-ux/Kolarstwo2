// Sonda: kreator roweru „Dostosuj rower” (6.12.2026, projekt docs/kreator-roweru.md). U=adres, JEDNO=1 (tylko iPad kursorem),
// URZ=SE (urządzenia z tym w nazwie), BEZ_MIARY=1 (bez przeglądu szerokości), KAT=katalog źródeł dla kontroli w Node.
// Sprawdza: wejście z rysunku na aktywnej karcie (trenażer i „Dodaj rower” nieczynne), widok-dziecko Sprzętu (tytuł, „Zapisz”
// wyłączone bez zmian i znów wyłączone po powrocie do stanu wyjściowego, ‹ / Anuluj / Esc wracają do Garażu bez zapisu),
// podział Szosa · Trenażer, 10 ram i 10 kół z danych, pigułki podsumowania (przełączają zakładkę), kolor jednolity i wzory
// z częściami, pamięć barw wzoru i barwy jednolitej, wykończenie, nazwę (licznik, 30 znaków, błąd po wyjściu z pola i znika na
// żywo, „Zapisz” z błędem nie zapisuje), nazwę na rurze dolnej, Losuj (nazwa zostaje), klawiaturę (strzałki w siatce i zakładkach),
// zapis do k2.rowery, Garaż i zakładki B po zapisie, przeładowanie, zepsuty zapis.
// Od 6.12.2026 (druga runda): dwie czasówki z kokpitem TT (kokpit żadnej ramy nie wchodzi w przednią oponę — liczone
// w Node), napis na ramie (pigułka „Napis”: Auto, Brak, barwa; zapis i zepsuty zapis), odświeżanie panelu w miejscu
// (paleta nie jest przebudowywana), straż przewijania z emulacją skoku Safari (skok w trakcie kliknięcia i po nim — wraca;
// kółko myszy i pigułka podsumowania przewijają normalnie), znacznik „Niezapisane zmiany” w stopce oraz okienko
// „Zapisać nowy wygląd?” (Teraz → Nowy, ostrzeżenie; Nie, Esc i dotknięcie obok zostawiają szkic, Tak zapisuje).
// Przegląd szerokości 320–1400 przy wysokości 820 i 568, trzy zakładki i pigułka „Napis”: nic poza oknem, żaden tekst
// nie ucięty; okienko zapisu mieści się w oknie przeglądarki.
const { chromium, devices } = require('playwright');
const KAT = process.env.KAT || '/home/user/kolarstwo2';     // katalog źródeł do kontroli w Node (mutacje: testy/mut/<nazwa>)
const S = require(`${KAT}/wspolne/sprzet.js`); require(`${KAT}/wspolne/rower-wyglad.js`);
const U = process.env.U || 'http://127.0.0.1:8702/';
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };

const SUP = S.PRZYKLAD.rowery[0], W0 = S.wygladRoweru(SUP);
const RAMA2 = S.RAMY.find((r) => r.id !== W0.rama), KOLA2 = S.KOLA.find((k) => k.id !== W0.kola);
const BARWA = S.PALETA.find((b) => !W0.kolor.barwy.includes(b.hex) && b.nazwa !== 'Czerwień'), BARWA2 = S.PALETA.find((b) => b.hex !== BARWA.hex && !W0.kolor.barwy.includes(b.hex));
const WZ = S.WZORY.find((w) => w.czesci.length === 2), WZ3 = S.WZORY.find((w) => w.czesci.length === 3);
const AUTO = S.jasnosc(BARWA.hex) > 0.42 ? '#121826' : '#FFFFFF';     // napis „auto” na ramie w barwie BARWA

// ── kokpit żadnej ramy nie wchodzi w przednią oponę (Pościg z baranem na kole 650c wchodził — zgłoszenie z 6.12.2026) ──
(() => {
  const u = SUP.ustawienie, kol = [];
  S.RAMY.forEach((rm) => {
    const P = S.geometriaRamy(rm, u).P, B = P.kier, A = (dx, dy) => [B[0] + dx, B[1] + dy];
    const punkty = rm.styl.kokpit ? [A(-18, 0), A(58, 0), A(114, -32), A(122, -64), P.ext0, P.ext1, P.ext2, P.pad]
      : [A(42, 0), A(88, -58), A(86, -98), A(62, -124), A(22, -122), A(-14, -114), A(98, 18), A(92, -8), A(78, -112)];
    const min = Math.min(...punkty.map((q) => Math.hypot(q[0] - P.przod[0], q[1] - P.przod[1]) - P.RP));
    if (min < 5) kol.push(`${rm.id} ${min.toFixed(1)} mm`);
  });
  T(!kol.length, `kokpit w przedniej oponie (odstęp < 5 mm): ${kol.join(', ')}`);
  const tt = S.RAMY.filter((r) => r.styl.kokpit).map((r) => `${r.id}/${r.cecha}`).join(',');
  T(tt === 'poscig/Czasówka,klinga/Triathlon' && !S.RAMY.some((r) => r.id === 'kratownica'), `dwie czasówki zamiast Kratownicy (${tt})`);
  const r = { ...SUP, wyglad: { rama: 'poscig' } }, svg = S.rysuj(r, { id: 't' }).svg;
  T(svg.includes('rk-kokpit-tt') && !S.rysuj({ ...SUP, wyglad: { rama: 'strzala' } }, { id: 't' }).svg.includes('rk-kokpit-tt'), 'kokpit TT tylko na czasówkach');
  const n = (x) => S.normujWyglad({ napis: x }, SUP).napis;
  T(n(undefined) === 'auto' && n('brak') === 'brak' && n('#ffd21f') === '#FFD21F' && n('zly') === 'auto' && n(7) === 'auto', 'napis w zapisie: auto, brak, barwa, zepsuty → auto');
})();

const URZ_ALL = [['iPad 1180 (kursor)', { viewport: { width: 1180, height: 820 } }], ['iPad 1180 (dotyk)', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }],
  ['iPhone 15 Pro', devices['iPhone 15 Pro']], ['iPhone SE', devices['iPhone SE']]];
const URZ = process.env.JEDNO ? URZ_ALL.slice(0, 1) : process.env.URZ ? URZ_ALL.filter(([n]) => n.includes(process.env.URZ)) : URZ_ALL;

const STAN = () => {
  const q = (s) => document.querySelector(s), qa = (s) => [...document.querySelectorAll(s)], zazn = (s) => { const b = q(`${s} [aria-checked="true"]`); return b ? b.dataset.w : null; };
  const n = q('#rk-nazwa'), napis = q('.rk-rys .rk-napis');
  return {
    widok: q('#tp-profil').dataset.widokOkna, otwarte: q('#tp-profil').open, tytul: q('#tp-tyt-widoku').textContent,
    zapiszOff: q('[type=submit]').disabled, form: q('[type=submit]').getAttribute('form'),
    nazwa: n && n.value, licznik: q('.rk-licznik') && q('.rk-licznik').textContent, blad: q('.rk-blad') && q('.rk-blad').textContent, zly: n && n.getAttribute('aria-invalid'),
    napis: napis ? napis.textContent : null, napisBarwa: napis ? napis.getAttribute('fill') : null,
    nagl: (document.querySelectorAll('.rk-nagl')[document.querySelector('.rk-siatka.wzory') ? 1 : 0] || {}).textContent,
    szkic: getComputedStyle(q('.tp-okno-szkic')).display !== 'none',
    pw: q('#tp-pyt-wyglad').open, pwTekst: q('#tp-pyt-wyglad .tp-pw-ost').textContent, pwRys: qa('#tp-pyt-wyglad .tp-pw-rys svg').length,
    pwNazwy: qa('#tp-pyt-wyglad [data-pw-n]').map((e) => e.textContent).join(' → '),
    rodzaj: zazn('.rk-rodzaj'), trenazer: q('.rk-rodzaj [data-w="trenazer"]') && q('.rk-rodzaj [data-w="trenazer"]').getAttribute('aria-disabled'),
    zak: (qa('.rk-zak [role=tab]').find((b) => b.getAttribute('aria-selected') === 'true') || {}).dataset?.zak,
    panel: q('#rk-panel') && q('#rk-panel').getAttribute('aria-labelledby'),
    ramy: qa('.rk-siatka:not(.kola):not(.wzory) .rk-opcja').length, rama: zazn('.rk-siatka:not(.kola):not(.wzory)'),
    kola: qa('.rk-siatka.kola .rk-opcja').length, kolo: zazn('.rk-siatka.kola'),
    tryb: zazn('.rk-tryb'), wzory: qa('.rk-siatka.wzory .rk-opcja').length, wzor: zazn('.rk-siatka.wzory'),
    sloty: qa('.rk-sloty [role=radio]').map((b) => `${b.textContent}:${b.getAttribute('aria-checked')}:${getComputedStyle(b.querySelector('.rk-slot-kolko')).backgroundColor}`),
    paleta: qa('.rk-paleta [role=radio]').length, barwa: zazn('.rk-paleta'), wyk: zazn('.rk-wyk'),
    chipy: qa('.rk-chip').map((c) => c.textContent).join(' | '),
    fokus: document.activeElement ? (document.activeElement.id || document.activeElement.className || document.activeElement.tagName) : null,
    zapis: localStorage.getItem('k2.rowery'),
  };
};
const rgb = (hex) => `rgb(${parseInt(hex.slice(1, 3), 16)}, ${parseInt(hex.slice(3, 5), 16)}, ${parseInt(hex.slice(5, 7), 16)})`;

const UKLAD = () => {
  const tr = document.querySelector('.tp-okno-tresc'), R = tr.getBoundingClientRect(), k = document.querySelector('.rk');
  const out = { przewija: tr.scrollWidth > tr.clientWidth + 1 || document.documentElement.scrollWidth > document.documentElement.clientWidth, wylewa: [], uciete: [] };
  if (!k) { out.brak = true; return out; }
  const widoczny = (e) => { if (!e.getClientRects().length) return false; for (let x = e; x && x !== k.parentElement; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.visibility === 'hidden' || cs.display === 'none') return false; } return true; };
  const nazwa = (e) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]}`;
  k.querySelectorAll('*').forEach((e) => {
    if (e.ownerSVGElement || e.tagName === 'INPUT' && e.type === 'color' || !widoczny(e)) return;
    const r = e.getBoundingClientRect(); if (!r.width) return;
    if (r.left < R.left - 0.5 || r.right > R.right + 0.5) out.wylewa.push(`${nazwa(e)} ${Math.round(r.left)}–${Math.round(r.right)} (okno ${Math.round(R.left)}–${Math.round(R.right)})`);
  });
  // bez tolerancji: wystarczy 1 px nadmiaru, żeby przeglądarka postawiła wielokropek („Meta…” na iPhonie SE)
  k.querySelectorAll('*').forEach((e) => { if (widoczny(e) && getComputedStyle(e).textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth) out.uciete.push(`${nazwa(e)} „${e.textContent}”`); });
  // nazwa w polu: domyślna („Superior Road X3”) musi mieścić się w całości — dłuższa przewija się w polu, jak w każdym polu tekstowym
  const n = document.querySelector('#rk-nazwa'); if (n && n.scrollWidth > n.clientWidth) out.uciete.push(`nazwa w polu „${n.value}” ${n.scrollWidth} > ${n.clientWidth}`);
  // napisy w kafelkach i pigułkach: zakres tekstu w pudełku (nic nie wystaje ani nie zawija się poza nie)
  k.querySelectorAll('.rk-opcja-t b, .rk-opcja-t small, .rk-chip span, .rk-seg span, .rk-sloty span, .rk-zak span, .rk-rodzaj-n, .rk-nagl, .rk-etykieta').forEach((e) => {
    if (!widoczny(e)) return; const box = e.closest('.rk-opcja, .rk-chip, .rk-seg button, .rk-sloty button, .rk-zak button, .rk-rodzaj button, .rk-panel, .rk-scena'); if (!box) return;
    const rg = document.createRange(); rg.selectNodeContents(e); const r = rg.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (r.width && (r.left < b.left - 0.5 || r.right > b.right + 0.5 || r.bottom > b.bottom + 0.5)) out.uciete.push(`${nazwa(e)} „${e.textContent}” poza ${nazwa(box)}`);
  });
  return out;
};

(async () => { const b = await chromium.launch();
  for (const [nazwa, cfg] of URZ) { const przed = zle, mysz = !cfg.hasTouch;
    const c = await b.newContext({ ...cfg, locale: 'pl-PL', reducedMotion: 'reduce' }); const p = await c.newPage(); const bl = [];
    p.on('pageerror', (e) => bl.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') bl.push(m.text()); });
    await p.clock.setFixedTime(new Date(2026, 11, 6, 12, 0, 0));
    const klik = (s, o) => (mysz ? p.click(s, o) : p.tap(s, o));
    const ev = (f, a) => p.evaluate(f, a), st = () => ev(STAN);
    const doSprzetu = async () => { await klik('.tp-bok-ja'); await p.waitForTimeout(250); await klik('[data-sekcja="sprzet"]'); await p.waitForTimeout(400); };
    const doKreatora = async () => { await klik('.sp-a-karta.aktywna .sp-a-rys'); await p.waitForTimeout(350); };
    const karta = () => ev(() => { const k = document.querySelector('.sp-a-karta.aktywna'), r = k.querySelector('.sp-a-rys'), t = k.querySelector('.rk-napis');
      return { rower: k.dataset.rower, aria: k.getAttribute('aria-label'), rys: r.tagName + ':' + r.getAttribute('aria-label') + ':' + r.tabIndex, dost: k.querySelector('.sp-a-dost').textContent, napis: t ? t.textContent : null,
        b: [...document.querySelectorAll('.sp-rowery button')].map((x) => x.textContent).join(',') }; });
    await p.goto(U + '#pulpit'); await ev(() => document.fonts.ready); await doSprzetu();

    // ── wejście: rysunek na aktywnej karcie ──
    let k = await karta();
    T(k.rys === `BUTTON:Dostosuj rower · ${SUP.nazwa}:0` && k.dost === 'Dostosuj', `${nazwa}: rysunek aktywnej karty to przycisk „Dostosuj” (${k.rys}, ${k.dost})`);
    T(k.napis === SUP.nazwa.toLocaleUpperCase('pl'), `${nazwa}: nazwa na rurze dolnej w Garażu (${k.napis})`);
    const tr = await ev(() => { const x = document.querySelector('.sp-a-karta[data-rower="trek"] .sp-a-rys'); return x.getAttribute('aria-disabled') === 'true' && x.querySelector('.sp-a-dost [class*="lock-simple"]') ? 'ok' : 'x'; });
    T(tr === 'ok', `${nazwa}: karta trenażera — „Dostosuj” nieczynne z kłódką`);
    await klik('.sp-a-kropki [data-i="1"]'); await p.waitForTimeout(500);
    await klik('.sp-a-karta.aktywna .sp-a-rys', { force: true }); await p.waitForTimeout(300);    // aria-disabled — Playwright bez force nie kliknie
    T((await st()).widok === 'sprzet', `${nazwa}: dotknięcie nieczynnego „Dostosuj” na trenażerze nic nie otwiera`);
    await klik('.sp-a-kropki [data-i="2"]'); await p.waitForTimeout(500);
    T(await ev(() => document.querySelector('.sp-a-nowy .sp-a-dodaj').getAttribute('aria-disabled')) === 'true', `${nazwa}: „Dodaj rower” nadal nieczynne`);
    await klik('.sp-a-kropki [data-i="0"]'); await p.waitForTimeout(500);
    // karta nieaktywna: dotknięcie rysunku tylko ją wybiera, nie otwiera kreatora
    T(await ev(() => document.querySelector('.sp-a-karta:not(.aktywna) .sp-a-rys').tabIndex) === -1, `${nazwa}: rysunek nieaktywnej karty poza Tab`);

    // ── otwarcie ──
    await doKreatora(); let s = await st();
    T(s.widok === 'rower' && s.tytul === 'Dostosuj rower' && s.form === 'tp-rower-form' && s.zapiszOff, `${nazwa}: widok kreatora (${s.widok}, „${s.tytul}”, form ${s.form}, Zapisz ${s.zapiszOff ? 'wył.' : 'WŁ.'})`);
    T(s.fokus === (mysz ? 'rk-nazwa' : 'tp-okno-wstecz'), `${nazwa}: fokus po otwarciu ${s.fokus} (${mysz ? 'nazwa' : 'wróć — bez klawiatury ekranowej'})`);
    T(s.nazwa === SUP.nazwa && s.licznik === `${[...SUP.nazwa].length}/30` && s.napis === SUP.nazwa.toLocaleUpperCase('pl'), `${nazwa}: nazwa, licznik, napis na rurze (${s.nazwa}, ${s.licznik}, ${s.napis})`);
    T(s.rodzaj === 'szosa' && s.trenazer === 'true', `${nazwa}: Szosa wybrana, Trenażer nieczynny (${s.rodzaj}, ${s.trenazer})`);
    T(s.zak === 'rama' && s.panel === 'rk-zak-rama' && s.ramy === S.RAMY.length && S.RAMY.length === 10 && s.rama === W0.rama, `${nazwa}: zakładka Rama, ${s.ramy} ram, wybrana ${s.rama}`);
    T(s.chipy === `${S.rama(W0.rama).nazwa} | ${S.zestaw(W0.kola).nazwa} | ${S.nazwaBarwy(W0.kolor.barwy[0])}`, `${nazwa}: pigułki podsumowania (${s.chipy})`);
    const miniatury = await ev(() => [...document.querySelectorAll('.rk-siatka .rk-opcja-rys svg')].length);
    T(miniatury === 10, `${nazwa}: miniatury ram (${miniatury})`);

    // trenażer nieczynny
    await klik('.rk-rodzaj [data-w="trenazer"]', { force: true }); s = await st();
    T(s.rodzaj === 'szosa' && s.zapiszOff, `${nazwa}: dotknięcie Trenażera nic nie zmienia`);

    // rama → Zapisz czynne; powrót do wyjściowej → znów wyłączone
    await klik(`.rk-siatka [data-w="${RAMA2.id}"]`); s = await st();
    T(s.rama === RAMA2.id && !s.zapiszOff && s.chipy.startsWith(RAMA2.nazwa), `${nazwa}: wybór ramy ${RAMA2.id} (${s.rama}, Zapisz ${s.zapiszOff ? 'wył.' : 'wł.'}, ${s.chipy})`);
    await klik(`.rk-siatka [data-w="${W0.rama}"]`); s = await st();
    T(s.rama === W0.rama && s.zapiszOff, `${nazwa}: powrót do ramy wyjściowej wyłącza „Zapisz”`);

    // klawiatura (tylko kursorem)
    if (mysz) {
      await p.focus(`.rk-siatka [data-w="${W0.rama}"]`); await p.keyboard.press('ArrowRight'); s = await st();
      const nast = S.RAMY[(S.RAMY.findIndex((r) => r.id === W0.rama) + 1) % S.RAMY.length].id;
      T(s.rama === nast && await ev(() => document.activeElement.dataset.w) === nast, `${nazwa}: strzałka w siatce ram → ${nast} (${s.rama})`);
      await p.keyboard.press('ArrowLeft'); T((await st()).rama === W0.rama, `${nazwa}: strzałka w lewo wraca`);
      await p.focus('.rk-zak [data-zak="rama"]'); await p.keyboard.press('ArrowRight'); s = await st();
      T(s.zak === 'kola' && s.fokus === 'rk-zak-kola', `${nazwa}: strzałka w zakładkach → Koła (${s.zak}, fokus ${s.fokus})`);
      await p.keyboard.press('ArrowLeft');
    }

    // koła
    await klik('.rk-chip[data-zak="kola"]'); await p.waitForTimeout(150); s = await st();
    T(s.zak === 'kola' && s.kola === 10 && s.kolo === W0.kola, `${nazwa}: pigułka „Koła” przełącza zakładkę (${s.zak}, ${s.kola} zestawów, ${s.kolo})`);
    await klik(`.rk-siatka.kola [data-w="${KOLA2.id}"]`); s = await st();
    T(s.kolo === KOLA2.id && s.chipy.includes(KOLA2.nazwa) && !s.zapiszOff, `${nazwa}: wybór kół ${KOLA2.id} (${s.chipy})`);

    // kolor jednolity
    await klik('.rk-zak [data-zak="kolor"]'); s = await st();
    T(s.tryb === 'jednolity' && s.paleta === S.PALETA.length + 1 && s.barwa === W0.kolor.barwy[0], `${nazwa}: Kolor — Jednolity, ${s.paleta} pól (20 + własny), wybrana ${s.barwa}`);
    await klik(`.rk-paleta [data-w="${BARWA.hex}"]`); s = await st();
    T(s.barwa === BARWA.hex && s.chipy.endsWith(BARWA.nazwa), `${nazwa}: barwa ${BARWA.nazwa} (${s.barwa}, ${s.chipy})`);
    const tlo = await ev(() => document.querySelector('.rk-scena').style.getPropertyValue('--rk-barwa'));
    T(tlo === BARWA.hex, `${nazwa}: tło sceny w barwie ramy (${tlo})`);
    const lak = await ev(() => document.querySelector('.rk-rys svg').innerHTML);
    T(lak.includes(BARWA.hex), `${nazwa}: rysunek w nowej barwie`);
    T(s.sloty.length === 2 && s.sloty[0].startsWith('Rama:true') && s.sloty[1].startsWith('Napis:false') && s.nagl === `KoloryRama · ${BARWA.nazwa}`, `${nazwa}: Jednolity — pigułki Rama i Napis, nagłówek (${s.sloty.map((x) => x.split(':')[0]).join(', ')}; ${s.nagl})`);
    // odświeżanie w miejscu: dotknięcie barwy nie przebudowuje palety (ten sam węzeł, ten sam przycisk)
    await ev(() => { window.__pal = document.querySelector('.rk-paleta'); window.__btn = document.querySelector('.rk-paleta [data-w]'); });
    await klik(`.rk-paleta [data-w="${BARWA2.hex}"]`); await klik(`.rk-paleta [data-w="${BARWA.hex}"]`);
    T(await ev(() => window.__pal === document.querySelector('.rk-paleta') && window.__btn.isConnected), `${nazwa}: barwa zmienia się bez przebudowy palety`);
    await klik('.rk-wyk [data-w="mat"]'); T((await st()).wyk === 'mat', `${nazwa}: wykończenie Mat`);
    await klik('.rk-wyk [data-w="polysk"]'); await klik('.rk-wyk [data-w="mat"]'); s = await st();
    T(s.wyk === 'mat' && await ev(() => window.__pal === document.querySelector('.rk-paleta')), `${nazwa}: wykończenie tam i z powrotem w miejscu (${s.wyk})`);

    // napis: pigułka „Napis” — Auto i Brak na początku palety, barwa, powrót do Auto
    await klik('.rk-sloty .rk-slot-napis'); s = await st();
    T(s.paleta === S.PALETA.length + 3 && s.barwa === 'auto' && s.nagl === 'KoloryNapis · Auto' && s.napisBarwa === AUTO, `${nazwa}: pigułka Napis — ${s.paleta} pól (Auto, Brak, 20, własny), wybrane ${s.barwa} (${s.nagl}, napis ${s.napisBarwa})`);
    await klik('.rk-paleta [data-w="brak"]'); s = await st();
    const brakKolko = await ev(() => document.querySelector('.rk-slot-napis .rk-slot-kolko').classList.contains('brak'));
    T(s.napis === null && s.barwa === 'brak' && s.nagl === 'KoloryNapis · Brak' && brakKolko && !s.zapiszOff, `${nazwa}: Brak — napis znika z rysunku (${s.napis}, ${s.nagl}, kółko przekreślone: ${brakKolko})`);
    const ZOLC = S.PALETA.find((b) => b.nazwa === 'Żółć');
    await klik(`.rk-paleta [data-w="${ZOLC.hex}"]`); s = await st();
    T(!!s.napis && s.napisBarwa === ZOLC.hex && s.nagl === 'KoloryNapis · Żółć' && s.sloty[1].endsWith(rgb(ZOLC.hex)), `${nazwa}: napis w barwie Żółć (${s.napisBarwa}, ${s.nagl}, ${s.sloty[1]})`);
    // pigułka Napis zostaje wybrana przy przejściu na wzór (numer pigułki zmienia się razem z liczbą części)
    await klik('.rk-tryb [data-w="wzor"]'); s = await st();
    T(s.sloty[s.sloty.length - 1] === `Napis:true:${rgb(ZOLC.hex)}` && s.barwa === ZOLC.hex, `${nazwa}: przy wzorze nadal wybrany Napis (${s.sloty[s.sloty.length - 1]})`);
    await klik('.rk-tryb [data-w="jednolity"]'); await klik('.rk-paleta [data-w="auto"]'); s = await st();
    T(s.barwa === 'auto' && s.napisBarwa === AUTO, `${nazwa}: z powrotem Auto (${s.napisBarwa})`);
    await klik('.rk-sloty [data-w="0"]'); s = await st();
    T(s.paleta === S.PALETA.length + 1 && s.barwa === BARWA.hex, `${nazwa}: pigułka Rama — paleta bez Auto i Brak (${s.paleta}, ${s.barwa})`);


    // wzór: części, pamięć barw
    await klik('.rk-tryb [data-w="wzor"]'); s = await st();
    T(s.tryb === 'wzor' && s.wzory === 10 && s.wzor && s.sloty.length === S.wzor(s.wzor).czesci.length + 1 && s.sloty[s.sloty.length - 1].startsWith('Napis:') && s.wyk === 'mat', `${nazwa}: Wzór — ${s.wzory} wzorów, wybrany ${s.wzor}, pigułki ${s.sloty.length} (części + Napis), wykończenie zostaje (${s.wyk})`);
    if (s.wzor !== WZ.id) await klik(`.rk-siatka.wzory [data-w="${WZ.id}"]`);
    await klik('.rk-sloty [data-w="1"]'); s = await st();
    T(s.sloty[1] && s.sloty[1].includes(':true:'), `${nazwa}: druga część wzoru zaznaczona (${s.sloty.join(' / ')})`);
    await klik(`.rk-paleta [data-w="${BARWA2.hex}"]`); s = await st();
    T(s.sloty[1] && s.sloty[1].endsWith(rgb(BARWA2.hex)) && s.sloty[0].endsWith(rgb(WZ.barwy[0])), `${nazwa}: barwa drugiej części ${BARWA2.nazwa} (${s.sloty.join(' / ')})`);
    await klik(`.rk-siatka.wzory [data-w="${WZ3.id}"]`); s = await st();
    T(s.wzor === WZ3.id && s.sloty.length === 4 && s.sloty[0].includes(':true:'), `${nazwa}: wzór ${WZ3.id} — trzy części i Napis, zaznaczona pierwsza (${s.sloty.length})`);
    await klik(`.rk-siatka.wzory [data-w="${WZ.id}"]`); s = await st();
    T(s.wzor === WZ.id && s.sloty[1] && s.sloty[1].endsWith(rgb(BARWA2.hex)), `${nazwa}: powrót do ${WZ.id} — barwa części zapamiętana (${s.sloty.join(' / ')})`);
    await klik('.rk-tryb [data-w="jednolity"]'); s = await st();
    T(s.tryb === 'jednolity' && s.barwa === BARWA.hex, `${nazwa}: powrót do Jednolitego — barwa zapamiętana (${s.barwa})`);
    await klik('.rk-tryb [data-w="wzor"]'); s = await st();
    T(s.wzor === WZ.id && s.sloty[1] && s.sloty[1].endsWith(rgb(BARWA2.hex)), `${nazwa}: i znów Wzór — ten sam wzór z barwami (${s.wzor})`);

    // straż przewijania: emulacja skoku Safari — w trakcie kliknięcia (przed końcem obsługi) i chwilę po nim; Wzór, bo
    // jest najdłuższy. iPad 1180×820 w poziomie mieści kreator bez przewijania — wtedy niższe okno (jak Safari z paskami)
    const vp = p.viewportSize(), niski = await ev(() => { const o = document.querySelector('.tp-okno-tresc'); return o.scrollHeight <= o.clientHeight + 80; });
    if (niski) { await p.setViewportSize({ width: vp.width, height: 560 }); await p.waitForTimeout(200); }
    // przewijanie programowe dopiero po 0,85 s od ostatniego dotknięcia — wcześniej straż (słusznie) cofnęłaby i jego
    for (const [jak, f] of [['w trakcie kliknięcia', 'sync'], ['80 ms po kliknięciu', 'async']]) {
      await p.waitForTimeout(850); await ev(() => { const o = document.querySelector('.tp-okno-tresc'); o.scrollTop = o.scrollHeight; }); await p.waitForTimeout(120);
      const y0 = await ev((f) => { const o = document.querySelector('.tp-okno-tresc'), fr = document.querySelector('#tp-rower-form');
        const skok = () => { o.scrollTop = 0; };
        fr.addEventListener('click', f === 'sync' ? skok : () => setTimeout(skok, 80), { once: true }); return o.scrollTop; }, f);
      const cel = f === 'sync' ? 'polysk' : 'mat', b = await p.$(`.rk-wyk [data-w="${cel}"]`), r = await b.boundingBox();
      if (mysz) await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); else await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
      await p.waitForTimeout(260); const y1 = await ev(() => document.querySelector('.tp-okno-tresc').scrollTop); s = await st();
      T(y0 > 50 && Math.abs(y1 - y0) <= 1 && s.wyk === cel, `${nazwa}: skok Safari ${jak} — widok wraca na miejsce (${Math.round(y0)} → ${Math.round(y1)}, wykończenie ${s.wyk})`);
    }
    if (mysz) {      // kółko myszy po dotknięciu przewija normalnie — straż go nie cofa
      const b = await p.$('.rk-wyk [data-w="mat"]'), r = await b.boundingBox();
      await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(50);
      const y0 = await ev(() => document.querySelector('.tp-okno-tresc').scrollTop);
      await p.mouse.wheel(0, -200); await p.waitForTimeout(300);
      const y1 = await ev(() => document.querySelector('.tp-okno-tresc').scrollTop);
      T(y1 < y0 - 50, `${nazwa}: kółko myszy tuż po dotknięciu przewija (${Math.round(y0)} → ${Math.round(y1)})`);
    }
    if (niski) { await p.setViewportSize(vp); await p.waitForTimeout(200); }
    // pigułka głęboko w palecie: zakładki stają na widoku, nie pod przyklejoną sceną
    await p.waitForTimeout(850);       // straż cofa każdy ruch do 0,8 s po dotknięciu — przewijanie programowe dopiero potem
    const glebia = await ev(() => { const o = document.querySelector('.tp-okno-tresc'); o.scrollTop = o.scrollHeight; return o.scrollTop; }); await p.waitForTimeout(150);
    T(glebia > 100 || !(await ev(() => getComputedStyle(document.querySelector('.rk-scena-w')).position === 'sticky')), `${nazwa}: przed pigułką „Rama” widok naprawdę na dole palety (${Math.round(glebia)})`);
    await klik('.rk-chip[data-zak="rama"]'); await p.waitForTimeout(400);
    const widok = await ev(() => { const o = document.querySelector('.tp-okno-tresc').getBoundingClientRect(), w = document.querySelector('.rk-scena-w').getBoundingClientRect(), z = document.querySelector('.rk-zak').getBoundingClientRect();
      const nakrywa = getComputedStyle(document.querySelector('.rk-scena-w')).position === 'sticky' && w.left < z.right && w.right > z.left;
      const gora = nakrywa ? Math.max(o.top, w.bottom) : o.top; return { ok: z.top >= gora - 1 && z.bottom <= o.bottom, z: Math.round(z.top), gora: Math.round(gora), dol: Math.round(o.bottom) }; });
    s = await st();
    T(s.zak === 'rama' && widok.ok, `${nazwa}: pigułka „Rama” z dołu palety — zakładka ${s.zak}, zakładki na widoku (góra ${widok.z}, widoczne od ${widok.gora} do ${widok.dol})`);
    await klik('.rk-zak [data-zak="kolor"]');

    // nazwa
    await p.fill('#rk-nazwa', ''); s = await st();
    T(s.blad === '' && s.licznik === '0/30', `${nazwa}: pusta nazwa — błąd dopiero po wyjściu z pola (${s.blad || '—'})`);
    await klik('.rk-zak [data-zak="rama"]'); s = await st();
    T(s.blad === 'Wpisz nazwę' && s.zly === 'true', `${nazwa}: po wyjściu z pola „Wpisz nazwę” (${s.blad})`);
    await klik('[type=submit]'); await p.waitForTimeout(200); s = await st();
    T(s.widok === 'rower' && s.zapis === null && s.fokus === 'rk-nazwa' && !s.pw, `${nazwa}: „Zapisz” z pustą nazwą nie zapisuje i nie pyta, fokus w nazwie (${s.widok}, ${s.fokus}, okienko ${s.pw ? 'OTWARTE' : 'nie'})`);
    await p.fill('#rk-nazwa', 'B'); s = await st();
    T(s.blad === '' && s.zly === null, `${nazwa}: błąd znika na żywo`);
    await p.fill('#rk-nazwa', 'Zła<nazwa'); await klik('.rk-zak [data-zak="kola"]'); s = await st();
    T(s.blad === 'Niedozwolony znak', `${nazwa}: niedozwolony znak (${s.blad})`);
    await p.fill('#rk-nazwa', 'x'.repeat(40)); s = await st();
    T(s.nazwa.length === 30 && s.licznik === '30/30', `${nazwa}: najwyżej 30 znaków (${s.nazwa.length}, ${s.licznik})`);
    await p.fill('#rk-nazwa', 'Błyskawica 2'); s = await st();
    T(s.napis === 'BŁYSKAWICA 2' && s.licznik === '12/30' && s.blad === '', `${nazwa}: nazwa na rurze na żywo (${s.napis}, ${s.licznik})`);
    const widac = () => ev(() => [getComputedStyle(document.querySelector('.rk-licznik')).opacity, getComputedStyle(document.querySelector('.rk-kredka')).opacity].join('/'));
    await p.focus('#rk-nazwa'); await p.waitForTimeout(250); const przyPisaniu = await widac();
    await ev(() => document.activeElement.blur()); await p.waitForTimeout(250); const wSpoczynku = await widac();
    T(przyPisaniu === '1/0' && wSpoczynku === '0/1', `${nazwa}: licznik przy pisaniu, ołówek w spoczynku (licznik/ołówek: ${przyPisaniu} przy pisaniu, ${wSpoczynku} w spoczynku)`);

    // Anuluj — bez zapisu, Garaż bez zmian
    await klik('[data-akcja="anuluj"]'); await p.waitForTimeout(300); s = await st(); k = await karta();
    T(s.widok === 'sprzet' && s.otwarte && s.zapis === null && k.rower === 'superior' && k.aria === SUP.nazwa, `${nazwa}: Anuluj wraca do Garażu bez zapisu (${s.widok}, ${k.aria})`);
    // ponowne otwarcie — świeży stan
    await doKreatora(); s = await st();
    T(s.nazwa === SUP.nazwa && s.rama === W0.rama && s.zapiszOff, `${nazwa}: ponowne otwarcie — stan wyjściowy`);
    // Esc wraca do Garażu (okno zostaje)
    if (mysz) { await klik(`.rk-siatka [data-w="${RAMA2.id}"]`); await p.keyboard.press('Escape'); await p.waitForTimeout(300); s = await st();
      T(s.widok === 'sprzet' && s.otwarte && s.zapis === null, `${nazwa}: Esc wraca do Garażu bez zapisu (${s.widok}, okno ${s.otwarte ? 'otwarte' : 'ZAMKNIĘTE'})`); await doKreatora(); }
    // ‹ też
    await klik(`.rk-siatka [data-w="${RAMA2.id}"]`); await klik('.tp-okno-wstecz'); await p.waitForTimeout(300); s = await st();
    T(s.widok === 'sprzet' && s.zapis === null, `${nazwa}: ‹ wraca do Garażu bez zapisu`);

    // Losuj: nazwa zostaje, wygląd się zmienia
    await doKreatora();
    const przedL = await ev(() => document.querySelector('.rk-rys').innerHTML);
    let zmiana = false; for (let i = 0; i < 3 && !zmiana; i++) { await klik('.rk-losuj'); zmiana = (await ev(() => document.querySelector('.rk-rys').innerHTML)) !== przedL; }
    s = await st();
    T(zmiana && s.nazwa === SUP.nazwa && !s.zapiszOff, `${nazwa}: Losuj zmienia wygląd, nazwa zostaje (${s.nazwa}, ${s.chipy})`);
    await klik('[data-akcja="anuluj"]'); await p.waitForTimeout(300);

    // Zapisz
    await doKreatora();
    await klik(`.rk-siatka [data-w="${RAMA2.id}"]`); await klik('.rk-zak [data-zak="kola"]'); await klik(`.rk-siatka.kola [data-w="${KOLA2.id}"]`);
    await klik('.rk-zak [data-zak="kolor"]'); await klik(`.rk-paleta [data-w="${BARWA.hex}"]`); await p.fill('#rk-nazwa', 'Błyskawica 2');
    s = await st();
    T(s.szkic && !s.zapiszOff, `${nazwa}: stopka — „Niezapisane zmiany” przy czynnym „Zapisz”`);
    // „Zapisz” pyta: Teraz → Nowy, ostrzeżenie; Nie, Esc i dotknięcie obok zostawiają szkic w kreatorze
    await klik('[type=submit]'); await p.waitForTimeout(250); s = await st();
    T(s.pw && s.pwRys === 2 && s.pwNazwy === `${SUP.nazwa} → Błyskawica 2` && s.pwTekst === 'Poprzedni wygląd i nazwa przepadną' && s.zapis === null,
      `${nazwa}: Zapisz otwiera okienko (${s.pwRys} rysunki, ${s.pwNazwy}, „${s.pwTekst}”, zapis ${s.zapis ? 'JEST' : 'brak'})`);
    await klik('#tp-pyt-wyglad [data-odp="nie"]'); await p.waitForTimeout(250); s = await st();
    T(!s.pw && s.widok === 'rower' && s.zapis === null && s.nazwa === 'Błyskawica 2' && s.szkic, `${nazwa}: Nie — zostaje w kreatorze ze szkicem, nic nie zapisane (${s.widok}, ${s.nazwa}, szkic ${s.szkic})`);
    if (mysz) {
      await klik('[type=submit]'); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(250); s = await st();
      T(!s.pw && s.widok === 'rower' && s.zapis === null && s.szkic && s.fokus !== 'rk-nazwa', `${nazwa}: Esc w okienku — zamyka samo okienko, kreator zostaje (${s.widok}, ${s.otwarte})`);
    }
    await klik('[type=submit]'); await p.waitForTimeout(250); await p.mouse.click(5, 5); await p.waitForTimeout(250); s = await st();
    T(!s.pw && s.widok === 'rower' && s.zapis === null && s.otwarte, `${nazwa}: dotknięcie obok okienka — Nie (${s.widok})`);
    // tylko wygląd zmieniony → „Poprzedni wygląd przepadnie”; tylko nazwa → „Poprzednia nazwa przepadnie”
    await p.fill('#rk-nazwa', SUP.nazwa); await klik('[type=submit]'); await p.waitForTimeout(250); s = await st();
    T(s.pwTekst === 'Poprzedni wygląd przepadnie', `${nazwa}: sam wygląd — „${s.pwTekst}”`);
    await klik('#tp-pyt-wyglad [data-odp="nie"]'); await p.fill('#rk-nazwa', 'Błyskawica 2');
    await klik('[type=submit]'); await p.waitForTimeout(250);
    await klik('#tp-pyt-wyglad [data-odp="tak"]'); await p.waitForTimeout(350); s = await st(); k = await karta();
    const z = JSON.parse(s.zapis || 'null'), zs = z && z.rowery && z.rowery.superior;
    T(s.widok === 'sprzet' && zs && zs.nazwa === 'Błyskawica 2' && zs.rodzaj === 'szosa' && zs.wyglad.rama === RAMA2.id && zs.wyglad.kola === KOLA2.id && zs.wyglad.kolor.wzor === 'jednolity' && zs.wyglad.kolor.barwy[0] === BARWA.hex,
      `${nazwa}: Zapisz — powrót do Garażu i zapis w k2.rowery (${JSON.stringify(zs)})`);
    T(k.rower === 'superior' && k.aria === 'Błyskawica 2' && k.napis === 'BŁYSKAWICA 2' && k.rys.includes('Dostosuj rower · Błyskawica 2'), `${nazwa}: karta w Garażu po zapisie (${k.aria}, ${k.napis})`);
    await klik('.sp-zak [data-zak="czesci"]'); await p.waitForTimeout(300); k = await karta().catch(() => null);
    const bTaby = await ev(() => [...document.querySelectorAll('.sp-rowery button')].map((x) => x.textContent).join(','));
    T(bTaby.includes('Błyskawica 2'), `${nazwa}: zakładka B — nowa nazwa roweru (${bTaby})`);
    await klik('.sp-zak [data-zak="garaz"]'); await p.waitForTimeout(300);

    // przeładowanie
    await p.reload(); await ev(() => document.fonts.ready); await doSprzetu(); k = await karta();
    T(k.aria === 'Błyskawica 2' && k.napis === 'BŁYSKAWICA 2', `${nazwa}: po przeładowaniu Garaż pamięta (${k.aria})`);
    await doKreatora(); s = await st();
    T(s.nazwa === 'Błyskawica 2' && s.rama === RAMA2.id && s.zapiszOff && !s.szkic, `${nazwa}: po przeładowaniu kreator otwiera zapisany rower, bez znacznika szkicu (${s.nazwa}, ${s.rama})`);
    // sama nazwa → „Poprzednia nazwa przepadnie”; napis Brak przeżywa zapis
    await p.fill('#rk-nazwa', 'Błyskawica 3'); await klik('[type=submit]'); await p.waitForTimeout(250); s = await st();
    T(s.pwTekst === 'Poprzednia nazwa przepadnie', `${nazwa}: sama nazwa — „${s.pwTekst}”`);
    await klik('#tp-pyt-wyglad [data-odp="nie"]'); await p.fill('#rk-nazwa', 'Błyskawica 2');
    await klik('.rk-zak [data-zak="kolor"]'); await klik('.rk-sloty .rk-slot-napis'); await klik('.rk-paleta [data-w="brak"]');
    await klik('[type=submit]'); await p.waitForTimeout(250); await klik('#tp-pyt-wyglad [data-odp="tak"]'); await p.waitForTimeout(350); k = await karta();
    const zn = JSON.parse(await ev(() => localStorage.getItem('k2.rowery'))).rowery.superior.wyglad.napis;
    T(zn === 'brak' && k.napis === null, `${nazwa}: napis Brak zapisany i karta w Garażu bez napisu (${zn}, ${k.napis})`);
    await klik('[data-akcja="anuluj"]'); await p.waitForTimeout(250);

    // zepsuty zapis — strona działa, rower wraca do domyślnego
    await ev(() => localStorage.setItem('k2.rowery', '{"rowery":{"superior":{"nazwa":"<b>","wyglad":{"rama":"nie-ma","kola":7,"kolor":{"wzor":"x","barwy":["zly"]}}}}}'));
    await p.reload(); await ev(() => document.fonts.ready); await doSprzetu(); k = await karta();
    T(k.aria === SUP.nazwa, `${nazwa}: zepsuty zapis — nazwa domyślna (${k.aria})`);
    await doKreatora(); s = await st();
    T(s.rama === W0.rama && s.chipy === `${S.rama(W0.rama).nazwa} | ${S.zestaw(W0.kola).nazwa} | ${S.nazwaBarwy(W0.kolor.barwy[0])}`, `${nazwa}: zepsuty zapis — wygląd domyślny (${s.chipy})`);
    await ev(() => localStorage.setItem('k2.rowery', 'nie-json')); await p.reload(); await ev(() => document.fonts.ready); await doSprzetu();
    T((await karta()).aria === SUP.nazwa, `${nazwa}: zapis nie-JSON — strona działa`);

    T(bl.length === 0, `${nazwa}: błędy strony: ${bl.join(' | ')}`);
    console.log(`${nazwa}: ${zle === przed ? 'OK' : zle - przed + ' błędów'}`);
    await c.close();
  }

  // ── przegląd szerokości: trzy zakładki, wzór, przy wysokości 820 i 568 ──
  if (!process.env.BEZ_MIARY) { const przed = zle;
    const c = await b.newContext({ locale: 'pl-PL', reducedMotion: 'reduce' }); const p = await c.newPage();
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready);
    for (const H of [820, 568]) for (let W = 320; W <= 1400; W += 10) {
      await p.setViewportSize({ width: W, height: H });
      await p.evaluate(() => { const d = document.querySelector('#tp-profil'); if (!d.open) document.querySelector('.tp-bok-ja').click();
        if (d.dataset.widokOkna !== 'rower') { if (d.dataset.widokOkna !== 'sprzet') document.querySelector('[data-sekcja="sprzet"]').click(); document.querySelector('.sp-a-karta.aktywna .sp-a-rys').click(); } });
      for (const [zak, tryb, napis] of [['rama'], ['kola'], ['kolor', 'jednolity'], ['kolor', 'wzor'], ['kolor', 'jednolity', 'napis']]) {
        await p.evaluate(([zak, tryb, napis]) => { document.querySelector(`.rk-zak [data-zak="${zak}"]`).click(); if (tryb) { const b = document.querySelector(`.rk-tryb [data-w="${tryb}"]`); if (b.getAttribute('aria-checked') !== 'true') b.click(); }
          document.querySelector(`.rk-sloty [data-w="${napis ? document.querySelectorAll('.rk-sloty [data-w]').length - 1 : 0}"]`)?.click(); }, [zak, tryb, napis]);
        const u = await p.evaluate(UKLAD), o = `${W}×${H} ${zak}${tryb ? '/' + tryb : ''}${napis ? '/napis' : ''}`;
        T(!u.brak, `${o}: brak kreatora`);
        T(!u.przewija, `${o}: przewijanie w poziomie`);
        T(!u.wylewa.length, `${o}: poza oknem: ${u.wylewa.slice(0, 3).join('; ')}`);
        T(!u.uciete.length, `${o}: ucięte: ${u.uciete.slice(0, 3).join('; ')}`);
      }
      // okienko zapisu: mieści się w oknie przeglądarki, para rysunków bez przewijania w poziomie, przyciski całe
      const pw = await p.evaluate(() => {
        document.querySelector('.rk-zak [data-zak="rama"]').click(); document.querySelector('.rk-siatka [aria-checked="false"]').click();
        document.querySelector('[type=submit]').click();
        const d = document.querySelector('#tp-pyt-wyglad'), R = d.getBoundingClientRect(), para = d.querySelector('.tp-pw-para');
        const przyc = [...d.querySelectorAll('.tp-pyt-st button')].map((b) => { const r = b.getBoundingClientRect(); return r.left >= R.left && r.right <= R.right && b.scrollWidth <= b.clientWidth; });
        const ost = d.querySelector('.tp-pw-ost'), wynik = { otwarte: d.open, w: R.left >= 0 && R.right <= innerWidth && R.top >= 0 && R.bottom <= innerHeight, para: para.scrollWidth <= para.clientWidth, przyc: przyc.every(Boolean),
          ost: ost.scrollWidth <= ost.clientWidth, rys: [...d.querySelectorAll('.tp-pw-rys')].map((x) => Math.round(x.getBoundingClientRect().width)).join('/'), R: `${Math.round(R.width)}×${Math.round(R.height)}` };
        d.close('nie'); return wynik;
      });
      T(pw.otwarte && pw.w && pw.para && pw.przyc && pw.ost, `${W}×${H} okienko zapisu ${pw.R} (rysunki ${pw.rys}): w oknie ${pw.w}, para ${pw.para}, przyciski ${pw.przyc}, ostrzeżenie ${pw.ost}`);
    }
    console.log(`szerokości 320–1400 × 2 wysokości × 5 stanów + okienko zapisu: ${zle === przed ? 'OK' : zle - przed + ' błędów'}`);
    await c.close();
  }
  await b.close();
  console.log(`kreator: ${ok} OK, ${zle} źle`); process.exit(zle ? 1 : 0);
})();
