# Prvá správa pre Claude Code

Skopíruj text nižšie a pošli ho Claude Code v tomto repozitári:

---

Ahoj, staviame mobilnú aplikáciu AURA. Najprv si prečítaj `CLAUDE.md`, potom všetko v `docs/` a otvor si `prototype/index.html`. To je vizuálna predloha a referenčná logika skenera.

Úloha teraz: **míľnik M0 a M1 z `docs/ROADMAP.md`.**

1. Navrhni krátky plán: štruktúru priečinkov, knižnice a ich aktuálne verzie. Ak by si zmenil niečo z `TECH_DESIGN.md`, zdôvodni prečo. Počkaj na moje OK.
2. Po schválení založ Expo + TypeScript projekt s 5 tabmi a dizajnom podľa prototypu (farby, písmo, karty, animované prechody).
3. Prenes engine skenera do `src/scanner/engine` ako čistý TypeScript s pravidlami v JSON a napíš testy podľa `docs/SCANNER_RULES.md`.
4. Sprav obrazovku Beauty Scanner (Cosmetics / Fabrics, profil, vloženie textu, verdikt s dôvodmi).
5. Pridaj GitHub Actions s lintom a testami.
6. Otvor PR so screenshotmi a stručným zhrnutím.

Ak máš prístup k repozitáru aplikácie **Čistá miska**, pozri si jej skener krmiva a povedz mi, čo z neho môžeme použiť.
