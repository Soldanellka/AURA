/**
 * Test helper: runs the ORIGINAL scanner code from prototype/index.html, untouched,
 * so the engine can be compared with the reference implementation side by side.
 * Only used by tests. Never import this from app code.
 */
import fs from 'fs';
import path from 'path';

import type { Mode, ScanProfile } from '../types';

export interface ProtoLine {
  k: 'bad' | 'warn' | 'good';
  w: number;
  name: string;
  why: string;
}
export interface ProtoResult {
  score: number;
  verdict: 'unsuitable' | 'caution' | 'suitable';
  out: ProtoLine[];
  fibres?: { id: string; pct: number }[];
}

const PROTOTYPE = path.join(__dirname, '..', '..', '..', '..', 'prototype', 'index.html');

type ProtoProfile = Record<'cos' | 'fab', Record<'type' | 'allergy' | 'pref', Set<string>>>;
type Analysers = {
  analyseCos: (t: string) => { out: ProtoLine[] };
  analyseFab: (t: string) => { out: ProtoLine[]; fibres: { id: string; pct: number }[] };
};

function load(): { prof: ProtoProfile; fns: Analysers } {
  const src = fs.readFileSync(PROTOTYPE, 'utf8');
  const start = src.indexOf('/* ---- cosmetics rules ---- */');
  const end = src.indexOf('const FCOL');
  if (start < 0 || end < 0) throw new Error('Scanner code not found in prototype/index.html');
  const prof: ProtoProfile = {
    cos: { type: new Set(), allergy: new Set(), pref: new Set() },
    fab: { type: new Set(), allergy: new Set(), pref: new Set() },
  };
  const fns = new Function('prof', `${src.slice(start, end)}; return { analyseCos, analyseFab };`)(prof) as Analysers;
  return { prof, fns };
}

const { prof, fns } = load();

/** Same scoring as `analyse()` in the prototype. */
function score(out: ProtoLine[]): Pick<ProtoResult, 'score' | 'verdict'> {
  const bad = out.filter((o) => o.k === 'bad');
  const warn = out.filter((o) => o.k === 'warn');
  const good = out.filter((o) => o.k === 'good');
  let s = 100 - [...bad, ...warn].reduce((a, o) => a + o.w, 0) + Math.min(good.length * 3, 12);
  s = Math.max(5, Math.min(98, Math.round(s)));
  if (bad.length) s = Math.min(s, 45);
  return { score: s, verdict: bad.length ? 'unsuitable' : s < 75 ? 'caution' : 'suitable' };
}

export function runPrototype(mode: Mode, text: string, profile: ScanProfile): ProtoResult {
  const p = prof[mode === 'cosmetics' ? 'cos' : 'fab'];
  for (const g of ['type', 'allergy', 'pref'] as const) {
    p[g].clear();
    profile[g].forEach((v) => p[g].add(v));
  }
  if (mode === 'cosmetics') {
    const r = fns.analyseCos(text);
    return { ...score(r.out), out: r.out };
  }
  const r = fns.analyseFab(text);
  return { ...score(r.out), out: r.out, fibres: r.fibres.map((f) => ({ id: f.id, pct: f.pct })) };
}
