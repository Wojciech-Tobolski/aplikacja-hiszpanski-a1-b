# Español A1–B2

Aplikacja (PWA) do nauki hiszpańskiego: czasowniki z pełnymi odmianami, przykładami, fiszkami i ćwiczeniami z odmiany. Interfejs po polsku lub hiszpańsku. Nazwa robocza, docelowa nazwa do ustalenia.

## Co jest w środku

- **React + Vite**, instalowalna na telefonie jako aplikacja (PWA), działa offline.
- **Logowanie przez Supabase** (e-mail + hasło). Rejestracja jest wyłączona, konta zakłada tylko administrator.
- **Postęp nauki** zapisuje się lokalnie i synchronizuje z tabelą `progress` w Supabase (każdy widzi tylko swój postęp, Row Level Security).
- **Czasowniki** w `src/data/verbs.json`. Odmiany liczy silnik `src/lib/conjugate.js` (regularne formy i zmiany ortograficzne automatycznie, nieregularności w polu `irr`).

## Weryfikacja odmian

```bash
pip install verbecc==2.1.0
npm run verify
```

Skrypt porównuje każdą formę (10 czasów/trybów + gerundio i participio) z niezależną biblioteką [verbecc](https://github.com/bretttolbert/verbecc). Nieliczne miejsca, w których verbecc się myli, są opisane w `scripts/verify_conjugations.py` (`REF_ERRORS`). Weryfikacja uruchamia się też automatycznie w GitHub Actions przy każdym PR.

### Format czasownika

```json
{"inf":"tener","pl":"mieć","lvl":"A1","cat":"basicos",
 "irr":{"stem":"e>ie","yo":"tengo","pretStem":"tuv","fut":"tendr","impTu":"ten"},
 "ex":[["Tengo dos hermanos.","Mam dwóch braci."]]}
```

Pola `irr`: `stem` (e>ie, o>ue, e>i, u>ue, i>ie), `yo`, `pres`, `pret`, `pretStem`, `imperf`, `fut`, `subj`, `subjStem`, `impTu`, `impNos`, `ger`, `part`, `stress` (envío), `noImp`.

## Konfiguracja (jednorazowo)

1. **Supabase**: utwórz projekt, w *Authentication → Sign In / Providers* wyłącz *Allow new users to sign up*. W *SQL Editor* uruchom `supabase/schema.sql`. W *Authentication → Users → Add user* dodaj konta (zaznacz *Auto Confirm User*).
2. **Adres i klucz anon** są w `src/config.js` (jawne z założenia; można je nadpisać zmiennymi repo `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`).
3. **GitHub**: w *Settings → Pages* ustaw *Source: GitHub Actions*.
4. Każdy push do `main` buduje i publikuje stronę.

Lokalnie: `cp .env.example .env.local`, uzupełnij, `npm install`, `npm run dev`. Bez danych Supabase `npm run dev` pokazuje aplikację bez logowania (tylko lokalnie; zbudowana strona bez konfiguracji nie wpuści nikogo).

## Bezpieczeństwo

- Hasła nie są w repozytorium. Klucz `anon` jest publiczny z założenia; dane chroni RLS. Nigdy nie wkładaj klucza `service_role` do aplikacji.
- Content-Security-Policy ogranicza skrypty do własnej domeny i połączenia do Supabase; strona ma `noindex`.
- Kod i lista czasowników są publiczne (GitHub Pages na darmowym planie wymaga publicznego repo); prywatny jest postęp i dostęp do aplikacji.

## Plan

1. ✅ Szkielet, logowanie, deploy, pierwsze czasowniki (128).
2. Rozbudowane fiszki i ćwiczenia (spaced repetition, zdania z lukami).
3. Pełne 1500 czasowników i słówka tematyczne w grupach po 15–20.
4. Statystyki, szlify wyglądu, nazwa aplikacji.
