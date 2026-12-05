# Backlog — jeden krok = jeden commit na master

Cel (od 2026-12-02): wersja produkcyjna, pokazana klientowi dopiero wtedy,
gdy Tomasz uzna ją za skończoną; uwagi klienta po pokazie. Po drodze nie
czekamy na klienta. Decyduje Tomasz (Claude przychodzi z rekomendacją),
decyzje → `docs/demo-decisions.md`.

Trzy etapy: **A** — do gotowości (teraz, bez klienta), **B** — pokaz,
**C** — start produkcji (`docs/launch-checklist.md`).
Skąd wzięły się kroki A: `docs/audyt-2026-12.md` (K1–K12). Szczegółowe
trackery: `docs/cms-plan.md` (CMS), `docs/testing-strategy.md` (testy).
Kontrakty: `README-CONTENT.md`, `docs/kontrakt-api-lead.md`,
`docs/kontrakt-locations.md`.

## Stałe reguły

- **Semantyka pól (zamrożona):** jacht wymagane translationKey, name,
  brand (enum), year, lengthM, cabins; opcjonalne beamM, draftM, berths,
  maxSpeedKn, priceEur, muxPlaybackId, category (enum: flybridge|hardtop|
  open|weekender|day|grand-tourer|runabout — surowa wartość w content,
  w UI uppercase + tłumaczenie), seo{title<=60, description<=160};
  featured default false, draft DEFAULT TRUE. Brand: brandKey, name,
  tagline<=120, website?, muxPlaybackId?, defaultDealer, order, seo.
  Dealer: dealerId, name, email, phone?, brands[], pipedriveOptionLabel;
  niepubliczny.
- **Ceny:** tylko łodzie dostępne od ręki (`stock`). Modele z katalogu —
  bez cen (`priceEur` wewnętrzne, nigdy nie renderowane; potwierdzone
  2026-12-05).
- **Lead:** trafia do Herev, kontaktuje się doradca Herev, który przekazuje
  go dealerowi (P15). Formularz nie obiecuje niczego, czego doradca nie
  zrobi.
- **Design system:** strony składane z komponentów; nowy wzorzec wizualny =
  rozszerzenie systemu, nie one-off. Zero client JS domyślnie.

## Zrobione (do 2026-12-05)

Szkielet + i18n en/pl/es/it; design system i strona główna; marki,
modele (16), listy z filtrem (wyspa), usługi, 404; blog w Sanity (137
postów z yachts24.eu); `/api/lead` (Pipedrive, Resend, Turnstile, UTM,
awaria nie gubi leada) + formularze na wszystkich stronach; porównywarka;
łodzie od ręki; sieć dealerów (mapa + strony krajów, dane zastępcze);
SEO (canonical, hreflang, sitemap, JSON-LD, OG per strona); GA4 + Consent
Mode v2 + własny baner; strony prawne (kod); CMS 9.1–9.3a i 9.3c (kod);
testy unit/dist/e2e + axe, nightly, `/api/health`, knip;
poradnik wysyłany automatycznie (PDF-y zastępcze, P16). Historia kroków
1–8: `git log`, pamięć projektu.

## Etap A — do gotowości

Kolejność = priorytet. ⏳ = czeka na decyzję lub materiał od Tomasza.

### A1. Przekaz zgodny z modelem (audyt K1) — P0 ✅ kod 2026-12-05 (CMS: ręcznie, niżej)
Przepisanie tekstów, które obiecują coś, czego nie ma: negocjacje
w imieniu kupującego, „17 YEARS”, „leading advisor in Central Europe”,
„5 ATELIERS · 1 RELATIONSHIP”, „30+ BERTHS · 60+ MODELS”, showroomy Herev
w Warszawie/Gdyni/Palmie, „AUTHORISED {BRAND} REPRESENTATIVE”,
after-sales. Przekaz „doradca” zostaje. Sekcja „Jak to działa” (wybierz
i porównaj → zapytanie → doradca w 24 h → dealer). Strona usług do
przepisania. ⏳ teksty do akceptacji (4 języki); część tekstów żyje
w Sanity (strona główna, teksty interfejsu).

