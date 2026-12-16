# Jak uruchomić i prowadzić stronę

Ta instrukcja jest dla osoby, która dostaje folder ze stroną Narodowego Frontu Społecznego. Po jednym popołudniu strona jest w internecie, a dalsze zmiany robi się w przeglądarce. Autor strony nie jest do tego potrzebny.

Nie trzeba umieć programować. Trzeba umieć klikać i przepisać hasło.

## Czego potrzeba

- adresu e-mail
- około 40 minut za pierwszym razem
- hasła, którego nie ma w tym folderze i którego nie wyślecie na czacie

Powstaną dwa darmowe konta:

- **GitHub** trzyma pliki strony
- **Vercel** pokazuje stronę światu i trzyma hasło redakcji

Adres strony będzie wyglądał mniej więcej tak: `https://front-xxxx.vercel.app`. Później można podpiąć własną domenę. Na starcie nie jest potrzebna.

## 1. GitHub i wgranie plików

1. Wejdźcie na https://github.com i załóżcie konto. Potwierdźcie e-mail.
2. Zalogowani kliknijcie **+** w prawym górnym rogu, potem **New repository**.
3. Nazwa, na przykład `front`. Zostawcie **Public**. Nie zaznaczajcie dodawania pliku README. Kliknijcie **Create repository**.
4. Na pustej stronie repozytorium wybierzcie **uploading an existing file**.
5. Przeciągnijcie pliki z tego folderu. **Nie wgrywajcie** katalogu `node_modules`. Jest ciężki, a Vercel i tak zainstaluje to, czego potrzebuje. Nie wgrywajcie też pliku `.env`, jeśli jakiś kiedyś powstanie.
6. Na dole wpiszcie „pierwsza wersja” i kliknijcie **Commit changes**.

To jest jedyny moment, w którym rusza się pliki. Potem treść strony zmienia się w redakcji, nie w GitHubie.

## 2. Vercel i pierwsza publikacja

1. Wejdźcie na https://vercel.com.
2. Wybierzcie **Continue with GitHub** i pozwólcie Vercelowi widzieć konto. Dzięki temu nie trzeba nic instalować na komputerze.
3. **Add New… → Project**.
4. Przy repozytorium `front` kliknijcie **Import**, a potem **Deploy**. Niczego nie zmieniajcie w ustawieniach budowy.
5. Po jednej, dwóch minutach pojawi się adres kończący się na `.vercel.app`. Otwórzcie go. Powinna być strona z nazwą i logo.

Na tym etapie zapis w redakcji jeszcze nie działa. Zostają dwa ustawienia: magazyn i hasło.

## 3. Magazyn na treść

Bez magazynu przycisk „Zapisz” nie ma gdzie odłożyć manifestu, linków i reszty.

1. W projekcie na Vercel otwórzcie **Storage**.
2. Utwórzcie magazyn **Blob** i podłączcie go do tego projektu.
3. Vercel sam dopisze tajny klucz `BLOB_READ_WRITE_TOKEN`.

Tego klucza nie kopiujcie, nie wklejajcie do plików i nikomu go nie wysyłajcie. Zostaje w Vercelu.

## 4. Hasło redakcji

Hasło zna tylko kilka osób, które naprawdę prowadzą stronę. Nie jest wpisane w kod i nie ma go w tym folderze.

Wymyślcie zdanie z czterech albo pięciu zwykłych słów, które nie są obok siebie w piosence ani w haśle Frontu. Przykład kształtu, nie do użycia: `lampa rzeka siedem okno bursztyn`. Im dłuższe, tym lepiej. Zapiszcie je w menedżerze haseł albo na kartce, która nie leży przy komputerze na widoku.

1. W projekcie: **Settings → Environment Variables**.
2. **Key:** `ADMIN_PASSWORD`
3. **Value:** wasze zdanie.
4. Zaznaczcie Production, Preview i Development.
5. Zapiszcie.
6. Wejdźcie w **Deployments**. Przy najnowszym wdrożeniu otwórzcie menu z trzema kropkami i kliknijcie **Redeploy**.

Dopiero po tym redeployu strona widzi hasło i magazyn. Późniejsze zapisy treści redeployu już nie potrzebują.

## 5. Wejście do redakcji

Otwórzcie `https://wasz-adres.vercel.app/admin`.

Wpiszcie hasło i kliknijcie **Wejdź**. Hasło nie zostaje zapisane w przeglądarce. Dostajecie sesję na osiem godzin. Po tym czasie trzeba wejść znowu. Na dole redakcji jest **Wyloguj**.

Po ośmiu błędnych hasłach w kwadrans redakcja milknie na chwilę. To jest celowe.

### Karta Wklej

To jest karta na co dzień.

- **Media.** Jeden link na linijkę. Instagram, Facebook, X, TikTok, YouTube, Telegram i podobne rozpoznają się same. Własna nazwa: `Telegram | https://t.me/nazwa`
- **Manifest.** Wklejcie cały tekst. Pusta linijka zaczyna nowy akapit. Pojawi się w menu jako Manifest.
- **Podanie.** Wklejcie link do Google Forms albo Microsoft Forms. Formularz wstawi się na stronę rekrutacji. Inny link, na przykład Typeform, stanie się przyciskiem. Puste pole zostawia wbudowane zgłoszenie, które układa list do poczty wpisanej w karcie Strona.

