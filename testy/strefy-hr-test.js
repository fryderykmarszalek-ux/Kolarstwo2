// Test kalkulatora stref tętna: reguła „h ≥ próg rzeczywisty” liczona tu NIEZALEŻNIE (bez sufitu, porównaniem),
// na każdej całkowitej wartości 0–260 i dla każdego wejścia z całego dozwolonego zakresu.
const S = require(process.env.SHR || '/home/user/kolarstwo2/wspolne/strefy-tetna.js');
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; if (zle < 15) console.log('  ✗ ' + o); } };
const prog = (metoda, d) => { const m = S.METODY[metoda]; return m.progi.map((p) => metoda === 'hrr' ? d.hrspocz + p * (d.hrmax - d.hrspocz) : p * (metoda === 'hrmax' ? d.hrmax : d.lthr)); };
// niezależna klasyfikacja: dokładne porównanie z progiem rzeczywistym (z tolerancją na zapis ułamków)
const strefaOcz = (h, progi) => progi.filter((t) => h >= t - 1e-9).length;
const sprawdz = (metoda, d) => {
  const pp = S.poczatki(metoda, d), progi = prog(metoda, d), m = S.METODY[metoda], w = S.wiersze(pp, m);
  T(pp.every((p, i) => !i || p > pp[i - 1]), `${metoda} ${JSON.stringify(d)}: początki rosną ${pp}`);
  T(w[0].od === null && w[w.length - 1].do === null && w.every((r, i) => !i || r.od === w[i - 1].do + 1), `${metoda}: wiersze stykają się bez dziur`);
  for (let h = 0; h <= 260; h++) {
    const k = strefaOcz(h, progi);
    const wiersz = w.findIndex((r) => (r.od === null || h >= r.od) && (r.do === null || h <= r.do));
    if (S.strefa(h, pp) !== k || wiersz !== k) { T(false, `${metoda} ${JSON.stringify(d)} h=${h}: strefa ${S.strefa(h, pp)}, wiersz ${wiersz}, oczekiwana ${k}`); return; }
  }
  ok++;
};
for (let x = 120; x <= 240; x++) sprawdz('hrmax', { hrmax: x });
for (let x = 120; x <= 240; x += 1) for (let r = 30; r <= 100; r += 1) sprawdz('hrr', { hrmax: x, hrspocz: r });
for (let x = 100; x <= 230; x++) { sprawdz('coggan', { lthr: x }); sprawdz('friel', { lthr: x }); }
// znane wartości (Fryderyk: HRmax 207, LTHR 182) — policzone ręcznie z definicji
T(JSON.stringify(S.poczatki('hrmax', { hrmax: 207 })) === '[125,145,166,187]', 'HRmax 207: 124,2→125; 144,9→145; 165,6→166; 186,3→187');
T(JSON.stringify(S.poczatki('hrr', { hrmax: 207, hrspocz: 55 })) === '[147,162,177,192]', 'HRR 207/55: 55+0,6·152=146,2→147 …');
T(JSON.stringify(S.poczatki('coggan', { lthr: 182 })) === '[126,153,173,193]', 'Coggan 182: 125,58→126; 152,88→153; 172,9→173; 192,92→193');
T(JSON.stringify(S.poczatki('friel', { lthr: 182 })) === '[148,164,172,182,188,195]', 'Friel 182: 147,42→148; 163,8→164; 171,08→172; 182; 187,46→188; 194,74→195');
T(JSON.stringify(S.poczatki('hrmax', { hrmax: 200 })) === '[120,140,160,180]', 'HRmax 200: progi dokładnie całkowite (0,7·200 = 140,00000000000003 w zapisie)');
// braki danych
T(S.poczatki('hrr', { hrmax: 200 }) === null && S.poczatki('coggan', {}) === null && S.poczatki('hrmax', { hrmax: null }) === null, 'brak danych → null');
// własne
T(JSON.stringify(S.wiersze(S.poczatkiWlasne([124, 144, 165, 185]), S.WLASNE).map((r) => [r.od, r.do])) === '[[null,124],[125,144],[145,165],[166,185],[186,null]]', 'własne: wiersze z granic');
T(S.sprawdzWlasne([null, null, null, null]).wartosc === null && S.sprawdzWlasne([null, null, null, null]).blad === '', 'własne puste — dozwolone');
T(S.sprawdzWlasne([120, null, 150, 170]).blad === 'Uzupełnij wszystkie granice', 'własne niepełne');
T(S.sprawdzWlasne([120, 120, 150, 170]).blad === 'Granice muszą rosnąć' && S.sprawdzWlasne([120, 119, 150, 170]).blad === 'Granice muszą rosnąć', 'własne nierosnące');
T(S.sprawdzWlasne([39, 120, 150, 170]).blad === 'Zakres 40–250 ud./min' && S.sprawdzWlasne([120, 150, 170, 250]).blad === 'Zakres 40–250 ud./min' && !S.sprawdzWlasne([120, 150, 170, 249]).blad, 'własne poza zakresem (granica 249 → „od” 250 ok; 250 → „od” 251 źle)');
T(JSON.stringify(S.sprawdzWlasne([39, 120, 150, 251]).zle) === '[0,3]' && JSON.stringify(S.sprawdzWlasne([120, null, 150, null]).zle) === '[1,3]' && JSON.stringify(S.sprawdzWlasne([120, 150, 140, 170]).zle) === '[1,2]' && JSON.stringify(S.sprawdzWlasne([120, 120, 150, 150]).zle) === '[0,1,2,3]', 'własne: podświetlane granice');
// „Dostosuj ręcznie” z KAŻDEJ metody i KAŻDEGO wejścia daje poprawne strefy własne, a strefy 1–4 (i Z5 = reszta) się zgadzają
let dw = 0;
const zgodne = (metoda, d) => { const pp = S.poczatki(metoda, d), w = S.doWlasnych(metoda, pp), sw = S.sprawdzWlasne(w), pw = S.poczatkiWlasne(w);
  if (sw.blad) return false;
  for (let h = 0; h <= 260; h++) { const a = S.strefa(h, pp), b = S.strefa(h, pw); if (Math.min(a, 4) !== b) return false; }
  return true; };
