/* Sprzęt — model danych i zużycie części (5.12.2026). Rysunek roweru: wspolne/rower-wyglad.js.
 *
 * Widok (wspolne/sprzet-widok.js) ma trzy zakładki: A Garaż (rowery), B Części (części rowerów), C Wyposażenie.
 *   rowery[]      — rower: nazwa, rodzaj (szosa / trenażer), masa, przebieg; części; ustawienie (do rysunku)
 *   urzadzenia[]  — wyposażenie: trenażer, kask…; każde może mieć pozycję do pilnowania (kalibracja, wymiana kasku)
 * Licznik i pas tętna NIE są wyposażeniem — trafią do przyszłej sekcji „Connectors” (decyzja Fryderyka, 5.12.2026).
 * Prawdziwe (Strava, 5.12.2026): nazwy, masy, przebiegi, liczba jazd i czas obu rowerów, daty pierwszych jazd.
 * PRZYKŁADOWE: zużycie części, ustawienie — do wpisania przez Fryderyka, gdy powstanie edycja.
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

  // ───── rysunek roweru: wspolne/rower-wyglad.js (S.svg, od 6.12.2026 — z ramą, kołami i barwami z kreatora) ─────

  // kask w stylu Phosphor (kreska 16 na 256) — dla urządzeń typu „kask”
  S.ikonaKask = '<svg viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M28 156C28 96 76 52 138 52c56 0 94 40 94 90v14H28z"/><path d="M28 156h204"/><path d="M92 62l22 46M150 54l10 54M196 72l-10 36"/><path d="M60 156v18a14 14 0 0 0 14 14h28"/></svg>';

  global.SPRZET = S;
  if (typeof module !== 'undefined') module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);