Potem **Zapisz na stronie**. Odświeżcie stronę publiczną po około minucie.

### Pozostałe karty

- **Strona:** nazwa, slogan, hasło, opis, poczta, telefon, miejsce, termin spotkań, logo. Gdy slogan i hasło są już wasze, zaznaczcie, że to wersja ostateczna. Zniknie pasek „wersja robocza”.
- **Program:** punkty programu. Odznaczcie „program jest nadal szkicem”, gdy tekst jest gotowy.
- **Rekrutacja:** kroki, czego oczekujecie, co dajecie, pytania. Jedna rzecz na linijkę tam, gdzie pole o to prosi.
- **Pisma, Aktualności, Kalendarz:** dodajecie i usuwacie wpisy. Datę wybieracie z kalendarzyka.
- **Galeria:** tytuł, podpis i plik zdjęcia. Do 3,5 MB. JPG, PNG, WEBP albo GIF. Strona sprawdza, czy plik naprawdę jest zdjęciem, nie tylko czy tak się nazywa.
- **Działy:** nazwy w menu i krótkie wstępy stron. Adresów stron nie zmieniajcie.

Poczta na starcie to `adres@domena.pl`. Dopóki tak zostaje, wbudowane zgłoszenie nie otwiera programu pocztowego. Wpiszcie prawdziwy adres w karcie Strona albo wklejcie formularz w karcie Wklej.

## 6. Co jest już zabezpieczone

Nie musicie tego włączać. Działa po wdrożeniu.

- Strona i redakcja działają tylko po HTTPS. Vercel włącza to sam.
- Hasło jest tylko w ustawieniach Vercela. Po wejściu przeglądarka dostaje ciasteczko sesji, którego skrypt strony nie umie odczytać. Ciasteczko gaśnie po ośmiu godzinach i nie jest wysyłane na inne witryny.
- Zapis i wgrywanie zdjęć wymagają tej sesji. Samo otwarcie `/admin` niczego nie zmienia.
- Wiele złych haseł z rzędu jest odrzucanych.
- Zdjęcie, które tylko udaje JPG, nie przejdzie.
- Teksty z redakcji są czyszczone, zanim trafią na stronę. Nie da się wkleić tam działającego skryptu.
- Obca strona nie może wstawić waszej witryny w ramkę.
- Klucz magazynu nie jedzie do przeglądarki.
- Redakcja prosi wyszukiwarki, żeby jej nie indeksowały.

## 7. Hasło, ludzie, zguba

**Zmiana hasła.** Settings → Environment Variables → edytujcie `ADMIN_PASSWORD` → zapiszcie → Redeploy. Stare sesje przestają działać. Wszyscy wchodzą nowym hasłem.

**Zgubione hasło.** Kto ma dostęp do projektu Vercel, ustawia nowe hasło tak samo. Starego nie trzeba znać.

**Druga osoba do treści.** Dajecie jej adres strony i hasło redakcji, ustnie albo przez menedżer haseł. Nie dawajcie jej konta Vercel, jeśli ma tylko pisać teksty.

**Druga osoba, która ma ratować stronę.** W projekcie Vercel: Settings → Members i zaproście ją na e-mail. To jest zapasowy właściciel, gdyby ktoś stracił dostęp do Vercela.

**Własna domena, gdy będziecie chcieli.** W projekcie: Settings → Domains, wpisujecie domenę i u rejestratora ustawiacie rekordy, które Vercel pokaże na ekranie. Na start adres `.vercel.app` wystarcza.

## 8. Gdy coś nie działa

- Zapis mówi, że brakuje magazynu albo hasła: wróćcie do punktów 3 i 4 i zróbcie Redeploy.
- „Sesja wygasła”: wejdźcie jeszcze raz. Minęło osiem godzin albo hasło było zmienione.
- „Za dużo prób”: odczekajcie kwadrans.
- Strona pokazuje starą treść: odczekajcie minutę i odświeżcie z pominięciem pamięci przeglądarki.
- Zdjęcie nie wchodzi: maksymalnie 3,5 MB i prawdziwy JPG, PNG, WEBP albo GIF.
- Po wgraniu plików na GitHub strona jest pusta albo błąd budowy: sprawdźcie, czy nie wgrał się katalog `node_modules`, i czy w repozytorium są pliki `package.json`, `api` i `js`.

## Czego nie róbcie

- Nie wpisujcie hasła do plików w folderze ani do opisu na GitHubie.
- Nie wysyłajcie klucza `BLOB_READ_WRITE_TOKEN`.
- Nie wgrywajcie `node_modules`.
- Nie edytujcie plików `.js`, żeby zmienić tekst. Od tego jest `/admin`.
- Nie dawajcie hasła redakcji osobom, które nie mają pisać na stronie.
