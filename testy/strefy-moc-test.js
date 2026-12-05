// Test kalkulatora stref mocy — oczekiwania liczone NIEZALEŻNIE, na liczbach całkowitych.
const S = require(process.env.SMOC || '/home/user/kolarstwo2/wspolne/strefy-mocy.js');
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; if (zle < 15) console.log('  ✗ ' + o); } };
const PR = [55, 75, 90, 105, 120, 150];
// strefa mocy w przy progu f: ile progów jest PRZEKROCZONYCH (100·w > p·f — moc równa progowi zostaje niżej, „Z1 ≤ 55%”)
const strefaOcz = (w, f) => PR.filter((p) => 100 * w > p * f).length;
const zaokr = (licz, mian) => Math.floor((2 * licz + mian) / (2 * mian));      // zaokrąglenie połówek w górę, licz ≥ 0
// 1) strefy z każdego progu 30–750, każda moc 0–1200 W
let n1 = 0;
for (let f = 30; f <= 750; f++) {
  const pp = S.zProgu(f), w = S.wiersze(pp, S.WLASNE);
  if (!(pp.every((p, i) => !i || p > pp[i - 1]) && w[0].od === null && w[6].do === null && w.every((r, i) => !i || r.od === w[i - 1].do + 1))) { T(false, `próg ${f}: strefy nie stykają się`); continue; }
  let dobrze = true;
  for (let x = 0; x <= 1200; x++) { const k = strefaOcz(x, f), wr = w.findIndex((r) => (r.od === null || x >= r.od) && (r.do === null || x <= r.do));
    if (S.strefa(x, pp) !== k || wr !== k) { T(false, `próg ${f}, moc ${x}: strefa ${S.strefa(x, pp)}, wiersz ${wr}, oczekiwana ${k}`); dobrze = false; break; } }
  if (dobrze) n1++;
  // „Dostosuj ręcznie” z tego progu: poprawne strefy własne, ta sama strefa dla każdej mocy
  const wl = S.doWlasnych('ftp', pp), sw = S.sprawdzWlasne(wl), pw = S.poczatkiWlasne(wl);
  T(!sw.blad && [...Array(1201).keys()].every((x) => S.strefa(x, pw) === strefaOcz(x, f)), `próg ${f}: „Dostosuj ręcznie” → ${sw.blad || 'inne strefy'}`);
}
T(n1 === 721, `strefy z każdego progu 30–750 W (${n1} z 721)`);
// 2) znane wartości
T(JSON.stringify(S.wiersze(S.zProgu(210), S.WLASNE).map((r) => [r.od, r.do])) === '[[null,115],[116,157],[158,189],[190,220],[221,252],[253,315],[316,null]]', 'FTP 210 → jak na starej stronie i w Stravie');
T(JSON.stringify(S.zProgu(200)) === '[111,151,181,211,241,301]', 'FTP 200: moc równa progowi (110, 150, 180, 210, 240, 300 W) zostaje w niższej strefie');
T(S.procenty().join('|') === '≤ 55%|55–75%|75–90%|90–105%|105–120%|120–150%|> 150%', 'podpisy procentowe');
// 3) FTP z testów — każde dozwolone wejście
let n3 = 0;
for (let p = 50; p <= 750; p++) { const r = S.prog('test20', { p20: p }); n3 += r.prog === zaokr(19 * p, 20) && r.prog >= S.PROG[0] && r.prog <= S.PROG[1]; }
for (let p = 50; p <= 950; p++) { const r = S.prog('rampa', { pmin: p }); n3 += r.prog === zaokr(3 * p, 4) && r.prog >= S.PROG[0] && r.prog <= S.PROG[1]; }
for (let p = 50; p <= 700; p++) n3 += S.prog('ftp', { ftp: p }).prog === p;
T(n3 === 701 + 901 + 651, `FTP z testu 20 min, rampy i wpisane — każde wejście, zawsze w zakresie (${n3})`);
T(S.prog('test20', { p20: 222 }).prog === 211 && S.prog('test20', { p20: 210 }).prog === 200 && S.prog('test20', { p20: 10 * 21 + 0 }).prog === 200, 'test 20 min: 222 → 211 (210,9), 210 → 200 (199,5 w górę)');
T(S.prog('rampa', { pmin: 282 }).prog === 212 && S.prog('rampa', { pmin: 281 }).prog === 211, 'rampa: 282 → 211,5 → 212; 281 → 210,75 → 211');
// 4) Critical Power — siatka: każda para czasów, moce co 7 W
let n4 = 0, b4 = 0;
for (let t1 = 2; t1 <= 10; t1++) for (let t2 = 8; t2 <= 40; t2++) for (let w1 = 50; w1 <= 1500; w1 += 7) for (let w2 = 50; w2 <= 1500; w2 += 13) {
  const r = S.prog('cp', { t1, w1, t2, w2 });
  const odmowa = (tekst) => { if (r && r.blad === tekst) b4++; else T(false, `CP ${t1}/${w1} ${t2}/${w2}: oczekiwana odmowa „${tekst}”, jest ${JSON.stringify(r)}`); };
  if (t2 - t1 < 5) { odmowa('Różnica czasów min. 5 min'); continue; }
  if (w1 <= w2) { odmowa('Krótszy wysiłek musi mieć wyższą moc'); continue; }
  const num = w2 * t2 - w1 * t1, den = t2 - t1;
  if (num < 0 || zaokr(num, den) < 30 || zaokr(num, den) > 750) { odmowa('CP poza zakresem 30–750 W'); continue; }
  const cp = zaokr(num, den), wp = ((w1 - w2) * t1 * t2 * 60) / den;
  // spójność modelu: praca w każdym wysiłku = CP·t + W′ (z CP nie zaokrąglonym)
  const zgodny = Math.abs(w1 * t1 * 60 - ((num / den) * t1 * 60 + wp)) < 1e-6 && Math.abs(w2 * t2 * 60 - ((num / den) * t2 * 60 + wp)) < 1e-6;
  if (r.prog === cp && Math.abs(r.wprim - wp) < 1e-9 && zgodny) n4++; else T(false, `CP ${t1}/${w1} ${t2}/${w2}: ${JSON.stringify(r)}, oczekiwane ${cp}, ${wp}`);
}
T(n4 > 10000 && b4 > 1000, `CP: ${n4} poprawnych wyników, ${b4} poprawnych odmów`);
T(JSON.stringify(S.prog('cp', { t1: 5, w1: 258, t2: 20, w2: 222 })) === '{"prog":210,"wprim":14400}', 'CP z rekordów 5 i 20 min (258 i 222 W): CP 210, W′ 14,4 kJ — liczone ręcznie');
T(JSON.stringify(S.prog('cp', { t1: 3, w1: 400, t2: 12, w2: 300 })) === '{"prog":267,"wprim":24000}', 'CP 3/12 min, 400/300 W → 266,7 → 267, W′ 24 kJ (przykład z literatury)');
// 5) wynik
const wy = S.wynik('cp', { t1: 5, w1: 258, t2: 20, w2: 222 });
T(JSON.stringify(wy.map((x) => x.etykieta + ' ' + x.wartosc + ' ' + x.jednostka)) === '["W′ 14,4 kJ"]', 'kafelek CP: sam W′ 14,4 kJ (próg stoi w okienku „Moc progowa”)');
T(['ftp', 'test20', 'rampa'].every((m) => S.wynik(m, { ftp: 210, p20: 222, pmin: 280 }).length === 0) && S.wynik('cp', {})[0].wartosc === '—', 'kafelki tylko przy CP; bez danych kreska');
T(S.wynik('cp', { t1: 5, w1: 1500, t2: 40, w2: 722 })[0].wartosc === '267' && S.wynik('cp', { t1: 5, w1: 258, t2: 20, w2: 222 })[0].wartosc === '14,4', 'W′ od 100 kJ bez ułamka (266,7 → 267), poniżej z jednym miejscem');
// 6) walidacja
T(S.sprawdzWejscie('ftp', '49').blad === 'Zakres 50–700 W' && S.sprawdzWejscie('t1', '1').blad === 'Zakres 2–10 min' && S.sprawdzWejscie('pmin', '9a').blad === 'Nieprawidłowa wartość' && S.sprawdzWejscie('w1', '1500').wartosc === 1500, 'walidacja pól');
T(S.sprawdzWlasne([100, 140, null, 200, 240, 300]).blad === 'Uzupełnij wszystkie granice' && JSON.stringify(S.sprawdzWlasne([100, 140, 130, 200, 240, 300]).zle) === '[1,2]' && S.sprawdzWlasne([9, 140, 170, 200, 240, 300]).blad === 'Zakres 10–1500 W' && S.sprawdzWlasne([100, 140, 170, 200, 240, 1500]).blad === 'Zakres 10–1500 W', 'walidacja stref własnych');
T(S.poprawne(null) && S.poprawne({ ...S.DOMYSLNE, metoda: 'cp', t1: 5, w1: 258, t2: 20, w2: 222 }) && !S.poprawne({ ...S.DOMYSLNE, metoda: 'x' }) && !S.poprawne({ ...S.DOMYSLNE, ftp: 20 }) && !S.poprawne({ ...S.DOMYSLNE, wlasne: [1, 2, 3, 4, 5, 6] }), 'walidacja zapisu');
T(S.poprawne({ ...S.DOMYSLNE, ftpAuto: true }) && S.poprawne({ ...S.DOMYSLNE, ftpAuto: undefined }) && !S.poprawne({ ...S.DOMYSLNE, ftpAuto: 'tak' }) && S.DOMYSLNE.ftpAuto === false, 'przełącznik FTP z jazd: domyślnie wyłączony, stary zapis bez pola dalej poprawny');
const pa = (a, m, d) => JSON.stringify(S.progAktualny(a, m, d));
T(pa(true, 'ftp', { ftp: 210 }) === '{"wartosc":210,"zrodlo":"FTP"}' && pa(true, 'test20', { ftp: 210, p20: 222 }) === '{"wartosc":211,"zrodlo":"Test 20 min"}' && pa(true, 'cp', { t1: 5, w1: 258, t2: 20, w2: 222 }) === '{"wartosc":210,"zrodlo":"Critical Power"}' && pa(true, 'rampa', {}) === '{"wartosc":null,"zrodlo":"Test rampowy"}' && pa(false, 'cp', { t1: 5, w1: 258, t2: 20, w2: 222, ftp: 210 }) === '{"wartosc":null,"zrodlo":"Strefy własne"}', 'okienko „Moc progowa”: próg wybranej metody, przy strefach własnych kreska');
T(JSON.stringify(S.PARAMETRY) === '["ftp"]' && S.POLA.ftp.naKg === true, 'parametry: FTP zawsze na górze, z W/kg');
console.log(`${ok} OK, ${zle} źle`);
