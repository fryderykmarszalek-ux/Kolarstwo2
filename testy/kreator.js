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
// Od 6.12.2026 (trzecia runda, poprawka tego samego dnia): dwa tryby Szosa · Trenażer i ich zakładki (trenażer: Trenażer ·
// Rama · Koło · Kolor; Moduł: Trenażer · Kolor), 5 trenażerów i rower smart Moduł jako szósty kafelek z plakietką (rysunek każdego, w Node), na trenażerze samo przednie koło
// (bez Czasówki; zapisana Czasówka wygląda tam jak Trzy ramiona), przeskok między trybami bez zmian = bez „Niezapisanych
// zmian”, zapis roweru smart i trenażera, okienko z opisem trybu; „Dodaj rower” → „Nowy rower” (pusta nazwa, zapis bez
// okienka, części według trybu, komunikat w Garażu bez „Cofnij”, przeładowanie); zapis w wersji 2 (dodane, usunięte, wymiany,
// zepsute wpisy, zapis z wersji 1).
// Przegląd szerokości 320–1400 przy wysokości 820 i 568, zakładki trzech trybów i pigułka „Napis”: nic poza oknem, żaden tekst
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

// ── cieniowanie ramy rura po rurze (zgłoszenie z 6.12.2026: „rama przezroczysta, paski w środku”) ──
// Każda warstwa rur ma własną maskę, pasy cienia i odblasku leżą wyłącznie na rurach swojej warstwy, są przesunięte
// PROSTOPADLE do cięciwy rury, cień od światła (lewa góra), odblask ku niemu. Wspólna maska albo stały wektor
// przesunięcia dają z powrotem pasy przecinające sąsiednie rury.
(() => {
  const SW = [-0.45, -0.89], zle_ = [];
  S.RAMY.forEach((rm) => ['polysk', 'mat'].forEach((wyk) => {
    const svg = S.rysuj({ ...SUP, wyglad: { rama: rm.id, kolor: { wzor: 'jednolity', barwy: ['#FFFFFF'], wykonczenie: wyk } } }, { id: 't' }).svg;
    const maski = {}; for (const m of svg.matchAll(/<mask id="t-m(\d+)"[^>]*>(.*?)<\/mask>/g)) maski[m[1]] = new Set([...m[2].matchAll(/d="([^"]+)"/g)].map((x) => x[1]));
    const grupy = [...svg.matchAll(/<g mask="url\(#t-m(\d+)\)"><use href="#t-lak"\/>((?:<g [^>]*>(?:<path [^>]*\/>)*<\/g>)*)<\/g>/g)];
    if (Object.keys(maski).length < 4 || grupy.length !== Object.keys(maski).length) zle_.push(`${rm.id}/${wyk}: maski ${Object.keys(maski).length}, grupy ${grupy.length}`);
    if (!svg.includes('mask="url(#t-mbb)"')) zle_.push(`${rm.id}: brak skorupy suportu`);
    let odblask = 0;
    grupy.forEach(([, i, tresc]) => {
      for (const g of tresc.matchAll(/<g [^>]*stroke="(#000|#fff)"[^>]*>(.*?)<\/g>/g)) for (const p of g[2].matchAll(/d="([^"]+)"[^>]*transform="translate\(([-\d.]+) ([-\d.]+)\)"/g)) {
        if (g[1] === '#fff') odblask++;
        if (!maski[i] || !maski[i].has(p[1])) { zle_.push(`${rm.id}: pas spoza warstwy m${i}`); continue; }
        const z = p[1].match(/-?\d+(?:\.\d+)?/g).map(Number), c = [z[z.length - 2] - z[0], z[z.length - 1] - z[1]], v = [+p[2], +p[3]];
        const lc = Math.hypot(...c), lv = Math.hypot(...v); if (lv < 0.3) continue;      // translate ma jedno miejsce po przecinku
        if (Math.abs(c[0] * v[0] + c[1] * v[1]) / lc / lv > 0.12) zle_.push(`${rm.id}: pas nieprostopadły do rury (m${i})`);
        const ku = (v[0] * SW[0] + v[1] * SW[1]) / lv;
        if (g[1] === '#000' ? ku > 0.01 : ku < -0.01) zle_.push(`${rm.id}: ${g[1] === '#000' ? 'cień ku światłu' : 'odblask od światła'} (m${i})`);
      }
    });
    if ((wyk === 'mat') !== (odblask === 0)) zle_.push(`${rm.id}/${wyk}: odblasków ${odblask}`);
  }));
  T(!zle_.length, `cieniowanie ramy: ${[...new Set(zle_)].slice(0, 6).join('; ')}`);
})();

