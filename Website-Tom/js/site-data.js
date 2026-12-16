/* Treści strony. Podmieniajcie teksty tutaj — układ bierze je sam.
   Gdy nazwa, logo, slogan i hasło będą już wasze, ustawcie identityReady: true
   oraz logo: "assets/logo.svg" (albo .png / .webp).
   Zdjęcie galerii: image: "assets/spotkanie.jpg".
   Przykładowe wpisy mają draft: true. Usuńcie je przed publikacją. */
const SITE = {
  identityReady: false,
  name: "Narodowy Front Społeczny",
  logo: "assets/logo.png",
  logoAlt: "",
  slogan: "Robimy miejsce dla ludzi, słowa i wspólnej pracy.",
  motto: "Najpierw skład i rytm, potem własne pismo.",
  about: [
    "Jesteśmy grupą, która chce działać regularnie, a nie od święta. Spotykamy się, rozmawiamy, piszemy i zapraszamy nowych ludzi do konkretnej pracy.",
    "Ta strona zbiera w jednym miejscu to, kim jesteśmy, jak do nas dołączyć, co napisaliśmy i co wydarzyło się ostatnio. Galeria i kalendarz mają trzymać pamięć spotkań, zanim obrośnie wokół nich większa redakcja.",
    "Miesięcznika ani tygodnika jeszcze nie wydajemy. Najpierw potrzebujemy stałego składu, terminu i sposobu, w jaki pismo będzie dochodzić do ludzi.",
  ],
  program: {
    draft: true,
    lede: "Poniżej jest szkic do redakcji. Punkty stoją po to, żeby było co poprawiać — nie zamiast waszego programu.",
    points: [
      {
        title: "Znak i język",
        text: "Ustalamy nazwę, logo, slogan i hasło, których naprawdę chcemy używać. Dopóki ich nie ma, na stronie głównej widać propozycję roboczą, a nie gotową markę.",
      },
      {
        title: "Spotkania",
        text: "Trzymamy rytm, który da się udźwignąć: stały termin, miejsce i osoba prowadząca. Po spotkaniu zostaje krótka notatka, nie tylko wrażenie.",
      },
      {
        title: "Pisma",
        text: "Publikujemy stanowiska, listy i krótkie eseje. Każdy tekst ma datę, autora i status: szkic albo tekst przyjęty. To jest nasze słowo, zanim powstanie pismo okresowe.",
      },
      {
        title: "Rekrutacja",
        text: "Dołączenie jest jawnym progiem. Osoba, która przychodzi, wie, czego od niej chcemy i co jej oferujemy. Formularz jest początkiem rozmowy, nie automatycznym przyjęciem.",
      },
      {
        title: "Ślad publiczny",
        text: "Aktualności, galeria i kalendarz pokazują konkret: co było, co będzie i jak to wyglądało. Nowe osoby mają widzieć pracę, nie samą deklarację.",
      },
      {
        anchor: "periodyk",
        title: "Periodyk — później",
        text: "Miesięcznik albo tygodnik ruszamy wtedy, gdy będzie stała redakcja, termin wydania i realny sposób dotarcia do czytelników. Do tego czasu nie otwieramy osobnego działu pisma okresowego.",
      },
    ],
  },
  contact: {
    email: "adres@domena.pl",
    phone: "",
    place: "Miejsce spotkań — do uzupełnienia",
    hours: "Termin stałych spotkań — do uzupełnienia",
  },
  socials: [],
  nav: [
    { href: "index.html", id: "home", label: "Główna" },
    { href: "manifest.html", id: "manifest", label: "Manifest" },
    { href: "rekrutacja.html", id: "rekrutacja", label: "Rekrutacja" },
    { href: "pisma.html", id: "pisma", label: "Pisma" },
    { href: "aktualnosci.html", id: "aktualnosci", label: "Aktualności" },
    { href: "galeria.html", id: "galeria", label: "Galeria" },
    { href: "kalendarz.html", id: "kalendarz", label: "Kalendarz" },
    { href: "kontakt.html", id: "kontakt", label: "Kontakt" },
  ],
  manifesto: {
    title: "Manifest",
    body: [],
  },
  application: {
    url: "",
    label: "Złóż podanie",
    note: "",
  },
  intros: {
    manifest: {
      kicker: "Manifest",
      lede: "Tu wklejacie cały tekst. Jedno pole w redakcji, reszta układa się sama.",
    },
    rekrutacja: {
      kicker: "Ludzie",
      lede: "Rekrutacja jest progiem, nie zamkniętym kręgiem. Najpierw rozmowa, potem konkretna robota przy spotkaniach albo pismach.",
    },
    pisma: {
      kicker: "Słowo",
      lede: "Stanowiska, listy i krótkie eseje. Poniższe teksty pokazują układ działu, zanim pojawią się wasze.",
    },
    aktualnosci: {
      kicker: "Teraz",
      lede: "Krótkie wieści z pracy grupy. Wpisy oznaczone jako przykład znikną, gdy wstawicie własne.",
    },
    galeria: {
      kicker: "Pamięć",
      lede: "Miejsce na zdjęcia ze spotkań i wydarzeń. Plansze poniżej tylko trzymają kadr, dopóki nie wgrajecie fotografii.",
    },
    kalendarz: {
      kicker: "Rytm",
      lede: "Najbliższe i minione spotkania w jednym miejscu, bez szukania po wiadomościach.",
    },
    kontakt: {
      kicker: "Drzwi",
      lede: "Poczta, miejsce i termin. Bez tego reszta strony nie ma gdzie zaprosić człowieka.",
    },
  },
  sections: [
    {
      href: "index.html",
      title: "Główna",
      text: "Logo, slogan, hasło, opis działalności i program do redakcji.",
    },
    {
      href: "manifest.html",
      title: "Manifest",
      text: "Tekst, od którego zaczyna się Front. Wklejacie go w całości.",
    },
    {
      href: "rekrutacja.html",
      title: "Rekrutacja",
      text: "Kto może dołączyć, jak wygląda próg i formularz zgłoszenia.",
    },
    {
      href: "pisma.html",
      title: "Pisma",
      text: "Stanowiska, listy i eseje. Archiwum słowa, zanim powstanie pismo okresowe.",
    },
    {
      href: "aktualnosci.html",
      title: "Aktualności",
      text: "Co się wydarzyło i co jest właśnie robione — krótko i z datą.",
    },
    {
      href: "galeria.html",
      title: "Galeria",
      text: "Zdjęcia ze spotkań. Na razie plansze pod wasze kadry.",
    },
    {
      href: "kalendarz.html",
      title: "Kalendarz",
      text: "Terminy spotkań w jednym miejscu, żeby rytm był widoczny z zewnątrz.",
      proposed: true,
    },
    {
      href: "kontakt.html",
      title: "Kontakt",
      text: "Adres, miejsce i poczta. Dział, bez którego rekrutacja zostaje w próżni.",
      proposed: true,
    },
    {
      href: "index.html#periodyk",
      title: "Periodyk",
      text: "Miesięcznik albo tygodnik, gdy stanie warsztat medialny. Osobnej redakcji na stronie jeszcze nie ma.",
      soon: true,
    },
  ],
  recruitment: {
    steps: [
      {
        title: "Zgłoszenie",
        text: "Wypełnij formularz. Napisz, skąd jesteś i dlaczego chcesz w to wejść. Wystarczy konkret, nie życiorys.",
      },
      {
        title: "Rozmowa",
        text: "Krótkie spotkanie: czy nasz rytm wam pasuje i czy my mamy dla was realne zadanie, a nie tylko miejsce w szeregu.",
      },
      {
        title: "Pierwsza robota",
        text: "Jedna rzecz przy spotkaniu, piśmie albo porządku strony. Po niej obie strony wiedzą, czy zostajemy razem.",
      },
    ],
    expectTitle: "Czego oczekujemy",
    expect: [
      "Przychodzenia na ustalony termin albo wczesnego uprzedzenia, gdy się nie da.",
      "Gotowości do zwykłej pracy: przeczytać, napisać, ogarnąć salę, dowieźć temat do końca.",
      "Szacunku do wspólnych ustaleń, także wtedy, gdy tekst jeszcze nie jest wasz.",
    ],
    offerTitle: "Co dajemy",
    offer: [
      "Jasny próg wejścia i rozmowę z człowiekiem, nie z milczącą skrzynką.",
      "Udział w spotkaniach i w pismach, od pierwszego realnego zadania.",
      "Miejsce, w którym widać rytm grupy, a nie tylko hasło na ścianie.",
    ],
    faq: [
      {
        q: "Czy trzeba już coś umieć?",
        a: "Nie szukamy gotowych specjalistów. Liczy się gotowość do zwykłej pracy: przyjść, przeczytać, napisać, pomóc przy spotkaniu.",
      },
      {
        q: "Jak często są spotkania?",
        a: "Tego jeszcze nie przypinamy na sztywno w tym szkicu. Docelowy rytm wpiszecie w kontakt i w kalendarzu. Ma być taki, żeby dało się go dotrzymać.",
      },
      {
        q: "Czy jest składka?",
        a: "W tym szkicu składki nie ma. Jeśli się pojawi, ma być napisana przy rekrutacji wprost: kwota i to, na co idzie.",
      },
      {
        q: "Kiedy ruszy miesięcznik albo tygodnik?",
        a: "Gdy będzie stała redakcja i sposób dotarcia do czytelników. Do tego czasu teksty idą przez dział Pisma, a terminy przez kalendarz.",
      },
    ],
  },
  writings: [
    {
      id: "pismo-strona",
      category: "Stanowisko",
      title: "Po co nam własna strona",
      date: "2026-12-10",
      author: "Redakcja",
      excerpt: "Strona ma być tablicą grupy: widać na niej ludzi, słowo i najbliższy termin. Nie zastępuje spotkania.",
      body: [
        "Strona nie jest po to, żeby wyglądać na większych, niż jesteśmy. Ma pokazać trzy rzeczy osobie, która trafia tu pierwszy raz: czym się zajmujemy, jak do nas napisać i co już zrobiliśmy.",
        "Dlatego na głównej stoją logo, slogan, hasło, opis i program. Reszta — pisma, aktualności, galeria — jest śladem pracy, a nie osobnym teatrem.",
      ],
      draft: true,
    },
    {
      id: "pismo-list",
      category: "List",
      title: "Zaproszenie na spotkanie otwarte",
      date: "2026-12-05",
      author: "Redakcja",
      excerpt: "List, który można później podmienić na prawdziwe zaproszenie z miejscem, godziną i tematem.",
      body: [
        "Zapraszamy na spotkanie otwarte osoby, które chcą zobaczyć, jak pracujemy, zanim się zgłoszą. Nie trzeba przygotowywać wystąpienia. Wystarczy przyjść i zostać do końca rozmowy.",
        "Prawdziwy list powinien mieć datę, miejsce, godzinę i jedno zdanie o tym, o czym będzie mowa. Ten tekst jest tylko wzorem takiego listu.",
      ],
      draft: true,
    },
    {
      id: "pismo-rytm",
      category: "Esej",
      title: "Najpierw rytm, potem pismo okresowe",
      date: "2026-11-28",
      author: "Redakcja",
      excerpt: "Miesięcznik i tygodnik poczekają na warsztat. Wcześniej liczy się skład, termin i archiwum tekstów.",
      body: [
        "Pismo okresowe łatwo zapowiedzieć i trudno dowieźć. Numer wymaga ludzi, którzy w ten sam dzień miesiąca oddają tekst, oraz miejsca, w którym czytelnik ten numer znajduje.",
        "Dopóki tego nie ma, lepiej pisać pojedyncze pisma i trzymać kalendarz spotkań niż udawać redakcję. Warsztat medialny buduje się na rytmie, który już działa.",
      ],
      draft: true,
    },
  ],
  news: [
    {
      id: "news-start",
      tag: "Strona",
      title: "Strona rusza w wersji roboczej",
      date: "2026-12-15",
      excerpt: "Jest układ działów, szkic programu i miejsca na logo, slogan oraz hasło.",
      body: [
        "Postawiliśmy szkielet strony: główna, rekrutacja, pisma, aktualności, galeria, a do tego kalendarz i kontakt. Periodyk zostaje zapowiedzią w programie.",
        "Następny krok należy do nas: wstawić prawdziwą nazwę, znak i pierwsze własne teksty. Wpisy z oznaczeniem „przykład” są tylko po to, żeby było widać, jak dział wygląda pełny.",
      ],
      draft: true,
    },
    {
      id: "news-archiwum",
      tag: "Pisma",
      title: "Archiwum pism czeka na pierwsze teksty",
      date: "2026-12-02",
      excerpt: "Dział Pisma przyjmuje stanowiska, listy i eseje. Każdy tekst otwiera się osobno.",
      body: [
        "Zanim zbierze się materiał na numer pisma, teksty mogą wisieć pojedynczo. Data i autor mają być przy każdym z nich.",
        "Ten wpis jest przykładem aktualności. Gdy pojawi się własna wieść, zastąpcie nią ten tekst.",
      ],
      draft: true,
    },
    {
      id: "news-formularz",
      tag: "Rekrutacja",
      title: "Formularz zgłoszenia czeka na prawdziwy adres",
      date: "2026-11-20",
      excerpt: "Zgłoszenie układa się w wiadomość e-mail. Skrzynki na serwerze jeszcze nie ma.",
      body: [
        "Formularz sprawdza pola i składa treść zgłoszenia. Nie zapisuje danych u nas na serwerze: otwiera pocztę albo pozwala skopiować wiadomość.",
        "Żeby listy dochodziły do grupy, adres poczty na tej stronie trzeba podmienić na prawdziwy.",
      ],
      draft: true,
    },
  ],
  gallery: [
    {
      id: "foto-stol",
      album: "Spotkania",
      title: "Stół po rozmowie",
      caption: "Kadr ze spotkania: ludzie, notatki, światło sali.",
      tone: "moss",
      wide: true,
      draft: true,
    },
    {
      id: "foto-notatki",
      album: "Pisma",
      title: "Notatki do tekstu",
      caption: "Zdjęcie warsztatu pisania, zanim tekst trafi do działu Pisma.",
      tone: "ink",
      draft: true,
    },
    {
      id: "foto-sala",
      album: "Wydarzenia",
      title: "Sala przed ludźmi",
      caption: "Miejsce, zanim wejdą goście. Przyda się przy zapowiedzi spotkania otwartego.",
      tone: "wax",
      draft: true,
    },
    {
      id: "foto-korytarz",
      album: "Wydarzenia",
      title: "Wejście",
      caption: "Droga do sali. Prosty kadr, po którym nowa osoba rozpoznaje miejsce.",
      tone: "dusk",
      draft: true,
    },
    {
      id: "foto-tablica",
      album: "Strona",
      title: "Pierwsza tablica",
      caption: "Coś, co można pokazać przy wieści o starcie strony.",
      tone: "gold",
      wide: true,
      draft: true,
    },
    {
      id: "foto-krzesla",
      album: "Spotkania",
      title: "Krzesła przed rozpoczęciem",
      caption: "Pusty kadr też jest dokumentem: byliśmy tu, zanim sala się zapełniła.",
      tone: "clay",
      draft: true,
    },
  ],
  events: [
    {
      id: "event-program",
      title: "Spotkanie nad programem",
      date: "2026-12-18",
      time: "18:00",
      place: "Miejsce do uzupełnienia",
      text: "Czytamy szkic programu punkt po punkcie i rozdzielamy pierwsze poprawki.",
      draft: true,
    },
    {
      id: "event-otwarte",
      title: "Spotkanie otwarte dla nowych osób",
      date: "2027-01-09",
      time: "17:00",
      place: "Miejsce do uzupełnienia",
      text: "Godzina dla ludzi, którzy chcą zobaczyć grupę, zanim wypełnią zgłoszenie.",
      draft: true,
    },
    {
      id: "event-dzialy",
      title: "Ustalenie działów strony",
      date: "2026-12-04",
      time: "18:00",
      place: "Miejsce do uzupełnienia",
      text: "Przykład minionego terminu: decyzja, że periodyk poczeka, a kalendarz i kontakt wchodzą od razu.",
      draft: true,
    },
  ],
};
