/* Sprzęt — trzy propozycje zakładki do wyboru (5.12.2026). Fryderyk: „zrób najpierw swoje wersje, 3 różne”.
 *   A „Garaż”   — rower jest bohaterem: karty rowerów do przesuwania, pod spodem części i wyposażenie
 *   B „Serwis”  — najpierw to, co wymaga uwagi: liczniki stanu, karty z pierścieniem zużycia, reszta i historia
 *   C „Schemat” — rysunek techniczny roweru: kropki stanu na częściach albo wymiary ustawienia (A–E)
 * Wszystkie trzy czytają ten sam model (wspolne/sprzet.js) i tę samą kopię roboczą — „Wymieniono” w jednej wersji
 * widać w pozostałych. Kopia robocza żyje do zamknięcia widoku: to prototypy, zapis powstanie dla wybranej wersji.
 * Przełącznik wersji na górze jest tymczasowy; wybór pamiętany w localStorage („k2.sprzet.wersja”).
 */
(function (global) {
  'use strict';
  const S = global.SPRZET, h = global.W.h, ik = global.A.ik;
  const V = {};
  const WERSJE = [{ id: 'garaz', lit: 'A', nazwa: 'Garaż' }, { id: 'serwis', lit: 'B', nazwa: 'Serwis' }, { id: 'schemat', lit: 'C', nazwa: 'Schemat' }];
  const KLUCZ = 'k2.sprzet.wersja';
  const czytaj = () => { try { return localStorage.getItem(KLUCZ); } catch (e) { return null; } };
  const pisz = (v) => { try { localStorage.setItem(KLUCZ, v); } catch (e) { /* wybór nie przetrwa przeładowania — nic więcej */ } };
  const cichoRuch = () => !!(global.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  let dane, dzis, opcje, tresc, toast, toastT, przedCofnij = null, zegar = 0, wersja = 'garaz';
  let odswiez = () => {};
  let sprzatanie = [];                 // obserwatory i nasłuchy okna do odpięcia przy przerysowaniu
  const stan = {};
  const zeruj = () => { stan.a = { rower: 0 }; stan.c = { rower: 0, tryb: 'czesci', wybrana: null, wymiar: null }; };

  // ───── drobne klocki wspólne ─────
  const ikona = (nazwa, waga) => {
    if (nazwa !== 'kask') return ik(nazwa, waga);
    const s = h('span', { class: 'sp-ik-svg', 'aria-hidden': 'true' }); s.innerHTML = S.ikonaKask; return s;
  };
  const pasek = (z) => h('span', { class: 'sp-pasek', 'data-stan': z.stan, 'aria-hidden': 'true' }, h('i', { style: `width:${Math.max(3, Math.min(100, z.proc * 100)).toFixed(1)}%` }));
  const pigStan = (s, tekst) => h('span', { class: 'sp-pig', 'data-stan': s }, ik(S.STANY[s].ikona, 'fill'), h('span', { text: tekst }));
  const pigulka = (z, tekst) => pigStan(z.stan, tekst || z.reszta);
  const jedn = (liczba, j) => [h('b', { text: liczba }), j ? h('small', { text: j }) : null];
  const czasEl = (s) => { const g = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return [h('b', { text: g }), h('small', { text: 'h' }), h('b', { text: ' ' + String(m).padStart(2, '0') }), h('small', { text: 'min' })]; };
  const wlIkona = (wl) => (wl.rodzaj ? 'bicycle' : S.URZADZENIA[wl.typ].ikona);
  const wlKolor = (wl) => (wl.rodzaj ? S.RODZAJE[wl.rodzaj].kolor : null);
  // tytuł pozycji: część + właściciel; kask to jednocześnie właściciel i pozycja — wtedy pod spodem okres wymiany
  const opis = (p) => (p.z.nazwa === p.wl.nazwa ? { tytul: p.z.nazwa, pod: S.okres(p.z.limit) } : { tytul: p.z.nazwa, pod: p.wl.nazwa });
  const procent = (z) => `${Math.round(z.proc * 100)}%`;
  // szczegóły pozycji: montaż, przebieg / wiek, prognoza. Bez terminu przy częściach liczonych czasem — termin albo
  // „za 4 dni” stoi już w podpisie wiersza i w pigułce; o.bezStanu — gdy liczba „użyte / limit” stoi obok w dużym piśmie
  function szczegoly(p, o) {
    const z = p.z, w = [['Od', S.dataKr(p.c.od, true)]];
    if (!(o && o.bezStanu)) w.push([z.miara === 'km' ? 'Przebieg' : 'Wiek', z.tekst]);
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
  const pozycja = (wl, c) => ({ wl, c, z: S.zuzycie(c, wl, dzis) });

  // ───── wymiana: kopia robocza + pasek „Cofnij” ─────
  function wymien(wlId, czId) {
    const przed = S.kopia(dane), wl = S.wlasciciel(dane, wlId), c = wl && wl.czesci.find((x) => x.id === czId);
    if (!c) return;
    const t = S.CZESCI[c.typ];
    c.od = dzis; if (t.miara === 'km') c.odKm = wl.km;
    dane.historia.unshift({ d: dzis, tekst: t.zdarzenie, gdzie: wl.id, nowe: true });
    toastT.textContent = t.zdarzenie.toLowerCase().includes(wl.nazwa.toLowerCase()) ? t.zdarzenie : `${t.zdarzenie} · ${wl.nazwa}`;
    przedCofnij = przed; toast.hidden = false;
    clearTimeout(zegar); zegar = setTimeout(() => { toast.hidden = true; przedCofnij = null; }, 6000);
    odswiez();
  }
  function cofnij() {
    if (!przedCofnij) return;
    dane = przedCofnij; przedCofnij = null; toast.hidden = true; clearTimeout(zegar);
    odswiez();
  }

  // wiersz części z rozwijanymi szczegółami (A i B). Rozwinięcie przełącza klasę w miejscu — bez przerysowania,
  // więc wysokość animuje się płynnie; w jednej liście otwarty jest najwyżej jeden wiersz.
  function wiersz(p, o) {
    const z = p.z, d = opis(p), id = `sp-w-${p.c.id}`;
    const b = h('button', { class: 'sp-wiersz', type: 'button', 'aria-expanded': 'false', 'aria-controls': id, 'data-stan': z.stan, 'data-cz': p.c.id },
      h('span', { class: 'sp-ik' }, ikona(o && o.ikona ? o.ikona : z.ikona)),
      h('span', { class: 'sp-wiersz-t' }, h('b', { text: o && o.tytul ? o.tytul : d.tytul }), h('small', { class: 'sp-wiersz-pod' }, z.stan !== 'ok' ? h('i', { class: 'sp-kropka', 'data-stan': z.stan }) : null, h('span', { text: o && o.pod ? o.pod : z.reszta }))),
      h('span', { class: 'sp-wiersz-w' }, procent(z)),
      pasek(z),
      h('i', { class: 'ph-bold ph-caret-down sp-wiersz-s', 'aria-hidden': 'true' }));
    const wiecej = h('div', { class: 'sp-wiecej', id }, h('div', { class: 'sp-wiecej-w' }, h('div', { class: 'sp-wiecej-r' }, szczegoly(p), przyciskAkcji(p))));
    return h('li', { class: 'sp-li' }, b, wiecej);
  }
  // zwarty wiersz B: nazwa i to, co zostało · pasek · procent; szczegóły rozwijane jak w A
  function wierszZwarty(p) {
    const z = p.z, id = `sp-w-${p.c.id}`;
    const b = h('button', { class: 'sp-wiersz sp-b-w', type: 'button', 'aria-expanded': 'false', 'aria-controls': id, 'data-stan': z.stan, 'data-cz': p.c.id },
      h('span', { class: 'sp-wiersz-t' }, h('b', { text: z.nazwa }), h('small', { class: 'sp-wiersz-pod' }, h('span', { text: z.reszta }))),
      pasek(z), h('span', { class: 'sp-wiersz-w' }, procent(z)),
      h('i', { class: 'ph-bold ph-caret-down sp-wiersz-s', 'aria-hidden': 'true' }));
    const wiecej = h('div', { class: 'sp-wiecej', id }, h('div', { class: 'sp-wiecej-w' }, h('div', { class: 'sp-wiecej-r' }, szczegoly(p), przyciskAkcji(p))));
    return h('li', { class: 'sp-li' }, b, wiecej);
  }
  function podepnijRozwijanie(lista) {
    lista.addEventListener('click', (e) => {
      const b = e.target.closest('.sp-wiersz'); if (!b || !lista.contains(b)) return;
      const otw = b.getAttribute('aria-expanded') !== 'true';
      lista.querySelectorAll('.sp-wiersz[aria-expanded="true"]').forEach((x) => { x.setAttribute('aria-expanded', 'false'); x.parentNode.classList.remove('otwarty'); });
      if (otw) { b.setAttribute('aria-expanded', 'true'); b.parentNode.classList.add('otwarty'); }
    });
  }
  const otwarte = (k) => [...k.querySelectorAll('.sp-wiersz[aria-expanded="true"]')].map((b) => b.dataset.cz);
  const przywroc = (k, ids) => ids.forEach((id) => { const b = k.querySelector(`.sp-wiersz[data-cz="${id}"]`); if (b) { b.setAttribute('aria-expanded', 'true'); b.parentNode.classList.add('otwarty'); } });

  // ═════════════════════════════ A · GARAŻ ═════════════════════════════
  function garaz(k) {
    const R = dane.rowery;
    const tor = h('div', { class: 'sp-a-tor', tabindex: '0', role: 'group', 'aria-label': 'Rowery' });
    R.forEach((r) => {
      const rd = S.RODZAJE[r.rodzaj], rys = h('div', { class: 'sp-a-rys', 'aria-hidden': 'true' });
      rys.innerHTML = S.svg(r, {}).svg;
      tor.append(h('article', { class: 'sp-a-karta', 'data-rower': r.id, style: `--k:${rd.kolor};--k-tlo:${rd.tlo}`, 'aria-label': r.nazwa },
        h('div', { class: 'sp-a-karta-g' }, h('span', { class: 'sp-typ' }, ik(rd.ikona, 'bold'), h('span', { text: rd.nazwa })), h('span', { class: 'sp-a-od', text: `Od ${S.miesRok(r.od)}` })),
        rys,
        // nazwa i stan części: w jednym rzędzie, a na wąskiej karcie stan schodzi pod nazwę
        h('div', { class: 'sp-a-tytul' }, h('h3', { class: 'sp-a-nazwa', text: r.nazwa }), h('span', { class: 'sp-a-stan' })),
        h('dl', { class: 'sp-a-stat' },
          h('div', {}, h('dt', { text: 'Dystans' }), h('dd', {}, jedn(S.km(r.km), 'km'))),
          h('div', {}, h('dt', { text: 'Czas' }), h('dd', {}, czasEl(r.czas))),
          h('div', {}, h('dt', { text: 'Jazdy' }), h('dd', {}, jedn(String(r.jazdy)))),
          h('div', {}, h('dt', { text: 'Masa' }), h('dd', {}, jedn(S.kg(r.masa), 'kg'))))));
    });
    const karty = [...tor.children];
    const lewo = h('button', { class: 'sp-a-strz lewo', type: 'button', 'aria-label': 'Poprzedni rower' }, ik('caret-left', 'bold'));
    const prawo = h('button', { class: 'sp-a-strz prawo', type: 'button', 'aria-label': 'Następny rower' }, ik('caret-right', 'bold'));
    const kropki = h('div', { class: 'sp-a-kropki', role: 'group', 'aria-label': 'Wybór roweru' }, R.map((r, i) => h('button', { type: 'button', 'aria-label': r.nazwa, 'data-i': i })));
    const tytulCz = h('h4', { class: 'sp-h' }, h('span', { text: 'Części' }), h('span', { class: 'sp-h-rower' }));
    const czesci = h('ul', { class: 'sp-lista' }), wyp = h('ul', { class: 'sp-lista' });
    k.append(h('div', { class: 'sp-a-karuzela' }, tor, lewo, prawo), kropki, tytulCz, czesci, h('h4', { class: 'sp-h' }, h('span', { text: 'Wyposażenie' })), wyp);
    podepnijRozwijanie(czesci); podepnijRozwijanie(wyp);

    // karuzela: przewijanie natywne (palec), strzałki i kropki (kursor), ← → z klawiatury
    const cel = (i) => { const c = karty[i]; return Math.max(0, Math.min(tor.scrollWidth - tor.clientWidth, c.offsetLeft - parseFloat(getComputedStyle(tor).paddingLeft))); };
    // przewijanie z kodu (strzałka, kropka): rower przełącza się od razu, a tor dojeżdża płynnie. Po drodze środek toru
    // mija najpierw starą kartę — bez tej blokady wybór wracałby na chwilę do poprzedniego roweru i lista mrugała dwa razy
    let jedzieDo = null, jedzieT = 0;
    const idz = (i) => {
      i = Math.max(0, Math.min(karty.length - 1, i));
      jedzieDo = i; clearTimeout(jedzieT); jedzieT = setTimeout(() => { jedzieDo = null; }, 1000);
      tor.scrollTo({ left: cel(i), behavior: cichoRuch() ? 'auto' : 'smooth' }); ustaw(i);
    };
    ['pointerdown', 'wheel', 'touchstart'].forEach((t) => tor.addEventListener(t, () => { jedzieDo = null; }, { passive: true }));   // palec przejmuje tor
    const najblizsza = () => {
      const c = tor.scrollLeft + tor.clientWidth / 2; let n = 0, m = Infinity;
      karty.forEach((x, i) => { const d = Math.abs(x.offsetLeft + x.offsetWidth / 2 - c); if (d < m) { m = d; n = i; } });
      return n;
    };
    function ustaw(i) {
      const zmiana = i !== stan.a.rower; stan.a.rower = i;
      [...kropki.children].forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
      karty.forEach((x, j) => x.classList.toggle('aktywna', j === i));
      lewo.disabled = i === 0; prawo.disabled = i === karty.length - 1;
      if (zmiana || !czesci.childElementCount) listy();
    }
    let rafId = 0;
    tor.addEventListener('scroll', () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (jedzieDo !== null) { if (Math.abs(tor.scrollLeft - cel(jedzieDo)) > 2) return; jedzieDo = null; clearTimeout(jedzieT); }
        const n = najblizsza(); if (n !== stan.a.rower) ustaw(n);
      });
    }, { passive: true });
    lewo.addEventListener('click', () => idz(stan.a.rower - 1));
    prawo.addEventListener('click', () => idz(stan.a.rower + 1));
    kropki.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) idz(+b.dataset.i); });
    tor.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); idz(stan.a.rower + (e.key === 'ArrowRight' ? 1 : -1)); } });
    karty.forEach((x, i) => x.addEventListener('click', () => { if (i !== stan.a.rower) idz(i); }));

    function listy() {
      const r = dane.rowery[stan.a.rower], o1 = otwarte(czesci), o2 = otwarte(wyp);
      karty.forEach((x, i) => { const s = stanRoweru(dane.rowery[i]); x.querySelector('.sp-a-stan').replaceChildren(pigStan(s.stan, s.tekst)); });
      tytulCz.querySelector('.sp-h-rower').textContent = r.nazwa;
      czesci.replaceChildren(...r.czesci.map((c) => wiersz(pozycja(r, c))));
      wyp.replaceChildren(...dane.urzadzenia.map((u) => {
        if (!u.czesci.length) {
          return h('li', { class: 'sp-li' }, h('div', { class: 'sp-wiersz statyczny' }, h('span', { class: 'sp-ik' }, ikona(S.URZADZENIA[u.typ].ikona)),
            h('span', { class: 'sp-wiersz-t' }, h('b', { text: u.nazwa }), h('small', { class: 'sp-wiersz-pod' }, h('span', { text: `Od ${S.dataKr(u.od, true)}` })))));
        }
        const p = pozycja(u, u.czesci[0]);
        return wiersz(p, { ikona: S.URZADZENIA[u.typ].ikona, tytul: u.nazwa, pod: p.z.nazwa === u.nazwa ? p.z.reszta : `${p.z.krotkaNazwa} · ${p.z.reszta.charAt(0).toLowerCase()}${p.z.reszta.slice(1)}` });
      }));
      przywroc(czesci, o1); przywroc(wyp, o2);
    }
    odswiez = listy;
    ustaw(Math.min(stan.a.rower, karty.length - 1));
    // po narysowaniu ustaw tor na zapamiętanym rowerze (bez animacji)
    requestAnimationFrame(() => { tor.scrollLeft = cel(stan.a.rower); });
  }

  // ═════════════════════════════ B · SERWIS ═════════════════════════════
  function pierscien(z) {
    const r = 26, o = 2 * Math.PI * r, p = Math.min(1, z.proc);
    const s = h('span', { class: 'sp-b-pier', 'data-stan': z.stan, role: 'img', 'aria-label': `Zużycie ${procent(z)}` });
    s.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="t" cx="32" cy="32" r="${r}"/><circle class="w" cx="32" cy="32" r="${r}" stroke-dasharray="${(p * o).toFixed(2)} ${o.toFixed(2)}" transform="rotate(-90 32 32)"/></svg>`;
    s.append(h('b', { text: procent(z) }));
    return s;
  }
  function serwis(k) {
    const stanEl = h('dl', { class: 'sp-b-stan' }), pilne = h('div', { class: 'sp-b-pilne' }), grupy = h('div', { class: 'sp-b-grupy' }), hist = h('ol', { class: 'sp-b-hist' });
    k.append(stanEl, h('h4', { class: 'sp-h' }, h('span', { text: 'Wymaga uwagi' })), pilne, h('h4', { class: 'sp-h' }, h('span', { text: 'W porządku' })), grupy, h('h4', { class: 'sp-h' }, h('span', { text: 'Historia' })), hist);
    pilne.addEventListener('click', (e) => { const b = e.target.closest('[data-akcja="wymien"]'); if (b) wymien(b.dataset.wl, b.dataset.cz); });
    function rysuj() {
      const wszystkie = S.pozycje(dane, dzis), ile = { wymien: 0, wkrotce: 0, ok: 0 };
      wszystkie.forEach((p) => { ile[p.z.stan]++; });
      stanEl.replaceChildren(...['wymien', 'wkrotce', 'ok'].map((s) => h('div', { 'data-stan': s, class: ile[s] ? null : 'zero' }, h('dt', {}, h('i', { class: 'sp-kropka', 'data-stan': s }), h('span', { class: 'sp-dl', text: S.STANY[s].nazwa }), h('span', { class: 'sp-kr', text: S.STANY[s].krotko })), h('dd', { text: ile[s] }))));
      const p1 = wszystkie.filter((p) => p.z.stan !== 'ok');
      pilne.replaceChildren(...(p1.length ? p1.map((p) => {
        const d = opis(p);
        return h('article', { class: 'sp-b-karta', 'data-stan': p.z.stan, 'data-cz': p.c.id },
          pierscien(p.z),
          h('div', { class: 'sp-b-karta-t' }, h('span', { class: 'sp-b-wl' }, ikona(wlIkona(p.wl)), h('span', { text: d.pod })), h('b', { text: d.tytul }), pigulka(p.z)),
          h('div', { class: 'sp-b-karta-d' }, h('span', { class: 'sp-b-licz', text: p.z.tekst }), przyciskAkcji(p)));
      }) : [h('div', { class: 'sp-b-pusto' }, h('span', { class: 'sp-b-pusto-ik' }, ik('check', 'bold')), h('span', { text: 'Brak pozycji' }))]));
      const o = otwarte(grupy);
      const wl = [...dane.rowery, ...dane.urzadzenia];
      grupy.replaceChildren(...wl.map((w) => {
        const lista = w.czesci.map((c) => pozycja(w, c)).filter((p) => p.z.stan === 'ok').sort((a, b) => b.z.proc - a.z.proc);
        if (!lista.length) return null;
        const ul = h('ul', { class: 'sp-lista' }, lista.map((p) => wierszZwarty(p)));
        podepnijRozwijanie(ul);
        return h('section', { class: 'sp-b-grupa' },
          h('header', {}, h('span', { class: 'sp-b-gik', style: wlKolor(w) ? `--k:${wlKolor(w)}` : null }, ikona(wlIkona(w), 'bold')), h('b', { text: w.nazwa }),
            h('span', { text: w.rodzaj ? `${S.km(w.km)} km` : `Od ${S.miesRok(w.od)}` })), ul);
      }).filter(Boolean));
      przywroc(grupy, o);
      const hi = [...dane.historia].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
      hist.replaceChildren(...hi.map((e) => {
        const w = S.wlasciciel(dane, e.gdzie);
        return h('li', { class: e.nowe ? 'nowe' : null }, h('time', { datetime: e.d, text: S.dataKr(e.d, true) }),
          h('div', {}, h('b', { text: e.tekst }), h('small', { text: w ? w.nazwa : '' })));
      }));
    }
    odswiez = rysuj;
    rysuj();
  }

  // ═════════════════════════════ C · SCHEMAT ═════════════════════════════
  function schemat(k) {
    const R = dane.rowery;
    const pasekZak = h('span', { class: 'tp-podzakladki-pasek', 'aria-hidden': 'true' });
    const zak = h('div', { class: 'tp-podzakladki sp-c-zak', role: 'tablist', 'aria-label': 'Rower' },
      R.map((r, i) => h('button', { type: 'button', role: 'tab', 'data-i': i, 'aria-selected': String(i === stan.c.rower), tabindex: i === stan.c.rower ? '0' : '-1' },
        ik(S.RODZAJE[r.rodzaj].ikona, 'bold'), h('span', { text: r.nazwa }))), pasekZak);
    const tryby = [['czesci', 'Części'], ['ustawienie', 'Ustawienie']];
    const tryb = h('div', { class: 'tp-waga-zakres sp-c-tryb', role: 'radiogroup', 'aria-label': 'Widok' },
      tryby.map(([id, n]) => h('button', { type: 'button', role: 'radio', 'data-tryb': id, 'aria-checked': String(id === stan.c.tryb), tabindex: id === stan.c.tryb ? '0' : '-1', text: n })));
    // szeroko (iPad): zakładki i tryb w jednym rzędzie, rysunek z panelem obok; wąsko: wszystko jedno pod drugim
    const rys = h('figure', { class: 'sp-c-rys' }), detal = h('div', { class: 'sp-c-detal' }), ust = h('ul', { class: 'sp-c-lista sp-c-ust' });
    const lista = h('ul', { class: 'sp-c-lista' }), spec = h('dl', { class: 'sp-c-spec' });
    k.append(h('div', { class: 'sp-c-gora' }, zak, tryb), h('div', { class: 'sp-c-scena' }, rys, h('div', { class: 'sp-c-bok' }, detal, ust)), lista,
      h('h4', { class: 'sp-h' }, h('span', { text: 'Specyfikacja' })), spec);

    const ustawPasek = () => {
      const b = zak.querySelector('[aria-selected="true"]'); if (!b) return;
      // pasek od ikony do końca napisu; na wąskim ekranie ikony nie ma (display: none) — wtedy od początku napisu
      const s = b.querySelector('span').getBoundingClientRect(), i = b.querySelector('i'), z = zak.getBoundingClientRect();
      const l = i && i.offsetParent ? i.getBoundingClientRect().left : s.left;
      pasekZak.style.width = `${s.right - l}px`; pasekZak.style.transform = `translateX(${l - z.left}px)`;
    };
    const ro = global.ResizeObserver ? new ResizeObserver(ustawPasek) : null;
    if (ro) { ro.observe(zak); sprzatanie.push(() => ro.disconnect()); }
    zak.addEventListener('click', (e) => { const b = e.target.closest('[role="tab"]'); if (b) wybierzRower(+b.dataset.i); });
    zak.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault(); wybierzRower((stan.c.rower + (e.key === 'ArrowRight' ? 1 : R.length - 1)) % R.length);
      zak.querySelector('[aria-selected="true"]').focus();
    });
    tryb.addEventListener('click', (e) => { const b = e.target.closest('[data-tryb]'); if (b) wybierzTryb(b.dataset.tryb); });
    tryb.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault(); wybierzTryb(stan.c.tryb === 'czesci' ? 'ustawienie' : 'czesci'); tryb.querySelector('[aria-checked="true"]').focus();
    });
    function wybierzRower(i) {
      if (i === stan.c.rower) return;
      stan.c.rower = i; stan.c.wybrana = null; stan.c.wymiar = null;
      zak.querySelectorAll('[role="tab"]').forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; });
      ustawPasek(); rysuj();
    }
    function wybierzTryb(t) {
      if (t === stan.c.tryb) return;
      stan.c.tryb = t; stan.c.wymiar = null;
      tryb.querySelectorAll('[data-tryb]').forEach((b) => { const on = b.dataset.tryb === t; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
      rysuj();
    }

    // pozycje roweru na rysunku: części roweru + kalibracja trenażera przy rowerze na trenażerze
    const pozycjeRoweru = (r) => {
      const w = r.czesci.map((c) => pozycja(r, c));
      if (r.naTrenazerze) { const t = dane.urzadzenia.find((u) => u.typ === 'trenazer'); if (t) t.czesci.forEach((c) => w.push(pozycja(t, c))); }
      return w;
    };

    function rysuj() {
      const r = R[stan.c.rower], czesci = stan.c.tryb === 'czesci';
      const o = S.svg(r, { styl: 'schemat', wymiary: !czesci });
      rys.dataset.tryb = stan.c.tryb; rys.style.setProperty('--k', S.RODZAJE[r.rodzaj].kolor);
      rys.innerHTML = o.svg;
      lista.hidden = !czesci; ust.hidden = czesci; detal.hidden = !czesci;
      if (czesci) {
        const poz = pozycjeRoweru(r), miejsca = S.miejsca(o.G, r);
        if (!poz.some((p) => p.c.id === stan.c.wybrana)) stan.c.wybrana = [...poz].sort((a, b) => b.z.proc - a.z.proc)[0].c.id;
        poz.forEach((p) => {
          const m = miejsca[p.c.typ]; if (!m) return;
          const [x, y] = S.naProcent(o.vb, m);
          rys.append(h('button', { class: 'sp-c-pkt', type: 'button', 'data-stan': p.z.stan, 'data-cz': p.c.id, style: `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%`, 'aria-label': `${p.z.nazwa} · ${p.z.reszta}`, 'aria-pressed': String(p.c.id === stan.c.wybrana) }, h('i')));
        });
        lista.replaceChildren(...poz.map((p) => h('li', {}, h('button', { class: 'sp-c-wiersz', type: 'button', 'data-cz': p.c.id, 'aria-pressed': String(p.c.id === stan.c.wybrana) },
          h('i', { class: 'sp-kropka', 'data-stan': p.z.stan }), h('span', { class: 'sp-c-wiersz-n', text: p.z.nazwa }), h('span', { class: 'sp-c-wiersz-r', text: p.z.reszta }), h('b', { text: procent(p.z) })))));
        detalCzesci(poz.find((p) => p.c.id === stan.c.wybrana));
      } else {
        const w = S.wymiary(o.G);
        S.USTAWIENIE.filter((u) => u.litera).forEach((u) => {
          const [x, y] = S.naProcent(o.vb, w[u.k].kotwica);
          rys.append(h('button', { class: `sp-c-lit ${w[u.k].strona}`, type: 'button', 'data-wym': u.k, style: `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%`, 'aria-label': `${u.nazwa} · ${S.mm(r.ustawienie[u.k])} mm`, 'aria-pressed': 'false', text: u.litera }));
        });
        ust.replaceChildren(...S.USTAWIENIE.map((u) => h('li', {}, h(u.litera ? 'button' : 'div', { class: `sp-c-wiersz${u.litera ? '' : ' statyczny'}`, type: u.litera ? 'button' : null, 'data-wym': u.litera ? u.k : null, 'aria-pressed': u.litera ? 'false' : null },
          h('span', { class: `sp-c-litera${u.litera ? '' : ' pusta'}`, text: u.litera || '' }), h('span', { class: 'sp-c-wiersz-n', text: u.nazwa }), h('b', {}, S.mm(r.ustawienie[u.k]), h('small', { text: ' mm' }))))));
        detal.replaceChildren();
        podswietl(stan.c.wymiar);
      }
      // specyfikacja + masa; z masą zawodnika z profilu — masa całego zestawu
      const mz = opcje && opcje.masaZawodnika ? opcje.masaZawodnika() : null;
      const w = [...r.spec, ['Masa', `${S.kg(r.masa)} kg`]];
      if (mz) w.push(['Rower + zawodnik', `${S.kg(r.masa + mz)} kg`]);
      spec.replaceChildren(...w.map(([a, b]) => h('div', {}, h('dt', { text: a }), h('dd', { text: b }))));
      requestAnimationFrame(ustawPasek);
    }
    function detalCzesci(p) {
      if (!p) { detal.replaceChildren(); return; }
      const z = p.z, d = opis(p);
      detal.replaceChildren(h('div', { class: 'sp-c-detal-g' },
        h('span', { class: 'sp-ik' }, ikona(z.ikona)),
        h('span', { class: 'sp-c-detal-t' }, h('b', { text: d.tytul }), h('small', { text: d.pod }))),
        h('div', { class: 'sp-c-detal-l' }, h('span', { class: 'sp-c-duza', text: z.tekst }), pasek(z), pigulka(z)),
        h('div', { class: 'sp-wiecej-r' }, szczegoly(p, { bezStanu: true }), przyciskAkcji(p)));
    }
    function wybierz(id) {
      stan.c.wybrana = id;
      k.querySelectorAll('.sp-c-pkt, .sp-c-wiersz[data-cz]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cz === id)));
      detalCzesci(pozycjeRoweru(R[stan.c.rower]).find((p) => p.c.id === id));
    }
    // kl — wymiar widoczny na rysunku (podgląd kursorem albo przypięty); aria-pressed zawsze tylko dla przypiętego
    function podswietl(kl) {
      if (kl) rys.dataset.wymiar = kl; else delete rys.dataset.wymiar;
      k.querySelectorAll('button[data-wym]').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.wym === stan.c.wymiar)); b.classList.toggle('aktywny', b.dataset.wym === kl); });
    }
    k.addEventListener('click', (e) => {
      const a = e.target.closest('[data-akcja="wymien"]'); if (a) { wymien(a.dataset.wl, a.dataset.cz); return; }
      const c = e.target.closest('.sp-c-pkt, .sp-c-wiersz[data-cz]'); if (c) { wybierz(c.dataset.cz); return; }
      const w = e.target.closest('button[data-wym]'); if (w) { stan.c.wymiar = stan.c.wymiar === w.dataset.wym ? null : w.dataset.wym; podswietl(stan.c.wymiar); }
    });
    // kursor: najechanie na literę albo wiersz podgląda wymiar; dotknięcie (klik) go przypina
    k.addEventListener('pointerover', (e) => { if (e.pointerType === 'touch') return; const w = e.target.closest('button[data-wym]'); if (w) podswietl(w.dataset.wym); });
    k.addEventListener('pointerout', (e) => { if (e.pointerType === 'touch') return; const w = e.target.closest('button[data-wym]'); if (w && !w.contains(e.relatedTarget)) podswietl(stan.c.wymiar); });
    odswiez = rysuj;
    rysuj();
  }

  const BUDUJ = { garaz, serwis, schemat };

  // ───── przełącznik wersji (tymczasowy) i rama widoku ─────
  function przelacznik() {
    const g = h('div', { class: 'sp-wersje', role: 'radiogroup', 'aria-label': 'Wersja' });
    WERSJE.forEach((w) => g.append(h('button', { type: 'button', role: 'radio', 'data-wersja': w.id, 'aria-checked': String(w.id === wersja), tabindex: w.id === wersja ? '0' : '-1' },
      h('span', { class: 'sp-wersje-l', text: w.lit }), h('span', { text: w.nazwa }))));
    g.addEventListener('click', (e) => { const b = e.target.closest('[data-wersja]'); if (b) ustawWersje(b.dataset.wersja); });
    g.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const i = WERSJE.findIndex((w) => w.id === wersja), n = WERSJE[(i + (e.key === 'ArrowRight' ? 1 : WERSJE.length - 1)) % WERSJE.length].id;
      ustawWersje(n); g.querySelector(`[data-wersja="${n}"]`).focus();
    });
    return g;
  }
  function ustawWersje(w) {
    if (w === wersja) return;
    wersja = w; pisz(w);
    tresc.parentNode.querySelectorAll('.sp-wersje [data-wersja]').forEach((b) => { const on = b.dataset.wersja === w; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
    rysujWersje();
  }
  function rysujWersje() {
    sprzatanie.forEach((f) => f()); sprzatanie = [];
    const nowa = h('div', { class: 'sp-tresc', 'data-wersja': wersja });
    tresc.replaceWith(nowa); tresc = nowa;
    BUDUJ[wersja](tresc);
  }

  // form — formularz widoku „Sprzęt”; o.masaZawodnika() — ostatnia masa z profilu albo null
  V.otworz = (form, o) => {
    opcje = o || {}; dane = S.kopia(S.PRZYKLAD); dzis = S.dzis(); zeruj();
    const z = czytaj(); wersja = WERSJE.some((w) => w.id === z) ? z : 'garaz';
    przedCofnij = null; clearTimeout(zegar);
    tresc = h('div', { class: 'sp-tresc' });
    toastT = h('span');
    const btn = h('button', { type: 'button', text: 'Cofnij' });
    btn.addEventListener('click', cofnij);
    toast = h('div', { class: 'tp-toast sp-toast', role: 'status', hidden: true }, toastT, btn);
    form.replaceChildren(h('div', { class: 'sp' }, przelacznik(), tresc, toast));
    // akcje w wierszach A i B (C podpina swoje sama)
    form.firstChild.addEventListener('click', (e) => { const b = e.target.closest('.sp-wiecej [data-akcja="wymien"]'); if (b) wymien(b.dataset.wl, b.dataset.cz); });
    rysujWersje();
  };
  V.zamknij = () => { sprzatanie.forEach((f) => f()); sprzatanie = []; clearTimeout(zegar); };

  global.SPRZET_WERSJE = V;
})(window);