// ── trenażery i rowery smart: katalog, rysunek każdego modelu, samo przednie koło na trenażerze, opis do okienka ──
(() => {
  const zle_ = [], TR = { ...SUP, rodzaj: 'trenazer' };
  T(S.TRENAZERY.length === 5 && S.SMARTY.map((t) => t.id).join() === 'modul' && S.TYPY.map((t) => t.id).join() === 'szosa,trenazer', `katalog: ${S.TRENAZERY.length} trenażerów, ${S.SMARTY.length} rowerów smart, tryby ${S.TYPY.map((t) => t.id)}`);
  S.TRENAZERY.forEach((t) => S.RAMY.forEach((rm) => {
    const svg = S.rysuj({ ...TR, wyglad: { rama: rm.id, kola: 'czasowka', tryb: 'trenazer', trenazer: t.id } }, { id: 't' }).svg;
    const kola = (svg.match(/class="rk-kolo"/g) || []).length;
    if (!svg.includes(`class="rk-trenazer" data-model="${t.id}"`) || kola !== 1 || /NaN|undefined/.test(svg)) zle_.push(`${t.id}/${rm.id}: model ${svg.includes(`data-model="${t.id}"`)}, kół ${kola}`);
    if (svg !== S.rysuj({ ...TR, wyglad: { rama: rm.id, kola: 'trzy', tryb: 'trenazer', trenazer: t.id } }, { id: 't' }).svg) zle_.push(`${t.id}/${rm.id}: Czasówka na trenażerze inna niż Trzy ramiona`);
  }));
  S.SMARTY.forEach((t) => {
    const svg = S.rysuj({ ...TR, nazwa: 'Ala Ma', wyglad: { tryb: 'smart', smart: t.id, rama: 'poscig', kola: 'czasowka' } }, { id: 't' }).svg;
    if (!svg.includes(`class="rk-korpus" data-model="${t.id}"`) || svg.includes('rk-kolo') || svg.includes('rk-trenazer') || !svg.includes('>ALA MA<') || /NaN|undefined/.test(svg)) zle_.push(`smart ${t.id}`);
    if (S.rysuj({ ...TR, wyglad: { tryb: 'smart', smart: t.id, napis: 'brak' } }, { id: 't' }).svg.includes('rk-napis')) zle_.push(`smart ${t.id}: napis mimo „Brak”`);
  });
  T(!zle_.length, `rysunki trenażerów i rowerów smart: ${zle_.slice(0, 5).join('; ')}`);
  const typ = (r, w) => S.typRoweru({ ...SUP, ...r, wyglad: w });
  T(typ({ rodzaj: 'szosa' }, { tryb: 'smart' }) === 'szosa' && typ({ rodzaj: 'trenazer' }, {}) === 'trenazer' && typ({ rodzaj: 'trenazer' }, { tryb: 'smart' }) === 'smart' && typ({ rodzaj: 'trenazer' }, { tryb: 'zly' }) === 'trenazer', 'tryb roweru z rodzaju i wyglad.tryb');
  const op = [S.opisWygladu({ ...SUP, wyglad: { rama: 'strzala', kolor: { wzor: 'jednolity', barwy: ['#D7262E'] } } }), S.opisWygladu({ ...TR, wyglad: { rama: 'strzala', trenazer: 'skrzydlo', kolor: { wzor: 'jednolity', barwy: ['#D7262E'] } } }),
    S.opisWygladu({ ...TR, wyglad: { tryb: 'smart', smart: 'luk', kolor: { wzor: 'jednolity', barwy: ['#D7262E'] } } })];
  T(op.join(' / ') === 'Strzała, Czerwień / Strzała na trenażerze Skrzydło, Czerwień / Smart bike Moduł, Czerwień', `opis do okienka: ${op.join(' / ')}`);
  const n = (x) => S.normujWyglad(x, TR);
  T(n({ tryb: 'smart', smart: 'luk', trenazer: 7 }).smart === 'modul' && n({ tryb: 'x' }).tryb === 'trenazer' && n({ trenazer: 'kolyska' }).trenazer === 'kolyska', 'zepsuty tryb, trenażer i model wracają do domyślnych');
  const cz = (t) => S.czesciNowego('n-ab12cd', t, '2026-12-06').map((c) => c.typ + (c.odKm === 0 ? '@0' : '')).join();
  T(cz('szosa') === 'lancuch@0,kaseta@0,oponaP@0,oponaT@0,klocki@0,owijka' && cz('trenazer') === 'lancuch@0,kaseta@0,stery,owijka' && cz('smart') === 'owijka', `części nowego roweru według trybu: ${cz('szosa')} / ${cz('trenazer')} / ${cz('smart')}`);
})();

