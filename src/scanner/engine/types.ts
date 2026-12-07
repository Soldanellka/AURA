/**
 * Beauty Scanner engine: shared types.
 *
 * The engine is pure TypeScript with no UI and no I/O. It returns translation keys,
 * never finished sentences, so the UI can render it in any language.
 * Same input + same profile = same result, every time (see docs/SCANNER_RULES.md).
 */

export type Mode = 'cosmetics' | 'fabrics';
export type Kind = 'bad' | 'warn' | 'good';
export type Verdict = 'unsuitable' | 'caution' | 'suitable';
export type ProfileGroup = 'type' | 'allergy' | 'pref';

/** A profile token such as "allergy:Fragrance" or "type:Sensitive". */
export type ProfileToken = `${ProfileGroup}:${string}`;

/** Selected options per group. Values are the stable option ids from the rule files. */
export type ScanProfile = Readonly<Record<ProfileGroup, readonly string[]>>;

/** What a result line is about. The UI turns this into a label ("Parfum", "30% Wool"). */
export type Subject =
  | { type: 'ingredient'; id: string }
  | { type: 'fibre'; id: string; pct: number }
  | { type: 'aggregate'; id: 'synthetic' | 'breathable' | 'easyCare'; pct: number };

export interface RuleResult {
  /** Id of the rule that produced this line (for tests and debugging). */
  ruleId: string;
  kind: Kind;
  weight: number;
  subject: Subject;
  /** Translation key of the one-sentence reason, relative to `scanner.<mode>.reasons`. */
  reason: string;
}

export interface Fibre {
  id: string;
  /** Share in the garment, 0–100. Not rounded. */
  pct: number;
}

export interface ScanResult {
  mode: Mode;
  score: number;
  verdict: Verdict;
  results: RuleResult[];
  /** Fabrics only: parsed composition, sorted by share (largest first). */
  fibres?: Fibre[];
}
