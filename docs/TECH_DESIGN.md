# AURA – technický návrh

> Odporúčanie, nie dogma. Claude Code má pred začatím overiť aktuálne verzie knižníc a služieb
> a ak navrhne inú voľbu, zdôvodní ju v PR.

## Stack
| Vrstva | Voľba | Prečo |
|---|---|---|
| Mobil | **React Native + Expo**, TypeScript | jedna kódová báza pre iOS aj Android, rýchly vývoj |
| Navigácia | Expo Router (tabs + stack) | 5 tabov + podstránky |
| Animácie | Reanimated | plynulé prechody ako v prototype |
| Backend | **Supabase** (Postgres, Auth, Storage, Edge Functions), región EÚ | GDPR, menej vlastnej infraštruktúry |
| AI analýza obrazu a textu | **Claude API** (vision) cez Edge Function | analýza postavy a farebného typu z fotiek, rozpoznanie oblečenia, čítanie štítkov (OCR), vysvetlenia v prirodzenom jazyku |
| Virtuálne vyskúšanie | špecializovaný virtual try-on model / API (vybrať v míľniku M6) | generovanie obrázka „ty v tomto oblečení“ |
| Počasie | verejné weather API | odporúčanie outfitu |
| Predplatné | RevenueCat (App Store / Google Play) | €9,99 / mesiac |
| i18n | i18next | `en`, `sk` |
| Testy | Jest + React Native Testing Library | povinné pre skener |

AI kľúče **nikdy v aplikácii**. Všetky volania AI idú cez Edge Functions.

## Architektúra
```
app/ (Expo Router)
  (tabs)/home, try-on, aura, wardrobe, profile
  scanner/            – Beauty Scanner (cosmetics | fabrics)
  onboarding/
src/
  features/<feature>/ – UI + hooks danej funkcie
  scanner/engine/     – čistý TS, bez UI: parse → rules → verdict (100 % pokryté testami)
  design/             – tokeny (farby, typografia, radius, tiene), základné komponenty
  lib/                – supabase klient, api, i18n
supabase/
  migrations/
  functions/          – analyze-profile, analyze-garment, ocr-label, fit-score, generate-tryon, recommend-outfit
```

### Skener: pipeline
1. **Vstup:** fotka → `ocr-label` (Claude vision vráti čistý text zloženia) alebo vložený text.
2. **Parse:** kozmetika → zoznam INCI zložiek, látky → zoznam vlákien s percentami (doplní chýbajúce %).
3. **Rules:** deterministický engine v `src/scanner/engine` (pravidlá z `SCANNER_RULES.md`). Rovnaký vstup dá vždy rovnaký výsledok, dá sa testovať a funguje aj offline.
4. **Verdict:** skóre, kategória, dôvody.
5. *(voliteľne)* AI doplní ľudské vysvetlenie. Verdikt však **vždy** určuje rule engine, nie AI.

### Fit score (Try-On)
Edge Function `fit-score`: vstupom je Aura profil a analýza kúsku (strih, farba, dĺžka, materiál) z `analyze-garment`.
Výstupom je skóre, zoznam ✓ dôvodov a ⚠ upozornení. Pravidlá strihov a farebných typov drž v dátach (JSON / tabuľka), nie natvrdo v kóde.

## Dátový model (Postgres)
- `profiles` – id, meno, výška, veľkosť, color_season, undertone, body_shape, face_shape, style_dna (jsonb), created_at
- `profile_photos` – id, user_id, kind (face/front/side), storage_path, created_at
- `skin_profiles` – user_id, skin_types[], allergies[], preferences[]
- `fabric_profiles` – user_id, body_flags[], allergies[], preferences[]
- `wardrobe_items` – id, user_id, category, name, colors[], material (jsonb), cut, image_path, wear_count, last_worn_at
- `outfits` – id, user_id, occasion, item_ids[], hair, makeup, reason, created_at, worn (bool)
- `tryons` – id, user_id, source_image_path, fit_score, reasons (jsonb), preview_image_path, decision (bought/skipped)
- `scans` – id, user_id, mode (cosmetics/fabrics), product_name, raw_text, verdict, score, reasons (jsonb), created_at

Row Level Security: každý vidí iba svoje riadky. Storage bucket súkromný, prístup cez podpísané URL.

## Súkromie (GDPR)
- Fotky tela a tváre sú citlivé. Pred prvým fotením je potrebný výslovný súhlas.
- Ukladanie iba v EÚ, šifrované. Fotky sa nepoužívajú na trénovanie a nikde sa nelogujú.
- V Profile: export dát a **trvalé zmazanie účtu aj fotiek**.
- Poskytovateľov AI vyberať s nastavením bez uchovávania dát, kde je to možné, a uviesť ich v zásadách ochrany súkromia.
- Skener zdravia pleti: vždy zobraziť upozornenie „odporúčanie, nie diagnóza“.

## Testovanie
- Engine skenera: unit testy pre každé pravidlo + snapshot testy pre vzorové produkty z prototypu
  (Luminous Skin Foundation → nevhodné, Mineral Skin Tint → vhodné, Oversize knit → nevhodné, Relaxed shirt → vhodné, pri predvolenom profile Julie).
- Edge Functions: testy s mockovaným AI.
- E2E (neskôr): onboarding → sken → verdikt.
