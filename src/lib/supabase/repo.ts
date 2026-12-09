/**
 * Reads and writes the signed-in user's data. Row Level Security makes every query return
 * only the user's own rows, so no user_id filter is needed for reads; inserts get user_id
 * from the column default auth.uid().
 */
import type { Mode, ScanProfile, ScanResult, Verdict } from '@/scanner/engine';

import type { AuraSupabase } from './client';
import type { Json, Tables, TablesInsert, TablesUpdate } from './database.types';

/* ------------------------------------------------------------------ scanner profiles */

/** Engine profile groups ↔ table columns (docs/TECH_DESIGN.md, Dátový model). */
export function skinRowToProfile(row: Pick<Tables<'skin_profiles'>, 'skin_types' | 'allergies' | 'preferences'>): ScanProfile {
  return { type: row.skin_types, allergy: row.allergies, pref: row.preferences };
}
export function fabricRowToProfile(row: Pick<Tables<'fabric_profiles'>, 'body_flags' | 'allergies' | 'preferences'>): ScanProfile {
  return { type: row.body_flags, allergy: row.allergies, pref: row.preferences };
}
export function profileToSkinUpdate(p: ScanProfile): TablesUpdate<'skin_profiles'> {
  return { skin_types: [...p.type], allergies: [...p.allergy], preferences: [...p.pref] };
}
export function profileToFabricUpdate(p: ScanProfile): TablesUpdate<'fabric_profiles'> {
  return { body_flags: [...p.type], allergies: [...p.allergy], preferences: [...p.pref] };
}

export function isEmptyProfile(p: ScanProfile): boolean {
  return p.type.length === 0 && p.allergy.length === 0 && p.pref.length === 0;
}

/** Both scanner profiles of the signed-in user, or null for a mode whose row is missing. */
export async function loadScannerProfiles(db: AuraSupabase): Promise<Record<Mode, ScanProfile | null>> {
  const [skin, fabric] = await Promise.all([
    db.from('skin_profiles').select('skin_types, allergies, preferences').maybeSingle(),
    db.from('fabric_profiles').select('body_flags, allergies, preferences').maybeSingle(),
  ]);
  if (skin.error) throw skin.error;
  if (fabric.error) throw fabric.error;
  return {
    cosmetics: skin.data ? skinRowToProfile(skin.data) : null,
    fabrics: fabric.data ? fabricRowToProfile(fabric.data) : null,
  };
}

export async function saveScannerProfile(db: AuraSupabase, userId: string, mode: Mode, p: ScanProfile): Promise<void> {
  const { error } =
    mode === 'cosmetics'
      ? await db.from('skin_profiles').update(profileToSkinUpdate(p)).eq('user_id', userId)
      : await db.from('fabric_profiles').update(profileToFabricUpdate(p)).eq('user_id', userId);
  if (error) throw error;
}

/* ------------------------------------------------------------------ scans */

export interface SavedScan {
  id: string;
  mode: Mode;
  productName: string | null;
  rawText: string;
  verdict: Verdict;
  score: number;
  createdAt: string;
}

/**
 * Row for `scans`. `reasons` keeps the engine's result lines as data (rule id, kind, weight,
 * subject, translation key), not translated sentences, so history renders in any language.
 */
export function scanToInsert(rawText: string, result: ScanResult, productName?: string): TablesInsert<'scans'> {
  return {
    mode: result.mode,
    product_name: productName ?? null,
    raw_text: rawText,
    verdict: result.verdict,
    score: result.score,
    reasons: result.results as unknown as NonNullable<Json>, // RuleResult[] is plain JSON (strings and numbers only)
  };
}

const MODES: readonly string[] = ['cosmetics', 'fabrics'];
const VERDICTS: readonly string[] = ['suitable', 'caution', 'unsuitable'];

export function rowToSavedScan(row: Pick<Tables<'scans'>, 'id' | 'mode' | 'product_name' | 'raw_text' | 'verdict' | 'score' | 'created_at'>): SavedScan | null {
  // The table's check constraints guarantee these values; skip anything unexpected instead of crashing.
  if (!MODES.includes(row.mode) || !VERDICTS.includes(row.verdict)) return null;
  return {
    id: row.id,
    mode: row.mode as Mode,
    productName: row.product_name,
    rawText: row.raw_text,
    verdict: row.verdict as Verdict,
    score: row.score,
    createdAt: row.created_at,
  };
}

export async function saveScan(db: AuraSupabase, rawText: string, result: ScanResult, productName?: string): Promise<SavedScan | null> {
  const { data, error } = await db
    .from('scans')
    .insert(scanToInsert(rawText, result, productName))
    .select('id, mode, product_name, raw_text, verdict, score, created_at')
    .single();
  if (error) throw error;
  return rowToSavedScan(data);
}

export async function listRecentScans(db: AuraSupabase, mode: Mode, limit = 5): Promise<SavedScan[]> {
  const { data, error } = await db
    .from('scans')
    .select('id, mode, product_name, raw_text, verdict, score, created_at')
    .eq('mode', mode)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data.map(rowToSavedScan).filter((s): s is SavedScan => s !== null);
}

