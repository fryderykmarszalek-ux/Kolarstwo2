# CLAUDE.md — Kolarstwo 2

Czytany przy starcie każdej sesji. Zadanie: nowa sesja, na dowolnym urządzeniu, nie cofa decyzji,
które już zapadły. **Tu stoją tylko obowiązujące decyzje, zakazy i stan.** Skąd się wzięły (błędy,
sondy, liczby kontroli, wcześniejsze wersje) — `docs/historia.md`, te same numery sekcji. Pracując
w danej sekcji, przeczytać jej historię.

Stara strona = repo `Kolarstwo`. Jej `CLAUDE.md` §2 mówi, jak pracować z Fryderykiem. Skrót: nie
programuje (każde pojęcie tłumaczyć), 16 lat, umysł matematyczny, **chce krytyki bez łagodzenia**,
po polsku i kolokwialnie, **jedno pytanie na raz**, iPad (z kursorem) i telefon.

**Na końcu KAŻDEJ wiadomości link:** https://fryderykmarszalek-ux.github.io/Kolarstwo2/

**Gdzie dopisywać:** nowa decyzja — krótko tutaj; przebieg, sondy, liczby — `docs/historia.md`.

---

## 1. Co to jest

Śledzenie treningów kolarskich dla jednej osoby, od nowa, z wiedzą ze starej strony.
**ESTETYKA JEST RDZENIEM PROJEKTU** (11.11.2026, „moja decyzja, kropka”). Nie podważać argumentem,
że coś działa, choć brzydko wygląda.

## 1a. PROFESJONALNIE, BEZ NOTATEK (12.11.2026)

Budujemy jak aplikację na skalę globalną. Każdy tekst na stronie:
- **żadnych zdań-wyjaśnień ani notatek** (skąd liczba, jak działa kod, dlaczego tak, co się zmieni) —
  to idzie do commita i tego pliku;
- **etykieta + wartość + jednostka**; stan = krótka pigułka z ikoną;
- komunikaty krótkie, **bez kropki, bez zwrotów do czytelnika** („Wpisz imię”, „Zakres 100–250 cm”);
- brak danych = szara kreska „—” + krótko, czego wymaga; nie pusta karta z akapitem;
- źródło najwyżej jako etykieta („Norma · WHO”), nigdy przypis;
- **żadnych zastrzeżeń** („BMI nie odróżnia mięśni…”) — Fryderyk ma własny pomysł na „rozwijanie
  myśli”, na później; do tego czasu nic w tym stylu;
- komentarze w kodzie są w porządku.

**Strażnik `testy/bez-notatek.js`: dokładając cokolwiek do strony, dołożyć stan do strażnika i puścić go.**

## 2. Co jest zdecydowane — i co NIE

| Zdecydowane | Kiedy |
|---|---|
| Styl **Trener Pro** (runda 3); reszta stylów i przełącznik w `archiwum/runda-3/` | 11.11.2026 |
| **Zero zewnętrznych serwerów** (§3) | 11.11.2026 |
| **Pole „Athlete’s profile”** — kluczowe, **widoczne zawsze**, otwiera okno na pierwszym planie (§5a) | 12.11.2026 |
| **Profesjonalnie, bez notatek** (§1a) | 12.11.2026 |
| **Sprzęt = propozycja A w zakładkach A Garaż · B Części · C Wyposażenie**; licznik i pas tętna → przyszła sekcja „Connectors” | 5.12.2026 |

**Wszystko inne to placeholdery** (układ kart, pulpit, wykresy, teksty, plan, wyzwania) — „pewnie
będzie wyglądało kompletnie inaczej”. Nie traktować jako wzorca. Dane przykładowe mogą być zmyślone.

## 3. Ikony i czcionka — w repo

- `wspolne/ikony/` — Phosphor **2.1.1**, **pełny zestaw** (wycinek gubiłby ikony po cichu).
- `wspolne/czcionki/` — Plus Jakarta Sans, tylko `woff2`, jedna wersja (z hintingiem) dla obu przeglądarek.
- **Nową czcionkę albo bibliotekę pobrać do repo, nie linkować.**
- Archiwum rund ładuje ikony z unpkg — to zapis historii, nie strona; nie ruszać.

## 4. Pliki

```
index.html, style.css, app.js   strona (Trener Pro)
wspolne/                        widoki, wykresy, dane przykładowe, ikony, czcionki
wspolne/profil.js               profil: jedno źródło imienia, zdjęcia, daty, pomiarów
wspolne/bmi.js                  BMI 13–99 lat: WHO 2007 + progi WHO dla dorosłych
wspolne/talia.js                talia/wzrost (WHtR), NICE NG246
wspolne/strefy-tetna.js         strefy tętna: 4 metody + własne
wspolne/strefy-mocy.js          strefy mocy: Coggan z FTP / 20 min / rampy / CP + własne
wspolne/sprzet.js               Sprzęt: model, zużycie części
wspolne/sprzet-widok.js         Sprzęt: widok (zakładki A · B · C)
wspolne/rower-wyglad.js         rower: katalog ram, kół, barw i wzorów, zapis k2.rowery, RYSUNEK (S.svg)
wspolne/rower-kreator.js        kreator „Dostosuj rower” (widok-dziecko Sprzętu)
archiwum/runda-{1,2,3}/         propozycje z rund, nietknięte
docs/historia.md                pełna historia decyzji, błędów i sond
docs/kreator-roweru.md          projekt kreatora roweru (układ, 10 ram, 10 kół, wzory)
docs/*-research.md, burza-mozgow*.md, profil-pomysly.md   research i notatki
testy/                          sondy Playwright i testy kalkulatorów — testy/README.md
style/trener/index.html         przekierowanie ze starego adresu, zachowuje #widok
```

