/* Sprzęt — widok sekcji w oknie profilu. 5.12.2026 Fryderyk wybrał propozycję A „Garaż” i podzielił ją na trzy zakładki:
 *   A Garaż       — karuzela rowerów, na końcu okienko „Dodaj rower” (do 6 rowerów); „Usuń rower” w prawym
 *                   górnym rogu karty, data „Od …” pod rodzajem roweru (układ Fryderyka z 6.12.2026)
 *   B Części      — części wybranego roweru (zakładki rowerów): zużycie, szczegóły, „Wymieniono” / „Cofnij”
 *   C Wyposażenie — trenażer (kalibracja), kask. Licznik i pas tętna NIE tutaj — przyszła sekcja „Connectors”
 * Wybrany rower jest wspólny dla A i B. Zakładki: dotknięcie, ← → w pasku zakładek, a z klawiatury fizycznej litery
 * A, B, C (w całym widoku, poza polem tekstowym i gdy nad oknem nie stoi inne okienko).
 * Kopia robocza żyje do zamknięcia widoku. „Zapisz” Sprzętu zapisuje usunięcia i wymiany (6.12.2026); rower zbudowany albo
 * dodany w kreatorze jest już zapisany — kreator dokłada go i do kopii, i do stanu wyjściowego, więc nie robi tu „zmiany”.
 */
