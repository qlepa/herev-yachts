# Checklista przed startem produkcji

Jedno miejsce na wszystko, co trzeba zrobić przy przejściu z `*.vercel.app`
na domenę klienta i otwarciu strony dla wyszukiwarek. Szczegóły SEO:
`docs/seo_implementation.md`; CMS: `docs/cms-plan.md` (krok 9.6).
Nowe rzeczy „do zrobienia przed startem” dopisywać tutaj.

## 1. Domeny i Vercel

- [ ] `herev.com` → projekt `herev-yachts`; `www.herev.com` → przekierowanie
      na `herev.com`
- [ ] `cms.herev.com` → projekt `herev-cms`
- [ ] `herev-yachts.vercel.app` → przekierowanie na `herev.com` (Vercel →
      Domains), żeby nie było dwóch kopii strony
- [ ] `vercel.json`: usunąć tymczasową regułę `/admin` dla
      `herev-yachts.vercel.app` → `herev-cms.vercel.app`
- [ ] Domena zgodna z `site` w `astro.config.mjs` (`https://herev.com`) —
      od niej zależą canonicale, hreflang, sitemapa; sprawdzić też adresy
      wpisane na sztywno: `public/robots.txt`, `public/llms.txt`, strony
      `network`
- [ ] Vercel → Notifications: e-mail przy nieudanym deploymencie (oba
      projekty)

## 2. Indeksowanie

- [ ] `PUBLIC_INDEXING_ENABLED=true` — **tylko** projekt `herev-yachts`,
      środowisko Production. Nigdy w `herev-cms`
- [ ] Sprawdzić w źródle strony: produkcja `index,follow`, CMS
      `noindex,nofollow`, strona 404 `noindex`
- [x] `public/og.jpg` (1200×630) — 2026-11-20; strony jachtu, marki
      i egzemplarza mają własny kadr z hero; obrazek z Ustawień w Studio
      (jeśli ustawiony) ma pierwszeństwo przed `og.jpg`
- [x] `/favicon.ico` — 2026-11-20 (16 + 32 px z istniejących PNG)
- [ ] `sameAs` w JSON-LD Organization (LinkedIn, social media)
- [ ] Google Search Console + Bing Webmaster Tools: weryfikacja domeny,
      zgłoszenie `https://herev.com/sitemap-index.xml`; IndexNow w Bingu
- [ ] Walidacja: validator.schema.org, Rich Results Test, Facebook Sharing
      Debugger — zero błędów

## 3. Sanity

- [ ] CORS origins: zostaje tylko `https://cms.herev.com` (Allow
      credentials). Usunąć `http://localhost:4321`,
      `https://herev-cms.vercel.app` i wpisy z gwiazdką. Lokalny Studio
      wymaga wtedy tymczasowego dodania localhosta z powrotem
- [ ] Rotacja tokenów: nowy token Viewer osobno dla produkcji (Vercel
      `herev-yachts`), CMS (`herev-cms`, jako Sensitive — patrz 9.6
      w `docs/cms-plan.md`) i CI (GitHub → Secrets); stare tokeny usunąć,
      w tym te z integracji Sanity–Vercel. Token zapisu nie powinien istnieć
- [ ] Członkowie projektu: osoba od treści klienta z rolą Editor (wymaga
      Growth); usunąć zbędne konta
- [ ] Plan Growth (warunki: „Limity planu Free” w `docs/cms-plan.md`);
      po przejściu rozważyć dataset prywatny
- [ ] Nowy Deploy Hook w Vercelu (stary URL był wklejany w rozmowy) →
      podmienić URL w webhooku Sanity, stary hook usunąć
- [ ] Webhook → Deploy Hook: filtr obejmuje wszystkie typy treści z CMS
      (bez `notificationRecipients`); test publikacji end-to-end
- [ ] Studio → Ustawienia → Kontakt i SEO: obrazek do udostępnień
      (1200 × 630), profile social, telefon (jeśli ma być na stronie),
      właściwy e-mail kontaktowy
- [ ] Odbiorcy leadów: prawdziwe adresy wpisane (dokument jest pod
      `private.notificationRecipients` od kroku 9.2 — niewidoczny bez tokena).
      2026-11-05 lista jest pusta — `/api/health` (check `recipients`) to pokazuje
- [ ] Usunięte treści testowe (posty testowe, przykładowe dokumenty)

## 4. Klucze i integracje

- [x] **Konta (stan 2026-10-26):** Turnstile, Resend i Pipedrive
      skonfigurowane na kontach dewelopera, zmienne na Vercelu
      (`herev-yachts`), testowy lead przeszedł end-to-end
- [ ] **Przeniesienie integracji na konta klienta przed startem:** widget
      Turnstile z domenami `herev.com`/`cms.herev.com`, Resend z domeną
      klienta, Pipedrive = konto klienta (płatne, decyzja klienta) z polami
      dealu wg `docs/kontrakt-api-lead.md`; po przeniesieniu nowe wartości
      zmiennych na Vercelu + Redeploy i ponowny test end-to-end

