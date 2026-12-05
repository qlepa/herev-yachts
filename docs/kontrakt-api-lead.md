# Kontrakt: POST /api/lead

Astro endpoint, serverless na Vercelu. Obsługuje dwa warianty:
lead ze strony jachtu/brandu oraz lead z porównywarki.

Kolejność obowiązkowa:

1. Weryfikacja Turnstile server-side. Fail = 400, zero side effectów.
2. Walidacja payloadu — schemat współdzielony z walidacją client-side.
3. Pipedrive: persona + deal. Pola dealu: dealer, brand, język, UTM
   (source/medium/campaign), treść zgody + timestamp ISO. Wariant
   porównywarki: dodatkowo pole z listą porównywanych jachtów
   (translationKeys) i treść zapytania z textarea.
4. Resend: powiadomienie na WSZYSTKIE adresy z dokumentu ustawień
   w Sanity (notificationRecipients), czytane w momencie requestu.
   Pusta lista = fallback na adres z env + error log.
5. Idempotencja po e-mailu w krótkim oknie — double-submit nie tworzy
   dwóch dealów.
6. Awaria Pipedrive nie gubi leada: minimum mail Resend z pełnym
   payloadem + 200 dla klienta + error log.

Poradnik kupującego (2026-11-20, `docs/demo-decisions.md` P10):

- Formularz „poradnik” na stronie głównej = zwykły lead z `source: 'guide'`
  (imię + e-mail + zgoda), `model` = nagłówek sekcji poradnika. Bez nowych
  pól w Pipedrive: tytuł dealu „{nagłówek} — {imię}”, bez dealera (brak marki).
  Od 2026-12-05 (P16) potwierdzenie do leada dostarcza poradnik: link do
  `/guide/herev-yacht-buyers-guide-{lang}.pdf` (`guidePdfPath` w
  `src/lib/lead.ts`) w domenie, na którą przyszedł request (origin z serwera,
  nigdy z payloadu). Pliki w `public/guide/` — nowe wydanie = podmiana pliku;
  test `dist` pilnuje, że wszystkie 4 istnieją.

Egzemplarz od ręki (decyzje Tomasza 2026-10-20):

- Lead ze strony egzemplarza (`available-now/[stock]`) niesie
  `translationKey` egzemplarza (nie tylko nazwę modelu) -> osobne pole
  dealu w Pipedrive. Routing: defaultDealer brandu (jak dla modelu);
  dealer trzymający łódź = poza MVP, wymagałby pola `dealer` w `stock`.
- Lead ze strony modelu: opcjonalny checkbox `stockInterest` (boolean,
  niezaznaczony domyślnie, renderowany tylko gdy istnieje nowy egzemplarz
  tego modelu) -> flaga w dealu. Brak pola = false, nie błąd.

Routing dealera: lead ze strony jachtu/brandu -> defaultDealer brandu;
lead z porównywarki: gdy wszystkie porównywane jachty są jednej marki,
formularz wysyła `brand` i lead idzie do defaultDealer tej marki
(decyzja Tomasza 2026-10-27); porównanie między markami -> bez
przypisania, obsługa ręczna w Pipedrive. Mapowanie dealerId ->
pipedriveOptionLabel wyłącznie po stronie serwera.

Porównywarka (2026-10-27): `comparedKeys` = translationKeys (2–3),
`model` = pełne nazwy porównywanych modeli („GALEON 500 FLY · SAXDOR
400 GTC”) — używane w potwierdzeniu do leada; `pageUrl` = shareable URL
porównania (`/{lang}/compare/?y=a,b,c`), w potwierdzeniu dołączany jako
link „Twoje porównanie” (tylko http(s)). Tytuł dealu i pole „Compared
yachts” nadal po kluczach.

UTM: capture do sessionStorage inline skryptem w layoucie, dołączane
do submitu. Brak UTM = pola puste, nie błąd.

Zgoda (RODO): checkbox przekazania danych dealerowi — odrębny, nie
pre-checked, tekst per locale; do Pipedrive dosłowna treść + timestamp.
Od 2026-12-05 (P21) brzmienie wprost: kontakt doradcy Herev + przekazanie
danych oficjalnemu dealerowi marki (uiStrings `yachtPage.privacyCheckbox`).
Poradnik ma węższą zgodę (`guideConsent` w `src/lib/lead-strings.ts`) —
tam nic nie trafia do dealera.

