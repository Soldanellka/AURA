/**
 * One test per rule outcome: input → verdict and reason (CLAUDE.md, rule 4).
 * A meta test fails when a rule or outcome is added to the JSON without a case here.
 */
import cosmeticsJson from '../rules/cosmetics.json';
import fabricsJson from '../rules/fabrics.json';
import { analyseCosmetics, analyseFabrics, type Kind, type ScanProfile, type Verdict } from '../index';
import { EMPTY, profile, rendered } from './helpers';

interface Case {
  rule: string;
  reason: string;
  text: string;
  profile: ScanProfile;
  kind: Kind;
  weight: number;
  verdict: Verdict;
  name: string;
  why: string;
}

/* ------------------------------------------------------------------ cosmetics */

const COS: Case[] = [
  { rule: 'parfum', reason: 'fragranceAllergy', text: 'Aqua, Parfum', profile: profile({ allergy: ['Fragrance'] }), kind: 'bad', weight: 40, verdict: 'unsuitable', name: 'Parfum', why: 'You are allergic to fragrance.' },
  { rule: 'parfum', reason: 'fragranceSensitive', text: 'Aqua, Fragrance', profile: profile({ type: ['Sensitive'] }), kind: 'warn', weight: 15, verdict: 'suitable', name: 'Parfum', why: 'Fragrance is the most common trigger for sensitive skin.' },
  { rule: 'fragranceAllergens', reason: 'allergensAllergy', text: 'Aqua, Linalool', profile: profile({ allergy: ['Fragrance'] }), kind: 'bad', weight: 20, verdict: 'unsuitable', name: 'Fragrance allergens', why: 'Declared fragrance allergens, a problem with your fragrance allergy.' },
  { rule: 'fragranceAllergens', reason: 'allergensSensitive', text: 'Aqua, Citral', profile: profile({ type: ['Sensitive'] }), kind: 'warn', weight: 8, verdict: 'suitable', name: 'Fragrance allergens', why: 'Known fragrance allergens; patch-test first.' },
  { rule: 'essentialOils', reason: 'essentialOilsAllergy', text: 'Aqua, Lavandula Angustifolia Oil', profile: profile({ allergy: ['Essential oils'] }), kind: 'bad', weight: 30, verdict: 'unsuitable', name: 'Essential oils', why: 'Contains essential oils you react to.' },
  { rule: 'essentialOils', reason: 'essentialOilsSensitive', text: 'Aqua, Tea Tree Leaf Oil', profile: profile({ type: ['Sensitive'] }), kind: 'warn', weight: 10, verdict: 'suitable', name: 'Essential oils', why: 'Essential oils can irritate sensitive skin.' },
  { rule: 'alcohol', reason: 'alcoholPref', text: 'Alcohol Denat., Aqua', profile: profile({ pref: ['Alcohol-free'] }), kind: 'bad', weight: 20, verdict: 'unsuitable', name: 'Alcohol denat.', why: 'You prefer alcohol-free products.' },
  { rule: 'alcohol', reason: 'alcoholDrying', text: 'Ethanol, Aqua', profile: profile({ type: ['Dry'] }), kind: 'warn', weight: 12, verdict: 'suitable', name: 'Alcohol denat.', why: 'Drying alcohol can weaken a delicate skin barrier.' },
  { rule: 'comedogenic', reason: 'comedogenicBad', text: 'Isopropyl Myristate', profile: profile({ type: ['Acne-prone'] }), kind: 'bad', weight: 25, verdict: 'unsuitable', name: 'Pore-clogging emollient', why: 'Highly comedogenic: can clog pores and cause breakouts.' },
  { rule: 'comedogenic', reason: 'comedogenicWarn', text: 'Cocos Nucifera Oil', profile: profile({ type: ['Oily'] }), kind: 'warn', weight: 12, verdict: 'suitable', name: 'Pore-clogging emollient', why: 'Can clog pores in your T-zone.' },
  { rule: 'lanolin', reason: 'lanolinAllergy', text: 'Lanolin', profile: profile({ allergy: ['Lanolin'] }), kind: 'bad', weight: 35, verdict: 'unsuitable', name: 'Lanolin', why: 'You are allergic to lanolin.' },
  { rule: 'parabens', reason: 'parabensAllergy', text: 'Methylparaben', profile: profile({ allergy: ['Parabens'] }), kind: 'bad', weight: 25, verdict: 'unsuitable', name: 'Parabens', why: 'You avoid parabens.' },
  { rule: 'mit', reason: 'mitAllergy', text: 'Methylisothiazolinone', profile: profile({ allergy: ['MIT preservatives'] }), kind: 'bad', weight: 40, verdict: 'unsuitable', name: 'MIT preservative', why: 'You are allergic to isothiazolinones.' },
  { rule: 'mit', reason: 'mitAlways', text: 'Methylchloroisothiazolinone', profile: EMPTY, kind: 'warn', weight: 15, verdict: 'suitable', name: 'MIT preservative', why: 'Strong contact allergen; not allowed in EU leave-on products.' },
  { rule: 'animal', reason: 'animalVegan', text: 'Cera Alba', profile: profile({ pref: ['Vegan'] }), kind: 'bad', weight: 20, verdict: 'unsuitable', name: 'Animal-derived', why: 'Animal-derived ingredient, not vegan.' },
  { rule: 'niacinamide', reason: 'niacinamideOily', text: 'Niacinamide', profile: profile({ type: ['Combination'] }), kind: 'good', weight: 0, verdict: 'suitable', name: 'Niacinamide', why: 'Balances oil and refines pores.' },
  { rule: 'niacinamide', reason: 'niacinamide', text: 'Niacinamide', profile: profile({ type: ['Dry'] }), kind: 'good', weight: 0, verdict: 'suitable', name: 'Niacinamide', why: 'Evens skin tone and strengthens the barrier.' },
  { rule: 'hyaluronic', reason: 'hyaluronic', text: 'Sodium Hyaluronate', profile: EMPTY, kind: 'good', weight: 0, verdict: 'suitable', name: 'Hyaluronic acid', why: 'Deep hydration without heaviness.' },
  { rule: 'ceramides', reason: 'ceramides', text: 'Ceramide NP', profile: EMPTY, kind: 'good', weight: 0, verdict: 'suitable', name: 'Ceramides', why: 'Repairs the skin barrier, ideal for sensitive skin.' },
  { rule: 'soothing', reason: 'soothing', text: 'Panthenol', profile: EMPTY, kind: 'good', weight: 0, verdict: 'suitable', name: 'Soothing actives', why: 'Calms redness and irritation.' },
  { rule: 'mineralFilters', reason: 'mineralFilters', text: 'Zinc Oxide', profile: EMPTY, kind: 'good', weight: 0, verdict: 'suitable', name: 'Mineral filters', why: 'Gentle mineral UV protection.' },
  { rule: 'squalane', reason: 'squalane', text: 'Squalane', profile: EMPTY, kind: 'good', weight: 0, verdict: 'suitable', name: 'Squalane', why: 'Lightweight and non-comedogenic.' },
  { rule: 'glycerin', reason: 'glycerin', text: 'Glycerin', profile: EMPTY, kind: 'good', weight: 0, verdict: 'suitable', name: 'Glycerin', why: 'Draws moisture into the skin.' },
  { rule: 'retinol', reason: 'retinolSensitive', text: 'Retinol', profile: profile({ type: ['Sensitive'] }), kind: 'warn', weight: 10, verdict: 'suitable', name: 'Retinol', why: 'Effective but can irritate sensitive skin; start slowly.' },
  { rule: 'retinol', reason: 'retinol', text: 'Retinol', profile: EMPTY, kind: 'good', weight: 0, verdict: 'suitable', name: 'Retinol', why: 'Smooths fine lines.' },
  { rule: 'salicylic', reason: 'salicylicDry', text: 'Salicylic Acid', profile: profile({ type: ['Dry'] }), kind: 'warn', weight: 8, verdict: 'suitable', name: 'Salicylic acid', why: 'Can be drying for dry skin.' },
  { rule: 'salicylic', reason: 'salicylic', text: 'Salicylic Acid', profile: EMPTY, kind: 'good', weight: 0, verdict: 'suitable', name: 'Salicylic acid', why: 'Unclogs pores.' },
];

