# Sondy (testy) Kolarstwa 2

Skrypty, którymi sprawdzana jest każda zmiana w oknie profilu (Playwright + Chromium, Node).
Do 5.12.2026 leżały tylko w pamięci jednej sesji czatu — przeniesione tu, żeby nowa sesja ich nie straciła.

## Jak uruchomić
1. Z katalogu repo: `python3 -m http.server 8702 --bind 127.0.0.1` (strona), a do mutacji
   z katalogu `testy/`: `python3 -m http.server 8711 --bind 127.0.0.1`.
2. Z katalogu `testy/`: `node strefy-moc.js` itd. `JEDNO=1` = tylko pierwsze urządzenie,
   `U=adres` = inna kopia strony. Część sond czyta pliki CSS spod `/home/user/kolarstwo2/` — w innym
   miejscu poprawić ścieżkę.
3. `wszystko.sh` puszcza całą regresję i przegląd 21 urządzeń (porównanie z `dane/urzadzenia-wzorzec.txt`). **Tylko przy zmianach wspólnych** (rama, `web.css`, reguły ogólne, czcionki) — przy zmianie jednej sekcji wystarczą jej sondy plus najechanie, „bez notatek” i kafle (CLAUDE.md §6a).
4. Mutacje: `mutuj.sh <nazwa> <plik> <sed>` robi kopię strony z celowym błędem w `mut/<nazwa>/`
   (katalog `mut/` jest w .gitignore) — sonda MUSI ją złapać.

## Najważniejsze
| Sonda | Co sprawdza |
|---|---|
| `strefy-hr-test.js`, `strefy-moc-test.js` | kalkulatory stref, niezależnie, na całych zakresach wejść |
| `strefy-hr.js`, `strefy-moc.js` | zakładki Tętno i Moc na 4 urządzeniach |
| `miara-hr-uklad.js`, `miara-pw-uklad.js` | układ stref co 10 px od 320 do 1400 |
| `bez-notatek.js` | strażnik tekstów (CLAUDE.md §1a) |
| `najechanie.js` | reakcja na kursor (§4a) |
| `profil.js`, `edycja.js`, `zdjecie.js`, `urodziny.js`, `pytanie.js` | okno profilu |
| `cialo.js`, `talia-sonda.js`, `waga-sonda.js`, `miara-*.js`, `podpisy*.js` | Budowa ciała i dziennik masy |
| `kafle.js` | trzy kafle sekcji w oknie profilu, żywe rysunki |
| `sprzet.js` | Sprzęt: zakładki A Garaż · B Części · C Wyposażenie na 4 urządzeniach (litery z klawiatury, usuwanie roweru z pytaniem i „Cofnij”, przewijanie okna kółkiem nad kartami; od 6.12, trzecia runda: „Dodaj rower” czynne → „Nowy rower”, „Anuluj” wraca na kartę Dodaj, znacznik „Niezapisane zmiany” i „Zapisz” Sprzętu utrwalające usunięcia i wymiany, przeładowanie, sześć rowerów → kłódka i „Najwyżej 6 rowerów”, przewijany pasek rowerów w B) + układ co 10 px od 320 do 1400; oczekiwane liczby liczone w sondzie z danych przykładowych przy zegarze 5.12.2026. `URZ=SE`, `SZER=320-400`, `TYLKO_MIARA=1` |
| `kreator.js` | kreator roweru „Dostosuj rower” na 4 urządzeniach: wejście z karty, Zapisz / Anuluj / ‹ / Esc, ramy, koła, kolor i wzory (pamięć barw), nazwa (licznik, błędy, napis na rurze), Losuj, klawiatura, pigułki, zapis `k2.rowery`, przeładowanie, zepsuty zapis + układ co 10 px od 320 do 1400 (bez tolerancji na wielokropek; domyślna nazwa mieści się w polu). Od 6.12 (druga runda): geometria czasówek liczona w Node (kokpit nie wchodzi w oponę), napis Auto/Brak/barwa, okienko potwierdzenia zapisu (Nie, Esc, tło, Tak, teksty), znacznik „Niezapisane zmiany”, straż przewijania (emulowany skok Safari; kółko dalej przewija), aktualizacje panelu w miejscu. Od 6.12 (trzecia runda): trzy tryby i ich zakładki, 5 trenażerów i 5 rowerów smart (w Node: rysunek każdego z każdą ramą, jedno koło na trenażerze, zero na smart), samo przednie koło bez Czasówki, przeskok trybów bez zmian = bez szkicu, zapis trenażer → smart z opisem w okienku, powrót do Garażu na jego własne przewinięcie (także po szybkim „Anuluj” zaraz po dotknięciu kafelka), „Nowy rower” (pusta nazwa, zapis bez okienka, części według trybu), zapis `k2.rowery` w wersji 2 w Node (dodane, usunięte, wymiany, zepsute wpisy, wersja 1, siedem rowerów); po zmianie decyzji (6.12): dwa tryby, Moduł jako szósty kafelek trenażera z plakietką „Smart bike”, po jego wyborze zakładki Trenażer · Kolor i powrót, Szosa → Trenażer pamięta Moduł, zapisany Studio/Łuk wraca jako Moduł; przegląd szerokości ma 11 stanów (w tym dwa z Modułem) i czeka dwie klatki po zmianie rozmiaru (wykresy pulpitu pod oknem przerysowują się klatkę później). `JEDNO=1`, `URZ=SE`, `BEZ_MIARY=1`, `W_OD`/`W_DO` (wycinek przeglądu; `URZ=zadne` = sam przegląd), `KAT=<katalog repo>` (skąd część Node czyta `rower-wyglad.js` — przy mutacji wskazać kopię) |
| `urzadzenia.js` | przegląd 21 urządzeń |
| `podglad-*.js` | zrzuty ekranu do obejrzenia |

**Straż przewijania w kreatorze (6.12):** przez 0,8 s po dotknięciu opcji kreator cofa każde przewinięcie
okna. Sonda, która po kliknięciu przewija programowo (`scrollTop`, `scrollIntoView`, najechanie Playwrighta
na pole poza widokiem), musi najpierw odczekać **> 0,8 s** — inaczej straż cofnie jej ruch i kontrola
skłamie.

**Miejsce w polu `<input>` liczyć z pudełka** (`getBoundingClientRect().width` − ramka − padding), nie
z `clientWidth`: Chromium podaje `clientWidth` pola tekstowego już bez paddingu, więc odjęcie go drugi raz
daje fałszywy alarm (6.12.2026, `urodziny.js`). `<select>` i zwykłe bloki tego problemu nie mają.
