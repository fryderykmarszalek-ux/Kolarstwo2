// Sonda: zakładka „Sprzęt” — A Garaż · B Części · C Wyposażenie (5.12.2026, wybór Fryderyka). U=adres, JEDNO=1 (tylko iPad
// kursorem), URZ=SE (urządzenia z tym w nazwie, bez przeglądu), BEZ_MIARY=1 (bez przeglądu szerokości), TYLKO_MIARA=1 (sam przegląd),
// SZER=320-400 (wycinek przeglądu).
// Oczekiwane liczby (procent zużycia, stan, podpisy) liczy sonda SAMA z danych przykładowych — własną arytmetyką dat, bez S.zuzycie —
// przy zegarze strony ustawionym na 5.12.2026. Dane bierze z pliku w repo, więc kopia strony z mutacją w danych też zostanie złapana.
// Sprawdza: zakładki (ARIA, dotknięcie, ← → Home End, litery A B C z klawiatury — ale nie w polu tekstowym, nie przy okienku na
// wierzchu i nie w innym widoku; nowa zakładka zaczyna od góry); A — karuzela (strzałki, kropki z plusem, palec), okienko
// „Dodaj rower” (czynne — otwiera „Nowy rower”; przy 6 rowerach nieczynne z powodem), „Usuń rower” z pytaniem (Nie / Esc / tło / Tak),
// pasek „Cofnij”, znacznik „Niezapisane zmiany” i „Zapisz” Sprzętu (Anuluj porzuca, Zapisz zapisuje usunięcie i wymianę trwale,
// także po przeładowaniu), 6 rowerów (zakładki B przewijane w bok, nazwy całe), usunięcie obu rowerów; przewijanie okna
// kółkiem/gładzikiem NAD kartami (błąd z 5.12.2026); B — zakładki rowerów zsynchronizowane z A, części, rozwijanie, „Wymieniono” /
// „Cofnij”; C — trenażer i kask, bez licznika i pasa; ponowne otwarcie i przeładowanie.
// Układ co 10 px od 320 do 1400 przy wysokości 820 i 568: nic poza oknem, żaden tekst nie ucięty ani poza swoim pudełkiem.
const { chromium, devices } = require('playwright');
const S = require('/home/user/kolarstwo2/wspolne/sprzet.js');
const U = process.env.U || 'http://127.0.0.1:8702/';
let ok = 0, zle = 0; const T = (w, o) => { if (w) ok++; else { zle++; console.log('  ✗ ' + o); } };

// ───── oczekiwania: własna arytmetyka, niezależna od S.zuzycie ─────
const DZIS = '2026-12-05';
const ymd = (s) => [+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)];
const dni = (a, b) => Math.round((Date.UTC(...ymd(b)) - Date.UTC(...ymd(a))) / 864e5);
const MIES = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
const dataPl = (od, plus) => { const d = new Date(Date.UTC(...ymd(od)) + plus * 864e5); return `${d.getUTCDate()} ${MIES[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const tys = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
const ocz = (c, wl) => {
  const t = S.CZESCI[c.typ], km = t.miara === 'km', u = km ? Math.max(0, Math.round(wl.km - (c.odKm || 0))) : dni(c.od, DZIS), p = u / t.limit, z = t.limit - u;
  let reszta;
  if (km) reszta = z >= 0 ? `Zostało ${tys(z)} km` : `Ponad limit o ${tys(-z)} km`;
  else if (t.limit >= 60) reszta = z >= 0 ? `Do ${dataPl(c.od, t.limit)}` : `Po terminie ${Math.round(-z / 30.44) || 1} mies.`;
  else reszta = z >= 0 ? `Za ${z} ${z === 1 ? 'dzień' : 'dni'}` : `Po terminie ${-z} dni`;
  return { p, proc: `${Math.round(p * 100)}%`, stan: p >= 1 ? 'wymien' : p >= 0.8 ? 'wkrotce' : 'ok', nazwa: t.nazwa, krotko: t.krotko || t.nazwa, reszta };
};
const D = S.PRZYKLAD, [SUP, TRK] = D.rowery;
const stanRoweru = (r) => { const w = r.czesci.map((c) => ocz(c, r).stan), n = (s) => w.filter((x) => x === s).length; return n('wymien') ? `${n('wymien')} do wymiany` : n('wkrotce') ? `${n('wkrotce')} wkrótce` : 'W porządku'; };
const czesciOcz = (r) => r.czesci.map((c) => { const o = ocz(c, r); return `${o.nazwa} ${o.proc} | ${o.reszta}`; });
const WYP = [['Trenażer', 'kalibracja'], ['Kask', 'wymiana']];
const wypOcz = WYP.map(([n, typ]) => { const u = D.urzadzenia.find((x) => x.nazwa === n), c = u && u.czesci.find((x) => x.typ === typ); if (!c) return `${n} BRAK W DANYCH`; const o = ocz(c, u);
  return `${n} ${o.proc} | ${o.nazwa === n ? o.reszta : `${o.krotko} · ${o.reszta.charAt(0).toLowerCase()}${o.reszta.slice(1)}`}`; });

// ───── pomiary w przeglądarce ─────
const UKLAD = () => {
  const q = (s) => document.querySelector(s), tr = q('.tp-okno-tresc'), R = tr.getBoundingClientRect(), sp = q('.sp');
  const out = { przewija: tr.scrollWidth > tr.clientWidth + 1 || document.documentElement.scrollWidth > document.documentElement.clientWidth, wylewa: [], uciete: [], poza: [] };
  if (!sp) { out.brak = true; return out; }
  const widoczny = (e) => { if (!e.getClientRects().length) return false; for (let x = e; x && x !== sp.parentElement; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.visibility === 'hidden' || cs.display === 'none') return false; } return true; };
  const nazwa = (e) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]}`;
  sp.querySelectorAll('*').forEach((e) => {
    if (e.ownerSVGElement || e.closest('.sp-a-tor') || (e.parentElement && e.parentElement.closest('.sp-rowery[data-wiele]')) || !widoczny(e)) return;   // karty karuzeli i zakładki 3+ rowerów przewijają się we własnym rzędzie
    const r = e.getBoundingClientRect(); if (!r.width) return;
    if (r.left < R.left - 0.5 || r.right > R.right + 0.5) out.wylewa.push(`${nazwa(e)} ${Math.round(r.left)}–${Math.round(r.right)} (okno ${Math.round(R.left)}–${Math.round(R.right)})`);
  });
  sp.querySelectorAll('*').forEach((e) => { if (widoczny(e) && getComputedStyle(e).textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) out.uciete.push(`${nazwa(e)} „${e.textContent}”`); });
  const PUD = '.sp-a-karta, .sp-a-stat > div, .sp-wiersz, .sp-pig, .sp-akcja, .sp-zak button, .sp-rowery button, .sp-typ, .sp-szcz > div, .tp-toast, .sp-a-dodaj, .sp-a-usun, .sp-pusto';
  const w = document.createTreeWalker(sp, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode; if (!n.textContent.trim()) continue; const el = n.parentElement; if (!widoczny(el)) continue;
    const box = el.closest(PUD); if (!box) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const r = rg.getBoundingClientRect(), b = box.getBoundingClientRect();
    // w pionie zakres tekstu to metryka czcionki (~1,25 em), nie wysokość linii — przy line-height 1 wystaje o ~1 px ponad pudełko,
    // choć litery są w środku; zawinięcie do drugiej linii wystaje o całą linię, więc łapiemy je dalej
    const tv = 0.25 * parseFloat(getComputedStyle(el).fontSize);
    if (r.left < b.left - 0.5 || r.right > b.right + 0.5 || r.top < b.top - tv || r.bottom > b.bottom + tv) out.poza.push(`„${n.textContent.trim()}” poza ${nazwa(box)} (${Math.round(r.left - b.left)}/${Math.round(b.right - r.right)}/${Math.round(r.top - b.top)}/${Math.round(b.bottom - r.bottom)})`);
  }
  const ak = q('.sp-a-karta.aktywna[data-rower]');
  out.glowa = [];
  if (ak) {
    const r = (s) => ak.querySelector(s).getBoundingClientRect(), K = ak.getBoundingClientRect(), pad = parseFloat(getComputedStyle(ak).paddingRight);
    const typ = r('.sp-typ'), od = r('.sp-a-od'), u = r('.sp-a-usun');
    if (Math.abs(u.right - (K.right - pad)) > 1.5) out.glowa.push(`„Usuń” nie przy prawej krawędzi (${Math.round(K.right - pad - u.right)} px)`);
    if (Math.abs(u.top - typ.top) > 1.5) out.glowa.push(`„Usuń” nie w rzędzie rodzaju (${Math.round(u.top - typ.top)} px)`);
    if (u.left - typ.right < 12) out.glowa.push(`„Usuń” ${Math.round(u.left - typ.right)} px od rodzaju`);
    if (u.left - od.right < 12) out.glowa.push(`„Usuń” ${Math.round(u.left - od.right)} px od daty`);
    if (od.top < typ.bottom + 4) out.glowa.push(`data nie pod rodzajem (${Math.round(od.top - typ.bottom)} px)`);
    if (od.left < typ.left - 0.5 || od.left > typ.left + 6) out.glowa.push(`data nie wyrównana do rodzaju (${Math.round(od.left - typ.left)} px)`);
  }
  return out;
};
const sprawdzUklad = (u, opis) => {
  T(!u.brak, `${opis}: brak treści zakładki`);
  T(!u.przewija, `${opis}: przewijanie w bok`);
  T(!u.wylewa.length, `${opis}: poza oknem: ${u.wylewa.slice(0, 3).join('; ')}`);
  T(!u.uciete.length, `${opis}: ucięty tekst: ${u.uciete.slice(0, 3).join('; ')}`);
  T(!u.poza.length, `${opis}: tekst poza pudełkiem: ${u.poza.slice(0, 3).join('; ')}`);
  T(!u.glowa.length, `${opis}: nagłówek karty: ${u.glowa.join('; ')}`);
};
const USUN = '.sp-a-karta.aktywna .sp-a-usun';
const STOPKA = () => ({ off: document.querySelector('[type=submit]').disabled, szkic: getComputedStyle(document.querySelector('.tp-okno-szkic')).display !== 'none', widok: document.getElementById('tp-profil').dataset.widokOkna });
// nowy rower do zapisu (k2.rowery → dodane) — tak, jak zapisuje go kreator
const nowyRekord = (i) => ({ id: `n-sonda${i}`, nazwa: ['Canyon Grail', 'Specialized Tarmac SL8', 'Cervélo S5', 'Zwift Ride'][i], rodzaj: i === 3 ? 'trenazer' : 'szosa', masa: null, km: 0, czas: 0, jazdy: 0, od: '2026-12-05', kmTydz: 0,
  czesci: [{ id: `n-sonda${i}-owi`, typ: 'owijka', od: '2026-12-05' }], ustawienie: S.PRZYKLAD.rowery[0].ustawienie, wyglad: { tryb: i === 3 ? 'smart' : 'trenazer', smart: 'modul' } });
