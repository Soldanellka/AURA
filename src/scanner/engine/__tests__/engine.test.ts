import cosmeticsJson from '../rules/cosmetics.json';
import fabricsJson from '../rules/fabrics.json';
import en from '@/lib/i18n/en.json';
import sk from '@/lib/i18n/sk.json';
import {
  analyseCosmetics,
  COSMETIC_RULES,
  FABRIC_RULES,
  parseCosmeticRules,
  parseFabric,
  parseFabricRules,
  recommendShade,
  scoreResults,
  type RuleResult,
} from '../index';
import { EMPTY } from './helpers';

const line = (kind: RuleResult['kind'], weight = 0): RuleResult => ({ ruleId: 'x', kind, weight, reason: 'x', subject: { type: 'ingredient', id: 'x' } });

describe('scoring', () => {
  it('starts at 100, subtracts bad and warn weights', () => {
    expect(scoreResults([line('warn', 10)])).toEqual({ score: 90, verdict: 'suitable' });
  });
  it('adds 3 per good, at most 12, and clamps to 98', () => {
    expect(scoreResults([line('warn', 20), line('good')])).toEqual({ score: 83, verdict: 'suitable' });
    expect(scoreResults([line('warn', 30), ...Array(6).fill(line('good'))])).toEqual({ score: 82, verdict: 'suitable' });
    expect(scoreResults([line('good')]).score).toBe(98);
  });
  it('never goes below 5', () => {
    expect(scoreResults([line('warn', 200)]).score).toBe(5);
  });
  it('any bad → at most 45 and unsuitable', () => {
    expect(scoreResults([line('bad', 1)])).toEqual({ score: 45, verdict: 'unsuitable' });
  });
  it('caution below 75, suitable from 75', () => {
    expect(scoreResults([line('warn', 26)]).verdict).toBe('caution');
    expect(scoreResults([line('warn', 25)]).verdict).toBe('suitable');
  });
  it('empty label is suitable with 100 → 98', () => {
    expect(analyseCosmetics('', EMPTY)).toMatchObject({ score: 98, verdict: 'suitable', results: [] });
  });
});

describe('fabric parsing', () => {
  it('reads percentages and sorts by share', () => {
    expect(parseFabric('30% Linen, 70% Lyocell')).toEqual([
      { id: 'lyocell', pct: 70 },
      { id: 'linen', pct: 30 },
    ]);
  });
  it('splits on , ; / + newline, "and", Slovak "a"', () => {
    expect(parseFabric('cotton; linen / silk + wool\nmodal and viscose a nylon').map((f) => f.id)).toHaveLength(7);
  });
  it('shares the missing percentage evenly', () => {
    expect(parseFabric('60% cotton, polyester, elastane')).toEqual([
      { id: 'cotton', pct: 60 },
      { id: 'pes', pct: 20 },
      { id: 'ea', pct: 20 },
    ]);
  });
  it('accepts decimal points and merges repeated fibres', () => {
    expect(parseFabric('Shell: 50.5% cotton; lining: 49.5% cotton')).toEqual([{ id: 'cotton', pct: 100 }]);
  });
  it('KNOWN LIMITATION (same as the prototype): a decimal comma is split as a separator', () => {
    // "50,5% cotton" → "50" + "5% cotton". Kept on purpose for parity; fix together with the prototype.
    expect(parseFabric('50,5% cotton, 49,5% polyester')).toEqual([
      { id: 'cotton', pct: 5 },
      { id: 'pes', pct: 5 },
    ]);
  });
  it('recognises Slovak and German names, specific before generic', () => {
    expect(parseFabric('organická bavlna').map((f) => f.id)).toEqual(['ocotton']);
    expect(parseFabric('Baumwolle').map((f) => f.id)).toEqual(['cotton']);
    expect(parseFabric('merino wool').map((f) => f.id)).toEqual(['merino']);
    expect(parseFabric('recycled polyester').map((f) => f.id)).toEqual(['rpes']);
  });
  it('ignores unknown parts', () => {
    expect(parseFabric('Made in Portugal')).toEqual([]);
  });
});

