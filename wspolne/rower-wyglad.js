/* Wygląd roweru — katalog (ramy, koła, barwy, wzory) i rysunek (6.12.2026). Projekt: docs/kreator-roweru.md.
 *
 * Wariant B: rower zapisuje WYBORY (rower.wyglad = { rama, kola, kolor: { wzor, barwy, wykonczenie } }), rysunek liczy się
 * z nich przy każdym wyświetleniu. Geometria w milimetrach: środek suportu = 0,0; x do przodu, y w górę (rysunek SVG
 * odwraca y). Każdy model ramy ma inną SYLWETKĘ, nie tylko inne liczby — patrz tabela w projekcie.
 *
 * Malowanie: rury ramy są kreskami SVG; ich kształt (białe kreski) jest MASKĄ, a pod maską leży prostokąt z wzorem.
 * Dzięki temu gwiazdy, pasy czy szachownica „siedzą” na rurach jak lakier, a ten sam wzór działa dla każdej ramy.
 * Identyfikatory w <defs> mają przedrostek z opcji (id) — na jednej stronie stoi naraz kilkanaście rysunków.
 */
(function (global) {
  'use strict';
  const S = global.SPRZET || (typeof require === 'function' ? require('./sprzet.js') : null);

  // ───── ramy: 10 modeli ─────
  // geo: tylna — długość tylnych widełek dolnych; opuszczenie — suport pod osią tylnego koła; rura — rura podsiodłowa (środek
  // suportu → góra); glowka — rura sterowa; offset — wyprzedzenie widelca; kolaP — średnica obręczy z przodu (622 = 700c, 571 = 650c);
  // podkladki — pod mostkiem; mostek: typ (zwykly | zintegrowany | wypust), dl — długość, kat — kąt od poziomu (°, w górę +).
  // rury: szerokość rury NA RYSUNKU (mm): gr górna, dl dolna, ps podsiodłowa, st sterowa, ty tylne dolne, wi tylne górne, wd widelec.
  const R = (id, nazwa, cecha, geo, rury, styl) => ({ id, nazwa, cecha, geo, rury, styl });
  S.RAMY = [
    R('strzala', 'Strzała', 'Aero',
      { tylna: 405, opuszczenie: 72, katSiodla: 73.5, rura: 500, katGlowki: 73, glowka: 140, stack: 548, reach: 386, offset: 45, podkladki: 10, mostek: { typ: 'zintegrowany', dl: 110, kat: 2 } },
      { gr: 34, dl: 54, ps: 42, st: 56, ty: 24, wi: 17, wd: 32 },
      { tylne: 'opuszczone', wysTylnych: 0.5, podsiodlowa: 'wyciecie', widelec: 'prosty', hamulce: 'tarczowe', aero: true }),
    R('piorko', 'Piórko', 'Lekkość',
      { tylna: 408, opuszczenie: 72, katSiodla: 74, rura: 510, katGlowki: 73, glowka: 150, stack: 556, reach: 383, offset: 45, podkladki: 20, mostek: { typ: 'zwykly', dl: 105, kat: 6 } },
      { gr: 24, dl: 33, ps: 28, st: 40, ty: 18, wi: 12, wd: 22 },
      { tylne: 'klasyczne', podsiodlowa: 'zwykla', widelec: 'prosty', hamulce: 'tarczowe' }),
    R('klasyk', 'Klasyk', 'Klasyka',
      { tylna: 415, opuszczenie: 70, katSiodla: 73, rura: 560, katGlowki: 73, glowka: 145, stack: 537, reach: 384, offset: 48, podkladki: 0, mostek: { typ: 'wypust', dl: 100, kat: 0 } },
      { gr: 24, dl: 27, ps: 27, st: 34, ty: 17, wi: 13, wd: 20 },
      { tylne: 'klasyczne', podsiodlowa: 'zwykla', widelec: 'giety', hamulce: 'szczekowe', mufy: true, chrom: true, skora: true }),
    R('maraton', 'Maraton', 'Komfort',
      { tylna: 420, opuszczenie: 78, katSiodla: 73.5, rura: 500, katGlowki: 71.5, glowka: 185, stack: 598, reach: 374, offset: 50, podkladki: 22, mostek: { typ: 'zwykly', dl: 100, kat: 8 } },
      { gr: 30, dl: 44, ps: 34, st: 50, ty: 22, wi: 13, wd: 27 },
      { tylne: 'opuszczone', wysTylnych: 0.42, podsiodlowa: 'zwykla', widelec: 'prosty', hamulce: 'tarczowe', amortyzator: true }),
    R('fala', 'Fala', 'Design',
      { tylna: 408, opuszczenie: 72, katSiodla: 73.7, rura: 520, katGlowki: 73, glowka: 145, stack: 552, reach: 385, offset: 47, podkladki: 10, mostek: { typ: 'zintegrowany', dl: 110, kat: 2 } },
      { gr: 31, dl: 46, ps: 36, st: 50, ty: 22, wi: 16, wd: 28 },
      { tylne: 'fala', wysTylnych: 0.7, podsiodlowa: 'zwykla', widelec: 'fala', gorna: 'luk', hamulce: 'tarczowe' }),
    R('maszt', 'Maszt', 'Wyścig',
      { tylna: 405, opuszczenie: 70, katSiodla: 73.5, rura: 520, katGlowki: 73, glowka: 150, stack: 555, reach: 384, offset: 45, podkladki: 15, mostek: { typ: 'zwykly', dl: 115, kat: 0 } },
      { gr: 32, dl: 46, ps: 38, st: 50, ty: 22, wi: 15, wd: 28 },
      { tylne: 'klasyczne', podsiodlowa: 'maszt', widelec: 'prosty', hamulce: 'tarczowe' }),
    R('igrek', 'Igrek', 'Futuryzm',
      { tylna: 410, opuszczenie: 70, katSiodla: 73.5, rura: 500, katGlowki: 72.5, glowka: 140, stack: 560, reach: 386, offset: 45, podkladki: 10, mostek: { typ: 'zintegrowany', dl: 110, kat: 2 } },
      { gr: 46, dl: 50, ps: 30, st: 52, ty: 22, wi: 20, wd: 30 },
      { tylne: 'belka', podsiodlowa: 'brak', widelec: 'prosty', hamulce: 'tarczowe' }),
    R('taran', 'Taran', 'Moc',
      { tylna: 403, opuszczenie: 70, katSiodla: 73.5, rura: 490, katGlowki: 73.5, glowka: 135, stack: 540, reach: 392, offset: 45, podkladki: 0, mostek: { typ: 'zwykly', dl: 120, kat: -8 } },
      { gr: 40, dl: 64, ps: 46, st: 60, ty: 30, wi: 19, wd: 34 },
      { tylne: 'opuszczone', wysTylnych: 0.6, podsiodlowa: 'zwykla', widelec: 'prosty', hamulce: 'tarczowe', kanty: true }),
    // dwie czasówki (6.12.2026, prośba Fryderyka): kokpit TT — podstawa, podkładki pod przedramiona, przedłużki — liczony z ramy
    // (stack, reach, mostek), nie z ustawienia szosy; przód 700c, więc przedłużki idą nad oponą, a nie w nią
    R('poscig', 'Pościg', 'Czasówka',
      { tylna: 400, opuszczenie: 70, katSiodla: 78, rura: 545, katGlowki: 73, glowka: 95, stack: 478, reach: 432, offset: 45, podkladki: 0, mostek: { typ: 'zintegrowany', dl: 70, kat: -8 } },
      { gr: 36, dl: 56, ps: 48, st: 64, ty: 26, wi: 16, wd: 36 },
      { tylne: 'opuszczone', wysTylnych: 0.4, podsiodlowa: 'wyciecie', widelec: 'prosty', hamulce: 'tarczowe', aero: true, kokpit: { pady: 58, przedluzki: 300, zadarcie: 22 } }),
    R('klinga', 'Klinga', 'Triathlon',
      { tylna: 405, opuszczenie: 72, katSiodla: 80, rura: 500, katGlowki: 72.5, glowka: 130, stack: 535, reach: 420, offset: 45, podkladki: 10, mostek: { typ: 'zintegrowany', dl: 70, kat: -2 } },
      { gr: 42, dl: 60, ps: 54, st: 60, ty: 32, wi: 0, wd: 36 },
      { tylne: 'brak', podsiodlowa: 'wyciecie', widelec: 'prosty', hamulce: 'tarczowe', aero: true, bento: true, kokpit: { pady: 92, przedluzki: 280, zadarcie: 46, bidon: true } }),
  ];

  // ───── koła: 10 zestawów (przód + tył) ─────
  // typ: szprychy | ramiona | dysk; gl — głębokość obręczy (mm); n — szprychy albo ramiona; mat — karbon | alu | alu-srebrne
  const KO = (id, nazwa, opis, przod, tyl) => ({ id, nazwa, opis, przod, tyl: tyl || przod });
  S.KOLA = [
    KO('klasyk32', 'Klasyk 32', 'Aluminium · 18 mm', { typ: 'szprychy', gl: 18, n: 32, mat: 'alu-srebrne', skos: 0.42, skinwall: true }),
    KO('lekkie24', 'Lekkie 24', 'Aluminium · 25 mm', { typ: 'szprychy', gl: 25, n: 24, mat: 'alu', skos: 0.3 }),
    KO('gory35', 'Wspinaczka 35', 'Karbon · 35 mm', { typ: 'szprychy', gl: 35, n: 21, mat: 'karbon', skos: 0.16 }),
    KO('uni50', 'Uniwersalne 50', 'Karbon · 50 mm', { typ: 'szprychy', gl: 50, n: 24, mat: 'karbon', skos: 0.14 }),
    KO('aero65', 'Aero 65', 'Karbon · 65 mm', { typ: 'szprychy', gl: 65, n: 20, mat: 'karbon', skos: 0.12 }),
    KO('gleb85', 'Głębokie 85', 'Karbon · 85 mm', { typ: 'szprychy', gl: 85, n: 18, mat: 'karbon', skos: 0.1 }),
    KO('fala58', 'Fala 58', 'Karbon · 52–62 mm', { typ: 'szprychy', gl: 57, n: 24, mat: 'karbon', skos: 0.12, fala: true }),
    KO('piec', 'Pięć ramion', 'Karbon · 5 ramion', { typ: 'ramiona', gl: 48, n: 5, mat: 'karbon' }),
    KO('trzy', 'Trzy ramiona', 'Karbon · 3 ramiona', { typ: 'ramiona', gl: 55, n: 3, mat: 'karbon' }),
    KO('czasowka', 'Czasówka', 'Trzy ramiona · dysk', { typ: 'ramiona', gl: 55, n: 3, mat: 'karbon' }, { typ: 'dysk', gl: 0, mat: 'karbon' }),
  ];

  // ───── barwy: 20 w rodzinach (neutralne, czerwienie, żółcie i zielenie, błękity, fiolety i róże) ─────
  S.PALETA = [
    ['#F7F8FA', 'Biel'], ['#C5CCD6', 'Srebro'], ['#4A5262', 'Grafit'], ['#15181F', 'Czerń'],
    ['#D7262E', 'Czerwień'], ['#7A1E2C', 'Bordo'], ['#FF6A13', 'Pomarańcz'], ['#B8693D', 'Miedź'],
    ['#FFD21F', 'Żółć'], ['#A4D233', 'Limonka'], ['#1F9D55', 'Zieleń'], ['#0F4D3A', 'Butelkowa'],
    ['#0EA597', 'Turkus'], ['#3BA5F5', 'Błękit'], ['#2F5BEA', 'Kobalt'], ['#1B2A55', 'Granat'],
    ['#7C5CFA', 'Fiolet'], ['#5B2A6E', 'Śliwka'], ['#FF5FA2', 'Róż'], ['#F4B9C8', 'Pudrowy'],
  ].map(([hex, nazwa]) => ({ hex, nazwa }));
  S.nazwaBarwy = (hex) => { const b = S.PALETA.find((x) => x.hex.toLowerCase() === String(hex).toLowerCase()); return b ? b.nazwa : 'Własny'; };

  // ───── wzory: każdy ma części (sloty barw) i zestawienie startowe ─────
  const WZ = (id, nazwa, czesci, barwy) => ({ id, nazwa, czesci, barwy });
  S.WZORY = [
    WZ('gwiazdy', 'Gwiazdy', ['Rama', 'Gwiazdy'], ['#1B2A55', '#FFD21F']),
    WZ('trzypasy', 'Trzy pasy', ['Pas 1', 'Pas 2', 'Pas 3'], ['#1F9D55', '#F7F8FA', '#D7262E']),
    WZ('gradient', 'Gradient', ['Przód', 'Tył'], ['#FF5FA2', '#2F5BEA']),
    WZ('podzial', 'Podział', ['Przód', 'Tył'], ['#F7F8FA', '#D7262E']),
    WZ('groszki', 'Groszki', ['Rama', 'Groszki'], ['#F7F8FA', '#D7262E']),
    WZ('meta', 'Meta', ['Pole 1', 'Pole 2'], ['#15181F', '#F7F8FA']),
    WZ('blyskawice', 'Błyskawice', ['Rama', 'Błyskawice'], ['#15181F', '#FFD21F']),
    WZ('moro', 'Moro', ['Tło', 'Plamy 1', 'Plamy 2'], ['#5E6B47', '#2E3A26', '#A89F6E']),
    WZ('tecza', 'Tęcza', ['Rama'], ['#F7F8FA']),
    WZ('karbon', 'Karbon', ['Akcent'], ['#FF6A13']),
  ];
  S.TECZA = ['#2B6FD6', '#D7262E', '#15181F', '#FFD21F', '#1F9D55'];     // pasy mistrza świata — stałe barwy
  S.WYKONCZENIA = [{ id: 'polysk', nazwa: 'Połysk' }, { id: 'mat', nazwa: 'Mat' }, { id: 'metalik', nazwa: 'Metalik' }];

  const rama = (id) => S.RAMY.find((r) => r.id === id) || S.RAMY[1];
  const zestaw = (id) => S.KOLA.find((k) => k.id === id) || S.KOLA[1];
  S.rama = rama; S.zestaw = zestaw;
  S.wzor = (id) => S.WZORY.find((w) => w.id === id) || null;

  // ───── wygląd: wartości domyślne i sprawdzanie zapisu ─────
  const HEX = /^#[0-9a-f]{6}$/i;
  S.domyslnyWyglad = (rower) => ({
    rama: rower && rower.rodzaj === 'trenazer' ? 'piorko' : 'maraton',
    kola: 'lekkie24',
    kolor: { wzor: 'jednolity', barwy: [rower && S.RODZAJE[rower.rodzaj] ? S.RODZAJE[rower.rodzaj].kolor : '#0EA597'], wykonczenie: 'polysk' },
    napis: 'auto',
  });
  // zepsuty albo obcy wpis wraca do wartości domyślnej — pole po polu, żeby jedna zła liczba nie kasowała reszty
  S.normujWyglad = (w, rower) => {
    const d = S.domyslnyWyglad(rower), o = w && typeof w === 'object' ? w : {}, k = o.kolor && typeof o.kolor === 'object' ? o.kolor : {};
    const wz = k.wzor === 'jednolity' ? null : S.wzor(k.wzor);
    const ile = wz ? wz.czesci.length : 1, start = wz ? wz.barwy : d.kolor.barwy;
    const barwy = Array.from({ length: ile }, (_, i) => (Array.isArray(k.barwy) && HEX.test(k.barwy[i]) ? k.barwy[i].toUpperCase() : start[i]));
    return {
      rama: S.RAMY.some((r) => r.id === o.rama) ? o.rama : d.rama,
      kola: S.KOLA.some((r) => r.id === o.kola) ? o.kola : d.kola,
      kolor: { wzor: wz ? wz.id : 'jednolity', barwy, wykonczenie: S.WYKONCZENIA.some((x) => x.id === k.wykonczenie) ? k.wykonczenie : 'polysk' },
      napis: o.napis === 'brak' ? 'brak' : HEX.test(o.napis) ? o.napis.toUpperCase() : 'auto',
    };
  };
  S.wygladRoweru = (rower) => S.normujWyglad(rower && rower.wyglad, rower);

  // ───── nazwa roweru ─────
  S.MAKS_NAZWY = 30;
  const ZNAKI = /^[\p{L}\p{N}]+(?:[ \-'’.\/&+]+[\p{L}\p{N}]+)*[.+]?$/u;
  S.oczyscNazwe = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  S.sprawdzNazwe = (s) => {
    const t = S.oczyscNazwe(s);
    if (!t) return 'Wpisz nazwę';
    if (Array.from(t).length > S.MAKS_NAZWY) return `Najwyżej ${S.MAKS_NAZWY} znaków`;
    if (!ZNAKI.test(t)) return 'Niedozwolony znak';
    return '';
  };

  // ───── zapis: localStorage (k2.rowery) — nazwa, rodzaj i wygląd każdego roweru ─────
  const KLUCZ = 'k2.rowery';
  S.wczytajZapis = () => {
    try { const z = JSON.parse(global.localStorage.getItem(KLUCZ) || 'null'); return z && z.rowery && typeof z.rowery === 'object' ? z.rowery : {}; }
    catch (e) { return {}; }
  };
  // nakłada zapisane zmiany na rowery (kopię roboczą Sprzętu); nieznane klucze zostają w spokoju
  S.zastosujZapis = (dane) => {
    const z = S.wczytajZapis();
    dane.rowery.forEach((r) => {
      const w = z[r.id]; if (!w || typeof w !== 'object') return;
      if (typeof w.nazwa === 'string' && !S.sprawdzNazwe(w.nazwa)) r.nazwa = S.oczyscNazwe(w.nazwa);
      if (w.rodzaj && S.RODZAJE[w.rodzaj]) r.rodzaj = w.rodzaj;
      if (w.wyglad) r.wyglad = S.normujWyglad(w.wyglad, r);
    });
    return dane;
  };
  S.zapiszRower = (id, zmiany) => {
    const z = S.wczytajZapis();
    z[id] = { nazwa: zmiany.nazwa, rodzaj: zmiany.rodzaj, wyglad: zmiany.wyglad };
    try { global.localStorage.setItem(KLUCZ, JSON.stringify({ wersja: 1, rowery: z })); return { ok: true, trwale: true }; }
    catch (e) { return { ok: true, trwale: false }; }
  };

  // ═════════════════════════════ geometria ═════════════════════════════
  const rad = (d) => (d * Math.PI) / 180;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, k) => [a[0] * k, a[1] * k];
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const dlug = (a) => Math.hypot(a[0], a[1]);
  const jedn = (a) => mul(a, 1 / (dlug(a) || 1));
  const prost = (a) => [-a[1], a[0]];                 // obrót o 90° w lewo (przy y w górę)
  const OPONA = 25;

  S.geometriaRamy = (rm, u) => {
    const g = rm.geo, st = rm.styl, ha = rad(g.katGlowki), sa = rad(g.katSiodla);
    const d = [Math.cos(ha), -Math.sin(ha)];           // oś sterów, w dół
    const n = [Math.sin(ha), Math.cos(ha)];            // prostopadle do osi sterów, do przodu
    const sd = [-Math.cos(sa), Math.sin(sa)];          // rura podsiodłowa, w górę
    const P = {};
    P.RobT = 311; P.RT = P.RobT + OPONA;
    P.RobP = (g.kolaP || 622) / 2; P.RP = P.RobP + OPONA;
    P.ziemia = g.opuszczenie - P.RT;
    P.bb = [0, 0];
    P.tyl = [-Math.sqrt(g.tylna ** 2 - g.opuszczenie ** 2), g.opuszczenie];
    const yP = P.ziemia + P.RP;                         // oś przedniego koła (mniejsze koło = niżej)
    P.glG = [g.reach, g.stack];
    P.glD = add(P.glG, mul(d, g.glowka));
    const L = (P.glD[1] + g.offset * n[1] - yP) / Math.sin(ha);
    P.L = L;
    P.przod = add(add(P.glD, mul(d, L)), mul(n, g.offset));
    P.korona = add(P.glD, mul(d, 20));
    P.rG = mul(sd, g.rura);
    P.ttT = mul(sd, g.rura - 22); P.ttP = add(P.glG, mul(d, 24));
    P.dtP = add(P.glD, mul(d, -30));
    // tylne widełki górne: do szczytu rury podsiodłowej albo opuszczone niżej (Klinga i Igrek nie mają ich wcale)
    P.ssG = st.tylne === 'opuszczone' || st.tylne === 'fala' ? mul(sd, g.rura * (st.wysTylnych || 0.55)) : mul(sd, g.rura - 48);
    // ustawienie zawodnika: wysokość siodła wzdłuż osi rury podsiodłowej, cofnięcie nosa siodła
    P.siodlo = mul(sd, u.siodlo);
    // czasówka: stromy kąt siodła przesuwa siodło do przodu — nos ~13 cm przed zaciskiem, nie w punkcie z ustawienia szosy
    P.nos = st.kokpit ? [P.siodlo[0] + 128, P.siodlo[1]] : [-u.cofniecie, P.siodlo[1]];
    // kokpit z modelu ramy: podkładki → zacisk mostka → kierownica
    const m = g.mostek, km = rad(m.kat);
    if (m.typ === 'wypust') {
      P.wypust = add(P.glG, mul(d, -62));
      P.kier = add(P.wypust, [Math.cos(km) * m.dl, Math.sin(km) * m.dl]);
    } else {
      P.podkl = add(P.glG, mul(d, -(g.podkladki + (st.amortyzator ? 30 : 0))));
      P.mostek = add(P.podkl, mul(d, -19));
      P.kier = add(P.mostek, [Math.cos(km) * m.dl, Math.sin(km) * m.dl]);
    }
    const kat = rad(-32);                               // korba „na czwartą”
    P.pedal = [Math.cos(kat) * u.korby, Math.sin(kat) * u.korby];
    P.zebatka = 104; P.kaseta = 52;
    P.lancG = [add(P.bb, [6, P.zebatka]), add(P.tyl, [0, P.kaseta])];
    P.przerz = [add(P.tyl, [14, -46]), add(P.tyl, [30, -98])];
    P.licznik = add(P.kier, [62, 9]); P.licznikM = P.kier;
    // kokpit TT: P.kier to środek podstawy; nad nią podkładki (pady), od nich przedłużki zadarte na końcu
    if (st.kokpit) {
      const k = st.kokpit;
      P.pad = add(P.kier, [-8, k.pady]);
      P.ext0 = add(P.pad, [-34, 6]); P.ext1 = add(P.pad, [k.przedluzki - 74, 6]); P.ext2 = add(P.pad, [k.przedluzki, 6 + k.zadarcie]);
      if (k.bidon) { P.licznik = add(P.ext1, [-96, 24]); P.licznikM = add(P.ext1, [-96, 0]); }
      else { P.licznik = add(P.kier, [72, 26]); P.licznikM = add(P.kier, [60, 4]); }
    }
    return { g, st, P, d, n, sd, u };
  };

  // ═════════════════════════════ rysunek: narzędzia ═════════════════════════════
  const f1 = (x) => Math.round(x * 10) / 10;
  const pt = (a) => `${f1(a[0])} ${f1(-a[1])}`;           // punkt w układzie SVG (y w dół)
  const kolo = (c, r, s) => `<circle cx="${f1(c[0])}" cy="${f1(-c[1])}" r="${f1(r)}"${s ? ' ' + s : ''}/>`;
  const linia = (a, b, s) => `<path d="M${pt(a)}L${pt(b)}"${s ? ' ' + s : ''}/>`;
  let licznikId = 0;

  // jasność względna (WCAG) — do wyboru barwy napisu na rurze
  S.jasnosc = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const kontrast = (hex) => (S.jasnosc(hex) > 0.42 ? '#121826' : '#FFFFFF');
  const mieszaj = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

  // rury ramy jako lista kresek: { d, w, s } (s — dodatkowe atrybuty, np. pathLength i przerywanie przy zwężeniu belki)
  function rury(G, rm) {
    const P = G.P, r = rm.rury, st = rm.styl, sd = G.sd, d = G.d, n = G.n, T = [];
    const Q = (a, c, b) => `M${pt(a)}Q${pt(c)} ${pt(b)}`, C = (a, c1, c2, b) => `M${pt(a)}C${pt(c1)} ${pt(c2)} ${pt(b)}`, Lp = (a, b) => `M${pt(a)}L${pt(b)}`;
    // tylne widełki dolne
    T.push({ k: 'ty', d: Lp(P.tyl, P.bb), w: r.ty });
    // tylne widełki górne
    if (st.tylne === 'fala') {
      const v = sub(P.ssG, P.tyl), p = jedn(prost(v));
      T.push({ k: 'wi', d: C(P.tyl, add(lerp(P.tyl, P.ssG, 0.33), mul(p, 26)), add(lerp(P.tyl, P.ssG, 0.66), mul(p, -26)), P.ssG), w: r.wi });
    } else if (st.tylne !== 'belka' && st.tylne !== 'brak') T.push({ k: 'wi', d: Lp(P.tyl, P.ssG), w: r.wi });
    // rura podsiodłowa (albo maszt; Igrek nie ma jej wcale)
    if (st.podsiodlowa !== 'brak') {
      const szczyt = st.podsiodlowa === 'maszt' ? mul(sd, G.u.siodlo - 62) : P.rG;
      if (st.podsiodlowa === 'wyciecie') T.push({ k: 'ps', d: Q(P.bb, add(mul(szczyt, 0.42), mul([Math.sin(rad(G.g.katSiodla)), Math.cos(rad(G.g.katSiodla))], 30)), szczyt), w: r.ps });
      else T.push({ k: 'ps', d: Lp(P.bb, szczyt), w: r.ps });
    }
    // widelec
    const L = P.L;
    if (st.widelec === 'giety') T.push({ k: 'wd', d: C(P.korona, add(P.glD, mul(d, L * 0.6)), add(add(P.glD, mul(d, L * 0.95)), mul(n, G.g.offset * 0.15)), P.przod), w: r.wd });
    else if (st.widelec === 'fala') T.push({ k: 'wd', d: C(P.korona, add(add(P.glD, mul(d, L * 0.38)), mul(n, -24)), add(add(P.glD, mul(d, L * 0.72)), mul(n, 44)), P.przod), w: r.wd });
    else T.push({ k: 'wd', d: Q(P.korona, add(P.glD, mul(d, L * 0.72)), P.przod), w: r.wd });
    // rura dolna
    T.push({ k: 'dl', d: Lp(P.bb, P.dtP), w: r.dl });
    // rura górna albo belka Igreka (zwęża się ku tyłowi: trzy kreski tej samej ścieżki o różnej długości)
    if (st.tylne === 'belka') {
      const b = belka(G), sc = C(b[0], b[1], b[2], b[3]);
      T.push({ k: 'be', d: sc, w: r.wi });
      T.push({ k: 'be', d: sc, w: (r.gr + r.wi) / 2, s: 'pathLength="100" stroke-dasharray="66 200"' });
      T.push({ k: 'be', d: sc, w: r.gr, s: 'pathLength="100" stroke-dasharray="38 200"' });
      const m = punktMasztu(b, sd);
      P.masztD = m; P.masztG = mul(sd, G.u.siodlo - 62);
      T.push({ k: 'ps', d: Lp(m, P.masztG), w: r.ps });
    } else if (st.gorna === 'luk') T.push({ k: 'gr', d: Q(P.ttT, add(lerp(P.ttT, P.ttP, 0.5), [0, 16]), P.ttP), w: r.gr });
    else T.push({ k: 'gr', d: Lp(P.ttT, P.ttP), w: r.gr });
    // rura sterowa
    T.push({ k: 'st', d: Lp(add(P.glG, mul(d, -4)), add(P.glD, mul(d, 2))), w: r.st });
    return T;
  }
  function belka(G) {
    const P = G.P, s = add(P.glG, mul(G.d, 34));
    return [s, add(s, [-250, 40]), add(P.tyl, [150, 360]), P.tyl];
  }
  const bez = (b, t) => { const u = 1 - t; return [0, 1].map((i) => u * u * u * b[0][i] + 3 * u * u * t * b[1][i] + 3 * u * t * t * b[2][i] + t * t * t * b[3][i]); };
  // miejsce, w którym oś rury podsiodłowej przecina belkę Igreka — stąd wyrasta maszt siodła
  function punktMasztu(b, sd) {
    let best = null, m = Infinity;
    for (let i = 0; i <= 200; i++) { const p = bez(b, i / 200), c = Math.abs(p[0] * sd[1] - p[1] * sd[0]); if (c < m && p[1] > 200) { m = c; best = p; } }
    return best;
  }

  // ═════════════════════════════ malowanie (wzory) ═════════════════════════════
  // zwraca { defs, tlo } — warstwę do położenia pod maską kształtu ramy; b = prostokąt w układzie SVG { x, y, w, h }
  const gwiazda = (cx, cy, r, obrot) => {
    const p = [];
    for (let i = 0; i < 10; i++) { const a = rad(obrot - 90 + i * 36), q = i % 2 ? r * 0.42 : r; p.push(`${f1(cx + Math.cos(a) * q)},${f1(cy + Math.sin(a) * q)}`); }
    return `<polygon points="${p.join(' ')}"/>`;
  };
  function losowe(ziarno) { let a = ziarno; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function plama(cx, cy, r, los) {
    const k = 7, p = [];
    for (let i = 0; i < k; i++) { const a = (i / k) * Math.PI * 2, q = r * (0.65 + los() * 0.55); p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.7]); }
    let s = `M${f1((p[0][0] + p[k - 1][0]) / 2)} ${f1((p[0][1] + p[k - 1][1]) / 2)}`;
    for (let i = 0; i < k; i++) { const a = p[i], b = p[(i + 1) % k]; s += `Q${f1(a[0])} ${f1(a[1])} ${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2)}`; }
    return `<path d="${s}Z"/>`;
  }
  S.malowanie = (kolor, b, id) => {
    const c = kolor.barwy, rect = (fill) => `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" fill="${fill}"/>`;
    let defs = '', tlo = '';
    const wzorek = (nazwa, w, h, tresc, obrot) => { defs += `<pattern id="${id}-${nazwa}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${obrot ? ` patternTransform="rotate(${obrot})"` : ''}>${tresc}</pattern>`; return `url(#${id}-${nazwa})`; };
    switch (kolor.wzor) {
      case 'gwiazdy':
        tlo = rect(c[0]) + rect(wzorek('w', 92, 92, `<g fill="${c[1]}">${gwiazda(24, 26, 21, 8)}${gwiazda(70, 68, 14, -14)}${gwiazda(76, 16, 7, 20)}</g>`));
        break;
      case 'trzypasy': {
        const s = b.h * 0.55, x1 = b.x + b.w * 0.36, x2 = b.x + b.w * 0.64, y0 = b.y, y1 = b.y + b.h;
        const pas = (xa, xb, f) => `<polygon fill="${f}" points="${f1(xa + s / 2)},${f1(y0)} ${f1(xb + s / 2)},${f1(y0)} ${f1(xb - s / 2)},${f1(y1)} ${f1(xa - s / 2)},${f1(y1)}"/>`;
        tlo = pas(b.x - s, x1, c[0]) + pas(x1, x2, c[1]) + pas(x2, b.x + b.w + s, c[2]);
        break;
      }
      case 'gradient':
        defs += `<linearGradient id="${id}-g" gradientUnits="userSpaceOnUse" x1="${f1(b.x + b.w * 0.15)}" y1="${f1(b.y + b.h)}" x2="${f1(b.x + b.w * 0.85)}" y2="${f1(b.y)}"><stop offset="0" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[0]}"/></linearGradient>`;
        tlo = rect(`url(#${id}-g)`);
        break;
      case 'podzial': {
        const xm = b.x + b.w * 0.5, s = b.h * 0.7;
        tlo = rect(c[0]) + `<polygon fill="${c[1]}" points="${f1(b.x)},${f1(b.y)} ${f1(xm + s / 2)},${f1(b.y)} ${f1(xm - s / 2)},${f1(b.y + b.h)} ${f1(b.x)},${f1(b.y + b.h)}"/>`;
        break;
      }
      case 'groszki':
        tlo = rect(c[0]) + rect(wzorek('w', 56, 56, `<g fill="${c[1]}"><circle cx="14" cy="14" r="12"/><circle cx="42" cy="42" r="12"/></g>`));
        break;
      case 'meta':
        tlo = rect(wzorek('w', 52, 52, `<rect width="52" height="52" fill="${c[0]}"/><g fill="${c[1]}"><rect width="26" height="26"/><rect x="26" y="26" width="26" height="26"/></g>`, -18));
        break;
      case 'blyskawice': {
        const bolt = (x, y, k, o) => `<polygon transform="translate(${x} ${y}) rotate(${o}) scale(${k})" points="6,-22 -8,3 0,3 -5,22 9,-4 1,-4 6,-22"/>`;
        tlo = rect(c[0]) + rect(wzorek('w', 120, 110, `<g fill="${c[1]}">${bolt(30, 30, 1.5, 12)}${bolt(88, 82, 1.1, -18)}</g>`));
        break;
      }
      case 'moro': {
        const los = losowe(7);
        let p1 = '', p2 = '';
        for (let i = 0; i < 46; i++) { const x = b.x + los() * b.w, y = b.y + los() * b.h, r = 34 + los() * 52; if (i % 2) p2 += plama(x, y, r, los); else p1 += plama(x, y, r, los); }
        tlo = rect(c[0]) + `<g fill="${c[1]}">${p1}</g><g fill="${c[2]}">${p2}</g>`;
        break;
      }
      case 'tecza': {
        const g = 13, y = b.y + b.h * 0.4;
        tlo = rect(c[0]) + S.TECZA.map((f, i) => `<rect x="${f1(b.x)}" y="${f1(y + i * g)}" width="${f1(b.w)}" height="${g}" fill="${f}"/>`).join('');
        break;
      }
      case 'karbon': {
        const splot = wzorek('w', 14, 14, '<rect width="14" height="14" fill="#1D2027"/><rect width="7" height="7" fill="#2C3038"/><rect x="7" y="7" width="7" height="7" fill="#2C3038"/><path d="M0 7h7M7 0v7M7 14v-7M14 7h-7" stroke="#151820" stroke-width="1"/>', 45);
        const xm = b.x + b.w * 0.62, s = b.h * 0.5, y0 = b.y, y1 = b.y + b.h;
        const pas = (xa, sz) => `<polygon fill="${c[0]}" points="${f1(xa + s / 2)},${f1(y0)} ${f1(xa + sz + s / 2)},${f1(y0)} ${f1(xa + sz - s / 2)},${f1(y1)} ${f1(xa - s / 2)},${f1(y1)}"/>`;
        tlo = rect(splot) + pas(xm, 34) + pas(xm + 52, 12);
        break;
      }
      default:
        tlo = rect(c[0]);
    }
    return { defs, tlo };
  };
  // barwa, na której stoi napis na rurze dolnej — od niej zależy, czy napis jest jasny, czy ciemny
  S.barwaPodNapisem = (kolor) => {
    const c = kolor.barwy;
    if (kolor.wzor === 'karbon') return '#1D2027';
    if (kolor.wzor === 'gradient') return mieszaj(c[0], c[1], 0.45);
    if (kolor.wzor === 'trzypasy') return c[1];
    return c[0];
  };

  // barwa napisu z nazwą roweru: 'auto' — z kontrastu z lakierem pod napisem (przy karbonie — barwa akcentu), 'brak' — bez
  // napisu (null), inaczej wybrana barwa. Kreator pokazuje tę samą barwę w kółku pigułki „Napis”
  S.barwaNapisu = (w) => {
    if (w.napis === 'brak') return null;
    if (HEX.test(w.napis)) return w.napis;
    return w.kolor.wzor === 'karbon' ? w.kolor.barwy[0] : kontrast(S.barwaPodNapisem(w.kolor));
  };

  // ═════════════════════════════ koła ═════════════════════════════
  const BARWY_KOL = { karbon: { obr: '#1E2229', blask: '#3B414D', szpr: '#2A2F38', piasta: '#3A404C' }, alu: { obr: '#262A32', blask: '#555D6B', szpr: '#2E333D', piasta: '#8C96A8' }, 'alu-srebrne': { obr: '#B9C1CC', blask: '#E3E8EE', szpr: '#C3CAD5', piasta: '#AEB6C3' } };
  // kolo o środku c, promieniu obręczy Rob; m — opis koła z S.KOLA (przód albo tył); akcent — barwa naklejek
  function rysujKolo(c, Rob, m, akcent, id, rotor) {
    const B = BARWY_KOL[m.mat] || BARWY_KOL.karbon, o = [], cx = f1(c[0]), cy = f1(-c[1]);
    const wew = Rob - m.gl;                         // wewnętrzna krawędź obręczy
    if (rotor) o.push(kolo(c, 80, 'fill="none" stroke="#AAB3C1" stroke-width="8"'), kolo(c, 66, 'fill="none" stroke="#7E8899" stroke-width="2.5"'));
    if (m.typ === 'dysk') {
      o.push(`<circle cx="${cx}" cy="${cy}" r="${f1(Rob)}" fill="url(#${id}-dysk)"/>`);
      o.push(kolo(c, Rob - 4, `fill="none" stroke="${B.blask}" stroke-width="3" opacity=".7"`));
      o.push(`<circle cx="${cx}" cy="${cy}" r="${f1(Rob - 44)}" fill="none" stroke="${akcent}" stroke-width="16" pathLength="100" stroke-dasharray="10 40" transform="rotate(-30 ${cx} ${cy})"/>`);
      o.push(kolo(c, 34, `fill="${B.piasta}"`), kolo(c, 12, 'fill="#1A1D23"'));
    } else if (m.typ === 'ramiona') {
      const a0 = -90, w0 = 74, w1 = 30, r0 = 30;
      for (let i = 0; i < m.n; i++) {
        const a = rad(a0 + (i * 360) / m.n), u = [Math.cos(a), Math.sin(a)], p = prost(u);
        const A = add(c, add(mul(u, r0), mul(p, w0 / 2))), Bp = add(c, add(mul(u, wew + 4), mul(p, w1 / 2))), Cp = add(c, add(mul(u, wew + 4), mul(p, -w1 / 2))), D = add(c, add(mul(u, r0), mul(p, -w0 / 2)));
        o.push(`<path d="M${pt(A)}L${pt(Bp)}L${pt(Cp)}L${pt(D)}Z" fill="${B.obr}" stroke="${B.obr}" stroke-width="6" stroke-linejoin="round"/>`);
        o.push(`<path d="M${pt(add(c, add(mul(u, r0 + 20), mul(p, w0 / 2 - 8))))}L${pt(add(c, add(mul(u, wew - 4), mul(p, w1 / 2 - 4))))}" stroke="${B.blask}" stroke-width="3" opacity=".55"/>`);
      }
      o.push(kolo(c, Rob - m.gl / 2, `fill="none" stroke="${B.obr}" stroke-width="${m.gl}"`));
      o.push(kolo(c, Rob - 2, `fill="none" stroke="${B.blask}" stroke-width="2.5" opacity=".8"`));
      o.push(kolo(c, 40, `fill="${B.obr}"`), kolo(c, 16, `fill="${B.piasta}"`));
    } else {
      const s = [];
      for (let i = 0; i < m.n; i++) {
        const a = (i / m.n) * Math.PI * 2, b = a + (i % 2 ? m.skos : -m.skos);
        s.push(linia(add(c, [Math.cos(a) * 22, Math.sin(a) * 22]), add(c, [Math.cos(b) * (wew + 2), Math.sin(b) * (wew + 2)])));
      }
      o.push(`<g stroke="${B.szpr}" stroke-width="${m.mat === 'alu-srebrne' ? 2.2 : 2.8}">${s.join('')}</g>`);
      if (m.fala) {
        const zew = [], we = [];
        for (let i = 0; i <= 144; i++) { const a = (i / 144) * Math.PI * 2; zew.push(`${f1(c[0] + Math.cos(a) * Rob)},${f1(-c[1] - Math.sin(a) * Rob)}`); const r = Rob - (m.gl + 5 * Math.sin(a * 9)); we.push(`${f1(c[0] + Math.cos(a) * r)},${f1(-c[1] - Math.sin(a) * r)}`); }
        o.push(`<path d="M${zew.join('L')}ZM${we.reverse().join('L')}Z" fill="${B.obr}" fill-rule="evenodd"/>`);
      } else o.push(kolo(c, Rob - m.gl / 2, `fill="none" stroke="${B.obr}" stroke-width="${m.gl}"`));
      o.push(kolo(c, Rob - 2, `fill="none" stroke="${B.blask}" stroke-width="${m.mat === 'karbon' ? 2.5 : 4}" opacity=".85"`));
      if (m.mat === 'karbon' && m.gl >= 35) o.push(`<circle cx="${cx}" cy="${cy}" r="${f1(Rob - m.gl * 0.5)}" fill="none" stroke="${akcent}" stroke-width="${f1(m.gl * 0.3)}" pathLength="100" stroke-dasharray="8 42" transform="rotate(-28 ${cx} ${cy})"/>`);
      o.push(kolo(c, 22, `fill="${B.piasta}"`), kolo(c, 9, 'fill="#1A1D23"'));
    }
    // opona: czarna, a w Klasyku z jasną ścianką
    o.push(kolo(c, Rob + OPONA / 2, `fill="none" stroke="#1A1D24" stroke-width="${OPONA}"`));
    if (m.skinwall) o.push(kolo(c, Rob + 6, 'fill="none" stroke="#C9A46C" stroke-width="9"'));
    o.push(kolo(c, Rob + OPONA - 5, 'fill="none" stroke="rgba(255,255,255,.10)" stroke-width="3"'));
    return `<g class="rk-kolo">${o.join('')}</g>`;
  }
  const defsKol = (id) => `<radialGradient id="${id}-dysk"><stop offset="0" stop-color="#2E333D"/><stop offset=".75" stop-color="#20242C"/><stop offset="1" stop-color="#16191F"/></radialGradient>`;

  // pojedyncze koło do kafelka wyboru (zestaw: tył, a przy czasówce — przód, bo tył to sam dysk)
  S.svgKola = (idZestawu, akcent, id) => {
    const z = zestaw(idZestawu), pfx = id || `rk${++licznikId}`, m = z.tyl;
    const c = [0, 0], R0 = 311 + OPONA + 6;
    const dwa = z.przod.typ !== z.tyl.typ;
    const svg = dwa
      ? `<svg viewBox="${-R0} ${-R0} ${R0 * 3.1} ${R0 * 2}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defsKol(pfx)}</defs>${rysujKolo([R0 * 1.1, 0], 311, z.przod, akcent, pfx)}${rysujKolo(c, 311, z.tyl, akcent, pfx)}</svg>`
      : `<svg viewBox="${-R0} ${-R0} ${R0 * 2} ${R0 * 2}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defsKol(pfx)}</defs>${rysujKolo(c, 311, m, akcent, pfx)}</svg>`;
    return svg;
  };

  // próbka wzoru do kafelka wyboru: kapsuła pomalowana tym wzorem w podanych barwach
  S.svgProbki = (kolor, id) => {
    const pfx = id || `rk${++licznikId}`, b = { x: 0, y: 0, w: 420, h: 170 };
    const m = S.malowanie(kolor, b, pfx);
    return `<svg viewBox="0 0 420 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs>${m.defs}<clipPath id="${pfx}-k"><rect width="420" height="170" rx="26"/></clipPath>${defsWykonczenia(pfx, b)}</defs><g clip-path="url(#${pfx}-k)">${m.tlo}${nakladkaWykonczenia(kolor.wykonczenie, pfx, b)}</g></svg>`;
  };

  // wykończenie: połysk i metalik dostają światło od góry; metalik dodatkowo drobny brokat
  function defsWykonczenia(id, b) {
    return `<linearGradient id="${id}-swiatlo" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(b.y)}" x2="0" y2="${f1(b.y + b.h)}"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></linearGradient>`
      + `<linearGradient id="${id}-metal" gradientUnits="userSpaceOnUse" x1="${f1(b.x)}" y1="${f1(b.y + b.h)}" x2="${f1(b.x + b.w)}" y2="${f1(b.y)}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".26"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity=".18"/><stop offset=".8" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`
      + `<pattern id="${id}-brokat" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="1" fill="#fff" fill-opacity=".45"/><circle cx="6.5" cy="7" r=".8" fill="#fff" fill-opacity=".3"/></pattern>`;
  }
  function nakladkaWykonczenia(wyk, id, b) {
    const r = (f) => `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" fill="${f}"/>`;
    if (wyk === 'mat') return '';
    if (wyk === 'metalik') return r(`url(#${id}-metal)`) + r(`url(#${id}-brokat)`) + r(`url(#${id}-swiatlo)`);
    return r(`url(#${id}-swiatlo)`);
  }

  // ═════════════════════════════ rower ═════════════════════════════
  const C1 = '#1C2230', C2 = '#323A4C', C3 = '#8C96A8', CHROM = '#C9D0DA';
  function siodloSciezka(P) {
    const x0 = P.nos[0], T = P.siodlo[1], x1 = x0 - 268, q = (x, y) => pt([x, y]);
    return `M${q(x0, T - 12)}C${q(x0 - 6, T + 1)} ${q(x0 - 40, T + 3)} ${q(x0 - 86, T + 3)}L${q(x1 + 46, T + 8)}C${q(x1 + 16, T + 9)} ${q(x1 - 2, T + 5)} ${q(x1 - 3, T - 8)}C${q(x1 + 2, T - 26)} ${q(x1 + 36, T - 34)} ${q(x1 + 72, T - 32)}L${q(x0 - 74, T - 18)}C${q(x0 - 34, T - 16)} ${q(x0 - 6, T - 17)} ${q(x0, T - 12)}Z`;
  }
  function kierownicaSciezka(P) {
    const B = P.kier, q = (dx, dy) => pt(add(B, [dx, dy]));
    return `M${q(-6, 0)}L${q(42, 0)}C${q(76, 0)} ${q(90, -26)} ${q(88, -58)}C${q(86, -98)} ${q(62, -124)} ${q(22, -122)}L${q(-14, -114)}`;
  }
  function klamka(P) {
    const B = P.kier, q = (dx, dy) => pt(add(B, [dx, dy]));
    return `M${q(40, 10)}C${q(54, 34)} ${q(84, 38)} ${q(98, 18)}C${q(106, 6)} ${q(100, -12)} ${q(88, -16)}C${q(72, -8)} ${q(56, -2)} ${q(40, 10)}Z`;
  }
  // kokpit czasowy z boku: podstawa (rogi z klamkami w dół), podpórki, podkładki pod przedramiona, przedłużki zadarte na końcu;
  // przy triathlonie bidon między przedłużkami (z rurką do picia) — rysowany pod nimi, żeby przedłużka szła po wierzchu
  function kokpitTT(P, k) {
    const B = P.kier, q = (dx, dy) => pt(add(B, [dx, dy])), o = [];
    o.push(`<path d="M${q(-18, 0)}L${q(58, 0)}Q${q(102, 0)} ${q(114, -32)}" fill="none" stroke="${C1}" stroke-width="24" stroke-linecap="round"/>`);
    o.push(linia(add(B, [112, -28]), add(B, [122, -64]), `stroke="${C2}" stroke-width="12" stroke-linecap="round"`));
    o.push(linia(add(B, [-8, 10]), add(P.pad, [0, -4]), `stroke="${C1}" stroke-width="28"`));
    for (let y = 26; y < k.pady - 12; y += 16) o.push(linia(add(B, [-22, y]), add(B, [6, y]), 'stroke="#3A4356" stroke-width="3"'));
    if (k.bidon) {
      const x0 = P.pad[0] + 52, y0 = P.ext1[1];
      o.push(`<rect x="${f1(x0)}" y="${f1(-y0 - 4)}" width="170" height="50" rx="22" fill="#3A4356"/>`);
      o.push(`<rect x="${f1(x0 + 8)}" y="${f1(-y0 + 30)}" width="154" height="8" rx="4" fill="#56607A"/>`);
      o.push(`<path d="M${pt([x0 + 150, y0 + 4])}Q${pt([x0 + 150, y0 + 60])} ${pt([x0 + 96, y0 + 74])}" fill="none" stroke="#56607A" stroke-width="7" stroke-linecap="round"/>`);
    }
    o.push(`<path d="M${pt(P.ext0)}L${pt(P.ext1)}Q${pt(add(P.ext1, [48, 0]))} ${pt(P.ext2)}" fill="none" stroke="${C1}" stroke-width="17" stroke-linecap="round"/>`);
    o.push(kolo(P.ext2, 9, `fill="${C2}"`));
    o.push(`<rect x="${f1(P.pad[0] - 60)}" y="${f1(-P.pad[1] - 18)}" width="106" height="20" rx="9" fill="#2A3140"/>`);
    o.push(`<rect x="${f1(P.pad[0] - 54)}" y="${f1(-P.pad[1] - 17)}" width="94" height="6" rx="3" fill="#56607A" opacity=".6"/>`);
    return `<g class="rk-kokpit-tt">${o.join('')}</g>`;
  }
  // bento (Klinga): schowek na jedzenie na rurze górnej, tuż za mostkiem
  function bento(G, rm) {
    const P = G.P, u = jedn(sub(P.ttP, P.ttT)), up = prost(u), w = rm.rury.gr / 2 - 4;
    const a = add(lerp(P.ttT, P.ttP, 0.64), mul(up, w)), b = add(lerp(P.ttT, P.ttP, 0.9), mul(up, w));
    const c = add(b, add(mul(up, 40), mul(u, -10))), d = add(a, mul(up, 44));
    return `<path d="M${pt(a)}L${pt(b)}L${pt(c)}L${pt(d)}Z" fill="${C1}" stroke="${C1}" stroke-width="12" stroke-linejoin="round"/>`
      + linia(add(d, mul(up, -6)), add(c, mul(up, -6)), `stroke="#56607A" stroke-width="3" stroke-dasharray="6 4"`);
  }
  function trenazer(P) {
    const t = P.tyl, z = P.ziemia, q = (x, y) => pt([x, y]);
    const k0 = [t[0] - 22, t[1] + 6], kd = [t[0] + 4, z + 20];
    return {
      stopa: [[t[0] - 300, z + 13], [t[0] + 250, z + 13]],
      kolumna: `M${q(k0[0] - 24, k0[1])}L${q(k0[0] + 24, k0[1])}L${q(kd[0] + 40, kd[1])}L${q(kd[0] - 40, kd[1])}Z`,
      kolo: [[t[0] - 112, z + 152], 128], pokrywa: [[t[0] - 112, z + 152], 56],
    };
  }

  // wspólny obszar rysunku: ten sam dla każdej ramy, żeby rowery porównywały się w jednej skali
  const obszary = {};
  S.obszarWspolny = (u, naTrenazerze) => {
    const k = JSON.stringify(u) + !!naTrenazerze;
    if (obszary[k]) return obszary[k];
    let x0 = Infinity, x1 = -Infinity, y1 = -Infinity, y0 = Infinity;
    S.RAMY.forEach((rm) => {
      const P = S.geometriaRamy(rm, u).P;
      x0 = Math.min(x0, P.tyl[0] - P.RT - (naTrenazerze ? 40 : 0) - 30);
      x1 = Math.max(x1, P.przod[0] + P.RP + 30, P.kier[0] + 120, P.ext2 ? P.ext2[0] + 40 : -Infinity);
      y1 = Math.max(y1, P.siodlo[1] + 30, P.kier[1] + 40, P.pad ? P.pad[1] + 70 : -Infinity);
      y0 = Math.min(y0, P.ziemia - 26);
    });
    return (obszary[k] = [x0, -y1, x1 - x0, y1 - y0]);
  };

  // rysunek roweru: rower = { rodzaj, ustawienie, naTrenazerze, licznik, nazwa, wyglad }; o = { id, napis (domyślnie tak), wyglad (podmiana) }
  S.rysuj = (rower, o) => {
    o = o || {};
    const w = o.wyglad ? S.normujWyglad(o.wyglad, rower) : S.wygladRoweru(rower), rm = rama(w.rama), z = zestaw(w.kola), kol = w.kolor;
    const id = o.id || `rk${++licznikId}`, tr = !!rower.naTrenazerze;
    const G = S.geometriaRamy(rm, rower.ustawienie), P = G.P, st = rm.styl;
    const vb = S.obszarWspolny(rower.ustawienie, tr);
    const akcent = kol.wzor === 'jednolity' ? (S.jasnosc(kol.barwy[0]) > 0.6 ? '#FFFFFF' : kol.barwy[0]) : kol.wzor === 'tecza' ? S.TECZA[0] : kol.barwy[kol.barwy.length - 1];
    const ak = S.jasnosc(akcent) < 0.02 ? '#E3E8EE' : akcent;         // czarna naklejka na czarnej obręczy byłaby niewidoczna
    const T = rury(G, rm);
    const kap = st.kanty ? 'stroke-linecap="square" stroke-linejoin="miter"' : 'stroke-linecap="round" stroke-linejoin="round"';
    const kreski = (styl, poszerz, przes) => T.map((t) => `<path d="${t.d}" stroke-width="${f1(t.w + (poszerz || 0))}"${t.s ? ' ' + t.s : ''}${przes ? ` transform="translate(${f1(przes[0] * t.w)} ${f1(przes[1] * t.w)})"` : ''}/>`).join('');
    // prostokąt malowania = obrys ramy z zapasem
    const xs = [P.tyl[0], P.przod[0], P.bb[0], P.glG[0], P.kier[0]], ys = [P.ziemia, P.siodlo[1], P.glG[1] + 60];
    const b = { x: Math.min(...xs) - 60, y: -Math.max(...ys) - 40, w: Math.max(...xs) - Math.min(...xs) + 120, h: Math.max(...ys) - Math.min(...ys) + 80 };
    const mal = S.malowanie(kol, b, id);
    const out = [];
    out.push(`<defs>${mal.defs}${defsWykonczenia(id, b)}${defsKol(id)}<mask id="${id}-m" maskUnits="userSpaceOnUse" x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}"><g fill="none" stroke="#fff" ${kap}>${kreski()}</g></mask>`
      + `<path id="${id}-dt" d="M${pt(lerp(P.bb, P.dtP, 0.16))}L${pt(lerp(P.bb, P.dtP, 0.86))}"/></defs>`);
    // cień na ziemi
    const xs2 = (P.tyl[0] + P.przod[0]) / 2;
    out.push(`<ellipse cx="${f1(xs2)}" cy="${f1(-P.ziemia)}" rx="${f1((P.przod[0] - P.tyl[0]) / 2 + P.RT * 0.95)}" ry="24" fill="rgba(18,24,38,.08)"/>`);
    // koła (przednie najpierw — rama na nim), tył albo trenażer
    const tarcze = st.hamulce === 'tarczowe';
    out.push(rysujKolo(P.przod, P.RobP, z.przod, ak, id, tarcze));
    if (tr) {
      const t = trenazer(P);
      out.push(linia(t.stopa[0], t.stopa[1], `stroke="${C2}" stroke-width="26" stroke-linecap="round"`));
      out.push(kolo(t.kolo[0], t.kolo[1], 'fill="#3E475A"'), kolo(t.kolo[0], t.kolo[1] - 16, 'fill="none" stroke="#56607A" stroke-width="5"'));
      out.push(kolo(t.pokrywa[0], t.pokrywa[1], `fill="${C2}"`), kolo(t.pokrywa[0], 14, 'fill="#56607A"'));
      out.push(`<path d="${t.kolumna}" fill="${C1}" stroke="${C1}" stroke-width="10" stroke-linejoin="round"/>`);
    } else out.push(rysujKolo(P.tyl, P.RobT, z.tyl, ak, id, tarcze));
    // łańcuch i kaseta pod ramą
    out.push(kolo(P.tyl, P.kaseta, `fill="${C3}"`), kolo(P.tyl, 38, 'fill="none" stroke="#6E788A" stroke-width="5"'), kolo(P.tyl, 24, 'fill="#6E788A"'));
    const lan = 'fill="none" stroke="#5A6376" stroke-width="7" stroke-linecap="round" stroke-dasharray="9 5"';
    out.push(`<path d="M${pt(P.lancG[0])}L${pt(P.lancG[1])}" ${lan}/>`);
    // sztyca albo maszt z nasadką, siodło
    if (st.podsiodlowa === 'maszt' || st.podsiodlowa === 'brak') {
      out.push(linia(mul(G.sd, G.u.siodlo - 70), add(P.siodlo, mul(G.sd, -14)), `stroke="${C1}" stroke-width="${f1(rm.rury.ps * 0.86)}" stroke-linecap="round"`));
    } else out.push(linia(P.rG, add(P.siodlo, mul(G.sd, -26)), `stroke="${st.chrom ? CHROM : C2}" stroke-width="${st.chrom ? 20 : st.kokpit ? 34 : 26}" stroke-linecap="round"`));
    out.push(`<path d="${siodloSciezka(P)}" fill="${st.skora ? '#6B4A2E' : C1}"/>`);
    // RAMA: obrys, malowanie pod maską, światło wykończenia, cień dolnej krawędzi
    out.push(`<g fill="none" stroke="rgba(15,20,30,.28)" ${kap}>${kreski(null, 4)}</g>`);
    out.push(`<g mask="url(#${id}-m)">${mal.tlo}`
      + `<g fill="none" stroke="#000" stroke-opacity="${kol.wykonczenie === 'mat' ? 0.16 : 0.12}" ${kap}>${T.map((t) => `<path d="${t.d}" stroke-width="${f1(t.w * 0.42)}"${t.s ? ' ' + t.s : ''} transform="translate(${f1(t.w * 0.16)} ${f1(t.w * 0.34)})"/>`).join('')}</g>`
      + (kol.wykonczenie === 'mat' ? '' : `<g fill="none" stroke="#fff" stroke-opacity="${kol.wykonczenie === 'metalik' ? 0.42 : 0.34}" ${kap}>${T.map((t) => `<path d="${t.d}" stroke-width="${f1(Math.max(2, t.w * 0.16))}"${t.s ? ' ' + t.s : ''} transform="translate(${f1(-t.w * 0.12)} ${f1(-t.w * 0.24)})"/>`).join('')}</g>`)
      + nakladkaWykonczenia(kol.wykonczenie, id, b) + '</g>');
    // mufy, chrom i haki (Klasyk)
    if (st.mufy) {
      const muf = `stroke="${CHROM}" stroke-linecap="round"`;
      out.push(linia(add(P.glG, mul(G.d, -2)), add(P.glG, mul(G.d, 34)), `${muf} stroke-width="${rm.rury.st + 7}"`));
      out.push(linia(add(P.glD, mul(G.d, -30)), add(P.glD, mul(G.d, 4)), `${muf} stroke-width="${rm.rury.st + 7}"`));
      out.push(linia(mul(G.sd, G.g.rura - 46), mul(G.sd, G.g.rura + 2), `${muf} stroke-width="${rm.rury.ps + 7}"`));
      out.push(kolo(P.bb, 30, `fill="${CHROM}"`));
      out.push(linia(P.korona, add(P.korona, mul(G.d, 26)), `${muf} stroke-width="${rm.rury.wd + 9}"`));
    }
    // amortyzator w główce (Maraton): mieszek nad rurą sterową
    if (st.amortyzator) {
      for (let i = 0; i < 4; i++) out.push(linia(add(P.glG, mul(G.d, -(3 + i * 7.5))), add(P.glG, mul(G.d, -(7 + i * 7.5))), `stroke="${i % 2 ? '#5A6376' : '#1C2029'}" stroke-width="${rm.rury.st + 2 - (i % 2) * 10}" stroke-linecap="round"`));
    }
    // hamulce: zaciski tarczowe albo szczęki przy koronie i mostku tylnych widełek
    if (tarcze) {
      out.push(`<rect x="${f1(P.przod[0] - 98)}" y="${f1(-P.przod[1] - 50)}" width="40" height="22" rx="8" fill="${C1}" transform="rotate(-38 ${f1(P.przod[0] - 78)} ${f1(-P.przod[1] - 39)})"/>`);
      if (!tr) out.push(`<rect x="${f1(P.tyl[0] + 52)}" y="${f1(-P.tyl[1] - 44)}" width="40" height="20" rx="8" fill="${C1}" transform="rotate(${f1(-Math.atan2(-P.tyl[1], -P.tyl[0]) * 57.3)} ${f1(P.tyl[0] + 72)} ${f1(-P.tyl[1] - 34)})"/>`);
    } else {
      const sz = add(P.korona, mul(G.n, 18));
      out.push(`<path d="M${pt(add(sz, [-6, 6]))}Q${pt(add(sz, [26, -14]))} ${pt(add(sz, [10, -48]))}" fill="none" stroke="${CHROM}" stroke-width="9" stroke-linecap="round"/>`);
      const tyl = add(P.tyl, mul(jedn(sub(P.ssG, P.tyl)), P.RT + 12));
      out.push(kolo(tyl, 11, `fill="${CHROM}"`));
    }
    // kokpit: podkładki, mostek, kierownica, klamki
    const mst = G.g.mostek;
    if (mst.typ === 'wypust') {
      out.push(linia(add(P.glG, mul(G.d, 4)), P.wypust, `stroke="${CHROM}" stroke-width="22" stroke-linecap="round"`));
      out.push(linia(P.wypust, P.kier, `stroke="${CHROM}" stroke-width="20" stroke-linecap="round"`));
    } else {
      out.push(linia(st.amortyzator ? add(P.glG, mul(G.d, -32)) : P.glG, P.podkl, `stroke="${C2}" stroke-width="40"`));
      out.push(linia(P.mostek, P.kier, `stroke="${mst.typ === 'zintegrowany' ? C1 : C2}" stroke-width="${mst.typ === 'zintegrowany' ? 36 : 30}" stroke-linecap="round"`));
    }
    if (st.kokpit) out.push(kokpitTT(P, st.kokpit));
    else {
      const tasma = st.skora ? '#6B4A2E' : C1;
      out.push(`<path d="${kierownicaSciezka(P)}" fill="none" stroke="${tasma}" stroke-width="${mst.typ === 'zintegrowany' ? 28 : 25}" stroke-linecap="round" stroke-linejoin="round"/>`);
      out.push(`<path d="${klamka(P)}" fill="${C1}"/>`);
      out.push(`<path d="M${pt(add(P.kier, [92, -8]))}C${pt(add(P.kier, [98, -50]))} ${pt(add(P.kier, [94, -88]))} ${pt(add(P.kier, [78, -112]))}" fill="none" stroke="${C2}" stroke-width="9" stroke-linecap="round"/>`);
    }
    if (st.bento) out.push(bento(G, rm));
    if (rower.licznik) {
      out.push(linia(P.licznikM, P.licznik, `stroke="${C2}" stroke-width="10" stroke-linecap="round"`));
      out.push(`<rect x="${f1(P.licznik[0] - 36)}" y="${f1(-P.licznik[1] - 9)}" width="72" height="20" rx="6" fill="${C1}" transform="rotate(-6 ${f1(P.licznik[0])} ${f1(-P.licznik[1])})"/>`);
    }
    // nazwa na rurze dolnej — barwa z kontrastu z lakierem pod napisem
    const barwa = S.barwaNapisu(w), napis = o.napis === false || !barwa ? '' : S.oczyscNazwe(rower.nazwa);
    if (napis) {
      const dl = dlug(sub(P.dtP, P.bb)) * 0.7, zn = Array.from(napis).length;
      const fs = Math.max(8, Math.min(rm.rury.dl * 0.5, dl / (zn * 0.66)));
      // obwódka tylko na wzorach pstrych, w barwie przeciwnej do napisu; na gładkim lakierze barwa wybrana ręcznie zostaje
      // taka, jak wybrana — napis w kolorze ramy to świadomy wybór (stealth), nie błąd do poprawiania
      const obw = kol.wzor === 'jednolity' || kol.wzor === 'gradient' ? '' : ` stroke="${kontrast(barwa)}" stroke-width="${f1(fs * 0.22)}" stroke-linejoin="round" paint-order="stroke"`;
      out.push(`<text class="rk-napis" font-family="Plus Jakarta Sans, -apple-system, sans-serif" font-weight="800" font-size="${f1(fs)}" letter-spacing="${f1(fs * 0.05)}" fill="${barwa}"${obw} dy="${f1(fs * 0.36)}"><textPath href="#${id}-dt" startOffset="50%" text-anchor="middle">${esc(napis.toLocaleUpperCase('pl'))}</textPath></text>`);
    }
    // napęd: łańcuch dolny, przerzutka, zębatki, korba
    out.push(`<path d="M${pt(add(P.bb, [10, -P.zebatka]))}L${pt(P.przerz[1])}L${pt(P.przerz[0])}L${pt(add(P.tyl, [4, -P.kaseta]))}" ${lan}/>`);
    out.push(linia(P.przerz[0], P.przerz[1], `stroke="${C2}" stroke-width="16" stroke-linecap="round"`), kolo(P.przerz[0], 11, `fill="${C3}"`), kolo(P.przerz[1], 11, `fill="${C3}"`));
    out.push(kolo(P.bb, 80, `fill="none" stroke="${st.chrom ? '#9AA4B4' : '#5A6376'}" stroke-width="6"`), kolo(P.bb, P.zebatka, `fill="none" stroke="${st.chrom ? '#AEB6C3' : C2}" stroke-width="10"`));
    out.push(`<g class="sp-korba">${linia(P.bb, P.pedal, `stroke="${st.chrom ? '#AEB6C3' : C1}" stroke-width="24" stroke-linecap="round"`)}`
      + `<rect x="${f1(P.pedal[0] - 46)}" y="${f1(-P.pedal[1] - 9)}" width="92" height="18" rx="7" fill="${C1}"/></g>`);
    out.push(kolo(P.bb, 26, `fill="${C3}"`));
    return { svg: `<svg viewBox="${vb.map(f1).join(' ')}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${out.join('')}</svg>`, vb, G };
  };
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // karta w Garażu i każde inne miejsce z rowerem rysuje przez S.svg — od 6.12.2026 z wyglądem roweru
  S.svg = (rower, o) => S.rysuj(rower, o);

  if (typeof module !== 'undefined') module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);