## Implementacja (krok 5, 2026-10-26)

- Kod: `src/pages/api/lead.ts` (wiring), `src/lib/server/lead/handler.ts`
  (kolejność z kontraktu, testy), `pipedrive.ts`, `resend.ts`,
  `turnstile.ts`, `src/lib/server/cms/notificationRecipients.ts`.
  Schemat współdzielony: `src/lib/lead.ts`; wyspa: `src/islands/LeadForm.tsx`.
- Produkcja zostaje `output: 'static'`; adapter Vercela obsługuje tylko trasy
  z `prerender = false` (`src/pages/api/*`).
- Env (patrz `.env.example`): `PUBLIC_TURNSTILE_SITE_KEY`,
  `TURNSTILE_SECRET_KEY`, `PIPEDRIVE_API_TOKEN`, `RESEND_API_KEY`,
  `LEAD_FROM_EMAIL` (zweryfikowany nadawca), `LEAD_FALLBACK_EMAIL` (gdy lista
  w Sanity pusta). Brak sekretu Turnstile: dev — weryfikacja pominięta
  z ostrzeżeniem; produkcja — 500, żaden lead nie przechodzi.
- Odpowiedzi: `200 {ok:true}` (także `duplicate:true` dla double-submitu),
  `400 {error:'turnstile'|'validation', fields}`, `502 {error:'delivery'}`
  gdy ani Pipedrive, ani e-mail nie przyjęły leada (formularz pokazuje
  adres e-mail z ustawień jako fallback).
- Idempotencja: ten sam e-mail/telefon w ciągu 2 min w ramach instancji
  funkcji → brak drugiego deala. Bez bazy danych to maksimum; łapie podwójny
  klik i niecierpliwe ponowienie.
- Formularz kompaktowy (strona główna, usługi, marka) ma jedno pole
  „e-mail lub telefon”: `@` → e-mail, inaczej telefon. Osoba w Pipedrive
  szukana po e-mailu (exact match), inaczej tworzona.

### Pola dealu w Pipedrive (konfiguracja po stronie CRM)

Endpoint szuka pól własnych dealu **po nazwie** (klucze API pól są losowe
per konto). Pole, którego nie ma, albo etykieta opcji, która nie pasuje
znak w znak, nie jest błędem — wartość trafia do notatki dealu, lead się
nie gubi. Do założenia w Pipedrive (Ustawienia → Pola danych → Deal):

| Nazwa pola | Typ | Wartość |
|---|---|---|
| `Dealer` | Pojedynczy wybór | opcje = `pipedriveOptionLabel` dealerów (znak w znak) |
| `Brand` | Tekst | klucz marki, np. `galeon` |
| `Language` | Tekst | `en` / `pl` / `es` / `it` |
| `UTM Source`, `UTM Medium`, `UTM Campaign` | Tekst | z URL wejścia |
| `Consent` | Tekst długi | dosłowna treść zgody pokazana użytkownikowi |
| `Consent timestamp` | Tekst | ISO 8601 |
| `Stock unit` | Tekst | `translationKey` egzemplarza |
| `Stock interest` | Tekst | `Yes` gdy zaznaczono checkbox na stronie modelu |
| `Financing` | Tekst | `Yes` gdy zaznaczono |
| `Compared yachts` | Tekst | `translationKey` porównywanych jachtów po przecinku |
| `Source page` | Tekst | URL strony z formularzem |
| `Intent` | Pojedynczy wybór | `Offer` / `Viewing / sea trial` / `Financing` (strona modelu i egzemplarza, P17) |
| `Viewed yachts` | Tekst długi | nazwy oglądanych jachtów po przecinku (tylko za zgodą, P17) |
| `Country` | Tekst | ISO 3166-1, krok 2 |
| `Purchase timeline` | Tekst | krok 2, np. `3–12 months` |
| `Budget` | Tekst | krok 2, np. `€1m–3m` |
| `Trade-in` | Tekst | krok 2: `Yes — {łódź}` / `Yes` / `No` |
| `Quiz answers` | Tekst | quiz doboru łodzi (`source: 'quiz'`, P23), np. `use: weekend · people: family · …`; `model` = 3 polecone jachty |

`/api/health` (check `pipedriveFields`) wypisuje pola, których brakuje.

## Intencja, oglądane jachty, krok 2 (P17, 2026-12-05)

