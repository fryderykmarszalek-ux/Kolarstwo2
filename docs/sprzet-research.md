# Sprzęt: research i trzy propozycje (5.12.2026)

Zamówienie Fryderyka: „zrób najpierw swoje wersje, 3 różne, od zera, starannie i estetycznie, po researchu”.
Sam ma pomysł na tę zakładkę, ale nie jest go pewien. Dlatego to były **propozycje do porównania, a nie decyzja**.

> **DECYZJA (5.12.2026): wersja A, zmodyfikowana.** Garaż dzielimy na trzy zakładki: **A Garaż** (karuzela rowerów,
> „Usuń rower”, puste okienko „Dodaj rower” — na razie nieczynne), **B Części** (części rowerów: łańcuch, kaseta,
> owijka…), **C Wyposażenie** (kask, kalibracja trenażera). Licznik i pas tętna wypadają — trafią do przyszłej sekcji
> „Connectors”. Wersje B Serwis i C Schemat usunięte z kodu (zostały w historii gita, commit `93ed66b`). Litery A, B, C
> z klawiatury przełączają zakładki. Szczegóły: `CLAUDE.md` §5a.

Kod: `wspolne/sprzet.js` (model, zużycie, rysunek roweru) i `wspolne/sprzet-widok.js` (widok).
Sonda: `testy/sprzet.js`. Sekcje 4–5 niżej opisują stan sprzed decyzji.

## 1. Co robią popularne serwisy

| Serwis | Co ma | Czego brakuje |
|---|---|---|
| **Strava** („Mój sprzęt”) | rowery i buty, przebieg, części roweru (od 2021), wycofywanie sprzętu; masa i typ roweru służą do szacowania mocy | **brak przypomnień** o serwisie; jedna część danego typu na rower; API **nie oddaje części** — inne aplikacje muszą je wpisywać od nowa |
| **Garmin** (Connect + Edge) | dystans, godziny i dni użycia sprzętu i części, interwały serwisu, alert na liczniku, gdy część dochodzi do końca życia | ustawienia tylko w Garmin Connect |
| **intervals.icu** | przebieg, czas i liczba jazd dla sprzętu i części; przypomnienia po dystansie, czasie albo liczbie jazd; „wymień” = stara część na emeryturę, nowa z zerem | jeden sprzęt na aktywność; licznika nie da się cofnąć w czasie (trzeba podać datę montażu) |
| **ProBikeGarage** | kilka harmonogramów na część (np. kaseta co 3000 km, woskowanie łańcucha co 125 km), interwały w km, godzinach albo miesiącach, osobno „koniec życia”; historia części; synchronizacja ze Stravą | część recenzji: trudne dodawanie części, dublowanie pracy (Strava nie oddaje części) |
| **Velo Garage** | rowery ze zdjęciem i specyfikacją, przebieg całkowity, historia serwisu, przypomnienia po km i po czasie, kalkulator ciśnienia | — |
| **Strautomator GearWear** | jedno ostrzeżenie przy ustalonym procencie zużycia, potem przypomnienia końcowe | tylko powiadomienia |

**Wnioski, które weszły do propozycji:**
1. Rdzeń wszędzie jest ten sam: **część → miara (km albo czas) → limit → stan**. Model w `sprzet.js` liczy dokładnie to,
   a stan ma trzy stopnie: w porządku, wkrótce (od 80% limitu, jak ostrzeżenie w GearWear) i do wymiany (100%).
2. **Przebieg części = przebieg roweru − przebieg w dniu montażu** (`odKm`), tak jak „data montażu” w intervals.icu.
   Część nigdy nie ma więcej kilometrów niż rower.
3. **Część liczona czasem** (owijka, stery na trenażerze, bateria, kalibracja, kask). Garmin i ProBikeGarage liczą
   miesiące i godziny obok kilometrów. Kask i bateria nie mają kilometrów w ogóle.
4. **„Wymieniono” to jedno dotknięcie z „Cofnij”** zamiast formularza. Akcja zeruje część na dziś i dopisuje
   zdarzenie do historii, jak „Replace” w intervals.icu.
