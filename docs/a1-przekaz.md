# A1 — przekaz zgodny z modelem: teksty do akceptacji

Stan: **zaakceptowane 2026-12-05 — wszystkie rekomendacje** (P20): punkt
„Secure better terms” usunięty (wariant A), „17 YEARS” i „leading advisor”
usunięte na rzecz liczb z danych, opieka po zakupie = dealer. Przy
wdrożeniu doszły dwie zmiany w tym samym duchu: nagłówek bloku
„Let us represent you” → „We’ll take it from here”, a liczba dealerów
to „lokalizacje dealerów” (436 lokalizacji to nie 436 firm).

**Wdrożone w kodzie:** usługi, podpis przy formularzu jachtu, opisy
stron krajów (4 języki), liczby z danych, sekcja „Jak to działa”.
**Teksty strony głównej w CMS:** `scripts/migrate-home-copy-a1.ts`
(4 języki) — do uruchomienia przez Tomasza **po** wypchnięciu kodu
(skrypt usuwa pola liczb, których stary kod wymaga).

Oryginalna propozycja: Podstawa: audyt K1
(`docs/audyt-2026-12.md`) i model P15 — lead trafia do Herev, kontaktują się
doradcy Herev, potem oficjalny dealer marki. Przekaz „doradca” zostaje;
znikają obietnice, których nikt nie spełni, i liczby, których nie da się
sprawdzić.

Poniżej wersja angielska (baza) i polska. Hiszpańską i włoską przygotuję po
akceptacji — tłumaczę już zatwierdzony sens, żeby nie poprawiać czterech
wersji.

**Gdzie zmiana ląduje:** „CMS” = dokument Strona główna w Sanity (wymaga
edycji w Studio albo skryptu migracji z tokenem zapisu); „kod” = zmieniam
ja w repo.

## Pytania, zanim zatwierdzisz

1. **Negocjacje w imieniu kupującego.** Dziś: „Secure better terms with
   pricing benchmarks, discount guidance and support in dealer
   negotiations”, „Deal negotiation”. Herev jest portalem współpracującym
   z dealerami — obietnica negocjowania przeciw dealerowi jest sprzeczna
   z tą relacją. **Rekomendacja: usunąć.** Jeśli doradcy naprawdę
   negocjują warunki, zostawiam w złagodzonej formie (niżej, wariant B).
2. **„17 YEARS”, „the leading yacht buyer advisor in Central Europe”.**
   Jeśli to prawda o firmie (17 lat — czego?), zostawiam z konkretem;
   jeśli nie — **rekomendacja: usunąć**, w miejsce liczb z danych.
3. **Opieka po zakupie** („After-sales care — we maintain the relationship
   after the handover”, „we stay involved until the vessel is in your
   hands”). Czy doradcy Herev to robią? **Rekomendacja:** obiecać tylko
   przekazanie do dealera i kontakt doradcy w razie pytań.

## Liczby — z danych, nie wpisywane ręcznie

Dziś na stronie: „5 ATELIERS · 17 YEARS · 1 RELATIONSHIP” i „16 COUNTRIES ·
30+ BERTHS · 60+ MODELS”. Propozycja: obie listy liczone przy buildzie
z danych, więc nie zestarzeją się:

| Liczba | Źródło | Dziś |
|---|---|---|
| 5 brands / marek | kolekcja marek | 5 |
| 430+ official dealer locations / lokalizacji dealerów | `locations.json` (zaokrąglone w dół do dziesiątek) | 436 |
| 84 countries / kraje | `locations.json` z obsługiwanymi | 84 |
| 16 models / modeli → po A12 60+ | kolekcja jachtów | 16 |

Zmiana: strona główna (CMS, sekcje „Wprowadzenie” i „Sieć dealerska”) —
w CMS zostają tylko podpisy, wartości liczy kod.

## Strona główna (CMS)

