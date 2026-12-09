import { analyseFabrics, DEFAULT_PROFILES } from '@/scanner/engine';

import {
  fabricRowToProfile,
  isEmptyProfile,
  loadScannerProfiles,
  profileToFabricUpdate,
  profileToSkinUpdate,
  rowToSavedScan,
  saveScan,
  saveScannerProfile,
  scanToInsert,
  skinRowToProfile,
} from '../repo';
import type { AuraSupabase } from '../client';

/** Minimal chainable stand-in for the Supabase query builder; records every call. */
function fakeDb(results: Record<string, unknown>) {
  const calls: { table: string; op: string; args: unknown[] }[] = [];
  const db = {
    from(table: string) {
      const chain: Record<string, unknown> = {};
      const record = (op: string) => (...args: unknown[]) => {
        calls.push({ table, op, args });
        return chain;
      };
      for (const op of ['select', 'insert', 'update', 'eq', 'order', 'limit']) chain[op] = record(op);
      const done = () => Promise.resolve(results[table] ?? { data: null, error: null });
      chain.maybeSingle = () => done();
      chain.single = () => done();
      chain.then = (ok: (v: unknown) => unknown, ko: (e: unknown) => unknown) => done().then(ok, ko);
      return chain;
    },
  };
  return { db: db as unknown as AuraSupabase, calls };
}

describe('scanner profile ↔ table rows', () => {
  it('maps skin_profiles columns to engine groups and back', () => {
    const p = skinRowToProfile({ skin_types: ['Combination', 'Sensitive'], allergies: ['Fragrance'], preferences: ['Non-comedogenic'] });
    expect(p).toEqual(DEFAULT_PROFILES.cosmetics);
    expect(profileToSkinUpdate(p)).toEqual({ skin_types: ['Combination', 'Sensitive'], allergies: ['Fragrance'], preferences: ['Non-comedogenic'] });
  });

  it('maps fabric_profiles columns (body_flags = type) and back', () => {
    const p = fabricRowToProfile({ body_flags: ['Sensitive skin', 'I sweat a lot'], allergies: ['Wool'], preferences: ['Natural fibres'] });
    expect(p).toEqual(DEFAULT_PROFILES.fabrics);
    expect(profileToFabricUpdate(p)).toEqual({ body_flags: ['Sensitive skin', 'I sweat a lot'], allergies: ['Wool'], preferences: ['Natural fibres'] });
  });

  it('detects an empty (fresh account) profile', () => {
    expect(isEmptyProfile({ type: [], allergy: [], pref: [] })).toBe(true);
    expect(isEmptyProfile(DEFAULT_PROFILES.fabrics)).toBe(false);
  });

  it('loads both profiles; a missing row is null', async () => {
    const { db } = fakeDb({
      skin_profiles: { data: { skin_types: ['Dry'], allergies: [], preferences: [] }, error: null },
      fabric_profiles: { data: null, error: null },
    });
    await expect(loadScannerProfiles(db)).resolves.toEqual({ cosmetics: { type: ['Dry'], allergy: [], pref: [] }, fabrics: null });
  });

  it('saves to the right table, filtered to the user', async () => {
    const { db, calls } = fakeDb({});
    await saveScannerProfile(db, 'u1', 'fabrics', DEFAULT_PROFILES.fabrics);
    expect(calls).toEqual([
      { table: 'fabric_profiles', op: 'update', args: [profileToFabricUpdate(DEFAULT_PROFILES.fabrics)] },
      { table: 'fabric_profiles', op: 'eq', args: ['user_id', 'u1'] },
    ]);
  });

  it('throws on a database error', async () => {
    const { db } = fakeDb({ skin_profiles: { error: { message: 'boom' } } });
    await expect(saveScannerProfile(db, 'u1', 'cosmetics', DEFAULT_PROFILES.cosmetics)).rejects.toEqual({ message: 'boom' });
  });
});

describe('scans', () => {
  const text = '65% polyester, 35% bavlna';
  const result = analyseFabrics(text, DEFAULT_PROFILES.fabrics);

  it('builds the insert row: engine verdict values and reasons as data, no user_id (DB default)', () => {
    const row = scanToInsert(text, result, 'Relaxed shirt');
    expect(row).toEqual({ mode: 'fabrics', product_name: 'Relaxed shirt', raw_text: text, verdict: 'unsuitable', score: 45, reasons: result.results });
    expect(row).not.toHaveProperty('user_id');
    // Same values as the scans.verdict check constraint in the migration.
    expect(['suitable', 'caution', 'unsuitable']).toContain(row.verdict);
    expect(JSON.parse(JSON.stringify(row.reasons))).toEqual(result.results);
  });

  it('product name is optional', () => {
    expect(scanToInsert(text, result).product_name).toBeNull();
  });

  it('reads rows back and skips anything that does not fit the engine types', () => {
    const base = { id: '1', mode: 'fabrics', product_name: null, raw_text: text, verdict: 'unsuitable', score: 45, created_at: '2026-12-08T10:00:00Z' };
    expect(rowToSavedScan(base)).toEqual({ id: '1', mode: 'fabrics', productName: null, rawText: text, verdict: 'unsuitable', score: 45, createdAt: '2026-12-08T10:00:00Z' });
    expect(rowToSavedScan({ ...base, verdict: 'not_suitable' })).toBeNull();
    expect(rowToSavedScan({ ...base, mode: 'food' })).toBeNull();
  });

  it('saveScan inserts and returns the saved row', async () => {
    const { db, calls } = fakeDb({
      scans: { data: { id: 'x', mode: 'fabrics', product_name: null, raw_text: text, verdict: 'unsuitable', score: 45, created_at: '2026-12-08T10:00:00Z' }, error: null },
    });
    const saved = await saveScan(db, text, result);
    expect(saved?.id).toBe('x');
    expect(calls[0]).toEqual({ table: 'scans', op: 'insert', args: [scanToInsert(text, result)] });
  });
});