- [ ] Przegląd sekretów: wszystko, co było w `.env` na komputerach, w CI
      albo wklejone gdziekolwiek → nowe wartości w Vercelu / GitHubie, stare
      unieważnione (Sanity, Resend, Pipedrive, Turnstile — co istnieje
      w danym momencie)
- [ ] CI (`.github/workflows/ci.yml`): dodać GitHub Secrets
      `PUBLIC_SANITY_PROJECT_ID` i `PUBLIC_SANITY_DATASET`, potem usunąć
      fallback `|| '…'` z `env:` joba (też w `nightly.yml`)
- [ ] GitHub → Settings → Branches: ochrona `master` wymagająca joba `ci`
      (Vercel buduje bez testów; to jedyna bramka przed produkcją).
      `nightly.yml` nie jest bramką — nie dodawać go do wymaganych
- [ ] `/api/health`: losowy `HEALTH_KEY` (`openssl rand -hex 32`) na
      Vercelu (`herev-yachts`, Production) i ten sam jako GitHub Secret
      `HEALTH_KEY`; bez niego endpoint odpowiada 404, a nightly pomija
      health z ostrzeżeniem. Sprawdzenie:
      `curl -H "x-health-key: …" https://herev.com/api/health` → 200,
      wszystkie `ok: true`. Po przejściu na domenę: zmienna repo
      `HEALTH_URLS` = `https://herev.com` (plus `https://cms.herev.com`,
      jeśli CMS dostanie ten sam komplet zmiennych)
- [ ] GitHub Secret `PUBLIC_MAPBOX_TOKEN` dla `nightly.yml` (build na żywej
      treści z mapą; bez niego nightly buduje stronę bez mapy)
- [ ] Nightly zielony przez kilka dni z rzędu przed otwarciem indeksowania
      (Actions → Nightly; awaria = issue z etykietą `nightly`)
- [ ] Skan historii gita na sekrety (np. `gitleaks detect`) — przed
      udostępnieniem repo komukolwiek
- [ ] Mapbox: token `pk.` z ograniczeniem URL tylko do `https://herev.com`
      i `https://cms.herev.com` (usunąć localhost i `*.vercel.app`)
- [ ] Turnstile: domeny produkcyjne w konfiguracji widgetu; na Vercelu
      `PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` (bez sekretu
      produkcja odrzuca każdy lead z 500)
- [ ] Pipedrive: `PIPEDRIVE_API_TOKEN` na Vercelu; pola własne dealu
      założone wg tabeli w `docs/kontrakt-api-lead.md` (nazwy znak w znak,
      opcje pola `Dealer` = `pipedriveOptionLabel` dealerów); testowy lead
      sprawdzony w CRM
- [ ] `LEAD_DETAILS_SECRET` na Vercelu (`openssl rand -hex 32`) — bez niego
      formularz nie pokazuje kroku 2 (P17); `/api/health` zgłasza brak
- [ ] Pipedrive: pola dealu z kroku A2 — `Intent` (pojedynczy wybór: `Offer`,
      `Viewing / sea trial`, `Financing`), `Viewed yachts`, `Country`,
      `Purchase timeline`, `Budget`, `Trade-in`, `Quiz answers` (`docs/kontrakt-api-lead.md`);
      bez nich wartości lądują w notatce dealu
- [ ] Brevo (newsletter, P24): konto, nadawca/domena zweryfikowana, 4 listy
      i 4 szablony double opt-in (link `{{ params.DOIurl }}`), zmienne
      `BREVO_API_KEY`, `BREVO_NEWSLETTER_LISTS`, `BREVO_DOI_TEMPLATES` na Vercelu;
      testowy zapis w 4 językach. Bez nich formularz zapisu się nie pokazuje
- [ ] `LEAD_FROM_EMAIL` (zweryfikowany nadawca Resend) i `LEAD_FALLBACK_EMAIL`
      ustawione na Vercelu
- [ ] Resend: zweryfikowana domena nadawcy (SPF, DKIM, DMARC) — bez niej
      potwierdzenie do leada nie wychodzi (`onboarding@resend.dev` wysyła
      tylko na adres właściciela konta); po weryfikacji testowy lead z
      obcym adresem i sprawdzenie, że potwierdzenie dotarło w 4 językach.
      Dotyczy też poradnika — bez domeny poradnik nie dociera do nikogo poza
      właścicielem konta
- [ ] GA4: usługa w koncie Google klienta, `PUBLIC_GA4_ID` (G-…) na Vercelu
      tylko w `herev-yachts`, Production (w `herev-cms` nie — podgląd nie
      powinien zawyżać statystyk); w GA4 zdarzenie `generate_lead` oznaczone
      jako kluczowe
- [ ] GA4 + Consent Mode v2: zero żądań do Google przed zgodą (DevTools →
      Network); po „Akceptuję” dane widoczne w GA4 → Realtime

## 5. Treść i jakość

