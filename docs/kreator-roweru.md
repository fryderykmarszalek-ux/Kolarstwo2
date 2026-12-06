# Kreator roweru — projekt interfejsu (6.12.2026)

Zamówienie Fryderyka: dostosowanie rowerów z edycją. Wyraźny podział na rowery **zwykłe (szosa)**
i **stacjonarne (trenażer)**; zaczynamy od szosy. Cztery części: **model ramy** (10, różne
geometrie, inspirowane najwyższą półką), **koła** (ile trzeba, wszechstronne i unikatowe), **kolor**
(jednolity z paletą LUB wzór z kolorami do wyboru dla każdej jego części) i — najważniejsza —
**nazwa**. Trenażer w następnym kroku. „Dodaj rower” zostaje nieczynne.

Projekt najpierw, kod potem. Ten plik jest projektem; `CLAUDE.md` §5a trzyma z niego decyzje.

## 1. Gdzie to żyje

- **Wejście:** na aktywnej karcie w Garażu rysunek roweru jest przyciskiem, a w jego prawym dolnym
  rogu stoi pigułka **„Dostosuj”** z pędzlem. Ten sam wzorzec co „Edit” w profilu: wejście do edycji
  stoi przy rzeczy, którą edytuje. Na karcie trenażera pigułka jest nieczynna, dopóki nie powstanie
  kreator trenażera.
- **Widok-dziecko Sprzętu w TYM SAMYM oknie** (zasada widoku sekcji, `CLAUDE.md` §5a): ‹ wraca do
  Garażu, × zamyka, stopka Anuluj / Zapisz, tło przy niezapisanych zmianach nie zamyka. Garaż po
  powrocie zostaje taki, jaki był (kopia robocza, wybrany rower, przewinięcie).
- **Okno rośnie** dla tego widoku: do 1100 × 860 px (na iPadzie prawie cały ekran). Kreator to
  „studio” — rysunek musi być duży, inaczej zmiana koła z 50 na 65 mm jest niewidoczna.

## 2. Układ

```
iPad / szeroko (kontener ≥ 760 px)                 telefon (wąsko)
┌──────────────────────────────────────────────┐   ┌──────────────────────┐
│ ‹  Dostosuj rower                          × │   │ ‹ Dostosuj rower   × │
├──────────────────────┬───────────────────────┤   ├──────────────────────┤
│ [🛣 Szosa][⚡ Trenażer]│ Rama · Koła · Kolor   │   │[🛣 Szosa][⚡Trenażer] │
│ ┌──────────────────┐ │───────────────────────│   │┌────────────────────┐│
│ │ NAZWA ROWERU  ✎  │ │ ┌──────┐ ┌──────┐     │   ││ NAZWA ROWERU  ✎ 🎲 ││ ← scena przyklejona
│ │            🎲    │ │ │ rama │ │ rama │     │   ││   [ duży rysunek ] ││   do góry przy
│ │  [ DUŻY RYSUNEK ]│ │ └──────┘ └──────┘     │   ││ Strzała·Aero 65·…  ││   przewijaniu
│ │                  │ │ ┌──────┐ ┌──────┐     │   │└────────────────────┘│
│ │ Strzała · Aero 65│ │ │ rama │ │ rama │ …   │   │ Rama · Koła · Kolor  │
│ │ · Gwiazdy        │ │ └──────┘ └──────┘     │   │ ┌─────┐ ┌─────┐      │
│ └──────────────────┘ │                       │   │ │rama │ │rama │ …    │
│   (przyklejona)      │   (przewija się)      │   │ └─────┘ └─────┘      │
├──────────────────────┴───────────────────────┤   ├──────────────────────┤
│                            Anuluj   [Zapisz] │   │  Anuluj    [Zapisz]  │
└──────────────────────────────────────────────┘   └──────────────────────┘
```

- **Podział szosa / trenażer na samej górze**, dużym przełącznikiem z ikonami (te same ikony
  i barwy co pigułki rodzaju na kartach: droga turkus, błyskawica fiolet). Trenażer na razie
  nieczynny (kłódka, kursor „niedostępne”) — po zbudowaniu kreatora trenażera zostanie wpięty tutaj.
- **Scena** = to, co budujesz, zawsze na widoku. Przy przewijaniu opcji stoi przyklejona do góry
  (szeroko: lewa kolumna; wąsko: pas nad opcjami). Tło sceny lekko barwi się kolorem ramy.
- **Nazwa jest częścią sceny, nie zakładką** — „najważniejsze”, więc nie można jej schować. Duże
  pole stylizowane na nagłówek; w spoczynku ołówek, przy pisaniu w tym samym miejscu licznik `12/30`.
  Wielkość pisma liczy się z szerokości pola, więc domyślna nazwa zawsze mieści się w całości.
  **Nazwa pisze się też na rurze dolnej roweru** — na żywo, w kolorze kontrastującym z ramą.