## 4a. KAŻDE KLIKALNE POLE WIDAĆ, ŻE JEST KLIKALNE (12.11.2026)

- Widoczna zmiana po najechaniu + `cursor: pointer` (pole tekstowe `text`, wyłączone `not-allowed`).
- **Reguły najechania pod `@media (any-hover: hover)`, NIGDY pod `(hover: hover)`** — na iPadzie
  z kursorem `hover` daje fałsz.
- Na samym dotyku wskazówka stoi stale, jeśli bez niej nie widać, że coś się otwiera (strzałka ›).
- Placeholderów nie przeglądano — i tak wylecą.

## 5. Urządzenia

Strona ma działać **palcem i na każdej szerokości** (320 px → 2560 px).
- **Nowy wykres podpinać przez `W.wskazuj()`** (`wykresy.js`), nie przez `pointermove`; pion przewija (`pan-y`).
- Pole trafienia na dotyku ~44 px przez `::before` w `@media (pointer: coarse)` — **bez zmiany wyglądu**.
- Pole tekstowe na telefonie **16 px** (inaczej iPhone powiększa stronę) — także listy rozwijane.
- Kafle liczb w kartach liczą się szerokością KARTY (container queries), nie ekranu.
- Kalendarz na telefonie: `data-krotko` (km / strefa). Wykres przebiegu < 480 px: nazwa pasa nad pasem.
- **Nie używać samego `100vh` na elementach przyklejonych do wysokości ekranu — `100dvh`.**
- **iPad Fryderyka = 1180×820 (~1180×700 z paskiem Safari) — testować tym rozmiarem wprost**;
  „iPad landscape” z Playwrighta to 944×656. Dynamicznego paska Safari Chromium nie odtworzy —
  ostateczny test to iPad.
- Szerokości mierzyć, nie oceniać okiem; **zmieniając krój albo napisy, zmierzyć od nowa**.
- **Każdą nową kontrolę sondy sprawdzić najpierw na znanym błędzie** (mutacja).

## 5a. Okno „Athlete’s profile”

**Pole w lewym dolnym rogu:** awatar, imię i nazwisko, pod nimi „Athlete’s profile” (po angielsku,
wybór Fryderyka), strzałka ›. **Widoczne zawsze** — na ≤ 1000 px jako sam awatar po prawej paska
(logo znika do 480 px). Otwiera **natywny `<dialog>` + `showModal()`** (`#tp-profil`) na środku,
strona widoczna w tle; zamyka ×, Esc, tło; strona pod spodem nie przewija się i nie skacze.
**Góra okna:** awatar (przycisk powiększenia) + imię i nazwisko + „Edit”, pod imieniem płeć. Pod spodem
trzy kafle sekcji. **Sekcji nie dokładać z własnej inicjatywy — każdą zamawia Fryderyk.**
**Żadnych grup ani obserwujących.**

**Zasada widoku sekcji (obowiązuje dla każdej sekcji):** dotknięcie otwiera widok w **TYM SAMYM
oknie** z ‹, tytułem, × i stopką Anuluj / Zapisz. „Zapisz” wyłączone bez zmian; Anuluj, ‹, Esc wracają
bez zapisu; tło przy niezapisanych zmianach NIE zamyka. Mechanizm: rejestr `sekcje` w `app.js`
(`{ tytul, form, otworz(), zmienione(), fokus() }`), `data-widok-okna="<id>"`, „Zapisz” przepina się
atrybutem `form`. **Nowa sekcja = wpis w rejestrze + formularz + reguła CSS; nie pisać drugiego okna.**
Widoki-dzieci (`rodzic`) wracają do rodzica i zachowują jego niezapisane pola. `P.zapisz()` **scala**
(sekcja podaje tylko swoje pola). Kafel/wiersz sekcji **bez podpisu z danymi** (13.11, „nie chcę tego”).

**Zapis profilu:** `localStorage` (`k2.profil`); okno tego nie ogłasza, stopka mówi tylko o błędzie
(„Nie udało się zapisać na stałe”). Druga karta przełącza się sama (`storage`). Inne urządzenia
widzą wartości domyślne — **bazę w chmurze robimy, gdy zakładka profilu będzie skończona w całości**.

### Edycja profilu
- „Edit”: jasnoszara pigułka z **własną kredką** (inline SVG), tuż za tytułem. **Bez obwódek i owali**:
  fokus po otwarciu i po powrocie stoi na samym oknie (`tabindex="-1"`, bez obrysu); „Edit” z klawiatury
  = ten sam szary co po najechaniu (`#E3E8EF`).
