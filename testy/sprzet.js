// Sonda: zakładka „Sprzęt” — trzy propozycje do wyboru (5.12.2026). U=adres, JEDNO=1 (tylko iPad kursorem), URZ=SE (urządzenia
// z tym w nazwie, bez przeglądu), BEZ_MIARY=1 (bez przeglądu szerokości), TYLKO_MIARA=1 (sam przegląd), SZER=320-400 (wycinek przeglądu).
// Oczekiwane liczby (procent zużycia, stan, liczniki) liczy sonda SAMA z danych przykładowych — własną arytmetyką dat,
// bez S.zuzycie — przy zegarze strony ustawionym na 5.12.2026.
// Sprawdza: przełącznik wersji (wybór pamiętany), A — karuzela (strzałki, kropki, przewinięcie palcem), lista części
// aktywnego roweru, rozwijanie wierszy, „Wymieniono” i „Cofnij”; B — liczniki, karty „wymaga uwagi”, grupy, historia,
// wspólna kopia robocza z A; C — kropki stanu na rysunku, wybór kropką i wierszem, tryb „Ustawienie” z literami A–E,
// podgląd kursorem bez udawania przypięcia, drugi rower z trenażerem; ponowne otwarcie zaczyna od czystej kopii.
// Układ co 10 px od 320 do 1400 przy wysokości 820 i 568: nic poza oknem, żaden tekst nie ucięty ani poza swoim
// pudełkiem, kropki i litery w polu rysunku i nie na sobie, litery nie na siodle, panel obok rysunku od 600 px treści.
const { chromium, devices } = require('playwright');
const S = require('/home/user/kolarstwo2/wspolne/sprzet.js');
const U = process.env.U || 'http://127.0.0.1:8702/';
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };

// ───── oczekiwania: własna arytmetyka, niezależna od S.zuzycie ─────
const DZIS = '2026-12-05';
const ymd = (s) => [+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)];
const dni = (a, b) => Math.round((Date.UTC(...ymd(b)) - Date.UTC(...ymd(a))) / 864e5);
const ocz = (c, wl) => {
  const t = S.CZESCI[c.typ], u = t.miara === 'km' ? Math.max(0, Math.round(wl.km - (c.odKm || 0))) : dni(c.od, DZIS), p = u / t.limit;
  return { p, proc: `${Math.round(p * 100)}%`, stan: p >= 1 ? 'wymien' : p >= 0.8 ? 'wkrotce' : 'ok', nazwa: t.nazwa };
};
const D = S.PRZYKLAD;
const POZ = [...D.rowery.flatMap((r) => r.czesci.map((c) => ({ c, wl: r, o: ocz(c, r) }))), ...D.urzadzenia.flatMap((u) => u.czesci.map((c) => ({ c, wl: u, o: ocz(c, u) })))];
const ILE = { wymien: 0, wkrotce: 0, ok: 0 }; POZ.forEach((x) => { ILE[x.o.stan]++; });
const PILNE = POZ.filter((x) => x.o.stan !== 'ok').sort((a, b) => b.o.p - a.o.p);
const rowerPoz = (r) => POZ.filter((x) => x.wl === r);
const stanRoweru = (r) => { const w = rowerPoz(r), n = (s) => w.filter((x) => x.o.stan === s).length; return n('wymien') ? `${n('wymien')} do wymiany` : n('wkrotce') ? `${n('wkrotce')} wkrótce` : 'W porządku'; };
const [SUP, TRK] = D.rowery;
const najZuzyta = (lista) => [...lista].sort((a, b) => b.o.p - a.o.p)[0];
const TRK_C = [...rowerPoz(TRK), ...POZ.filter((x) => x.wl.typ === 'trenazer')];   // TREK na trenażerze: + kalibracja
const mm = (n) => String(n).replace('.', ',');

