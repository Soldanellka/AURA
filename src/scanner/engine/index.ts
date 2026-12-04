import { analyseCosmetics, analyseFabrics } from './analyse';
import { COSMETIC_RULES, FABRIC_RULES } from './rules';
import type { Mode, ScanProfile, ScanResult } from './types';

export * from './types';
export { analyseCosmetics, analyseFabrics, parseFabric, scoreResults } from './analyse';
export { COSMETIC_RULES, FABRIC_RULES, parseCosmeticRules, parseFabricRules } from './rules';

/** Profile options per mode and group, in display order. */
export const PROFILE_OPTIONS = {
  cosmetics: COSMETIC_RULES.groups,
  fabrics: FABRIC_RULES.groups,
} as const;

/** Julia's demo profile, the default until onboarding (M4) exists. Same as the prototype. */
export const DEFAULT_PROFILES: Record<Mode, ScanProfile> = {
  cosmetics: { type: ['Combination', 'Sensitive'], allergy: ['Fragrance'], pref: ['Non-comedogenic'] },
  fabrics: { type: ['Sensitive skin', 'I sweat a lot'], allergy: ['Wool'], pref: ['Natural fibres'] },
};

export function analyse(mode: Mode, text: string, profile: ScanProfile): ScanResult {
  return mode === 'cosmetics' ? analyseCosmetics(text, profile) : analyseFabrics(text, profile);
}

export type Undertone = 'cool' | 'neutral' | 'warm';
export type ShadeCode = 'C' | 'N' | 'W';

/** Foundation shade family from the Aura undertone (docs/SCANNER_RULES.md): cool → C, neutral → N, warm → W. */
export function recommendShade(undertone: Undertone): ShadeCode {
  return undertone === 'cool' ? 'C' : undertone === 'warm' ? 'W' : 'N';
}