- Przełącza TO SAMO okno (`data-widok-okna="edycja"`): ‹, „Edytuj profil”, ×.
- Imię i nazwisko: osobne pola, **30 znaków** z licznikiem; litery każdego alfabetu + spacja, myślnik,
  apostrof; puste / z cyframi — komunikat, brak zapisu.
- **Płeć: Mężczyzna · Kobieta · Niezdefiniowana** — wszystkie zawsze widoczne na stałych miejscach,
  wybrana ciemna i `scale(1.12)`, ta sama grubość pisma (wybór niczego nie przesuwa). Rola dziś: BMI
  13–18 lat. Pod imieniem w profilu „Mężczyzna” / „Kobieta” / **„Płeć niezdefiniowana”**.
- **Jedno „Zapisz” zapisuje wszystko naraz**; × zamyka okno.
- Awatar w edycji zostaje; inicjały zmieniają się na żywo, reszta strony po zapisie.
- **Jedno źródło `wspolne/profil.js`**; miejsca z imieniem mają `data-profil="imie|nazwisko|pelne|inicjaly|plec"`.
  **Nowe miejsce z imieniem = ten sam atrybut.**
- Nagłówek to siatka; ≤ 480 px imię, płeć, „Edit” linię niżej, × przypięty. Imię łamie się tylko między
  wyrazami albo na myślniku.

### Zdjęcie profilowe
- **SAMA KREDKA** obok awatara: `#AEB6C3`, po najechaniu `#7E8898`; **zero tła, ramki, cienia, obrysu
  w każdym stanie** (`:focus-visible` zmienia tylko kolor); ciemniejsza, póki okienko otwarte.
- Kredka otwiera okienko z jedną pozycją „Wybierz zdjęcie” (`<input type="file" accept="image/*">`);
  nie wychodzi poza okno; **Esc zamyka najpierw samo okienko**.
- **Podgląd od razu, strona dopiero po „Zapisz”**; Anuluj porzuca zdjęcie.
- „Usuń profilowe” tylko, gdy jest co usuwać; **najpierw pyta** („Usunąć zdjęcie profilowe?”, Nie /
  czerwone Tak, usuń; Nie, Esc, obok = Nie; fokus na okienku); efekt też dopiero po „Zapisz”.
- Obróbka: kwadrat **ze środka**, 1024×1024 (mniejszego nie powiększamy), JPEG 0,86, PNG na białym,
  zapora 1,1 MB. Nie-obraz → komunikat. Inicjały zostają w tekście awatara, zdjęcie jako tło.
  Zapis `k2.profil.zdjecie` (data URL / `null`).

### Powiększenie awatara
`<dialog id="tp-lupa">`; zamyka dotknięcie poza kółkiem **liczone po okręgu**, dotknięcie kółka nic
nie robi; Esc zamyka samo powiększenie. Kursor `zoom-in`. Tylko w widoku profilu.

### Data urodzenia
- Dzień · Miesiąc (lista z nazwami) · Rok. Pusta dozwolona (`null`), niepełna nie.
- Data musi istnieć, rok ≥ 1900, nie z przyszłości. **Błąd dopiero po wyjściu z trzech pól**, znika
  na żywo. „Zapisz” z błędem nie zapisuje i stawia fokus.
- Wiek obok etykiety (odmiana rok/lata/lat). `P.wiek()` — pod przyszłą zakładkę treningową.
- **Żadnej domyślnej daty urodzenia w repo** (repo publiczne). Kolumny `minmax()` z najdłuższego napisu.

### Kafle sekcji (5.12.2026) — zastąpiły listę wierszy
- **Trzy kafle w JEDNYM rzędzie na każdej szerokości:** Budowa ciała · Strefy treningowe · Sprzęt.
  Nazwa na górze, rysunek na resztę; kafle do dołu okna.
- Rysunki: własne SVG w stylu Phosphor, rozbite na części. **Żywe pole** (`.zyje`) przy kursorze i fokusie:
  pajacyk, wskazówka, kręcące się koła; **po zjechaniu ruch kończy takt, nie urywa się**. Dotyk
  i `prefers-reduced-motion`: bez ruchu. Klasa `tp-sekcja` zostaje (po niej otwieranie).

### Sprzęt (5–6.12.2026)
Research i limity: `docs/sprzet-research.md`. Wersje B Serwis i C Schemat usunięte (`93ed66b`).
- **Zakładki A · B · C** (ARIA). **Litery A/B/C z klawiatury** przełączają (małe i wielkie), ale nie
  z Ctrl/⌘/Alt, nie w polu tekstowym, nie przy otwartym okienku nad oknem, nie poza Sprzętem; nasłuch
  podpięty RAZ. Wybór pamiętany do przeładowania. **Nowa zakładka zaczyna od góry okna.**
