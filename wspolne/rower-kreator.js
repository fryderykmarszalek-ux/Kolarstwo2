/* Kreator roweru — widok „Dostosuj rower” w oknie profilu (6.12.2026). Projekt: docs/kreator-roweru.md.
 *
 * Widok-dziecko Sprzętu (rejestr sekcji w app.js, rodzic: 'sprzet'): ‹, Anuluj i Esc wracają do Garażu bez zapisu,
 * „Zapisz” zapisuje i wraca. Układ: na górze podział Szosa · Trenażer (trenażer nieczynny do następnego kroku), pod nim
 * SCENA — nazwa (najważniejsza, zawsze na widoku), duży rysunek i podsumowanie — oraz opcje w podzakładkach Rama · Koła · Kolor.
 * Podgląd zmienia się od razu, Garaż dopiero po „Zapisz” i potwierdzeniu w okienku „Teraz → Nowy” (app.js, #tp-pyt-wyglad);
 * do tego czasu stopka mówi „Niezapisane zmiany”. ‹, Anuluj i Esc porzucają szkic — rower zostaje taki, jaki był.
 */
(function (global) {
  'use strict';
  const S = global.SPRZET, h = global.W.h, ik = global.A.ik;
  const K = {};
  const ZAK = [{ id: 'rama', nazwa: 'Rama', ikona: 'bicycle' }, { id: 'kola', nazwa: 'Koła', ikona: 'tire' }, { id: 'kolor', nazwa: 'Kolor', ikona: 'palette' }];
  const cichoRuch = () => !!(global.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  let form, rower, poczatek, start, zakladka = 'rama', slot = 0, poZmianie = () => {};
  let pamiec = {};                      // barwy każdego wzoru do zamknięcia kreatora — przeskok na inny wzór niczego nie gubi
  let jednolita = '#0EA597';            // ostatnia barwa jednolita
  let el = {}, ro = null;
  let nazwaDotknieta = false, wpisano = false;   // błąd nazwy pokazujemy po wyjściu z pola, ale tylko gdy coś w nim wpisano

  const stan = () => ({ nazwa: S.oczyscNazwe(el.nazwa ? el.nazwa.value : rower.nazwa), rodzaj: rower.rodzaj, wyglad: rower.wyglad });
  const odcisk = (x) => JSON.stringify(x);
  K.zmienione = () => !!start && odcisk(stan()) !== start;
  K.fokus = () => el.nazwa;

  // ───── grupa radiowa: strzałki przesuwają wybór (pomijając nieczynne), Home/End — skrajne ─────
  function grupa(kontener, wybierz) {
    kontener.addEventListener('click', (e) => {
      const b = e.target.closest('[role="radio"]'); if (!b || !kontener.contains(b) || b.getAttribute('aria-disabled') === 'true') return;
      wybierz(b.dataset.w, b);
    });
    kontener.addEventListener('keydown', (e) => {
      const kl = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: -1e3, End: 1e3 }[e.key]; if (!kl) return;
      const all = [...kontener.querySelectorAll('[role="radio"]:not([aria-disabled="true"])')]; if (!all.length) return;
      e.preventDefault();
      let i = all.findIndex((b) => b.getAttribute('aria-checked') === 'true'); if (i < 0) i = 0;
      const j = Math.max(0, Math.min(all.length - 1, Math.abs(kl) > 1 ? (kl > 0 ? all.length - 1 : 0) : (i + kl + all.length) % all.length));
      wybierz(all[j].dataset.w, all[j]);
      const b = kontener.querySelector(`[role="radio"][data-w="${CSS.escape(all[j].dataset.w)}"]`); if (b) b.focus();
    });
  }
  const zaznacz = (kontener, w) => kontener.querySelectorAll('[role="radio"]').forEach((b) => { const on = b.dataset.w === w; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
  const ptaszek = () => ik('check-circle', 'fill', 'rk-ptaszek');

  // ═════════════════════════════ scena ═════════════════════════════
  function rysujScene(ruch) {
    const w = rower.wyglad, r = { ...rower, nazwa: stan().nazwa || rower.nazwa };
    el.rys.innerHTML = S.rysuj(r, { id: 'rk-scena' }).svg;
    const svg = el.rys.firstElementChild;
    if (ruch && !cichoRuch()) svg.classList.add(ruch);
    // tło sceny lekko w barwie ramy
    el.scena.style.setProperty('--rk-barwa', w.kolor.wzor === 'jednolity' ? w.kolor.barwy[0] : S.barwaPodNapisem(w.kolor));
    const wz = w.kolor.wzor === 'jednolity' ? `${S.nazwaBarwy(w.kolor.barwy[0])}` : S.wzor(w.kolor.wzor).nazwa;
    el.podsum.rama.lastChild.textContent = S.rama(w.rama).nazwa;
    el.podsum.kola.lastChild.textContent = S.zestaw(w.kola).nazwa;
    el.podsum.kolor.lastChild.textContent = wz;
    poZmianie();
  }
  function zmien(f, ruch) { f(); rysujScene(ruch); }

  // ═════════════════════════════ panele ═════════════════════════════
  const kafel = (w, zaznaczony, rys, tytul, pod, aria) => h('button', { type: 'button', role: 'radio', class: 'rk-opcja', 'data-w': w, 'aria-checked': String(zaznaczony), tabindex: zaznaczony ? '0' : '-1', 'aria-label': aria || tytul },
    h('span', { class: 'rk-opcja-rys', 'aria-hidden': 'true' }), h('span', { class: 'rk-opcja-t' }, h('b', { text: tytul }), pod ? h('small', { text: pod }) : null), ptaszek());

  function panelRama(k) {
    const g = h('div', { class: 'rk-siatka', role: 'radiogroup', 'aria-label': 'Model ramy' });
    S.RAMY.forEach((rm) => {
      const b = kafel(rm.id, rm.id === rower.wyglad.rama, null, rm.nazwa, rm.cecha);
      b.firstChild.innerHTML = S.rysuj(rower, { id: `rk-r-${rm.id}`, napis: false, wyglad: { ...rower.wyglad, rama: rm.id } }).svg;
      g.append(b);
    });
    grupa(g, (id) => { if (id === rower.wyglad.rama) return; zaznacz(g, id); zmien(() => { rower.wyglad = { ...rower.wyglad, rama: id }; }, 'rk-wej'); });
    k.append(g);
  }
  function panelKola(k) {
    const g = h('div', { class: 'rk-siatka kola', role: 'radiogroup', 'aria-label': 'Koła' });
    const ak = akcent();
    S.KOLA.forEach((z) => {
      const b = kafel(z.id, z.id === rower.wyglad.kola, null, z.nazwa, z.opis);
      b.firstChild.innerHTML = S.svgKola(z.id, ak, `rk-k-${z.id}`);
      g.append(b);
    });
    grupa(g, (id) => { if (id === rower.wyglad.kola) return; zaznacz(g, id); zmien(() => { rower.wyglad = { ...rower.wyglad, kola: id }; }, 'rk-kreci'); });
    k.append(g);
  }
  // akcent naklejek na obręczach — ta sama reguła co w rysunku: ostatnia barwa wzoru, przy jednolitym — barwa ramy
  function akcent() {
    const c = rower.wyglad.kolor;
    if (c.wzor === 'jednolity') return S.jasnosc(c.barwy[0]) > 0.6 ? '#FFFFFF' : c.barwy[0];
    return c.wzor === 'tecza' ? S.TECZA[0] : c.barwy[c.barwy.length - 1];
  }

  // ── Kolor: Jednolity · Wzór; paleta; części wzoru; wykończenie ──
  function segment(nazwa, opcje, wybrana, wybierz, klasa) {
    const g = h('div', { class: `rk-seg${klasa ? ' ' + klasa : ''}`, role: 'radiogroup', 'aria-label': nazwa },
      opcje.map((o) => h('button', { type: 'button', role: 'radio', 'data-w': o.id, 'aria-checked': String(o.id === wybrana), tabindex: o.id === wybrana ? '0' : '-1' }, o.ikona ? ik(o.ikona, 'bold') : null, h('span', { text: o.nazwa }))));
    // wybór czytany z DOM w chwili dotknięcia, nie z chwili rysowania — segment wykończenia odświeża się w miejscu
    grupa(g, (id, b) => { if (b.getAttribute('aria-checked') === 'true') return; zaznacz(g, id); wybierz(id); });
    return g;
  }
  const naglowek = (tekst, wartosc) => h('div', { class: 'rk-nagl' }, h('span', { text: tekst }), wartosc !== undefined ? h('b', { text: wartosc }) : null);
  // paleta: 20 barw + własna; przy napisie na początku jeszcze „Auto” (barwa z kontrastu z lakierem) i „Brak” (bez napisu)
  const SPECJALNE = [{ w: 'auto', nazwa: 'Auto', ikona: 'magic-wand' }, { w: 'brak', nazwa: 'Brak', ikona: 'prohibit' }];
  const wPalecie = (v) => !/^#/.test(v) || S.PALETA.some((p) => p.hex === v);
  function paleta(aktualna, ustaw, nazwa, zNapisem) {
    const g = h('div', { class: 'rk-paleta', role: 'radiogroup', 'aria-label': nazwa });
    const jest = wPalecie(aktualna);
    if (zNapisem) SPECJALNE.forEach((o) => g.append(h('button', { type: 'button', role: 'radio', class: 'rk-barwa rk-spec', 'data-w': o.w, 'aria-checked': String(o.w === aktualna), tabindex: o.w === aktualna ? '0' : '-1',
      'aria-label': o.nazwa, title: o.nazwa }, ik(o.ikona, 'bold'))));
    S.PALETA.forEach((p) => g.append(h('button', { type: 'button', role: 'radio', class: 'rk-barwa', 'data-w': p.hex, 'aria-checked': String(p.hex === aktualna), tabindex: p.hex === aktualna ? '0' : '-1',
      'aria-label': p.nazwa, title: p.nazwa, style: `--b:${p.hex}`, 'data-jasna': S.jasnosc(p.hex) > 0.75 ? '' : null }, ik('check', 'bold'))));
    // własna barwa: systemowy wybór koloru (na iPadzie i iPhonie — natywne okno). Pole leży na kafelku, przezroczyste
    const pole = h('input', { type: 'color', value: (/^#/.test(aktualna) ? aktualna : S.barwaNapisu(rower.wyglad) || '#FFFFFF').toLowerCase(), 'aria-label': 'Własny kolor', tabindex: '-1' });
    const wl = h('label', { class: 'rk-barwa rk-wlasna', role: 'radio', 'data-w': 'wlasny', 'aria-checked': String(!jest), tabindex: !jest ? '0' : '-1', 'aria-label': 'Własny kolor', title: 'Własny', style: !jest ? `--b:${aktualna}` : null },
      ik(jest ? 'plus' : 'check', 'bold'), pole);
    pole.addEventListener('input', () => ustaw(pole.value.toUpperCase(), true));
    pole.addEventListener('change', () => ustaw(pole.value.toUpperCase()));
    // dotknięcie kafelka otwiera wybór przez samo pole (leży na kafelku); z klawiatury — Enter albo spacja
    wl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pole.click(); } });
    g.append(wl);
    grupa(g, (w) => { if (w !== 'wlasny') ustaw(w); });
    return g;
  }
  // zaznaczenie w palecie bez przebudowy: ptaszek, kafelek własnej barwy (jej kolor i ikona) i wartość systemowego pola
  function zaznaczPalete(g, v) {
    const jest = wPalecie(v), wl = g.querySelector('.rk-wlasna');
    zaznacz(g, jest ? v : 'wlasny');
    if (jest) wl.style.removeProperty('--b'); else wl.style.setProperty('--b', v);
    wl.querySelector('i').replaceWith(ik(jest ? 'plus' : 'check', 'bold'));
    if (/^#/.test(v)) wl.querySelector('input').value = v.toLowerCase();
  }
  // pigułki: części malowania (przy jednolitym — sama „Rama”), a za nimi „Napis”; paleta pod spodem ustawia wybraną.
  // Barwa, pigułka i wykończenie odświeżają panel W MIEJSCU — przebudowa tylko przy zmianie trybu albo wzoru (inne pigułki)
  const czesciMalowania = () => { const c = rower.wyglad.kolor; return c.wzor === 'jednolity' ? ['Rama'] : S.wzor(c.wzor).czesci; };
  const naNapisie = () => slot >= czesciMalowania().length;
  const barwaSlotu = () => (naNapisie() ? rower.wyglad.napis : rower.wyglad.kolor.barwy[slot]);    // hex | 'auto' | 'brak'
  const nazwaSlotu = () => (naNapisie() ? 'Napis' : czesciMalowania()[slot]);
  const nazwaWartosci = (v) => (v === 'auto' ? 'Auto' : v === 'brak' ? 'Brak' : S.nazwaBarwy(v));
  function panelKolor(k) {
    const c = rower.wyglad.kolor, jedn = c.wzor === 'jednolity';
    k.append(segment('Rodzaj malowania', [{ id: 'jednolity', nazwa: 'Jednolity', ikona: 'drop' }, { id: 'wzor', nazwa: 'Wzór', ikona: 'shield-star' }], jedn ? 'jednolity' : 'wzor', (id) => {
      const naN = naNapisie();            // pigułka „Napis” zmienia numer razem z liczbą części — zapamiętana przed zmianą
      zmien(() => {
        const cc = rower.wyglad.kolor;    // stan z chwili dotknięcia, nie z chwili rysowania panelu
        if (id === 'jednolity') { pamiec[cc.wzor] = cc.barwy; rower.wyglad = { ...rower.wyglad, kolor: { ...cc, wzor: 'jednolity', barwy: [jednolita] } }; }
        else { const wz = S.wzor(ostatniWzor) || S.WZORY[0]; rower.wyglad = { ...rower.wyglad, kolor: { ...cc, wzor: wz.id, barwy: (pamiec[wz.id] || wz.barwy).slice() } }; }
        slot = naN ? czesciMalowania().length : 0;
      }, 'rk-wej');
      przerysujPanel('[data-w="' + (id === 'jednolity' ? 'jednolity' : 'wzor') + '"]');
    }, 'rk-tryb'));
    let wzory = null;
    if (!jedn) {
      wzory = h('div', { class: 'rk-siatka wzory', role: 'radiogroup', 'aria-label': 'Wzór' });
      S.WZORY.forEach((w) => {
        const barwy = w.id === c.wzor ? c.barwy : (pamiec[w.id] || w.barwy);
        const b = kafel(w.id, w.id === c.wzor, null, w.nazwa, `${w.czesci.length} ${w.czesci.length === 1 ? 'kolor' : w.czesci.length < 5 ? 'kolory' : 'kolorów'}`);
        b.firstChild.innerHTML = S.svgProbki({ wzor: w.id, barwy, wykonczenie: c.wykonczenie }, `rk-w-${w.id}`);
        wzory.append(b);
      });
      grupa(wzory, (id) => {
        if (id === rower.wyglad.kolor.wzor) return;
        const cc = rower.wyglad.kolor, naN = naNapisie(); pamiec[cc.wzor] = cc.barwy;
        const nw = S.wzor(id); ostatniWzor = id;
        zmien(() => { rower.wyglad = { ...rower.wyglad, kolor: { ...cc, wzor: id, barwy: (pamiec[id] || nw.barwy).slice() } }; }, 'rk-wej');
        slot = naN ? czesciMalowania().length : 0;      // napis zostaje napisem, część malowania wraca do pierwszej
        przerysujPanel(`.rk-siatka.wzory [data-w="${id}"]`);
      });
      k.append(naglowek('Wzór', S.wzor(c.wzor).nazwa), wzory);
    }
    const czesci = czesciMalowania();
    slot = Math.min(slot, czesci.length);
    const sl = h('div', { class: 'rk-sloty', role: 'radiogroup', 'aria-label': 'Co malujesz' },
      [...czesci, 'Napis'].map((nazwa, i) => h('button', { type: 'button', role: 'radio', 'data-w': String(i), 'aria-checked': String(i === slot), tabindex: i === slot ? '0' : '-1', class: i === czesci.length ? 'rk-slot-napis' : null },
        h('i', { class: 'rk-slot-kolko', 'aria-hidden': 'true' }), h('span', { text: nazwa }))));
    const nagl = naglowek('Kolory', '');
    const paletaSlotu = () => paleta(barwaSlotu(), (v, naZywo) => {
      if (naNapisie()) zmien(() => { rower.wyglad = { ...rower.wyglad, napis: v }; });
      else if (jedn) { jednolita = v; zmien(() => { rower.wyglad = { ...rower.wyglad, kolor: { ...rower.wyglad.kolor, barwy: [v] } }; }); }
      else zmien(() => { const b = rower.wyglad.kolor.barwy.slice(); b[slot] = v; rower.wyglad = { ...rower.wyglad, kolor: { ...rower.wyglad.kolor, barwy: b } }; });
      if (!naZywo) zaznaczPalete(pal, v);
      odswiez();
    }, '', naNapisie());
    let pal = paletaSlotu();
    grupa(sl, (w) => {
      const byl = naNapisie(); slot = +w; zaznacz(sl, w);
      if (byl !== naNapisie()) { const nowa = paletaSlotu(); pal.replaceWith(nowa); pal = nowa; }   // Auto i Brak tylko przy napisie
      else zaznaczPalete(pal, barwaSlotu());
      odswiez();
    });
    const wyk = segment('Wykończenie', S.WYKONCZENIA.map((x) => ({ ...x, ikona: { polysk: 'sparkle', mat: 'circle', metalik: 'drop-half' }[x.id] })), c.wykonczenie, (id) => {
      zmien(() => { rower.wyglad = { ...rower.wyglad, kolor: { ...rower.wyglad.kolor, wykonczenie: id } }; });
      odswiez(true);
    }, 'rk-wyk');
    k.append(nagl, sl, pal, naglowek('Wykończenie'), wyk);

    // odświeżenie w miejscu: kółka pigułek, nagłówek, opis palety, próbka wybranego wzoru (przy wykończeniu — wszystkie)
    function odswiez(wszystkieProbki) {
      const w = rower.wyglad, cz = czesciMalowania();
      sl.querySelectorAll('[data-w]').forEach((b) => {
        const i = +b.dataset.w, ko = b.querySelector('.rk-slot-kolko'), v = i < cz.length ? w.kolor.barwy[i] : w.napis;
        ko.classList.toggle('brak', v === 'brak');
        ko.style.background = v === 'brak' ? '' : i < cz.length ? v : S.barwaNapisu(w);
      });
      nagl.lastChild.textContent = `${nazwaSlotu()} · ${nazwaWartosci(barwaSlotu())}`;
      pal.setAttribute('aria-label', naNapisie() ? 'Kolor napisu' : `Kolor części: ${nazwaSlotu()}`);
      if (wzory) wzory.querySelectorAll('[data-w]').forEach((b) => {
        if (!wszystkieProbki && b.dataset.w !== w.kolor.wzor) return;
        const barwy = b.dataset.w === w.kolor.wzor ? w.kolor.barwy : (pamiec[b.dataset.w] || S.wzor(b.dataset.w).barwy);
        b.querySelector('.rk-opcja-rys').innerHTML = S.svgProbki({ wzor: b.dataset.w, barwy, wykonczenie: w.kolor.wykonczenie }, `rk-w-${b.dataset.w}`);
      });
    }
    odswiez();
  }
  let ostatniWzor = 'gwiazdy';

  const PANELE = { rama: panelRama, kola: panelKola, kolor: panelKolor };
  // przebudowa panelu bez animacji wejścia; fokus wraca na ten sam element w nowym drzewie
  function przerysujPanel(fokusNa) {
    const a = document.activeElement, mialFokus = a && el.panel.contains(a);
    const nowy = h('div'); PANELE[zakladka](nowy);       // budowa poza drzewem: panel nie bywa pusty nawet na chwilę
    el.panel.replaceChildren(...nowy.childNodes);
    if (mialFokus && fokusNa) { const b = el.panel.querySelector(fokusNa); if (b) b.focus({ preventScroll: true }); }
  }
  function nowyPanel() {
    const p = h('div', { class: 'rk-panel', id: 'rk-panel', role: 'tabpanel', 'aria-labelledby': `rk-zak-${zakladka}` });
    PANELE[zakladka](p);
    el.panel.replaceWith(p); el.panel = p;
  }
  function ustawZakladke(id, fokus) {
    if (id !== zakladka) {
      zakladka = id;
      el.zak.querySelectorAll('[role="tab"]').forEach((b) => { const on = b.dataset.zak === id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
      ustawPasek(); nowyPanel();
    }
    if (fokus) el.zak.querySelector('[aria-selected="true"]').focus();
  }
  function ustawPasek() {
    const b = el.zak.querySelector('[aria-selected="true"]'); if (!b) return;
    const s = b.querySelector('span').getBoundingClientRect(), i = b.querySelector('i'), z = el.zak.getBoundingClientRect();
    const l = i && i.offsetParent ? i.getBoundingClientRect().left : s.left;
    el.pasek.style.width = `${s.right - l}px`; el.pasek.style.transform = `translateX(${l - z.left}px)`;
  }

  // pigułka podsumowania: zakładki mają stanąć na widoku — wąsko tuż pod przyklejoną sceną, nie pod nią
  // (przewinięty głęboko w paletę i po dotknięciu „Rama” zostawałby na dole, z zakładkami schowanymi za sceną)
  function pokazZakladki() {
    const o = form.closest('.tp-okno-tresc'), w = form.querySelector('.rk-scena-w'); if (!o || !w) return;
    const R = o.getBoundingClientRect(), wR = w.getBoundingClientRect(), zR = el.zak.getBoundingClientRect();
    const nakrywa = getComputedStyle(w).position === 'sticky' && wR.left < zR.right && wR.right > zR.left;
    const gora = nakrywa ? Math.max(R.top, wR.bottom) : R.top;
    straz.y = null;                                       // przewinięcie celowe — straż go nie cofa
    if (zR.top < gora || zR.top > R.bottom - 60) o.scrollBy({ top: zR.top - gora, behavior: cichoRuch() ? 'auto' : 'smooth' });
  }

  // ═════════════════════════════ straż przewijania ═════════════════════════════
  // Dotknięcie opcji nie może przewinąć okna. Safari na iPadzie skakało po stuknięciu do góry (zgłoszenie Fryderyka,
  // 6.12.2026), a Chromium tego nie odtwarza — więc zamiast zgadywać przyczynę, pilnujemy skutku: scrollTop z chwili
  // dotknięcia wraca na miejsce, jeśli zmienił się bez ruchu palca, kółka myszy czy klawiatury (do 0,8 s po dotknięciu).
  // Celowe przewinięcie (pigułka podsumowania → zakładki) zdejmuje straż. Pole nazwy jest poza strażą: tam przewija klawiatura.
  // Podpinane RAZ na kontenerze, który przeżywa kolejne otwarcia kreatora (wartownik dataset).
  const straz = { y: null, do: 0 };
  function pilnujPrzewijania(o) {
    if (!o || o.dataset.rkStraz) return;
    o.dataset.rkStraz = '1';
    o.addEventListener('pointerdown', (e) => {
      straz.y = null;
      if (!form || !form.isConnected || !form.contains(e.target) || e.target.closest('input')) return;
      straz.y = o.scrollTop; straz.do = performance.now() + 800;      // zegar monotoniczny: nie skacze ze zmianą czasu
    }, true);
    const reka = () => { straz.y = null; };
    ['pointercancel', 'touchmove', 'wheel', 'keydown'].forEach((t) => o.addEventListener(t, reka, { passive: true, capture: true }));
    const przywroc = () => {
      if (straz.y === null || performance.now() > straz.do || Math.abs(o.scrollTop - straz.y) <= 1) return;
      o.scrollTop = straz.y;
    };
    o.addEventListener('scroll', przywroc, { passive: true });
    o.addEventListener('click', () => { przywroc(); requestAnimationFrame(przywroc); });   // po obsłudze opcji, przed malowaniem
  }

  // ═════════════════════════════ nazwa ═════════════════════════════
  function licznik() {
    const n = Array.from(el.nazwa.value).length;
    el.licznik.textContent = `${n}/${S.MAKS_NAZWY}`;
    el.licznik.classList.toggle('pelny', n >= S.MAKS_NAZWY);
  }
  function bladNazwy(t) {
    el.blad.textContent = t;
    el.nazwa.classList.toggle('zly', !!t);
    if (t) el.nazwa.setAttribute('aria-invalid', 'true'); else el.nazwa.removeAttribute('aria-invalid');
  }

  // ═════════════════════════════ losowanie ═════════════════════════════
  function losuj() {
    const los = (t) => t[Math.floor(Math.random() * t.length)];
    const c = rower.wyglad.kolor, naN = naNapisie(); if (c.wzor !== 'jednolity') pamiec[c.wzor] = c.barwy;
    let kolor;
    if (Math.random() < 0.4) { jednolita = los(S.PALETA).hex; kolor = { wzor: 'jednolity', barwy: [jednolita], wykonczenie: los(S.WYKONCZENIA).id }; }
    else {
      const wz = los(S.WZORY), b = [];
      wz.czesci.forEach(() => { let x; do { x = los(S.PALETA).hex; } while (b.includes(x)); b.push(x); });
      kolor = { wzor: wz.id, barwy: wz.id === 'moro' ? wz.barwy.slice() : b, wykonczenie: los(S.WYKONCZENIA).id };
      ostatniWzor = wz.id;
    }
    zmien(() => { rower.wyglad = { ...rower.wyglad, rama: los(S.RAMY).id, kola: los(S.KOLA).id, kolor }; }, 'rk-wej');   // napis zostaje, jak nazwa
    slot = naN ? czesciMalowania().length : 0;
    przerysujPanel();
  }

  // ═════════════════════════════ budowa widoku ═════════════════════════════
  K.otworz = (f, r, poZm) => {
    form = f; poZmianie = poZm || (() => {});
    rower = { ...S.kopia(r), wyglad: S.wygladRoweru(r) };
    poczatek = S.kopia(rower);
    start = odcisk({ nazwa: S.oczyscNazwe(rower.nazwa), rodzaj: rower.rodzaj, wyglad: rower.wyglad });
    pamiec = {}; slot = 0; zakladka = 'rama'; nazwaDotknieta = false; wpisano = false;
    const c = rower.wyglad.kolor;
    jednolita = c.wzor === 'jednolity' ? c.barwy[0] : (S.RODZAJE[rower.rodzaj] || S.RODZAJE.szosa).kolor;
    ostatniWzor = c.wzor === 'jednolity' ? 'gwiazdy' : c.wzor;

    // podział: szosa · trenażer (trenażer — następny krok, do tego czasu nieczynny)
    const rodzaj = h('div', { class: 'rk-rodzaj', role: 'radiogroup', 'aria-label': 'Rodzaj roweru' },
      ['szosa', 'trenazer'].map((id) => {
        const rd = S.RODZAJE[id], on = rower.rodzaj === id, nieczynny = id === 'trenazer';
        return h('button', { type: 'button', role: 'radio', 'data-w': id, 'aria-checked': String(on), tabindex: on ? '0' : '-1', 'aria-disabled': nieczynny ? 'true' : null, style: `--k:${rd.kolor};--k-tlo:${rd.tlo}` },
          h('span', { class: 'rk-rodzaj-ik' }, ik(rd.ikona, 'bold')), h('span', { class: 'rk-rodzaj-n', text: rd.nazwa }), nieczynny ? ik('lock-simple', 'bold', 'rk-klodka') : null);
      }));
    grupa(rodzaj, () => {});

    el = {};
    el.nazwa = h('input', { id: 'rk-nazwa', class: 'rk-nazwa', type: 'text', maxlength: String(S.MAKS_NAZWY), autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-describedby': 'rk-nazwa-b', value: S.oczyscNazwe(rower.nazwa) });
    el.licznik = h('span', { class: 'rk-licznik', 'aria-hidden': 'true' });
    el.blad = h('p', { class: 'tp-blad rk-blad', id: 'rk-nazwa-b', role: 'alert' });
    el.rys = h('div', { class: 'rk-rys', role: 'img', 'aria-label': 'Podgląd roweru' });
    const chip = (zak, ikona, etykieta) => h('button', { type: 'button', class: 'rk-chip', 'data-zak': zak, 'aria-label': etykieta }, ik(ikona, 'bold'), h('span'));
    el.podsum = { rama: chip('rama', 'bicycle', 'Rama'), kola: chip('kola', 'tire', 'Koła'), kolor: chip('kolor', 'palette', 'Kolor') };
    const losB = h('button', { type: 'button', class: 'rk-losuj', 'aria-label': 'Losuj wygląd', title: 'Losuj' }, ik('dice-five', 'bold'));
    el.scena = h('div', { class: 'rk-scena' },
      h('div', { class: 'rk-nazwa-w' },
        h('label', { class: 'rk-etykieta', for: 'rk-nazwa', text: 'Nazwa roweru' }),
        h('div', { class: 'rk-nazwa-r' }, el.nazwa, ik('pencil-simple', 'bold', 'rk-kredka'), el.licznik),
        el.blad),
      losB, el.rys,
      h('div', { class: 'rk-podsum' }, el.podsum.rama, el.podsum.kola, el.podsum.kolor));

    el.pasek = h('span', { class: 'tp-podzakladki-pasek', 'aria-hidden': 'true' });
    el.zak = h('div', { class: 'tp-podzakladki rk-zak', role: 'tablist', 'aria-label': 'Opcje roweru' },
      ZAK.map((z) => h('button', { type: 'button', role: 'tab', id: `rk-zak-${z.id}`, 'aria-controls': 'rk-panel', 'aria-selected': String(z.id === zakladka), tabindex: z.id === zakladka ? '0' : '-1', 'data-zak': z.id }, ik(z.ikona, 'bold'), h('span', { text: z.nazwa }))),
      el.pasek);
    el.panel = h('div');
    const opcje = h('div', { class: 'rk-opcje' }, el.zak, el.panel);
    // osłona: przyklejona scena ma zaokrąglone rogi — bez białego podkładu prześwitywałyby przez nie opcje
    form.replaceChildren(h('div', { class: 'rk' }, rodzaj, h('div', { class: 'rk-uklad' }, h('div', { class: 'rk-scena-w' }, el.scena), opcje)));
    nowyPanel();
    pilnujPrzewijania(form.closest('.tp-okno-tresc'));

    // zdarzenia
    el.zak.addEventListener('click', (e) => { const b = e.target.closest('[data-zak]'); if (b) ustawZakladke(b.dataset.zak); });
    el.zak.addEventListener('keydown', (e) => {
      const i = ZAK.findIndex((z) => z.id === zakladka), m = ZAK.length;
      const j = e.key === 'ArrowRight' ? (i + 1) % m : e.key === 'ArrowLeft' ? (i + m - 1) % m : e.key === 'Home' ? 0 : e.key === 'End' ? m - 1 : -1;
      if (j < 0) return; e.preventDefault(); ustawZakladke(ZAK[j].id, true);
    });
    Object.values(el.podsum).forEach((b) => b.addEventListener('click', () => { ustawZakladke(b.dataset.zak); pokazZakladki(); }));
    losB.addEventListener('click', losuj);
    el.nazwa.addEventListener('input', () => {
      wpisano = true; licznik();
      if (nazwaDotknieta) bladNazwy(S.sprawdzNazwe(el.nazwa.value));
      else if (el.blad.textContent && !S.sprawdzNazwe(el.nazwa.value)) bladNazwy('');
      rysujScene();
    });
    el.nazwa.addEventListener('blur', () => { if (!wpisano) return; nazwaDotknieta = true; bladNazwy(S.sprawdzNazwe(el.nazwa.value)); });
    el.nazwa.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); el.nazwa.blur(); } });

    licznik(); bladNazwy('');
    rysujScene();
    if (ro) ro.disconnect();
    ro = global.ResizeObserver ? new ResizeObserver(ustawPasek) : null;
    if (ro) ro.observe(el.zak);
    requestAnimationFrame(ustawPasek);
  };

  // „Zapisz” najpierw sprawdza nazwę (zła — błąd pod polem, fokus w polu, okienka nie ma), potem pyta (app.js)
  K.sprawdz = () => {
    const blad = S.sprawdzNazwe(el.nazwa.value);
    nazwaDotknieta = true; bladNazwy(blad);
    if (blad) { el.nazwa.focus(); return false; }
    return true;
  };
  // do okienka zapisu: rower sprzed wejścia i rower z wyborami (oba do narysowania) oraz co się zmieniło
  K.przedPo = () => {
    const s = stan();
    return { teraz: poczatek, nowy: { ...rower, nazwa: s.nazwa }, wyglad: odcisk(s.wyglad) !== odcisk(poczatek.wyglad), nazwa: s.nazwa !== S.oczyscNazwe(poczatek.nazwa) };
  };
  // „Tak, zapisz”: zwraca { ok, id, zmiany, trwale }
  K.zapisz = () => {
    const blad = S.sprawdzNazwe(el.nazwa.value);
    nazwaDotknieta = true; bladNazwy(blad);
    if (blad) { el.nazwa.focus(); return { ok: false }; }
    const zmiany = stan();
    const w = S.zapiszRower(rower.id, zmiany);
    start = odcisk(zmiany);
    return { ok: true, id: rower.id, zmiany, trwale: w.trwale };
  };

  global.KREATOR = K;
})(window);
