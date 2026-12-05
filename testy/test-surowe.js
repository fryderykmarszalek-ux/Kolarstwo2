// Test offline pobierz-surowe.js: podstawiony fetch udaje Stravę.
const fs = require("fs"), path = require("path"), os = require("os");
const SKRYPT = process.env.SKRYPT || "/home/user/Kolarstwo/.github/skrypty/pobierz-surowe.js";

const H = [52.0800, 21.1000];      // „dom” (zmyślony)
const G = [53.7000, 17.5000];      // jednorazowe miejsce startu
const metry = (a, b) => Math.hypot((a[0] - b[0]) * 111320, (a[1] - b[1]) * 111320 * Math.cos(a[0] * Math.PI / 180));
const krok = (p, dn, de) => [p[0] + dn / 111320, p[1] + de / (111320 * Math.cos(p[0] * Math.PI / 180))];

function kodujLiczbe(v){ v = v < 0 ? ~(v << 1) : (v << 1); let o = ""; while (v >= 0x20){ o += String.fromCharCode((0x20 | (v & 0x1f)) + 63); v >>= 5; } return o + String.fromCharCode(v + 63); }
function polilinia(pkt){ let o = "", a = 0, b = 0; for (const [la, lo] of pkt){ const x = Math.round(la * 1e5), y = Math.round(lo * 1e5); o += kodujLiczbe(x - a) + kodujLiczbe(y - b); a = x; b = y; } return o; }

// Ślad: start w s, 2 km na północ, powrót przez s (środek jazdy), 2 km na wschód, powrót do s.
function slad(s, n){
  const p = []; const odc = n / 4;
  for (let i = 0; i < n; i++){
    const f = (i % odc) / odc, faza = Math.floor(i / odc);
    const d = (faza % 2 === 0 ? f : 1 - f) * 2000;
    p.push(faza < 2 ? krok(s, d, 0) : krok(s, 0, d));
  }
  return p;
}

const teraz = Date.now();
const dzien = (n) => new Date(teraz - n * 864e5).toISOString().slice(0, 19) + "Z";
const AKT = [
  { id: 101, sport_type: "Ride", start: H, dni: 2 },
  { id: 102, sport_type: "Ride", start: H, dni: 30 },
  { id: 103, sport_type: "Ride", start: krok(H, 300, 200), dni: 40 },
  { id: 104, sport_type: "EBikeRide", start: G, dni: 50 },
  { id: 105, sport_type: "VirtualRide", start: [-11.64, 166.95], dni: 3 },
  { id: 106, sport_type: "Walk", start: H, dni: 5 },
  { id: 107, sport_type: "Ride", start: H, dni: 60, recznie: true },   // ręcznie dodana: brak strumieni (404)
];
const N = 600;
const SLADY = Object.fromEntries(AKT.map((a) => [a.id, slad(a.start, N)]));