- **A · Garaż:** karuzela (scroll-snap, strzałki tylko przy kursorze, kropki). Karta: z lewej pigułka
  rodzaju, **pod nią data „Od …”**; **„Usuń rower” w prawym górnym rogu**, działa tylko w aktywnej
  karcie, wąsko skrót „Usuń”.
  - **„Dodaj rower” — CZYNNE od 6.12.2026** (trzecia runda): otwiera kreator jako **„Nowy rower”** (pusta
    nazwa z podpowiedzią, Szosa, „Zapisz” od razu czynne). **Limit 6 rowerów** (`S.MAKS_ROWEROW`): szósty
    → karta z kłódką i „Najwyżej 6 rowerów”, `aria-disabled`. „Anuluj” z nowego roweru wraca na kartę Dodaj.
  - **NIE COFAĆ (Anuluj wracało na pierwszy rower):** schowany widok zeruje `scrollLeft` toru, a przeglądarka
    zgłasza to jak przewinięcie palcem → wybór skakał na rower 0. Straż `if (!tor.clientWidth) return`
    w obsłudze przewijania + flaga `naDodaj`. Ten sam błąd miało „Dostosuj → Anuluj”.
  - „Usuń rower” **pyta** (`#tp-pyt-rower`), potem pasek z „Cofnij” (6 s) na to samo miejsce.
  - **NIE COFAĆ (czerwony „Usuń” po „Nie”):** klasa `.cisza` przy `pointerdown`, reguła
    `:not(.cisza):hover`, zdejmowana dopiero prawdziwym ruchem myszy; fokus wraca na przycisk tylko po
    odpowiedzi z klawiatury.
  - **NIE COFAĆ (kółko/gładzik nad kartami nie przewijał okna):** `.sp-a-tor` ma `overflow-y: hidden`
    i nie-pasywny nasłuch `wheel` (oś raz na gest; pion → okno, poziom → karuzela). **Nie usuwać
    argumentem „w Chromium działa i bez niego”** — Chromium błędu nie odtwarza.
  - **NIE COFAĆ:** blokada `jedzieDo` (karuzela przełączała rower dwa razy).
- **B · Części:** podzakładki rowerów (`.tp-podzakladki`), %, pasek, podpis, „Wymieniono” / „Cofnij”.
  **Wybrany rower wspólny dla A i B.** Bez rowerów: w A samo okienko (bez kropek i „Usuń”), w B „—”
  i „Brak rowerów”.
- **C · Wyposażenie:** trenażer i kask. **Garmin i pas tętna NIE tutaj** (→ Connectors); kreska
  licznika na rysunku roweru to rysunek.
- **KAŻDE OKNO ZAPISUJE TO, CO W NIM ZMIENIONO (6.12.2026).** Kreator zapisuje nazwę, tryb i wygląd od
  razu po swoim „Zapisz” (a nowy rower — dopisuje). Garaż i Części trzymają usunięcia i „Wymieniono”
  w kopii roboczej: stopka mówi „Niezapisane zmiany”, „Zapisz” Sprzętu je utrwala, „Anuluj” porzuca.
  „Cofnij” w pasku cofa i zdejmuje znacznik. Komunikat „Dodano rower · X” jest **bez „Cofnij”** — nowy
  rower jest już zapisany, cofnięcie robi się przez „Usuń rower”.
- **Zapis `k2.rowery` w wersji 2:** `{wersja:2, rowery (nakładki), dodane, usuniete, wymiany}`. Każde pole
  sprawdzane osobno (zły identyfikator, duplikat, zły typ → pomijane, pola nowego roweru do domyślnych).
  Zapis z wersji 1 nadal działa. **Limit przy wczytaniu to 12, nie 6** — Garaż pilnuje szóstki na kopii
  roboczej, a scenariusz „usuń (niezapisane) → dodaj nowy → Anuluj” daje w zapisie siedem; ucięcie przy
  wczytaniu skasowałoby zapisany rower.
- **Pasek rowerów w B przy więcej niż dwóch** (`data-wiele`) przewija się w poziomie, pełne nazwy,
  wybrany staje na widoku.
- **Zużycie:** część w km = przebieg roweru − przebieg przy montażu (`odKm`); czasowa — od daty montażu.
  Wkrótce od 80% (`S.PROG_WKROTCE`), do wymiany od 100%. Limity w `S.CZESCI` ze źródłami; **klocki,
  owijka, kalibracja to wartości robocze do poprawy przez Fryderyka**.
- Prawdziwe ze Stravy: nazwy, przebiegi, jazdy, czas, masy. Przykładowe: zużycie, ustawienie, kask.
  **TREK INDOOR ma na Stravie 7,0 kg — do sprawdzenia z Fryderykiem.** Kask ma własny rysunek.

### Kreator roweru — „Dostosuj rower” (6.12.2026)
Projekt: `docs/kreator-roweru.md` (§6: trenażer, rower smart, Dodaj rower).
- **Wejście:** rysunek aktywnej karty w Garażu jest przyciskiem z pigułką **„Dostosuj”** — na każdym rowerze,
  także trenażerze i smart. „Dodaj rower” otwiera ten sam kreator jako „Nowy rower”.