| Miejsce | Dziś | EN — propozycja | PL — propozycja |
|---|---|---|---|
| Hero — nagłówek | Helping you find the perfect yacht. | bez zmian | Pomagamy znaleźć idealny jacht. |
| Hero — tekst | Independent advice for yacht buyers, from first consideration to final acquisition. | Independent advice and five premium yacht brands side by side — from first idea to the right dealer. | Niezależna porada i pięć marek premium obok siebie — od pierwszego pomysłu do właściwego dealera. |
| Wprowadzenie — nadtytuł | HEREV PARTNERS | HEREV | HEREV |
| Wprowadzenie — nagłówek | Yacht advisory. Buyer representation. Deal negotiation. | Yacht advisory. Side-by-side comparison. Official dealers. | Doradztwo. Porównanie marek. Oficjalni dealerzy. |
| Wprowadzenie — tekst | We are the leading yacht buyer advisor in Central Europe, providing end-to-end support from yacht selection to dealer negotiations, insurance and ownership solutions. | Herev helps you choose between Galeon, Parker, Saxdor, De Antonio and Chris-Craft — with an advisor who knows every model, and a direct line to the official dealer in your country. | Herev pomaga wybrać między Galeonem, Parkerem, Saxdorem, De Antonio i Chris-Craftem — z doradcą, który zna każdy model, i bezpośrednim kontaktem z oficjalnym dealerem w Twoim kraju. |
| Doradztwo — „Secure better terms…” | …pricing benchmarks, discount guidance and support in dealer negotiations. | **A:** usunąć punkt. **B:** Understand the price — what the configuration you want typically costs, before you talk to a dealer. | **B:** Zrozum cenę — ile zwykle kosztuje wybrana konfiguracja, zanim porozmawiasz z dealerem. |
| Doradztwo — „Oversee the full process…” | from purchase structure and registration to handover & delivery | Stay supported — your advisor answers questions until the yacht is handed over by the dealer. | Bądź pod opieką — doradca odpowiada na pytania, aż dealer przekaże Ci jacht. |
| Doradztwo — „Inspect the yacht in person…” | through one of our trusted partner marinas. | at an official dealer near you, or at the next boat show. | u oficjalnego dealera w pobliżu albo na najbliższych targach. |
| Doradztwo — „Leverage our experience…” | and direct relationships with yacht builders across Europe. | bez zmian (relacja z markami — P: marki wiedzą i akceptują) | bez zmian |
| Stocznie — nagłówek | THE EUROPE’S LEADING SHIPYARDS | FIVE LEADING SHIPYARDS (Chris-Craft jest amerykański) | PIĘĆ WIODĄCYCH STOCZNI |
| Hasło | WE DON’T SELL YACHTS — WE HELP YOU BUY THE RIGHT ONE | bez zmian | bez zmian |
| Hasło — tekst | …representing your interests at every stage — sourcing the right opportunities, navigating the market and ensuring a smooth acquisition | Buying a yacht is complex. We make it simpler: compare the brands honestly, ask an advisor anything, and meet the right official dealer when you are ready. | Zakup jachtu jest złożony. Upraszczamy go: uczciwe porównanie marek, doradca na każde pytanie i właściwy oficjalny dealer, gdy będziesz gotów. |
| Sieć — nagłówek | Authorised presence across key sailing waters. | Official dealers wherever you sail. | Oficjalni dealerzy tam, gdzie pływasz. |
| Sieć — tekst | Our showrooms are positioned where yachts are used, not just sold. Each location is an authorised point of service for the marques it carries. | Every location on our map is an official dealer of the brands it carries — listed by the shipyards themselves. Your advisor introduces you to the right one. | Każda lokalizacja na mapie to oficjalny dealer marek, które prowadzi — z listy samych stoczni. Doradca przedstawi Cię właściwemu. |
| Sieć — podpis na zdjęciu | WARSAW · GDYNIA · PALMA | usunąć (to nie nasze salony) | usunąć |

**Nowa sekcja „Jak to działa”** (3 kroki, pod hero) — wymaga nowej sekcji
w szablonie i polach w CMS; rekomenduję jako osobny mały krok po
zatwierdzeniu tekstów:

1. **Choose and compare** — Five brands, every model side by side. /
   **Wybierz i porównaj** — Pięć marek, każdy model obok siebie.
2. **Ask an advisor** — Free, no obligation; we reply within one working day.
   / **Zapytaj doradcę** — Bezpłatnie i bez zobowiązań; odpowiadamy w ciągu
   dnia roboczego.
3. **Meet the official dealer** — Offer, viewing or sea trial near you. /
   **Poznaj oficjalnego dealera** — Oferta, oglądanie albo próbne pływanie
   w pobliżu.

## Usługi (kod)

| Miejsce | Dziś | EN — propozycja | PL — propozycja |
|---|---|---|---|
| 02 Private viewings | We arrange access to vessels at our showrooms in Warsaw, Gdynia, and Palma. Sea trials are coordinated directly with the builder's delivery team. | We arrange viewings and sea trials with the official dealer nearest to you — or at a boat show. | Umawiamy oglądanie i próbne pływanie u najbliższego oficjalnego dealera albo na targach. |
| 03 Acquisition support | From specification review to delivery logistics, we stay involved until the vessel is in your hands. After-sales introductions included with every purchase. | We help you read the specification and the offer, and stay available for questions until the dealer hands the yacht over. | Pomagamy zrozumieć specyfikację i ofertę i jesteśmy do dyspozycji, aż dealer przekaże jacht. |
| 04 After-sales care | We maintain the relationship after the handover — connecting you with the builder's service network… | Service and after-sales are with the official dealer — we tell you who to call. (albo usunąć punkt — patrz pytanie 3) | Serwis i opieka po zakupie są u oficjalnego dealera — powiemy, do kogo dzwonić. |

## Strony modelu, egzemplarza i sieci (kod)

| Miejsce | Dziś | EN — propozycja | PL — propozycja |
|---|---|---|---|
| Strona jachtu, przy formularzu | AUTHORISED GALEON REPRESENTATIVE | GALEON · OFFICIAL DEALERS IN {n} COUNTRIES (n z danych) | GALEON · OFICJALNI DEALERZY W {n} KRAJACH |
| Strona kraju — opis meta | Official Herev dealer network in {kraj}. {n} authorised locations. (tylko po angielsku) | Official Galeon, Saxdor… dealers in {kraj} — {n} locations. Free advice from Herev. (4 języki) | Oficjalni dealerzy Galeona, Saxdora… w kraju {kraj} — {n} lokalizacji. Bezpłatna porada Herev. |
| Formularz — nadtytuł | A WARM INTRODUCTION · NO OBLIGATION | bez zmian | bez zmian |
| Formularz — tekst | …We will come back within one working day — no sales calls, no pressure. | bez zmian (zgodne z P15: dzwoni doradca, nie sprzedawca) | bez zmian |

## Po akceptacji

1. Kod: usługi, strona jachtu, strona kraju, liczby z danych — commit A1.
2. CMS: skrypt migracji ustawiający teksty strony głównej w 4 językach
   (jak `scripts/migrate-home-page.ts`) — do uruchomienia z tokenem zapisu
   albo lista zmian do wklejenia w Studio.
3. ES/IT przygotuję razem z kodem.
4. Decyzje do `docs/demo-decisions.md`.
