/**
 * Loads the JSON rule files and checks their shape once, at import time.
 * A broken rule file fails loudly (and in tests), it never produces a silent wrong verdict.
 */
import cosmeticsJson from './rules/cosmetics.json';
import fabricsJson from './rules/fabrics.json';
import type { Kind, ProfileGroup, ProfileToken } from './types';

export interface Outcome {
  when?: ProfileToken[];
  kind: Kind;
  weight: number;
  reason: string;
}

export interface CosmeticRule {
  id: string;
  re: RegExp;
  outcomes: Outcome[];
}

export type FibreProps = Partial<
  Record<'veg' | 'br' | 'eco' | 'warm' | 'wool' | 'soft' | 'gentle' | 'syn' | 'easy' | 'pill' | 'stretch' | 'latex' | 'care', boolean>
>;

export interface FibreDef {
  id: string;
  re: RegExp;
  props: FibreProps;
}

interface BaseRule {
  id: string;
  when?: ProfileToken[];
  kind: Kind;
  weight: number;
  /** May contain `{fibre}`, replaced by the fibre id (e.g. `care.{fibre}` → `care.linen`). */
  reason: string;
}

export interface FibreRule extends BaseRule {
  fibre?: FibreProps;
  fibreIds?: string[];
  maxPct?: number;
}

export type Metric = 'synthetic' | 'breathable';

export interface AggregateRule extends BaseRule {
  metric: Metric;
  gte?: number;
  gt?: number;
  subject: 'synthetic' | 'breathable' | 'easyCare';
}

/** A rule, or an else-if chain where only the first matching rule applies. */
export type Entry<R> = R | { oneOf: R[] };

export type Groups = Record<ProfileGroup, string[]>;

export interface CosmeticRuleSet {
  groups: Groups;
  rules: CosmeticRule[];
}

export interface FabricRuleSet {
  groups: Groups;
  fibres: FibreDef[];
  metrics: Record<Metric, FibreProps>;
  fibreRules: Entry<FibreRule>[];
  aggregateRules: Entry<AggregateRule>[];
}

/* ------------------------------------------------------------------ validation */

const KINDS: readonly string[] = ['bad', 'warn', 'good'];
const GROUPS: readonly ProfileGroup[] = ['type', 'allergy', 'pref'];
const FIBRE_PROPS: readonly string[] = ['veg', 'br', 'eco', 'warm', 'wool', 'soft', 'gentle', 'syn', 'easy', 'pill', 'stretch', 'latex', 'care'];

type Json = Record<string, unknown>;

function fail(where: string, msg: string): never {
  throw new Error(`Scanner rules: ${where}: ${msg}`);
}
function obj(v: unknown, where: string): Json {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) fail(where, 'expected an object');
  return v as Json;
}
function arr(v: unknown, where: string): unknown[] {
  if (!Array.isArray(v)) fail(where, 'expected an array');
  return v;
}
function str(v: unknown, where: string): string {
  if (typeof v !== 'string' || v.length === 0) fail(where, 'expected a non-empty string');
  return v;
}
function num(v: unknown, where: string): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) fail(where, 'expected a number');
  return v;
}
function optNum(v: unknown, where: string): number | undefined {
  return v === undefined ? undefined : num(v, where);
}
function regex(v: unknown, where: string): RegExp {
  const src = str(v, where);
  try {
    return new RegExp(src);
  } catch (e) {
    return fail(where, `invalid regex (${String(e)})`);
  }
}
function kind(v: unknown, where: string): Kind {
  if (typeof v !== 'string' || !KINDS.includes(v)) fail(where, 'kind must be bad | warn | good');
  return v as Kind;
}

function readGroups(v: unknown, where: string): Groups {
  const o = obj(v, where);
  const out = {} as Groups;
  for (const g of GROUPS) out[g] = arr(o[g], `${where}.${g}`).map((x, i) => str(x, `${where}.${g}[${i}]`));
  return out;
}

function tokens(v: unknown, where: string, groups: Groups): ProfileToken[] | undefined {
  if (v === undefined) return undefined;
  return arr(v, where).map((t, i) => {
    const s = str(t, `${where}[${i}]`);
    const sep = s.indexOf(':');
    const g = s.slice(0, sep) as ProfileGroup;
    const value = s.slice(sep + 1);
    if (sep < 0 || !GROUPS.includes(g)) fail(`${where}[${i}]`, `"${s}" must look like group:Option`);
    if (!groups[g].includes(value)) fail(`${where}[${i}]`, `"${value}" is not an option of "${g}"`);
    return s as ProfileToken;
  });
}