- **DWA TRYBY: Szosa · Trenażer** (6.12.2026, poprawka trzeciej rundy — **decyzja Fryderyka: zakładka
  „Rower smart” wypadła**). Z pięciu rowerów smart został **Moduł** i stoi jako **szósty kafelek w zakładce
  Trenażer** z ciemną plakietką „Smart bike” (ikona ekranu). W danych dalej `rodzaj: 'trenazer'` +
  `wyglad.tryb: 'smart'` (`S.typRoweru` → smart), więc rysunek, części i opis bez zmian. Zakładki: szosa
  **Rama · Koła · Kolor**, trenażer **Trenażer · Rama · Koło · Kolor**, Moduł **Trenażer · Kolor** —
  customizacja ograniczona, bo rama i koło są częścią gotowego roweru. Wybór Modułu / trenażera przebudowuje
  zakładki. Przełącznik trybów **nie rusza `wyglad.tryb`**: Szosa → Trenażer pamięta, czy był Moduł.
  Zapisane Grzbiet, Łuk, Wiatrak, Studio → Moduł (`normujWyglad`).
  - **5 trenażerów** (`S.TRENAZERY`, `wyglad.trenazer`): Kolumna (Wahoo KICKR), Skrzydło (Tacx NEO 2T),
    Szkielet (Elite Suito, litera A), Zamach (Zwift Hub / JetBlack Volt), Kołyska (rocker plate).
  - **Moduł** (`S.SMARTY` = jeden wpis, `wyglad.smart: 'modul'`, wzór: Zwift Ride) zastępuje trenażer, ramę
    i koła — zostaje kolor i napis. `data-w` kafelka: `smart-modul` (nie zderza się z trenażerami).
  - **NA TRENAŻERZE TYLKO PRZEDNIE KOŁO** (decyzja Fryderyka): tylne zdjęte, zakładka „Koło”, 9 zestawów
    bez Czasówki (tył-dysk nie istnieje); zapisana Czasówka rysuje się tam jak Trzy ramiona.
  - **Przeskok między trybami nie jest zmianą** (`WIDAC`): zapisuje się i porównuje tylko to, co widać
    w bieżącym trybie, reszta wraca z otwarcia. Szosa → Trenażer → Szosa = brak „Niezapisanych zmian”.
- **Widok-dziecko Sprzętu** (`sekcje.rower`, rodzic `sprzet`); okno rośnie do 1100 × 860. Po powrocie Garaż
  ma tę samą kopię roboczą, rower, zakładkę **i przewinięcie** (`przewRodzica` w `pokazWidok`; wcześniej Garaż
  przejmował przewinięcie kreatora — po „Dodaj rower” karta stała z ukrytą górą). Straż przewijania kreatora
  milknie, gdy kreator jest schowany — inaczej szybkie „Anuluj” po dotknięciu kafelka cofało Garaż. Fokus: dotyk → ‹ (bez klawiatury ekranowej), kursor → nazwa.
- **Układ:** na górze przełącznik trybów. **Scena** = nazwa + duży rysunek + trzy
  pigułki (model · koła · kolor; dotknięcie przełącza zakładkę i stawia zakładki na widoku, tuż pod sceną).
  Scena **przyklejona**: szeroko lewa kolumna, wąsko nad opcjami. **Niski ekran wąsko (telefon) — ściśnięta,
  ale przyklejona**: bez podglądu wybór barwy jest na ślepo. Szeroko i nisko — przewija się (byłaby wyższa
  niż okno). Opcje w `.tp-podzakladki` według trybu; przy czterech zakładkach wąsko — ikona nad napisem,
  a na niskim telefonie pigułki bez ikon (cztery nie mieściły się w jednym rzędzie na SE).
- **Katalog w `rower-wyglad.js`, kod widoku nie zna modeli z nazwy:** 10 ram (każda z inną sylwetką),
  10 zestawów kół, 20 barw + „Własny”, 10 wzorów z częściami, wykończenie Połysk · Mat · Metalik.
  **Każdy wzór pamięta swoje barwy do zamknięcia kreatora**, jednolity — swoją barwę.
- **Dwie czasówki (6.12, druga runda):** Pościg (TT, 700c) i Klinga (triathlon, bez tylnych widełek, bento,
  bidon między przedłużkami). **Kratownica wypadła** (najsłabsza — Fryderyk kazał jedną przerobić).
  Zapisana Kratownica → rama domyślna. Kokpit TT (`kokpitTT`) rysuje się **tylko** przy `st.kokpit`;
  sonda pilnuje, że żaden kokpit nie wchodzi w przednią oponę.
- **Napis na ramie:** `wyglad.napis` = `'auto'` (kontrast do barwy pod napisem) · `'brak'` · hex. W Kolorze
  osobny slot „Napis” z kafelkami Auto i Brak.
- **ZAPIS TYLKO PRZEZ „ZAPISZ” + OKIENKO** (nowy rower — bez okienka, nie ma czego stracić; opis w okienku
  mówi tryb: „Strzała na trenażerze Skrzydło”, „Smart bike Moduł”). Wybory zmieniają wyłącznie podgląd; stopka mówi „Niezapisane
  zmiany”. „Zapisz” otwiera `#tp-pyt-wyglad` (Teraz → Nowy, „Poprzedni wygląd przepadnie”); Nie, Esc,
  tło = nic się nie zapisuje. Pusta nazwa → błąd, bez okienka. ‹ / Anuluj / Esc porzucają szkic.
