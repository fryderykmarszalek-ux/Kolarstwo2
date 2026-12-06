# Historia — Kolarstwo 2

Pełny zapis `CLAUDE.md` z 6.12.2026, przed odchudzeniem: przyczyny błędów, wyniki sond, liczby kontroli,
mutacje, „co było wcześniej”. **Obowiązujące decyzje i zakazy są w `CLAUDE.md`** — ten plik ich nie
zastępuje, tylko tłumaczy, skąd się wzięły. Numery sekcji są te same co w `CLAUDE.md`.

Nowe wpisy: decyzja krótko do `CLAUDE.md`, przebieg (co się zepsuło, jak sprawdzone, ile kontroli) tutaj,
na końcu, z datą.

---


Plik czytany automatycznie przy starcie każdej sesji w tym repo. Ma jedno zadanie:
żeby nowa sesja, na dowolnym urządzeniu, nie cofnęła decyzji, które już zapadły.

Stara strona to osobne repo `Kolarstwo` (https://fryderykmarszalek-ux.github.io/Kolarstwo/).
Jej `CLAUDE.md` §2 opisuje, jak pracować z Fryderykiem — czytać. Skrót: nie programuje
(każde pojęcie tłumaczyć), 16 lat i umysł matematyczny, **chce krytyki bez łagodzenia**,
po polsku i kolokwialnie, **jedno pytanie na raz**, pracuje na iPadzie i telefonie.

**Na końcu KAŻDEJ wiadomości link do strony:** https://fryderykmarszalek-ux.github.io/Kolarstwo2/
(prośba Fryderyka z 11.11.2026).

---

## 1. Co to jest i po co

Ta sama idea co stara strona — śledzenie treningów kolarskich dla jednej osoby — zrobiona
od nowa z wiedzą zdobytą przy tamtej, **zdecydowanie ładniej i estetyczniej.**

**ESTETYKA JEST RDZENIEM PROJEKTU** — decyzja Fryderyka z 11.11.2026, „moja decyzja, kropka”.
Nie podważać jej argumentem, że coś działa, choć brzydko wygląda.

## 1a. PROFESJONALNIE, BEZ NOTATEK — do końca budowy strony (12.11.2026, decyzja Fryderyka)

Fryderyk pokazał akapity ze starej strony („Każdy segment, który przejechałeś…”, „Moc pokazujemy
tylko tam…”, „Kłódkę zdejmujesz wyłącznie Ty…”) i powiedział wprost: **to wygląda jak amatorskie
notatki, nie jak profesjonalna aplikacja kolarska — do wywalenia.** Te same nawyki zaczęły
wchodzić do v2 i zostały z niej usunięte. **Budujemy tak, jakby aplikacja szła na skalę globalną.**

Zasady dla KAŻDEGO tekstu na stronie:
- **Żadnych zdań-wyjaśnień ani notatek dla Fryderyka**: skąd liczba, jak działa kod, dlaczego tak
  zdecydowaliśmy, co się kiedyś zmieni. To należy do commita i do tego pliku, nie do strony.
- **Etykieta + wartość + jednostka.** Liczby mówią same; stan to krótka pigułka z ikoną.
- **Komunikaty krótkie, bez kropki na końcu, bez zwrotów do czytelnika**: „Wpisz imię”,
  „Nieprawidłowa data”, „Zakres 100–250 cm”, „Ocena wymaga daty urodzenia”.
- **Brak danych** = wyszarzona kreska „—” i krótka informacja, czego wymaga. Nie pusta karta
  z akapitem.
- **Źródło** najwyżej jako etykieta wartości („Norma · WHO”), nigdy jako przypis.
- Zastrzeżenia typu „BMI nie odróżnia mięśni od tłuszczu” — **nie na stronie**. Fryderyk
  zapowiedział własny pomysł na „rozwijanie myśli”, który wejdzie dopiero znacznie później;
  do tego czasu nic w tym stylu nie dokładać.
- Komentarze w kodzie są w porządku — to nie strona.

**Strażnik: `bez-notatek.js`** (sonda w scratchpadzie sesji 12.11): przechodzi przez wszystkie stany
okna profilu (lista, powiększenie, edycja z błędami, okienko zdjęcia, zły plik, pytanie o usunięcie,
Budowa ciała we wszystkich stanach) na iPadzie i iPhonie SE i odrzuca każdy widoczny tekst dłuższy
niż 40 znaków, zakończony kropką, z wtrąceniem „ — ” albo ze zwrotem do czytelnika. Nowa wersja:
448 z 448; wersja sprzed przebudowy: **68 złapanych notatek** (kontrola na znanym błędzie).
**Dokładając cokolwiek do strony, dołożyć stan do strażnika i puścić go.**

## 2. Co jest zdecydowane — i co NIE

| Zdecydowane | Kiedy |
|---|---|
| Styl **Trener Pro** z rundy 3. Pozostałe style i przełącznik poszły do `archiwum/runda-3/` | 11.11.2026 |
| **Zero zewnętrznych serwerów** — ikony i czcionka leżą w repo (§3) | 11.11.2026 |
| **Pole profilu „Athlete’s profile”** (lewy dolny róg) jest kluczowe, **widoczne zawsze** i otwiera okno na pierwszym planie (§5a) | 12.11.2026 |
| **Profesjonalnie, bez notatek** — każdy tekst jak w produkcie na skalę globalną (§1a) | 12.11.2026 |
| **Sprzęt = propozycja A podzielona na zakładki A Garaż · B Części · C Wyposażenie**; licznik i pas tętna do przyszłej sekcji „Connectors” (§5a) | 5.12.2026 |

**Wszystko inne to placeholdery.** Układ kart, treść pulpitu, wykresy, teksty, plan,
wyzwania — Fryderyk zapowiedział, że całość „pewnie będzie wyglądała kompletnie inaczej”.
**Nie traktować obecnej zawartości jako wzorca ani decyzji.** Część danych może być
zmyślona i to jest dozwolone, dopóki strona stoi na danych przykładowych.

## 3. Ikony i czcionka — w repo, nie z cudzych serwerów

Do 11.11.2026 strona ciągnęła ikony z unpkg.com i czcionkę z Google Fonts. Gdyby któryś
serwer zniknął albo zmienił adres, menu straciłoby ikony, a krój spadłby na systemowy.

- `wspolne/ikony/{regular,bold,fill}/` — Phosphor **2.1.1**, te same pliki, które podawał
  unpkg (pobrane z rejestru npm, licencja MIT w `LICENSE`). **Pełny zestaw ~1500 ikon**,
  nie wycinek — dowolna nazwa z phosphoricons.com działa od razu. Wycinek byłby lżejszy,
  ale ikona spoza niego znikałaby po cichu.
- W `@font-face` zostało tylko `woff2` — przeglądarka i tak bierze pierwszy obsługiwany
  format, a woff/ttf/svg ważyłyby 7 MB na darmo.
- `wspolne/czcionki/` — Plus Jakarta Sans, cztery zakresy znaków jak w Google
  (`latin` i `latin-ext` dla polskich liter). Wersja **z instrukcjami hintingu** (tabela
  `prep`) — Google daje Safari wariant bez nich, ale kształty liter są identyczne bajt
  w bajt, a Safari hinting ignoruje. Jedna wersja = ten sam wygląd w obu przeglądarkach.

**Sprawdzone sondą** w Chromium: 13 stanów strony (5 widoków, 4 odpowiedzi „Jak nogi?”
— zmieniają ikonę z konturowej na wypełnioną — i 4 zakresy wykresu formy)
× 4 szerokości (1440, 1180, 820, 390 px) = 52 zrzuty, porównane piksel po pikselu
z wersją sprzed zmiany: **52 z 52 identycznych**, przy zablokowanym KAŻDYM zapytaniu
poza własny serwer. Ten sam wynik po usunięciu przełącznika (porównanie z wersją, z której
pasek przełącznika zdjęto w przeglądarce).

**Dokładając czcionkę albo bibliotekę: pobrać do repo, nie linkować.**

## 4. Pliki

```
index.html, style.css, app.js   strona (Trener Pro)
wspolne/                        widoki, wykresy, dane przykładowe, ikony, czcionki
wspolne/profil.js               profil zawodnika: jedno źródło imienia, zdjęcia, daty, pomiarów
wspolne/bmi.js                  przelicznik BMI 13–99 lat: tabela WHO 2007 + progi WHO dla dorosłych
wspolne/talia.js                przelicznik talia/wzrost (WHtR) według NICE NG246
wspolne/strefy-tetna.js         strefy tętna: 4 metody (% maks., Karvonen, Friel, Coggan) i strefy własne
wspolne/strefy-mocy.js          strefy mocy: 7 poziomów Coggana z FTP, testu 20 min, rampy albo CP; strefy własne
wspolne/sprzet.js               Sprzęt: model (rowery, wyposażenie), zużycie części, parametryczny rysunek roweru
wspolne/sprzet-widok.js         Sprzęt: widok — zakładki A Garaż · B Części · C Wyposażenie — §5a
archiwum/runda-{1,2,3}/         propozycje z rund, nietknięte (każda z własną kopią wspolne/)
docs/burza-mozgow*.md           notatki z rund
testy/                          sondy (Playwright) i testy kalkulatorów — testy/README.md
style/trener/index.html         przekierowanie ze starego adresu, zachowuje #widok
```

Archiwum rund ładuje ikony nadal z unpkg — to zapis historii, nie strona.

## 5. Urządzenia — sprawdzone 11.11.2026, zasady

Fryderyk pracuje na iPadzie i telefonie, więc strona ma działać **palcem i na każdej szerokości**.
Sonda w Chromium: 18 urządzeń (iPhone SE 1. i 3. gen, 15 Pro, 15 Pro Max, iPhone poziomo,
iPad Mini, iPad, iPad Pro 11 i 13 — pionowo i poziomo, MacBook 13″ i 14″, laptop 1440,
monitory 1920 i 2560) × 5 widoków. Po poprawkach: **0** przewijania w bok, **0** elementów
za krawędzią, **0** tekstu wylewającego się z pudełka, **0** błędów JS.

- **Wykresy palcem: `W.wskazuj()` w `wykresy.js`.** Do 11.11 żaden z 7 wykresów nie reagował
  na dotyk — dymek pokazywał się tylko po najechaniu myszką, a na dotyku „pointerleave”
  przychodzi zaraz po oderwaniu palca. Teraz: stuknięcie albo przesunięcie w poziomie
  pokazuje odczyt, odczyt zostaje po oderwaniu, stuknięcie obok go chowa. Przewijanie
  w pionie działa dalej (`touch-action: pan-y`). Analiza jazdy robi to samo ręcznie, bo ma
  zaznaczanie fragmentu. **Nowy wykres podpinać przez `W.wskazuj`, nie przez `pointermove`.**
  Myszką zachowanie bez zmian.
- **Pole trafienia na dotyku** (`@media (pointer: coarse)` na końcu `web.css`): niewidoczna
  warstwa `::before` poszerza przełączniki, przyciski i okruszki do ~44 px **bez zmiany
  wyglądu**. Myszką nic się nie zmienia (sprawdzone: 0 z 37 przycisków reaguje poza obrysem).
- **Pole tekstowe na telefonie ma 16 px** — przy mniejszej czcionce iPhone powiększa stronę.
- **Kafle liczb w wąskich kartach liczą się szerokością KARTY, nie ekranu** (container queries:
  `.s-cel-st`, `.s-wybor`, `.tp-cele`). Ta sama karta bywa wąska na dużym ekranie (przy
  bocznym menu) i szeroka na małym. Safari od iPadOS 16.
- **Telefon w kalendarzu**: komórka ma 34–55 px, więc jazda to kilometry, plan to strefa
  (`data-krotko` w `S.wpis`/`S.wpisPlan`). Nazwa jest po dotknięciu.
- **Wykres przebiegu na wąsko (< 480 px)**: nazwa pasa nad pasem, z lewej tylko skala — inaczej
  margines zabierał 40% szerokości.

Sonda pilnowała też sama siebie: dwa razy „błąd” był błędem testu (`elementFromPoint` poza
ekranem, płynne przewijanie), a porównanie ze starą wersją bez jej czcionki zawyżało różnice.
**Każdą nową kontrolę sprawdzać najpierw na znanym błędzie.**

## 4a. KAŻDE KLIKALNE POLE WIDAĆ, ŻE JEST KLIKALNE (12.11.2026, zasada Fryderyka)

„Najeżdżam kursorem i nic się nie dzieje — muszę się domyślić, że mogę kliknąć.” Fryderyk używa
iPada **z kursorem** (gładzik/mysz). Zasada dla każdego nowego elementu, który coś robi:

- **widoczna zmiana po najechaniu** (tło, kolor, cień, kreska) + `cursor: pointer`
  (pole tekstowe: `text`, wyłączony przycisk: `not-allowed`);
- **reguły najechania pod `@media (any-hover: hover)`, NIGDY pod `(hover: hover)`.**
  `hover` pyta o GŁÓWNE wejście — na iPadzie to dotyk, więc z kursorem był fałsz i nic nie
  reagowało. To był mój błąd z 11–12.11. `any-hover` = „jest jakikolwiek kursor”; sam dotyk
  dalej nie dostaje efektu, więc po stuknięciu nic się nie „przykleja”;
- na samym dotyku (bez kursora) wskazówka musi stać stale, jeśli bez niej nie widać, że coś się
  otwiera (np. strzałka › w polu profilu).

Kontrola `najechanie.js` (sesja 12.11): statycznie 0 reguł pod `(hover: hover)` w `style.css`
i `web.css`; myszą 11 elementów ramy i profilu zmienia wygląd i ma właściwy kursor; dotyk —
nic się nie przykleja. **Placeholderów jeszcze nie przeglądano** — Fryderyk: i tak wylecą.

## 5a. Pole profilu i okno „Athlete’s profile” (12.11.2026)

Fryderyk: pole w lewym dolnym rogu „jest kluczowe dla strony”, ma być **widoczne cały czas**,
nosić napis **Athlete’s profile** (po angielsku, jego wybór) i po dotknięciu otwierać okno
na środku, z × w prawym górnym rogu, na pierwszym planie, **ze stroną widoczną w tle**.
Treść okna (12.11.2026): **na górze okna awatar + imię i nazwisko + „Edit”** (zamiast
„FM · Athlete’s profile” — poprawka Fryderyka z tego samego dnia), pod spodem na razie pusto;
widok edycji opisany niżej. **Pole w lewym dolnym rogu: awatar, imię i nazwisko, pod nimi
„Athlete’s profile”**, a strzałka › pokazuje, że się otwiera.
**Pod nagłówkiem stoją trzy kafle sekcji (od 5.12.2026, niżej; wcześniej lista); nie dokładać sekcji z własnej inicjatywy —
każdą zamawia Fryderyk.** JOIN był tylko
wzorem „mniej więcej” — **żadnych grup ani obserwujących**, decyzja Fryderyka.

- **Dlaczego pole znikało:** pasek boczny miał `height: 100vh`, a w Safari na iPadzie „100vh”
  to wysokość ekranu BEZ paska adresu. Przy rozwiniętym pasku dół menu wypadał pod ekran.
  Teraz `100dvh` (to, co naprawdę widać). **Nie wracać do samego `100vh` na elementach
  przyklejonych do wysokości ekranu.**
- **Wąski ekran (≤ 1000 px, górne menu):** pole zostaje jako sam awatar po prawej stronie paska —
  „widoczne zawsze” dotyczy też telefonu i iPada pionowo. Żeby zmieścić awatar, zakładki są
  ciaśniej, a logo znika do 480 px (prowadzi tam, gdzie „Dzisiaj”). Sprawdzone co 1 px
  od 320 do 1000: wszystkie cztery zakładki i awatar mieszczą się bez przewijania.
- **Okno to natywny `<dialog>` + `showModal()`** (`#tp-profil`, kod w `app.js`): przeglądarka sama
  trzyma je na wierzchu, blokuje resztę strony, obsługuje Esc i oddaje fokus polu po zamknięciu.
  Zamyka: ×, Esc, dotknięcie przyciemnionego tła. Strona pod spodem nie przewija się i nie
  skacze (szerokość znikającego suwaka wraca jako margines).
- Efekt najechania tylko w `@media (hover: hover)` — na dotyku „hover” zostaje po stuknięciu
  i pole stało szare pod otwartym oknem.
- Sonda: 15 ekranów × (widoczność pola na starcie i po przewinięciu, napis, otwieranie
  dotykiem/myszą/Enterem, środek ekranu, ×, Esc, tło, brak skoku strony) = 449 kontroli, 0 błędów.
- **Pułapka sondy:** urządzenie Playwrighta „iPad (gen 11) landscape” ma 944×656 px, nie 1180×820.
  iPad Fryderyka ma 1180×820 (ok. 1180×700 przy rozwiniętym pasku Safari) — testować tym
  rozmiarem wprost. Wcześniejsze wpisy „iPad 1180” w §5 dotyczyły w praktyce 944 px;
  przegląd powtórzony 12.11 z prawdziwym rozmiarem: 21 urządzeń, 0 problemów.
- **Dynamicznego paska Safari nie da się odtworzyć w Chromium** — `100dvh` sprawdzone tylko
  jako dwa stałe rozmiary okna. Ostateczny test to iPad Fryderyka.

### Edycja profilu (12.11.2026)

- **„Edit”** — jasnoszara pigułka z własną kredką (kredka + kreska, którą „pisze”, inline SVG
  w `index.html`), **tuż za tytułem** „Athlete’s profile”. Prośba Fryderyka: własny rysunek, nie gotowa ikona.
  **Bez obwódek i owali** (12.11.2026): niebieski owal ze screena to była obwódka fokusu —
  `<dialog>` sam stawia fokus na pierwszym przycisku, a Safari z klawiaturą go rysuje. Teraz
  fokus po otwarciu i po powrocie z edycji stoi na samym oknie (`tabindex="-1"`, bez obrysu),
  a „Edit” z klawiatury dostaje ten sam odrobinę ciemniejszy szary co po najechaniu (`#E3E8EF`).
- Kliknięcie przełącza **TO SAMO okno** w widok edycji (`data-widok-okna="edycja"` na `<dialog>`),
  nie otwiera nowego. Nagłówek: ‹ wróć, „Edytuj profil”, ×.
- **Imię i nazwisko — osobne pola, limit 30 znaków każde** (`maxlength` + licznik „8/30”).
  Dozwolone: litery każdego alfabetu, a między nimi spacja, myślnik albo apostrof
  („Anna-Maria”, „O’Neill”). Puste i z cyframi — komunikat pod polem, nic się nie zapisuje.
  Pismo 16 px, żeby iPhone nie powiększał strony.
- **Płeć: Mężczyzna · Kobieta · Niezdefiniowana** — jeden pasek, wszystkie trzy ZAWSZE widoczne
  i na STAŁYCH miejscach, między nimi kropka. Wybrana: ciemna i powiększona (`scale(1.12)`),
  pozostałe jasne. Wszystkie mają tę samą grubość pisma, więc zmiana wyboru nie przesuwa
  niczego — sprawdzone co 1 px od 320 do 1180 dla każdego wyboru (0 przesunięć). Pismo płynne
  z szerokości okna, tak żeby powiększona opcja zostawiała ≥ 4,9 px do kropki.
  **Płeć ma już jedną rolę (12.11.2026): ocena BMI w wieku 13–18 lat** — WHO ma osobne siatki dla
  chłopców i dziewcząt. Dla dorosłych dalej nic nie zmienia. Reszta ról przyjdzie później
  (Fryderyk: przyda się, gdy stroną zacznie się posługiwać tata albo ktoś znajomy).
- **Jedno „Zapisz” na dole okna zapisuje wszystko naraz.** Wyłączone, póki nic się nie zmieniło.
  Anuluj, ‹, Esc — wracają do profilu bez zapisu. × zamyka okno. Stuknięcie w tło przy
  niezapisanych zmianach NIE zamyka (przypadkowe stuknięcie nie kasuje wpisanego).
- **Awatar w edycji zostaje** (taki jak w lewym dolnym rogu) — przyda się w następnym zadaniu.
  Inicjały w nim zmieniają się na żywo przy pisaniu; reszta strony dopiero po zapisie.
- **Jedno źródło: `wspolne/profil.js`** (ładowany przed `apka.js`). Każde miejsce z imieniem ma
  atrybut `data-profil="imie|nazwisko|pelne|inicjaly"` i po zapisie zmienia się samo, bez
  przeładowania: inicjały w lewym dolnym rogu, w nagłówku okna i w awatarze, imię i nazwisko
  w profilu, powitanie na pulpicie. **Nowe miejsce z imieniem = ten sam atrybut.**
- **Zapis: `localStorage` tej przeglądarki** (`k2.profil`). **Okno już tego nie mówi** (notatka
  „Zapis w tej przeglądarce” usunięta 12.11 — §1a); stopka pokazuje tekst wyłącznie przy błędzie:
  „Nie udało się zapisać na stałe”. Inne urządzenia widzą
  wartości domyślne z `dane.js`, dopóki nie będzie serwera. Druga karta tej samej przeglądarki
  przełącza się sama (zdarzenie `storage`).
- Sondy: edycja 140 kontroli na 5 urządzeniach (mysz i dotyk), **trzy celowo wstawione błędy
  złapane** (brak odświeżenia po zapisie, przesuwające się opcje płci, brak limitu znaków);
  okno 464 kontroli na 15 ekranach; przegląd 21 urządzeń bez problemów; dotyk na wykresach bez zmian.

### Zdjęcie profilowe (12.11.2026)

- **Kredka po prawej od awatara w edycji — SAMA KREDKA.** Słowa Fryderyka: „żadnych kształtów
  na niej, żadnej obwódki, nic. Sama jasnoszara kredka. Po najechaniu lekko ciemniejsza, ale
  tylko ona.” Własny rysunek (inline SVG, bez kreski pod spodem — ta jest tylko przy „Edit”),
  kolor `#AEB6C3`, po najechaniu `#7E8898`. **Zero tła, ramki, cienia i obrysu — w każdym
  stanie**, także po dotknięciu i z klawiatury (`:focus-visible` zmienia tylko kolor). Pole
  trafienia 40×40 jest niewidoczne. Ciemniejsza zostaje też, **póki okienko jest otwarte**
  (`aria-expanded="true"`) — na dotyku to jedyny znak, skąd się wzięło; po zamknięciu wraca.
- **Kredka otwiera okienko pod sobą** z jedną pozycją „Wybierz zdjęcie” (bez nagłówka i podpisu — §1a). Jedna pozycja,
  bo iPhone i iPad i tak pokazują po stuknięciu własny wybór: **Zdjęcia, Pliki albo aparat**
  (`<input type="file" accept="image/*">`). Okienko nie wychodzi poza okno (przesuwa się
  w lewo na wąskim ekranie). Zamyka: wybór pliku, ponowne stuknięcie kredki, stuknięcie obok,
  Esc — **Esc najpierw zamyka samo okienko**, edycja zostaje.
- **Podgląd od razu, strona dopiero po „Zapisz”** — decyzja Fryderyka. Wybrane zdjęcie
  wskakuje do awatara w edycji; lewy dolny róg i nagłówek okna zmieniają się dopiero po
  „Zapisz”. Anuluj/‹/Esc porzucają zdjęcie tak samo jak wpisane imię.
- **„Usuń profilowe” po prawej od kredki, tylko gdy jest co usuwać.** Wraca do domyślnego,
  czyli inicjałów — też dopiero po „Zapisz”. Szary napis, po najechaniu czerwienieje.
- **Obróbka w przeglądarce, przed zapisem:** kwadrat wycięty ze ŚRODKA, zmniejszony do
  **1024×1024** (do 12.11 było 512 — za mało, odkąd zdjęcie da się powiększyć do 440 px na
  Retinie; zdjęcie zapisane wcześniej zostaje w 512, ostrzejsze będzie po ponownym wyborze;
  mniejszego niż 1024 nie powiększamy), JPEG 0,86 (przezroczysty PNG dostaje białe tło, nie czarne). Zdjęcie z aparatu
  4000×3000 (830 kB) przy 512 dawało **48 kB** — ale to był obraz sztuczny; prawdziwe
  zdjęcie przy 1024 wyjdzie rzędu 150–300 kB. Zapora: 1,1 MB (powyżej JPEG 0,7).
  `localStorage` mieści ok. 5 MB, więc zapas jest.
  HEIC z iPhone'a Safari czyta sam. Plik, który nie jest obrazem — komunikat pod awatarem,
  nic się nie zmienia. Inicjały zostają w tekście awatara (czytnik ekranu), zdjęcie leży na nich
  jako tło (`P.rysujAwatar`, klasa `ma-zdjecie`).
- **Zapis tam, gdzie reszta profilu** (`k2.profil`, pole `zdjecie`: data URL albo `null`).
  Wpis sprzed zdjęć wczytuje się dalej (brak pola = brak zdjęcia). **Na innych urządzeniach
  zdjęcia nie będzie, dopóki nie powstanie baza w chmurze** — decyzja Fryderyka: bazę robimy,
  gdy zakładka profilu będzie skończona w całości.
- Sondy: zdjęcie 96 kontroli na 4 urządzeniach (iPad 1180, laptop, iPhone 15 Pro, iPhone SE),
  w tym kontrola pikseli wycięcia (pasy czerwony–zielony–niebieski: brzegi i środek na swoim
  miejscu) i przeładowanie strony. **Pięć celowo wstawionych błędów złapanych** (podgląd
  przeciekający na stronę przed „Zapisz”, wycięcie z lewego brzegu zamiast ze środka, obwódka
  na kredce, „Usuń” niepokazujące się, Esc zamykające całą edycję). Najechanie: 37 kontroli.
  Przegląd 21 urządzeń — wynik identyczny co do linijki z wersją sprzed zdjęcia.

### Powiększenie awatara (12.11.2026)

- **Awatar na górze okna profilu jest przyciskiem** — prośba Fryderyka. Dotknięcie pokazuje
  to samo kółko duże na środku ekranu (`<dialog id="tp-lupa">`, `min(440px, 78vw, 64vh)`), tło
  przyciemnione i rozmyte, okno profilu zostaje pod spodem. Bez zdjęcia pokazuje duże inicjały.
- **Zamyka dotknięcie GDZIEKOLWIEK poza kółkiem — liczone po OKRĘGU**, nie po kwadracie
  (róg kwadratu wokół kółka wygląda jak tło, więc ma działać jak tło). Dotknięcie samego kółka
  nic nie robi. Esc zamyka samo powiększenie, nie okno profilu.
- Najechanie: ta sama obwódka co przy awatarze w lewym dolnym rogu i kursor „lupa” (`zoom-in`).
  Tylko w widoku profilu; w edycji awatar nagłówka jest schowany. Dla Tab awatar stoi
  przed „Edit”.

### Data urodzenia (12.11.2026)

- **Ostatnie pole edycji, pod płcią: Dzień · Miesiąc · Rok w jednym rzędzie.** Dzień i rok to pola
  z klawiaturą cyfrową (inne znaki wypadają przy pisaniu), miesiąc to lista z nazwami — bez
  pomyłki „który to był miesiąc”. Na iPadzie/iPhonie lista otwiera systemowe kółko.
- **Pusta data jest dozwolona** (nieustawiona = `null`). Niepełna — nie: „Uzupełnij dzień,
  miesiąc i rok — albo zostaw wszystkie trzy puste.”
- Sprawdzane: data musi istnieć w kalendarzu (lata przestępne — „Luty 2011 ma 28 dni.”),
  rok ≥ 1900, czterocyfrowy, **nie z przyszłości** (wobec zegara urządzenia).
- **Błąd pojawia się dopiero po wyjściu z trzech pól**, a znika na żywo przy poprawianiu —
  nie krzyczymy w połowie wpisywania. „Zapisz” z błędną datą nic nie zapisuje i stawia fokus
  na polu do poprawy.
- **Wiek obok etykiety** („16 lat”, polska odmiana: rok/lata/lat) — tylko przy dacie poprawnej
  w całości. To kontrola wpisu, nie nowa sekcja. `P.wiek()` liczy pełne lata (urodzeni 29 lutego
  kończą rok 1 marca w latach nieprzestępnych) — **pod przyszłą zakładkę treningową**, do której
  data ma trafić (decyzja Fryderyka; „to jeszcze kupa czasu”).
- Zapis w `k2.profil` jako `urodziny: "RRRR-MM-DD"` albo `null`; wpis sprzed daty wczytuje się dalej.
  **W `dane.js` NIE MA domyślnej daty urodzenia** — repo jest publiczne, a to dana osobowa;
  Fryderyk wpisuje ją sam na stronie.
- **Szerokości kolumn z najdłuższego napisu**, zmierzone: „Dzień” 42 px, „Październik” 87 px,
  „2010” 39 px (Plus Jakarta Sans 600 16 px). Pierwsza wersja ucinała „Październik” na iPhonie SE
  i podpowiedź „Dzień” do ~390 px szerokości — złapane miarą, nie okiem. Teraz `minmax()` na
  każdej kolumnie; sprawdzone od 320 do 1180 px. **Zmieniając krój albo nazwy, zmierzyć od nowa.**
- Pismo 16 px także na liście miesięcy — przy mniejszym iPhone powiększa stronę po dotknięciu.
- Sondy: data + powiększenie 109 kontroli na 4 urządzeniach; **sześć celowo wstawionych błędów
  złapanych** (zamykanie przy dotknięciu kółka, zamykanie w obrysie kwadratu zamiast okręgu,
  brak kontroli przyszłości, brak kontroli długości miesiąca, „Zapisz” ślepy na zmianę daty,
  stare kolumny bez minimów). Zdjęcie 96, okno 448, edycja 140, najechanie 45 — bez błędów;
  przegląd 21 urządzeń identyczny co do linijki z wersją sprzed zmian.

### Płeć pod imieniem i pytanie przed usunięciem zdjęcia (12.11.2026)

- **Pod imieniem i nazwiskiem w oknie profilu stoi wybrana płeć** (`data-profil="plec"`,
  zmienia się sama po zapisie). „Mężczyzna”, „Kobieta”, a przy trzeciej opcji **„Płeć
  niezdefiniowana”** — samo „Niezdefiniowana” pod nazwiskiem nie mówiłoby, czego dotyczy.
  Szaro, mniejszym pismem. W edycji schowana.
- Nagłówek to **siatka**: szeroko „imię | Edit”, pod spodem płeć; **wąsko (≤ 480 px) imię, płeć,
  „Edit” linię niżej**, a × przypięty do góry. Pierwsza wersja (flex) ściskała imię do
  „Frydery / k” na iPhonie SE, a z samym zawijaniem „Edit” wchodził między imię i płeć.
  Imię łamie się tylko między wyrazami albo na myślniku — sprawdzone co 10 px od 320 do 1400
  dla dwóch imion (218 z 218).
- **„Usuń profilowe” najpierw pyta**: małe okno na środku, „Usunąć zdjęcie profilowe?”, **Nie**
  i czerwone **Tak, usuń**. Nie, Esc i dotknięcie obok = Nie. Po „Tak” zdjęcie znika z podglądu,
  a **na stronie dopiero po „Zapisz”** — ta sama zasada co przy wyborze zdjęcia. Okno ma sam tytuł
  i dwa przyciski; zdanie wyjaśniające usunięte (§1a). Fokus po otwarciu na samym okienku (bez obwódki na „Nie”).
- Sondy: 43 kontrole (płeć i pytanie) na 3 urządzeniach, **cztery celowo wstawione błędy
  złapane** (usuwanie bez pytania, „Nie” usuwające, tło jako „Tak”, podpis płci nieodświeżany).

### Sekcje profilu jako TRZY KAFLE — lewo · środek · prawo (5.12.2026, decyzja Fryderyka)

Fryderyk: „oprócz sprzętu nic więcej nie planuję, więc zamiast dawać jeden pod drugim, podziel to na 3: lewo,
środek i prawo, każda oddzielona; na górze zakładki napis, pod nią resztę miejsca ma zająć ikonka; po najechaniu
animacja (zasada żywego pola)”. **Zastępuje listę wierszy z 12.11** (niżej, jako ślad).

- **Trzy kafle w JEDNYM rzędzie na KAŻDEJ szerokości** (`.tp-kafle`, siatka 3 × 1fr): Budowa ciała · Strefy
  treningowe · **Sprzęt**. Odstęp 14 px (10 px ≤ 640, 8 px ≤ 360), każdy kafel ma własne tło i obrys. Kafle
  wypełniają całą wysokość okna profilu (min. 190 px; niższe okno się przewija).
- **Nazwa na górze, pod nią rysunek na resztę miejsca.** Pismo nazwy z szerokości KAFLA (`cqi`, 12,5–17 px);
  w kaflu < 160 px nazwa ma zawsze miejsce na dwie linie, żeby rysunki stały na jednej wysokości. Rysunek:
  `min(100cqw, 80cqh, 210px)` z kontenera `size`.
- **Rysunki to własne SVG w stylu Phosphor** (kreska 14 na 256, zaokrąglone końce), rozbite na części, bo ikona
  z czcionki jest jednym kształtem i nie da się ruszyć jej fragmentu: ludzik (głowa, ręce, nogi), licznik
  (łuk, kreski, wskazówka), rower (koła ze szprychami, rama, korba). Barwa `--s-akcent`.
- **Żywe pole:** po najechaniu kursorem (iPad z gładzikiem to `pointerType: mouse`) albo przy fokusie z klawiatury
  kafel dostaje klasę `.zyje`: ludzik robi pajacyka (0,9 s), wskazówka przechodzi przez skalę i drga na górze (1,9 s),
  koła i korba się kręcą (0,8 / 1,6 s). Do tego tło kafla niebieskieje i kafel unosi się o 2 px (`any-hover`).
  **Po zjechaniu ruch NIE urywa się w połowie** — kończy bieżący takt (`animationiteration` na elemencie `.tk-takt`)
  i staje w pozycji spoczynkowej, która jest taka sama jak początek i koniec taktu, więc nic nie przeskakuje.
  Dotyk: bez ruchu (stuknięcie i tak otwiera sekcję). `prefers-reduced-motion`: bez ruchu.
- Klasa `tp-sekcja` zostaje na kaflach — po niej podpina się otwieranie widoku (rejestr `sekcje`, bez zmian).
- **„Sprzęt”** — od 5.12 zakładki A Garaż · B Części · C Wyposażenie (podsekcja niżej); wcześniej pusty widok, potem trzy propozycje.
- Sonda `testy/kafle.js`: 4 urządzenia (iPad kursorem i dotykiem, iPhone 15 Pro, SE) + układ co 10 px od 320
  do 1400 przy wysokości 820 i 568 = 2254 kontroli. **8 mutacji złapanych** (kafle w kolumnie, ruch urwany
  przy zjechaniu, brak ruchu po najechaniu, kafle nie do dołu okna, pusty widok Sprzęt niewidoczny, ruch na
  dotyku, mały rysunek, kafle bez odstępu). Pierwsza wersja dawała na iPhonie SE rysunek 59 px w kaflu 83 px
  — złapane miarą, kafel na ≤ 400 px ma węższy margines.

### Sekcja „Sprzęt”: A Garaż · B Części · C Wyposażenie (5.12.2026, decyzja Fryderyka)

Po trzech propozycjach Fryderyk wybrał **A „Garaż”, zmodyfikowaną**: „bierzemy wersję A, ale dzielimy na trzy zakładki…
w B części rowerowe typu kaseta, owijka, w C wyposażenie, tj. kask czy kalibracja. Usuń Garmina i pas tętna — do tego
będzie kiedyś zakładka Connectors w profilu”. Research i limity części: **`docs/sprzet-research.md`**. Wersje B Serwis
i C Schemat **usunięte z kodu** (zostały w historii gita, commit `93ed66b`). Kod: `wspolne/sprzet.js` (model)
i `wspolne/sprzet-widok.js` (widok).

- **Pasek zakładek A · B · C na górze** (`.sp-zak`, wzorzec ARIA zakładek, ← → Home End w pasku). **Litery A, B, C
  z klawiatury fizycznej przełączają zakładki** (prośba Fryderyka; `aria-keyshortcuts`), małe i wielkie. Nie działają
  z Ctrl/⌘/Alt, w polu tekstowym, gdy nad oknem stoi inne okienko (np. pytanie o usunięcie) ani poza widokiem
  „Sprzęt”. Nasłuch na `document`, podpięty RAZ przy wczytaniu modułu. Wybrana zakładka pamiętana do przeładowania
  strony (jak Tętno · Moc). **Nowa zakładka zaczyna od góry okna** — bez tego zostawało przewinięcie poprzedniej
  (złapane na zrzucie: fokus wracający na „Usuń rower” przewijał okno).
  Wąsko: przyciski dzielą szerokość według treści, pismo 13 px, a litery znikają przy kontenerze < 294 px
  (iPhone SE), żeby „Wyposażenie” mieściło się w całości. Zmierzone co 1 px od 320 do 1000.
- **A · Garaż** — karuzela kart rowerów (ilustracja z geometrii, nazwa, pigułka stanu = najgorsza część z liczbą,
  Dystans / Czas / Jazdy / Masa). Przewijanie palcem natywne (scroll-snap), strzałki tylko przy kursorze (`any-hover`),
  kropki, ← → w torze.
  - **Nagłówek karty (układ Fryderyka z 6.12.2026):** z lewej pigułka rodzaju („Szosa”, „Trenażer”), **pod nią data
    „Od lip 2026”** wyrównana do pigułki; **w prawym górnym rogu „Usuń rower”** — w miejscu, gdzie była data.
    Przycisk jest w KAŻDEJ karcie, ale działa tylko w aktywnej (`pointer-events: none` i `tabindex -1` na pozostałych).
    Karta < 210 px treści (iPhone SE 1. gen.) skraca napis do „Usuń” (`aria-label` zostaje pełny) — pełny napis
    nachodził na pigułkę rodzaju; zmierzone co 10 px od 320. Sonda pilnuje: przycisk przy prawej krawędzi i w rzędzie
    rodzaju, ≥ 12 px od rodzaju i od daty, data pod rodzajem.
  - **Na końcu puste okienko z plusem „Dodaj rower” — NIECZYNNE** (decyzja Fryderyka: „narazie nieczynne, zaraz
    zajmiemy się funkcjonalnością”): `aria-disabled`, kursor „niedostępne”, dotknięcie nic nie robi, bez udawanej
    reakcji na najechanie. Jego kropka ma plus zamiast kółka. Nie ma przycisku „Usuń”.
  - **„Usuń rower” najpierw pyta** (`<dialog id="tp-pyt-rower">`, wzór pytania o zdjęcie: „Usunąć rower?”,
    nazwa roweru, Nie / Tak, usuń; Esc i dotknięcie obok = Nie). Po „Tak” pasek „Usunięto rower · <nazwa>” z „Cofnij”
    (6 s), które wstawia rower z powrotem na jego miejsce. Bez rowerów: samo okienko, bez kropek i bez „Usuń”.
  - **BŁĄD Z 6.12.2026: „Usuń rower” ZOSTAWAŁ CZERWONY PO „NIE”** (zgłoszenie Fryderyka, iPad). Dwie przyczyny naraz,
    obie naprawione, **nie cofać**: (1) Safari zostawia `:hover` na elemencie po stuknięciu — przycisk dostaje klasę
    `.cisza` przy `pointerdown`, reguła najechania to `:not(.cisza):hover`, a klasę zdejmuje dopiero PRAWDZIWY ruch
    myszy nad przyciskiem przy zamkniętym pytaniu; (2) powrót fokusu na przycisk włączał czerwony `:focus-visible` —
    teraz fokus wraca na przycisk tylko po odpowiedzi z KLAWIATURY, po palcu/myszy stoi na oknie profilu (bez obrysu).
    Sonda wymusza `:hover` przez DevTools (`CSS.forcePseudoState`) i czyta kolor **po 300 ms** — przejście barwy trwa
    0,15 s, a wcześniejszy odczyt widział stan wyjściowy i przepuszczał obie mutacje.
- **B · Części** — zakładki rowerów (komponent `.tp-podzakladki` jak w Strefach; kropka stanu przy rowerze z problemem),
  pod spodem części: %, pasek, podpis („Zostało 1 994 km”, „Do 18 wrz 2027”), rozwinięcie ze szczegółami i
  „Wymieniono” / „Cofnij”. **Wybrany rower jest wspólny dla A i B.** Bez rowerów: „—” i „Brak rowerów”.
- **C · Wyposażenie** — trenażer („Kalibracja · za 4 dni”) i kask („Po terminie 7 mies.”). **Licznik (Garmin) i pas
  tętna NIE tutaj** — przyszła sekcja „Connectors” w profilu; bateria pasa wypadła razem z nim. Kreska licznika na
  kierownicy roweru to część RYSUNKU, nie wyposażenie.
- **Kopia robocza do zamknięcia widoku, „Zapisz” wyłączone.** Usunięcie roweru i „Wymieniono” żyją do wyjścia
  z widoku (każde otwarcie = świeże `S.kopia(S.PRZYKLAD)`); zapis powstanie razem z dodawaniem roweru.
  Stary klucz `k2.sprzet.wersja` (wybór propozycji) moduł sam kasuje z przeglądarki.
- **BŁĄD Z 5.12.2026: KÓŁKO / GŁADZIK NAD KARTAMI NIE PRZEWIJAŁ OKNA** (zgłoszenie Fryderyka, iPad z kursorem;
  palcem działało, niżej strony też). Tor karuzeli przewija się w bok, a Safari przykleja cały gest do przewijalnego
  elementu pod kursorem i okno stoi. Dwie zmiany, **nie cofać żadnej**:
  1. `.sp-a-tor` ma `overflow-y: hidden` — przy samym `overflow-x: auto` przeglądarka liczy oś Y jako `auto`
     i tor bywa przewijalny w pionie choćby o piksel; zdjęte też `overscroll-behavior-x: contain`.
  2. Nie-pasywny nasłuch `wheel` na torze: oś gestu ustala pierwsze zdarzenie po 200 ms przerwy; gest pionowy jest
     przejmowany (`preventDefault`) i dodawany do `scrollTop` okna, poziomy idzie do karuzeli. Ctrl (szczypanie)
     i Shift pomijane. Oś ustalana raz na gest, żeby drganie w pionie przy przesuwaniu karuzeli nie ruszało okna.
  **Chromium tego błędu nie odtwarza** (przewija okno i bez nasłuchu), więc sonda sprawdza zachowanie, nie sam błąd:
  kółko nad kartą przewija okno i zdarzenie jest przejęte, gest w bok przesuwa karuzelę i nie jest przejęty.
  **Ostateczny test to iPad Fryderyka.** Nie usuwać nasłuchu argumentem „w Chromium działa i bez niego”.
- **Model** (`wspolne/sprzet.js`) posprzątany: bez licznika i pasa w wyposażeniu, baterii, specyfikacji, historii,
  wymiarów i schematu. Zostały: rowery, urządzenia, zużycie, rysunek roweru (`S.svg`), ikona kasku.
- **Model zużycia** (`S.zuzycie`): część liczona w km ma przebieg = **przebieg roweru − przebieg w dniu montażu**
  (`odKm`), więc nigdy nie ma więcej km niż rower; część liczona czasem — dni od montażu (miesiące przy limicie
  ≥ 60 dni). Stan: **wkrótce od 80% limitu** (`S.PROG_WKROTCE`), **do wymiany od 100%**. Limity w `S.CZESCI` mają
  źródła w research (łańcuch 3000 km, kaseta 9000, opona tył 3500 / przód 5000, kask 5 lat…); **klocki, owijka
  i kalibracja to wartości robocze bez twardego źródła** — do poprawy przez Fryderyka.
- **Prawdziwe (Strava, 5.12.2026):** nazwy, przebiegi (727 i 1006 km), jazdy, czas, masy, data pierwszej jazdy na
  trenażerze. **Przykładowe:** zużycie części, ustawienie (do rysunku), data zakupu kasku.
  **TREK INDOOR ma na Stravie 7,0 kg** — mało prawdopodobne; do sprawdzenia z Fryderykiem.
- **Kask ma własny rysunek** (`S.ikonaKask`, styl Phosphor) — Phosphor nie ma kasku rowerowego.
- **Błąd złapany sondą, nie okiem — nie cofać:** karuzela przełączała rower dwa razy. Strzałka i kropka przełączają
  rower od razu, a tor dojeżdża płynnie; po drodze środek toru mija najpierw starą kartę, więc obsługa przewijania
  wracała na chwilę do poprzedniego roweru i lista mrugała. Teraz blokada `jedzieDo` (do dojazdu albo 1 s; palec ją
  zdejmuje).
- Sonda `testy/sprzet.js` (oczekiwane liczby i podpisy liczy SAMA z danych przykładowych, własną arytmetyką dat, przy
  zegarze 5.12.2026): 4 urządzenia (iPad kursorem i dotykiem, iPhone 15 Pro, SE) + układ co 10 px od 320 do 1400 przy
  wysokości 820 i 568 w pięciu stanach (A, A z okienkiem „Dodaj rower”, B, B rozwinięty, C rozwinięty) — nic poza
  oknem, żaden tekst ucięty ani poza pudełkiem, aktywna karta w torze. **16 mutacji złapanych** (bez nasłuchu kółka,
  `overflow-y: auto`, oś zawsze pionowa, litery przy otwartym pytaniu, litery w polu tekstowym, usuwanie bez pytania,
  „Nie” usuwające, „Usuń” przy okienku „Dodaj rower”, Garmin z powrotem w danych, B niezsynchronizowane z A, brak
  powrotu na górę przy zmianie zakładki, „Cofnij” nieprzywracające, kropki przy zerze rowerów, zwykły kursor na
  nieczynnym okienku, wielka litera ignorowana, Ctrl+A przełączające). Kontrola powrotu na górę przeszła mutację
  dopiero po poprawce: przełączenie literą i tak przewijało okno do fokusu, więc sprawdza się kliknięciem.
  Wynik: **6271 kontroli, 0 błędów**. Do tego Sprzęt w strażniku „bez notatek” (4535 z 4535; dwie wstawione notatki
  złapane), w sondzie najechania (137 z 137; wyłączone reguły najechania „Usuń rower” i zakładek złapane) i w sondzie
  kafli (2254 z 2254). Pełna regresja 5.12: 25 sond bez błędu, przegląd 21 urządzeń identyczny.
  **6.12 (nowy nagłówek karty + błąd czerwonego „Usuń”):** Sprzęt 7414 z 7414, najechanie 137, „bez notatek” 4554,
  kafle 2254; **7 mutacji złapanych** (bez `.cisza`, reguła bez `:not(.cisza)`, fokus zawsze na przycisk, klasa nigdy
  niezdejmowana, data z powrotem w rzędzie, „Usuń” klikalne na nieaktywnej karcie, brak skrótu na SE). Pełnej regresji
  nie puszczano — zasada niżej.

### ~~Lista sekcji w oknie profilu~~ (12.11.2026, szkic Fryderyka — zastąpiona kaflami 5.12.2026; zasada widoku sekcji obowiązuje dalej)

- **Wiersze oddzielone cienką kreską: nazwa, pod nią to, co zapisane, po prawej strzałka ›.**
  Szkic był „mniej więcej”; liczba wierszy nieznana — nowa sekcja to nowy `<li>` w `.tp-sekcje`.
- **ZASADA NA PRZYSZŁOŚĆ (słowa Fryderyka): każdy wiersz po kliknięciu otwiera widok z zapisem
  „tak jak ostatnio”** — w TYM SAMYM oknie, z ‹ wróć, tytułem sekcji, × i stopką „Anuluj / Zapisz”.
  „Zapisz” wyłączone bez zmian; Anuluj, ‹ i Esc wracają bez zapisu; tło przy niezapisanych
  zmianach nie zamyka. Mechanizm: rejestr `sekcje` w `app.js`
  (`{ tytul, form, otworz(), zmienione(), fokus() }`), `data-widok-okna="<id>"`, a przycisk
  „Zapisz” przepina się atrybutem `form` na formularz otwartego widoku. **Nowa sekcja = wpis
  w rejestrze + formularz + reguła CSS pokazująca panel; nie pisać drugiego okna.**
- `P.zapisz()` **scala**: sekcja podaje tylko swoje pola, reszta profilu zostaje. Test łapie
  wersję, w której edycja imienia kasowała pomiary.
- **Wiersz = ikona i nazwa, BEZ podpisu z danymi** (decyzja Fryderyka z 13.11.2026: „nie chcę
  tego”). Do 12.11 pod nazwą stało „178 cm · 68,5 kg · talia 76 cm · BMI 21,6 · w normie” — usunięte
  razem z kodem, który to liczył. Ikona w miękkim niebieskim kwadracie (`.tp-sekcja-ik`, Phosphor
  bold) — mój dodatek, żeby wiersz bez podpisu nie był gołym tekstem; do zdjęcia, jeśli nie pasuje.
- **Kreska tylko MIĘDZY wierszami** (`li + li`), nie nad pierwszym i nie pod ostatnim — „prawidłowe
  oddzielenie zakładek” ze szkicu Fryderyka.

### Sekcja „Budowa ciała”: wzrost, masa, BMI (12.11.2026)

- Nazwa moja („nazwij i skończ kod” — Fryderyk). Pola: **wzrost [cm, 100–250]** i **masa ciała
  [kg, 20–300]**, przecinek albo kropka, jedno miejsce po przecinku; puste pole dozwolone.
  „1,78” we wzroście daje komunikat „Podaj wzrost w centymetrach”. Pod polami „Zaktualizowano 12 lis 2026”.
- **BMI NIE jest zapisywane** — liczy się z pól na żywo (wariant B ze starej strony). W zapisie:
  `wzrost`, `masa`, `cialoData`. **Żadnych wartości domyślnych w repo** (dane osobowe).
- **Braki pokazane wprost, nie zerami** — ten sam szkielet karty, w miejscu werdyktu krótka szara
  informacja: „—” + „Wymaga wzrostu i masy ciała”; liczba + „Ocena wymaga daty urodzenia”;
  nastolatek bez płci — „Ocena wymaga podania płci”; wiek poza zakresem — „Ocena dla wieku 13–99 lat”.
- **OCENA NIE JEST MOJA — `wspolne/bmi.js`, źródła w nagłówku pliku:**
  - **13–19 lat: WHO Growth Reference 2007** (BMI-for-age, wiek co do miesiąca, osobno dla płci).
    Tabela L/M/S skopiowana MASZYNOWO z pliku `bfawho2007.txt` pakietu `anthroplus` (oficjalny
    program WHO, GitHub `WorldHealthOrganization/anthroplus`); sposób liczenia przepisany z ich
    kodu: wiek = dni/30,4375, interpolacja liniowa między miesiącami, poprawka poza ±3 SD.
    Progi WHO: < −3 SD znaczna niedowaga, < −2 niedowaga, > +1 nadwaga, > +2 otyłość.
  - **od 19 lat i 1 mies.: klasyfikacja WHO dla dorosłych** (18,5 / 25 / 30 / 35 / 40, < 16 znaczna
    niedowaga), BMI zaokrąglone do 0,1 przed oceną. Siatka 2007 jest zbudowana tak, żeby w wieku
    19 lat schodzić się z tymi progami (+1 SD = 25,4 / 25,0; +2 SD = 29,7) — przejście bez skoku.
  - **NIE POPRAWIAĆ TABELI RĘCZNIE i nie „upraszczać” wzoru.** Zmiana jednej cyfry jest łapana
    przez weryfikację (niżej).
- **Weryfikacja przelicznika:** (1) 150 wierszy tabeli równe plikowi WHO; (2) **zestaw testowy
  WHO z tego samego pakietu (`tests/testthat/test_dataset_who2007.rds`): 485 z 485 przypadków
  w wieku 13–19 lat daje z-score zgodny co do 0,01**, w tym 32 poza ±3 SD; (3) punkty z publikacji
  (de Onis 2007) dla 19 lat; (4) progi dorosłych na granicach; (5) centyl wobec biblioteki
  statystycznej Pythona (różnica < 1e-5). Pięć celowo zepsutych wersji złapanych, w tym jedna
  zmieniona cyfra w jednej komórce. Wartości w teście strony (chłopak 16 lat 2 mies.: norma
  16,6–23,7, 64. centyl) policzone OSOBNO w Pythonie z pliku WHO — strona nie sprawdza sama siebie.
- **Czego NIE ma i dlaczego:** siatek CDC (USA) i polskich OLAF — inne próby wzorcowe, dałyby
  drugi, czasem sprzeczny werdykt. Jedno źródło = jedna odpowiedź. Jeśli Fryderyk zechce
  drugiego źródła, to osobna decyzja. **Wiek 65+: WHO nie ma osobnych progów**, choć część badań
  sugeruje łagodniejsze — nie dodawać z własnej inicjatywy.
- Wygląd: duża liczba, werdykt jako pigułka **z ikoną i słowem** (nigdy sama barwa), skala
  liniowa z czterema strefami (norma zielona, reszta neutralna, 2 px przerwy), znacznik-kropka,
  progi pod skalą **dla tej osoby**, pod spodem dwa wskaźniki: **„Norma · WHO”** (zakres) i **„Centyl”**
  (tylko 13–19 lat; skrajne jako „< 1” / „> 99”). **Bez zdań, przypisów i zastrzeżeń** — pierwsza
  wersja miała akapit z normą, źródło i „BMI nie odróżnia mięśni od tłuszczu”; usunięte 12.11 (§1a).
  BMI i progi zawsze z jednym miejscem po przecinku („30,0”). Wskaźniki mieszczą się bez łamania
  od 320 do 1400 px (275 z 275 przypadków).
- Komunikaty pól: „Podaj wzrost w centymetrach”, „Nieprawidłowa wartość”, „Zakres 100–250 cm”.
- Sondy: sekcja 153 kontrole na 4 urządzeniach (zegar strony ustawiony na 12.11.2026), **siedem
  celowo wstawionych błędów złapanych**; podpisy skali bez nakładania w 144 kombinacjach wieku,
  płci, masy i szerokości (najmniejszy odstęp 6,5 px); okno 448, edycja 140, zdjęcie 96, data 109,
  pytanie 43, najechanie 53 — bez błędów; przegląd 21 urządzeń identyczny z poprzednim.

### Obwód talii i drugi przelicznik: talia / wzrost (12.11.2026)

- **Pole „Obwód talii” jest OPCJONALNE** (decyzja Fryderyka) — etykieta „Opcjonalnie”, zakres
  40–200 cm. **Dwa przeliczniki:** bez talii działa samo BMI, dokładnie jak wcześniej; z talią
  dochodzi druga karta **WHtR** (talia ÷ wzrost) pod kartą BMI, w tym samym szkielecie: liczba,
  werdykt, skala, wskaźniki „Norma · NICE 0,40–0,49” i „Cel · NICE < połowa wzrostu”. Bez talii
  karta stoi wyszarzona z „Wymaga obwodu talii”. WHtR NIE jest zapisywany.
- **Źródło: NICE NG246** (styczeń 2025; wcześniej CG189 z 2022) — `wspolne/talia.js`, cytaty
  w nagłówku pliku. 0,40–0,49 norma, 0,50–0,59 podwyższony, ≥ 0,60 wysoki; poniżej 0,40 NICE nie
  klasyfikuje → „Poza klasyfikacją”. Ten sam dla obu płci i każdego pochodzenia; **dorośli tylko
  przy BMI < 35** (wtedy „Klasyfikacja dla BMI poniżej 35”), **dzieci i młodzież (5+) bez warunku
  BMI**. Wiek dorosły w NICE = 18 lat. Bez daty urodzenia: przy BMI < 35 ocena (przedziały wspólne),
  inaczej „Ocena wymaga daty urodzenia”. Zakres strony jak przy BMI: 13–99 lat.
- **Tekst wytycznej czytany przez wyszukiwarkę, nie wprost** — nice.org.uk, gpnotebook i kopie
  PDF są zablokowane w sieci sesji. Liczby potwierdzone cytatami ze strony NICE w wynikach
  wyszukiwania i zgodnymi źródłami wtórnymi (GPnotebook, Ashwell 2025). Przykład z tekstu NICE
  (96,5 cm / 170 cm = 0,57 → podwyższony) jest w teście jednostkowym.
- **WHtR zaokrąglany do 0,01 przed oceną** — liczba na ekranie i werdykt zawsze się zgadzają
  (0,4994 → „0,50” → „Podwyższony”). Test łapie wersję bez zaokrąglenia.
- Sondy: talia 96 kontroli na 3 urządzeniach (oczekiwania liczone w sondzie niezależnie), **siedem
  celowo wstawionych błędów złapanych**; obie skale i wskaźniki bez nakładania i obcinania
  w 545 kombinacjach (320–1400 px); strażnik „bez notatek” 882/882; pozostałe sondy bez zmian.

### Dziennik masy ciała (12.11.2026)

- **Masa jest dziennikiem, nie jedną liczbą.** `masy: [{ d: 'RRRR-MM-DD', kg }]`, rosnąco, **jeden pomiar
  na dzień** (decyzja Fryderyka: „sam dzień wystarczy”). „Masa” w profilu = zawsze OSTATNI pomiar —
  jedno źródło tej liczby. Zapis sprzed dziennika (jedno pole `masa`) wczytuje się jako jeden pomiar
  z dniem `cialoData`. `P.normujMasy` sortuje, scala dni i zaokrągla do 0,1 kg.
- **W „Budowie ciała” masa nie jest polem tekstowym**, tylko polem-przyciskiem (wartość + ›), które
  otwiera dziennik. BMI i opis sekcji liczą się z ostatniego pomiaru.
- **Dziennik to widok-dziecko** (`sekcje.waga`, `rodzic: 'cialo'`): ‹, Anuluj i Esc wracają do
  „Budowy ciała”, a nie do profilu, i **wpisane tam niezapisane pola zostają** (`otworz(powrot)`).
  Tło nie zamyka okna, gdy brudny jest dziennik ALBO jego rodzic. Rejestr sekcji obsługuje to
  ogólnie — kolejne widoki-dzieci dostają to samo za darmo.
- **Zapis jak wszędzie: zmiany robocze do wspólnego „Zapisz”.** Dodanie, poprawka i usunięcie
  zmieniają wykres i listę od razu, w danych lądują dopiero po „Zapisz”; Anuluj porzuca wszystko.
- **Wybrany układ (A) — po porównaniu trzech na zrzutach** (A: pole pod linią + kafelki + lista
  miesiącami; B: sama linia, puste punkty, wskaźniki w pasku; C: niski wykres + oś czasu jako lista).
  A wygrał, bo pole urywa się na przerwie (brak pomiarów widać od razu), a kafelki mówią tym samym
  językiem co karty BMI/WHtR. Z B wzięty wyróżniony ostatni punkt. B i C usunięte z kodu.
- **Układ:** nagłówek = duża liczba, data, pigułka „−0,3 kg od 24 paź”, przycisk „+ Dodaj”; karta
  z przełącznikiem zakresu (3 mies. · 1 rok · Wszystko, domyślnie Wszystko) i wykresem; kafelki
  Zmiana / Min. / Maks. dla zakresu (od 2 pomiarów); lista od najnowszego, miesiącami: dzień +
  skrót dnia tygodnia, masa, różnica do poprzedniego pomiaru, ›.
- **Wykres — zasady, nie kosmetyka:**
  - **oś pozioma to prawdziwy czas** (odstęp ∝ liczbie dni), bo pomiary są nieregularne; prawy brzeg
    = dziś; oś Y dopasowana do danych (linia, nie słupek), podpisy po prawej;
  - **odcinki proste**, bez wygładzania — wygładzanie zmyślałoby wartości między rzadkimi pomiarami;
  - **przerwa > 30 dni (`PRZERWA_DNI`) = linia kropkowana i bez pola pod nią**;
  - jedna barwa (`--s-akcent`), punkty z pierścieniem w kolorze tła, ostatni większy;
  - **wskazanie palcem/myszą/strzałkami zmienia NAGŁÓWEK** (liczba, data, różnica) — odczyt nad
    wykresem, nie dymek pod palcem; zmiana atrybutów, bez przerysowania; Esc zdejmuje wskazanie;
  - podpisy osi czasu: miesiące (styczeń z rokiem), w krótkim okresie tygodnie, rzedną, gdy
    brakuje miejsca. Bez trendów i prognoz.
- **Arkusz pomiaru** (`<dialog id="tp-pomiar">`): data (natywne pole daty, domyślnie dziś, max dziś)
  i masa (podpowiedź = ostatni pomiar). Dzień z pomiarem → „Ten dzień ma już pomiar 68,5 kg” i przycisk
  „Zastąp”. Edycja: „Edytuj pomiar”, „Gotowe”, „Usuń” po lewej; przeniesienie na inny dzień działa.
  **Usunięcie bez pytania, z paskiem „Usunięto pomiar z 7 lis · Cofnij”** (6 s) — szybsze niż okienko,
  a pomyłka odwracalna (plus Anuluj całego dziennika).
- **Masa zawsze z jednym miejscem po przecinku** (`P.kg`: „69,0”, nie „69”).
- **Pole daty w Chromium pokazuje „11/12/2026”** — to format testowej przeglądarki; Safari z polskim
  językiem pokaże „12 lis 2026”. Sprawdzić na iPadzie.
- Sondy: dziennik 178 kontroli na 4 urządzeniach (oczekiwania liczone w sondzie z danych przykładowych,
  m.in. proporcja odstępów do dni, liczba odcinków przerywanych, wskaźniki dla każdego zakresu),
  **osiem celowo wstawionych błędów złapanych** (oś po indeksie zamiast czasu, brak przerw, Anuluj
  zapisujące, dubel dnia, martwe „Cofnij”, zakres ignorowany, rodzic nieodświeżony po powrocie,
  nagłówek ślepy na wskazanie); układ 336 kombinacji (4 zestawy danych × 28 szerokości × 3 zakresy)
  bez nakładania i obcinania; sekcja przebudowana na masę z dziennika 145; strażnik „bez notatek”
  1681 (skróty typu „3 mies.” dozwolone); najechanie 71.

### Sekcja „Strefy treningowe” (13.11.2026)

- Drugi wiersz listy, ikona `gauge`. Nazwa od Fryderyka. Dwie podzakładki „Tętno” i „Moc”,
  opisane niżej.
- Inspiracja: zakładki Stravy (Heart Rate · Power · Pace), **styl własny**: dwie równe kolumny na
  całą szerokość, ikona (`heartbeat`, `lightning`) + nazwa, aktywna ciemna z niebieską ikoną,
  nieaktywna szara; pod spodem cienka linia, a po niej **przesuwa się zaokrąglony pasek akcentu
  o szerokości NAPISU** (nie całej kolumny), animacją 0,32 s.
- **Pozycja paska mierzona `getBoundingClientRect` względem paska zakładek.** Pierwsza wersja
  dodawała `offsetLeft` przycisku do `offsetLeft` ikony, które już liczy się od paska zakładek —
  pasek pod „Moc” uciekał poza ekran. Złapane na zrzucie; test łapie tę mutację.
- Wzorzec ARIA zakładek (`tablist` / `tab` / `tabpanel`, strzałki ← →, fokus na aktywnej).
  Wybrana podzakładka pamiętana do przeładowania strony. „Zapisz” zapisuje ustawienia Tętna.
- Klasy `.tp-podzakladki` są ogólne — **następne podzakładki gdziekolwiek w profilu: ten sam
  komponent**, nie nowy styl.
- Sondy: 59 kontroli na 4 urządzeniach, **cztery celowe błędy złapane** (pasek liczony od złego
  rodzica, oba panele naraz, podpis pod nazwą sekcji, brak kreski między wierszami).

### Strefy tętna: kalkulator i strefy własne (13.11.2026)

- **Na górze przełącznik „Licz strefy automatycznie”** (styl iOS, prośba Fryderyka ze zrzutem).
  Cały wiersz jest przyciskiem `role="switch"`; gałka rozciąga się przy wciśnięciu jak w iOS; kolor
  włączonego = akcent strony, nie zieleń iOS.
- **Włączony:** kafelki czterech metod (`role="radio"`, strzałki), pod nimi **tylko pola, których
  wybrana metoda potrzebuje**: % tętna maks. → tętno maks.; rezerwa tętna (Karvonen) → maks.
  i spoczynkowe; Friel (7 stref) i Coggan (5) → tętno progowe. **Bez daty urodzenia i bez wzoru
  na HRmax** — decyzja Fryderyka („w metodzie a i b daj tylko HR max”). Pola są wspólne dla metod:
  wpisane tętno maks. zostaje po przejściu z A na B.
- **Wyłączony:** pięć stref własnych. **Pierwsza strefa nie ma dolnej granicy, ostatnia górnej**
  (decyzja Fryderyka: „leci do nieskończoności”) — od 14.11 stoją tam stałe okienka „0” i „∞” (niżej). „Do” strefy i „od” następnej to
  JEDNA granica: wpisanie jednego uzupełnia drugie, więc dziura ani nakładanie nie są możliwe.
- **Wyjście do stref własnych jest zawsze na widoku:** przełącznik na górze + pigułka „Dostosuj
  ręcznie” nad listą, która przenosi wyliczone strefy do własnych i wyłącza kalkulator (7 stref
  Friela → 5: Z5 = 5a + 5b + 5c). Samo wyłączenie przy PUSTYCH strefach własnych też startuje od
  wyliczonych; przy wypełnionych niczego nie nadpisuje.
- **Lista stref jest jedna dla obu trybów** — wyliczone liczby zamieniają się w pola na tych samych
  miejscach. Wiersz: pasek koloru, „Z2 Wytrzymałość”, pod spodem przedział procentowy (tylko
  kalkulator), kolumny Od – Do.
- **Liczenie: `wspolne/strefy-tetna.js`, jedna reguła dla wszystkich metod** — tętno należy do
  wyższej strefy, gdy jest RÓWNE progowi albo wyższe; początek strefy = sufit progu. Każda
  całkowita wartość ma dokładnie jedną strefę. Progi Coggana i Friela = dolna granica następnej
  strefy z publikacji (Coggan 69/84/95/106 %, Friel 81/90/94/100/103/107 %).
- **Podpisy procentowe liczą się z progów, nie są wpisane ręcznie** (`S.procenty`), w zapisie
  „69–84%” = od 69 do poniżej 84 — to samo, co źródła piszą w całych procentach jako „69–83%”.
  Pierwsza wersja miała podpisy przepisane ze źródeł i przy Cogganie mówiła co innego niż liczby.
- **Zapis: `strefyTetna` w profilu** = `{ auto, metoda, hrmax, hrspocz, lthr, wlasne }`, wyłącznie
  dane wejściowe (wariant B). Zepsuty wpis stref wraca do „nieustawione”, **reszta profilu zostaje**.
  Błędne pole schowane (inna metoda) nie blokuje zapisu — zostaje przy zapisanej wartości.
- Zakresy: tętno maks. 120–240, spoczynkowe 30–100, progowe 100–230, strefy własne 40–250
  (250, żeby „Dostosuj ręcznie” z każdej metody dawało poprawne strefy: Coggan przy LTHR 230 → Z5 od 244).
- **Rampa kolorów: pasek przy krawędzi, nie kolorowy znaczek z napisem.** Środkowe stopnie rampy
  (L ≈ 0,62–0,72) nie dają kontrastu 4,5:1 ani z białym, ani z ciemnym pismem — policzone. Pasek
  to dekoracja, strefę mówi napis „Z1”. Hexy z OKLCH (jasność 0,84 → 0,51), osobno dla 5 i 7 stref.
- **Telefon: kolumny liczb 46 + 12 + 46 px** — zmierzone: najdłuższa para „Z2 Wytrzymałość”
  / „Z5a Nadprogowa” to 114 px, liczba „188” 27 px; przy 320 px nazwa ma 121 px. Pierwsza wersja
  (52 px) ucinała „Wytrzymał…”.
- **Kafelki metod: dwie kolumny od 320 px treści, tytuł zawsze w jednej linii.** „% tętna maks.”
  ma 102 px przy 14,5 px; kółko wyboru 16 px i odstęp 12 px dają mu przy iPhonie 15 Pro 111 px.
  Pierwsza wersja (15 px, odstęp 14, kółko 18) łamała „% tętna / maks.” na iPhonie — miara
  sprawdzała tylko wyjście poza kafelek, nie liczbę linii; teraz sprawdza oba.
- Sondy (sesja 13.11): kalkulator **26 939 kontroli** — niezależna klasyfikacja każdego tętna 0–260
  dla KAŻDEGO dozwolonego wejścia każdej metody, plus „Dostosuj ręcznie” z każdego wejścia;
  zakładka 186 kontroli na 4 urządzeniach (oczekiwane liczby liczone w sondzie arytmetyką
  całkowitą), **14 celowych błędów złapanych** (zaokrąglanie zamiast sufitu, niepołączone pola,
  nadpisywanie własnych, krzyk w trakcie pisania, złe scalanie Friela, wszystkie pola naraz, zapis
  mimo błędu, podpisy procentów, pole „od” w Z1, zepsuty wpis kasujący profil, „Zapisz” ślepe na
  granice, Karvonen bez spoczynkowego, za szerokie kolumny, tytuł kafelka w dwóch liniach); układ
  545 kombinacji 320–1400 px (5 stanów × co 10 px);
  strażnik „bez notatek” 2431 (skróty „maks.” dozwolone tylko w etykiecie do 3 słów — sprawdzone
  na wstawionym zdaniu); najechanie 89.

### Strefy mocy i wspólny kalkulator (13.11.2026)

- **Research: `docs/strefy-mocy-research.md`.** Wniosek: prawie każdy system stref mocy to procent
  JEDNEJ liczby progowej (FTP albo CP). Prawdziwe różnice są w tym, skąd ta liczba się bierze.
  Rekordy na odcinkach liczy CP (dwa wysiłki) i 4DP Wahoo (5 s / 1 min / 5 min / 20 min, zamknięte).
- **Model stref: Coggan, 7 poziomów** (≤ 55 · 55–75 · 75–90 · 90–105 · 105–120 · 120–150 · > 150 %
  progu). Ten sam co Strava, TrainingPeaks, Garmin i stara strona; GoldenCheetah liczy go od CP
  (sprawdzone w kodzie źródłowym). Nazwy: Regeneracja, Wytrzymałość, Tempo, Próg, VO2max, Beztlenowa,
  **Sprint** (Z7 = nerwowo-mięśniowa; pełna nazwa ma 136 px i nie mieści się na telefonie).
- **Cztery kafelki = cztery sposoby wyznaczenia progu, wszystkie dają te same 7 stref:**
  FTP wpisane · Test 20 min (FTP = 0,95 × średnia) · Test rampowy (FTP = 0,75 × najlepsza minuta) ·
  Critical Power z dwóch maksymalnych wysiłków: CP = (P₂t₂ − P₁t₁)/(t₂ − t₁), W′ = (P₁ − P₂)·t₁t₂/(t₂ − t₁).
  Dzięki temu „Dostosuj ręcznie” przenosi strefy 1:1 (7 → 7). Odrzucone: iLevels i 4DP (zamknięte),
  Seiler (LT1 z laboratorium), warianty Zwifta/TrainerRoada (te same progi przesunięte o kilka %).
- **Reguła granic INNA niż przy tętnie, i to celowo:** Coggan pisze „Z1 ≤ 55%”, więc moc równa progowi
  zostaje w niższej strefie (górna granica = floor(p% × próg)); źródła tętna piszą „Z1 < 81%”, więc
  tam równa idzie wyżej. Każda reguła idzie za znakiem w swoim źródle. FTP 210 daje dokładnie strefy
  starej strony: 0–115 · 116–157 · 158–189 · 190–220 · 221–252 · 253–315 · 316+.
- **Próg wyliczony zaokrąglany do pełnego wata, strefy liczą się z tej liczby** — ręczne przeliczenie
  z ekranu daje to samo. Wszystko na liczbach całkowitych (19/20 zamiast 0,95; procent × próg / 100).
- **Zakresy okrągłe, dobrane tak, żeby z testów nigdy nie wyszedł zły próg:** FTP 50–700, 20 min
  50–750, minuta 50–950 W (próg 38–713 W mieści się w 30–750). CP z dwóch wysiłków potrafi wyjść
  dowolne, więc tylko ono ma komunikat „CP poza zakresem 30–750 W”. Czasy: krótki 2–10 min, długi
  8–40 min, **różnica ≥ 5 min**, krótszy musi mieć wyższą moc. Strefy własne 10–1500 W.
- **Kafelki wyniku pod polami:** próg wyliczony (FTP z testu albo CP — przy wpisanym FTP nie, bo
  powtarzałby pole), W′ przy CP, **W/kg z ostatniego pomiaru masy w profilu** (bez masy kafelka nie ma).
  W′ ≥ 100 kJ (fizjologicznie niemożliwe, czyli błąd we wpisie) bez ułamka, żeby się mieściło.
- **Błąd między polami CP:** na liście stref od razu krótka informacja „Wymaga poprawnych wysiłków”,
  pełny komunikat pod polami dopiero po wyjściu z grupy; „Zapisz” blokuje i stawia fokus na polach.
- **Rampa bursztynowa** (OKLCH, jasność 0,85 → 0,52), tętno zostaje czerwone; rampę wybiera atrybut
  `data-rodzaj` na panelu.
- **JEDEN kalkulator dla obu zakładek: `kalkulatorStref(panel, moduł, id, poZmianie)` w `app.js`.**
  Moduł (`STREFY_HR`, `STREFY_MOC`) opisuje metody, pola (`POLA`: etykieta, jednostka, zakres, brak),
  granice i komunikaty; kalkulator buduje z tego DOM i zachowanie. Treść paneli powstaje w JS, klasy
  wspólne `tp-sk-*` (do 13.11 `tp-hr-*`), identyfikatory z przedrostkiem zakładki (`tp-hr-…`, `tp-pw-…`).
  **Nowa metoda = wpis w module, nie kod w `app.js`.** Jeden „Zapisz” zapisuje TYLKO zakładki ze
  zmianami; błąd sprawdzany najpierw w otwartej zakładce, a błąd w drugiej przełącza na nią.
- Zapis: `strefyMocy` w profilu = `{ auto, metoda, ftp, p20, pmin, t1, w1, t2, w2, wlasne }`; kopia pól
  w `profil.js` idzie po kluczach `DOMYSLNE` modułu. Zepsuty wpis → „nieustawione”, reszta profilu zostaje.
- Sondy (sesja 13.11): kalkulator mocy 737 warunków ≈ 870 tys. porównań — każdy próg 30–750 × każda
  moc 0–1200 W, każde wejście testów, siatka wysiłków CP ze sprawdzeniem modelu (praca = CP·t + W′),
  „Dostosuj ręcznie” z każdego progu; **8 mutacji modułu złapanych** (jedna dopiero po poprawce
  testu, który przy oczekiwanej odmowie tylko liczył trafienia, zamiast zgłaszać pomyłkę);
  zakładka Moc 40 kontroli na urządzenie (oczekiwane waty z definicji, przeszukaniem po kolei),
  w tym zapis obu zakładek naraz i przełączenie na zakładkę z błędem; układ 763 kombinacji
  320–1400 px (7 stanów, kafelki wyniku przy skrajnych danych); strażnik i najechanie z nowymi stanami.

### Strefy: okienka 0 i ∞, FTP przy strefach własnych, „Aktualizuj FTP z jazd” (14.11.2026)

- **Skrajne granice stref MAJĄ okienka** — poprawka Fryderyka: „okienka w strefach zniknęły; ma być
  niedostępne do edycji, ale mają istnieć z wartościami nieskończoność i 0”. Dolna granica pierwszej
  strefy = stałe okienko „0”, górna ostatniej = „∞”, w obu podzakładkach. W strefach własnych to szare
  okienko (`.tp-sk-wart.staly`): nie pole tekstowe, bez fokusu, bez reakcji na najechanie, kursor
  „niedostępne”. W kalkulatorze „0” i „∞” szarym pismem. Myślnik stoi w każdym wierszu.
  Zastępuje decyzję z 13.11 („tam nie ma pola”).
- ~~Pole FTP przy wyłączonym kalkulatorze, przepisywanie FTP z testu przy wyłączeniu~~ — zastąpione
  sekcją „Parametry” (niżej) tego samego dnia.
- **Przełącznik „Aktualizuj FTP z jazd”** (jak automatyczne wykrywanie FTP w Zwifcie) — `S.PRZELACZNIKI`, zapis `strefyMocy.ftpAuto`
  (domyślnie wyłączony; stary zapis bez pola = wyłączony; od przebudowy niżej stoi w sekcji „Parametry”
  pod FTP, osobną kartą). **DZIŚ NIC NIE ROBI — jazd na stronie jeszcze
  nie ma. ZAMIAR NA PÓŹNIEJ (polecenie Fryderyka „zapamiętaj”):** po podłączeniu prawdziwych jazd,
  przy `ftpAuto = true`, strona sama aktualizuje FTP z jazd z pomiarem mocy. Metodę ustalić wtedy
  z Fryderykiem (kandydaci: CP z krzywej mocy z ostatnich tygodni; 0,95 × najlepsze 20 min); pewnie
  jak w Zwifcie — podnosi po jeździe, która pokazała wyższy próg. Pamiętać, że FTP to decyzja Fryderyka
  (stara strona, 19.09.2026): przy wyłączonym przełączniku strona NIGDY nie rusza FTP sama.
- Sondy: mutacje złapane — okienka 0/∞ znikające, okienko 0 edytowalne, brak pola FTP przy strefach
  własnych, przełącznik niezapisywany, FTP z testu nieprzechodzące, okienko z kursorem zwykłym.

### Strefy: sekcje „Parametry” i „Strefy” — porządek (14.11.2026)

Fryderyk (zrzut z iPada, metoda CP): „strona sobie policzyła, a pola [FTP] nie ma”. Chciał **pola FTP
zawsze w jednym i tym samym miejscu, niezależnie od kalkulatora i metody**, do tego **okienko mocy
progowej**, też niezależne, a w tętnie **niezależne tętno maks. i spoczynkowe**; „mamy mały chaos,
uporządkuj, żeby użytkownik widział co, jak i gdzie”.

- **Każda podzakładka ma dwie sekcje** (nagłówki wersalikami, kreska między nimi):
  - **PARAMETRY — zawsze na górze, zawsze te same, w obu trybach.** Moc: **FTP** (pole; obok etykiety
    W/kg z masy w profilu) i **Moc progowa** (okienko tylko do odczytu, kłódka, kursor „niedostępne”) +
    przełącznik „Aktualizuj FTP z jazd”. Tętno: **Tętno maks.** i **Tętno spocz.** (pola).
  - **STREFY** — przełącznik „Licz strefy automatycznie”, kafelki metod, **pola metody tylko te, których
    nie ma w parametrach** (tętno progowe; średnia 20 min; minuta rampy; dwa wysiłki CP), W′ przy CP,
    nagłówek „Granice” + „Dostosuj ręcznie”, lista. Jednostka listy w wierszu nagłówka kolumn (OD/DO).
- **Moduł mówi, co jest parametrem: `S.PARAMETRY`** (moc `['ftp']`, tętno `['hrmax','hrspocz']`).
  Metoda „FTP” / „% tętna maks.” / „Rezerwa tętna” nie ma już własnych pól — bierze je z parametrów.
  Parametry są sprawdzane przy „Zapisz” ZAWSZE (stoją na widoku).
- **Moc progowa = próg, z którego liczą się strefy** (`S.progAktualny`): metoda FTP → FTP, test 20 min →
  0,95 × średnia, rampa → 0,75 × minuta, CP → CP; pod okienkiem źródło („Test 20 min”, „Critical Power”);
  przy strefach własnych „—” i „Strefy własne”. FTP to wartość zawodnika, moc progowa to wynik kalkulatora
  — świadomie dwa okienka, bo FTP i CP to nie to samo (research). Interpretacja moja; jeśli Fryderyk
  miał na myśli drugie POLE do wpisania, to do zmiany.
- **„Ustaw jako FTP”** pod okienkiem (strzałka w lewo, w stronę pola FTP): gdy metoda wyliczyła próg inny
  niż FTP, jedno dotknięcie przepisuje go do FTP — jak akceptacja wyniku testu w Zwifcie. Zastępuje
  ciche przepisywanie przy wyłączaniu kalkulatora (`przyWylaczeniu`, usunięte). Strona nigdy nie zmienia
  FTP sama.
- **„Cofnij” po „Ustaw jako FTP”** (14.11.2026, Fryderyk: „nie mogę tego cofnąć”): ten sam przycisk
  zmienia się w „↺ Cofnij” i przywraca FTP sprzed przepisania; znika, gdy FTP zmieni się ręcznie.
  **Przycisk niewidoczny ZAJMUJE miejsce** (`visibility: hidden`, nie `display: none`), a na wąskim
  ekranie źródło i przycisk stoją zawsze w dwóch liniach — inaczej pojawienie się przycisku albo zmiana
  napisu przesuwały wszystko niżej (zmierzone: 17 → 36 px na iPhonie 15 Pro; sonda to łapie).
  Tętno nie ma takiego przycisku — nic tam nie przepisuje jednej wartości w drugą.
- Kafelki wyniku: tylko W′ przy CP (próg jest w okienku, W/kg przy FTP).
- **„Tętno spocz.”, nie „Tętno spoczynkowe”** — pełna etykieta łamała się na iPhonie SE i pola stały
  nierówno (złapane miarą: „etykieta parametru w dwóch liniach; pola parametrów nierówno”).
  „Granice · ud./min” łamało się tak samo — jednostka przeszła do wiersza OD/DO.
- Sondy: moc 47 / tętno 47 kontroli na urządzenie (m.in. kolejność sekcji, FTP i okienko NAD
  przełącznikiem kalkulatora, pola przy każdej metodzie i w strefach własnych, „Ustaw jako FTP”);
  **8 mutacji złapanych** (FTP znikające przy metodzie, brak tętna spocz. w parametrach, przycisk
  niewidoczny, przycisk niezapisujący, okienko pokazujące FTP zamiast progu, W/kg z innej masy,
  parametry pod kalkulatorem, długa etykieta); układ obu zakładek co 10 px od 320 do 1400.

### Pusta część okna profilu — co ma tam trafić

Fryderyk (12.11.2026): **tylko dane zdrowotne i fizyczne, informacje o nim — nie analizy
treningów.** Lista pomysłów do wyboru: `docs/profil-pomysly.md` (85 pozycji z źródłami).
**Nic z niej nie jest jeszcze decyzją** — wybiera Fryderyk. **Dane zdrowotne nigdy do `dane.js`
ani żadnego pliku w repo** — repo jest publiczne.

## 5b. NA CZYM STANĘLIŚMY — 5.12.2026 (przeniesienie do nowej sesji)

Poprzedni czat zapełnił się i Fryderyk przeniósł pracę do nowej sesji. Cały postęp jest w repo
(stan w chwili przeniesienia: `9d1b03d`; późniejsze zmiany — `git log`) i w tym pliku. **Sondy (testy) są w `testy/`** — instrukcja w `testy/README.md`;
do 5.12 żyły tylko w pamięci starej sesji.

- **Zrobione:** okno „Athlete’s profile” — edycja, zdjęcie, data urodzenia, Budowa ciała (BMI WHO,
  WHtR NICE, dziennik masy), Strefy treningowe (Tętno i Moc: Parametry + kalkulator + strefy własne).
  **5.12:** sekcje jako trzy kafle z żywymi rysunkami + sekcja **Sprzęt**: po trzech propozycjach wybrana A, podzielona
  na zakładki A Garaż · B Części · C Wyposażenie (§5a).
- **Następny krok w Sprzęcie (zapowiedź Fryderyka): działanie okienka „Dodaj rower”** — razem z nim zapis.
  **Do sprawdzenia na iPadzie:** przewijanie kółkiem/gładzikiem nad kartami (Chromium błędu nie odtwarza).
- **Otwarte pytanie do Fryderyka:** „Moc progowa” — okienko z wyliczonym progiem (tak jest teraz),
  czy drugie POLE do wpisania? Czeka na odpowiedź.
- **Zamiar na później:** przełącznik „Aktualizuj FTP z jazd” (zapisany, jeszcze nic nie robi — §5a).
- **Kierunki, które mu zaproponowałem 5.12 (wybór należy do niego):** 1) podłączyć prawdziwe jazdy
  z `Kolarstwo/surowe/` — moja rekomendacja, reszta strony stoi na danych zmyślonych; 2) wspólny
  zapis w chmurze; 3) czas w strefach / TSS / forma z prawdziwych jazd; 4) automat FTP; 5) kolejne
  sekcje profilu z `docs/profil-pomysly.md`; 6) AI na koniec.