### A2. Formularze kontekstowe + kontekst przeglądania (K5) — P0 ✅ 2026-12-05
Kilka wariantów zależnie od miejsca (strona modelu, egzemplarz, marka,
porównanie, poradnik/alert) i zaangażowania; drugi krok po wysłaniu
(kraj, termin, budżet, łódź w rozliczeniu, finansowanie); intencja
(oferta / oglądanie / finansowanie) zamiast jednego formularza pod
różnymi przyciskami; do leada dołączane oglądane modele.
Zaakceptowane 2026-12-05 (P17): warianty wg miejsca, krok 2 opcjonalny,
lista oglądanych widoczna w formularzu z możliwością usunięcia,
zapisywana **tylko po zgodzie na cookies** (wariant B). Formularz
zależny od zaangażowania — później, na danych z historii przeglądania.

### A3. Zgoda i polityka prywatności (K4) — P0 ✅ kod 2026-12-05 (CMS: ręcznie, niżej)
Tekst zgody: kontakt doradcy Herev + przekazanie danych dealerowi marki;
szablony polityk (`scripts/text-pages/templates.ts`) zgodne z nowym
przepływem; kontekst przeglądania opisany w polityce.

### A4. Sieć dealerów (K2) — P0
Import arkusza Tomasza (`scripts/import-locations.ts`, kontrakt
rozszerzony — P18): prawdziwi dealerzy 4 marek, obsługiwane kraje,
strona dealera, link u producenta. ⏳ Chris-Craft — dealerzy od Tomasza;
poprawki adresów z `docs/locations-import-report.md`.

### A5. Porównywarka na wierzchu (K6) — P1 ✅ 2026-12-05 (strony „A vs B” po starcie, P22)
Wejście na stronie głównej i stronach marek; decyzja o statycznych
stronach „A vs B” dla par rywali (SEO).

### A6. Alert o łodziach od ręki (K7, cel drugi) — P1 → włączony w A9 (P24)
Zapis kryteriów (marka, długość, budżet) + e-mail; mail przy nowym
egzemplarzu. Wymaga decyzji o dostawcy wysyłek (razem z A9).

### A7. Quiz doboru łodzi (K7) — P1 ✅ 2026-12-05 (`/{lang}/quiz/`, P23)
5–6 pytań → rekomendacja modeli z katalogu → lead z kontekstem quizu.

### A8. Finansowanie jako intencja (K7) — P1 ✅ w ramach A2 (intencja „Finansowanie”, kotwica #lead-financing)
Zapytanie o finansowanie/leasing z poziomu modelu i egzemplarza (dziś
checkbox + sekcja obiecująca rozmowę).

### A9. Newsletter — P1 ✅ kod 2026-12-05 (P24; czeka na konto Brevo)
W zakresie od 2026-10-14. Dostawca, zgoda, miejsce na stronie —
rekomendacja razem z A6 (ten sam dostawca list mailowych).

### A10. Zaufanie i jakość wizualna (K8) — P2 ✅ częściowo 2026-12-05 (P25, P26): kontrast, strona „O Herev”; ⏳ zdjęcia hero marek od Tomasza; nagrody → A12
Strona „O Herev / Jak to działa” (kto stoi za portalem, bezpłatność dla
kupującego, co dzieje się z danymi); nagrody marek; osobne zdjęcia hero
5 marek (dziś jedno z flagami Prestige); kontrast małego tekstu
(tokeny `@theme` — ⏳ decyzja); literówka „THE EUROPE'S LEADING
SHIPYARDS”; plany pokładów z fixture'ów.

### A11. CMS 9.3b — pozostałe strony
`docs/cms-plan.md`. ⏳ token zapisu Sanity do migracji.

### A12. CMS 9.4 — marki i jachty + pełne gamy (K9)
`docs/cms-plan.md`; przy migracji dochodzą brakujące modele marek.
Lista modeli: `docs/client/DRZEWO PRODUKTOWE(1).xlsx` (od Tomasza, poza
repo) — 60 modeli 4 marek z typem, długością, kabinami, broszurą PDF
i linkiem do producenta; Chris-Craft do dostarczenia.
Marka dostaje pole „nagrody” (decyzja z A10, P26) — wpisywane w Studio,
bez publikowania nagród, których nie da się sprawdzić.