describe('make-up shade (C / N / W)', () => {
  it('follows the Aura undertone', () => {
    expect(recommendShade('cool')).toBe('C');
    expect(recommendShade('neutral')).toBe('N');
    expect(recommendShade('warm')).toBe('W');
  });
});

describe('rule files', () => {
  it('load and compile', () => {
    expect(COSMETIC_RULES.rules).toHaveLength(cosmeticsJson.rules.length);
    expect(FABRIC_RULES.fibres).toHaveLength(fabricsJson.fibres.length);
  });
  it('reject a profile option that does not exist', () => {
    const bad = structuredClone(cosmeticsJson);
    bad.rules[0].outcomes[0].when = ['allergy:Fragance'];
    expect(() => parseCosmeticRules(bad)).toThrow(/not an option/);
  });
  it('reject an invalid regex and an unknown kind', () => {
    const r1 = structuredClone(cosmeticsJson);
    r1.rules[0].pattern = '(';
    expect(() => parseCosmeticRules(r1)).toThrow(/invalid regex/);
    const r2 = structuredClone(cosmeticsJson);
    r2.rules[0].outcomes[0].kind = 'meh';
    expect(() => parseCosmeticRules(r2)).toThrow(/kind/);
  });
  it('reject an unknown fibre prop or fibre id', () => {
    const f1 = structuredClone(fabricsJson) as unknown as { fibres: { props: Record<string, boolean> }[] };
    f1.fibres[0].props.shiny = true;
    expect(() => parseFabricRules(f1)).toThrow(/unknown fibre prop/);
    const f2 = structuredClone(fabricsJson) as unknown as { fibreRules: { id: string; fibreIds?: string[] }[] };
    f2.fibreRules.push({ id: 'x', fibreIds: ['hemp'] });
    expect(() => parseFabricRules(f2)).toThrow(/unknown fibre/);
  });
});

describe('translations', () => {
  type Tree = { [k: string]: string | string[] | Tree };
  const get = (o: Tree, key: string): unknown => key.split('.').reduce<unknown>((a, k) => (a as Tree | undefined)?.[k], o);
  const leaves = (o: Tree, p = ''): string[] =>
    Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' && !Array.isArray(v) ? leaves(v, `${p}${k}.`) : [`${p}${k}`]));

  it('every reason, name, fibre and option exists in en and sk', () => {
    const keys: string[] = [];
    for (const r of cosmeticsJson.rules) {
      keys.push(`scanner.cosmetics.names.${r.id}`);
      for (const o of r.outcomes) keys.push(`scanner.cosmetics.reasons.${o.reason}`);
    }
    for (const f of fabricsJson.fibres) {
      keys.push(`scanner.fabrics.fibres.${f.id}`);
      if ('care' in f.props) keys.push(`scanner.fabrics.reasons.care.${f.id}`);
    }
    const flat = (xs: unknown[]) => xs.flatMap((e) => ('oneOf' in (e as object) ? (e as { oneOf: { reason: string }[] }).oneOf : [e as { reason: string }]));
    for (const r of [...flat(fabricsJson.fibreRules), ...flat(fabricsJson.aggregateRules)]) {
      if (!r.reason.includes('{fibre}')) keys.push(`scanner.fabrics.reasons.${r.reason}`);
    }
    for (const g of [cosmeticsJson.groups, fabricsJson.groups]) for (const opt of Object.values(g).flat()) keys.push(`scanner.options.${opt}`);

    for (const [lang, tree] of [['en', en], ['sk', sk]] as const) {
      const missing = keys.filter((k) => typeof get(tree as unknown as Tree, k) !== 'string');
      expect({ lang, missing }).toEqual({ lang, missing: [] });
    }
  });

  it('sk has every en key (plural forms aside)', () => {
    const base = (k: string) => k.replace(/_(one|few|many|other)$/, '');
    const enKeys = new Set(leaves(en as unknown as Tree).map(base));
    const skKeys = new Set(leaves(sk as unknown as Tree).map(base));
    expect([...enKeys].filter((k) => !skKeys.has(k))).toEqual([]);
    expect([...skKeys].filter((k) => !enKeys.has(k))).toEqual([]);
  });
});