- Ryzyko nazwane wprost (stara strona, CLAUDE.md §9): budowanie strony wypierające trening.

## 6. Otwarte, nierozstrzygnięte

- **Prawdziwe dane** — strona stoi na przykładowych. Podłączenie danych ze starej strony
  (`dane.js` jako `window.DANE`) to osobny krok.
  **Pełne dane każdej jazdy leżą w repo `Kolarstwo`, katalog `surowe/`** (od 11.11.2026):
  szczegóły jazdy i wszystkie 11 strumieni w pełnej rozdzielczości, bez zaokrągleń,
  dociągane co noc. Format w `Kolarstwo/surowe/README.md`. Tam, a nie w Kolarstwie2,
  bo klucze Stravy są w sekretach tamtego repo. **Na stronie nic się od tego nie
  zmieniło** — decyzja Fryderyka: najpierw zebrać dane, AI na koniec.
- **AI** — propozycja z 11.11.2026, jeszcze nie decyzja: Cloudflare Worker + Claude
  przez API, „kod liczy, model interpretuje”. Fryderyk: „AI dodamy na koniec”.

## 6a. SPRAWDZANIE PROPORCJONALNE DO ZMIANY (6.12.2026)

Fryderyk zapytał, czemu każda poprawka trwa dziś tak długo, choć miesiąc temu szło gładko. Powód: protokół
sprawdzania urósł do 25 sond, przemiatania szerokości co 10 px, mutacji i pełnej regresji (~30 min) — puszczanej
przy KAŻDEJ zmianie, nawet jednego przycisku. Od 6.12:
- **zmiana w jednej sekcji** → sonda tej sekcji (urządzenia + szerokości) + sondy, które jej dotykają
  (najechanie, „bez notatek”, kafle), + mutacje TYLKO dla nowych kontroli;