for (let x = 120; x <= 240; x++) { dw += zgodne('hrmax', { hrmax: x }); for (let r = 30; r <= 100; r++) dw += zgodne('hrr', { hrmax: x, hrspocz: r }); }
for (let x = 100; x <= 230; x++) dw += zgodne('coggan', { lthr: x }) + zgodne('friel', { lthr: x });
T(dw === 121 + 121 * 71 + 131 * 2, `doWlasnych: każda metoda i każde wejście → poprawne strefy własne, ta sama strefa dla każdego tętna (${dw})`);
// przeniesienie do własnych: 5 stref 1:1, Friel scala 5a–5c w Z5
T(JSON.stringify(S.doWlasnych('hrmax', S.poczatki('hrmax', { hrmax: 207 }))) === '[124,144,165,186]', 'do własnych z % maks.');
T(JSON.stringify(S.doWlasnych('friel', S.poczatki('friel', { lthr: 182 }))) === '[147,163,171,181]', 'do własnych z Friela: Z5 = 5a+5b+5c');
// wejścia
T(S.sprawdzWejscie('hrmax', '119').blad === 'Zakres 120–240 ud./min' && S.sprawdzWejscie('hrmax', '19a').blad === 'Nieprawidłowa wartość' && S.sprawdzWejscie('lthr', '').wartosc === null && S.sprawdzWejscie('hrspocz', '55').wartosc === 55, 'walidacja wejść');
T(S.poprawne(null) && S.poprawne({ auto: true, metoda: 'friel', hrmax: null, hrspocz: null, lthr: 182, wlasne: [124, 144, 165, 186] }) && !S.poprawne({ auto: true, metoda: 'x' }) && !S.poprawne({ auto: false, metoda: 'hrmax', wlasne: [1, 2, 3, 4] }), 'walidacja zapisu');
console.log(`${ok} OK, ${zle} źle`);
