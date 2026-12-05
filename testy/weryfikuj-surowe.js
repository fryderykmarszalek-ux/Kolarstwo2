// Weryfikacja pobranego archiwum surowe/ (po przebiegu automatu).
const fs = require("fs"), path = require("path");
const K = "/home/user/Kolarstwo/surowe";
const ind = JSON.parse(fs.readFileSync(path.join(K, "indeks.json"), "utf8"));
const pliki = fs.readdirSync(path.join(K, "jazdy")).filter((f) => f.endsWith(".json"));
let ok = 0, zle = 0; const bledy = [];
const sprawdz = (w, opis) => { if (w) ok++; else { zle++; bledy.push(opis); } };

const typy = {}, strum = {}; let probek = 0, bajtow = 0, ukryte = 0, minStartM = Infinity, minKoniecM = Infinity, srodkowe = 0;
for (const f of pliki){
  const tekst = fs.readFileSync(path.join(K, "jazdy", f), "utf8"); bajtow += tekst.length;
  const d = JSON.parse(tekst), a = d.aktywnosc, s = d.strumienie;
  typy[a.sport_type] = (typy[a.sport_type] || 0) + 1;
  for (const t of Object.keys(s)) strum[t] = (strum[t] || 0) + 1;
  for (const z of ["polyline", "private_note", "embed_token"]) sprawdz(!tekst.includes(`"${z}"`), `${f}: zawiera ${z}`);
  sprawdz(ind.jazdy[d.id], `${f}: brak w indeksie`);
  if (!s.time) continue;
  const n = s.time.length; probek += n;
  for (const [t, arr] of Object.entries(s)){
    sprawdz(arr.length === n, `${f}: ${t} ma ${arr.length}, time ${n}`);
    const m = d.strumienie_meta[t];
    sprawdz(m && m.original_size === arr.length, `${f}: ${t} original_size ${m && m.original_size} ≠ ${arr.length}`);
  }
  for (let i = 1; i < n; i++) if (!(s.time[i] > s.time[i - 1])){ sprawdz(false, `${f}: czas niemonotoniczny w ${i}`); break; }
  const wirt = /^Virtual/.test(a.sport_type);
  sprawdz(wirt || a.start_latlng === null || a.start_latlng === undefined, `${f}: start_latlng nieusunięty`);
  if (!wirt && s.latlng && s.distance){
    const ll = s.latlng, pierwszy = ll.findIndex((p) => p !== null), ostatni = ll.length - 1 - [...ll].reverse().findIndex((p) => p !== null);
    ukryte += ll.filter((p) => p === null).length;
    if (pierwszy >= 0){
      // dystans przejechany, zanim pierwszy punkt GPS stał się widoczny — musi być ≥ ~500 m
      minStartM = Math.min(minStartM, s.distance[pierwszy] - s.distance[0]);
      minKoniecM = Math.min(minKoniecM, s.distance[n - 1] - s.distance[ostatni]);
      // dziury w środku jazdy (przejazd koło domu)
      let w = false; for (let i = pierwszy; i <= ostatni; i++){ if (ll[i] === null && !w){ srodkowe++; w = true; } if (ll[i] !== null) w = false; }
    }
  }
}
console.log(`Plików: ${pliki.length}, w indeksie: ${Object.keys(ind.jazdy).length}, rozmiar: ${(bajtow / 1e6).toFixed(1)} MB, próbek razem: ${probek.toLocaleString("pl")}`);
console.log("Typy:", JSON.stringify(typy));
console.log("Strumienie (w ilu jazdach):", JSON.stringify(strum));
console.log(`GPS: ukrytych punktów ${ukryte.toLocaleString("pl")}; najkrótszy ukryty odcinek na starcie ${Math.round(minStartM)} m, na końcu ${Math.round(minKoniecM)} m; ukryte przejazdy w środku jazd: ${srodkowe}`);

// Stage 5 wobec liczb policzonych przez samą Stravę (konektor, inna droga)
const st = JSON.parse(fs.readFileSync(path.join(K, "jazdy", "20913272956.json"), "utf8")).strumienie;
const sr = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const najlepsze = (w, okno) => { let m = 0, sum = 0; for (let i = 0; i < w.length; i++){ sum += w[i]; if (i >= okno) sum -= w[i - okno]; if (i >= okno - 1) m = Math.max(m, sum / okno); } return m; };
const wzor = { n: 2756, sr_w: 191.633, sr_hr: 173.828, max_hr: 197, b5: 674, b60: 320, b300: 252, b1200: 208 };
const moje = { n: st.time.length, sr_w: +sr(st.watts).toFixed(3), sr_hr: +sr(st.heartrate).toFixed(3), max_hr: Math.max(...st.heartrate),
  b5: Math.round(najlepsze(st.watts, 5)), b60: Math.round(najlepsze(st.watts, 60)), b300: Math.round(najlepsze(st.watts, 300)), b1200: Math.round(najlepsze(st.watts, 1200)) };
console.log("Stage 5 — Strava:", JSON.stringify(wzor)); console.log("Stage 5 — z plików:", JSON.stringify(moje));
for (const k of Object.keys(wzor)) sprawdz(Math.abs(wzor[k] - moje[k]) <= (k.startsWith("sr") ? 0.6 : 1), `Stage 5 ${k}: Strava ${wzor[k]}, plik ${moje[k]}`);
console.log(`\n${ok} OK, ${zle} źle`); if (bledy.length) console.log(bledy.slice(0, 15).join("\n"));