function lista(){
  return AKT.map((a) => ({ id: a.id, sport_type: a.sport_type, type: a.sport_type, start_date: dzien(a.dni), start_date_local: dzien(a.dni),
    name: `Jazda ${a.id}`, distance: 8000, moving_time: N,
    start_latlng: a.recznie ? [] : SLADY[a.id][0], end_latlng: a.recznie ? [] : SLADY[a.id][N - 1],
    map: { id: "a" + a.id, summary_polyline: a.recznie ? "" : polilinia(SLADY[a.id].filter((_, i) => i % 20 === 0)) } }));
}
function szczegoly(id){
  const a = AKT.find((x) => x.id === id), s = SLADY[id];
  return { id, name: `Jazda ${id}`, sport_type: a.sport_type, type: a.sport_type, start_date: dzien(a.dni), start_date_local: dzien(a.dni),
    distance: 8000.4, moving_time: N, elapsed_time: N + 30, perceived_exertion: 6, description: "opis publiczny",
    private_note: "TAJNE notatki", embed_token: "TAJNY-TOKEN", device_name: "Garmin Edge",
    start_latlng: s[0], end_latlng: s[N - 1], map: { id: "a" + id, polyline: polilinia(s), summary_polyline: polilinia(s) },
    laps: [{ id: 1, name: "Lap 1", distance: 8000.4, elapsed_time: N, start_index: 0, end_index: N - 1, average_watts: 151.3 }],
    segment_efforts: [
      { id: 9001, name: "Pod domem", distance: 300, moving_time: 40, start_index: 5, end_index: 45,
        segment: { id: 5001, name: "Pod domem", distance: 300, start_latlng: krok(H, 100, 0), end_latlng: krok(H, 380, 0) } },
      { id: 9002, name: "Daleko", distance: 500, moving_time: 60, start_index: 100, end_index: 160,
        segment: { id: 5002, name: "Daleko", distance: 500, start_latlng: krok(H, 1800, 0), end_latlng: krok(H, 1990, 0) } },
    ] };
}
function strumienie(id){
  const s = SLADY[id], t = [...Array(N).keys()];
  const v = { time: t, distance: t.map((i) => i * 13.334), latlng: s, altitude: t.map((i) => 100 + Math.sin(i / 30) * 4.37),
    velocity_smooth: t.map((i) => 7.123 + (i % 7) * 0.011), heartrate: t.map((i) => 130 + (i % 20)), cadence: t.map((i) => 85 + (i % 9)),
    watts: t.map((i) => 150 + (i % 31)), temp: t.map(() => 12), moving: t.map((i) => i % 50 !== 0), grade_smooth: t.map((i) => ((i % 11) - 5) / 10) };
  return Object.fromEntries(Object.entries(v).map(([k, d]) => [k, { data: d, series_type: "distance", original_size: N, resolution: "high" }]));
}

function zrobFetch(opcje){
  const st = { k: opcje.startKwadrans || 0, d: opcje.startDoba || 0, zapytania: [] };
  return async (url, o) => {
    const u = new URL(url); st.zapytania.push(u.pathname + u.search);
    const odp = (status, body) => ({ status, ok: status >= 200 && status < 300,
      headers: { get: (h) => ({ "x-readratelimit-limit": "100,1000", "x-readratelimit-usage": `${st.k},${st.d}` })[h.toLowerCase()] || null },
      text: async () => JSON.stringify(body) });
    if (u.pathname === "/oauth/token") return odp(200, { access_token: "A", refresh_token: "R" });
    st.k++; st.d++;
    if (opcje.status401) return odp(401, { message: "Authorization Error" });
    if (u.pathname === "/api/v3/athlete/activities") return odp(200, u.searchParams.get("page") === "1" ? lista() : []);
    if (u.pathname === "/api/v3/athlete") return odp(200, { id: 7, firstname: "Imię", lastname: "Nazwisko", city: "Miasto", profile: "https://x/y.jpg", weight: 83.3, ftp: 210, measurement_preference: "meters", summit: true });
    if (u.pathname === "/api/v3/athlete/zones") return odp(200, { heart_rate: { custom_zones: true, zones: [{ min: 0, max: 124 }] } });
    let m = u.pathname.match(/^\/api\/v3\/activities\/(\d+)\/streams$/);
    if (m){ const a = AKT.find((x) => x.id === +m[1]); return a.recznie ? odp(404, { message: "Resource Not Found" }) : odp(200, strumienie(+m[1])); }
    m = u.pathname.match(/^\/api\/v3\/activities\/(\d+)$/);
    if (m) return odp(200, szczegoly(+m[1]));
    return odp(404, {});
  };
}