### A13. CMS 9.5 — łodzie dostępne od ręki
`docs/cms-plan.md` (cena opcjonalna, „sprzedany”).

### A14. CMS 9.6 — Studio gotowe dla osoby od treści
Status publikacji, ukrycie zbędnych narzędzi, panel startowy,
przewodnik `docs/cms-guide.md`. Przejście na plan Growth i dostęp dla
osoby od treści — etap C.

### A15. Kampanie i pomiar (K10, K11) — P2
Strony docelowe pod Google Ads / Meta (jeden cel, zgodność z reklamą);
raport leadów według celu (katalog / od ręki / poradnik / porównanie /
quiz); decyzja Consent Mode basic vs advanced przy koncie Google Ads.

### A16. Hardening — Lighthouse CI ✅ 2026-12-05 (pomiar: główna 0,97, marka 0,97, jacht 0,95; dostępność 1,0)
Edge case'y `/api/lead`, Lighthouse ≥ 95 mobile (CI: `@lhci/cli` +
budżet — `docs/testing-strategy.md` T4), formularze i porównywarka
w 4 językach.
⏳ Decyzja: wideo w hero strony głównej to ~15,7 MB z Vimeo, także na
telefonach (Lighthouse go nie karze, ale to koszt danych użytkownika) —
rekomendacja: na mobile i przy „oszczędzaniu danych” tylko zdjęcie.

### A17. Sprzątanie po CMS + dokumentacja
`src/content/{yachts,brands,stock}`, `src/assets/*`, nieużywane helpery;
`README-CONTENT.md` → przewodnik; aktualizacja `CLAUDE.md`,
`docs/agency_handover.md`, `docs/integrations.md`, `docs/sanity-setup.md`.

### Ręcznie (Tomasz)
- A1: po wypchnięciu kodu `npx sanity exec scripts/migrate-home-copy-a1.ts
  --with-user-token -- --dataset production` (najpierw z `--dry-run`).
  Kolejność ważna: skrypt usuwa pola liczb, których potrzebuje stary kod.
- A3: `npx sanity exec scripts/migrate-consent-a3.ts --with-user-token --
  --dataset production` (nowe brzmienie zgody w 4 językach; najpierw
  `--dry-run`). Szablony polityk są już zaktualizowane — `seed-text-pages`
  wgra je jako wersje robocze.
- Token zapisu Sanity (migracje A11–A13, seed stron prawnych).
- Filtr webhooka Sanity: `"homePage"`, `"textPage"`.
- `npx sanity exec scripts/seed-text-pages.ts --with-user-token -- --dataset production`.
- Test edycji strony głównej z podglądu (kryterium 9.3a).
- Docelowe PDF-y poradnika (`public/guide/`, te same nazwy).
- Dane dealerów.
- Zdjęcia hero 5 marek (dziś jeden plik z flagami Prestige) → `src/assets/brands/{marka}/hero.avif`.
- Strona „O Herev”: dane firmy i model przychodów w miejsce `[■ …]` (`src/lib/about-strings.ts`).
- Brevo (A9): konto, 4 listy (po jednej na język), 4 szablony DOI, klucz API
  → `BREVO_API_KEY`, `BREVO_NEWSLETTER_LISTS`, `BREVO_DOI_TEMPLATES` na Vercelu.

## Etap B — pokaz klientowi

Przejście po `docs/demo-decisions.md` punkt po punkcie; lista tego, czego
potrzebujemy od klienta (z `docs/launch-checklist.md`: domena, konta
integracji, polityki od prawnika, odbiorcy leadów, SLA doradców 24 h,
decyzja o blogu z yachts24.eu).

## Etap C — start produkcji

`docs/launch-checklist.md`.

## Poza pierwszą wersją — nie implementuj, nie przygotowuj

Konfigurator, pełnotekstowa wyszukiwarka z podpowiedziami, automatyczny
routing leadów do dealerów (routing robi doradca — P15).