- **pełna regresja `wszystko.sh`** → tylko przy zmianie wspólnej: ramy strony, `web.css`, reguł ogólnych w
  `style.css`, czcionek, `app.js` poza rejestrem jednej sekcji — i przed większym wydaniem;
- mutacje dalej obowiązkowe dla każdej NOWEJ kontroli (6.12 dwie z siedmiu przeszły przy pierwszej wersji sondy —
  bez mutacji nikt by nie wiedział, że kontrola jest ślepa).

## 7. Praca między urządzeniami — lekcja z 11.11.2026

Praca z sesji na Macu nie była nigdzie widoczna z iPada: sesja działała lokalnie, a jedyną
wspólną pamięcią jest GitHub. **Każdą zmianę kończyć wysłaniem na GitHuba**, a decyzje
dopisywać tutaj — inaczej żyją na jednym urządzeniu, tak jak koszulki w `localStorage`
na starej stronie.

---

## 6.12.2026 — Kreator roweru („Dostosuj rower”), szosa

Zamówienie Fryderyka: dostosowanie rowerów z edycją, wyraźny podział szosa / trenażer (zaczynamy od szosy),
10 modeli ramy o różnej geometrii, koła, kolor jednolity albo wzór z barwami dla każdej części, i najważniejsze —
nazwa. Najpierw projekt interfejsu (`docs/kreator-roweru.md`), potem kod. „Dodaj rower” zostaje nieczynne.