describe('cosmetics rules', () => {
  it.each(COS)('$rule/$reason: "$text" → $kind $weight, $verdict', (c) => {
    const r = analyseCosmetics(c.text, c.profile);
    expect(r.results).toHaveLength(1);
    expect(r.results[0]).toMatchObject({ ruleId: c.rule, kind: c.kind, weight: c.weight, reason: c.reason });
    expect(rendered(r)[0]).toEqual({ k: c.kind, w: c.weight, name: c.name, why: c.why });
    expect(r.verdict).toBe(c.verdict);
  });

  it('adds nothing when the profile does not care', () => {
    for (const text of ['Parfum', 'Linalool', 'Lavandula Oil', 'Alcohol Denat.', 'Isopropyl Myristate', 'Lanolin', 'Methylparaben', 'Cera Alba']) {
      expect(analyseCosmetics(text, EMPTY).results).toEqual([]);
    }
  });

  it('matches case-insensitively and on whole words', () => {
    expect(analyseCosmetics('PARFUM', profile({ allergy: ['Fragrance'] })).results[0].ruleId).toBe('parfum');
    expect(analyseCosmetics('Parfumerie extract', profile({ allergy: ['Fragrance'] })).results).toEqual([]);
  });

  it('first matching outcome wins (allergy beats sensitive skin)', () => {
    const r = analyseCosmetics('Parfum', profile({ type: ['Sensitive'], allergy: ['Fragrance'] }));
    expect(r.results.map((x) => x.reason)).toEqual(['fragranceAllergy']);
  });

  it('lanolin also counts as animal-derived for vegans', () => {
    const r = analyseCosmetics('Lanolin', profile({ allergy: ['Lanolin'], pref: ['Vegan'] }));
    expect(r.results.map((x) => x.ruleId)).toEqual(['lanolin', 'animal']);
  });
});

