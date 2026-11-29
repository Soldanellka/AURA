# AURA – produktové zadanie

## Problém
Ženy vidia oblečenie na dokonalých modelkách. Keď si ho oblečú samy, nevyzerá rovnako, a to je sklamanie aj zbytočne minuté peniaze.
Pri kozmetike a látkach je ten istý problém: nevedia, či produkt sedí ich pleti, alergiám a telu.

## Riešenie
Osobná AI stylistka, ktorá pozná *tvoju* postavu, farby, pleť a šatník:
1. ukáže oblečenie **na tebe** a povie, či ti sedí a prečo,
2. podľa príležitosti zostaví outfit z tvojho šatníka, aj s účesom a make-upom,
3. naskenuje kozmetiku alebo štítok oblečenia a povie, či je pre teba vhodné a prečo.

## Cieľová skupina
Ženy 25 až 50 rokov, pracujúce, chcú vyzerať dobre a nakupovať menej, ale lepšie.
Model predplatného: **€9,99 / mesiac** (Premium), obmedzená bezplatná verzia.

## Obrazovky (podľa prototypu)

### 0. Onboarding (v prototype nie je, treba navrhnúť)
- Súhlas so spracovaním fotiek (GDPR), vysvetlenie, kde sú uložené.
- 3 až 5 fotiek pri dennom svetle bez filtra: tvár spredu, celá postava spredu a zboku.
- Krátky dotazník: výška, veľkosť, typ pleti, alergie, preferencie (vegan, udržateľnosť…).
- Výsledok: Aura profil (pozri bod 3).

### 1. Home
- Logo AURA, pozdrav podľa dennej doby („Good morning, Julia“).
- Veľký portrét používateľky. Ťuknutím ho zmení.
- „Where are you going today?“ – príležitosti: Court, Work, Meeting, Theatre, Date, Sport.
- Karta „Today's recommendation“: outfit z vlastného šatníka podľa príležitosti a počasia. Obsahuje zoznam kúskov, vysvetlenie „prečo ti to sedí“, účes a make-up.
- Vstup do Beauty Scannera.
- Tlačidlo „Show me on my body“ → AI Try-On.

### 2. AI Try-On (hlavná funkcia)
- Vstup: fotka z e-shopu (screenshot, nahraný obrázok, neskôr zdieľaný odkaz).
- Zobrazenie: „Photo from store“ VS „You wearing it“.
- Match score 0 až 100 % a dôvody: ✓ čo sedí (farebný typ, proporcie, postava) a ⚠ upozornenia (napr. „lepšie v tmavomodrej“, „vyhni sa oversize verzii“).
- Tlačidlo „Generate AI Preview“ vygeneruje obrázok používateľky v danom oblečení.
- Pri nízkom skóre ponúknuť „Nájdi podobné, čo mi pristane“.

### 3. My Aura
- Farebný typ (napr. Soft Summer) s popisom.
- Typ postavy, tvar tváre, štýlová osobnosť.
- Vhodné farby (swatche s názvom a tipom, kde ich nosiť) a farby, ktorým sa vyhnúť.
- Odporúčané strihy.
- Karta „Your Fashion DNA“: percentá štýlov (Classic, Minimal, Romantic, Bold…).
- Make-up: podtón, odtiene rúžov a tieňov. Účes: strihy vhodné k tvaru tváre.

### 4. Wardrobe
- Mriežka kúskov, kategórie: All, Jackets, Shoes, Dresses, Pants, Accessories.
- Pri každom kúsku počet nosení a označenie „Unused 90 days“.
- Plávajúce tlačidlo + : odfotiť, z galérie, odkaz z e-shopu, import bločkov.
- AI automaticky rozpozná typ, farbu, materiál a strih.

### 5. Profile
- Štatistiky: vygenerované outfity, ušetrené peniaze (nekúpené nevhodné veci), nenosené kúsky, obľúbené farby.
- Nastavenia: opakovať fotenie, predplatné, súkromie (export a zmazanie dát).

### 6. Beauty Scanner (kozmetika + látky)
- Prepínač **Cosmetics / Fabrics**.
- Profil, ktorý sa dá upraviť ťuknutím:
  - kozmetika: typ pleti, alergie, preferencie,
  - látky: citlivá pokožka, ekzém, potenie, zimomravosť, alergie (vlna, latex), preferencie.
- Vstup: fotka štítku (OCR), obrázok z internetu alebo vložený text.
- Výstup: skóre, verdikt **Vhodné / Opatrne / Nevhodné**, pri každej zložke dôvod. Pri make-upe odporúčaný odtieň (C / N / W) podľa podtónu. Pri látkach farebný pruh zloženia.
- Upozornenie, že ide o odporúčanie, nie o lekársku diagnózu.
- Pravidlá sú v `SCANNER_RULES.md`.

## Navigácia
Spodná lišta: Home · Try On · Aura · Wardrobe · Profile. Scanner je podstránka Home.
Prechody medzi obrazovkami sú plynulé (posun a zoslabenie, 0,5 až 0,6 s, easing `cubic-bezier(.2,.8,.2,1)`).

## Dizajn
- Pocit: luxusný, prémiový, elegantný, ženský, ale nie „ružový“. Inšpirácia Apple, Pinterest, Dior, Zara Premium.
- Farby: pozadie `#F8F6F3`, primárna `#2B203B`, sekundárna `#7D5BA6`, akcent `#D6C3A5`, text `#222222`.
- Typografia: titulky elegantný didone serif (Didot / Bodoni štýl, kurzíva na zdôraznenie), text čisté bezpätkové písmo (SF Pro / Inter).
- Zaoblené karty (22 až 30 px), jemné tiene, glassmorphism na lište a kartách, veľa vzduchu.
- Bez emoji v UI, okrem ikon príležitostí (zobrazené odfarbené, farebné len aktívne).
- Presná predloha je v `prototype/index.html`.

## Čo nie je cieľom v1
- E-shop ani predaj oblečenia.
- Sociálna sieť a zdieľanie outfitov (neskôr).
- Lekárske odporúčania.