- Payload `/api/lead` ma dwa opcjonalne pola: `intent`
  (`offer`|`viewing`|`financing`) — formularz na stronie modelu i egzemplarza,
  ustawiany kotwicą `#lead-{intent}` z przycisków w hero i sekcji
  finansowania; `financing` = `intent === 'financing'` — oraz `viewed`
  (do 10 nazw) — lista z przeglądarki, tylko za zgodą „Zapamiętaj oglądane
  jachty” (`src/lib/viewed.ts`), widoczna w formularzu z możliwością usunięcia.
- Odpowiedź `200` ma dodatkowo `detailsToken` (gdy ustawione
  `LEAD_DETAILS_SECRET`, nie dla poradnika): podpisany HMAC-SHA256 token
  z id dealu (albo `null`, gdy Pipedrive padł), imieniem, kontaktem
  i językiem, ważny 2 h (`src/lib/server/lead/detailsToken.ts`).
- `POST /api/lead-details` `{token, country?, timeline?, budget?, tradeIn?,
  tradeInBoat?}` (schemat `leadDetailsSchema`, min. jedna odpowiedź):
  odpowiedzi trafiają na deal (pola wyżej + notatka). Brak dealu albo awaria
  Pipedrive → mail do odbiorców z Sanity. `200` gdy dotarło gdziekolwiek,
  `400 {error:'validation'|'token'}`, `502` gdy nigdzie (szczegóły w logu
  błędów). Lead z kroku 1 jest już bezpieczny — krok 2 tylko go uzupełnia.

Treść wiadomości, telefon i e-mail zawsze idą do notatki dealu. Tytuł
dealu: `{model} — {imię}`; wariant porównywarki: `Compare: a vs b — {imię}`.
E-mail z powiadomieniem zawiera status Pipedrive (`deal #id` albo
`FAILED` z błędem) — awaria CRM jest widoczna dla ludzi.

### E-maile (2026-10-26)

Oba maile wychodzą jako tekst + HTML (`src/lib/server/lead/templates.ts`;
paleta zinlinowana, wartości hex lustrzane do `@theme`):

- **Powiadomienie wewnętrzne** (po angielsku) do odbiorców z Sanity,
  `Reply-To` = e-mail leada. Treść jak wyżej.
- **Potwierdzenie do leada** w języku formularza (en/pl/es/it): „mamy
  Twoje zapytanie, doradca odezwie się w ciągu jednego dnia roboczego”,
  nazwa modelu / porównywanych jachtów, echo wiadomości. `Reply-To` =
  e-mail dealera z kolekcji `dealers`, jeśli jest przypisany. Wysyłane
  dopiero gdy lead jest bezpieczny (deal albo powiadomienie poszło), tylko
  gdy podano e-mail. Awaria potwierdzenia = `warn` w logu, odpowiedź
  dla klienta bez zmian. Teksty potwierdzenia żyją w kodzie, nie w Sanity
  `uiStrings` (nie są UI strony); ewentualne przeniesienie = osobna decyzja.
  Do czasu weryfikacji domeny w Resend potwierdzenia na obce adresy są
  odrzucane przez `onboarding@resend.dev` i lądują w logu jako warn.

## Newsletter: POST /api/newsletter (A9, P24, 2026-12-05)

- Payload (schemat `newsletterSchema`, `src/lib/newsletter.ts`): `email`,
  `lang`, `source` (`footer` | `stock`), `consent: true`, `consentText`,
  `turnstileToken`. Kolejność jak przy leadzie: Turnstile → schemat → Brevo.
- Brevo, double opt-in (`POST /v3/contacts/doubleOptinConfirmation`): kontakt
  trafia na listę dopiero po kliknięciu linku w mailu potwierdzającym.
  Jedna lista i jeden szablon DOI na język — bez własnych atrybutów kontaktu
  (`src/lib/server/newsletter/brevo.ts`). Link prowadzi na
  `/{lang}/newsletter/confirmed/` (noindex, poza mapą strony).
- Env: `BREVO_API_KEY`, `BREVO_NEWSLETTER_LISTS`, `BREVO_DOI_TEMPLATES`
  (`"en:3,pl:4,es:5,it:6"`). Brak którejkolwiek = formularz nie jest
  renderowany, endpoint odpowiada `503 unavailable`.
- Odpowiedzi: `200 {ok:true}` (sprawdź skrzynkę), `400 {error:'turnstile'|
  'validation', fields}`, `502 {error:'delivery'}` (szczegóły Brevo w logu).