**Zbudowane:** `wspolne/rower-wyglad.js` (katalog: 10 ram — Strzała, Piórko, Klasyk, Maraton, Fala, Maszt, Igrek,
Kratownica, Pościg, Taran; 10 zestawów kół; 20 barw; 10 wzorów; wykończenia; geometria z prawdziwych wymiarów
w mm — stack, reach, kąty, długości rur; rysunek SVG, który zastąpił stary rysunek z `sprzet.js`; zapis
`k2.rowery`) i `wspolne/rower-kreator.js` (widok). Rysunki ram sprawdzone na arkuszu próbnym przed wpięciem —
poprawione po nim: mieszek amortyzatora Maratonu zasłonięty podkładkami, pas tęczy za nisko, gwiazdy za małe,
szczęka tylnego hamulca Klasyka w oponie, Pościg za mało inny (dziś: górna rura opada do przodu, niska główka),
napis nieczytelny na szachownicy (dostał obrys).

**Błędy złapane w przeglądarce przed wysłaniem:**
- Garaż po ponownym otwarciu Sprzętu wracał na zakładkę A — zerowanie wpisane razem z obsługą powrotu
  z kreatora. Złapała to istniejąca sonda `sprzet.js` (4 błędy, po jednym na urządzenie).
- Na iPadzie z kursorem samo kliknięcie obok nazwy „dotykało” pole, więc później błąd nazwy wyskakiwał już
  w trakcie pisania. Teraz pole jest dotknięte dopiero, gdy coś w nim wpisano.