- **Telefon (niski ekran):** scena zostaje przyklejona, ale ściśnięta (mniejszy rysunek, etykieta
  schowana) — inaczej przy wybieraniu barw rower znika z widoku.
- Pod rysunkiem trzy pigułki podsumowania: model · koła · kolor. Dotknięcie pigułki przełącza na jej
  zakładkę.
- 🎲 **Losuj** w rogu sceny: losowa rama, koła i malowanie (nazwa zostaje). Dla zabawy i dla
  inspiracji — każde losowanie da się cofnąć Anuluj.
- **Opcje w trzech podzakładkach** — komponent `.tp-podzakladki`, ten sam co Tętno · Moc
  (`CLAUDE.md` §5a: następne podzakładki w profilu = ten komponent).

## 3. Zakładki opcji

### Rama — 10 modeli
Siatka kart (2 kolumny; 3 na bardzo szerokim panelu). Karta: **miniatura TWOJEGO roweru z tą ramą**
(twoje koła, twoje malowanie — widać od razu, jak będzie wyglądał), nazwa, jedno słowo charakteru.
Wybrana: obrys w akcencie + ptaszek, jak kafelki metod w Strefach.

Każdy model ma inną sylwetkę, którą widać z boku — nie tylko inne liczby:

| Model | Charakter | Inspiracja (najwyższa półka) | Co go wyróżnia na rysunku |
|---|---|---|---|
| **Strzała** | Aero | Cervélo S5, Specialized Venge | głębokie rury, wycięcie rury podsiodłowej wokół koła, opuszczone tylne widełki, mostek w kształcie V |
| **Piórko** | Lekkość | Specialized Aethos, Trek Émonda | najcieńsze rury, klasyczne widełki do górnej rury, mostek na podkładkach |
| **Klasyk** | Klasyka | Colnago Master, ręcznie lutowana stal | **pozioma** górna rura, mufy, gięty widelec, mostek „wypust”, hamulce szczękowe |
| **Maraton** | Komfort | Specialized Roubaix, Trek Domane | wysoka główka z **amortyzatorem** (mieszek), nisko opuszczone widełki, wyprostowana pozycja |
| **Fala** | Design | Pinarello Dogma | **falisty** widelec i faliste tylne widełki |
| **Maszt** | Wyścig | Look 795, Time | **zintegrowany maszt** zamiast sztycy, z nasadką |
| **Igrek** | Futuryzm | Trek Y-Foil (1998) | **bez rury podsiodłowej**: jedna łukowa belka od główki do tylnej osi, siodło na maszcie z belki |
| **Pościg** | Czasówka | Cervélo P5, Specialized Shiv TT | rower do jazdy na czas: **kokpit TT** (podstawa z dźwigniami, podkładki pod przedramiona, przedłużki z zagięciem), niska główka, siodło wysunięte do przodu, opuszczone tylne widełki |
| **Klinga** | Triathlon | Cervélo P5X, Canyon Speedmax CFR | **bez tylnych widełek** (tył trzyma sama belka), **bento** na górnej rurze, **bidon między przedłużkami**, wyższy przód niż Pościg |
| **Taran** | Moc | Specialized Tarmac SL8, rowery sprinterów | **kanciaste**, najgrubsze rury, krótki tył, mostek bez podkładek |

### Koła — 10 zestawów
Karta: rysunek jednego koła (prawdziwa głębokość obręczy i liczba szprych), nazwa, materiał
i głębokość. Zestaw to przód + tył.

| Zestaw | Obręcz | Szprychy | Wyróżnik |
|---|---|---|---|
| Klasyk 32 | aluminium 18 mm, srebrna | 32, krzyżowane | **opony z jasną ścianką** (skinwall) |
| Lekkie 24 | aluminium 25 mm | 24 | codzienne, niskie |
| Wspinaczka 35 | karbon 35 mm | 21 | lekki karbon |
| Uniwersalne 50 | karbon 50 mm | 24 | złoty środek |
| Aero 65 | karbon 65 mm | 20 | |
| Głębokie 85 | karbon 85 mm | 18 | |
| Fala 58 | karbon 52–62 mm | 24 | **falista** krawędź obręczy |
| Pięć ramion | karbon | 5 ramion | jak koła torowe |
| Trzy ramiona | karbon | 3 ramiona | |
| Czasówka | przód 3 ramiona, tył **dysk** | — | pełny dysk z tyłu |

Na obręczach karbonowych stoją naklejki w kolorze akcentu malowania.

