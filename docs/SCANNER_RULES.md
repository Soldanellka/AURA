# AURA – pravidlá skenera

Referenčná implementácia je v `prototype/index.html` (funkcie `COS`, `analyseCos`, `FIB`, `parseFabric`, `analyseFab`).
Pri prenose do `src/scanner/engine` zachovaj správanie a pravidlá ulož ako dáta (JSON), aby sa dali dopĺňať bez zmeny kódu.

## Hodnotenie
- Každé pravidlo vráti `bad` (s váhou), `warn` (s váhou) alebo `good`.
- `skóre = 100 − Σ váh (bad + warn) + min(3 × počet good, 12)`, orezané na 5 až 98.
- Ak je aspoň jedno `bad` → skóre max 45, verdikt **Nevhodné**.
- Inak skóre < 75 → **Opatrne**, ≥ 75 → **Vhodné**.
- Pri každom výsledku zobraziť názov zložky a dôvod jednou vetou.

## Kozmetika (INCI)
| Zložka (regex) | Podmienka v profile | Výsledok |
|---|---|---|
| parfum, fragrance, aroma | alergia Fragrance | bad 40 |
| 〃 | pleť Sensitive | warn 15 |
| linalool, limonene, geraniol, citronellol, eugenol, coumarin, cinnamal, citral… | alergia Fragrance / pleť Sensitive | bad 20 / warn 8 |
| esenciálne oleje (lavandula, citrus, mentha, eucalyptus, melaleuca…) | alergia Essential oils / Sensitive | bad 30 / warn 10 |
| alcohol denat, ethanol | pref Alcohol-free / pleť Dry alebo Sensitive | bad 20 / warn 12 |
| isopropyl myristate/palmitate, cocos nucifera oil, myristyl myristate… | pref Non-comedogenic alebo Acne-prone / Oily alebo Combination | bad 25 / warn 12 |
| lanolin | alergia Lanolin | bad 35 |
| parabény (methyl/ethyl/propyl/butylparaben) | alergia Parabens | bad 25 |
| methyl(chloro)isothiazolinone | alergia MIT / vždy | bad 40 / warn 15 |
| cera alba, carmine (CI 75470), lanolin, collagen, keratin, snail | pref Vegan | bad 20 |
| niacinamide, hyaluronic acid, ceramide, panthenol, allantoin, bisabolol, centella, zinc oxide, titanium dioxide, squalane, glycerin | – | good |
| retinol | Sensitive → warn 10, inak good |
| salicylic acid | Dry → warn 8, inak good |

Make-up odtieň: podľa podtónu z Aura profilu (cool → C, neutral → N, warm → W).

## Látky
**Parsovanie:** rozdeliť podľa `,` `;` `/` `+` „and“ „a“, nájsť vlákno (anglicky, slovensky, nemecky), percentá; chýbajúce % rozdeliť rovnomerne zo zvyšku do 100.

| Vlákno | Vlastnosti |
|---|---|
| bavlna / organic cotton | prírodné, vegan, priedušné (organic = udržateľné) |
| ľan | prírodné, vegan, priedušné, udržateľné, krčí sa |
| hodváb | prírodné, nie vegan, priedušné, jemná údržba |
| vlna / merino / kašmír | prírodné, nie vegan, hreje, „wool“ (merino a kašmír jemnejšie) |
| lyocell (Tencel), modal | polosyntetické, vegan, priedušné, jemné na citlivú pokožku (lyocell udržateľný) |
| viskóza | priedušná, môže sa zraziť |
| polyester, polyamid, akryl | syntetické, nepriedušné, ľahká údržba (akryl žmolkuje) |
| recyklovaný polyester | syntetický, ale udržateľnejší |
| elastan | ≤ 6 % good (pohodlie), viac → warn 6 |
| koža | nie vegan |
| latex / prírodný kaučuk | alergia Latex → bad 45 |

Pravidlá podľa profilu:
- alergia Wool + akékoľvek vlnené vlákno → bad 40
- Sensitive skin / Eczema + hrubá vlna → warn 15. Lyocell / modal → good.
- I sweat a lot + syntetika ≥ 50 % → bad 30. Priedušné ≥ 70 % → good.
- Sensitive / Eczema + syntetika ≥ 50 % → warn 15
- pref Natural fibres + syntetika > 30 % → warn 12
- pref Vegan + živočíšne vlákno → bad 25
- pref Sustainable + nová syntetika → warn 10, udržateľné vlákno → good
- pref Easy care + náročná údržba → warn 6, syntetika ≥ 50 % → good
- I feel cold + vlna / kašmír → good

## Testovacie prípady (predvolený profil Julie)
Kozmetika: Combination + Sensitive, alergia Fragrance, pref Non-comedogenic.
Látky: Sensitive skin + I sweat a lot, alergia Wool, pref Natural fibres.

| Vstup | Očakávaný verdikt |
|---|---|
| Luminous Skin Foundation (parfum, linalool, alcohol denat, isopropyl myristate…) | Nevhodné |
| Mineral Skin Tint SPF 30 (zinc oxide, niacinamide, squalane…) | Vhodné |
| 60% Acrylic, 30% Wool, 10% Polyamide | Nevhodné (vlna, 70 % syntetika) |
| 70% Lyocell, 30% Linen | Vhodné |
| 65% polyester, 35% bavlna | Nevhodné (potenie) |