- Przez zaokrąglone rogi przyklejonej sceny prześwitywały opcje spod spodu — biały podkład `.rk-scena-w`.
- Paleta na telefonie miała 4 kolumny i zajmowała pół ekranu — teraz 7 (5 poniżej 300 px).
- Na niskim telefonie (iPhone ma w Safari ok. 660 px) scena odklejała się i przy wyborze barw roweru nie było
  widać — teraz zostaje przyklejona, ściśnięta.
- Na iPhonie SE „Trenaż…” i „Meta…” ucięte, a przegląd szerokości tego nie widział: „Metalik” wystawał o 1 px,
  a sonda dopuszczała 1 px tolerancji. Tolerancja zdjęta (1 px wystarcza przeglądarce do wielokropka).
  Do tego reguły dla najwęższego stały w CSS PRZED regułami bazowymi, więc były po cichu nadpisywane.
- Domyślna nazwa ucięta na iPadzie pionowo (820 px: „Superior Road X”) i na SE — ołówek z licznikiem zabierały
  74 px. Teraz licznik pokazuje się przy pisaniu w miejscu ołówka, a pismo liczy się z szerokości pola.
- Kontener zapytań: pole nazwy stało się drugim kontenerem, więc nienazwane `@container` w środku sceny pytałyby
  o złe pudełko — kontener kreatora nazwany `rk`.
