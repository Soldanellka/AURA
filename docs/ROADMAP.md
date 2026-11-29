# AURA – roadmapa

Každý míľnik = vlastná vetva a PR s krátkym demom (screenshot alebo video).

| # | Míľnik | Hotovo, keď |
|---|---|---|
| M0 | **Základ projektu** – Expo + TS, Expo Router s 5 tabmi, design tokeny z prototypu, i18n (en/sk), lint, testy, CI (GitHub Actions), `.env.example` | aplikácia beží, taby sa prepínajú s animáciou, CI je zelené |
| M1 | **Beauty Scanner offline** – engine v `src/scanner/engine` (kozmetika + látky), UI skenera, profil pleti a látok, vkladanie textu | všetky testovacie prípady zo `SCANNER_RULES.md` prechádzajú |
| M2 | **Supabase** – auth (e-mail + Apple/Google), tabuľky, RLS, súkromný storage, ukladanie skenov a profilov | dáta sa uchovajú po prihlásení na inom zariadení |
| M3 | **OCR štítkov** – Edge Function `ocr-label` (Claude vision), sken fotoaparátom a z galérie | fotka štítku → správny text → verdikt |
| M4 | **Onboarding + Aura profil** – súhlas, fotenie, dotazník, `analyze-profile` (farebný typ, postava, tvár, DNA), obrazovka My Aura | po onboardingu sa zobrazí reálny Aura profil |
| M5 | **Šatník** – pridávanie kúskov, `analyze-garment` (typ, farba, materiál, strih), kategórie, počítadlo nosení | 10 odfotených kúskov je správne roztriedených |
| M6 | **Try-On** – `fit-score` (skóre + dôvody + upozornenia), potom `generate-tryon` (výber poskytovateľa, porovnanie kvality a ceny) | používateľka vidí skóre aj náhľad na sebe |
| M7 | **Odporúčanie outfitu** – `recommend-outfit` podľa príležitosti, počasia a šatníka, účes + make-up | Home ukazuje reálny outfit z vlastného šatníka |
| M8 | **Profil a predplatné** – štatistiky, RevenueCat €9,99/mesiac, export a zmazanie dát, zásady súkromia | kúpa v sandboxe funguje, zmazanie odstráni všetko |
| M9 | **Beta** – TestFlight / interné testovanie, analytika bez osobných údajov, ladenie | 20 testeriek, zber spätnej väzby |
