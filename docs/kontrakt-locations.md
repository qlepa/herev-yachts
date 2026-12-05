# Kontrakt: dane lokalizacji (dealerzy)

Setki rekordów → jeden plik `src/data/locations.json` (nie pliki per
sztuka), walidowany przy buildzie (`src/lib/locations.ts`, Zod — zły
rekord = błąd builda). Rozszerzony 2026-12-05 za zgodą Tomasza
(prawdziwa sieć dealerów marek, decyzje w `docs/demo-decisions.md` P18).

## Rekord

- `id` (lowercase, cyfry, myślniki), `name`, `country` (ISO 3166-1
  alpha-2 — kraj adresu; bez adresu: rynek z arkusza), `brandKeys[]`
  (enum marek, min. 1)
- opcjonalne:
  - `city`, `address`, `lat` + `lng` (zawsze razem). Bez współrzędnych
    dealer jest na liście i na stronach krajów, ale bez pinezki.
  - `servedCountries[]` (ISO) — inne kraje, które dealer obsługuje
    (np. biuro w Dubaju dla Omanu i Kataru); dealer pojawia się też na
    ich stronach `/network/{kraj}/`
  - `website` — strona dealera
  - `manufacturerUrl` — karta dealera na stronie producenta (dowód
    „oficjalny dealer”)
  - `phone`, `dealerId` (powiązanie z `src/content/dealers`)
- name/city/address bez tłumaczeń (nazwy własne); nazwy krajów
  tłumaczone w UI po kodzie ISO.

## Dostarczanie

Excel od Tomasza (dziś: `docs/client/MAPA DEALERÓW.xlsx`, poza repo):
arkusz na markę, nagłówki `KRAJ`, `PRODUCENT`, `NAZWA DEALERA`, `ADRES`,
`LINK DO DEALERA`, opcjonalnie `LINK - NA STRONIE PRODUCENTA`
(kolumny rozpoznawane po nagłówku, kolejność dowolna). Kraj po polsku
lub angielsku, kilka krajów rozdzielonych `/`; brak wartości = `NA`.

```
node scripts/import-locations.ts "docs/client/MAPA DEALERÓW.xlsx"
```

Skrypt waliduje, scala tego samego dealera pod tym samym adresem (marki
i kraje się sumują), geokoduje nowe adresy jednorazowo przy imporcie
(OpenStreetMap Nominatim, cache w `scripts/import-locations/` — nie
w runtime), zapisuje JSON i raport `docs/locations-import-report.md`.
Wiersz z nieznanym krajem lub marką = raport, nie cichy drop; adres
nieznaleziony = raport + ręczne współrzędne w
`scripts/import-locations/overrides.json`.

Ten format to zewnętrzne API (inwariant w CLAUDE.md) — zmiany
wymagają zgody usera.
