/* Sprzęt — model danych, zużycie części i rysunek roweru (5.12.2026).
 *
 * Widok (wspolne/sprzet-widok.js) ma trzy zakładki: A Garaż (rowery), B Części (części rowerów), C Wyposażenie.
 *   rowery[]      — rower: nazwa, rodzaj (szosa / trenażer), masa, przebieg; części; ustawienie (do rysunku)
 *   urzadzenia[]  — wyposażenie: trenażer, kask…; każde może mieć pozycję do pilnowania (kalibracja, wymiana kasku)
 * Licznik i pas tętna NIE są wyposażeniem — trafią do przyszłej sekcji „Connectors” (decyzja Fryderyka, 5.12.2026).
 * Prawdziwe (Strava, 5.12.2026): nazwy, masy, przebiegi, liczba jazd i czas obu rowerów, daty pierwszych jazd.
 * PRZYKŁADOWE: zużycie części, ustawienie — do wpisania przez Fryderyka, gdy powstanie edycja.
 *
 * Rysunek: geometria ramy w milimetrach (układ: środek suportu = 0,0; x do przodu, y w górę); ustawienie (wysokość
 * siodła, cofnięcie, zasięg i różnica do kierownicy, korby) wpisuje się w ten sam układ.
 */
(function (global) {
  'use strict';
  const S = {};

  // ───── rodzaje rowerów i części ─────
  // kolor rodzaju = barwa dyscypliny z reszty strony: szosa turkus, Zwift fiolet (style.css: --s-szosa, --s-zwift)
  S.RODZAJE = {
    szosa: { nazwa: 'Szosa', ikona: 'road-horizon', kolor: '#0EA597', tlo: '#E3F6F3' },
    trenazer: { nazwa: 'Trenażer', ikona: 'lightning', kolor: '#7C5CFA', tlo: '#EFEBFF' },
  };
  // limity: łańcuch ~0,5% wydłużenia (11–12 rz.) wypada zwykle 2–5 tys. km; kaseta 2–3 łańcuchy; opony szosowe
  // 3–5 tys. km, tylna szybciej (55–60% nacisku); kask 3–5 lat lub po upadku; stery przy trenażerze — pot (research).
  S.CZESCI = {
    lancuch: { nazwa: 'Łańcuch', ikona: 'link', miara: 'km', limit: 3000, zdarzenie: 'Nowy łańcuch' },
    kaseta: { nazwa: 'Kaseta', ikona: 'gear-six', miara: 'km', limit: 9000, zdarzenie: 'Nowa kaseta' },
    oponaP: { nazwa: 'Opona przednia', krotko: 'Opona przód', ikona: 'tire', miara: 'km', limit: 5000, zdarzenie: 'Nowa opona przednia' },
    oponaT: { nazwa: 'Opona tylna', krotko: 'Opona tył', ikona: 'tire', miara: 'km', limit: 3500, zdarzenie: 'Nowa opona tylna' },
    klocki: { nazwa: 'Klocki hamulcowe', krotko: 'Klocki', ikona: 'disc', miara: 'km', limit: 2500, zdarzenie: 'Nowe klocki' },
    owijka: { nazwa: 'Owijka', ikona: 'hand-grabbing', miara: 'dni', limit: 365, zdarzenie: 'Nowa owijka' },
    stery: { nazwa: 'Stery', ikona: 'wrench', miara: 'dni', limit: 182, zdarzenie: 'Przegląd sterów', akcja: 'Sprawdzono' },
    kalibracja: { nazwa: 'Kalibracja', ikona: 'arrows-clockwise', miara: 'dni', limit: 30, zdarzenie: 'Kalibracja', akcja: 'Skalibrowano' },
    wymiana: { nazwa: 'Kask', ikona: 'shield-check', miara: 'dni', limit: 1826, zdarzenie: 'Nowy kask' },
  };
  S.akcja = (typ) => S.CZESCI[typ].akcja || 'Wymieniono';
  S.URZADZENIA = {
    trenazer: { nazwa: 'Trenażer', ikona: 'lightning' },
    kask: { nazwa: 'Kask', ikona: 'kask' },          // własny rysunek (S.ikonaKask) — Phosphor nie ma kasku rowerowego
  };
  // ───── dane przykładowe (patrz nagłówek: co prawdziwe, co nie) ─────
  // przebieg części = przebieg roweru − przebieg w dniu montażu (odKm) — część nigdy nie ma więcej kilometrów niż rower
  S.PRZYKLAD = {
    rowery: [
      {
        id: 'superior', nazwa: 'Superior Road X3', rodzaj: 'szosa', masa: 11.5, km: 727.45, czas: 103680, jazdy: 22,
        od: '2026-07-06', kmTydz: 0, licznik: true,
        czesci: [
          { id: 's-lan', typ: 'lancuch', od: '2026-07-06', odKm: 0 }, { id: 's-kas', typ: 'kaseta', od: '2026-07-06', odKm: 0 },
          { id: 's-opT', typ: 'oponaT', od: '2026-09-01', odKm: 512 }, { id: 's-opP', typ: 'oponaP', od: '2026-07-06', odKm: 0 },
          { id: 's-klo', typ: 'klocki', od: '2026-07-06', odKm: 0 }, { id: 's-owi', typ: 'owijka', od: '2026-07-06' },
        ],
        ustawienie: { siodlo: 725, cofniecie: 55, zasieg: 520, roznica: 85, korby: 172.5, kierownica: 420, mostek: 100 },
      },
      {
        id: 'trek', nazwa: 'TREK INDOOR', rodzaj: 'trenazer', masa: 7.0, km: 1006.16, czas: 133270, jazdy: 42,
        od: '2026-09-18', kmTydz: 43.6, naTrenazerze: true,
        czesci: [
          { id: 't-lan', typ: 'lancuch', od: '2026-09-18', odKm: 0 }, { id: 't-kas', typ: 'kaseta', od: '2026-09-18', odKm: 0 },
          { id: 't-ste', typ: 'stery', od: '2026-09-18' }, { id: 't-owi', typ: 'owijka', od: '2026-09-18' },
        ],
        ustawienie: { siodlo: 725, cofniecie: 55, zasieg: 515, roznica: 70, korby: 172.5, kierownica: 420, mostek: 90 },
      },
    ],
    urzadzenia: [
      { id: 'trenazer', typ: 'trenazer', nazwa: 'Trenażer', od: '2025-10-13', czesci: [{ id: 'z-kal', typ: 'kalibracja', od: '2026-11-09' }] },
      { id: 'kask', typ: 'kask', nazwa: 'Kask', od: '2021-05-10', czesci: [{ id: 'k-wym', typ: 'wymiana', od: '2021-05-10' }] },
    ],
  };
  S.kopia = (x) => JSON.parse(JSON.stringify(x));

  // ───── daty ─────
  const DZIEN = 864e5;
  const dzien = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / DZIEN;
  const dzisISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  S.dzis = dzisISO;
  S.dni = (od, dzis) => dzien(dzis || dzisISO()) - dzien(od);
  S.plusDni = (iso, n) => new Date((dzien(iso) + n) * DZIEN).toISOString().slice(0, 10);
  const MIES = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
  S.dataKr = (iso, rok) => `${+iso.slice(8, 10)} ${MIES[+iso.slice(5, 7) - 1]}${rok ? ' ' + iso.slice(0, 4) : ''}`;
  S.miesRok = (iso) => `${MIES[+iso.slice(5, 7) - 1]} ${iso.slice(0, 4)}`;

  // ───── liczby ─────
  const tys = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');   // 3 620 (wąska spacja jak w reszcie strony)
  S.kg = (n) => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');
  S.km = (n) => (n >= 100 ? tys(n) : String(Math.round(n * 10) / 10).replace('.', ','));
  const mies = (d) => Math.round(d / 30.44);

  // ───── zużycie ─────
  // { proc, uzyte, limit, zostalo, stan: ok | wkrotce | wymien, tekst: „2 610 / 3 000 km”, reszta: „Zostało 390 km”, termin }
  S.PROG_WKROTCE = 0.8;
  S.zuzycie = (cz, wlasciciel, dzis) => {
    const t = S.CZESCI[cz.typ], dni = cz.od ? S.dni(cz.od, dzis) : null;
    const uzyte = t.miara === 'km' ? Math.max(0, Math.round(((wlasciciel && wlasciciel.km) || 0) - (cz.odKm || 0))) : dni, limit = cz.limit || t.limit;
    const proc = uzyte / limit, zostalo = limit - uzyte;
    const stan = proc >= 1 ? 'wymien' : proc >= S.PROG_WKROTCE ? 'wkrotce' : 'ok';
    let tekst, reszta, termin = null, krotko;
    if (t.miara === 'km') {
      tekst = `${tys(uzyte)} / ${tys(limit)} km`;
      reszta = zostalo >= 0 ? `Zostało ${tys(zostalo)} km` : `Ponad limit o ${tys(-zostalo)} km`;
      krotko = zostalo >= 0 ? `${tys(zostalo)} km` : `+${tys(-zostalo)} km`;
      const tyg = wlasciciel && wlasciciel.kmTydz;
      if (tyg > 0 && zostalo > 0) termin = S.plusDni(dzis || dzisISO(), Math.round((zostalo / tyg) * 7));
    } else if (limit >= 60) {
      tekst = `${mies(uzyte)} / ${mies(limit)} mies.`;
      termin = S.plusDni(cz.od, limit);
      reszta = zostalo >= 0 ? `Do ${S.dataKr(termin, true)}` : `Po terminie ${mies(-zostalo) || 1} mies.`;
      krotko = zostalo >= 0 ? `${mies(zostalo)} mies.` : `+${mies(-zostalo) || 1} mies.`;
    } else {
      tekst = `${uzyte} / ${limit} dni`;
      termin = S.plusDni(cz.od, limit);
      reszta = zostalo >= 0 ? `Za ${zostalo} ${zostalo === 1 ? 'dzień' : 'dni'}` : `Po terminie ${-zostalo} dni`;
      krotko = zostalo >= 0 ? `${zostalo} dni` : `+${-zostalo} dni`;
    }
    return { proc, uzyte, limit, zostalo, stan, tekst, reszta, krotko, termin, nazwa: t.nazwa, krotkaNazwa: t.krotko || t.nazwa, ikona: t.ikona, miara: t.miara };
  };
  S.okres = (dni) => {
    if (dni >= 730) { const n = Math.round(dni / 365.25); return `Co ${n} ${n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'lata' : 'lat'}`; }
    return dni >= 360 ? 'Co rok' : dni >= 60 ? `Co ${Math.round(dni / 30.44)} mies.` : `Co ${dni} dni`;
  };
  S.STANY = {
    ok: { nazwa: 'W porządku', ikona: 'check-circle' },
    wkrotce: { nazwa: 'Wkrótce', ikona: 'clock-countdown' },
    wymien: { nazwa: 'Do wymiany', ikona: 'warning' },
  };
  S.wlasciciel = (dane, id) => dane.rowery.find((r) => r.id === id) || dane.urzadzenia.find((u) => u.id === id);

  // ───── geometria (mm) ─────
  // rama typowa dla szosy endurance rozm. 54 — wystarczy do rysunku; ustawienie bierzemy z danych roweru
  S.GEO = { opuszczenie: 70, tylna: 410, katSiodla: 73.5, rura: 520, katGlowki: 72, glowka: 160, stack: 565, reach: 375, offset: 50, opona: 25, obrecz: 24, podkladki: 25 };
  const rad = (d) => (d * Math.PI) / 180;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const mul = (a, k) => [a[0] * k, a[1] * k];

  S.geometria = (rower) => {
    const g = Object.assign({}, S.GEO, rower.geometria || {}), u = rower.ustawienie;
    const ha = rad(g.katGlowki), sa = rad(g.katSiodla);
    const d = [Math.cos(ha), -Math.sin(ha)];           // oś sterów, w dół
    const n = [Math.sin(ha), Math.cos(ha)];            // prostopadle do osi, do przodu
    const sd = [-Math.cos(sa), Math.sin(sa)];          // rura podsiodłowa, w górę
    const P = {};
    P.R = 311 + g.opona; P.Rob = 311; P.ziemia = g.opuszczenie - P.R;
    P.bb = [0, 0];
    P.tyl = [-Math.sqrt(g.tylna ** 2 - g.opuszczenie ** 2), g.opuszczenie];
    P.glG = [g.reach, g.stack];
    P.glD = add(P.glG, mul(d, g.glowka));
    const L = (P.glD[1] + g.offset * n[1] - g.opuszczenie) / Math.sin(ha);
    P.przod = add(add(P.glD, mul(d, L)), mul(n, g.offset));
    P.korona = add(P.glD, mul(d, 24));
    P.widelecK = add(P.glD, mul(d, L * 0.72));        // punkt kontrolny łuku widelca
    P.rG = mul(sd, g.rura);
    P.ttT = mul(sd, g.rura - 20); P.ttP = add(P.glG, mul(d, 26));
    P.dtP = add(P.glD, mul(d, -34));
    P.ssG = mul(sd, g.rura - 52);
    // ustawienie
    P.siodlo = mul(sd, u.siodlo);                       // punkt na linii rury podsiodłowej na wysokości siodła
    P.nos = [-u.cofniecie, P.siodlo[1]];
    P.kierG = [P.nos[0] + u.zasieg, P.siodlo[1] - u.roznica];    // góra kierownicy (zacisk)
    P.kier = add(P.kierG, [0, -13]);                    // oś kierownicy
    P.podkl = add(P.glG, mul(d, -g.podkladki));         // góra podkładek
    P.mostek = add(P.podkl, mul(d, -20));               // środek zacisku mostka na rurze sterowej
    const kat = rad(-32);                               // korba „na czwartą”
    P.pedal = [Math.cos(kat) * u.korby, Math.sin(kat) * u.korby];
    // napęd
    P.zebatka = 104; P.kaseta = 52;
    P.lancG = [add(P.bb, [6, P.zebatka]), add(P.tyl, [0, P.kaseta])];
    P.przerz = [add(P.tyl, [14, -46]), add(P.tyl, [30, -98])];   // kółka przerzutki
    P.licznik = add(P.kierG, [62, 22]);
    return { g, P, u, d, n, sd };
  };

  // ───── rysunek ─────
  // płaski rysunek w barwie rodzaju (karta roweru w Garażu)
  const f1 = (x) => Math.round(x * 10) / 10;
  const pt = (a) => `${f1(a[0])} ${f1(-a[1])}`;
  const linia = (a, b, s) => `<path d="M${pt(a)}L${pt(b)}"${s ? ' ' + s : ''}/>`;
  const kolo = (c, r, s) => `<circle cx="${f1(c[0])}" cy="${f1(-c[1])}" r="${f1(r)}"${s ? ' ' + s : ''}/>`;

  S.obszar = (G, naTrenazerze) => {
    const P = G.P, x0 = P.tyl[0] - P.R - (naTrenazerze ? 40 : 0) - 30, x1 = Math.max(P.przod[0] + P.R, P.kier[0] + 110) + 30;
    const yTop = P.siodlo[1] + 30, yBot = P.ziemia - 26;
    return [x0, -yTop, x1 - x0, yTop - yBot];
  };

  function siodloSciezka(P) {
    const x0 = P.nos[0], T = P.siodlo[1], x1 = x0 - 268;
    const q = (x, y) => pt([x, y]);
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
  // trenażer z napędem bezpośrednim, widok z boku: oś tylnego koła na kolumnie, koło zamachowe nisko z tyłu, długa stopa na podłodze
  function trenazer(P) {
    const t = P.tyl, z = P.ziemia, q = (x, y) => pt([x, y]);
    const k0 = [t[0] - 22, t[1] + 6], kd = [t[0] + 4, z + 20];          // kolumna: od osi do stopy
    return {
      stopa: [[t[0] - 300, z + 13], [t[0] + 250, z + 13]],
      kolumna: `M${q(k0[0] - 24, k0[1])}L${q(k0[0] + 24, k0[1])}L${q(kd[0] + 40, kd[1])}L${q(kd[0] - 40, kd[1])}Z`,
      kolo: [[t[0] - 112, z + 152], 128],
      pokrywa: [[t[0] - 112, z + 152], 56],
    };
  }

  S.svg = (rower) => {
    const G = S.geometria(rower), P = G.P, tr = !!rower.naTrenazerze;
    const vb = S.obszar(G, tr);
    const kol = S.RODZAJE[rower.rodzaj].kolor;
    const o = [];
    const ziemia = P.ziemia, xs = (P.tyl[0] + P.przod[0]) / 2;
    const C1 = '#1C2230', C2 = '#323A4C', C3 = '#8C96A8', CS = '#C3CAD6';
    o.push(`<ellipse cx="${f1(xs)}" cy="${f1(-ziemia)}" rx="${f1((P.przod[0] - P.tyl[0]) / 2 + P.R * 0.95)}" ry="24" fill="rgba(18,24,38,.08)"/>`);
    const rysujKolo = (c) => {
      const s = [];
      for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, b = a + 0.35; s.push(linia(add(c, [Math.cos(a) * 24, Math.sin(a) * 24]), add(c, [Math.cos(b) * (P.Rob - G.g.obrecz), Math.sin(b) * (P.Rob - G.g.obrecz)]))); }
      o.push(`<g class="sp-kolo" stroke="${CS}" stroke-width="2.4">${s.join('')}</g>`);
      o.push(kolo(c, P.Rob - G.g.obrecz / 2, `fill="none" stroke="${C2}" stroke-width="${G.g.obrecz}"`));
      o.push(kolo(c, P.Rob + G.g.opona / 2, `fill="none" stroke="${C1}" stroke-width="${G.g.opona}"`));
      o.push(kolo(c, P.R - 5, 'fill="none" stroke="rgba(255,255,255,.10)" stroke-width="3"'));
      o.push(kolo(c, 80, `fill="none" stroke="${CS}" stroke-width="5"`));
      o.push(kolo(c, 20, `fill="${C3}"`));
    };
    rysujKolo(P.przod);
    if (tr) {
      const t = trenazer(P);
      o.push(linia(t.stopa[0], t.stopa[1], `stroke="${C2}" stroke-width="26" stroke-linecap="round"`));
      o.push(kolo(t.kolo[0], t.kolo[1], `fill="#3E475A"`), kolo(t.kolo[0], t.kolo[1] - 16, `fill="none" stroke="#56607A" stroke-width="5"`));
      o.push(kolo(t.pokrywa[0], t.pokrywa[1], `fill="${C2}"`), kolo(t.pokrywa[0], 14, `fill="#56607A"`));
      o.push(`<path d="${t.kolumna}" fill="${C1}" stroke="${C1}" stroke-width="10" stroke-linejoin="round"/>`);
    } else rysujKolo(P.tyl);
    // rama
    const rama = `stroke="${kol}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
    o.push(`<g ${rama}>`
      + linia(P.tyl, P.bb, 'stroke-width="22"') + linia(P.tyl, P.ssG, 'stroke-width="18"')
      + `<path d="M${pt(P.korona)}Q${pt(P.widelecK)} ${pt(P.przod)}" stroke-width="26"/>`
      + linia(P.bb, P.dtP, 'stroke-width="42"') + linia(P.bb, P.rG, 'stroke-width="32"') + linia(P.ttT, P.ttP, 'stroke-width="32"')
      + linia(add(P.glG, mul(G.d, -6)), P.glD, 'stroke-width="46"') + '</g>');
    o.push(kolo(P.tyl, 16, `fill="${kol}"`), kolo(P.przod, 15, `fill="${kol}"`), kolo(P.przod, 6, `fill="${C3}"`));
    // sztyca, siodło, podkładki, mostek, kierownica
    o.push(linia(P.rG, add(P.siodlo, mul(G.sd, -26)), `stroke="${C2}" stroke-width="26" stroke-linecap="round"`));
    o.push(`<path d="${siodloSciezka(P)}" fill="${C1}"/>`);
    o.push(linia(P.glG, P.podkl, `stroke="${C2}" stroke-width="42"`));
    o.push(linia(P.mostek, P.kier, `stroke="${C2}" stroke-width="30" stroke-linecap="round"`));
    o.push(`<path d="${kierownicaSciezka(P)}" fill="none" stroke="${C1}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`);
    o.push(`<path d="${klamka(P)}" fill="${C1}"/>`);
    o.push(`<path d="M${pt(add(P.kier, [92, -8]))}C${pt(add(P.kier, [98, -50]))} ${pt(add(P.kier, [94, -88]))} ${pt(add(P.kier, [78, -112]))}" fill="none" stroke="${C2}" stroke-width="9" stroke-linecap="round"/>`);
    if (rower.licznik) {
      o.push(linia(P.kier, add(P.kier, [64, 10]), `stroke="${C2}" stroke-width="10" stroke-linecap="round"`));
      o.push(`<rect x="${f1(P.licznik[0] - 36)}" y="${f1(-P.licznik[1] - 9)}" width="72" height="20" rx="6" fill="${C1}" transform="rotate(-8 ${f1(P.licznik[0])} ${f1(-P.licznik[1])})"/>`);
    }
    // napęd: łańcuch, kaseta, przerzutka, zębatki, korba
    o.push(kolo(P.tyl, P.kaseta, `fill="${C3}"`), kolo(P.tyl, 38, `fill="none" stroke="#6E788A" stroke-width="5"`), kolo(P.tyl, 24, `fill="#6E788A"`));
    const lan = `fill="none" stroke="#5A6376" stroke-width="7" stroke-linecap="round" stroke-dasharray="9 5"`;
    o.push(`<path d="M${pt(P.lancG[0])}L${pt(P.lancG[1])}" ${lan}/>`);
    o.push(`<path d="M${pt(add(P.bb, [10, -P.zebatka]))}L${pt(P.przerz[1])}L${pt(P.przerz[0])}L${pt(add(P.tyl, [4, -P.kaseta]))}" ${lan}/>`);
    o.push(linia(P.przerz[0], P.przerz[1], `stroke="${C2}" stroke-width="16" stroke-linecap="round"`), kolo(P.przerz[0], 11, `fill="${C3}"`), kolo(P.przerz[1], 11, `fill="${C3}"`));
    o.push(kolo(P.bb, 80, `fill="none" stroke="#5A6376" stroke-width="6"`), kolo(P.bb, P.zebatka, `fill="none" stroke="${C2}" stroke-width="10"`));
    o.push(`<g class="sp-korba">${linia(P.bb, P.pedal, `stroke="${C1}" stroke-width="24" stroke-linecap="round"`)}`
      + `<rect x="${f1(P.pedal[0] - 46)}" y="${f1(-P.pedal[1] - 9)}" width="92" height="18" rx="7" fill="${C1}"/></g>`);
    o.push(kolo(P.bb, 26, `fill="${C3}"`));
    return { svg: `<svg viewBox="${vb.map(f1).join(' ')}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${o.join('')}</svg>`, vb, G };
  };

  // kask w stylu Phosphor (kreska 16 na 256) — dla urządzeń typu „kask”
  S.ikonaKask = '<svg viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M28 156C28 96 76 52 138 52c56 0 94 40 94 90v14H28z"/><path d="M28 156h204"/><path d="M92 62l22 46M150 54l10 54M196 72l-10 36"/><path d="M60 156v18a14 14 0 0 0 14 14h28"/></svg>';

  global.SPRZET = S;
  if (typeof module !== 'undefined') module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);