- Pigułka podsumowania: głęboko w palecie dotknięcie „Rama” zmieniało zakładkę, ale zostawiało widok na dole,
  z zakładkami schowanymi pod sceną. Teraz zakładki stają tuż pod sceną.
- Stary rysunek roweru w `sprzet.js` (geometria, `S.svg`, 141 linii) był po wpięciu `rower-wyglad.js` martwym kodem
  — nadpisany, używany tylko przez siebie. Usunięty, żeby w repo był jeden rysunek roweru, a nie dwa do pomylenia.
- Przypadkowa kopia `wspolne/wykresy.js` w korzeniu repo (z błędnego polecenia w sesji) — usunięta przed commitem.

**Sondy:** nowa `testy/kreator.js` — 3700 kontroli (4 urządzenia + szerokości 320–1400 × 2 wysokości × 4 stany);
„bez notatek” dostała 7 stanów kreatora, najechanie 13 pól. `sprzet.js` 7414, kafle 2254, najechanie 164,
„bez notatek” 5089 — wszystko 0 błędów. **Mutacje: 11 złapanych, jedna ślepa (poprawiona):** „Zapisz” zawsze czynne, zapis
nietrwały, zgubiona pamięć barw wzoru, błąd nazwy po samym kliknięciu, trenażer czynny, ucięty opis kół,
Losuj bez reakcji na kursor, stara wielkość pisma nazwy, licznik niewidoczny przy pisaniu, segment bez
poprawki dla SE, przewijanie pigułki pod scenę (pierwsza wersja tej kontroli była ślepa — gałąź kodu, którą
sprawdzała, nigdy się nie uruchamiała; zastąpiona prawdziwym przypadkiem).


