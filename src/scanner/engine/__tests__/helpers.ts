import { createInstance, type TFunction } from 'i18next';

import { reasonText, subjectLabel } from '@/features/scanner/format';
import en from '@/lib/i18n/en.json';

import type { Mode, ScanProfile, ScanResult } from '../types';

const instance = createInstance();
void instance.init({ lng: 'en', resources: { en: { translation: en } }, nsSeparator: false, interpolation: { escapeValue: false }, initAsync: false });

/** English translator, the language the prototype is written in. */
export const tEn: TFunction = instance.t.bind(instance);

/** Engine result rendered the way the prototype prints it: kind, weight, name, why. */
export function rendered(r: ScanResult): { k: string; w: number; name: string; why: string }[] {
  return r.results.map((x) => ({ k: x.kind, w: x.weight, name: subjectLabel(tEn, r.mode, x.subject), why: reasonText(tEn, r.mode, x) }));
}

export const EMPTY: ScanProfile = { type: [], allergy: [], pref: [] };

export function profile(p: Partial<Record<keyof ScanProfile, string[]>>): ScanProfile {
  return { type: p.type ?? [], allergy: p.allergy ?? [], pref: p.pref ?? [] };
}

/** Every subset of a list (2^n). */
export function subsets<T>(xs: readonly T[]): T[][] {
  const out: T[][] = [];
  for (let m = 0; m < 1 << xs.length; m++) out.push(xs.filter((_, i) => m & (1 << i)));
  return out;
}

export type { Mode };