function props(v: unknown, where: string): FibreProps {
  const o = obj(v, where);
  const out: FibreProps = {};
  for (const [k, val] of Object.entries(o)) {
    if (!FIBRE_PROPS.includes(k)) fail(where, `unknown fibre prop "${k}"`);
    if (typeof val !== 'boolean') fail(`${where}.${k}`, 'expected true/false');
    out[k as keyof FibreProps] = val;
  }
  return out;
}

function entries<R>(v: unknown, where: string, one: (x: unknown, w: string) => R): Entry<R>[] {
  return arr(v, where).map((e, i) => {
    const o = obj(e, `${where}[${i}]`);
    if ('oneOf' in o) return { oneOf: arr(o.oneOf, `${where}[${i}].oneOf`).map((r, j) => one(r, `${where}[${i}].oneOf[${j}]`)) };
    return one(o, `${where}[${i}]`);
  });
}

function base(o: Json, where: string, groups: Groups): BaseRule {
  return {
    id: str(o.id, `${where}.id`),
    when: tokens(o.when, `${where}.when`, groups),
    kind: kind(o.kind, `${where}.kind`),
    weight: num(o.weight, `${where}.weight`),
    reason: str(o.reason, `${where}.reason`),
  };
}

export function parseCosmeticRules(json: unknown): CosmeticRuleSet {
  const root = obj(json, 'cosmetics');
  const groups = readGroups(root.groups, 'cosmetics.groups');
  const rules = arr(root.rules, 'cosmetics.rules').map((r, i): CosmeticRule => {
    const w = `cosmetics.rules[${i}]`;
    const o = obj(r, w);
    return {
      id: str(o.id, `${w}.id`),
      re: regex(o.pattern, `${w}.pattern`),
      outcomes: arr(o.outcomes, `${w}.outcomes`).map((x, j) => {
        const ow = `${w}.outcomes[${j}]`;
        const oo = obj(x, ow);
        return { when: tokens(oo.when, `${ow}.when`, groups), kind: kind(oo.kind, `${ow}.kind`), weight: num(oo.weight, `${ow}.weight`), reason: str(oo.reason, `${ow}.reason`) };
      }),
    };
  });
  return { groups, rules };
}

export function parseFabricRules(json: unknown): FabricRuleSet {
  const root = obj(json, 'fabrics');
  const groups = readGroups(root.groups, 'fabrics.groups');
  const fibres = arr(root.fibres, 'fabrics.fibres').map((f, i): FibreDef => {
    const w = `fabrics.fibres[${i}]`;
    const o = obj(f, w);
    return { id: str(o.id, `${w}.id`), re: regex(o.pattern, `${w}.pattern`), props: props(o.props, `${w}.props`) };
  });
  const ids = fibres.map((f) => f.id);
  const m = obj(root.metrics, 'fabrics.metrics');
  const metrics = { synthetic: props(m.synthetic, 'fabrics.metrics.synthetic'), breathable: props(m.breathable, 'fabrics.metrics.breathable') };

  const fibreRules = entries(root.fibreRules, 'fabrics.fibreRules', (x, w): FibreRule => {
    const o = obj(x, w);
    const fibreIds = o.fibreIds === undefined ? undefined : arr(o.fibreIds, `${w}.fibreIds`).map((id, i) => {
      const s = str(id, `${w}.fibreIds[${i}]`);
      if (!ids.includes(s)) fail(`${w}.fibreIds[${i}]`, `unknown fibre "${s}"`);
      return s;
    });
    return { ...base(o, w, groups), fibre: o.fibre === undefined ? undefined : props(o.fibre, `${w}.fibre`), fibreIds, maxPct: optNum(o.maxPct, `${w}.maxPct`) };
  });

  const aggregateRules = entries(root.aggregateRules, 'fabrics.aggregateRules', (x, w): AggregateRule => {
    const o = obj(x, w);
    const metric = str(o.metric, `${w}.metric`);
    if (metric !== 'synthetic' && metric !== 'breathable') fail(`${w}.metric`, 'must be synthetic | breathable');
    const subject = str(o.subject, `${w}.subject`);
    if (subject !== 'synthetic' && subject !== 'breathable' && subject !== 'easyCare') fail(`${w}.subject`, 'must be synthetic | breathable | easyCare');
    const gte = optNum(o.gte, `${w}.gte`);
    const gt = optNum(o.gt, `${w}.gt`);
    if ((gte === undefined) === (gt === undefined)) fail(w, 'needs exactly one of gte / gt');
    return { ...base(o, w, groups), metric, gte, gt, subject };
  });

  return { groups, fibres, metrics, fibreRules, aggregateRules };
}

export const COSMETIC_RULES: CosmeticRuleSet = parseCosmeticRules(cosmeticsJson);
export const FABRIC_RULES: FabricRuleSet = parseFabricRules(fabricsJson);