- **NIE COFAĆ — straż przewijania:** Safari na iPadzie podskakiwało widokiem „na górę” przy każdym
  dotknięciu (w Chromium nie do odtworzenia). Straż zapamiętuje `scrollTop` przy `pointerdown` w kreatorze
  i przywraca go przez **0,8 s** (zegar `performance.now()`, nie `Date.now` — sondy zamrażają ten drugi);
  palec, kółko, klawisz kasują straż. **Sonda przewijająca programowo po kliknięciu musi odczekać
  > 0,8 s**, inaczej straż cofnie jej przewinięcie. Do tego wybory aktualizują panel **w miejscu**
  (paleta, sloty, wykończenie bez przebudowy DOM), a przebudowa idzie na odłączonym węźle.
- **Nazwa — najważniejsza, część sceny, nie zakładka.** 1–30 znaków: litery, cyfry, spacja, `- ' . / & +`.
  Błąd po wyjściu z pola, **ale tylko gdy coś w nim wpisano** (samo kliknięcie obok nie „dotyka” pola);
  znika na żywo. **Ołówek w spoczynku, licznik w tym samym miejscu przy pisaniu. Czcionka z szerokości
  pola — domyślna nazwa mieści się w całości** (na iPadzie pionowo i na SE była ucięta). Nazwa stoi też na
  rurze dolnej rysunku, na żywo.
- **Losuj** w obrębie trybu (szosa: rama, koła; trenażer: + model, bez Czasówki; Moduł: sam kolor) i zawsze
  malowanie; nazwa zostaje. Podgląd od razu, Garaż dopiero po „Zapisz”.
- **Zapis `k2.rowery`** (nazwa, rodzaj, wygląd na rower) — wariant B: wybory, nie rysunek. Zepsuty zapis →
  wartości domyślne. **Rysunek roweru wszędzie z `S.svg` w `rower-wyglad.js`** (każdy z własnym `id`, bo
  `<defs>` na jednej stronie muszą mieć różne identyfikatory).
- **NIE COFAĆ — każda rura ramy ma własną maskę** (trzecia runda, 6.12.2026). Rury dzieliły jedną maskę,
  a cień i odblask przesuwały się o stały wektor: cień rury górnej przechodził przez podsiodłową, na rurach
  pionowych pas wyjeżdżał poza koniec rury — na jasnym lakierze rama wyglądała jak szklany szkielet z prętami
  w środku (zrzut Fryderyka IMG_0786). Teraz lakier pod maską TEJ rury, pasy prostopadle do niej.
- **NIE COFAĆ:** reguły CSS dla najwęższego ekranu stoją **na końcu sekcji** (wyżej bazowe je nadpisywały);
  kontener kreatora jest **nazwany** (`rk`), bo pole nazwy jest drugim kontenerem; `.rk-scena-w` daje
  **biały podkład** przyklejonej scenie (przez jej zaokrąglone rogi prześwitywały opcje).

### Budowa ciała
- Wzrost 100–250 cm, masa 20–300 kg, przecinek lub kropka, jedno miejsce po przecinku.
- **BMI i WHtR NIE są zapisywane** — liczone na żywo. **Żadnych wartości domyślnych w repo.**
- Braki wprost: „Wymaga wzrostu i masy ciała”, „Ocena wymaga daty urodzenia”, „Ocena wymaga podania
  płci”, „Ocena dla wieku 13–99 lat”.
- **Ocena = `wspolne/bmi.js`:** 13–19 lat WHO Growth Reference 2007 (tabela L/M/S maszynowo z pakietu
  `anthroplus`), od 19 lat i 1 mies. progi WHO dla dorosłych. **NIE POPRAWIAĆ TABELI RĘCZNIE i nie
  upraszczać wzoru.** Jedno źródło: **bez CDC i OLAF**, **bez osobnych progów 65+** — nie dodawać
  z własnej inicjatywy.
- Wygląd: duża liczba, pigułka **z ikoną i słowem (nigdy sama barwa)**, skala z czterema strefami,
  „Norma · WHO” i „Centyl” (13–19 lat). Liczby zawsze z jednym miejscem po przecinku.
- **Talia — opcjonalna** (40–200 cm). Z nią druga karta **WHtR**, `wspolne/talia.js`, **NICE NG246**:
  0,40–0,49 norma, 0,50–0,59 podwyższony, ≥ 0,60 wysoki, < 0,40 „Poza klasyfikacją”; dorośli tylko
  przy BMI < 35, młodzież bez warunku. **WHtR zaokrąglany do 0,01 przed oceną.**
- **Dziennik masy:** `masy: [{ d, kg }]`, **jeden pomiar na dzień**; „masa” = zawsze ostatni pomiar.
  W Budowie ciała pole-przycisk otwiera dziennik jako widok-dziecko. Zmiany robocze do wspólnego „Zapisz”.
  Układ A: nagłówek (liczba, data, różnica, „+ Dodaj”), zakres 3 mies. · 1 rok · Wszystko (domyślnie
  Wszystko), kafelki Zmiana / Min. / Maks., lista miesiącami od najnowszego. **Wykres:** oś pozioma = prawdziwy czas, **odcinki proste bez wygładzania**, **przerwa > 30 dni
  kropkowana i bez pola**, jedna barwa, wskazanie zmienia NAGŁÓWEK (nie dymek, bez przerysowania),
  **bez trendów i prognoz**. Arkusz pomiaru: dzień zajęty → „Zastąp”. **Usuwanie pomiaru bez pytania,
  z „Cofnij”** (6 s). `P.kg` zawsze z jednym miejscem. Format pola daty sprawdzić na iPadzie.