/* ------------------------------------------------------------------ fabrics */

const FAB: Case[] = [
  { rule: 'woolAllergySoft', reason: 'woolAllergySoft', text: '100% merino', profile: profile({ allergy: ['Wool'] }), kind: 'bad', weight: 40, verdict: 'unsuitable', name: '100% Merino wool', why: 'You react to wool, even fine fibres can trigger it.' },
  { rule: 'woolAllergy', reason: 'woolAllergy', text: '100% wool', profile: profile({ allergy: ['Wool'] }), kind: 'bad', weight: 40, verdict: 'unsuitable', name: '100% Wool', why: 'You react to wool.' },
  { rule: 'woolItch', reason: 'woolItch', text: '100% vlna', profile: profile({ type: ['Eczema'] }), kind: 'warn', weight: 15, verdict: 'suitable', name: '100% Wool', why: 'Coarser wool can itch on sensitive skin; wear a layer underneath.' },
  { rule: 'latexAllergy', reason: 'latexAllergy', text: '100% latex', profile: profile({ allergy: ['Latex'] }), kind: 'bad', weight: 45, verdict: 'unsuitable', name: '100% Natural rubber / latex', why: 'Contains natural rubber, you are allergic to latex.' },
  { rule: 'notVegan', reason: 'notVegan', text: '100% leather', profile: profile({ pref: ['Vegan'] }), kind: 'bad', weight: 25, verdict: 'unsuitable', name: '100% Leather', why: 'Animal fibre, not vegan.' },
  { rule: 'gentle', reason: 'gentle', text: '100% modal', profile: profile({ type: ['Sensitive skin'] }), kind: 'good', weight: 0, verdict: 'suitable', name: '100% Modal', why: 'Smooth fibre, very gentle on sensitive skin.' },
  { rule: 'organicCotton', reason: 'organicCotton', text: '100% organic cotton', profile: EMPTY, kind: 'good', weight: 0, verdict: 'suitable', name: '100% Organic cotton', why: 'Soft and breathable, grown without synthetic pesticides.' },
  { rule: 'cotton', reason: 'cotton', text: '100% bavlna', profile: EMPTY, kind: 'good', weight: 0, verdict: 'suitable', name: '100% Cotton', why: 'Soft and breathable.' },
  { rule: 'linen', reason: 'linen', text: '100% ľan', profile: EMPTY, kind: 'good', weight: 0, verdict: 'suitable', name: '100% Linen', why: 'Cools and wicks moisture; one of the most sustainable fibres.' },
  { rule: 'silk', reason: 'silk', text: '100% hodváb', profile: EMPTY, kind: 'good', weight: 0, verdict: 'suitable', name: '100% Silk', why: 'Breathable and temperature-regulating.' },
  { rule: 'warm', reason: 'warm', text: '100% cashmere', profile: profile({ type: ['I feel cold'] }), kind: 'good', weight: 0, verdict: 'suitable', name: '100% Cashmere / fine hair', why: 'Keeps you warm even when damp.' },
  { rule: 'pilling', reason: 'pilling', text: '100% akryl', profile: EMPTY, kind: 'warn', weight: 10, verdict: 'suitable', name: '100% Acrylic', why: 'Pills quickly and holds odour; looks worn after a few washes.' },
  { rule: 'stretchLow', reason: 'stretchLow', text: '95% cotton, 5% elastane', profile: EMPTY, kind: 'good', weight: 0, verdict: 'suitable', name: '5% Elastane', why: 'A little stretch for comfort and shape retention.' },
  { rule: 'stretchHigh', reason: 'stretchHigh', text: '100% elastane', profile: EMPTY, kind: 'warn', weight: 6, verdict: 'suitable', name: '100% Elastane', why: 'High stretch content lowers breathability.' },
  { rule: 'virginSynthetic', reason: 'virginSynthetic', text: '100% polyester', profile: profile({ pref: ['Sustainable'] }), kind: 'warn', weight: 10, verdict: 'suitable', name: '100% Polyester', why: 'Virgin synthetic made from oil; sheds microplastics when washed.' },
  { rule: 'sustainable', reason: 'sustainable', text: '100% recycled polyester', profile: profile({ pref: ['Sustainable'] }), kind: 'good', weight: 0, verdict: 'suitable', name: '100% Recycled polyester', why: 'A responsible fibre choice.' },
  { rule: 'care', reason: 'care.visc', text: '100% viscose', profile: profile({ pref: ['Easy care'] }), kind: 'warn', weight: 6, verdict: 'suitable', name: '100% Viscose', why: 'Can shrink; wash cool.' },
];

