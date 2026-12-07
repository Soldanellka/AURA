# AURA

**Not on the model. On you.**
Osobná AI stylistka: oblečenie na tebe, outfity zo šatníka a skener kozmetiky a látok podľa tvojej pleti a tela.

## Spustenie
```bash
npm install
npm run web        # v prehliadači (http://localhost:8081)
npx expo start     # Expo Go / simulátor
npm test           # testy (engine skenera, parita s prototypom, UI skenera)
npm run lint && npm run typecheck
```
Expo SDK 58, React Native 0.88, Expo Router (routy v `src/app`), Reanimated 4, i18next (en, sk).

## Obsah repozitára
| Súbor | Na čo je |
|---|---|
| `src/app/` | obrazovky a navigácia (5 tabov + Beauty Scanner) |
| `src/scanner/engine/` | engine skenera (čistý TypeScript), pravidlá v `rules/*.json` |
| `src/features/`, `src/design/`, `src/lib/i18n/` | obrazovky, dizajnový systém, preklady |
| `CLAUDE.md` | pokyny pre Claude Code (číta ich automaticky) |
| `docs/PRODUCT_SPEC.md` | čo aplikácia robí, obrazovka po obrazovke |
| `docs/TECH_DESIGN.md` | technológie, architektúra, dáta, súkromie |
| `docs/SCANNER_RULES.md` | pravidlá skenera + testovacie prípady |
| `docs/ROADMAP.md` | míľniky M0 až M9 |
| `docs/FIRST_PROMPT.md` | prvá správa, ktorú pošleš Claude Code |
| `prototype/index.html` | klikací prototyp: otvor v prehliadači |

## Ako začať
1. Na GitHube vytvor nový repozitár (napr. `aura-app`) a nahraj doň celý obsah tohto priečinka.
2. Otvor repozitár v Claude Code.
3. Pošli mu text z `docs/FIRST_PROMPT.md`.