### Strefy treningowe
- Podzakładki Tętno · Moc: styl własny, pasek akcentu **szerokości napisu**, pozycja liczona
  `getBoundingClientRect` względem paska. **`.tp-podzakladki` to komponent na wszystkie przyszłe
  podzakładki w profilu.**
- **Każda podzakładka: PARAMETRY (zawsze na górze, zawsze te same) i STREFY.** Moc: pole **FTP** (+ W/kg
  z ostatniej masy), okienko **Moc progowa** tylko do odczytu (próg z bieżącej metody, `S.progAktualny`),
  przełącznik „Aktualizuj FTP z jazd”. Tętno: **Tętno maks.** i **Tętno spocz.** (skrót celowy). Co jest
  parametrem, mówi moduł (`S.PARAMETRY`); metoda pokazuje tylko pola, których nie ma w parametrach.
- **„Ustaw jako FTP”** przepisuje wyliczony próg do FTP, potem zmienia się w „↺ Cofnij”. Przycisk
  niewidoczny **zajmuje miejsce** (`visibility: hidden`). **Strona nigdy nie zmienia FTP sama.**
- Przełącznik „Licz strefy automatycznie” (`role="switch"`, kolor akcentu). Wyłączony = strefy własne;
  **skrajne granice to stałe okienka „0” i „∞”** (nieedytowalne, szare, kursor niedostępne). „Do”
  strefy i „od” następnej to jedna granica. „Dostosuj ręcznie” przenosi wyliczone do własnych
  (Friel 7 → 5). Lista stref jedna dla obu trybów; pasek koloru przy krawędzi, nie kolorowy znaczek.
- **Tętno** (`strefy-tetna.js`): % maks., Karvonen, Friel (7), Coggan (5). **Bez daty urodzenia i bez
  wzoru na HRmax.** Wartość **równa progowi idzie do wyższej strefy** (sufit). Podpisy procentowe
  liczone z progów, nie wpisane.
- **Moc** (`strefy-mocy.js`): **Coggan, 7 poziomów** (Z7 = „Sprint”); metody FTP · 20 min (0,95) ·
  rampa (0,75 × minuta) · CP z dwóch wysiłków. **Równa progowi zostaje w niższej strefie (floor) —
  celowo inaczej niż tętno**, każda reguła idzie za swoim źródłem. Liczby całkowite, próg do pełnego
  wata. Rampa bursztynowa (tętno czerwona).
- Zakresy: tętno maks. 120–240, spocz. 30–100, progowe 100–230, własne 40–250; FTP 50–700, 20 min
  50–750, minuta 50–950, własne 10–1500 W (dobrane tak, żeby test nigdy nie dał progu spoza 30–750);
  CP: krótszy 2–10 min, dłuższy 8–40, **różnica ≥ 5 min**, krótszy z wyższą mocą. Tytuł kafelka metody
  zawsze w jednej linii.
- **JEDEN kalkulator `kalkulatorStref()` dla obu zakładek. Nowa metoda = wpis w module, nie kod
  w `app.js`.** „Zapisz” zapisuje tylko zakładki ze zmianami; błąd w drugiej przełącza na nią.
- Zapis = wyłącznie dane wejściowe (`strefyTetna`, `strefyMocy`). Zepsuty wpis stref → „nieustawione”,
  reszta profilu zostaje.
- **„Aktualizuj FTP z jazd” dziś nic nie robi.** Zamiar: po podłączeniu jazd z mocą, przy `ftpAuto`,
  aktualizacja jak w Zwifcie; metodę ustalić wtedy z Fryderykiem. Przy wyłączonym — nigdy.

### Reszta okna profilu
Tylko dane zdrowotne i fizyczne o nim, **nie analizy treningów**. Pomysły: `docs/profil-pomysly.md` —
nic nie jest decyzją. **Danych zdrowotnych nigdy do repo** (publiczne).

## 5b. NA CZYM STANĘLIŚMY — 6.12.2026

- **Zrobione:** okno profilu — edycja, zdjęcie, data, Budowa ciała (BMI, WHtR, dziennik masy), Strefy
  (Tętno, Moc), trzy kafle, Sprzęt A · B · C, **kreator roweru** (6.12: rama, koła, kolor, nazwa;
  druga runda: dwie czasówki, napis, zapis z potwierdzeniem, straż przewijania; trzecia runda: rama bez
  prześwitu, 5 trenażerów, **„Dodaj rower” czynne**, „Zapisz” Sprzętu; poprawka: zakładka „Rower smart”
  wypadła, Moduł jest kafelkiem Trenażera, strzałka w lewo z „Dodaj rower” — patrz niżej).
