# Kreator roweru — projekt interfejsu (6.12.2026)

Zamówienie Fryderyka: dostosowanie rowerów z edycją. Wyraźny podział na rowery **zwykłe (szosa)**
i **stacjonarne (trenażer)**; zaczynamy od szosy. Cztery części: **model ramy** (10, różne
geometrie, inspirowane najwyższą półką), **koła** (ile trzeba, wszechstronne i unikatowe), **kolor**
(jednolity z paletą LUB wzór z kolorami do wyboru dla każdej jego części) i — najważniejsza —
**nazwa**. Trenażer, rower smart i „Dodaj rower” — trzecia runda, §6 (tego samego dnia).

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

## 6. Trenażer, rower smart, „Dodaj rower” (6.12.2026, trzecia runda)

Zamówienie: trenażer „dokładnie jak szosa”, ale z zakładką wyboru modelu trenażera (kilka rodzajów, każdy
sensowny, bez fajerwerków); **koła na trenażerze = tylko przednie**. Do tego **rower smart** — gotowa maszyna
do jazdy wirtualnej, która zastępuje wybór trenażera, ramy i kół (ramy są z szosy, a rower smart to inna
bajka); kolor i napis zostają. Na końcu „Dodaj rower” — ma działać.

> **Zmiana decyzji tego samego dnia (Fryderyk):** tryb „Rower smart” wypadł. Zostały **dwa tryby — Szosa ·
> Trenażer** — a z pięciu rowerów smart tylko **Moduł**, jako szósty kafelek w zakładce Trenażer z plakietką
> „Smart bike”. Po wyborze Modułu zakładki to **Trenażer · Kolor** (rama i koło są częścią gotowego roweru).
> Poniżej zostaje pierwotny układ trzech trybów jako ślad decyzji; tabela §6.3 — z czterema modelami, które wypadły.

### 6.1 Rozmieszczenie (pierwotne — trzy tryby, nieaktualne)

```
┌────────────────────────────────────────────────────────────┐
│ [🛣 Szosa]   [⚡ Trenażer]   [▶ Rower smart]                │ ← jeden przełącznik, trzy tryby
├───────────────────────┬────────────────────────────────────┤
│  scena (bez zmian)    │ szosa:    Rama · Koła · Kolor        │
│  nazwa · rysunek ·    │ trenażer: Trenażer · Rama · Koło · Kolor │
│  pigułki jak zakładki │ smart:    Model · Kolor               │
└───────────────────────┴────────────────────────────────────┘
```

- **Trzy tryby w jednym przełączniku na górze, nie przełącznik w przełączniku.** Rower smart to osobna
  maszyna, nie „trenażer z dodatkiem” — więc stoi obok, jednym dotknięciem, bez zagnieżdżeń. W danych to
  wciąż rodzaj `trenazer` (fiolet, błyskawica na karcie w Garażu — jazda w domu), a tryb rozstrzyga
  `wyglad.tryb`.
- **Zakładki idą za trybem**, scena się nie zmienia. Pierwsza zakładka trybu to jego własny wybór
  (trenażer albo model) — po przełączeniu trybu staje się aktywna, żeby nowe opcje były od razu widać.
- **Pigułki pod rysunkiem = zakładki trybu**: trenażer · rama · koło · kolor, przy smart — model · kolor.
- **Losuj** losuje w obrębie trybu (trybu nie zmienia, nazwa i napis zostają).
- **Jeden wspólny obszar rysunku dla wszystkich trybów** — przełączenie nie skaluje roweru, a karty
  w Garażu porównują się w jednej skali.

### 6.2 Trenażer — 5 modeli (trenażery bezpośrednie: tylne koło zdjęte, rama na osi trenażera)

Sprzęt trenażera grafitowy, z jednym drobnym akcentem w barwie akcentu malowania (jak naklejki na
obręczach). Przednie koło stoi na **klocku poziomującym** (~28 mm, jak CycleOps Leveling Block) — poza
Kołyską, gdzie stoi na płycie.

| Model | Inspiracja | Co go wyróżnia na rysunku |
|---|---|---|
| **Kolumna** | Wahoo KICKR | pionowy korpus, koło zamachowe w obudowie za osią, długie składane nogi, uchwyt do noszenia |
| **Skrzydło** | Tacx NEO 2T | zamknięta obudowa w kształcie grotu, składane „skrzydło” nóg, pas wyścigowy na tylnym panelu |
| **Szkielet** | Elite Suito | wysoki, wąski stelaż, **koło zamachowe na górze** na pasku, wstawka z drewna bukowego, szeroki uchwyt |
| **Zamach** | Zwift Hub (licencja JetBlack Volt) | **odsłonięte koło zamachowe** ze szprychami — widać, co się kręci |
| **Kołyska** | płyty bujające (Velocity Rocker, KOM RPV2) | niski trenażer na **płycie pod całym rowerem**, płozy bujające pod spodem, kółka z tyłu, pasek przedniego koła |

- Zakładka **Koło**: kafelki pokazują **przednie** koło zestawu; „Czasówka” wypada (jej przód to te same trzy
  ramiona co „Trzy ramiona”). Zapisana „Czasówka” na trenażerze = zaznaczone „Trzy ramiona”.
- Kafelki trenażera: **twój rower w kadrze na tył** (trenażer i tylny trójkąt) — sam trenażer bez roweru nie
  mówi, jak to będzie wyglądało, a cały rower w małym kafelku chowa trenażer.