5. **Urządzenia obok rowerów** (licznik, pas tętna, trenażer, kask). Garmin liczy sprzęt szerzej niż tylko rowery.

## 2. Limity zużycia — skąd liczby w `S.CZESCI`

| Część | Limit w modelu | Źródło i komentarz |
|---|---|---|
| Łańcuch | 3000 km | Park Tool: wymiana przy 0,5% wydłużenia dla 11+ rzędów (0,75% dla ≤ 10). ProCycling UK i SRAM: **żaden stały dystans nie jest pewny** (1000–5000 km zależnie od warunków). 3000 km to środek przedziału; docelowo przyda się pomiar miarką |
| Kaseta | 9000 km | Competitive Cyclist: ok. 2 łańcuchy na kasetę; Roadman: 2–3 łańcuchy |
| Opona tylna | 3500 km | Pirelli: opony szosowe 3000–5000 km. Roadman: tylna niesie 55–60% masy i zużywa się szybciej (około dwa razy) |
| Opona przednia | 5000 km | jw. — górna granica przedziału |
| Klocki | 2500 km | **brak dobrego źródła** w wynikach — wartość robocza, do poprawy przez Fryderyka |
| Owijka | 12 mies. | zwyczaj serwisowy, bez twardego źródła |
| Stery (trenażer) | 6 mies. | pot na trenażerze spływa na stery i rurę sterową — przegląd, nie wymiana („Sprawdzono”) |
| Bateria pasa (CR2032) | 12 mies. | rząd wielkości dla pasów piersiowych; zależy od modelu |
| Kalibracja trenażera | 30 dni | zwyczaj (np. przy zmianie temperatury i po przenosinach); do ustalenia z instrukcją trenażera |
| Kask | 5 lat lub po upadku | Snell: co 5 lat; Trek: 3 lata; Lazer: 5 lat; CPSC: 5–10 lat. **Wszyscy: natychmiast po upadku.** Consumer Reports i helmets.org — po uderzeniu wymiana, nawet bez widocznych uszkodzeń |

## 3. Ustawienie na rowerze (bike fit) — co zapisywać

Źródła zgodnie wymieniają te same pomiary. Kolejność = litery na schemacie w wersji C:

| | Pomiar | Definicja |
|---|---|---|
| A | Wysokość siodła | od środka osi suportu do góry siodła, wzdłuż rury podsiodłowej. Punkty wyjścia: LeMond 0,883 × przekrok, Hamley/Thomas 1,09 × przekrok od pedału |
| B | Cofnięcie siodła | poziomo od pionu przez środek suportu do nosa siodła |
| C | Siodło – kierownica | od nosa siodła do osi kierownicy |
| D | Różnica wysokości | pionowo od góry siodła do góry kierownicy |
| E | Długość korb | nadruk na wewnętrznej stronie korby, przy pedale |
| — | Szerokość kierownicy, mostek | dodatkowo, w samej tabeli |

**Wymiary na schemacie są liczone z tych samych liczb co tabela** (geometria ramy w mm + ustawienie), a nie dorysowane obok.

## 4. Trzy propozycje

| | A · Garaż | B · Serwis | C · Schemat |
|---|---|---|---|
| Pomysł | rower jest bohaterem: karty z ilustracją do przesuwania, pod spodem części i wyposażenie | najpierw to, co wymaga uwagi: liczniki stanu, karty z pierścieniem zużycia i akcją, reszta w grupach, historia | rysunek techniczny roweru: kropki stanu na częściach albo wymiary ustawienia A–E |
| Dla kogo | kto lubi swój sprzęt i chce go widzieć | kto chce w 2 sekundy wiedzieć, co zrobić | kto chce rozumieć, gdzie co jest, i trzymać ustawienie |
| Mocne strony | najładniejsza, emocjonalna; statystyki roweru (dystans, czas, jazdy, masa) | najszybsza odpowiedź na pytanie „co wymienić”; jedna lista dla rowerów i urządzeń | jedyna z ustawieniem na rysunku; części widać tam, gdzie są na rowerze |
| Słabe strony | problemy wyposażenia (kask, kalibracja) są nisko na stronie | najmniej „rowerowa” wizualnie; rower to tylko nagłówek grupy | najwięcej elementów; na telefonie rysunek jest mały |

