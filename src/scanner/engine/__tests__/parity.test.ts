/**
 * Parity with the reference: prototype/index.html is the source of truth for the scanner.
 * The prototype's own code runs next to the engine and both must give the same score,
 * verdict, and result lines (kind, weight, name, reason, in the same order).
 */
import { analyse, DEFAULT_PROFILES, PROFILE_OPTIONS, type Mode, type ScanProfile } from '../index';
import { rendered, subsets } from './helpers';
import { runPrototype } from './prototype';

function compare(mode: Mode, text: string, profile: ScanProfile): void {
  const ref = runPrototype(mode, text, profile);
  const got = analyse(mode, text, profile);
  expect({ score: got.score, verdict: got.verdict, lines: rendered(got) }).toEqual({ score: ref.score, verdict: ref.verdict, lines: ref.out });
  if (mode === 'fabrics') expect(got.fibres).toEqual(ref.fibres);
}

/* The five required cases from docs/SCANNER_RULES.md, with Julia's default profile. */
const REQUIRED: { mode: Mode; name: string; text: string; score: number; verdict: string }[] = [
  { mode: 'cosmetics', name: 'Luminous Skin Foundation', text: 'Aqua, Cyclopentasiloxane, Alcohol Denat., Isopropyl Myristate, Glycerin, Titanium Dioxide, Parfum, Linalool, Limonene, Dimethicone, Methylparaben, Tocopherol, CI 77491', score: 9, verdict: 'unsuitable' },
  { mode: 'cosmetics', name: 'Mineral Skin Tint SPF 30', text: 'Aqua, Zinc Oxide, Squalane, Niacinamide, Glycerin, Sodium Hyaluronate, Panthenol, Ceramide NP, Allantoin, Tocopherol, CI 77492', score: 98, verdict: 'suitable' },
  { mode: 'fabrics', name: 'Oversize knit sweater', text: '60% Acrylic, 30% Wool, 10% Polyamide', score: 8, verdict: 'unsuitable' },
  { mode: 'fabrics', name: 'Relaxed shirt', text: '70% Lyocell, 30% Linen', score: 98, verdict: 'suitable' },
  { mode: 'fabrics', name: 'Polyester / cotton', text: '65% polyester, 35% bavlna', score: 45, verdict: 'unsuitable' },
];

describe('required cases match the prototype exactly (Julia’s profile)', () => {
  it.each(REQUIRED)('$name → $verdict ($score)', ({ mode, text, score, verdict }) => {
    compare(mode, text, DEFAULT_PROFILES[mode]);
    const r = analyse(mode, text, DEFAULT_PROFILES[mode]);
    expect(r.score).toBe(score);
    expect(r.verdict).toBe(verdict);
  });
});

/* Wider net: many labels × every possible profile. */
const COSMETIC_TEXTS = [
  ...REQUIRED.filter((c) => c.mode === 'cosmetics').map((c) => c.text),
  'Aqua, Glycerin, Lavandula Angustifolia Oil, Citrus Limon Peel Oil, Linalool, Ethanol',
  'Aqua, Cocos Nucifera Oil, Cera Alba, Lanolin, Propylparaben, Methylisothiazolinone',
  'Aqua, Retinol, Salicylic Acid, Bisabolol, Centella Asiatica Extract, Squalane',
  'Aqua, Fragrance, Carmine (CI 75470), Collagen, Keratin, Snail Secretion Filtrate, Hydroxycitronellal',
  'Aqua, Methylchloroisothiazolinone, Tea Tree Leaf Oil, SD Alcohol 40, Algae Extract, Ceramide EOP',
  'Water, Dimethicone, Tocopherol',
  '',
];
const FABRIC_TEXTS = [
  ...REQUIRED.filter((c) => c.mode === 'fabrics').map((c) => c.text),
  '95% organic cotton, 5% elastane',
  '80% merino, 20% cashmere',
  'Recycled polyester / elastane',
  '50% viscose; 30% silk; 20% leather',
  'polyamid a elastan',
  '40% wool and cotton and modal',
  '60 % bavlna, 40 % polyester, 12% elastane',
  'Natural rubber 100%',
  '100% acrylic',
  'Lining: 100% polyester. Shell: 52% wool, 48% polyamide',
  'kašmír 30%, vlna 70%',
  '',
];

describe('parity across every profile combination', () => {
  const modes: [Mode, string[]][] = [
    ['cosmetics', COSMETIC_TEXTS],
    ['fabrics', FABRIC_TEXTS],
  ];
  it.each(modes)('%s', (mode, texts) => {
    const g = PROFILE_OPTIONS[mode];
    // All type × allergy × pref subsets (cosmetics 2^14, fabrics 2^10); for cosmetics we pair
    // type subsets with allergy and pref subsets cyclically to keep the run fast but still
    // touch every subset of every group.
    const types = subsets(g.type);
    const allergies = subsets(g.allergy);
    const prefs = subsets(g.pref);
    const profiles: ScanProfile[] = [];
    if (mode === 'fabrics') {
      for (const type of types) for (const allergy of allergies) for (const pref of prefs) profiles.push({ type, allergy, pref });
    } else {
      types.forEach((type, i) => allergies.forEach((allergy, j) => profiles.push({ type, allergy, pref: prefs[(i + j) % prefs.length] })));
    }
    for (const text of texts) for (const p of profiles) compare(mode, text, p);
  });
});