---

## 6.12.2026 — Kreator roweru, druga runda: czasówki, napis, zapis z pytaniem, skok widoku

Zgłoszenie Fryderyka po pierwszej wersji, pięć rzeczy naraz:

1. **„Jak cokolwiek nacisnę, przenosi mnie na górę.”** W Chromium nie do odtworzenia — ani myszą, ani
   dotykiem, ani na emulowanym iPhonie. To zachowanie Safari: po przebudowie kawałka panelu (paleta,
   pigułki części) przeglądarka przewija okno, żeby pokazać element z fokusem albo kotwicę przewijania,
   która zniknęła z DOM. Naprawa w dwóch warstwach: (a) **mniej przebudów** — barwa, slot, wykończenie
   i przełącznik jednolity/wzór aktualizują istniejące węzły, a tam, gdzie przebudowa zostaje, nowa
   zawartość powstaje na odłączonym węźle i wchodzi jednym ruchem; (b) **straż przewijania** — przy
   dotknięciu opcji kreator zapamiętuje położenie i przez 0,8 s cofa każde przewinięcie, którego nie
   zrobił palec, kółko ani klawisz. Sonda emuluje skok Safari (synchronicznie i 80 ms po kliknięciu).
   **Do potwierdzenia na prawdziwym iPadzie.**
