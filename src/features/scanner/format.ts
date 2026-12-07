/**
 * Turns engine results (translation keys + numbers) into the two strings shown on each
 * result line: the subject label ("Parfum", "30% Wool") and the one-sentence reason.
 */
import type { TFunction } from 'i18next';

import type { Mode, RuleResult, Subject } from '@/scanner/engine';

const NS: Record<Mode, string> = { cosmetics: 'scanner.cosmetics', fabrics: 'scanner.fabrics' };

export function subjectLabel(t: TFunction, mode: Mode, s: Subject): string {
  switch (s.type) {
    case 'ingredient':
      return t(`${NS[mode]}.names.${s.id}`);
    case 'fibre':
      return t('scanner.fibreLabel', { pct: s.pct, name: t(`scanner.fabrics.fibres.${s.id}`) });
    case 'aggregate':
      return t(`scanner.aggregates.${s.id}`, { pct: s.pct });
  }
}

export function reasonText(t: TFunction, mode: Mode, r: RuleResult): string {
  return t(`${NS[mode]}.reasons.${r.reason}`);
}

export function fibreName(t: TFunction, id: string): string {
  return t(`scanner.fabrics.fibres.${id}`);
}
