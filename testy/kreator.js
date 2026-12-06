// Sonda: kreator roweru „Dostosuj rower” (6.12.2026, projekt docs/kreator-roweru.md). U=adres, JEDNO=1 (tylko iPad kursorem),
// URZ=SE (urządzenia z tym w nazwie), BEZ_MIARY=1 (bez przeglądu szerokości).
// Sprawdza: wejście z rysunku na aktywnej karcie (trenażer i „Dodaj rower” nieczynne), widok-dziecko Sprzętu (tytuł, „Zapisz”
// wyłączone bez zmian i znów wyłączone po powrocie do stanu wyjściowego, ‹ / Anuluj / Esc wracają do Garażu bez zapisu),
// podział Szosa · Trenażer, 10 ram i 10 kół z danych, pigułki podsumowania (przełączają zakładkę), kolor jednolity i wzory
// z częściami, pamięć barw wzoru i barwy jednolitej, wykończenie, nazwę (licznik, 30 znaków, błąd po wyjściu z pola i znika na
// żywo, „Zapisz” z błędem nie zapisuje), nazwę na rurze dolnej, Losuj (nazwa zostaje), klawiaturę (strzałki w siatce i zakładkach),
// zapis do k2.rowery, Garaż i zakładki B po zapisie, przeładowanie, zepsuty zapis.
// Przegląd szerokości 320–1400 przy wysokości 820 i 568, trzy zakładki: nic poza oknem, żaden tekst nie ucięty.
const { chromium, devices } = require('playwright');
const S = require('/home/user/kolarstwo2/wspolne/sprzet.js'); require('/home/user/kolarstwo2/wspolne/rower-wyglad.js');
const U = process.env.U || 'http://127.0.0.1:8702/';
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };

const SUP = S.PRZYKLAD.rowery[0], W0 = S.wygladRoweru(SUP);
const RAMA2 = S.RAMY.find((r) => r.id !== W0.rama), KOLA2 = S.KOLA.find((k) => k.id !== W0.kola);
const BARWA = S.PALETA.find((b) => !W0.kolor.barwy.includes(b.hex) && b.nazwa !== 'Czerwień'), BARWA2 = S.PALETA.find((b) => b.hex !== BARWA.hex && !W0.kolor.barwy.includes(b.hex));
const WZ = S.WZORY.find((w) => w.czesci.length === 2), WZ3 = S.WZORY.find((w) => w.czesci.length === 3);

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
    napis: napis ? napis.textContent : null,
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
    await klik('.rk-wyk [data-w="mat"]'); T((await st()).wyk === 'mat', `${nazwa}: wykończenie Mat`);

    // wzór: części, pamięć barw
    await klik('.rk-tryb [data-w="wzor"]'); s = await st();
    T(s.tryb === 'wzor' && s.wzory === 10 && s.wzor && s.sloty.length === S.wzor(s.wzor).czesci.length && s.wyk === 'mat', `${nazwa}: Wzór — ${s.wzory} wzorów, wybrany ${s.wzor}, części ${s.sloty.length}, wykończenie zostaje (${s.wyk})`);
    if (s.wzor !== WZ.id) await klik(`.rk-siatka.wzory [data-w="${WZ.id}"]`);
    await klik('.rk-sloty [data-w="1"]'); s = await st();
    T(s.sloty[1] && s.sloty[1].includes(':true:'), `${nazwa}: druga część wzoru zaznaczona (${s.sloty.join(' / ')})`);
    await klik(`.rk-paleta [data-w="${BARWA2.hex}"]`); s = await st();
    T(s.sloty[1] && s.sloty[1].endsWith(rgb(BARWA2.hex)) && s.sloty[0].endsWith(rgb(WZ.barwy[0])), `${nazwa}: barwa drugiej części ${BARWA2.nazwa} (${s.sloty.join(' / ')})`);
    await klik(`.rk-siatka.wzory [data-w="${WZ3.id}"]`); s = await st();
    T(s.wzor === WZ3.id && s.sloty.length === 3 && s.sloty[0].includes(':true:'), `${nazwa}: wzór ${WZ3.id} — trzy części, zaznaczona pierwsza`);
    await klik(`.rk-siatka.wzory [data-w="${WZ.id}"]`); s = await st();
    T(s.wzor === WZ.id && s.sloty[1] && s.sloty[1].endsWith(rgb(BARWA2.hex)), `${nazwa}: powrót do ${WZ.id} — barwa części zapamiętana (${s.sloty.join(' / ')})`);
    await klik('.rk-tryb [data-w="jednolity"]'); s = await st();
    T(s.tryb === 'jednolity' && s.barwa === BARWA.hex, `${nazwa}: powrót do Jednolitego — barwa zapamiętana (${s.barwa})`);
    await klik('.rk-tryb [data-w="wzor"]'); s = await st();
    T(s.wzor === WZ.id && s.sloty[1] && s.sloty[1].endsWith(rgb(BARWA2.hex)), `${nazwa}: i znów Wzór — ten sam wzór z barwami (${s.wzor})`);

    // pigułka głęboko w palecie: zakładki stają na widoku, nie pod przyklejoną sceną
    await ev(() => { const o = document.querySelector('.tp-okno-tresc'); o.scrollTop = o.scrollHeight; }); await p.waitForTimeout(150);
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
    T(s.widok === 'rower' && s.zapis === null && s.fokus === 'rk-nazwa', `${nazwa}: „Zapisz” z pustą nazwą nie zapisuje, fokus w nazwie (${s.widok}, ${s.fokus})`);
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
    await klik('[type=submit]'); await p.waitForTimeout(350); s = await st(); k = await karta();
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
    T(s.nazwa === 'Błyskawica 2' && s.rama === RAMA2.id && s.zapiszOff, `${nazwa}: po przeładowaniu kreator otwiera zapisany rower (${s.nazwa}, ${s.rama})`);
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
      for (const [zak, tryb] of [['rama'], ['kola'], ['kolor', 'jednolity'], ['kolor', 'wzor']]) {
        await p.evaluate(([zak, tryb]) => { document.querySelector(`.rk-zak [data-zak="${zak}"]`).click(); if (tryb) { const b = document.querySelector(`.rk-tryb [data-w="${tryb}"]`); if (b.getAttribute('aria-checked') !== 'true') b.click(); } }, [zak, tryb]);
        const u = await p.evaluate(UKLAD), o = `${W}×${H} ${zak}${tryb ? '/' + tryb : ''}`;
        T(!u.brak, `${o}: brak kreatora`);
        T(!u.przewija, `${o}: przewijanie w poziomie`);
        T(!u.wylewa.length, `${o}: poza oknem: ${u.wylewa.slice(0, 3).join('; ')}`);
        T(!u.uciete.length, `${o}: ucięte: ${u.uciete.slice(0, 3).join('; ')}`);
      }
    }
    console.log(`szerokości 320–1400 × 2 wysokości × 4 stany: ${zle === przed ? 'OK' : zle - przed + ' błędów'}`);
    await c.close();
  }
  await b.close();
  console.log(`kreator: ${ok} OK, ${zle} źle`); process.exit(zle ? 1 : 0);
})();