// ── zapis w wersji 2: dodane, usunięte, wymiany, zepsute wpisy, zapis z wersji 1 ──
(() => {
  const pam = {}; global.localStorage = { getItem: (k) => (k in pam ? pam[k] : null), setItem: (k, v) => { pam[k] = String(v); }, removeItem: (k) => { delete pam[k]; } };
  const wczytaj = (z) => { if (z === undefined) delete pam['k2.rowery']; else pam['k2.rowery'] = typeof z === 'string' ? z : JSON.stringify(z); return S.zastosujZapis(S.kopia(S.PRZYKLAD)); };
  const ok1 = wczytaj({ rowery: { superior: { nazwa: 'Stary Zapis', wyglad: { rama: 'strzala' } } } });
  T(ok1.rowery.map((r) => r.nazwa).join() === `Stary Zapis,${S.PRZYKLAD.rowery[1].nazwa}` && ok1.rowery[0].wyglad.rama === 'strzala', 'zapis z wersji 1 (same rowery) nadal działa');
  const nw = { id: 'n-ab12cd', nazwa: 'Nowy Jeden', rodzaj: 'trenazer', masa: null, km: 0, czas: 0, jazdy: 0, od: '2026-12-06', kmTydz: 0, czesci: S.czesciNowego('n-ab12cd', 'smart', '2026-12-06'), ustawienie: SUP.ustawienie, wyglad: { tryb: 'smart', smart: 'studio' } };
  const d2 = wczytaj({ wersja: 2, rowery: { 'n-ab12cd': { nazwa: 'Po Zmianie' } }, dodane: [nw, { ...nw, id: 'zly id' }, { ...nw, id: 'n-ab12cd' }, { id: 'n-zz99zz', nazwa: '<b>', rodzaj: 'x', masa: 'ciężki', km: -5, czesci: [{ id: 'a', typ: 'nie-ma', od: '2026-01-01' }, { id: 'b', typ: 'owijka', od: 'wczoraj' }], ustawienie: { siodlo: 99999 }, wyglad: 'zly' }],
    usuniete: ['superior', 7], wymiany: { 't-lan': { od: '2026-12-01', odKm: 900 }, 'z-kal': { od: 'zle' }, 't-kas': { odKm: -3 } } });
  const nr = d2.rowery.find((r) => r.id === 'n-ab12cd'), zz = d2.rowery.find((r) => r.id === 'n-zz99zz'), trek = d2.rowery.find((r) => r.id === 'trek');
  T(d2.rowery.map((r) => r.id).join() === 'trek,n-ab12cd,n-zz99zz', `wersja 2: usunięty superior, dodane bez duplikatu i bez złego identyfikatora (${d2.rowery.map((r) => r.id)})`);
  T(nr.nazwa === 'Po Zmianie' && S.typRoweru(nr) === 'smart' && nr.wyglad.smart === 'modul' && nr.czesci.length === 1 && nr.masa === null, 'wersja 2: nowy rower z nakładką nazwy z kreatora, zapisany Studio wraca jako Moduł, część owijka, masa nieznana');
  T(zz.nazwa === 'Rower' && zz.rodzaj === 'szosa' && zz.masa === null && zz.km === 0 && zz.czesci.length === 0 && zz.ustawienie.siodlo === SUP.ustawienie.siodlo && S.typRoweru(zz) === 'szosa', `wersja 2: zepsuty nowy rower — pole po polu do domyślnych (${JSON.stringify({ n: zz.nazwa, r: zz.rodzaj, m: zz.masa, km: zz.km, c: zz.czesci.length })})`);
  const lan = trek.czesci.find((c) => c.id === 't-lan'), kas = trek.czesci.find((c) => c.id === 't-kas'), kas0 = S.PRZYKLAD.rowery[1].czesci.find((c) => c.id === 't-kas');
  T(lan.od === '2026-12-01' && lan.odKm === 900 && kas.odKm === kas0.odKm && kas.od === kas0.od, 'wersja 2: wymiana z datą i przebiegiem; zła wymiana pominięta');
  T(wczytaj('nie-json').rowery.length === 2 && wczytaj({ dodane: 'x', usuniete: { a: 1 }, wymiany: [] }).rowery.length === 2, 'zapis nie-JSON i złe typy list — dane przykładowe');
  // siódmy rower z zapisu zostaje (Garaż pilnuje 6 na kopii roboczej; „Anuluj” po usunięciu nie może skasować nowego roweru)
  const sie = [0, 1, 2, 3, 4].map((i) => ({ ...nw, id: `n-ab12c${i}` }));
  T(wczytaj({ wersja: 2, dodane: sie }).rowery.length === 7, 'siedem rowerów z zapisu — żaden nie znika');
  // „Zapisz” Sprzętu: usunięcie, nowy rower, wymiana; nakładka usuniętego roweru sprzątnięta
  wczytaj({ wersja: 2, rowery: { superior: { nazwa: 'Do Usuniecia' }, trek: { nazwa: 'Zostaje' } } });
  const kopia = S.zastosujZapis(S.kopia(S.PRZYKLAD)); kopia.rowery.shift(); kopia.rowery.push(S.kopia(nw)); kopia.rowery[0].czesci[0].od = '2026-12-06';
  S.zapiszSprzet(kopia); const z = JSON.parse(pam['k2.rowery']);
  T(z.wersja === 2 && JSON.stringify(z.usuniete) === '["superior"]' && z.dodane.length === 1 && z.dodane[0].id === 'n-ab12cd' && z.wymiany[kopia.rowery[0].czesci[0].id].od === '2026-12-06' && !z.rowery.superior && z.rowery.trek.nazwa === 'Zostaje',
    `„Zapisz” Sprzętu: ${JSON.stringify({ u: z.usuniete, d: z.dodane.length, w: Object.keys(z.wymiany), r: Object.keys(z.rowery) })}`);
  delete global.localStorage;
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
    rodzaj: zazn('.rk-rodzaj'), tryby: qa('.rk-rodzaj [role=radio]').map((b) => b.dataset.w + (b.getAttribute('aria-disabled') ? '!' : '')).join(','),
    zakladki: qa('.rk-zak [role=tab]').map((b) => b.dataset.zak).join(','),
    model: (q('.rk-rys [data-model]') || { dataset: {} }).dataset.model || null, kolaRys: qa('.rk-rys .rk-kolo').length,
    trenazery: qa('.rk-siatka[aria-label="Model trenażera"] .rk-opcja').length, smarty: qa('.rk-opcja-smart').length, znak: qa('.rk-opcja-smart .rk-smart-znak').map((e) => e.textContent).join(),
    zak: (qa('.rk-zak [role=tab]').find((b) => b.getAttribute('aria-selected') === 'true') || {}).dataset?.zak,
    panel: q('#rk-panel') && q('#rk-panel').getAttribute('aria-labelledby'),
    ramy: qa('.rk-siatka[aria-label="Model ramy"] .rk-opcja').length, rama: zazn('.rk-siatka[aria-label="Model ramy"]'),
    wybranyModel: zazn('.rk-siatka[aria-label="Model trenażera"]'),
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
    const tr = await ev(() => { const x = document.querySelector('.sp-a-karta[data-rower="trek"] .sp-a-rys'); return { dis: x.getAttribute('aria-disabled'), pedzel: !!x.querySelector('.sp-a-dost [class*="paint-brush"]'), model: (x.querySelector('[data-model]') || {}).dataset?.model }; });
    T(tr.dis === null && tr.pedzel && tr.model === 'kolumna', `${nazwa}: karta trenażera — „Dostosuj” czynne, rama na trenażerze Kolumna (${JSON.stringify(tr)})`);
    await klik('.sp-a-kropki [data-i="2"]'); await p.waitForTimeout(500);
    T(await ev(() => document.querySelector('.sp-a-nowy .sp-a-dodaj').getAttribute('aria-disabled')) === null, `${nazwa}: „Dodaj rower” czynne`);
    await klik('.sp-a-kropki [data-i="0"]'); await p.waitForTimeout(500);
    // karta nieaktywna: dotknięcie rysunku tylko ją wybiera, nie otwiera kreatora
    T(await ev(() => document.querySelector('.sp-a-karta:not(.aktywna) .sp-a-rys').tabIndex) === -1, `${nazwa}: rysunek nieaktywnej karty poza Tab`);

    // ── otwarcie ──
    await doKreatora(); let s = await st();
    T(s.widok === 'rower' && s.tytul === 'Dostosuj rower' && s.form === 'tp-rower-form' && s.zapiszOff, `${nazwa}: widok kreatora (${s.widok}, „${s.tytul}”, form ${s.form}, Zapisz ${s.zapiszOff ? 'wył.' : 'WŁ.'})`);
    T(s.fokus === (mysz ? 'rk-nazwa' : 'tp-okno-wstecz'), `${nazwa}: fokus po otwarciu ${s.fokus} (${mysz ? 'nazwa' : 'wróć — bez klawiatury ekranowej'})`);
    T(s.nazwa === SUP.nazwa && s.licznik === `${[...SUP.nazwa].length}/30` && s.napis === SUP.nazwa.toLocaleUpperCase('pl'), `${nazwa}: nazwa, licznik, napis na rurze (${s.nazwa}, ${s.licznik}, ${s.napis})`);
    T(s.rodzaj === 'szosa' && s.tryby === 'szosa,trenazer' && s.zakladki === 'rama,kola,kolor', `${nazwa}: Szosa wybrana, dwa tryby czynne, zakładki szosy (${s.rodzaj}; ${s.tryby}; ${s.zakladki})`);
    T(s.zak === 'rama' && s.panel === 'rk-zak-rama' && s.ramy === S.RAMY.length && S.RAMY.length === 10 && s.rama === W0.rama, `${nazwa}: zakładka Rama, ${s.ramy} ram, wybrana ${s.rama}`);
    T(s.chipy === `${S.rama(W0.rama).nazwa} | ${S.zestaw(W0.kola).nazwa} | ${S.nazwaBarwy(W0.kolor.barwy[0])}`, `${nazwa}: pigułki podsumowania (${s.chipy})`);
    const miniatury = await ev(() => [...document.querySelectorAll('.rk-siatka .rk-opcja-rys svg')].length);
    T(miniatury === 10, `${nazwa}: miniatury ram (${miniatury})`);

    // tryby: Trenażer (zakładki, 5 trenażerów + Moduł, rama na trenażerze), Moduł (Trenażer · Kolor), powrót do Szosy
    await klik('.rk-rodzaj [data-w="trenazer"]'); s = await st();
    T(s.rodzaj === 'trenazer' && s.zakladki === 'trenazer,rama,kola,kolor' && s.zak === 'trenazer' && s.trenazery === 6 && s.smarty === 1 && s.znak === 'Smart bike' && s.wybranyModel === W0.trenazer && s.model === W0.trenazer && s.kolaRys === 1 && !s.zapiszOff && s.szkic,
      `${nazwa}: Trenażer — zakładki ${s.zakladki}, ${s.trenazery} kafelków (w tym ${s.smarty} „${s.znak}”), rysunek ${s.model} z jednym kołem (${s.kolaRys}), „Zapisz” czynne`);
    T(s.chipy === `${S.trenazer(W0.trenazer).nazwa} | ${S.rama(W0.rama).nazwa} | ${S.zestaw(W0.kola).nazwa} | ${S.nazwaBarwy(W0.kolor.barwy[0])}`, `${nazwa}: pigułki trenażera (${s.chipy})`);
    await klik('.rk-siatka [data-w="skrzydlo"]'); s = await st();
    T(s.model === 'skrzydlo' && s.wybranyModel === 'skrzydlo' && s.chipy.startsWith('Skrzydło'), `${nazwa}: wybór trenażera Skrzydło (${s.model}, ${s.chipy})`);
    await klik('.rk-zak [data-zak="kola"]'); s = await st();
    const tabKola = await ev(() => [...document.querySelectorAll('.rk-siatka.kola .rk-opcja')].map((b) => b.dataset.w + ':' + b.querySelectorAll('.rk-kolo').length).join(','));
    T(s.kola === 9 && !tabKola.includes('czasowka') && tabKola.split(',').every((x) => x.endsWith(':1')) && await ev(() => document.querySelector('.rk-siatka.kola').getAttribute('aria-label')) === 'Przednie koło',
      `${nazwa}: Koło na trenażerze — 9 przednich kół, bez Czasówki, każde pojedyncze (${tabKola})`);
    await klik('.rk-zak [data-zak="trenazer"]'); await klik('.rk-siatka [data-w="smart-modul"]'); s = await st();
    T(s.rodzaj === 'trenazer' && s.zakladki === 'trenazer,kolor' && s.zak === 'trenazer' && s.wybranyModel === 'smart-modul' && s.model === 'modul' && s.kolaRys === 0 && s.chipy === `Moduł | ${S.nazwaBarwy(W0.kolor.barwy[0])}`,
      `${nazwa}: Moduł — tryb ${s.rodzaj}, zakładki ${s.zakladki} (bez ramy i koła), rysunek ${s.model} bez kół, pigułki ${s.chipy}`);
    T(await ev(() => !!document.querySelector('.rk-zak .tp-podzakladki-pasek') && document.querySelector('.rk-zak').dataset.ile === '2'), `${nazwa}: Moduł — pasek zakładek przebudowany na dwie`);
    await klik('.rk-siatka [data-w="kolumna"]'); s = await st();
    T(s.zakladki === 'trenazer,rama,kola,kolor' && s.model === 'kolumna' && s.wybranyModel === 'kolumna', `${nazwa}: z Modułu z powrotem na trenażer — wracają Rama i Koło (${s.zakladki})`);
    await klik('.rk-siatka [data-w="smart-modul"]'); await klik('.rk-rodzaj [data-w="szosa"]'); await klik('.rk-rodzaj [data-w="trenazer"]'); s = await st();
    T(s.model === 'modul' && s.zakladki === 'trenazer,kolor' && s.wybranyModel === 'smart-modul', `${nazwa}: Szosa → Trenażer pamięta wybrany Moduł (${s.model})`);
    await klik('.rk-rodzaj [data-w="szosa"]'); s = await st();
    T(s.rodzaj === 'szosa' && s.zakladki === 'rama,kola,kolor' && s.zak === 'rama' && s.model === null && s.kolaRys === 2 && s.zapiszOff && !s.szkic,
      `${nazwa}: powrót do Szosy — wybory z innych trybów nie liczą się jako zmiana (Zapisz ${s.zapiszOff ? 'wył.' : 'WŁ.'}, szkic ${s.szkic})`);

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

    // ── trenażer → rower smart: zapis z okienkiem (opis trybu), Garaż i przeładowanie ──
    if ((await st()).widok === 'profil') { await klik('[data-sekcja="sprzet"]'); await p.waitForTimeout(400); } else await doSprzetu();
    await klik('.sp-a-kropki [data-i="1"]'); await p.waitForTimeout(600); await doKreatora(); s = await st();
    const WT = S.wygladRoweru(S.PRZYKLAD.rowery[1]);
    T(s.tytul === 'Dostosuj rower' && s.rodzaj === 'trenazer' && s.zak === 'trenazer' && s.model === WT.trenazer && s.zapiszOff, `${nazwa}: trenażer otwiera się w trybie Trenażer (${s.rodzaj}, ${s.zak}, ${s.model})`);
    await klik('.rk-zak [data-zak="kola"]'); await klik('.rk-siatka.kola [data-w="gleb85"]'); s = await st();
    T(s.kolo === 'gleb85' && s.kolaRys === 1 && s.chipy.includes('Głębokie 85'), `${nazwa}: przednie koło Głębokie 85 — na rysunku wciąż jedno koło (${s.kolaRys})`);
    await klik('.rk-zak [data-zak="trenazer"]'); await klik('.rk-siatka [data-w="smart-modul"]');
    await klik('[type=submit]'); await p.waitForTimeout(250); s = await st();
    const pwA = await ev(() => [...document.querySelectorAll('#tp-pyt-wyglad .tp-pw-rys')].map((x) => x.getAttribute('aria-label')).join(' / '));
    T(s.pw && s.pwTekst === 'Poprzedni wygląd przepadnie' && pwA === `Teraz: ${S.opisWygladu(S.PRZYKLAD.rowery[1])} / Nowy: Smart bike Moduł, ${S.nazwaBarwy(WT.kolor.barwy[0])}`, `${nazwa}: okienko — opis trybu (${pwA})`);
    await klik('#tp-pyt-wyglad [data-odp="tak"]'); await p.waitForTimeout(400); s = await st(); k = await karta();
    const zt = JSON.parse(s.zapis).rowery.trek;
    T(s.widok === 'sprzet' && k.rower === 'trek' && zt.rodzaj === 'trenazer' && zt.wyglad.tryb === 'smart' && zt.wyglad.smart === 'modul' && zt.wyglad.trenazer === WT.trenazer && zt.wyglad.kola === WT.kola
      && await ev(() => !!document.querySelector('.sp-a-karta.aktywna .rk-korpus[data-model="modul"]')), `${nazwa}: zapis roweru smart — karta trenażera z Modułem, zapis bez wyborów trybu Trenażer (${JSON.stringify(zt.wyglad)})`);
    await p.reload(); await ev(() => document.fonts.ready); await doSprzetu(); await klik('.sp-a-kropki [data-i="1"]'); await p.waitForTimeout(600); await doKreatora(); s = await st();
    T(s.rodzaj === 'trenazer' && s.model === 'modul' && s.zakladki === 'trenazer,kolor' && s.zapiszOff, `${nazwa}: po przeładowaniu kreator otwiera rower smart (${s.rodzaj}, ${s.model})`);
    await klik('[data-akcja="anuluj"]'); await p.waitForTimeout(300);

    // ── powrót z kreatora: Garaż wraca na SWOJE przewinięcie (nie przejmuje kreatora), a straż przewijania kreatora nie
    //    rusza Garażu po szybkim „Anuluj” zaraz po dotknięciu kafelka ──
    const g0 = await ev(() => { const t = document.querySelector('.tp-okno-tresc'); t.scrollTop = Math.min(40, t.scrollHeight - t.clientHeight); return t.scrollTop; });
    await ev(() => document.querySelector('.sp-a-karta.aktywna .sp-a-rys').click()); await p.waitForTimeout(350);
    await ev(() => { document.querySelector('.tp-okno-tresc').scrollTop = 300; }); await p.waitForTimeout(100);
    await klik('.rk-siatka [aria-checked="false"]'); await klik('[data-akcja="anuluj"]'); await p.waitForTimeout(500);
    const g1 = await ev(() => Math.round(document.querySelector('.tp-okno-tresc').scrollTop));
    T((await st()).widok === 'sprzet' && Math.abs(g1 - g0) <= 1, `${nazwa}: po „Anuluj” Garaż na swoim przewinięciu (${g0} → ${g1})`);

    // ── „Dodaj rower” → „Nowy rower”: pusta nazwa, zapis bez okienka, części według trybu, komunikat bez „Cofnij” ──
    await klik('.sp-a-kropki .plus'); await p.waitForTimeout(600); await klik('.sp-a-karta.aktywna .sp-a-dodaj'); await p.waitForTimeout(400); s = await st();
    const ph = await ev(() => document.querySelector('#rk-nazwa').placeholder);
    T(s.widok === 'rower' && s.tytul === 'Nowy rower' && s.nazwa === '' && ph === 'Nazwa roweru' && !s.zapiszOff && s.szkic && s.rodzaj === 'szosa' && s.zak === 'rama',
      `${nazwa}: „Nowy rower” — pusta nazwa z podpowiedzią, „Zapisz” czynne, „Niezapisane zmiany”, Szosa (${s.tytul}, ${s.rodzaj})`);
    await klik('[type=submit]'); await p.waitForTimeout(200); s = await st();
    T(s.widok === 'rower' && s.blad === 'Wpisz nazwę' && !s.pw && !JSON.parse(s.zapis).dodane.length, `${nazwa}: „Zapisz” bez nazwy — błąd, nic nie dodane (${s.blad})`);
    await p.fill('#rk-nazwa', 'Zwift Ride'); await klik('.rk-rodzaj [data-w="trenazer"]'); await klik('.rk-siatka [data-w="smart-modul"]');
    await klik('[type=submit]'); await p.waitForTimeout(450); s = await st();
    const nz = JSON.parse(s.zapis), dod = nz.dodane[0] || {};
    const tst = await ev(() => { const t = document.querySelector('.sp-toast'); return t.hidden ? null : `${t.querySelector('span').textContent}|${t.querySelector('button').hidden ? 'bez' : 'z'} Cofnij`; });
    k = await karta();
    T(!s.pw && s.widok === 'sprzet' && nz.dodane.length === 1 && /^n-[a-z0-9]{4,24}$/.test(dod.id) && dod.nazwa === 'Zwift Ride' && dod.rodzaj === 'trenazer' && dod.wyglad.tryb === 'smart' && dod.wyglad.smart === 'modul' && dod.masa === null && dod.km === 0 && dod.od === '2026-12-06'
      && dod.czesci.map((c) => c.typ).join() === 'owijka', `${nazwa}: nowy rower zapisany bez okienka — w k2.rowery.dodane (${JSON.stringify(dod).slice(0, 160)})`);
    T(k.aria === 'Zwift Ride' && tst === 'Dodano rower · Zwift Ride|bez Cofnij' && (await st()).zapiszOff, `${nazwa}: Garaż — nowa karta wybrana, komunikat bez „Cofnij”, „Zapisz” Sprzętu wyłączone (${k.aria}, ${tst})`);
    await p.reload(); await ev(() => document.fonts.ready); await doSprzetu(); k = await karta();
    const karty3 = await ev(() => [...document.querySelectorAll('.sp-a-karta[data-rower]')].map((x) => x.getAttribute('aria-label')).join(','));
    T(karty3.endsWith(',Zwift Ride') && karty3.split(',').length === 3, `${nazwa}: po przeładowaniu nowy rower w Garażu (${karty3})`);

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
    for (const H of [820, 568]) for (let W = +(process.env.W_OD || 320); W <= +(process.env.W_DO || 1400); W += 10) {     // W_OD/W_DO: wycinek przy szukaniu błędu
      await p.setViewportSize({ width: W, height: H });
      // dwie klatki: wykresy pulpitu POD oknem przerysowują się po zmianie rozmiaru w następnej klatce (ResizeObserver →
      // requestAnimationFrame) i przez tę jedną klatkę dokument bywa szerszy (1000 → 1010 px: 1238 px) — to nie kreator
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      await p.evaluate(() => { const d = document.querySelector('#tp-profil'); if (!d.open) document.querySelector('.tp-bok-ja').click();
        if (d.dataset.widokOkna !== 'rower') { if (d.dataset.widokOkna !== 'sprzet') document.querySelector('[data-sekcja="sprzet"]').click(); document.querySelector('.sp-a-karta.aktywna .sp-a-rys').click(); } });
      for (const [zak, tryb, napis, typ] of [['rama'], ['kola'], ['kolor', 'jednolity'], ['kolor', 'wzor'], ['kolor', 'jednolity', 'napis'], ['trenazer', null, null, 'trenazer'], ['kola', null, null, 'trenazer'], ['kolor', 'wzor', null, 'trenazer'], ['trenazer', null, null, 'modul'], ['kolor', 'wzor', null, 'modul'], ['rama', null, null, 'szosa']]) {
        await p.evaluate(([zak, tryb, napis, typ]) => { if (typ) document.querySelector(`.rk-rodzaj [data-w="${typ === 'modul' ? 'trenazer' : typ}"]`).click();
          // Moduł pamięta się między trybami — zwykły trenażer trzeba wybrać jawnie, inaczej nie ma zakładek Rama i Koło
          if (typ === 'modul' || (typ === 'trenazer' && !document.querySelector(`.rk-zak [data-zak="${zak}"]`))) { document.querySelector('.rk-zak [data-zak="trenazer"]').click(); document.querySelector(`.rk-siatka [data-w="${typ === 'modul' ? 'smart-modul' : 'kolumna'}"]`).click(); }
          document.querySelector(`.rk-zak [data-zak="${zak}"]`).click(); if (tryb) { const b = document.querySelector(`.rk-tryb [data-w="${tryb}"]`); if (b.getAttribute('aria-checked') !== 'true') b.click(); }
          document.querySelector(`.rk-sloty [data-w="${napis ? document.querySelectorAll('.rk-sloty [data-w]').length - 1 : 0}"]`)?.click(); }, [zak, tryb, napis, typ]);
        const u = await p.evaluate(UKLAD), o = `${W}×${H} ${typ ? typ + ' ' : ''}${zak}${tryb ? '/' + tryb : ''}${napis ? '/napis' : ''}`;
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
    console.log(`szerokości 320–1400 × 2 wysokości × 11 stanów (dwa tryby + Moduł) + okienko zapisu: ${zle === przed ? 'OK' : zle - przed + ' błędów'}`);
    await c.close();
  }
  await b.close();
  console.log(`kreator: ${ok} OK, ${zle} źle`); process.exit(zle ? 1 : 0);
})();