async function uruchom(katalog, opcje = {}){
  process.env.SUROWE_KATALOG = katalog; process.env.SUROWE_TEST_CZEKANIE = "1";
  process.env.STRAVA_CLIENT_ID = "1"; process.env.STRAVA_CLIENT_SECRET = "s"; process.env.STRAVA_REFRESH_TOKEN = "r";
  process.env.PELNE_SUROWE = opcje.pelne ? "true" : "";
  const f = zrobFetch(opcje); global.fetch = f;
  delete require.cache[require.resolve(SKRYPT)]; delete require.cache[require.resolve(require("path").join(require("path").dirname(SKRYPT), "wspolne.js"))];
  const log = []; const stary = console.log; console.log = (...a) => log.push(a.join(" "));
  let wynik; try { wynik = await require(SKRYPT).main(); } finally { console.log = stary; }
  return { wynik, log: log.join("\n"), zapytania: f.length };
}

let ok = 0, zle = 0;
const sprawdz = (w, opis) => { if (w) ok++; else { zle++; console.log("  ✗ " + opis); } };

(async () => {
  const kat = fs.mkdtempSync(path.join(os.tmpdir(), "sur-"));
  // Przebieg 1: zaczynamy przy 90/100 w kwadransie — musi poczekać
  const r1 = await uruchom(kat, { startKwadrans: 90 });
  const pliki = fs.readdirSync(path.join(kat, "jazdy")).sort();
  console.log("Przebieg 1:", JSON.stringify(r1.wynik), "| pliki:", pliki.join(" "));
  sprawdz(pliki.length === 6 && !pliki.includes("106.json"), "6 plików jazd, bez spaceru");
  sprawdz(r1.log.includes("czekam"), "czeka przy limicie kwadransa");
  const wszystko = pliki.map((p) => fs.readFileSync(path.join(kat, "jazdy", p), "utf8")).join("\n") + fs.readFileSync(path.join(kat, "zawodnik.json"), "utf8") + fs.readFileSync(path.join(kat, "indeks.json"), "utf8");
  for (const zakazane of ["polyline", "TAJNE", "TAJNY-TOKEN", "Imię", "Nazwisko", "Miasto", "y.jpg"]) sprawdz(!wszystko.includes(zakazane), `w plikach nie ma „${zakazane}”`);
  // Żadnej pary współrzędnych bliżej niż 500 m od domu i od startu/końca jazdy w G
  let naruszen = 0, par = 0;
  for (const p of pliki){
    const d = JSON.parse(fs.readFileSync(path.join(kat, "jazdy", p), "utf8"));
    const wirt = /Virtual/.test(d.aktywnosc.sport_type);
    const pary = []; const zbierz = (o) => { if (Array.isArray(o)){ if (o.length === 2 && o.every((x) => typeof x === "number") && Math.abs(o[0]) <= 90) pary.push(o); else o.forEach(zbierz); } else if (o && typeof o === "object") Object.values(o).forEach(zbierz); };
    zbierz(d);
    par += pary.length;
    if (!wirt) naruszen += pary.filter((q) => metry(q, H) < 500 || metry(q, G) < 500).length;
    // strumienie: równe długości, wartości bez zmian
    const s = d.strumienie, oryg = d.aktywnosc.id === 107 ? null : strumienie(d.aktywnosc.id);
    if (oryg){
      sprawdz(Object.keys(s).length === 11, `${p}: 11 strumieni`);
      sprawdz(Object.values(s).every((x) => x.length === N), `${p}: równe długości`);
      sprawdz(JSON.stringify(s.watts) === JSON.stringify(oryg.watts.data) && JSON.stringify(s.altitude) === JSON.stringify(oryg.altitude.data) && JSON.stringify(s.velocity_smooth) === JSON.stringify(oryg.velocity_smooth.data), `${p}: liczby bez zaokrągleń`);
      const nule = s.latlng.filter((x) => x === null).length;
      if (wirt) sprawdz(nule === 0 && JSON.stringify(s.latlng) === JSON.stringify(oryg.latlng.data), `${p}: Zwift bez przycinania`);
      else sprawdz(nule > 0 && nule === d.prywatnosc.ukryte_punkty, `${p}: ukryte punkty policzone (${nule})`);
      // przejazd obok domu w środku jazdy też ukryty
      if (!wirt && metry(d.aktywnosc.segment_efforts ? SLADY[d.aktywnosc.id][0] : H, H) < 500) sprawdz(s.latlng[N / 2] === null, `${p}: środek jazdy pod domem ukryty`);
    } else sprawdz(Object.keys(s).length === 0, `${p}: ręczna jazda bez strumieni zapisana z samymi szczegółami`);
    sprawdz(d.aktywnosc.start_latlng === null || wirt, `${p}: start_latlng usunięty`);
    sprawdz(!wirt || Array.isArray(d.aktywnosc.start_latlng), `${p}: Zwift zachowuje start_latlng`);
  }
  sprawdz(naruszen === 0, `żadnej współrzędnej < 500 m od miejsc chronionych (naruszeń: ${naruszen}, par razem: ${par})`);
  const seg = JSON.parse(fs.readFileSync(path.join(kat, "jazdy", "102.json"), "utf8")).aktywnosc.segment_efforts;
  sprawdz(seg[0].segment.start_latlng === null && Array.isArray(seg[1].segment.start_latlng), "segment pod domem zerowany, daleki zostaje");
  sprawdz(!/\b52\.0[78]\d*|\b21\.1\d{3}/.test(r1.log), "log bez współrzędnych");
  const z = JSON.parse(fs.readFileSync(path.join(kat, "zawodnik.json"), "utf8"));
  sprawdz(z.sportowiec.weight === 83.3 && z.sportowiec.ftp === 210 && z.strefy.heart_rate, "zawodnik: masa, FTP, strefy");
  const ind = JSON.parse(fs.readFileSync(path.join(kat, "indeks.json"), "utf8"));
  sprawdz(ind.liczba_jazd === 6 && ind.pominiete_nie_jazdy === 1, "indeks: 6 jazd, 1 pominięta nie-jazda");
  const pierwszeZapytania = r1.zapytania;

  // Przebieg 2 (noc): tylko świeże jazdy (≤14 dni: 101, 105) — same szczegóły, bez strumieni
  const r2 = await uruchom(kat, {});
  console.log("Przebieg 2:", JSON.stringify(r2.wynik));
  sprawdz(r2.wynik.nowe === 0 && r2.wynik.odswiezone === 2, "noc: 0 nowych, 2 odświeżone");
  sprawdz(r2.wynik.zapytan === 1 + 2 + 2, `noc: 5 zapytań (lista, zawodnik×2, 2 szczegóły) — było ${r2.wynik.zapytan}`);
  const d101 = JSON.parse(fs.readFileSync(path.join(kat, "jazdy", "101.json"), "utf8"));
  sprawdz(Object.keys(d101.strumienie).length === 11, "odświeżenie nie gubi strumieni");

  // Przebieg 3: limit doby — przerywa, ale indeks zapisany
  const kat3 = fs.mkdtempSync(path.join(os.tmpdir(), "sur-"));
  const r3 = await uruchom(kat3, { startDoba: 935 });
  console.log("Przebieg 3:", JSON.stringify(r3.wynik));
  sprawdz(r3.wynik.przerwano && /dobowy/.test(r3.wynik.przerwano) && fs.existsSync(path.join(kat3, "indeks.json")), "limit doby: przerwanie + indeks zapisany");
  const r3b = await uruchom(kat3, {});
  sprawdz(r3b.wynik.brakuje === 0, `wznowienie dokańcza (brakuje: ${r3b.wynik.brakuje})`);

  // Przebieg 4: 401 — kończy od razu, nie pali limitu
  const kat4 = fs.mkdtempSync(path.join(os.tmpdir(), "sur-"));
  let blad4 = null; try { await uruchom(kat4, { status401: true }); } catch (e){ blad4 = e.message; }
  sprawdz(blad4 && /401/.test(blad4), "401 na liście: przerwanie z błędem");

  console.log(`\n${ok} OK, ${zle} źle`);
  process.exit(zle ? 1 : 0);
})();