const AGG: Case[] = [
  { rule: 'syntheticSweat', reason: 'syntheticSweat', text: '50% nylon, 50% cotton', profile: profile({ type: ['I sweat a lot'] }), kind: 'bad', weight: 30, verdict: 'unsuitable', name: '50% synthetic', why: 'Traps heat and sweat; you will feel clammy and it will smell sooner.' },
  { rule: 'syntheticSensitive', reason: 'syntheticSensitive', text: '50% nylon, 50% cotton', profile: profile({ type: ['Sensitive skin'] }), kind: 'warn', weight: 15, verdict: 'suitable', name: '50% synthetic', why: 'Low breathability can irritate sensitive skin.' },
  { rule: 'syntheticNatural', reason: 'syntheticNatural', text: '31% polyester, 69% cotton', profile: profile({ pref: ['Natural fibres'] }), kind: 'warn', weight: 12, verdict: 'suitable', name: '31% synthetic', why: 'More synthetic than you prefer.' },
  { rule: 'breathable', reason: 'breathable', text: '70% cotton, 30% polyester', profile: profile({ type: ['I sweat a lot'] }), kind: 'good', weight: 0, verdict: 'suitable', name: '70% breathable fibres', why: 'Lets your skin breathe, great for you.' },
  { rule: 'easyCare', reason: 'easyCare', text: '50% polyester, 50% cotton', profile: profile({ pref: ['Easy care'] }), kind: 'good', weight: 0, verdict: 'suitable', name: 'Easy care', why: 'Machine washable, hardly creases.' },
];