- [ ] **Blog przeniesiony z yachts24.eu (137 postów) — decyzja przed
      `PUBLIC_INDEXING_ENABLED=true`.** Te same teksty są na yachts24.eu,
      więc po otwarciu indeksowania Google zobaczy duplikaty. Do wyboru:
      (a) yachts24.eu przekierowuje 301 `/post/<slug>` →
      `https://herev.com/en/blog/<slug>/` (slugi zachowane 1:1),
      (b) yachts24.eu dostaje `<link rel="canonical">` na nowe adresy,
      (c) teksty na Herev zostają przepisane / podmienione na nowe,
      (d) posty z yachts24 usunięte z Herev przed startem. Dotyczy też
      postów promujących usługi Yachts24 (rejestracja jachtów,
      „Why register your yacht with yachts24.eu”, życzenia świąteczne)
- [ ] Raport importu `docs/yachts24-import-report.md`: wideo i osadzenia,
      których nie dało się przenieść automatycznie — uzupełnione w Studio
      albo świadomie pominięte
- [ ] Linki w treści postów do yachts24.eu, które nie są postami (strony
      usług, formularze) — sprawdzone i podmienione na Herev albo usunięte
- [ ] Martwe linki zewnętrzne w postach (znalezione przez `lychee`
      2026-11-05; nightly pokazuje aktualną listę):
      `exampleyachtregistration.com` (online-yacht-registration-guide-…),
      `boatregistration.net` (understand-yacht-registration-requirements),
      `offshoreyachtregistration.com` (unlock-benefits-of-offshore-…),
      `planet.at` (world-cup-2026-special-…),
      `yachts24.eu/blog/hashtags/1031` (yacht-of-the-month-afra)
- [ ] Dwa posty z identycznym opisem meta (test `content` 2026-11-05):
      `en/exploring-the-rich-tradition-of-polish-boat-building`
      i `en/the-history-of-polish-boat-building` — prawdopodobnie ten sam
      tekst dwa razy; jeden usunąć albo przepisać opis (nightly czerwony
      do czasu poprawki)

- [ ] `public/700 SKY-…/` (zdjęcia + PDF klienta, publicznie dostępne) —
      usunięte albo przeniesione do CMS (decyzja w `docs/cms-plan.md`)
- [x] `public/favicon.ico` (przeglądarki i czytniki RSS proszą o niego bez
      linku w HTML; link usunięty w T2, bo plik nie istniał) — 2026-11-20,
      bez przywracania linku
- [ ] **Sieć dealerów:** dealerzy Chris-Craft w arkuszu; adresy z sekcji
      „nieznaleziony” i „przybliżona” w `docs/locations-import-report.md`
      poprawione (arkusz albo `scripts/import-locations/overrides.json`),
      ponowny import
- [ ] **Strona „O Herev”**: dane firmy i skąd Herev ma przychody w miejsce
      `[■ …]` w 4 językach (`src/lib/about-strings.ts`) — test dist nie
      przepuści zaślepek na stronach indeksowanych
- [ ] **Poradnik kupującego — docelowe PDF-y** w 4 językach w miejsce
      zaślepek: `public/guide/herev-yacht-buyers-guide-{en,pl,es,it}.pdf`
      (te same nazwy plików; mail z poradnikiem linkuje do nich)
- [ ] **Polityka prywatności i polityka cookies od klienta** (we wszystkich
      językach startu) — wpisane w Studio jako „Strona tekstowa”
      i opublikowane; link w stopce pojawia się dopiero po publikacji.
      Punkt wyjścia: szablony z `scripts/seed-text-pages.ts` (wersje robocze,
      pola `[■ …]` do uzupełnienia przez prawnika klienta). Po publikacji
      zmienić w Studio tekst stopki „© MMXXVI HEREV · LEGAL · PRIVACY ·
      COOKIES” na sam copyright — linki są obok.
      Bez nich zgoda w formularzu leada odwołuje się do polityki, której
      nie ma na stronie (RODO)
- [ ] Lighthouse mobile ≥ 95: strona główna, marka, jacht
- [ ] Formularz leada w 4 językach: dociera do Pipedrive i na e-maile;
      awaria integracji nie gubi leada
- [ ] Porównywarka w 4 językach: link z `?y=` otwiera to samo zestawienie,
      zapytanie spod porównania niesie listę jachtów (pole „Compared
      yachts”), jedna marka → dealer marki, wiele marek → bez dealera
- [ ] Stare URL-e (przekierowania w `vercel.json`) działają na nowej
      domenie; brak martwych linków (np. `npx linkinator https://herev.com`)

## 6. Po starcie

- [ ] Search Console: raport indeksowania po kilku dniach
- [ ] Monitoring co 10 min: Checkly Hobby (darmowy) — check API
      `GET https://herev.com/api/health` z nagłówkiem `x-health-key`,
      asercje: status 200 i `json.ok == true`, alert e-mail. Nightly
      w Actions zostaje (łapie też awarie niekrytyczne i treść)
- [ ] Baseline cytowań AI (`docs/agency_handover.md`) — powtórka po 3 mies.