(function (global) {
  'use strict';
  const S = global.SPRZET, h = global.W.h, ik = global.A.ik;
  const V = {};
  const ZAKLADKI = [{ id: 'garaz', lit: 'A', nazwa: 'Garaż' }, { id: 'czesci', lit: 'B', nazwa: 'Części' }, { id: 'wyposazenie', lit: 'C', nazwa: 'Wyposażenie' }];
  try { localStorage.removeItem('k2.sprzet.wersja'); } catch (e) { /* wybór wersji z czasu trzech propozycji — już niepotrzebny */ }
  const cichoRuch = () => !!(global.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  let dane, dzis, korzen, pasek, tresc, toast, toastT, przedCofnij = null, zegar = 0;
  let zakladka = 'garaz';          // pamiętana do przeładowania strony — jak Tętno · Moc w strefach
  let rower = 0;                   // wybrany rower: wspólny dla Garażu i Części
  let naDodaj = false;             // karuzela stała na okienku „Dodaj rower” — powrót z kreatora („Anuluj”) wraca tam, nie na rower
  let odswiez = () => {};
  let sprzatanie = [];             // obserwatory do odpięcia przy przerysowaniu
  let baza = null;                 // stan zapisany — „Niezapisane zmiany”, gdy kopia robocza się od niego różni
  let poPowrocie = '';             // komunikat do pokazania po powrocie z kreatora („Dodano rower · …”)
  const odcisk = (x) => JSON.stringify(x);
  V.zmienione = () => !!dane && !!baza && odcisk(dane) !== odcisk(baza);

  // ───── drobne klocki ─────
  const ikona = (nazwa, waga) => {
    if (nazwa !== 'kask') return ik(nazwa, waga);
    const s = h('span', { class: 'sp-ik-svg', 'aria-hidden': 'true' }); s.innerHTML = S.ikonaKask; return s;
  };
  const pasekZuzycia = (z) => h('span', { class: 'sp-pasek', 'data-stan': z.stan, 'aria-hidden': 'true' }, h('i', { style: `width:${Math.max(3, Math.min(100, z.proc * 100)).toFixed(1)}%` }));
  const pigStan = (s, tekst) => h('span', { class: 'sp-pig', 'data-stan': s }, ik(S.STANY[s].ikona, 'fill'), h('span', { text: tekst }));
  const jedn = (liczba, j) => [h('b', { text: liczba }), j ? h('small', { text: j }) : null];
  const czasEl = (s) => { const g = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return [h('b', { text: g }), h('small', { text: 'h' }), h('b', { text: ' ' + String(m).padStart(2, '0') }), h('small', { text: 'min' })]; };
  const procent = (z) => `${Math.round(z.proc * 100)}%`;
  const pozycja = (wl, c) => ({ wl, c, z: S.zuzycie(c, wl, dzis) });
  const pusto = (tekst) => h('div', { class: 'sp-pusto' }, h('span', { class: 'sp-pusto-k', 'aria-hidden': 'true', text: '—' }), h('span', { text: tekst }));
  // szczegóły pozycji: montaż, przebieg / wiek, prognoza (przy częściach liczonych czasem termin stoi już w podpisie wiersza)
  function szczegoly(p) {
    const z = p.z, w = [['Od', S.dataKr(p.c.od, true)], [z.miara === 'km' ? 'Przebieg' : 'Wiek', z.tekst]];
    if (z.termin && z.miara === 'km') w.push(['Prognoza', S.miesRok(z.termin)]);
    return h('dl', { class: 'sp-szcz' }, w.map(([a, b]) => h('div', {}, h('dt', { text: a }), h('dd', { text: b }))));
  }
  // stan roweru = najgorszy stan jego części, z liczbą
  const stanRoweru = (r) => {
    const ile = { wymien: 0, wkrotce: 0 };
    r.czesci.forEach((c) => { const s = S.zuzycie(c, r, dzis).stan; if (s !== 'ok') ile[s]++; });
    if (ile.wymien) return { stan: 'wymien', tekst: `${ile.wymien} do wymiany` };
    if (ile.wkrotce) return { stan: 'wkrotce', tekst: `${ile.wkrotce} wkrótce` };
    return { stan: 'ok', tekst: 'W porządku' };
  };
  const przyciskAkcji = (p) => h('button', { class: 'sp-akcja', type: 'button', 'data-akcja': 'wymien', 'data-wl': p.wl.id, 'data-cz': p.c.id },
    ik(p.c.typ === 'stery' ? 'check' : p.c.typ === 'kalibracja' ? 'arrows-clockwise' : 'arrows-counter-clockwise', 'bold'), h('span', { text: S.akcja(p.c.typ) }));

  // wiersz pozycji z rozwijanymi szczegółami. Rozwinięcie przełącza klasę w miejscu — bez przerysowania, więc wysokość
  // animuje się płynnie; w jednej liście otwarty jest najwyżej jeden wiersz
  function wiersz(p, o) {
    const z = p.z, id = `sp-w-${p.c.id}`;
    const b = h('button', { class: 'sp-wiersz', type: 'button', 'aria-expanded': 'false', 'aria-controls': id, 'data-stan': z.stan, 'data-cz': p.c.id },
      h('span', { class: 'sp-ik' }, ikona(o && o.ikona ? o.ikona : z.ikona)),
      h('span', { class: 'sp-wiersz-t' }, h('b', { text: o && o.tytul ? o.tytul : z.nazwa }), h('small', { class: 'sp-wiersz-pod' }, z.stan !== 'ok' ? h('i', { class: 'sp-kropka', 'data-stan': z.stan }) : null, h('span', { text: o && o.pod ? o.pod : z.reszta }))),
      h('span', { class: 'sp-wiersz-w' }, procent(z)),
      pasekZuzycia(z),
      h('i', { class: 'ph-bold ph-caret-down sp-wiersz-s', 'aria-hidden': 'true' }));
    const wiecej = h('div', { class: 'sp-wiecej', id }, h('div', { class: 'sp-wiecej-w' }, h('div', { class: 'sp-wiecej-r' }, szczegoly(p), przyciskAkcji(p))));
    return h('li', { class: 'sp-li' }, b, wiecej);
  }
  function podepnijRozwijanie(lista) {
    lista.addEventListener('click', (e) => {
      const b = e.target.closest('.sp-wiersz'); if (!b || !lista.contains(b) || b.classList.contains('statyczny')) return;
      const otw = b.getAttribute('aria-expanded') !== 'true';
      lista.querySelectorAll('.sp-wiersz[aria-expanded="true"]').forEach((x) => { x.setAttribute('aria-expanded', 'false'); x.parentNode.classList.remove('otwarty'); });
      if (otw) { b.setAttribute('aria-expanded', 'true'); b.parentNode.classList.add('otwarty'); }
    });
  }
  const otwarte = (k) => [...k.querySelectorAll('.sp-wiersz[aria-expanded="true"]')].map((b) => b.dataset.cz);
  const przywroc = (k, ids) => ids.forEach((id) => { const b = k.querySelector(`.sp-wiersz[data-cz="${id}"]`); if (b) { b.setAttribute('aria-expanded', 'true'); b.parentNode.classList.add('otwarty'); } });

  // ───── zmiany w kopii roboczej: każda z paskiem „Cofnij” (6 s) ─────
  function zmiana(tekst, f) {
    const przed = { dane: S.kopia(dane), rower };
    f();
    przedCofnij = przed; pokazToast(tekst, true);
    odswiez(); zgloszenie();
  }
  const zgloszenie = () => { if (nawigacja.zmiana) nawigacja.zmiana(); };
  function pokazToast(tekst, zCofnij) {
    toastT.textContent = tekst; toast.querySelector('button').hidden = !zCofnij; toast.hidden = false;
    clearTimeout(zegar); zegar = setTimeout(() => { toast.hidden = true; przedCofnij = null; }, 6000);
  }
  function wymien(wlId, czId) {
    const wl = S.wlasciciel(dane, wlId), c = wl && wl.czesci.find((x) => x.id === czId);
    if (!c) return;
    const t = S.CZESCI[c.typ];
    zmiana(t.zdarzenie.toLowerCase().includes(wl.nazwa.toLowerCase()) ? t.zdarzenie : `${t.zdarzenie} · ${wl.nazwa}`, () => {
      c.od = dzis; if (t.miara === 'km') c.odKm = wl.km;
    });
  }
  function cofnij() {
    if (!przedCofnij) return;
    const naPasku = toast.contains(document.activeElement);
    dane = przedCofnij.dane; rower = przedCofnij.rower; przedCofnij = null; toast.hidden = true; clearTimeout(zegar);
    przerysuj(); zgloszenie();
    if (naPasku) { const z = pasek.querySelector('[aria-selected="true"]'); if (z) z.focus({ preventScroll: true }); }   // pasek znika — fokus nie spada na body
  }
  // przerysowanie bieżącej zakładki po zmianie danych: bez animacji wejścia, z zachowaniem rozwiniętego wiersza
  // i fokusu (ten sam przycisk w nowym drzewie)
  function przerysuj() {
    const otw = otwarte(tresc), a = document.activeElement;
    const klucz = a && tresc.contains(a) ? (a.dataset.akcja ? `[data-akcja="${a.dataset.akcja}"][data-cz="${a.dataset.cz}"]` : a.classList.contains('sp-wiersz') ? `.sp-wiersz[data-cz="${a.dataset.cz}"]` : null) : null;
    sprzatanie.forEach((f) => f()); sprzatanie = [];
    tresc.replaceChildren(); BUDUJ[zakladka](tresc);
    przywroc(tresc, otw);
    if (klucz) { const b = tresc.querySelector(klucz); if (b) b.focus({ preventScroll: true }); }
  }

  // ═════════════════════════════ A · GARAŻ ═════════════════════════════
  function kartaRoweru(r) {
    const rd = S.RODZAJE[r.rodzaj], s = stanRoweru(r);
    // rysunek jest wejściem do kreatora („Dostosuj”, 6.12.2026) — szosy, trenażera i roweru smart
    const obraz = h('span', { class: 'sp-a-obraz', 'aria-hidden': 'true' });
    obraz.innerHTML = S.svg(r, { id: `sp-r-${r.id}` }).svg;
    const rys = h('button', { class: 'sp-a-rys', type: 'button', tabindex: '-1', 'aria-label': `Dostosuj rower · ${r.nazwa}` },
      obraz, h('span', { class: 'sp-a-dost', 'aria-hidden': 'true' }, ik('paint-brush', 'bold'), h('span', { text: 'Dostosuj' })));
    return h('article', { class: 'sp-a-karta', 'data-rower': r.id, style: `--k:${rd.kolor};--k-tlo:${rd.tlo}`, 'aria-label': r.nazwa },
      // góra karty: po lewej rodzaj i pod nim „Od …”, po prawej „Usuń rower” (czynny tylko na aktywnej karcie)
      h('div', { class: 'sp-a-karta-g' },
        h('div', { class: 'sp-a-kto' }, h('span', { class: 'sp-typ' }, ik(rd.ikona, 'bold'), h('span', { text: rd.nazwa })), h('span', { class: 'sp-a-od', text: `Od ${S.miesRok(r.od)}` })),
        h('button', { class: 'sp-a-usun', type: 'button', tabindex: '-1', 'aria-label': 'Usuń rower' }, ik('trash', 'bold'), h('span', {}, 'Usuń', h('span', { class: 'sp-a-usun-r', text: ' rower' })))),
      rys,
      // nazwa i stan części: w jednym rzędzie, a na wąskiej karcie stan schodzi pod nazwę
      h('div', { class: 'sp-a-tytul' }, h('h3', { class: 'sp-a-nazwa', text: r.nazwa }), h('span', { class: 'sp-a-stan' }, pigStan(s.stan, s.tekst))),
      h('dl', { class: 'sp-a-stat' },
        h('div', {}, h('dt', { text: 'Dystans' }), h('dd', {}, jedn(S.km(r.km), 'km'))),
        h('div', {}, h('dt', { text: 'Czas' }), h('dd', {}, czasEl(r.czas))),
        h('div', {}, h('dt', { text: 'Jazdy' }), h('dd', {}, jedn(String(r.jazdy)))),
        h('div', {}, h('dt', { text: 'Masa' }), h('dd', {}, r.masa == null ? jedn('—') : jedn(S.kg(r.masa), 'kg')))));     // nowy rower: masy nie znamy
  }
  function garaz(k) {
    const R = dane.rowery, n = R.length;
    const tor = h('div', { class: 'sp-a-tor', tabindex: '0', role: 'group', 'aria-label': 'Rowery' });
    R.forEach((r) => tor.append(kartaRoweru(r)));
    // okienko na końcu karuzeli: „Dodaj rower” otwiera kreator jako „Nowy rower”; przy komplecie — nieczynne, z powodem
    const pelno = n >= S.MAKS_ROWEROW;
    tor.append(h('div', { class: 'sp-a-karta sp-a-nowy', 'data-nowy': '' },
      h('button', { class: 'sp-a-dodaj', type: 'button', 'aria-disabled': pelno ? 'true' : null, tabindex: '-1' },
        h('span', { class: 'sp-a-plus', 'aria-hidden': 'true' }, ik(pelno ? 'lock-simple' : 'plus', 'bold')), h('span', { text: 'Dodaj rower' }),
        pelno ? h('small', { class: 'sp-a-limit', text: `Najwyżej ${S.MAKS_ROWEROW} rowerów` }) : null)));
    const karty = [...tor.children];                       // n rowerów + okienko „Dodaj rower” (miejsce n)
    const lewo = h('button', { class: 'sp-a-strz lewo', type: 'button', 'aria-label': 'Poprzedni' }, ik('caret-left', 'bold'));
    const prawo = h('button', { class: 'sp-a-strz prawo', type: 'button', 'aria-label': 'Następny' }, ik('caret-right', 'bold'));
    const kropki = h('div', { class: 'sp-a-kropki', role: 'group', 'aria-label': 'Wybór roweru', hidden: karty.length < 2 },
      karty.map((x, i) => h('button', { type: 'button', class: i === n ? 'plus' : null, 'aria-label': i < n ? R[i].nazwa : 'Dodaj rower', 'data-i': i }, i === n ? ik('plus', 'bold') : null)));
    k.append(h('div', { class: 'sp-a-karuzela' }, tor, lewo, prawo), kropki);

    let miejsce = naDodaj || !n ? n : Math.min(rower, n - 1);   // miejsce w karuzeli; przy zerze rowerów — samo okienko „Dodaj rower”
    // cel = to samo miejsce, które wskazuje przyciąganie z CSS (pierwsza karta do lewej, ostatnia do prawej, reszta na środku);
    // inny cel kończył przejazd małym szarpnięciem, gdy przyciąganie wracało (612 → 636 px)
    const cel = (i) => {
      const c = karty[i], max = tor.scrollWidth - tor.clientWidth, sp = parseFloat(getComputedStyle(tor).scrollPaddingLeft) || 0;
      const x = i === 0 ? c.offsetLeft - sp : i === karty.length - 1 ? max : c.offsetLeft + c.offsetWidth / 2 - tor.clientWidth / 2;
      return Math.max(0, Math.min(max, x));
    };
    // przewijanie z kodu (strzałka, kropka): wybór przełącza się od razu, a tor dojeżdża płynnie. Po drodze środek toru
    // mija najpierw starą kartę — bez tej blokady wybór wracałby na chwilę do poprzedniego roweru
    // NIE COFAĆ (Mac, 6.12.2026: „strzałkę w lewo z »Dodaj rower« muszę kliknąć dwa razy”): gładzik dosyła po geście
    // bezwładność jeszcze przez ok. sekundę. Brana za nowy gest, odwoływała przejazd ze strzałki i przewijała tor z powrotem.
    // Dlatego: (1) chwilowe overflow:hidden zatrzymuje bezwładność, (2) ogon gestu przez CISZA ms jest połykany,
    // (3) na czas przejazdu przyciąganie kart (scroll-snap) jest wyłączone — Safari ściąga tor do starej karty
    let jedzieDo = null, jedzieT = 0, jedzieOd = -1e9;
    const CISZA = 600;
    const koniecJazdy = () => { jedzieDo = null; clearTimeout(jedzieT); tor.style.scrollSnapType = ''; };
    const idz = (i) => {
      i = Math.max(0, Math.min(karty.length - 1, i));
      tor.style.overflowX = 'hidden'; void tor.offsetWidth; tor.style.overflowX = '';
      tor.style.scrollSnapType = 'none';
      jedzieDo = i; jedzieOd = performance.now(); clearTimeout(jedzieT); jedzieT = setTimeout(koniecJazdy, 1000);
      tor.scrollTo({ left: cel(i), behavior: cichoRuch() ? 'auto' : 'smooth' }); ustaw(i);
    };
    ['pointerdown', 'touchstart'].forEach((t) => tor.addEventListener(t, () => { if (jedzieDo !== null) koniecJazdy(); }, { passive: true }));   // palec przejmuje tor
    const najblizsza = () => {
      const c = tor.scrollLeft + tor.clientWidth / 2; let m = Infinity, w = 0;
      karty.forEach((x, i) => { const d = Math.abs(x.offsetLeft + x.offsetWidth / 2 - c); if (d < m) { m = d; w = i; } });
      return w;
    };
    function ustaw(i) {
      miejsce = i; naDodaj = i === n; if (i < n) rower = i;
      [...kropki.children].forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
      karty.forEach((x, j) => x.classList.toggle('aktywna', j === i));
      lewo.disabled = i === 0; prawo.disabled = i === karty.length - 1;
      karty.forEach((x, j) => { x.querySelectorAll('.sp-a-usun, .sp-a-rys, .sp-a-dodaj').forEach((u) => { u.tabIndex = j === i ? 0 : -1; }); });   // Tab tylko do aktywnej karty
    }
    let rafId = 0;
    tor.addEventListener('scroll', () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        // widok schowany (wejście do kreatora): przeglądarka zeruje przewinięcie toru i zgłasza je jak ruch palca — wybór
        // przeskakiwał wtedy na pierwszy rower, a „Anuluj” wracało nie tam, skąd się wyszło
        if (!tor.clientWidth) return;
        if (jedzieDo !== null) { if (Math.abs(tor.scrollLeft - cel(jedzieDo)) > 2) return; koniecJazdy(); }
        const w = najblizsza(); if (w !== miejsce) ustaw(w);
      });
    }, { passive: true });
    // Gładzik i mysz nad torem: gest PIONOWY przewija okno, nie tor. Safari (iPad z gładzikiem, Mac) potrafi przykleić
    // cały gest do przewijanego w bok toru i okno stoi — błąd zgłoszony przez Fryderyka 5.12.2026 (palcem działało).
    // Oś gestu ustala pierwsze zdarzenie po przerwie, żeby drganie w pionie przy przesuwaniu karuzeli w bok nie ruszało okna.
    const okno = k.closest('.tp-okno-tresc');
    let os = null, osT = -1e9;
    tor.addEventListener('wheel', (e) => {
      if (jedzieDo !== null && e.timeStamp - jedzieOd < CISZA) { if (e.cancelable) e.preventDefault(); return; }   // ogon bezwładności po strzałce
      if (jedzieDo !== null) koniecJazdy();                                                                    // nowy gest przejmuje tor
      if (!okno || e.ctrlKey || e.shiftKey || !e.cancelable) return;          // ctrl — szczypanie (powiększenie), shift — mysz w bok
      if (e.timeStamp - osT > 200) os = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? 'y' : 'x';
      osT = e.timeStamp;
      if (os !== 'y') return;
      e.preventDefault();
      okno.scrollTop += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? okno.clientHeight : 1);
    }, { passive: false });
    // krok od karty WIDOCZNEJ, nie od zapamiętanej: gdy Safari ściągnęło tor z powrotem, „wybrana” była już poprzednia,
    // a widać było dalej „Dodaj rower” — drugie kliknięcie przeskakiwało wtedy o dwie karty
    const tu = () => (jedzieDo !== null ? jedzieDo : najblizsza());
    lewo.addEventListener('click', () => idz(tu() - 1));
    prawo.addEventListener('click', () => idz(tu() + 1));
    kropki.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) idz(+b.dataset.i); });
    tor.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); idz(miejsce + (e.key === 'ArrowRight' ? 1 : -1)); } });
    karty.forEach((x, i) => x.addEventListener('click', () => { if (i !== miejsce) idz(i); }));   // pierwsze dotknięcie karty z boku — przewija do niej
    karty.forEach((x, i) => {
      const d = x.querySelector('.sp-a-rys');
      if (d) d.addEventListener('click', () => { if (i === miejsce && nawigacja.dostosuj) nawigacja.dostosuj(S.kopia(R[i])); });
      const nw = x.querySelector('.sp-a-dodaj');
      if (nw) nw.addEventListener('click', () => { if (i === miejsce && nw.getAttribute('aria-disabled') !== 'true' && nawigacja.dodaj) nawigacja.dodaj(); });
      const u = x.querySelector('.sp-a-usun'); if (!u) return;
      u.addEventListener('click', () => { if (i === miejsce) zapytajOUsuniecie(i, u); });
      // Safari (iPad) zostawia :hover na stukniętym przycisku, a po zamknięciu okienka nie przelicza go, póki kursor stoi —
      // przycisk świecił na czerwono „jakby był pod kursorem” (zgłoszenie Fryderyka, 6.12.2026). Klasa .cisza wyłącza
      // wygląd najechania od kliknięcia do pierwszego PRAWDZIWEGO ruchu kursora nad przyciskiem (dotyk się nie liczy)
      u.addEventListener('pointerdown', () => u.classList.add('cisza'));
      u.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !pytOtwarte()) u.classList.remove('cisza'); });
    });

    odswiez = przerysuj;
    ustaw(miejsce);
    requestAnimationFrame(() => { tor.scrollLeft = cel(miejsce); });   // tor na wybranym rowerze, bez animacji
  }

  // „Usuń rower” najpierw pyta — to samo okienko co przy zdjęciu profilowym (Nie / Tak, usuń; Esc i dotknięcie obok = Nie).
  // Tak = rower znika z kopii roboczej, a pasek „Cofnij” przez 6 s pozwala go przywrócić
  const pyt = () => document.getElementById('tp-pyt-rower');
  const pytOtwarte = () => { const d = pyt(); return !!(d && d.open); };
  let pytI = -1, pytPrzycisk = null, pytKlawiatura = false;
  function zapytajOUsuniecie(i, przycisk) {
    const d = pyt();
    if (!d || !d.showModal) { usunRower(i); return; }
    pytI = i; pytPrzycisk = przycisk; pytKlawiatura = false;
    d.querySelector('.tp-pyt-co').textContent = dane.rowery[i].nazwa;
    d.returnValue = ''; d.showModal(); d.focus();          // fokus na samym okienku — bez obwódki na „Nie”
  }
  function usunRower(i) {
    const r = dane.rowery[i]; if (!r) return;
    zmiana(`Usunięto rower · ${r.nazwa}`, () => { dane.rowery.splice(i, 1); rower = Math.max(0, Math.min(i, dane.rowery.length - 1)); });
    const u = tresc.querySelector('.sp-a-karta.aktywna .sp-a-usun');
    (u || tresc.querySelector('.sp-a-tor')).focus({ preventScroll: true });
  }
  (function podepnijPytanie() {
    const d = pyt(); if (!d) return;
    d.querySelectorAll('[data-odp]').forEach((b) => b.addEventListener('click', () => d.close(b.dataset.odp)));
    // odpowiedź z klawiatury (Esc, Enter, spacja) oddaje fokus „Usuń rower” — z widoczną obwódką, bo tak ma być przy
    // klawiaturze; odpowiedź palcem albo kursorem odkłada fokus na samo okno profilu, bez obwódki i bez czerwieni
    d.addEventListener('keydown', () => { pytKlawiatura = true; });
    d.addEventListener('pointerdown', () => { pytKlawiatura = false; });
    d.addEventListener('click', (e) => {
      const r = d.getBoundingClientRect();
      if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close('nie');
    });
    d.addEventListener('close', () => {
      if (d.returnValue === 'tak' && pytI >= 0) usunRower(pytI);
      else if (pytPrzycisk && pytPrzycisk.isConnected) {
        if (pytKlawiatura) pytPrzycisk.focus();
        else { const o = pytPrzycisk.closest('dialog'); if (o) o.focus({ preventScroll: true }); }
      }
      pytI = -1; pytPrzycisk = null;
    });
  })();

  // ═════════════════════════════ B · CZĘŚCI ═════════════════════════════
  function czesci(k) {
    const R = dane.rowery;
    odswiez = przerysuj;
    if (!R.length) { k.append(pusto('Brak rowerów')); return; }
    rower = Math.min(rower, R.length - 1);
    const pasZak = h('span', { class: 'tp-podzakladki-pasek', 'aria-hidden': 'true' });
    // dwa rowery — dwie równe połowy; od trzech (do sześciu z „Dodaj rower”) rząd przewija się w bok, a nazwy zostają całe
    const wiele = R.length > 2;
    const zak = h('div', { class: 'tp-podzakladki sp-rowery', role: 'tablist', 'aria-label': 'Rower', 'data-wiele': wiele ? '' : null, style: wiele ? null : `grid-template-columns:repeat(${R.length},minmax(0,1fr))` },
      R.map((r, i) => {
        const s = stanRoweru(r);
        return h('button', { type: 'button', role: 'tab', id: `sp-rower-${r.id}`, 'aria-controls': 'sp-czesci', 'aria-selected': String(i === rower), tabindex: i === rower ? '0' : '-1', 'data-i': i },
          ik(S.RODZAJE[r.rodzaj].ikona, 'bold'), h('span', { text: r.nazwa }), s.stan !== 'ok' ? h('i', { class: 'sp-kropka', 'data-stan': s.stan, 'aria-hidden': 'true' }) : null);
      }), pasZak);
    const lista = h('ul', { class: 'sp-lista' });
    const panel = h('div', { class: 'sp-czesci', id: 'sp-czesci', role: 'tabpanel' }, lista);
    k.append(zak, panel);
    podepnijRozwijanie(lista);

    const ustawPasek = () => {
      const b = zak.querySelector('[aria-selected="true"]'); if (!b) return;
      // pasek od ikony do końca napisu; na wąskim ekranie ikony nie ma (display: none) — wtedy od początku napisu
      const s = b.querySelector('span').getBoundingClientRect(), i = b.querySelector('i'), z = zak.getBoundingClientRect();
      const l = i && i.offsetParent ? i.getBoundingClientRect().left : s.left;
      pasZak.style.width = `${s.right - l}px`; pasZak.style.transform = `translateX(${l - z.left + zak.scrollLeft}px)`;   // pasek jedzie z przewijaną treścią
    };
    // wybrana zakładka na widoku przewijanego rzędu (z zapasem, żeby było widać, że obok jest następna)
    const naWidoku = () => {
      if (!wiele) return;
      const b = zak.querySelector('[aria-selected="true"]'); if (!b) return;
      const zap = 24, l = b.offsetLeft - zap, r = b.offsetLeft + b.offsetWidth + zap;
      if (l < zak.scrollLeft) zak.scrollLeft = Math.max(0, l); else if (r > zak.scrollLeft + zak.clientWidth) zak.scrollLeft = r - zak.clientWidth;
    };
    const ro = global.ResizeObserver ? new ResizeObserver(ustawPasek) : null;
    if (ro) { ro.observe(zak); sprzatanie.push(() => ro.disconnect()); }
    function wybierz(i) {
      if (i === rower) return;
      rower = i;
      zak.querySelectorAll('[role="tab"]').forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; });
      ustawPasek(); naWidoku(); lista.replaceChildren(); rysujListe();
    }
    zak.addEventListener('click', (e) => { const b = e.target.closest('[role="tab"]'); if (b) wybierz(+b.dataset.i); });
    zak.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault(); wybierz((rower + (e.key === 'ArrowRight' ? 1 : R.length - 1)) % R.length);
      zak.querySelector('[aria-selected="true"]').focus();
    });
    function rysujListe() {
      const r = R[rower];
      panel.setAttribute('aria-labelledby', `sp-rower-${r.id}`);
      lista.replaceChildren(...r.czesci.map((c) => wiersz(pozycja(r, c))));
    }
    rysujListe();
    requestAnimationFrame(() => { naWidoku(); ustawPasek(); });
  }

  // ═════════════════════════════ C · WYPOSAŻENIE ═════════════════════════════
  function wyposazenie(k) {
    odswiez = przerysuj;
    if (!dane.urzadzenia.length) { k.append(pusto('Brak wyposażenia')); return; }
    const lista = h('ul', { class: 'sp-lista' });
    lista.replaceChildren(...dane.urzadzenia.map((u) => {
      const ikU = S.URZADZENIA[u.typ].ikona;
      if (!u.czesci.length) {
        return h('li', { class: 'sp-li' }, h('div', { class: 'sp-wiersz statyczny' }, h('span', { class: 'sp-ik' }, ikona(ikU)),
          h('span', { class: 'sp-wiersz-t' }, h('b', { text: u.nazwa }), h('small', { class: 'sp-wiersz-pod' }, h('span', { text: `Od ${S.dataKr(u.od, true)}` })))));
      }
      // tytuł = wyposażenie; pod spodem pozycja i termin („Kalibracja · za 4 dni”), a gdy pozycją jest samo wyposażenie (kask) — sam termin
      const p = pozycja(u, u.czesci[0]);
      return wiersz(p, { ikona: ikU, tytul: u.nazwa, pod: p.z.nazwa === u.nazwa ? p.z.reszta : `${p.z.krotkaNazwa} · ${p.z.reszta.charAt(0).toLowerCase()}${p.z.reszta.slice(1)}` });
    }));
    k.append(lista);
    podepnijRozwijanie(lista);
  }

  const BUDUJ = { garaz, czesci, wyposazenie };

  // ───── pasek zakładek A · B · C ─────
  function pasekZakladek() {
    const g = h('div', { class: 'sp-zak', role: 'tablist', 'aria-label': 'Sprzęt' });
    ZAKLADKI.forEach((z) => g.append(h('button', { type: 'button', role: 'tab', id: `sp-zak-${z.id}`, 'aria-controls': 'sp-panel', 'aria-selected': String(z.id === zakladka), tabindex: z.id === zakladka ? '0' : '-1',
      'data-zak': z.id, 'aria-keyshortcuts': z.lit }, h('span', { class: 'sp-zak-l', 'aria-hidden': 'true', text: z.lit }), h('span', { class: 'sp-zak-n', text: z.nazwa }))));
    g.addEventListener('click', (e) => { const b = e.target.closest('[data-zak]'); if (b) ustawZakladke(b.dataset.zak); });
    g.addEventListener('keydown', (e) => {
      const i = ZAKLADKI.findIndex((z) => z.id === zakladka), m = ZAKLADKI.length;
      const j = e.key === 'ArrowRight' ? (i + 1) % m : e.key === 'ArrowLeft' ? (i + m - 1) % m : e.key === 'Home' ? 0 : e.key === 'End' ? m - 1 : -1;
      if (j < 0) return;
      e.preventDefault(); ustawZakladke(ZAKLADKI[j].id, true);
    });
    return g;
  }
  function ustawZakladke(id, fokus) {
    if (id !== zakladka) {
      zakladka = id;
      pasek.querySelectorAll('[data-zak]').forEach((b) => { const on = b.dataset.zak === id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
      nowaZakladka();
      const o = korzen.closest('.tp-okno-tresc'); if (o) o.scrollTop = 0;    // nowa zakładka od góry — inaczej zostaje przewinięcie poprzedniej
    }
    if (fokus) pasek.querySelector('[aria-selected="true"]').focus();
  }
  // nowa zakładka = nowy element treści, więc gra animacja wejścia (przerysowanie po zmianie danych jej nie gra)
  function nowaZakladka() {
    sprzatanie.forEach((f) => f()); sprzatanie = [];
    const nowa = h('div', { class: 'sp-tresc', id: 'sp-panel', role: 'tabpanel', 'aria-labelledby': `sp-zak-${zakladka}`, 'data-zakladka': zakladka });
    tresc.replaceWith(nowa); tresc = nowa;
    BUDUJ[zakladka](tresc);
  }

  // litery A, B, C z klawiatury fizycznej — tylko przy otwartym widoku „Sprzęt”, bez okienka na wierzchu, poza polem tekstowym
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.repeat) return;
    const z = ZAKLADKI.find((x) => x.lit.toLowerCase() === String(e.key).toLowerCase()); if (!z) return;
    const okno = korzen && korzen.isConnected ? korzen.closest('dialog') : null;
    if (!okno || !okno.open || okno.dataset.widokOkna !== 'sprzet') return;
    if ([...document.querySelectorAll('dialog[open]')].some((d) => d !== okno)) return;
    const t = e.target; if (t && t.closest && t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
    e.preventDefault(); ustawZakladke(z.id, true);
  });

  // form — formularz widoku „Sprzęt” (app.js); za każdym otwarciem świeża kopia robocza i pierwszy rower
  // powrot — wejście z widoku-dziecka (kreator roweru): kopia robocza, wybrany rower i zakładka zostają;
  // nav.dostosuj(rower) — otwiera kreator (app.js)
  let nawigacja = {};
  V.otworz = (form, powrot, nav) => {
    nawigacja = nav || {};
    if (!(powrot && dane)) { dane = S.zastosujZapis(S.kopia(S.PRZYKLAD)); baza = S.kopia(dane); rower = 0; naDodaj = false; poPowrocie = ''; }
    dzis = S.dzis();
    przedCofnij = null; clearTimeout(zegar);
    tresc = h('div', { class: 'sp-tresc' });
    toastT = h('span');
    const btn = h('button', { type: 'button', text: 'Cofnij' });
    btn.addEventListener('click', cofnij);
    toast = h('div', { class: 'tp-toast sp-toast', role: 'status', hidden: true }, toastT, btn);
    pasek = pasekZakladek();
    korzen = h('div', { class: 'sp' }, pasek, tresc, toast);
    form.replaceChildren(korzen);
    korzen.addEventListener('click', (e) => { const b = e.target.closest('.sp-wiecej [data-akcja="wymien"]'); if (b) wymien(b.dataset.wl, b.dataset.cz); });
    nowaZakladka();
    if (poPowrocie) { pokazToast(poPowrocie, false); poPowrocie = ''; }
  };

  // po zapisie w kreatorze: nazwa, rodzaj i wygląd roweru — w kopii roboczej i w stanie zapisanym (zapis trwały zrobił kreator)
  V.zastosuj = (id, z) => {
    [dane, baza].forEach((d) => { const r = d && d.rowery.find((x) => x.id === id); if (r) { r.nazwa = z.nazwa; r.rodzaj = z.rodzaj; r.wyglad = z.wyglad; } });
  };
  // nowy rower z kreatora: na koniec Garażu, wybrany, z komunikatem po powrocie (bez „Cofnij” — usuwa się go jak każdy inny)
  V.dodaj = (rekord) => {
    if (!dane) return;
    [dane, baza].forEach((d) => { if (!d.rowery.some((x) => x.id === rekord.id)) d.rowery.push(S.kopia(rekord)); });
    rower = dane.rowery.findIndex((x) => x.id === rekord.id); naDodaj = false; zakladka = 'garaz';
    poPowrocie = `Dodano rower · ${rekord.nazwa}`;
  };
  // „Zapisz” Sprzętu: usunięcia, nowe rowery i wymiany z kopii roboczej
  V.zapisz = () => {
    if (!dane) return { ok: false };
    const w = S.zapiszSprzet(dane);
    baza = S.kopia(dane);
    return w;
  };

  global.SPRZET_WIDOK = V;
})(window);