describe('fabric rules (per fibre)', () => {
  it.each(FAB)('$rule: "$text" → $kind $weight, $verdict', (c) => {
    const r = analyseFabrics(c.text, c.profile);
    const i = r.results.findIndex((x) => x.ruleId === c.rule);
    expect(i).toBeGreaterThanOrEqual(0);
    expect(r.results[i]).toMatchObject({ kind: c.kind, weight: c.weight, reason: c.reason });
    expect(rendered(r)[i]).toEqual({ k: c.kind, w: c.weight, name: c.name, why: c.why });
    expect(r.verdict).toBe(c.verdict);
  });

  it('uses the care text of each fibre that needs it', () => {
    const p = profile({ pref: ['Easy care'] });
    for (const id of ['linen', 'silk', 'merino', 'cash', 'wool', 'visc', 'lea']) {
      const text = { linen: 'linen', silk: 'silk', merino: 'merino', cash: 'cashmere', wool: 'wool', visc: 'viscose', lea: 'leather' }[id];
      expect(analyseFabrics(`100% ${text}`, p).results.find((x) => x.ruleId === 'care')?.reason).toBe(`care.${id}`);
    }
  });

  it('wool allergy wins over the itch warning; fine wool never itches', () => {
    expect(analyseFabrics('wool', profile({ allergy: ['Wool'], type: ['Eczema'] })).results.map((x) => x.ruleId)).toEqual(['woolAllergy']);
    expect(analyseFabrics('merino', profile({ type: ['Eczema'] })).results).toEqual([]);
  });

  it('elastane is not counted as synthetic', () => {
    const r = analyseFabrics('60% elastane, 40% cotton', profile({ type: ['I sweat a lot'] }));
    expect(r.results.some((x) => x.ruleId === 'syntheticSweat')).toBe(false);
  });
});

describe('fabric rules (whole garment)', () => {
  it.each(AGG)('$rule: "$text" → $kind $weight, $verdict', (c) => {
    const r = analyseFabrics(c.text, c.profile);
    const i = r.results.findIndex((x) => x.ruleId === c.rule);
    expect(i).toBeGreaterThanOrEqual(0);
    expect(r.results[i]).toMatchObject({ kind: c.kind, weight: c.weight, reason: c.reason });
    expect(rendered(r)[i]).toEqual({ k: c.kind, w: c.weight, name: c.name, why: c.why });
    expect(r.verdict).toBe(c.verdict);
  });

  it('thresholds: synthetic ≥ 50 and > 30, breathable ≥ 70', () => {
    expect(analyseFabrics('49% nylon, 51% cotton', profile({ type: ['I sweat a lot'] })).results.some((x) => x.ruleId === 'syntheticSweat')).toBe(false);
    expect(analyseFabrics('30% nylon, 70% cotton', profile({ pref: ['Natural fibres'] })).results.some((x) => x.ruleId === 'syntheticNatural')).toBe(false);
    expect(analyseFabrics('69% cotton, 31% nylon', profile({ type: ['I sweat a lot'] })).results.some((x) => x.ruleId === 'breathable')).toBe(false);
  });

  it('sweating beats sensitive skin for the synthetic line', () => {
    const r = analyseFabrics('100% polyester', profile({ type: ['I sweat a lot', 'Sensitive skin'] }));
    expect(r.results.filter((x) => x.subject.type === 'aggregate').map((x) => x.ruleId)).toEqual(['syntheticSweat']);
  });
});

/* ------------------------------------------------------------------ coverage of the rule files */

describe('every rule in the JSON files has a case above', () => {
  it('cosmetics: every outcome', () => {
    const want = cosmeticsJson.rules.flatMap((r) => r.outcomes.map((o) => `${r.id}/${o.reason}`)).sort();
    const have = [...new Set(COS.map((c) => `${c.rule}/${c.reason}`))].sort();
    expect(have).toEqual(want);
  });

  it('fabrics: every fibre and aggregate rule', () => {
    const flat = (xs: unknown[]): string[] =>
      xs.flatMap((e) => ('oneOf' in (e as object) ? (e as { oneOf: { id: string }[] }).oneOf.map((r) => r.id) : [(e as { id: string }).id]));
    const want = [...flat(fabricsJson.fibreRules), ...flat(fabricsJson.aggregateRules)].sort();
    const have = [...new Set([...FAB, ...AGG].map((c) => c.rule))].sort();
    expect(have).toEqual(want);
  });
});