const KARTA_W_TORZE = () => { const t = document.querySelector('.sp-a-tor').getBoundingClientRect(), a = document.querySelector('.sp-a-karta.aktywna').getBoundingClientRect(); return a.width > 0 && a.left >= t.left - 1 && a.right <= t.right + 1; };

const URZ_ALL = [['iPad 1180 (kursor)', { viewport: { width: 1180, height: 820 } }], ['iPad 1180 (dotyk)', { ...devices['iPad Pro 11 landscape'], viewport: { width: 1180, height: 820 } }],
  ['iPhone 15 Pro', devices['iPhone 15 Pro']], ['iPhone SE', devices['iPhone SE']]];
const URZ = process.env.JEDNO ? URZ_ALL.slice(0, 1) : process.env.URZ ? URZ_ALL.filter(([n]) => n.includes(process.env.URZ)) : URZ_ALL;
const [W0, W1] = (process.env.SZER || '320-1400').split('-').map(Number);

(async () => { const b = await chromium.launch();
  if (!process.env.TYLKO_MIARA) for (const [nazwa, cfg] of URZ) { const przed = zle, mysz = !cfg.hasTouch;
    const c = await b.newContext({ ...cfg, locale: 'pl-PL' }); const p = await c.newPage(); const bl = [];
    p.on('pageerror', (e) => bl.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') bl.push(m.text()); });
    await p.clock.setFixedTime(new Date(2026, 11, 5, 12, 0, 0));
    const klik = (s, o) => (mysz ? p.click(s, o) : p.tap(s, o));
    const ev = (f, a) => p.evaluate(f, a);
    const otworz = async () => { await klik('.tp-bok-ja'); await p.waitForTimeout(250); await klik('[data-sekcja="sprzet"]'); await p.waitForTimeout(450); };
    const zak = () => ev(() => ({ sel: [...document.querySelectorAll('.sp-zak [role=tab]')].filter((x) => x.getAttribute('aria-selected') === 'true').map((x) => x.dataset.zak).join(','),
      panel: (document.querySelector('.sp-tresc') || {}).dataset ? document.querySelector('.sp-tresc').dataset.zakladka : null, fokus: document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.zak || null : null }));
    const toast = () => ev(() => { const t = document.querySelector('.sp-toast'); return t.hidden ? null : t.querySelector('span').textContent; });
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready); await otworz();

    // ── rama widoku i zakładki ──
    const rama = await ev(() => { const q = (x) => document.querySelector(x), t = [...document.querySelectorAll('.sp-zak [role=tab]')];
      return { widok: q('#tp-profil').dataset.widokOkna, tytul: q('#tp-tyt-widoku').textContent, zapiszOff: q('[type=submit]').disabled, form: q('[type=submit]').getAttribute('form'),
        lista: q('.sp-zak').getAttribute('role'), zak: t.map((x) => `${x.querySelector('.sp-zak-l').textContent}:${x.querySelector('.sp-zak-n').textContent}:${x.getAttribute('aria-selected')}:${x.getAttribute('aria-keyshortcuts')}:${x.tabIndex}`).join(','),
        panel: q('.sp-tresc').getAttribute('role') + ':' + q('.sp-tresc').getAttribute('aria-labelledby') }; });
    T(rama.widok === 'sprzet' && rama.tytul === 'Sprzęt' && rama.zapiszOff && rama.form === 'tp-sprzet-form', `${nazwa}: widok „Sprzęt”, „Zapisz” wyłączone (${JSON.stringify(rama)})`);
    T(rama.lista === 'tablist' && rama.zak === 'A:Garaż:true:A:0,B:Części:false:B:-1,C:Wyposażenie:false:C:-1' && rama.panel === 'tabpanel:sp-zak-garaz', `${nazwa}: zakładki A Garaż · B Części · C Wyposażenie, na start A (${rama.zak}; ${rama.panel})`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / A`);

    // ── A · Garaż ──
    const stanA = () => ev(() => ({ karty: [...document.querySelectorAll('.sp-a-karta')].map((k) => (k.dataset.nowy !== undefined ? '+' : k.dataset.rower) + (k.classList.contains('aktywna') ? '*' : '')).join(','),
      kropki: [...document.querySelectorAll('.sp-a-kropki button')].map((x) => (x.classList.contains('plus') ? '+' : 'o') + (x.getAttribute('aria-current') === 'true' ? '*' : '')).join(','),
      kropkiWid: (() => { const k = document.querySelector('.sp-a-kropki'); return k.getClientRects().length > 0 && getComputedStyle(k).display !== 'none'; })(),
      stany: [...document.querySelectorAll('.sp-a-stan')].map((x) => x.textContent).join('|'),
      usun: (() => { const u = document.querySelector('.sp-a-karta.aktywna .sp-a-usun'); return !!u && getComputedStyle(u).visibility === 'visible' && u.getClientRects().length > 0 && u.tabIndex === 0; })(),
      usunInne: [...document.querySelectorAll('.sp-a-karta:not(.aktywna) .sp-a-usun')].every((u) => u.tabIndex === -1 && getComputedStyle(u).pointerEvents === 'none'),
      strzalka: (() => { const e = document.querySelector('.sp-a-strz.prawo'); return e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none'; })(),
      prawoOff: document.querySelector('.sp-a-strz.prawo').disabled,
      widoczna: (() => { const t = document.querySelector('.sp-a-tor').getBoundingClientRect(), a = document.querySelector('.sp-a-karta.aktywna'); if (!a) return false; const r = a.getBoundingClientRect(); return r.left >= t.left - 1 && r.right <= t.right + 1; })(),
      pytanie: document.getElementById('tp-pyt-rower').open }));
    let a = await stanA();
    T(a.karty === 'superior*,trek,+' && a.kropki === 'o*,o,+' && a.kropkiWid && a.widoczna && a.usun && a.usunInne, `${nazwa}: A — dwa rowery + okienko „Dodaj rower”, pierwszy aktywny i cały widoczny, „Usuń rower” widoczny (${JSON.stringify(a)})`);
    T(a.stany === D.rowery.map(stanRoweru).join('|'), `${nazwa}: A — stan na kartach ${a.stany} zamiast ${D.rowery.map(stanRoweru).join('|')}`);
    T(a.strzalka === mysz, `${nazwa}: A — strzałki ${mysz ? 'widoczne przy kursorze' : 'schowane na dotyku'} (${a.strzalka})`);
    T(await ev(() => !/Garmin|Pas tętna|Bateria|Historia/i.test(document.querySelector('#tp-sprzet-form').textContent)), `${nazwa}: A — ani śladu licznika, pasa, baterii i historii`);
    // nagrywanie wyboru w każdej klatce: w czasie płynnego dojazdu toru wybór nie może wrócić na chwilę do roweru 1
    await ev(() => { window.__akt = []; const f = () => { window.__akt.push([...document.querySelectorAll('.sp-a-karta')].findIndex((k) => k.classList.contains('aktywna'))); if (window.__akt.length < 70) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await klik(mysz ? '.sp-a-strz.prawo' : '.sp-a-kropki [data-i="1"]'); await p.waitForTimeout(1300);
    a = await stanA();
    T(a.karty === 'superior,trek*,+' && a.kropki === 'o,o*,+' && a.widoczna && a.usun && a.usunInne, `${nazwa}: A — ${mysz ? 'strzałka' : 'kropka'} przechodzi na rower 2 (${JSON.stringify(a)})`);
    const akt = await ev(() => window.__akt), pierwszy1 = akt.indexOf(1);
    T(pierwszy1 >= 0 && !akt.slice(pierwszy1).some((x) => x !== 1), `${nazwa}: A — w czasie dojazdu toru wybór nie wraca do roweru 1 (${[...new Set(akt)].join(' → ')})`);
    await klik(mysz ? '.sp-a-strz.prawo' : '.sp-a-kropki [data-i="2"]'); await p.waitForTimeout(1300);
    a = await stanA();
    const kursorDodaj = await ev(() => getComputedStyle(document.querySelector('.sp-a-dodaj')).cursor);
    T(a.karty === 'superior,trek,+*' && a.kropki === 'o,o,+*' && a.widoczna && !a.usun && a.prawoOff, `${nazwa}: A — okienko „Dodaj rower” na środku, okienko bez „Usuń”, dalej się nie da (${JSON.stringify(a)})`);
    T(kursorDodaj === 'pointer' && await ev(() => { const d = document.querySelector('.sp-a-dodaj'); return d.getAttribute('aria-disabled') === null && d.tabIndex === 0 && !d.querySelector('.sp-a-limit'); }), `${nazwa}: A — „Dodaj rower” czynne: bez aria-disabled, w Tab, kursor „rączka” (${kursorDodaj})`);
    if (mysz) {
      // ‹ z „Dodaj rower” — JEDNO kliknięcie wraca na rower (na Macu trzeba było dwóch); do tego „inercja gładzika”:
      // kółko w prawo zaraz po kliknięciu nie może zawrócić toru na okienko
      await klik('.sp-a-strz.lewo'); await p.waitForTimeout(60);
      await ev(() => { const t = document.querySelector('.sp-a-tor'); for (let i = 0; i < 5; i++) t.dispatchEvent(new WheelEvent('wheel', { deltaX: 30, bubbles: true, cancelable: true })); });
      await p.waitForTimeout(1300); a = await stanA();
      T(a.karty === 'superior,trek*,+' && a.widoczna, `${nazwa}: A — jedno ‹ z „Dodaj rower” wraca na rower 2 mimo inercji gładzika (${a.karty})`);
      await klik('.sp-a-strz.prawo'); await p.waitForTimeout(1300); a = await stanA();
      T(a.karty === 'superior,trek,+*', `${nazwa}: A — › z powrotem na „Dodaj rower” (${a.karty})`);
    }
    sprawdzUklad(await ev(UKLAD), `${nazwa} / A okienko „Dodaj rower”`);
    await klik('.sp-a-nowy .sp-a-dodaj'); await p.waitForTimeout(400);
    let sf = await ev(() => ({ widok: document.getElementById('tp-profil').dataset.widokOkna, tytul: document.querySelector('#tp-tyt-widoku').textContent, nazwa: document.querySelector('#rk-nazwa').value }));
    T(sf.widok === 'rower' && sf.tytul === 'Nowy rower' && sf.nazwa === '', `${nazwa}: A — „Dodaj rower” otwiera kreator „Nowy rower” z pustą nazwą (${JSON.stringify(sf)})`);
    await klik('[data-akcja="anuluj"]'); await p.waitForTimeout(350); a = await stanA();
    T(a.karty === 'superior,trek,+*' && await ev(() => localStorage.getItem('k2.rowery') === null), `${nazwa}: A — Anuluj w „Nowym rowerze” wraca do okienka, nic nie dodaje (${a.karty})`);
    await ev(() => { document.querySelector('.sp-a-tor').scrollLeft = 0; }); await p.waitForTimeout(400);
    a = await stanA();
    T(a.karty === 'superior*,trek,+' && a.usun, `${nazwa}: A — przewinięcie toru (palcem) wraca na rower 1 (${a.karty})`);

    // ── przewijanie okna nad kartami: kółko / gładzik w pionie ma przesuwać okno, w bok — tor (błąd z 5.12.2026) ──
    const css = await ev(() => { const s = getComputedStyle(document.querySelector('.sp-a-tor')); return `${s.overflowY}/${s.overscrollBehaviorX}`; });
    T(css === 'hidden/auto', `${nazwa}: tor przewijany tylko w bok — overflow-y hidden, bez overscroll-behavior-x (${css})`);
    if (mysz) {
      await p.setViewportSize({ width: 1180, height: 640 }); await p.waitForTimeout(250);   // okno niższe — jest co przewijać
      const przygotuj = () => ev(() => { const o = document.querySelector('.tp-okno-tresc'); o.scrollTop = 0; window.__wh = []; if (!window.__whOk) { window.__whOk = 1; window.addEventListener('wheel', (e) => window.__wh.push(e.defaultPrevented), { passive: true }); } return o.scrollHeight - o.clientHeight; });
      const zapas = await przygotuj();
      T(zapas > 60, `${nazwa}: okno ma co przewijać (${zapas} px)`);
      const k = await ev(() => { const r = document.querySelector('.sp-a-karta.aktywna .sp-a-rys').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await p.mouse.move(k[0], k[1]); await p.mouse.wheel(0, 150); await p.waitForTimeout(350);
      let w = await ev(() => ({ top: document.querySelector('.tp-okno-tresc').scrollTop, lewo: document.querySelector('.sp-a-tor').scrollLeft, wh: window.__wh.join(',') }));
      T(w.top >= Math.min(140, zapas - 2) && w.lewo === 0 && w.wh === 'true', `${nazwa}: kółko w dół nad kartą przewija OKNO, nie tor (okno ${w.top} px, tor ${w.lewo} px, przejęte: ${w.wh})`);
      await p.waitForTimeout(300); await ev(() => { window.__wh = []; });
      await p.mouse.wheel(0, -400); await p.waitForTimeout(350);
      w = await ev(() => ({ top: document.querySelector('.tp-okno-tresc').scrollTop, wh: window.__wh.join(',') }));
      T(w.top === 0 && w.wh === 'true', `${nazwa}: kółko w górę nad kartą wraca (okno ${w.top} px)`);
      await p.waitForTimeout(300); await ev(() => { window.__wh = []; });
      await p.mouse.wheel(600, 0); await p.waitForTimeout(900);   // mniej niż pół karty — przyciąganie (scroll-snap) wraca na miejsce
      w = await ev(() => ({ top: document.querySelector('.tp-okno-tresc').scrollTop, lewo: document.querySelector('.sp-a-tor').scrollLeft, wh: window.__wh.join(',') }));
      T(w.top === 0 && w.lewo > 50 && w.wh === 'false', `${nazwa}: gest w bok nad kartą przesuwa karuzelę, okno stoi (tor ${Math.round(w.lewo)} px, okno ${w.top}, przejęte: ${w.wh})`);
      await ev(() => { document.querySelector('.sp-a-tor').scrollLeft = 0; }); await p.waitForTimeout(400);
      await p.setViewportSize({ width: 1180, height: 820 }); await p.waitForTimeout(250);
    }

    // ── „Usuń rower”: pytanie; Nie, Esc i tło niczego nie usuwają; Tak usuwa, „Cofnij” przywraca ──
    const pyt = () => ev(() => { const d = document.getElementById('tp-pyt-rower'); return { open: d.open, t: d.querySelector('h3').textContent, co: d.querySelector('.tp-pyt-co').textContent }; });
    const ileRowerow = () => ev(() => document.querySelectorAll('.sp-a-karta[data-rower]').length);
    await klik(USUN); await p.waitForTimeout(300);
    let q = await pyt();
    T(q.open && q.t === 'Usunąć rower?' && q.co === SUP.nazwa, `${nazwa}: „Usuń rower” pyta: ${q.t} / ${q.co}`);
    await p.keyboard.press('b'); await p.waitForTimeout(200);
    T((await zak()).sel === 'garaz' && (await pyt()).open, `${nazwa}: litera B przy otwartym pytaniu nie przełącza zakładki`);
    await klik('#tp-pyt-rower [data-odp="nie"]'); await p.waitForTimeout(300);
    T(!(await pyt()).open && (await ileRowerow()) === 2, `${nazwa}: „Nie” zamyka i niczego nie usuwa (rowerów ${await ileRowerow()})`);
    T(await ev(() => document.activeElement === document.getElementById('tp-profil')), `${nazwa}: po „Nie” ${mysz ? 'myszą' : 'palcem'} fokus na oknie, nie na „Usuń” (${await ev(() => document.activeElement.className || document.activeElement.id)})`);
    // Safari zostawia :hover na przycisku po stuknięciu — wymuszamy :hover przez DevTools i sprawdzamy, że nie świeci na czerwono
    const wyglad = (wymus) => (async () => { const c = await p.context().newCDPSession(p); await c.send('DOM.enable'); await c.send('CSS.enable');
      const { root } = await c.send('DOM.getDocument'); const { nodeId } = await c.send('DOM.querySelector', { nodeId: root.nodeId, selector: USUN });
      await c.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: wymus ? ['hover'] : [] });
      await p.waitForTimeout(300);   // przejście barwy trwa 0,15 s — wcześniej odczyt widzi jeszcze stan wyjściowy
      const w = await ev((s) => { const cs = getComputedStyle(document.querySelector(s)); return `${cs.color}/${cs.backgroundColor}`; }, USUN);
      await c.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] }); await c.detach(); await p.waitForTimeout(300); return w; })();
    const spokoj = await wyglad(false), lepki = await wyglad(true);
    T(lepki === spokoj, `${nazwa}: po „Nie” przyklejony :hover nie podświetla „Usuń” (${lepki} zamiast ${spokoj})`);
    if (mysz) {
      const r = await ev((s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, USUN);
      await p.mouse.move(r[0] - 4, r[1]); await p.mouse.move(r[0], r[1]); await p.waitForTimeout(250);
      const naj = await ev((s) => getComputedStyle(document.querySelector(s)).color, USUN);
      T(naj === 'rgb(194, 54, 58)', `${nazwa}: prawdziwy kursor nad „Usuń” znów podświetla na czerwono (${naj})`);
      await p.mouse.move(5, 5); await p.waitForTimeout(150);
    }
    await klik(USUN); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    T(!(await pyt()).open && (await ileRowerow()) === 2 && await ev(() => document.getElementById('tp-profil').open && document.getElementById('tp-profil').dataset.widokOkna === 'sprzet'), `${nazwa}: Esc zamyka samo pytanie, nic nie znika`);
    T(await ev((s) => document.activeElement === document.querySelector(s), USUN), `${nazwa}: po Esc (klawiatura) fokus wraca na „Usuń”`);
    await klik(USUN); await p.waitForTimeout(300); await p.mouse.click(4, 4); await p.waitForTimeout(300);
    T(!(await pyt()).open && (await ileRowerow()) === 2, `${nazwa}: dotknięcie obok pytania = Nie`);
    await klik(USUN); await p.waitForTimeout(300); await klik('#tp-pyt-rower [data-odp="tak"]'); await p.waitForTimeout(350);
    a = await stanA();
    T(a.karty === 'trek*,+' && a.kropki === 'o*,+' && a.usun && (await toast()) === `Usunięto rower · ${SUP.nazwa}`, `${nazwa}: „Tak, usuń” — zostaje drugi rower, pasek „Cofnij” (${a.karty}; ${await toast()})`);
    sf = await ev(STOPKA);
    T(!sf.off && sf.szkic && await ev(() => localStorage.getItem('k2.rowery') === null), `${nazwa}: po usunięciu „Zapisz” czynne, stopka „Niezapisane zmiany”, nic jeszcze nie zapisane (${JSON.stringify(sf)})`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / A po usunięciu`);
    await klik('.sp-toast button'); await p.waitForTimeout(350); a = await stanA(); sf = await ev(STOPKA);
    T(a.karty === 'superior*,trek,+' && (await toast()) === null && sf.off && !sf.szkic, `${nazwa}: „Cofnij” przywraca rower na jego miejsce, „Zapisz” znów wyłączone (${a.karty}, ${JSON.stringify(sf)})`);
    // usunięty rower znika też z Części; „Cofnij” z Części przywraca go tam
    await klik(USUN); await p.waitForTimeout(300); await klik('#tp-pyt-rower [data-odp="tak"]'); await p.waitForTimeout(300);
    await klik('[data-zak="czesci"]'); await p.waitForTimeout(350);
    T(await ev(() => [...document.querySelectorAll('.sp-rowery [role=tab]')].map((x) => x.textContent).join('|')) === TRK.nazwa, `${nazwa}: usunięty rower znika z Części`);
    await klik('.sp-toast button'); await p.waitForTimeout(350);
    T(await ev(() => [...document.querySelectorAll('.sp-rowery [role=tab]')].map((x) => x.textContent + (x.getAttribute('aria-selected') === 'true' ? '*' : '')).join('|')) === `${SUP.nazwa}*|${TRK.nazwa}`, `${nazwa}: „Cofnij” w Częściach przywraca rower i jego zakładkę`);
    // oba rowery usunięte: samo okienko „Dodaj rower”, bez kropek i bez „Usuń”; Części puste, Wyposażenie bez zmian
    await klik('[data-zak="garaz"]'); await p.waitForTimeout(350);
    for (let i = 0; i < 2; i++) { await klik(USUN); await p.waitForTimeout(300); await klik('#tp-pyt-rower [data-odp="tak"]'); await p.waitForTimeout(350); }
    a = await stanA();
    T(a.karty === '+*' && !a.kropkiWid && !a.usun, `${nazwa}: bez rowerów — samo okienko „Dodaj rower”, bez kropek i „Usuń” (${JSON.stringify(a)})`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / A bez rowerów`);
    await klik('[data-zak="czesci"]'); await p.waitForTimeout(350);
    T(await ev(() => { const x = document.querySelector('.sp-tresc .sp-pusto'); return x && x.textContent === '—Brak rowerów' && !document.querySelector('.sp-rowery'); }), `${nazwa}: Części bez rowerów — „—” i „Brak rowerów”`);
    await klik('[data-zak="wyposazenie"]'); await p.waitForTimeout(350);
    T(await ev(() => document.querySelectorAll('.sp-tresc .sp-wiersz').length) === 2, `${nazwa}: Wyposażenie bez zmian po usunięciu rowerów`);
    // ponowne otwarcie: świeża kopia robocza, ta sama zakładka (C)
    await klik('.tp-okno-wstecz'); await p.waitForTimeout(300); await klik('[data-sekcja="sprzet"]'); await p.waitForTimeout(450);
    T((await zak()).sel === 'wyposazenie' && (await zak()).panel === 'wyposazenie', `${nazwa}: ponowne otwarcie — ta sama zakładka (${(await zak()).sel})`);
    await klik('[data-zak="garaz"]'); await p.waitForTimeout(350); a = await stanA();
    T(a.karty === 'superior*,trek,+', `${nazwa}: ponowne otwarcie — czysta kopia, oba rowery (${a.karty})`);

    // ── B · Części: rower z A, zakładki rowerów, części, rozwijanie, „Wymieniono” / „Cofnij” ──
    await klik('.sp-a-kropki [data-i="1"]'); await p.waitForTimeout(900);
    await klik('[data-zak="czesci"]'); await p.waitForTimeout(450);
    const stanB = () => ev(() => ({ tab: [...document.querySelectorAll('.sp-rowery [role=tab]')].map((x) => x.querySelector('span').textContent + (x.getAttribute('aria-selected') === 'true' ? '*' : '') + (x.querySelector('.sp-kropka') ? '•' : '')).join('|'),
      wiersze: [...document.querySelectorAll('.sp-czesci .sp-wiersz')].map((w) => `${w.querySelector('b').textContent} ${w.querySelector('.sp-wiersz-w').textContent} | ${w.querySelector('.sp-wiersz-pod span').textContent}`),
      panel: document.querySelector('.sp-czesci').getAttribute('aria-labelledby'),
      pasekPod: (() => { const s = document.querySelector('.sp-rowery [aria-selected="true"] span').getBoundingClientRect(), z = document.querySelector('.sp-rowery .tp-podzakladki-pasek').getBoundingClientRect(); return z.width > 10 && z.right >= s.right - 1 && z.left <= s.left + 1 && z.width < s.width + 40; })() }));
    const tabOcz = (sel) => D.rowery.map((r, i) => r.nazwa + (i === sel ? '*' : '') + (stanRoweru(r) !== 'W porządku' ? '•' : '')).join('|');
    let bs = await stanB();
    T(bs.tab === tabOcz(1) && bs.panel === `sp-rower-${TRK.id}` && bs.pasekPod, `${nazwa}: B — wybrany ten sam rower co w A (${bs.tab}; ${bs.panel})`);
    T(JSON.stringify(bs.wiersze) === JSON.stringify(czesciOcz(TRK)), `${nazwa}: B — części roweru 2: ${bs.wiersze.join('; ')} zamiast ${czesciOcz(TRK).join('; ')}`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / B rower 2`);
    await klik('.sp-rowery [data-i="0"]'); await p.waitForTimeout(450); bs = await stanB();
    T(bs.tab === tabOcz(0) && JSON.stringify(bs.wiersze) === JSON.stringify(czesciOcz(SUP)) && bs.pasekPod, `${nazwa}: B — zakładka roweru 1 (${bs.tab}): ${bs.wiersze.join('; ')}`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / B rower 1`);
    const rozw = () => ev(() => [...document.querySelectorAll('.sp-czesci .sp-wiersz')].map((w) => w.getAttribute('aria-expanded') === 'true' ? (w.parentNode.querySelector('.sp-wiecej-w').getBoundingClientRect().height > 20 ? 'O' : 'o?') : '-').join(''));
    await klik('.sp-czesci .sp-wiersz[data-cz="s-lan"]'); await p.waitForTimeout(450);
    T((await rozw()) === 'O-----', `${nazwa}: B — wiersz rozwija się (${await rozw()})`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / B rozwinięty wiersz`);
    await klik('.sp-czesci .sp-wiersz[data-cz="s-kas"]'); await p.waitForTimeout(450);
    T((await rozw()) === '-O----', `${nazwa}: B — drugi wiersz zwija pierwszy (${await rozw()})`);
    await klik('.sp-czesci .sp-wiersz[data-cz="s-kas"]'); await p.waitForTimeout(450);
    T(!(await rozw()).includes('O'), `${nazwa}: B — ponowne dotknięcie zwija (${await rozw()})`);
    await klik('.sp-czesci .sp-wiersz[data-cz="s-lan"]'); await p.waitForTimeout(450);
    await klik('.sp-wiecej [data-akcja="wymien"][data-cz="s-lan"]'); await p.waitForTimeout(300);
    const procW = (id) => ev((id) => { const w = document.querySelector(`.sp-tresc .sp-wiersz[data-cz="${id}"]`); return w ? w.querySelector('.sp-wiersz-w').textContent : null; }, id);
    T((await procW('s-lan')) === '0%' && (await toast()) === `Nowy łańcuch · ${SUP.nazwa}` && (await rozw()).startsWith('O'), `${nazwa}: B — „Wymieniono” zeruje część, wiersz zostaje rozwinięty, pasek Cofnij (${await procW('s-lan')}, ${await toast()})`);
    if (mysz) T(await ev(() => document.activeElement.dataset.akcja === 'wymien' && document.activeElement.dataset.cz === 's-lan'), `${nazwa}: B — fokus zostaje na przycisku po przerysowaniu`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / B z paskiem Cofnij`);
    await klik('.sp-toast button'); await p.waitForTimeout(300);
    T((await procW('s-lan')) === ocz(SUP.czesci[0], SUP).proc && (await toast()) === null, `${nazwa}: B — „Cofnij” przywraca (${await procW('s-lan')})`);
    if (mysz) {   // ← → w zakładkach rowerów; wybór wraca do A
      await p.focus('.sp-rowery [aria-selected="true"]'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(400); bs = await stanB();
      T(bs.tab === tabOcz(1) && await ev(() => document.activeElement.dataset.i === '1'), `${nazwa}: B — → przechodzi na rower 2 (${bs.tab})`);
      await klik('[data-zak="garaz"]'); await p.waitForTimeout(450); a = await stanA();
      T(a.karty === 'superior,trek*,+' && a.widoczna && (await ev(KARTA_W_TORZE)), `${nazwa}: wybór z B widoczny w A — karta roweru 2 na środku (${a.karty})`);
      await klik('.sp-a-kropki [data-i="0"]'); await p.waitForTimeout(900);
      await klik('[data-zak="czesci"]'); await p.waitForTimeout(400);
    }

    // ── C · Wyposażenie ──
    await klik('[data-zak="wyposazenie"]'); await p.waitForTimeout(450);
    const wyp = await ev(() => [...document.querySelectorAll('.sp-tresc .sp-wiersz')].map((w) => `${w.querySelector('b').textContent} ${w.querySelector('.sp-wiersz-w').textContent} | ${w.querySelector('.sp-wiersz-pod span').textContent}`));
    T(JSON.stringify(wyp) === JSON.stringify(wypOcz), `${nazwa}: C — ${wyp.join('; ')} zamiast ${wypOcz.join('; ')}`);
    T(await ev(() => !/Garmin|Pas tętna|Bateria|Licznik/i.test(document.querySelector('.sp-tresc').textContent)), `${nazwa}: C — bez licznika, pasa i baterii`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / C`);
    await klik('.sp-tresc .sp-wiersz[data-cz="z-kal"]'); await p.waitForTimeout(450);
    await klik('.sp-wiecej [data-akcja="wymien"][data-cz="z-kal"]'); await p.waitForTimeout(300);
    T((await procW('z-kal')) === '0%' && (await toast()) === 'Kalibracja · Trenażer', `${nazwa}: C — „Skalibrowano” zeruje kalibrację (${await procW('z-kal')}, ${await toast()})`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / C rozwinięty z paskiem Cofnij`);
    await klik('.sp-toast button'); await p.waitForTimeout(300);

    // ── nowa zakładka zaczyna od góry: okno przewinięte tylko do paska zakładek (cały widoczny — fokus niczego nie przewinie) ──
    if (mysz) {
      await p.setViewportSize({ width: 1180, height: 480 }); await p.waitForTimeout(250);
      await klik('[data-zak="garaz"]'); await p.waitForTimeout(350);
      const bt = await ev(() => { const o = document.querySelector('.tp-okno-tresc'), bar = document.querySelector('.sp-zak'); o.scrollTop = Math.round(bar.getBoundingClientRect().top - o.getBoundingClientRect().top + o.scrollTop); return o.scrollTop; });
      await klik('[data-zak="czesci"]'); await p.waitForTimeout(350);
      const st = await ev(() => document.querySelector('.tp-okno-tresc').scrollTop);
      T(bt >= 10 && st === 0, `${nazwa}: dotknięta zakładka zaczyna od góry (było ${bt} px, jest ${st} px)`);
      await p.setViewportSize({ width: 1180, height: 820 }); await p.waitForTimeout(250);
    }

    // ── klawiatura: litery A B C, strzałki i Home/End w pasku zakładek; nowa zakładka zaczyna od góry ──
    if (mysz) {
      await p.setViewportSize({ width: 1180, height: 640 }); await p.waitForTimeout(250);
      await klik('[data-zak="czesci"]'); await p.waitForTimeout(400);
      await ev(() => { document.querySelector('.tp-okno-tresc').scrollTop = 200; }); await p.mouse.click(600, 120); await p.waitForTimeout(100);   // fokus poza paskiem
      const st0 = await ev(() => document.querySelector('.tp-okno-tresc').scrollTop);
      await p.keyboard.press('c'); await p.waitForTimeout(350); let z = await zak();
      const st1 = await ev(() => document.querySelector('.tp-okno-tresc').scrollTop);
      T(z.sel === 'wyposazenie' && z.panel === 'wyposazenie' && z.fokus === 'wyposazenie', `${nazwa}: litera C — Wyposażenie, fokus na zakładce (${JSON.stringify(z)})`);
      T(st0 > 50 && st1 === 0, `${nazwa}: zakładka z litery zaczyna od góry (było ${st0} px, jest ${st1} px)`);
      await p.keyboard.press('a'); await p.waitForTimeout(350); z = await zak();
      T(z.sel === 'garaz' && z.panel === 'garaz', `${nazwa}: litera A — Garaż (${z.sel})`);
      await p.keyboard.press('Shift+B'); await p.waitForTimeout(350); z = await zak();
      T(z.sel === 'czesci' && z.panel === 'czesci', `${nazwa}: wielka litera B — Części (${z.sel})`);
      await p.keyboard.press('Control+a'); await p.keyboard.press('x'); await p.waitForTimeout(300); z = await zak();
      T(z.sel === 'czesci', `${nazwa}: Ctrl+A i inne litery nic nie przełączają (${z.sel})`);
      await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); z = await zak();
      T(z.sel === 'wyposazenie' && z.fokus === 'wyposazenie', `${nazwa}: → w pasku zakładek (${z.sel})`);
      await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); z = await zak();
      T(z.sel === 'garaz', `${nazwa}: → z ostatniej wraca na pierwszą (${z.sel})`);
      await p.keyboard.press('End'); await p.waitForTimeout(300); z = await zak();
      T(z.sel === 'wyposazenie', `${nazwa}: End — ostatnia (${z.sel})`);
      await p.keyboard.press('Home'); await p.waitForTimeout(300); z = await zak();
      T(z.sel === 'garaz' && z.fokus === 'garaz', `${nazwa}: Home — pierwsza (${z.sel})`);
      // pole tekstowe w widoku (dziś żadnego nie ma — przyjdzie z dodawaniem roweru): litera trafia do pola, zakładka stoi
      await ev(() => { const i = document.createElement('input'); i.id = 'sonda-pole'; document.querySelector('.sp').append(i); });
      await p.focus('#sonda-pole'); await p.keyboard.press('c'); await p.waitForTimeout(250); z = await zak();
      T(z.sel === 'garaz' && await ev(() => document.getElementById('sonda-pole').value === 'c'), `${nazwa}: litera C w polu tekstowym trafia do pola, zakładka stoi (${z.sel})`);
      await ev(() => document.getElementById('sonda-pole').remove());
      await p.setViewportSize({ width: 1180, height: 820 }); await p.waitForTimeout(250);
      // poza widokiem „Sprzęt” litery nic nie robią: w profilu i w polu tekstowym edycji
      await klik('.tp-okno-wstecz'); await p.waitForTimeout(300); await p.keyboard.press('b'); await p.waitForTimeout(200);
      T(await ev(() => document.getElementById('tp-profil').dataset.widokOkna === 'profil'), `${nazwa}: litera B w widoku profilu nic nie robi`);
      await klik('.tp-edytuj'); await p.waitForTimeout(300); await p.focus('#tp-imie'); await p.keyboard.press('End'); await p.keyboard.press('b'); await p.waitForTimeout(150);
      T(await ev(() => /b$/.test(document.getElementById('tp-imie').value)), `${nazwa}: litera B w polu imienia trafia do pola`);
      await klik('[data-akcja="anuluj"]'); await p.waitForTimeout(300); await klik('[data-sekcja="sprzet"]'); await p.waitForTimeout(450);
      T((await zak()).sel === 'garaz', `${nazwa}: zakładka po powrocie bez zmian (${(await zak()).sel})`);
    } else {
      await p.keyboard.press('b'); await p.waitForTimeout(350);   // iPad z klawiaturą przy dotyku też ma litery
      T((await zak()).sel === 'czesci', `${nazwa}: litera B z klawiatury przy dotyku (${(await zak()).sel})`);
    }

    // ── „Zapisz” Sprzętu: Anuluj porzuca usunięcie; Zapisz zapisuje usunięcie i kalibrację, wraca do profilu, przeżywa przeładowanie ──
    await klik('[data-zak="garaz"]'); await p.waitForTimeout(350);
    await klik('.sp-a-kropki [data-i="0"]'); await p.waitForTimeout(900);
    await klik(USUN); await p.waitForTimeout(300); await klik('#tp-pyt-rower [data-odp="tak"]'); await p.waitForTimeout(350);
    await klik('[data-akcja="anuluj"]'); await p.waitForTimeout(300);
    T(await ev(() => document.getElementById('tp-profil').dataset.widokOkna === 'profil' && localStorage.getItem('k2.rowery') === null), `${nazwa}: Anuluj w Sprzęcie — profil, usunięcie porzucone`);
    await klik('[data-sekcja="sprzet"]'); await p.waitForTimeout(450); await klik('[data-zak="garaz"]'); await p.waitForTimeout(350); a = await stanA();
    T(a.karty === 'superior*,trek,+', `${nazwa}: po Anuluj oba rowery wracają (${a.karty})`);
    await klik(USUN); await p.waitForTimeout(300); await klik('#tp-pyt-rower [data-odp="tak"]'); await p.waitForTimeout(350);
    await klik('[data-zak="wyposazenie"]'); await p.waitForTimeout(400);
    await klik('.sp-tresc .sp-wiersz[data-cz="z-kal"]'); await p.waitForTimeout(450); await klik('.sp-wiecej [data-akcja="wymien"][data-cz="z-kal"]'); await p.waitForTimeout(300);
    await klik('[type=submit]'); await p.waitForTimeout(350);
    let zp = JSON.parse(await ev(() => localStorage.getItem('k2.rowery')) || 'null');
    T(await ev(() => document.getElementById('tp-profil').dataset.widokOkna === 'profil') && zp && zp.wersja === 2 && JSON.stringify(zp.usuniete) === '["superior"]' && zp.wymiany['z-kal'] && zp.wymiany['z-kal'].od === DZIS && zp.dodane.length === 0,
      `${nazwa}: „Zapisz” Sprzętu — profil, w k2.rowery usunięcie i kalibracja (${JSON.stringify(zp)})`);
    for (const jak of ['ponowne otwarcie', 'przeładowanie']) {
      if (jak === 'przeładowanie') { await p.reload(); await p.evaluate(() => document.fonts.ready); await otworz(); } else { await klik('[data-sekcja="sprzet"]'); await p.waitForTimeout(450); }
      await klik('[data-zak="garaz"]'); await p.waitForTimeout(350); a = await stanA(); sf = await ev(STOPKA);
      await klik('[data-zak="wyposazenie"]'); await p.waitForTimeout(350);
      T(a.karty === 'trek*,+' && sf.off && !sf.szkic && (await procW('z-kal')) === '0%', `${nazwa}: ${jak} — bez usuniętego roweru, kalibracja świeża, „Zapisz” wyłączone (${a.karty}, ${await procW('z-kal')}, ${JSON.stringify(sf)})`);
    }
    // ── sześć rowerów: „Dodaj rower” nieczynne z powodem; zakładki B przewijane w bok, nazwy całe, wybrana na widoku ──
    await ev((x) => localStorage.setItem('k2.rowery', JSON.stringify({ wersja: 2, rowery: {}, dodane: x, usuniete: [], wymiany: {} })), [0, 1, 2, 3].map(nowyRekord));
    await p.reload(); await p.evaluate(() => document.fonts.ready); await otworz(); await klik('[data-zak="garaz"]'); await p.waitForTimeout(350);
    await klik('.sp-a-kropki .plus'); await p.waitForTimeout(1100); a = await stanA();
    const limit = await ev(() => { const d = document.querySelector('.sp-a-dodaj'); return { dis: d.getAttribute('aria-disabled'), t: (d.querySelector('.sp-a-limit') || {}).textContent, kursor: getComputedStyle(d).cursor }; });
    T(a.karty === 'superior,trek,n-sonda0,n-sonda1,n-sonda2,n-sonda3,+*' && limit.dis === 'true' && limit.t === 'Najwyżej 6 rowerów' && limit.kursor === 'not-allowed', `${nazwa}: 6 rowerów — „Dodaj rower” nieczynne, „Najwyżej 6 rowerów” (${a.karty}, ${JSON.stringify(limit)})`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / A przy 6 rowerach`);
    await klik('.sp-a-nowy .sp-a-dodaj', { force: true }); await p.waitForTimeout(300);
    T(await ev(() => document.getElementById('tp-profil').dataset.widokOkna === 'sprzet'), `${nazwa}: nieczynne „Dodaj rower” nic nie otwiera`);
    await klik('.sp-a-kropki [data-i="5"]'); await p.waitForTimeout(900);
    const nowaKarta = await ev(() => { const k = document.querySelector('.sp-a-karta.aktywna'); return { n: k.getAttribute('aria-label'), masa: k.querySelectorAll('.sp-a-stat dd')[3].textContent, smart: !!k.querySelector('.rk-korpus[data-model="modul"]') }; });
    T(nowaKarta.n === 'Zwift Ride' && nowaKarta.masa === '—' && nowaKarta.smart, `${nazwa}: nowy rower smart w Garażu — rysunek modelu, masa „—” (${JSON.stringify(nowaKarta)})`);
    await klik('[data-zak="czesci"]'); await p.waitForTimeout(450);
    const b6 = await ev(() => { const z = document.querySelector('.sp-rowery'), w = z.querySelector('[aria-selected="true"]'), zr = z.getBoundingClientRect(), wr = w.getBoundingClientRect(), pas = z.querySelector('.tp-podzakladki-pasek').getBoundingClientRect(), s = w.querySelector('span').getBoundingClientRect();
      return { wiele: z.hasAttribute('data-wiele'), przewija: z.scrollWidth > z.clientWidth, calosc: [...z.querySelectorAll('[role=tab] span')].every((x) => x.scrollWidth <= x.clientWidth + 1), naWidoku: wr.left >= zr.left - 1 && wr.right <= zr.right + 1,
        pasek: pas.width > 10 && Math.abs(pas.right - s.right) < 2 && pas.bottom <= zr.bottom + 0.5 && pas.bottom >= zr.bottom - 1, wybrany: w.textContent, wiersze: [...document.querySelectorAll('.sp-czesci .sp-wiersz b')].map((x) => x.textContent).join(',') }; });
    T(b6.wiele && b6.calosc && b6.naWidoku && b6.pasek && b6.wybrany === 'Zwift Ride' && b6.wiersze === 'Owijka', `${nazwa}: B przy 6 rowerach — nazwy całe, wybrany na widoku z paskiem pod nazwą (${JSON.stringify(b6)})`);
    sprawdzUklad(await ev(UKLAD), `${nazwa} / B przy 6 rowerach`);
    await ev(() => localStorage.removeItem('k2.rowery'));

    // ── przeładowanie: zakładka wraca do A (pamiętana tylko do przeładowania, jak Tętno · Moc) ──
    await klik('[data-zak="wyposazenie"]'); await p.waitForTimeout(300);
    await p.reload(); await p.evaluate(() => document.fonts.ready); await otworz();
    T((await zak()).sel === 'garaz' && await ev(() => localStorage.getItem('k2.sprzet.wersja') === null), `${nazwa}: po przeładowaniu znów A, stary klucz wersji sprzątnięty`);
    T(bl.length === 0, `${nazwa}: bez błędów JS (${bl.join(' | ')})`);
    console.log(`${nazwa}: ${zle === przed ? 'OK' : (zle - przed) + ' błędów'}`);
    await c.close();
  }
  if (!process.env.BEZ_MIARY && !process.env.JEDNO && !process.env.URZ) {
    const c = await b.newContext({ locale: 'pl-PL', reducedMotion: 'reduce' }); const p = await c.newPage(); const przed = zle; const bl = [];
    p.on('pageerror', (e) => bl.push(String(e)));
    await p.clock.setFixedTime(new Date(2026, 11, 5, 12, 0, 0));
    await p.goto(U + '#pulpit'); await p.evaluate(() => document.fonts.ready);
    const STANY = [['garaz', 0], ['garaz', 2], ['czesci', null], ['czesci', 's-opT'], ['wyposazenie', 'k-wym']];
    for (const hgt of [820, 568]) for (let w = W0; w <= W1; w += 10) {
      await p.setViewportSize({ width: w, height: hgt });
      for (const [zk, x] of STANY) {
        await p.evaluate(([zk, x]) => {
          const d = document.getElementById('tp-profil');
          if (!d.open) document.querySelector('.tp-bok-ja').click();
          if (d.dataset.widokOkna !== 'sprzet') document.querySelector('[data-sekcja="sprzet"]').click();
          document.querySelector(`.sp-zak [data-zak="${zk}"]`).click();
          if (zk === 'garaz') document.querySelector(`.sp-a-kropki [data-i="${x}"]`).click();
          else if (x) { const r = document.querySelector(`.sp-wiersz[data-cz="${x}"]`); if (r.getAttribute('aria-expanded') !== 'true') r.click(); }
        }, [zk, x]);
        await p.waitForTimeout(20);
        const opis = `${w}×${hgt} ${zk}${x != null ? ' ' + x : ''}`;
        sprawdzUklad(await p.evaluate(UKLAD), opis);
        if (zk === 'garaz') T(await p.evaluate(KARTA_W_TORZE), `${opis}: aktywna karta nie mieści się w torze`);
      }
    }
    T(bl.length === 0, `przegląd szerokości: bez błędów JS (${bl.join(' | ')})`);
    console.log(`szerokości ${W0}–${W1} × 2 wysokości × ${STANY.length} stanów: ${zle === przed ? 'OK' : (zle - przed) + ' błędów'}`);
    await c.close();
  }
  await b.close(); console.log(`sprzet: ${ok} OK, ${zle} źle`); process.exit(zle ? 1 : 0);
})();