2. **Pościg jako prawdziwa czasówka.** Stara kierownica baranka wchodziła w przednią oponę 650c, a takiego
   roweru nikt nie jeździ. Teraz: koła 700c, kokpit TT (podstawa z dźwigniami, podkładki pod przedramiona,
   przedłużki z zagięciem), siodło wysunięte do przodu, niska główka. **Kratownica — moim zdaniem najsłabsza
   z dziesięciu** (jedyny wyróżnik to tylne widełki wpięte w górną rurę, a poza nim to kopia Piórka;
   już w pierwszym raporcie pisałem, że różni się najsłabiej) — zamieniona na **Klingę**, triathlon: bez tylnych widełek, bento, bidon między przedłużkami.
   Zapisana Kratownica wraca do ramy domyślnej. Sonda liczy w Node, że żaden kokpit nie wchodzi w oponę.
3. **Napis na ramie:** slot „Napis” w Kolorze, z kafelkami Auto (kontrast) i Brak. Pole `wyglad.napis`.
4. **„Zmienia się dopiero po Zapisz.”** Szczerze: Garaż już wcześniej nie zmieniał się przed „Zapisz”, ale
   ekran tego nie mówił — kreator wyglądał, jakby każde dotknięcie było zapisem. To był błąd projektu,
   nie kodu. Teraz stopka mówi „Niezapisane zmiany”, a „Zapisz” otwiera okienko Teraz → Nowy
   z ostrzeżeniem, że poprzedni wygląd przepadnie. Nie / Esc / tło nic nie zapisują.
5. Trenażer — następny krok.

**Błędy złapane po drodze:**
- Indeks slotu „Napis” przesuwał się przy przejściu Jednolity ↔ Wzór i przy Losuj (inna liczba części) —
  liczony teraz przed zmianą.
- Segment (Połysk · Mat · Metalik) pamiętał wybór z chwili rysowania; po aktualizacjach w miejscu był
  nieaktualny i drugie dotknięcie nic nie robiło — czyta stan z DOM.
- **Straż na `Date.now` nie wygasała w sondach**, bo Playwright zamraża ten zegar (`setFixedTime`) —
  przeniesiona na `performance.now()`. W prawdziwym Safari też pewniejsze: zegar ścienny potrafi skoczyć.
- Straż cofała programowe przewinięcia sond (i przewinięcie przy najechaniu Playwrighta) — sondy czekają
  > 0,8 s po kliknięciu. Przy okazji wyszło, że stara kontrola pigułek była po cichu osłabiona — sprawdza
  teraz prawdziwą głębokość przewinięcia.

**Sondy:** kreator 4872, „bez notatek” 5517, najechanie 171, Sprzęt 7414, kafle 2254 — 0 błędów; pełna
regresja i 21 urządzeń bez różnic. **Mutacje: 13 z 13 złapanych** — stara geometria Pościgu (kokpit w oponie),
straż bez przywracania, kółko myszy niekasujące straży, przebudowa palety przy każdej barwie, nieaktualny wybór
w segmencie, slot napisu zerowany przy zmianie wzoru, napis rysowany mimo „Brak”, zepsuta normalizacja napisu,
„Zapisz” bez pytania, „Nie” zapisujące, brak znacznika „Niezapisane zmiany”, zły tekst ostrzeżenia, „Tak, zapisz”
szarzejące pod kursorem.

**Przy okazji: fałszywy alarm w sondzie daty urodzenia.** Pełna regresja pokazała „Dzień” nie mieści się w polu
na iPhonie SE (42 > 32 px). Błąd był też na commitach sprzed kreatora, a na zrzucie „Dzień” stoi w całości.
Przyczyna w sondzie: Chromium podaje `clientWidth` pola `<input>` już bez paddingu, a sonda odejmowała go drugi
raz. Teraz liczy z pudełka (szerokość − ramka − padding): 44 px miejsca, 109 z 109 kontroli. Mutacja (pole dnia
zwężone do 44 px) złapana na dwóch telefonach.

## 6.12.2026 — Kreator roweru, trzecia runda: rama bez prześwitu, trenażer, rower smart, „Dodaj rower”

Zgłoszenie Fryderyka (zrzut IMG_0786) i cztery prośby naraz:

1. **„Szkielet roweru jest przezroczysty, widać nienaturalne paski w środku.”** Działo się **zawsze**, przy
   każdej ramie, tylko na jasnym lakierze (biel, krem, żółć) najmocniej, bo tam cień był najbardziej kontrastowy.
   Przyczyna: wszystkie rury dzieliły jedną maskę, a cień i odblask przesuwały się o jeden stały wektor dla całej
   ramy. Cień rury górnej przechodził więc przez podsiodłową, a na rurach pionowych pas wyjeżdżał poza koniec
   rury — rama wyglądała jak szklany szkielet z prętami w środku. Teraz każda rura ma własną maskę, a pasy są
   przesunięte prostopadle do TEJ rury, od światła z lewej góry; mufa suportu zasłania spotkanie trzech rur.
2. **Trenażer** — „dokładnie to samo co szosa, plus zakładka z modelem trenażera; przy kołach zmieniasz tylko
   przednie”. Pięć modeli, każdy z innym pomysłem na budowę, wzorowane na prawdziwych: Kolumna (Wahoo KICKR —
   masywny korpus z nogami), Skrzydło (Tacx NEO 2T — rozkładane skrzydła), Szkielet (Elite Suito — lekki stelaż
   w kształcie A z małym kołem zamachowym; pierwsza wersja wyglądała jak taboret, przerysowana), Zamach (Zwift
   Hub / JetBlack Volt — odkryte koło zamachowe), Kołyska (trenażer na płycie bujanej, sklejka i sprężyny).
   Tylne koło zdjęte, zakładka „Koło” ma 9 zestawów — bez Czasówki, bo tył-dysk na trenażerze nie istnieje.
3. **Rower smart** — „trenażer gotowy, stworzony wyłącznie do jazdy wirtualnej; zastępuje trenażer, ramę i koła,
   kolorowanie zostaje”. Pięć: Grzbiet (Wahoo KICKR Bike), Łuk (Tacx NEO Bike Plus), Wiatrak (Wattbike Atom),
   Studio (Stages SB20), Moduł (Zwift Ride — rama na trenażerze). Smart to rodzaj `trenazer` z `wyglad.tryb =
   'smart'`: dla Stravy i części to wciąż jazda wirtualna, więc nie dokładaliśmy trzeciego rodzaju.
4. **„Dodaj rower” ma działać.** Otwiera ten sam kreator jako „Nowy rower”. Zapis bez okienka (nie ma czego
   stracić), części według trybu (szosa sześć, trenażer cztery, smart sama owijka), limit sześciu rowerów.

**Decyzje projektowe (rozmieszczenie, przed kodem — `docs/kreator-roweru.md` §6):** jeden przełącznik trybów na
górze zamiast osobnych ekranów; zakładki według trybu; pigułki podsumowania tyle, ile zakładek; jeden wspólny
kadr rysunku dla wszystkich trybów, żeby przełączanie nie skakało.

**Reguła zapisu, która wyszła po drodze:** „każde okno zapisuje to, co w nim zmieniono”. Kreator zapisuje od razu
po swoim „Zapisz”. Garaż i Części trzymają usunięcia i „Wymieniono” w kopii roboczej — dotąd ginęły po cichu przy
zamknięciu, bo „Zapisz” Sprzętu było wyłączone „do czasu Dodaj rower”. Teraz stopka mówi „Niezapisane zmiany”,
„Zapisz” je utrwala, „Anuluj” porzuca. Zapis `k2.rowery` przeszedł na wersję 2 (`dodane`, `usuniete`, `wymiany`);
wersja 1 dalej się czyta.

**Błędy złapane po drodze:**
- **„Anuluj” z nowego roweru lądowało na pierwszym rowerze.** Schowany widok Garażu zeruje przewinięcie karuzeli,
  a przeglądarka zgłasza to jak ruch palca — wybór skakał na rower 0. Ten sam błąd miało „Dostosuj → Anuluj”
  przy drugim rowerze, tylko nikt tego nie zauważył. Straż: przewinięcie toru o zerowej szerokości się ignoruje.
- **Siódmy rower ginął z zapisu.** Usunięcie (niezapisane) → nowy rower (zapisany od razu) → „Anuluj” w Sprzęcie
  dawało w zapisie siedem rowerów, a wczytanie ucinało do sześciu — kasując zapisany. Limit przy wczytaniu to 12;
  sześciu pilnuje Garaż.
- **Komunikat „Dodano rower” pokazywał „Cofnij”** mimo `hidden` — `all: unset` na przycisku nadpisywał atrybut.
- **Cztery pigułki trenażera łamały się na dwa rzędy na iPhonie SE** — na niskim ekranie bez ikon.
- **Przy sześciu rowerach zakładki w B ucinały nazwy** — pasek przewija się w poziomie, wybrany staje na widoku.
- **„Rower smart” ucięty przy 540 px** (92 px miejsca na 95 px napisu) — próg krótkiej etykiety 539 zamiast 479.
- **„Trenażer” wychodził poza zakładkę przy oknie 780–830 px** — w dwóch kolumnach pasek zakładek ma 320–400 px,
  a reguła pytała o szerokość całego kreatora. Kolumna opcji jest teraz osobnym kontenerem (`rko`).
- **Garaż przejmował przewinięcie kreatora.** Okno ma jeden przewijany pojemnik; przy powrocie z widoku-dziecka nikt
  nie przywracał położenia rodzica, więc po „Dodaj rower” karta nowego roweru stała z ukrytą górą (pigułka, „Usuń”).
  Wyszło dopiero na zrzucie do raportu, nie w sondzie. Teraz rodzic pamięta swoje przewinięcie. Przy okazji: straż
  przewijania kreatora (0,8 s po dotknięciu kafelka) działała dalej po szybkim „Anuluj” i potrafiła cofnąć już Garaż —
  milknie, gdy kreator jest schowany.
- **Fałszywy alarm sondy przy 1010 px:** dokument przez jedną klatkę szerszy o 228 px — to wykres pulpitu POD
  oknem, który przerysowuje się klatkę po zmianie rozmiaru. Sonda czeka teraz dwie klatki.
- **Tryby w przełączniku nie reagowały na kursor** — dawniej Trenażer był nieczynny, więc nie miał stylu
  najechania; złapała to sonda najechania (§4a). Dwie jej kontrole oczekiwały jeszcze nieczynnych przycisków —
  zaktualizowane.

**Sondy:** kreator 9307 (4 urządzenia + 10 stanów szerokości) i 373 po zmianie powrotu, Sprzęt 7506, „bez notatek”
6574, najechanie 173, pełna regresja bez błędów, 21 urządzeń identycznych ze wzorcem. **Mutacje: 24 z 24
złapanych** (21 w pakiecie + dwie dla powrotu do Garażu + reakcja trybu na kursor). Od następnej zmiany mutacje
i przegląd szerokości w wersji skróconej — decyzja Fryderyka, CLAUDE.md §6a.

### 6.12.2026 — zmiana decyzji: bez zakładki „Rower smart”, Moduł w Trenażerze; strzałka z „Dodaj rower”

Fryderyk: „usuwamy zakładkę rower smart, ale wersję Moduł zostawiamy i przenosimy do zakładki trenażer
z modelami, zaznaczając ładnie, że to smart bike (opcje customizacji też muszą zostać ograniczone)”.
Przełącznik ma dwa tryby, Moduł jest szóstym kafelkiem trenażera z ciemną plakietką „Smart bike”, a po jego
wyborze zostają zakładki Trenażer · Kolor. Cztery pozostałe modele i ich kod rysunku wypadły; zapisane
wracają jako Moduł. Przy okazji zniknął wąski wariant przycisków trybu („Smart” zamiast „Rower smart”) —
dwa przyciski mieszczą się w pełnej postaci.

Strzałka: na Macu ‹ z okienka „Dodaj rower” działała dopiero za drugim razem. W Chromium tego nie widać,
więc poprawka jest obronna i pod trzy możliwe przyczyny naraz: cel przewinięcia liczony tak jak przyciąganie
CSS, przyciąganie wyłączone na czas jazdy, inercja gładzika ignorowana przez 0,6 s, a krok liczony od karty
docelowej. Sonda sprawdza jedno kliknięcie także przy podrzuconym kółku w przeciwną stronę.
Sondy: kreator 2631 + 289 + 199 OK (320–560, 1170–1190, 1390–1400), sprzęt 7508 OK, bez-notatek bez błędów
(jedno przekroczenie czasu przy pierwszym przebiegu, dwa kolejne czyste). Mutacje: 4 z 4 w kreatorze złapane,
2 z 2 przy strzałce NIE — w Chromium błędu nie ma, więc i sonda go nie widzi.