### Kolor
Na górze przełącznik **Jednolity · Wzór**.

- **Jednolity:** paleta 20 barw w rzędach rodzinami (neutralne, czerwienie, żółcie i zielenie,
  błękity, fiolety i róże) + **„Własny”** (systemowy wybór dowolnej barwy). Nad paletą nazwa wybranej
  barwy. Pod spodem **Wykończenie: Połysk · Mat · Metalik**.
- **Napis:** ostatni slot w „Kolorach” to **Napis** (nazwa na rurze dolnej). Paleta dostaje dwa kafelki
  z przodu: **Auto** (kontrast do barwy pod napisem, różdżka) i **Brak** (napis znika, znak zakazu). Wybór
  zostaje przy przejściu Jednolity ↔ Wzór i przy Losuj.
- **Wzór:** siatka 10 wzorów (próbka pokazana w twoich barwach) → pod spodem **„Kolory wzoru”**:
  pigułki części wzoru (np. „Rama” i „Gwiazdy”). Dotknięcie pigułki ją zaznacza, a paleta pod nią
  ustawia barwę tej części. Wykończenie działa też na wzory.

| Wzór | Części (barwy) |
|---|---|
| Gwiazdy | Rama · Gwiazdy |
| Trzy pasy | Pas 1 · Pas 2 · Pas 3 |
| Gradient | Przód · Tył |
| Podział | Przód · Tył (ostra skośna granica) |
| Groszki | Rama · Groszki (jak koszulka górska) |
| Meta | Pole 1 · Pole 2 (szachownica) |
| Błyskawice | Rama · Błyskawice |
| Moro | Tło · Plamy 1 · Plamy 2 |
| Tęcza | Rama (+ pasy mistrza świata w stałych barwach) |
| Karbon | Akcent (surowy splot karbonu + akcent) |

Każdy wzór startuje od gotowego zestawienia (trójkolorowe pasy, granat z żółtymi gwiazdami…),
a każdy wzór pamięta swoje barwy do zamknięcia kreatora — przeskok na inny wzór i z powrotem
niczego nie gubi.

## 4. Zachowanie

- **Podgląd od razu, Garaż dopiero po „Zapisz”** — ta sama zasada co zdjęcie profilowe. Stopka mówi
  **„Niezapisane zmiany”** (bursztynowa kropka), gdy podgląd różni się od zapisanego roweru.
- **„Zapisz” pyta** (okienko `#tp-pyt-wyglad`): obok siebie **Teraz → Nowy**, pod spodem ostrzeżenie
  „Poprzedni wygląd przepadnie” (albo „…nazwa…”, albo oba). Nie / Esc / tło — zostajesz w kreatorze,
  nic się nie zapisuje. Pusta lub błędna nazwa — błąd przy polu, okienko się nie otwiera.
- **Przewijanie stoi w miejscu** przy dotknięciu opcji (straż przewijania, `CLAUDE.md` §5a).
- Anuluj, ‹, Esc — powrót do Garażu bez zapisu. „Zapisz” wyłączone, dopóki nic się nie zmieniło.
- Nazwa: 1–30 znaków, litery, cyfry, spacja i `- ' . / & +`. Pusta → „Wpisz nazwę”; inne znaki →
  „Niedozwolony znak”. Błąd po wyjściu z pola (jeśli coś w nim wpisano), znika na żywo.
- Klawiatura: siatki wyboru to grupy radiowe (strzałki), zakładki — wzorzec ARIA.
- Ruch: zmiana ramy przenika rysunek, zmiana kół obraca koła raz. `prefers-reduced-motion` — bez ruchu.
- **Zapis:** `localStorage`, klucz `k2.rowery` — nazwa, rodzaj i wygląd dla każdego roweru. Usuwanie
  roweru i „Wymieniono” zostają w kopii roboczej (bez zmian względem 5.12). Błąd zapisu — stopka
  „Nie udało się zapisać na stałe”, jak w profilu.

## 5. Dane

```js
wyglad: {
  rama: 'strzala',                        // id z S.RAMY
  kola: 'aero65',                         // id z S.KOLA
  kolor: { wzor: 'jednolity' | 'gwiazdki' | …, barwy: ['#1B2A55', '#FFD21F'], wykonczenie: 'polysk' | 'mat' | 'metalik' },
  napis: 'auto' | 'brak' | '#RRGGBB'      // napis z nazwą na ramie
}
```
Wariant B: zapisujemy wybory, nie rysunek. Zapisana `rama: 'kratownica'` (model usunięty 6.12) →
rama domyślna. Rysunek liczy się z geometrii modelu, wybranych kół
i barw przy każdym wyświetleniu.
