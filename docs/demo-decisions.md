# Decyzje do przeglądu z klientem

Od 2026-12-02 projekt robi jedna osoba: budujemy wersję produkcyjną (nie
POC ani demo), aż uznamy, że jest gotowa, i dopiero wtedy pokazujemy ją
klientowi — jego uwagi
przychodzą po pokazie. Nie czekamy na klienta: decyzje produktowe, UX,
treści i zakresu podejmujemy bez niego, a każdą zapisujemy tutaj, żeby na
pokazie dało się je przejść punkt po punkcie (zasady: CLAUDE.md →
„Working mode”). Kolumna „Jak zmienić” mówi, ile kosztuje odwrócenie
decyzji.

| # | Data | Obszar | Decyzja | Dlaczego | Jak zmienić |
|---|---|---|---|---|---|
| P1 | 2026-11-20 | Analityka | GA4 z Consent Mode v2 w wariancie „basic”: skrypt Google ładuje się dopiero po zgodzie, przed nią zero żądań do Google | Najprostsza zgodność z RODO/ePrivacy; „advanced” (pingi bez cookies przed zgodą) bywa kwestionowany przez UODO i CNIL | Wariant advanced = kilka linii w `src/lib/consent.ts` |
| P2 | 2026-11-20 | Zgody | Własny baner (bez Cookiebota i bez `vanilla-cookieconsent`), jedna kategoria opcjonalna: analityka. „Odrzucam” i „Akceptuję” równie widoczne | Strona nie ma reklam ani pikseli marketingowych — nie ma czego więcej zgadzać; zero nowych zależności i pełna kontrola nad wyglądem | Kategoria „marketing” dochodzi razem z pierwszym pikselem (Google Ads, Meta) |
| P3 | 2026-11-20 | Zgody | Wybór zapisany w `localStorage` (bez własnego cookie), z datą decyzji; link „Ustawienia cookies” w stopce otwiera baner ponownie, cofnięcie zgody usuwa cookies `_ga` | Wymóg łatwego wycofania zgody (art. 7 ust. 3 RODO) | — |
| P4 | 2026-11-20 | Analityka | Wysłany formularz = zdarzenie GA4 `generate_lead` (źródło formularza, marka), tylko przy zgodzie | Podstawowa konwersja lead-genu; gotowe pod import do Google Ads | Nazwy parametrów w `LeadForm.tsx` |
| P6 | 2026-11-20 | Udostępnianie | Ogólny obrazek `og.jpg`: zdjęcie z hero strony głównej po prawej, po lewej „HEREV”, hasło z hero i lista marek; strony jachtu, marki i egzemplarza pokazują kadr 1200×630 ze swojego zdjęcia hero | Link do konkretnego jachtu w WhatsAppie/LinkedInie pokazuje ten jacht, nie logo | Nowy `og.jpg` albo obrazek w Studio → Ustawienia |
| P7 | 2026-11-20 | Strony tekstowe | Adres `/{lang}/legal/{slug}/` (np. `/pl/legal/polityka-prywatnosci/`) | Osobny prefiks nie koliduje z żadną obecną ani przyszłą stroną | Zmiana trasy + przekierowania |
| P8 | 2026-11-20 | Strony tekstowe | Szablony polityki prywatności i cookies napisane przez nas na podstawie rzeczywistych przepływów danych (formularz → Pipedrive, Resend, dealer marki; Turnstile; GA4 po zgodzie), z miejscami `[■ …]` dla prawnika; trafiają do Studio jako wersje robocze | Klient dostaje gotowy, zgodny z tym, co robi strona, punkt wyjścia zamiast pustej strony | Treść w Studio |
| P9 | 2026-11-20 | Formularz | Przy zgodzie w formularzu link do opublikowanej polityki prywatności (nowa karta); w okienku cookies link do polityki cookies | Zgoda musi odwoływać się do dostępnej polityki (RODO) | — |
| P10 | 2026-11-20 | Strona główna | Formularz „poradnik kupującego” działa: imię + e-mail + zgoda → lead w Pipedrive i mail do zespołu; potwierdzenie mówi, że doradca prześle poradnik (ręcznie, bo PDF jeszcze nie istnieje). Sekcja na granatowym tle, tekst obok formularza | Wcześniej przycisk był wyłączony — martwy element na stronie głównej. Lead z poradnika to też kontakt dla sprzedaży | Gdy będzie PDF: link w mailu potwierdzającym zamiast ręcznej wysyłki; albo zapis do newslettera (osobna decyzja) |
| P11 | 2026-11-20 | Strona marki | Przyciski w hero: „Enquire” → formularz na tej samej stronie (lead z marką), „View all models” → gama marki. Wcześniej oba prowadziły do zapytania, a jedno wyrzucało na stronę główną | Lead z marką trafia do właściwego dealera; mniej klików | — |
| P12 | 2026-11-20 | Mobile | Przegląd na 390 px: kafelki marek bez łamania nazw (nieparzysty ostatni na całą szerokość), stopka z linkami do marek, przyciski w hero i formularzu jachtu na pełną szerokość, tabela gamy bez ukrytych kolumn (goście/prędkość od 640 px), pole „dodaj jacht” w porównywarce poza przyklejonym paskiem, „1 cabin / 2 kabiny / 5 kabin” zamiast „1 CABINS” | Czytelność na telefonie, gdzie trafia większość ruchu | — |
| P13 | 2026-11-20 | Hero | Mocniejsze przyciemnienie u dołu i od lewej (po stronie tekstu) w hero jachtu, marki i egzemplarza | Złota etykieta i hasło marki ginęły na jasnych zdjęciach | Wartości gradientu w `HeroSection.astro` |
| P14 | 2026-11-20 | Sieć dealerów | `/api/geo` (kraj z IP) skreślone z backlogu | Pasek personalizacji zniknął w przebudowie /network; „Nearest” z geolokalizacją przeglądarki robi to samo, bez endpointu i bez danych o IP | Endpoint + fokus mapy na kraju — ok. pół dnia |
| P5 | 2026-11-20 | Zgody | Bez `PUBLIC_GA4_ID` nie ma ani analityki, ani banera | Bez opcjonalnych cookies baner jest zbędny (Turnstile i mapa są niezbędne do działania) | — |
| P15 | 2026-12-05 | Model obsługi leadów | Lead trafia do Herev, kontaktują się doradcy Herev (kwalifikują i przekazują dealerowi). Wcześniejsze założenie z wywiadu — lead prosto do dealera — odrzucone | Spójne z przekazem strony („doradca”, „bez nacisku”); jeden zespół dotrzymuje obietnicy 24 h; routing do dealera po kraju robi człowiek, nie formularz | Powrót do routingu prosto do dealera: pole kraju + mapowanie dealer↔kraj (audyt K3) |
| P16 | 2026-12-05 | Poradnik | Poradnik wysyłany automatycznie: mail potwierdzający zawiera link do PDF-a w języku strony (`public/guide/`); na stronie „Sprawdź skrzynkę”. Na razie PDF-y zastępcze | Natychmiastowe dostarczenie magnesu; adres e-mail musi być prawdziwy, żeby dostać poradnik | Podmiana plików PDF (te same nazwy) |