Wspólne dla trzech: ten sam model i **ta sama kopia robocza** — „Wymieniono” w jednej wersji widać w pozostałych.
Kopia żyje do zamknięcia widoku; „Zapisz” jest wyłączone, bo zapis powstanie dopiero dla wybranej wersji.

## 5. Co jest prawdziwe, a co przykładowe

- **Prawdziwe (Strava, 5.12.2026):** nazwy rowerów, przebiegi (727 km Superior, 1006 km TREK INDOOR), liczba jazd i czas,
  masy wpisane na Stravie, daty pierwszych jazd z licznikiem Garmin Edge 850 (21.06.2026), z pasem tętna (30.08.2026)
  i z trenażerem (13.10.2025).
- **Przykładowe:** daty montażu części, ustawienie, specyfikacja, wymiany w historii, data zakupu kasku.
- **Do sprawdzenia:** TREK INDOOR ma na Stravie **7,0 kg** — mało prawdopodobne dla roweru z aluminiową ramą
  na trenażerze (bez tylnego koła ~8–9 kg, z kołem więcej). Masa wpływa na szacunek mocy Stravy dla jazd bez miernika.

## 6. Źródła

- Strava, części i przypomnienia: road.cc „Strava's My Gear tracker expanded” (2021) — https://road.cc/content/tech-news/stravas-my-gear-tracker-expanded-bike-maintenance-286417 ;
  Cycling Weekly — https://cyclingweekly.com/news/strava-finally-add-gear-option-to-mobile-app ;
  pola sprzętu w API — https://strava.github.io/api/v3/gear ; pomoc Stravy — https://support.strava.com/en-us/articles/15402143
- Garmin: BikeRadar — https://www.bikeradar.com/news/garmin-on-device-gear-tracking ;
  Notebookcheck — https://notebookcheck.net/garmin-gear-tracking-new-feature-tracks-distance-hours-and-lifespan-of-gear.1318403.0.html
- intervals.icu: https://www.intervals.icu/features/gear-tracking/ ; https://forum.intervals.icu/t/bike-and-other-gear-usage-tracking/10492
- ProBikeGarage: https://apps.apple.com/gb/app/probikegarage/id1422489202 ; https://trainerroad.com/forum/t/probikegarage-mobile-phone-app/94981
- Velo Garage: https://apps.apple.com/app/id6760527480 · Strautomator GearWear: https://strautomator.com/feature/gearwear ·
  strava-gear (open source): https://github.com/liskin/strava-gear
- Łańcuch i kaseta: https://www.bikeradar.com/road/gear/article/bicycle-chain-wear-explained-46015/ ;
  https://roadmancycling.com/answers/when-to-replace-bike-chain ; https://www.competitivecyclist.com/bulletin/bike-drivetrain-faqs ;
  https://cyclingweekly.com/products/how-often-should-you-replace-your-chain-and-cassette-and-does-cross-chaining-really-matter
- Opony: https://www.pirelli.com/global/en-ww/road/bicycles/tips/cycling-tyre-checks-173121/ ; https://roadmancycling.com/answers/how-long-do-cycling-tyres-last
- Kask: https://www.consumerreports.org/bike-helmets/when-you-really-need-to-replace-your-bike-helmet/ ; https://helmets.org/replace.htm ;
  https://www.trekbikes.com/emea/en_EM_DS/bike-helmet-safety/ ; https://road.cc/content/feature/241993-when-should-you-replace-your-cycling-helmet
- Ustawienie: https://www.cyclingnews.com/features/bike-fit-guide/ ; https://www.competitivecyclist.com/bulletin/bike-fit-faq ;
  https://www.myvelofit.com/bike-fit-calculator/