### 6.3 Rower smart — 5 modeli, został Moduł (malowanie na korpusie; regulacja z ustawienia zawodnika)

Siodło i kierownica stoją tam, gdzie każe `ustawienie` (wysokość siodła, cofnięcie, zasięg, różnica) —
rowery smart reguluje się pod zawodnika, więc rysunek też. Napis biegnie po głównej belce modelu.

| Model | Inspiracja | Co go wyróżnia na rysunku |
|---|---|---|
| **Grzbiet** | Wahoo KICKR Bike | szeroka „rura górna” jako kręgosłup, dwie nogi wysunięte do tyłu z kółkami, regulowane stopki, pas do koła zamachowego |
| **Łuk** | Tacx NEO Bike Plus | jeden łuk-skorupa od stopy do stopy, **bez widocznego koła zamachowego** (wirtualne), linia światła, ekranik na kierownicy |
| **Wiatrak** | Wattbike Pro/Trainer | **wentylator powietrzny** w klatce z przodu, długa niska belka |
| **Studio** | rowery studyjne (Stages SB20 — 23 kg koła zamachowego na pasku) | ciężkie koło zamachowe z przodu pod osłoną, stalowa kolumna, uchwyt na tablet |
| **Moduł** | Zwift Ride | **rama z dwóch trójkątów** jak w szosie, wpięta w trenażer z tyłu, przednia podpórka, klucz w ramie |

### 6.4 „Dodaj rower”

- Okienko na końcu karuzeli staje się czynne: dotknięcie (na aktywnym okienku) otwiera kreator z tytułem
  **„Nowy rower”**. Start: szosa, nazwa pusta (podpowiedź „Nazwa roweru”) — nazwa jest najważniejsza, więc
  nie wymyślamy jej za Fryderyka. Tryb wybiera się przełącznikiem na górze.
- Stopka od początku mówi „Niezapisane zmiany”, „Zapisz” czynne. Pusta nazwa → „Wpisz nazwę”. **Bez okienka
  „Teraz → Nowy”** — nie ma „teraz”, a dodanie niczego nie niszczy.
- Zapis → powrót do Garażu na kartę nowego roweru, pasek „Dodano rower · Nazwa”. Nowy rower: 0 km, 0 jazd,
  masa „—”, od dziś, części według trybu (szosa: łańcuch, kaseta, opony, klocki, owijka; trenażer: łańcuch,
  kaseta, stery, owijka; smart: owijka — rowery smart nie mają łańcucha ani kasety).
- **Najwyżej 6 rowerów** — potem okienko jest nieczynne z podpisem „Najwyżej 6 rowerów”.
- „Anuluj” z nowego roweru wraca na okienko „Dodaj rower”, nie na pierwszy rower (wyszło w sondzie: schowany
  Garaż zerował przewinięcie karuzeli i wybór skakał na rower 0).

### 6.5 Zapis — „każde okno zapisuje to, co w nim zmieniono”

- **Kreator** zapisuje rower, który buduje: wygląd, nazwę, rodzaj — a przy nowym rowerze cały rower.
  Od razu na stałe (`k2.rowery`).
- **Garaż** (usuwanie roweru, „Wymieniono”, „Skalibrowano”) — kopia robocza z „Cofnij”, a na stałe dopiero
  **„Zapisz” Sprzętu**, które od teraz działa: czynne przy zmianach, stopka „Niezapisane zmiany”, tło nie
  zamyka okna. Po zapisie powrót do profilu (jak w każdej sekcji).
- `k2.rowery` w wersji 2: `rowery` (nazwa, rodzaj, wygląd na rower — jak w wersji 1), `dodane` (całe nowe
  rowery), `usuniete` (identyfikatory rowerów z danych przykładowych), `wymiany` (data i przebieg montażu
  części). Wersja 1 czyta się bez zmian. Zepsuty wpis — pole po polu do wartości domyślnej, nigdy całość.
- **Wczytanie przyjmuje do 12 rowerów, nie 6.** Szóstki pilnuje Garaż na kopii roboczej. Scenariusz: usunięcie
  (niezapisane) → nowy rower (zapisany od razu) → „Anuluj” w Sprzęcie daje w zapisie siedem rowerów; ucięcie
  przy wczytaniu skasowałoby rower, który już był zapisany. Wtedy w Garażu stoi siedem, a „Dodaj rower” jest
  nieczynne, dopóki Fryderyk któregoś nie usunie.
- Przy więcej niż dwóch rowerach pasek rowerów w Częściach przewija się w poziomie (pełne nazwy, wybrany na widoku).

### 6.6 Dane

```js
wyglad: {
  rama, kola, kolor, napis,                 // jak w §5
  tryb: 'trenazer' | 'smart',               // tylko przy rodzaju „trenazer”; szosa go ignoruje, ale pamięta
  trenazer: 'kolumna' | 'skrzydlo' | 'szkielet' | 'zamach' | 'kolyska',
  smart: 'modul',                           // od zmiany decyzji jedyny; zapisane stare modele → Moduł
}
```
Rysunek wynika z rodzaju i trybu: szosa — rama i dwa koła; trenażer — rama, przednie koło, trenażer;
smart — sam model. Pole `naTrenazerze` z danych przykładowych przestaje rozstrzygać (rozstrzyga rodzaj).