- **Następny krok w Sprzęcie:** Fryderyk uznał profil za domknięty („ostatnia zmiana póki co w profilu”).
  Czeka tylko potwierdzenie strzałki na Macu.
- **NIE COFAĆ — strzałki Garażu** (`sprzet-widok.js`): na Macu ‹ z karty „Dodaj rower” wymagała dwóch kliknięć
  (w Chromium nie do odtworzenia). Teraz: cel przewinięcia liczony tak jak przyciąganie CSS (`scroll-padding`,
  skrajne karty do krawędzi), przyciąganie wyłączone na czas jazdy i włączane po dojeździe, kółko/inercja
  gładzika przez 0,6 s po kliknięciu ignorowane, a strzałka liczy krok od karty, DO której już jedzie
  (`tu()`), nie od tej pod środkiem toru.
  **Sonda tego NIE pilnuje:** mutacje (bez ciszy kółka, krok od najbliższej karty) przechodzą w Chromium, bo tam
  błąd nie występuje. Jedyny dowód to Mac Fryderyka.
- **Do sprawdzenia na iPadzie:** czy kreator dalej skacze na górę (straż sprawdzona tylko w Chromium);
  przewijanie kółkiem nad kartami; format pola daty w dzienniku.
- **Otwarte pytania:** „Moc progowa” — okienko z wyliczonym progiem (jest) czy drugie pole do wpisania?
  TREK INDOOR 7,0 kg?
- **Kierunki zaproponowane 5.12 (wybór jego):** 1) prawdziwe jazdy z `Kolarstwo/surowe/` (moja
  rekomendacja); 2) zapis w chmurze; 3) strefy / TSS / forma z jazd; 4) automat FTP; 5) kolejne
  sekcje profilu; 6) AI na koniec.
- **Ryzyko nazwać wprost:** budowanie strony wypierające trening (stara strona, §9).

## 6. Otwarte, nierozstrzygnięte

- **Prawdziwe dane** — strona stoi na przykładowych. Pełne dane jazd: repo `Kolarstwo`, `surowe/`
  (format w `surowe/README.md`), tam, bo tam są klucze Stravy. **Na stronie nic się nie zmienia** —
  najpierw zebrać dane, AI na koniec.
- **AI** — propozycja (Cloudflare Worker + Claude, „kod liczy, model interpretuje”), nie decyzja.

## 6a. SPRAWDZANIE PROPORCJONALNE DO ZMIANY (6.12.2026)

- Zmiana w jednej sekcji → sonda tej sekcji + najechanie, „bez notatek”, kafle + mutacje tylko dla
  NOWYCH kontroli.
- Pełna regresja `testy/wszystko.sh` → tylko przy zmianie wspólnej (rama, `web.css`, reguły ogólne
  w `style.css`, czcionki, `app.js` poza rejestrem jednej sekcji) i przed większym wydaniem.
- **Mutacje obowiązkowe dla każdej nowej kontroli.**
- **SKRÓCONE SPRAWDZANIE — decyzja Fryderyka z 6.12.2026** („1,5 h na jedno okienko to sporo”; wybrał
  skrót pod warunkiem tej samej dokładności strony). Obowiązuje od następnej zmiany:
  - **Mutacje: 5–6, nie wszystkie** — przy najbardziej ryzykownych kontrolach (zapis danych, usuwanie,
    utrata pracy), reszta losowo. Mutacje sprawdzają testy, nie stronę (23 z 23 z 6.12 nie znalazły
    żadnego błędu strony). Puszczać w tle, równolegle z pisaniem dokumentacji.
  - **Przegląd szerokości: okolice progów** (±30 px wokół każdego `@container`/`@media`, który zmiana
    dotyka, plus 320, iPad 1180, 1400), nie wszystkie 109 szerokości. Oba prawdziwe błędy z 6.12
    siedziały przy progach.
  - **Nigdy dwie ciężkie sondy naraz** — obciążenie daje fałszywe porażki i powtórki.
  - **Zrzuty ekranu ZOSTAJĄ** — złapały błąd, którego nie złapała żadna sonda (przewinięty Garaż).
- **„Szukanie błędów bez zmian”** — raz na jakiś czas Fryderyk poprosi wprost o przegląd bez zmieniania
  czegokolwiek. **Zakres: tylko to, co mogło się zmienić od OSTATNIEGO PRZEGLĄDU** (poprawka Fryderyka
  z 6.12.2026) — `git diff <commit ostatniego przeglądu>..HEAD` mówi, które pliki i sekcje; do tego
  wszystko, co od nich zależy (wspólne pliki → cała strona). W tym zakresie pełna dokładność: wszystkie
  urządzenia, wszystkie szerokości, zrzuty na iPadzie i telefonie, przejście ręczne. **Nic nie
  poprawiać** — lista znalezisk z priorytetem i jedno pytanie, od czego zacząć. Po przeglądzie zapisać
  tu jego commit i datę, żeby następny wiedział, skąd liczyć.
  - Ostatni przegląd: jeszcze żadnego (pierwszy liczy od początku projektu).

## 7. Praca między urządzeniami

Jedyna wspólna pamięć to GitHub. **Każdą zmianę kończyć wysłaniem na GitHuba**, decyzje dopisywać tutaj.