// ───── pomiary w przeglądarce ─────
const UKLAD = () => {
  const q = (s) => document.querySelector(s), tr = q('.tp-okno-tresc'), R = tr.getBoundingClientRect(), sp = q('.sp');
  const out = { przewija: tr.scrollWidth > tr.clientWidth + 1 || document.documentElement.scrollWidth > document.documentElement.clientWidth, wylewa: [], uciete: [], poza: [] };
  if (!sp) { out.brak = true; return out; }
  const widoczny = (e) => { if (!e.getClientRects().length) return false; for (let x = e; x && x !== sp.parentElement; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.visibility === 'hidden' || cs.display === 'none') return false; } return true; };
  const nazwa = (e) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]}`;
  sp.querySelectorAll('*').forEach((e) => {
    if (e.ownerSVGElement || e.closest('.sp-a-tor') || !widoczny(e)) return;   // wnętrze rysunku przycina sam <svg>; karty karuzeli przewijają się we własnym torze
    const r = e.getBoundingClientRect(); if (!r.width) return;
    if (r.left < R.left - 0.5 || r.right > R.right + 0.5) out.wylewa.push(`${nazwa(e)} ${Math.round(r.left)}–${Math.round(r.right)} (okno ${Math.round(R.left)}–${Math.round(R.right)})`);
    if (getComputedStyle(e).textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) out.uciete.push(`${nazwa(e)} „${e.textContent}”`);
  });
  sp.querySelectorAll('.sp-a-tor *').forEach((e) => { if (widoczny(e) && getComputedStyle(e).textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) out.uciete.push(`${nazwa(e)} „${e.textContent}”`); });
  const PUD = '.sp-b-stan > div, .sp-b-karta, .sp-b-pier, .sp-a-karta, .sp-a-stat > div, .sp-c-detal, .sp-wiersz, .sp-c-wiersz, .sp-pig, .sp-akcja, .sp-wersje button, .sp-c-zak button, .sp-c-tryb button, .sp-typ, .sp-c-spec > div, .sp-szcz > div, .sp-b-hist li, .sp-b-grupa header, .tp-toast';
  const w = document.createTreeWalker(sp, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode; if (!n.textContent.trim()) continue; const el = n.parentElement; if (!widoczny(el)) continue;
    const box = el.closest(PUD); if (!box) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const r = rg.getBoundingClientRect(), b = box.getBoundingClientRect();
    // w pionie zakres tekstu to metryka czcionki (~1,25 em), nie wysokość linii — przy line-height 1 wystaje o ~1 px
    // ponad pudełko, choć litery są w środku; zawinięcie do drugiej linii wystaje o całą linię, więc łapiemy je dalej
    const tv = 0.25 * parseFloat(getComputedStyle(el).fontSize);
    if (r.left < b.left - 0.5 || r.right > b.right + 0.5 || r.top < b.top - tv || r.bottom > b.bottom + tv) out.poza.push(`„${n.textContent.trim()}” poza ${nazwa(box)} (${Math.round(r.left - b.left)}/${Math.round(b.right - r.right)}/${Math.round(r.top - b.top)}/${Math.round(b.bottom - r.bottom)})`);
  }
  return out;
};
const GEOM = () => {
  const q = (s) => document.querySelector(s), f = q('.sp-c-rys'); if (!f) return null;
  const F = f.getBoundingClientRect(), sr = (r) => ({ x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, r });
  const pkt = [...f.querySelectorAll('.sp-c-pkt > i')].map((e) => sr(e.getBoundingClientRect())), lit = [...f.querySelectorAll('.sp-c-lit')].map((e) => sr(e.getBoundingClientRect()));
  const sio = f.querySelector('.sp-s-siodlo'), Sd = sio ? sio.getBoundingClientRect() : null;
  const minOdl = (a) => { let m = Infinity; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) m = Math.min(m, Math.hypot(a[i].x - a[j].x, a[i].y - a[j].y)); return Math.round(m); };
  const wPolu = (a) => a.every((x) => x.r.left >= F.left - 1 && x.r.right <= F.right + 1 && x.r.top >= F.top - 1 && x.r.bottom <= F.bottom + 1);
  const naSiodle = Sd ? lit.filter((x) => x.r.left < Sd.right && x.r.right > Sd.left && x.r.top < Sd.bottom && x.r.bottom > Sd.top).length : 0;
  const B = q('.sp-c-bok').getBoundingClientRect(), svg = f.querySelector('svg').getBoundingClientRect();
  return { pkt: pkt.length, lit: lit.length, minPkt: minOdl(pkt), minLit: minOdl(lit), pktWPolu: wPolu(pkt), litWPolu: wPolu(lit), naSiodle,
    obok: B.left >= F.right - 1 && Math.abs(B.top - F.top) < 2, pod: B.top >= F.bottom - 1,
    szer: (() => { const f = q('#tp-sprzet-form'), cs = getComputedStyle(f); return f.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); })(),   // szerokość, którą widzi @container
    svgPelny: Math.abs(svg.width - F.width) < 1.5 && Math.abs(svg.height - F.height) < 1.5 };
};
const sprawdzUklad = (u, opis) => {
  T(!u.brak, `${opis}: brak treści zakładki`);
  T(!u.przewija, `${opis}: przewijanie w bok`);
  T(!u.wylewa.length, `${opis}: poza oknem: ${u.wylewa.slice(0, 3).join('; ')}`);
  T(!u.uciete.length, `${opis}: ucięty tekst: ${u.uciete.slice(0, 3).join('; ')}`);
  T(!u.poza.length, `${opis}: tekst poza pudełkiem: ${u.poza.slice(0, 3).join('; ')}`);
};
const sprawdzGeom = (g, opis, tryb, ileKropek) => {
  if (tryb === 'czesci') {
    T(g.pkt === ileKropek && g.lit === 0, `${opis}: kropek ${g.pkt} zamiast ${ileKropek} (liter ${g.lit})`);
    T(g.pktWPolu && g.minPkt >= 22, `${opis}: kropki w polu rysunku i nie na sobie (najmniejszy odstęp ${g.minPkt} px)`);
  } else {
    T(g.lit === 5 && g.pkt === 0, `${opis}: liter ${g.lit} zamiast 5 (kropek ${g.pkt})`);
    T(g.litWPolu && g.minLit >= 26, `${opis}: litery w polu rysunku i nie na sobie (najmniejszy odstęp ${g.minLit} px)`);
    T(g.naSiodle === 0, `${opis}: litera na siodle (${g.naSiodle})`);
  }
  T(g.svgPelny, `${opis}: rysunek nie wypełnia pola (kropki liczone w % pola rozjadą się)`);
  T(g.szer >= 600 ? g.obok : g.pod, `${opis}: panel ${g.szer >= 600 ? 'obok rysunku' : 'pod rysunkiem'} przy ${Math.round(g.szer)} px treści`);
};

const URZ_ALL = [['iPad 1180 (kursor)', { viewport: { width: 1180, height: 820 } }], ['iPad 1180 (dotyk)', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }],
  ['iPhone 15 Pro', devices['iPhone 15 Pro']], ['iPhone SE', devices['iPhone SE']]];
const URZ = process.env.JEDNO ? URZ_ALL.slice(0, 1) : process.env.URZ ? URZ_ALL.filter(([n]) => n.includes(process.env.URZ)) : URZ_ALL;   // URZ=SE — tylko pasujące urządzenia
const [W0, W1] = (process.env.SZER || '320-1400').split('-').map(Number);                                                                  // SZER=320-400 — wycinek przeglądu

(async () => { const b = await chromium.launch();
  if (!process.env.TYLKO_MIARA) for (const [nazwa, cfg] of URZ) { const przed = zle, mysz = !cfg.hasTouch;
    const c = await b.newContext({ ...cfg, locale: 'pl-PL' }); const p = await c.newPage(); const bl = [];
    p.on('pageerror', (e) => bl.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') bl.push(m.text()); });
    await p.clock.setFixedTime(new Date(2026, 11, 5, 12, 0, 0));
    const klik = (s) => (mysz ? p.click(s) : p.tap(s));
    const ev = (f, a) => p.evaluate(f, a);
    const otworz = async () => { await klik('.tp-bok-ja'); await p.waitForTimeout(250); await klik('[data-sekcja="sprzet"]'); await p.waitForTimeout(450); };
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready); await otworz();

    // ── rama widoku i przełącznik ──
    const rama = await ev(() => { const q = (x) => document.querySelector(x);
      return { widok: q('#tp-profil').dataset.widokOkna, tytul: q('#tp-tyt-widoku').textContent, zapiszOff: q('[type=submit]').disabled, form: q('[type=submit]').getAttribute('form'),
        radia: [...document.querySelectorAll('.sp-wersje [role=radio]')].map((x) => x.dataset.wersja + ':' + x.getAttribute('aria-checked')).join(','), tresc: q('.sp-tresc').dataset.wersja }; });
    T(rama.widok === 'sprzet' && rama.tytul === 'Sprzęt' && rama.zapiszOff && rama.form === 'tp-sprzet-form', `${nazwa}: widok „Sprzęt”, „Zapisz” wyłączone (${JSON.stringify(rama)})`);
    T(rama.radia === 'garaz:true,serwis:false,schemat:false' && rama.tresc === 'garaz', `${nazwa}: na start wersja A (${rama.radia})`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / A`);

    // ── A · Garaż ──
    const stanA = () => ev(() => ({ aktywna: [...document.querySelectorAll('.sp-a-karta')].findIndex((k) => k.classList.contains('aktywna')),
      kropki: [...document.querySelectorAll('.sp-a-kropki button')].map((x) => x.getAttribute('aria-current')).join(','),
      tytul: document.querySelector('.sp-h-rower').textContent,
      czesci: [...document.querySelectorAll('.sp-tresc > .sp-lista')[0].querySelectorAll('.sp-wiersz')].map((w) => w.querySelector('b').textContent + ' ' + w.querySelector('.sp-wiersz-w').textContent),
      stany: [...document.querySelectorAll('.sp-a-stan')].map((x) => x.textContent),
      strzalka: (() => { const e = document.querySelector('.sp-a-strz.prawo'); return e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none'; })(),
      widoczna: (() => { const t = document.querySelector('.sp-a-tor').getBoundingClientRect(), a = document.querySelector('.sp-a-karta.aktywna').getBoundingClientRect(); return a.left >= t.left - 1 && a.right <= t.right + 1; })() }));
    const czesciA = (r) => rowerPoz(r).map((x) => `${x.o.nazwa} ${x.o.proc}`);
    let a = await stanA();
    T(a.aktywna === 0 && a.kropki === 'true,false' && a.tytul === SUP.nazwa && a.widoczna, `${nazwa}: A — pierwszy rower aktywny i cały widoczny (${JSON.stringify(a)})`);
    T(JSON.stringify(a.czesci) === JSON.stringify(czesciA(SUP)), `${nazwa}: A — części roweru 1: ${a.czesci} zamiast ${czesciA(SUP)}`);
    T(a.stany.join('|') === D.rowery.map(stanRoweru).join('|'), `${nazwa}: A — stan na kartach ${a.stany} zamiast ${D.rowery.map(stanRoweru)}`);
    T(a.strzalka === mysz, `${nazwa}: A — strzałki ${mysz ? 'widoczne przy kursorze' : 'schowane na dotyku'} (${a.strzalka})`);
    const wyp = await ev(() => [...document.querySelectorAll('.sp-tresc > .sp-lista')[1].querySelectorAll('.sp-wiersz')].map((w) => w.querySelector('b').textContent + ' ' + (w.querySelector('.sp-wiersz-w') ? w.querySelector('.sp-wiersz-w').textContent : '—')));
    const wypOcz = D.urzadzenia.map((u) => `${u.nazwa} ${u.czesci.length ? ocz(u.czesci[0], u).proc : '—'}`);
    T(JSON.stringify(wyp) === JSON.stringify(wypOcz), `${nazwa}: A — wyposażenie ${wyp} zamiast ${wypOcz}`);
    // nagrywanie wyboru w każdej klatce: w czasie płynnego dojazdu toru wybór nie może wrócić na chwilę do roweru 1
    await ev(() => { window.__akt = []; const f = () => { window.__akt.push([...document.querySelectorAll('.sp-a-karta')].findIndex((k) => k.classList.contains('aktywna')) + ':' + document.querySelector('.sp-h-rower').textContent.slice(0, 4)); if (window.__akt.length < 70) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await klik(mysz ? '.sp-a-strz.prawo' : '.sp-a-kropki [data-i="1"]'); await p.waitForTimeout(1300);
    a = await stanA();
    T(a.aktywna === 1 && a.kropki === 'false,true' && a.tytul === TRK.nazwa && a.widoczna && JSON.stringify(a.czesci) === JSON.stringify(czesciA(TRK)), `${nazwa}: A — ${mysz ? 'strzałka' : 'kropka'} przechodzi na rower 2 (${JSON.stringify(a)})`);
    const akt = await ev(() => window.__akt), pierwszy1 = akt.findIndex((x) => x.startsWith('1:'));
    const nawrot = pierwszy1 >= 0 && akt.slice(pierwszy1).some((x) => !x.startsWith('1:'));
    const przesuw = await ev(() => document.querySelector('.sp-a-tor').scrollLeft);
    T(pierwszy1 >= 0 && !nawrot && przesuw > 50, `${nazwa}: A — w czasie dojazdu toru wybór nie wraca do roweru 1 (${[...new Set(akt)].join(' → ')}; klatek ${akt.length}, tor ${Math.round(przesuw)} px)`);
    await ev(() => { document.querySelector('.sp-a-tor').scrollLeft = 0; }); await p.waitForTimeout(400);
    a = await stanA();
    T(a.aktywna === 0 && a.tytul === SUP.nazwa, `${nazwa}: A — przewinięcie toru (palcem) wraca na rower 1 (${a.aktywna}, ${a.tytul})`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / A po przewinięciu`);
    // rozwijanie: jeden otwarty naraz, drugi klik zwija
    const rozw = () => ev(() => [...document.querySelectorAll('.sp-tresc .sp-wiersz[aria-expanded]')].map((w) => w.getAttribute('aria-expanded') === 'true' ? (w.parentNode.querySelector('.sp-wiecej-w').getBoundingClientRect().height > 20 ? 'O' : 'o?') : '-').join(''));
    await klik('.sp-tresc .sp-wiersz[data-cz="s-lan"]'); await p.waitForTimeout(450);
    T((await rozw()).startsWith('O-----'), `${nazwa}: A — wiersz rozwija się (${await rozw()})`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / A rozwinięty wiersz`);
    await klik('.sp-tresc .sp-wiersz[data-cz="s-kas"]'); await p.waitForTimeout(450);
    T((await rozw()).startsWith('-O----'), `${nazwa}: A — drugi wiersz zwija pierwszy (${await rozw()})`);
    await klik('.sp-tresc .sp-wiersz[data-cz="s-kas"]'); await p.waitForTimeout(450);
    T(!(await rozw()).includes('O'), `${nazwa}: A — ponowne dotknięcie zwija (${await rozw()})`);
    // „Wymieniono” i „Cofnij”
    await klik('.sp-tresc .sp-wiersz[data-cz="s-lan"]'); await p.waitForTimeout(450);
    await klik('.sp-wiecej [data-akcja="wymien"][data-cz="s-lan"]'); await p.waitForTimeout(250);
    const procW = (id) => ev((id) => { const w = document.querySelector(`.sp-tresc .sp-wiersz[data-cz="${id}"]`); return w ? w.querySelector('.sp-wiersz-w').textContent : null; }, id);
    const toast = () => ev(() => { const t = document.querySelector('.sp-toast'); return t.hidden ? null : t.querySelector('span').textContent; });
    T((await procW('s-lan')) === '0%' && (await toast()) === `Nowy łańcuch · ${SUP.nazwa}` && await ev(() => document.querySelector('[type=submit]').disabled), `${nazwa}: A — „Wymieniono” zeruje część i pokazuje pasek Cofnij (${await procW('s-lan')}, ${await toast()})`);
    T(await ev(() => document.querySelector('.sp-tresc .sp-wiersz[data-cz="s-lan"]').getAttribute('aria-expanded') === 'true'), `${nazwa}: A — wiersz zostaje rozwinięty po akcji`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / A z paskiem Cofnij`);
    await klik('.sp-toast button'); await p.waitForTimeout(250);
    T((await procW('s-lan')) === ocz(SUP.czesci[0], SUP).proc && (await toast()) === null, `${nazwa}: A — „Cofnij” przywraca (${await procW('s-lan')})`);

    // ── B · Serwis ──
    await klik('.sp-wersje [data-wersja="serwis"]'); await p.waitForTimeout(400);
    T(await ev(() => document.querySelector('.sp-tresc').dataset.wersja === 'serwis' && localStorage.getItem('k2.sprzet.wersja') === 'serwis'), `${nazwa}: przełącznik — B wybrana i zapamiętana`);
    const stanB = () => ev(() => ({ ile: [...document.querySelectorAll('.sp-b-stan > div')].map((d) => d.dataset.stan + ':' + d.querySelector('dd').textContent + (d.classList.contains('zero') ? '0' : '')).join(','),
      karty: [...document.querySelectorAll('.sp-b-karta')].map((k) => k.querySelector('.sp-b-karta-t > b').textContent + ' ' + k.querySelector('.sp-b-pier b').textContent + ' ' + k.dataset.stan),
      grupy: [...document.querySelectorAll('.sp-b-grupa')].map((g) => g.querySelector('header b').textContent + ': ' + [...g.querySelectorAll('.sp-wiersz')].map((w) => w.querySelector('b').textContent + ' ' + w.querySelector('.sp-wiersz-w').textContent).join(', ')),
      hist: [...document.querySelectorAll('.sp-b-hist li')].map((l) => (l.classList.contains('nowe') ? '*' : '') + l.querySelector('b').textContent) }));
    const okGrupy = (lista) => [...D.rowery, ...D.urzadzenia].map((w) => { const z = lista.filter((x) => x.wl === w && x.o.stan === 'ok').sort((x, y) => y.o.p - x.o.p); return z.length ? `${w.nazwa}: ${z.map((x) => `${x.o.nazwa} ${x.o.proc}`).join(', ')}` : null; }).filter(Boolean);
    let bs = await stanB();
    T(bs.ile === `wymien:${ILE.wymien},wkrotce:${ILE.wkrotce},ok:${ILE.ok}`, `${nazwa}: B — liczniki ${bs.ile} zamiast ${ILE.wymien}/${ILE.wkrotce}/${ILE.ok}`);
    T(JSON.stringify(bs.karty) === JSON.stringify(PILNE.map((x) => `${x.o.nazwa} ${x.o.proc} ${x.o.stan}`)), `${nazwa}: B — karty „wymaga uwagi” ${bs.karty}`);
    T(JSON.stringify(bs.grupy) === JSON.stringify(okGrupy(POZ)), `${nazwa}: B — grupy „w porządku”: ${bs.grupy.join(' | ')}`);
    T(bs.hist.length === D.historia.length && bs.hist[0] === D.historia[0].tekst, `${nazwa}: B — historia (${bs.hist.length})`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / B`);
    await klik('.sp-b-karta [data-akcja="wymien"]'); await p.waitForTimeout(300);
    bs = await stanB();
    const pierwsza = PILNE[0], poWym = { ...ILE }; poWym[pierwsza.o.stan]--; poWym.ok++;
    T(bs.ile === `wymien:${poWym.wymien}${poWym.wymien ? '' : '0'},wkrotce:${poWym.wkrotce}${poWym.wkrotce ? '' : '0'},ok:${poWym.ok}`, `${nazwa}: B — liczniki po wymianie ${bs.ile} (zero wyszarzone)`);
    T(bs.karty.length === PILNE.length - 1 && bs.hist[0] === '*' + S.CZESCI[pierwsza.c.typ].zdarzenie && bs.hist.length === D.historia.length + 1, `${nazwa}: B — karta znika, w historii nowe zdarzenie (${bs.hist[0]})`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / B po wymianie`);
    // ta sama kopia robocza w A
    await klik('.sp-wersje [data-wersja="garaz"]'); await p.waitForTimeout(400);
    const wypPo = await ev((n) => { const w = [...document.querySelectorAll('.sp-tresc > .sp-lista')[1].querySelectorAll('.sp-wiersz')].find((x) => x.querySelector('b').textContent === n); return w && w.querySelector('.sp-wiersz-w').textContent; }, pierwsza.wl.nazwa);
    T(wypPo === '0%', `${nazwa}: wymiana z B widoczna w A (${pierwsza.wl.nazwa}: ${wypPo})`);
    await klik('.sp-wersje [data-wersja="serwis"]'); await p.waitForTimeout(400);
    await klik('.sp-toast button'); await p.waitForTimeout(300);
    bs = await stanB();
    T(bs.ile === `wymien:${ILE.wymien},wkrotce:${ILE.wkrotce},ok:${ILE.ok}` && bs.hist.length === D.historia.length, `${nazwa}: B — „Cofnij” przywraca liczniki i historię (${bs.ile}, ${bs.hist.length})`);
    await klik('.sp-b-grupa .sp-wiersz'); await p.waitForTimeout(450);
    T(await ev(() => { const w = document.querySelector('.sp-b-grupa .sp-wiersz'); return w.getAttribute('aria-expanded') === 'true' && w.parentNode.querySelector('.sp-wiecej-w').getBoundingClientRect().height > 20; }), `${nazwa}: B — wiersz rozwija szczegóły`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / B rozwinięty wiersz`);

    // ── C · Schemat ──
    await klik('.sp-wersje [data-wersja="schemat"]'); await p.waitForTimeout(450);
    const stanC = () => ev(() => ({ tab: [...document.querySelectorAll('.sp-c-zak [role=tab]')].map((x) => x.getAttribute('aria-selected')).join(','),
      tryb: document.querySelector('.sp-c-tryb [aria-checked="true"]').dataset.tryb,
      pkt: [...document.querySelectorAll('.sp-c-pkt')].map((x) => x.dataset.cz + ':' + x.dataset.stan + (x.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(','),
      detal: (document.querySelector('.sp-c-detal:not([hidden]) .sp-c-detal-t b') || {}).textContent || null,
      wiersz: [...document.querySelectorAll('.sp-c-lista:not([hidden]) .sp-c-wiersz[aria-pressed="true"]')].map((x) => x.dataset.cz || x.dataset.wym).join(','),
      ust: [...document.querySelectorAll('.sp-c-ust:not([hidden]) .sp-c-wiersz')].map((x) => x.querySelector('.sp-c-wiersz-n').textContent + ' ' + x.querySelector('b').textContent),
      wymiar: document.querySelector('.sp-c-rys').dataset.wymiar || null,
      pasekPod: (() => { const s = document.querySelector('.sp-c-zak [aria-selected="true"] span').getBoundingClientRect(), z = document.querySelector('.sp-c-zak .tp-podzakladki-pasek').getBoundingClientRect(); return z.right >= s.right - 1 && z.left <= s.left + 1 && z.width < s.width + 40; })() }));
    const pktOcz = (lista, wyb) => lista.map((x) => `${x.c.id}:${x.o.stan}${x.c.id === wyb ? '*' : ''}`).join(',');
    let cs = await stanC();
    const wyb1 = najZuzyta(rowerPoz(SUP));
    T(cs.tab === 'true,false' && cs.tryb === 'czesci' && cs.pkt === pktOcz(rowerPoz(SUP), wyb1.c.id) && cs.detal === wyb1.o.nazwa && cs.wiersz === wyb1.c.id && cs.pasekPod,
      `${nazwa}: C — rower 1, kropki ze stanem, wybrana najbardziej zużyta (${JSON.stringify(cs)})`);
    sprawdzGeom(await ev(GEOM), `${nazwa} / C części`, 'czesci', SUP.czesci.length);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / C części`);
    await klik('.sp-c-pkt[data-cz="s-lan"]'); await p.waitForTimeout(250); cs = await stanC();
    T(cs.pkt.includes('s-lan:ok*') && (cs.pkt.match(/\*/g) || []).length === 1 && cs.detal === 'Łańcuch' && cs.wiersz === 's-lan', `${nazwa}: C — kropka wybiera część (${cs.detal}, ${cs.wiersz})`);
    await klik('.sp-c-wiersz[data-cz="s-kas"]'); await p.waitForTimeout(250); cs = await stanC();
    T(cs.pkt.includes('s-kas:ok*') && cs.detal === 'Kaseta' && cs.wiersz === 's-kas', `${nazwa}: C — wiersz wybiera kropkę (${cs.detal})`);
    await klik('.sp-c-tryb [data-tryb="ustawienie"]'); await p.waitForTimeout(300); cs = await stanC();
    const ustOcz = (r) => S.USTAWIENIE.map((u) => `${u.nazwa} ${mm(r.ustawienie[u.k])} mm`);
    T(cs.tryb === 'ustawienie' && cs.detal === null && cs.pkt === '' && JSON.stringify(cs.ust) === JSON.stringify(ustOcz(SUP)), `${nazwa}: C — tryb Ustawienie, liczby z danych (${cs.ust.join('; ')})`);
    sprawdzGeom(await ev(GEOM), `${nazwa} / C ustawienie`, 'ustawienie');
    sprawdzUklad(await ev(UKLAD), `${nazwa} / C ustawienie`);
    await klik('.sp-c-lit[data-wym="cofniecie"]'); await p.waitForTimeout(150); cs = await stanC();
    T(cs.wymiar === 'cofniecie' && cs.wiersz === 'cofniecie', `${nazwa}: C — litera B przypina wymiar (${cs.wymiar}, ${cs.wiersz})`);
    if (mysz) {
      await p.hover('.sp-c-ust [data-wym="roznica"]'); await p.waitForTimeout(120); cs = await stanC();
      T(cs.wymiar === 'roznica' && cs.wiersz === 'cofniecie', `${nazwa}: C — kursor podgląda D, przypięte zostaje B (${cs.wymiar}, ${cs.wiersz})`);
      await p.mouse.move(2, 2); await p.waitForTimeout(120); cs = await stanC();
      T(cs.wymiar === 'cofniecie', `${nazwa}: C — po zjechaniu wraca przypięty wymiar (${cs.wymiar})`);
    }
    await klik('.sp-c-lit[data-wym="cofniecie"]'); await p.waitForTimeout(150); cs = await stanC();
    T(cs.wymiar === null && cs.wiersz === '', `${nazwa}: C — drugie dotknięcie odpina (${cs.wymiar})`);
    await klik('.sp-c-zak [data-i="1"]'); await p.waitForTimeout(550); cs = await stanC();   // pasek pod zakładką jedzie 0,32 s
    T(cs.tab === 'false,true' && cs.tryb === 'ustawienie' && JSON.stringify(cs.ust) === JSON.stringify(ustOcz(TRK)) && cs.pasekPod, `${nazwa}: C — rower 2, ustawienie z jego danych (${cs.ust.join('; ')})`);
    sprawdzGeom(await ev(GEOM), `${nazwa} / C rower 2 ustawienie`, 'ustawienie');
    await klik('.sp-c-tryb [data-tryb="czesci"]'); await p.waitForTimeout(300); cs = await stanC();
    const wyb2 = najZuzyta(TRK_C);
    T(cs.pkt === pktOcz(TRK_C, wyb2.c.id) && cs.detal === wyb2.o.nazwa, `${nazwa}: C — rower 2 na trenażerze: kropki z kalibracją (${cs.pkt})`);
    sprawdzGeom(await ev(GEOM), `${nazwa} / C rower 2 części`, 'czesci', TRK_C.length);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / C rower 2 części`);
    await klik('.sp-c-detal [data-akcja="wymien"]'); await p.waitForTimeout(300); cs = await stanC();
    T(cs.pkt.includes(`${wyb2.c.id}:ok*`) && (await toast()) === `${S.CZESCI[wyb2.c.typ].zdarzenie} · ${wyb2.wl.nazwa}`, `${nazwa}: C — akcja w panelu zmienia stan kropki (${cs.pkt}; ${await toast()})`);

    // ── ponowne otwarcie: ta sama wersja, czysta kopia robocza; przeładowanie pamięta wersję ──
    await klik('.tp-okno-wstecz'); await p.waitForTimeout(300);
    T(await ev(() => document.querySelector('#tp-profil').dataset.widokOkna === 'profil'), `${nazwa}: ‹ wraca do profilu`);
    await klik('[data-sekcja="sprzet"]'); await p.waitForTimeout(450); cs = await stanC();
    T(cs.tab === 'true,false' && cs.tryb === 'czesci' && cs.pkt === pktOcz(rowerPoz(SUP), wyb1.c.id), `${nazwa}: ponowne otwarcie — wersja C, rower 1, czysta kopia (${cs.pkt})`);
    await p.reload(); await p.evaluate(() => document.fonts.ready); await otworz();
    T(await ev(() => document.querySelector('.sp-tresc').dataset.wersja === 'schemat' && document.querySelector('.sp-wersje [aria-checked="true"]').dataset.wersja === 'schemat'), `${nazwa}: po przeładowaniu dalej wersja C`);
    if (mysz) {   // klawiatura: ← → w przełączniku wersji
      await p.focus('.sp-wersje [aria-checked="true"]'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);
      T(await ev(() => document.querySelector('.sp-tresc').dataset.wersja === 'garaz' && document.activeElement.dataset.wersja === 'garaz'), `${nazwa}: → w przełączniku przechodzi z C na A`);
    }
    T(bl.length === 0, `${nazwa}: bez błędów JS (${bl.join(' | ')})`);
    console.log(`${nazwa}: ${zle === przed ? 'OK' : (zle - przed) + ' błędów'}`);
    await c.close();
  }
  if (!process.env.BEZ_MIARY && !process.env.JEDNO && !process.env.URZ) {
    const c = await b.newContext({ locale: 'pl-PL', reducedMotion: 'reduce' }); const p = await c.newPage(); const przed = zle; const bl = [];
    p.on('pageerror', (e) => bl.push(String(e)));
    await p.clock.setFixedTime(new Date(2026, 11, 5, 12, 0, 0));
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready);
    const STANY = [['garaz', null], ['serwis', null], ['schemat', 'czesci'], ['schemat', 'ustawienie']];
    for (const h of [820, 568]) for (let w = W0; w <= W1; w += 10) {
      await p.setViewportSize({ width: w, height: h });
      for (const [wer, tryb] of STANY) {
        await p.evaluate(([wer, tryb]) => {
          const d = document.getElementById('tp-profil');
          if (!d.open) document.querySelector('.tp-bok-ja').click();
          if (d.dataset.widokOkna !== 'sprzet') document.querySelector('[data-sekcja="sprzet"]').click();
          document.querySelector(`.sp-wersje [data-wersja="${wer}"]`).click();
          if (tryb) document.querySelector(`.sp-c-tryb [data-tryb="${tryb}"]`).click();
        }, [wer, tryb]);
        await p.waitForTimeout(20);
        const opis = `${w}×${h} ${wer}${tryb ? ' ' + tryb : ''}`;
        sprawdzUklad(await p.evaluate(UKLAD), opis);
        if (wer === 'garaz') T(await p.evaluate(() => { const t = document.querySelector('.sp-a-tor').getBoundingClientRect(), a = document.querySelector('.sp-a-karta.aktywna').getBoundingClientRect(); return a.left >= t.left - 1 && a.right <= t.right + 1 && a.width > 0; }), `${opis}: aktywna karta roweru nie mieści się w torze`);
        if (tryb) sprawdzGeom(await p.evaluate(GEOM), opis, tryb, SUP.czesci.length);
      }
    }
    T(bl.length === 0, `przegląd szerokości: bez błędów JS (${bl.join(' | ')})`);
    console.log(`szerokości ${W0}–${W1} × 2 wysokości × 4 stany: ${zle === przed ? 'OK' : (zle - przed) + ' błędów'}`);
    await c.close();
  }
  await b.close(); console.log(`sprzet: ${ok} OK, ${zle} źle`); process.exit(zle ? 1 : 0);
})();
