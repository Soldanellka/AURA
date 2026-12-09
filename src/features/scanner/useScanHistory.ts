import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/features/auth/AuthContext';
import { listRecentScans, saveScan, type SavedScan } from '@/lib/supabase/repo';
import type { Mode, ScanResult } from '@/scanner/engine';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

/**
 * Scan history of the signed-in user for one scanner mode. A scan is saved when the user
 * explicitly analyses a label (button or sample), not on every profile chip tap.
 * State is keyed by user + mode, so switching either never shows stale rows or status.
 */
export function useScanHistory(mode: Mode) {
  const { client, session } = useAuth();
  const userId = session?.user.id ?? null;
  const signedIn = !!client && !!userId;
  const key = signedIn ? `${userId}:${mode}` : null;

  const [rows, setRows] = useState<{ key: string | null; list: SavedScan[] }>({ key: null, list: [] });
  const [save, setSave] = useState<{ key: string | null; status: SaveStatus }>({ key: null, status: 'idle' });

  useEffect(() => {
    if (!client || !key) return;
    let alive = true;
    listRecentScans(client, mode)
      .then((list) => alive && setRows({ key, list }))
      .catch(() => alive && setRows({ key, list: [] }));
    return () => {
      alive = false;
    };
  }, [client, key, mode]);

  const saveScanFor = useCallback(
    async (rawText: string, result: ScanResult, productName?: string) => {
      if (!client || !key) return;
      setSave({ key, status: 'saving' });
      try {
        const saved = await saveScan(client, rawText, result, productName);
        if (saved) setRows((r) => ({ key, list: [saved, ...(r.key === key ? r.list : [])].slice(0, 5) }));
        setSave({ key, status: 'saved' });
      } catch {
        setSave({ key, status: 'error' });
      }
    },
    [client, key],
  );

  return {
    signedIn,
    recent: rows.key === key && key ? rows.list : [],
    status: save.key === key && key ? save.status : ('idle' as SaveStatus),
    save: saveScanFor,
  };
}
