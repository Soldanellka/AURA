# AURA – pokyny pre Claude Code

AURA je mobilná aplikácia, osobná AI stylistka. Hlavná myšlienka: **„Not on the model. On you.“**
Používateľka vidí oblečenie na sebe, nie na modelke, a dozvie sa, či jej vec pristane a prečo.

## Kde čo nájdeš
- `docs/PRODUCT_SPEC.md` – čo aplikácia robí, obrazovky, správanie (zdroj pravdy pre funkcie)
- `docs/TECH_DESIGN.md` – technológie, architektúra, dátový model, AI služby
- `docs/SCANNER_RULES.md` – pravidlá skenera kozmetiky a látok
- `docs/ROADMAP.md` – poradie práce po míľnikoch
- `prototype/index.html` – klikací prototyp. Je to **vizuálna predloha** (farby, typografia, rozloženie, animácie)
  a referenčná implementácia skenera (funkcie `analyseCos`, `analyseFab`, `parseFabric`). Nie je to produkčný kód.

## Pravidlá práce
1. Pracuj po míľnikoch z `docs/ROADMAP.md`. Jeden míľnik = jedna vetva a jeden pull request.
2. Pred väčšou zmenou napíš krátky plán do PR popisu. Ak niečo v zadaní chýba alebo si protirečí, opýtaj sa, nevymýšľaj.
3. TypeScript v strict režime. Žiadne `any` bez komentára prečo.
4. Každé pravidlo skenera musí mať unit test (vstup → verdikt a dôvod).
5. Texty v UI nikdy nepíš natvrdo, všetky idú cez i18n (`en`, `sk`).
6. Fotky používateľky sú citlivé osobné údaje. Pozri sekciu Súkromie v `TECH_DESIGN.md` a nikdy ich nelogovať ani neposielať tretím stranám bez súhlasu.
7. API kľúče len v `.env` / secrets, nikdy v repozitári. `.env.example` udržiavaj aktuálny.
8. Dizajn drž podľa prototypu: farby a typografia sú v `PRODUCT_SPEC.md`, sekcia Dizajn.

## Príkazy
- inštalácia: `npm install`
- spustenie: `npx expo start` (web: `npm run web`)
- testy: `npm test`
- lint: `npm run lint`
- typecheck: `npm run typecheck`
- Expo balíky pridávaj cez `npx expo install <balík>` (vyberie verziu kompatibilnú s SDK). Pozri aj `AGENTS.md`.

## Štruktúra (Expo SDK 58)
- `src/app/` – routy Expo Router (SDK 58 má routy v `src/app`, nie v `app/`). Beauty Scanner je `src/app/(tabs)/scanner.tsx`, podstránka Home bez vlastného tabu.
- `src/scanner/engine/` – engine skenera, pravidlá v `rules/*.json`, testy v `__tests__/`. Test `parity.test.ts` spúšťa pôvodný kód skenera z `prototype/index.html` a porovnáva výsledky. Prototyp preto nemazať a jeho skener meniť len spolu s enginom.
- `src/lib/supabase/` – klient (publishable kľúč z `.env`), `repo.ts` (čítanie/zápis), `database.types.ts` (vygenerované, po zmene schémy pregenerovať). Bez `.env` je `supabase` null a aplikácia beží offline.
- `supabase/migrations/` – SQL migrácie. Názov súboru = verzia v databáze (`supabase migration list`), aby `supabase db push` nespúšťal hotové migrácie znova.
- `src/design/` – tokeny a základné komponenty, `src/features/<feature>/` – obrazovky, `src/lib/i18n/` – `en.json`, `sk.json`.

## Súvisiaci projekt
Skener v AURA funguje rovnako ako skener mačacieho krmiva v aplikácii **Čistá miska**
(fotka štítku → rozpoznanie textu → rozbor zloženia → porovnanie s profilom → verdikt s dôvodmi).
Ak máš prístup k repozitáru Čistej misky, najprv si pozri jej skener a použi rovnakú architektúru a postup, ak sa hodí.
