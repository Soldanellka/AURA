/**
 * Rule evaluation. Behaviour mirrors prototype/index.html (analyseCos, parseFabric,
 * analyseFab, analyse) exactly: same matches, same order of result lines, same score.
 * The parity test in __tests__/parity.test.ts runs the prototype code side by side.
 */
import {
  COSMETIC_RULES,
  FABRIC_RULES,
  type AggregateRule,
  type CosmeticRuleSet,
  type Entry,
  type FabricRuleSet,
  type FibreDef,
  type FibreProps,
  type FibreRule,
} from './rules';
import type { Fibre, Kind, ProfileGroup, ProfileToken, RuleResult, ScanProfile, ScanResult, Verdict } from './types';

/* ------------------------------------------------------------------ profile */

function hasAny(profile: ScanProfile, when: readonly ProfileToken[] | undefined): boolean {
  if (!when) return true;
  return when.some((t) => {
    const sep = t.indexOf(':');
    const group = t.slice(0, sep) as ProfileGroup;
    return profile[group].includes(t.slice(sep + 1));
  });
}

/* ------------------------------------------------------------------ scoring */

/**
 * score = 100 − Σ weights (bad + warn) + min(3 × good, 12), rounded, clamped to 5…98.
 * Any bad → score capped at 45 and verdict "unsuitable"; else < 75 → "caution", ≥ 75 → "suitable".
 */
export function scoreResults(results: readonly RuleResult[]): { score: number; verdict: Verdict } {
  let penalty = 0;
  let good = 0;
  let bad = 0;
  for (const r of results) {
    if (r.kind === 'good') good++;
    else penalty += r.weight;
    if (r.kind === 'bad') bad++;
  }
  let score = 100 - penalty + Math.min(good * 3, 12);
  score = Math.max(5, Math.min(98, Math.round(score)));
  if (bad > 0) score = Math.min(score, 45);
  const verdict: Verdict = bad > 0 ? 'unsuitable' : score < 75 ? 'caution' : 'suitable';
  return { score, verdict };
}

/* ------------------------------------------------------------------ cosmetics */

export function analyseCosmetics(text: string, profile: ScanProfile, rules: CosmeticRuleSet = COSMETIC_RULES): ScanResult {
  const t = text.toLowerCase();
  const results: RuleResult[] = [];
  for (const rule of rules.rules) {
    if (!rule.re.test(t)) continue;
    const hit = rule.outcomes.find((o) => hasAny(profile, o.when));
    if (hit) results.push({ ruleId: rule.id, kind: hit.kind, weight: hit.weight, subject: { type: 'ingredient', id: rule.id }, reason: hit.reason });
  }
  return { mode: 'cosmetics', ...scoreResults(results), results };
}

/* ------------------------------------------------------------------ fabrics */

/** Fibre with its definition, as the rules see it. */
interface ParsedFibre extends Fibre {
  def: FibreDef;
}

const SPLIT = /[,;\n/+]|\band\b|\ba\b/i;
const PCT = /(\d{1,3}(?:[.,]\d+)?)\s*%/;

function parseFibres(text: string, rules: FabricRuleSet): ParsedFibre[] {
  const parts = text.split(SPLIT).map((s) => s.trim()).filter(Boolean);
  const found: { def: FibreDef; pct: number | null }[] = [];
  for (const p of parts) {
    const lp = p.toLowerCase();
    const def = rules.fibres.find((f) => f.re.test(lp));
    if (!def) continue;
    const m = lp.match(PCT);
    found.push({ def, pct: m ? parseFloat(m[1].replace(',', '.')) : null });
  }
  // Missing percentages share what is left of 100 evenly.
  const known = found.reduce((a, f) => a + (f.pct ?? 0), 0);
  const unknown = found.filter((f) => f.pct === null).length;
  const rest = unknown ? Math.max(0, 100 - known) / unknown : 0;
  const merged: ParsedFibre[] = [];
  for (const f of found) {
    const pct = f.pct ?? rest;
    const e = merged.find((x) => x.id === f.def.id);
    if (e) e.pct += pct;
    else merged.push({ id: f.def.id, pct, def: f.def });
  }
  // Array.prototype.sort is stable, so equal shares keep label order (as in the prototype).
  return merged.sort((a, b) => b.pct - a.pct);
}

/** Parses a fabric composition such as "65% polyester, 35% bavlna". */
export function parseFabric(text: string, rules: FabricRuleSet = FABRIC_RULES): Fibre[] {
  return parseFibres(text, rules).map(({ id, pct }) => ({ id, pct }));
}

function propsMatch(have: FibreProps, want: FibreProps | undefined): boolean {
  if (!want) return true;
  return (Object.keys(want) as (keyof FibreProps)[]).every((k) => (have[k] ?? false) === want[k]);
}

function fibreRuleMatches(r: FibreRule, f: ParsedFibre, profile: ScanProfile): boolean {
  return (
    propsMatch(f.def.props, r.fibre) &&
    (!r.fibreIds || r.fibreIds.includes(f.id)) &&
    (r.maxPct === undefined || f.pct <= r.maxPct) &&
    hasAny(profile, r.when)
  );
}

function aggregateRuleMatches(r: AggregateRule, metrics: Record<string, number>, profile: ScanProfile): boolean {
  const v = metrics[r.metric];
  const ok = r.gte !== undefined ? v >= r.gte : v > (r.gt ?? Infinity);
  return ok && hasAny(profile, r.when);
}

function firstMatch<R>(entry: Entry<R>, test: (r: R) => boolean): R | undefined {
  if (typeof entry === 'object' && entry !== null && 'oneOf' in entry) return entry.oneOf.find(test);
  return test(entry) ? entry : undefined;
}

function line(r: { id: string; kind: Kind; weight: number; reason: string }, subject: RuleResult['subject'], fibreId?: string): RuleResult {
  return { ruleId: r.id, kind: r.kind, weight: r.weight, subject, reason: fibreId ? r.reason.replace('{fibre}', fibreId) : r.reason };
}

export function analyseFabrics(text: string, profile: ScanProfile, rules: FabricRuleSet = FABRIC_RULES): ScanResult {
  const fibres = parseFibres(text, rules);
  const results: RuleResult[] = [];

  const metrics: Record<string, number> = {};
  for (const [name, want] of Object.entries(rules.metrics)) {
    metrics[name] = fibres.filter((f) => propsMatch(f.def.props, want)).reduce((a, f) => a + f.pct, 0);
  }

  for (const f of fibres) {
    const subject = { type: 'fibre', id: f.id, pct: Math.round(f.pct) } as const;
    for (const entry of rules.fibreRules) {
      const r = firstMatch(entry, (x) => fibreRuleMatches(x, f, profile));
      if (r) results.push(line(r, subject, f.id));
    }
  }
  for (const entry of rules.aggregateRules) {
    const r = firstMatch(entry, (x) => aggregateRuleMatches(x, metrics, profile));
    if (r) results.push(line(r, { type: 'aggregate', id: r.subject, pct: Math.round(metrics[r.metric]) }));
  }

  return { mode: 'fabrics', ...scoreResults(results), results, fibres: fibres.map(({ id, pct }) => ({ id, pct })) };
}
