/**
 * Scanner profiles (skin + fabric).
 * - Signed out: kept in memory, starting with Julia's demo profile (as in M1).
 * - Signed in: loaded from skin_profiles / fabric_profiles and saved on every change (debounced).
 *   A brand-new account has empty rows; then the profile set up before signing in is uploaded,
 *   so nothing the user already chose is lost.
 * - Signing out resets to the demo profile: allergies and skin data are personal.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '@/features/auth/AuthContext';
import { isEmptyProfile, loadScannerProfiles, saveScannerProfile } from '@/lib/supabase/repo';
import { DEFAULT_PROFILES, type Mode, type ProfileGroup, type ScanProfile } from '@/scanner/engine';

export type SyncState = 'local' | 'loading' | 'synced' | 'saving' | 'error';

interface Value {
  profiles: Record<Mode, ScanProfile>;
  toggle: (mode: Mode, group: ProfileGroup, option: string) => void;
  sync: SyncState;
}

const Ctx = createContext<Value | null>(null);
const SAVE_DELAY = 600;

export function ScannerProfileProvider({ children, initial = DEFAULT_PROFILES }: { children: ReactNode; initial?: Record<Mode, ScanProfile> }) {
  const { session, client } = useAuth();
  const userId = client ? (session?.user.id ?? null) : null;

  const [profiles, setProfiles] = useState(initial);
  /** Sync status of the user it was set for; another user (or none) means not loaded yet. */
  const [remote, setRemote] = useState<{ user: string | null; state: SyncState }>({ user: null, state: 'local' });

  // Reset on sign-out while rendering (React's "adjust state when a prop changes" pattern).
  const [seenUser, setSeenUser] = useState<string | null>(userId);
  if (seenUser !== userId) {
    setSeenUser(userId);
    if (seenUser !== null && userId === null) setProfiles(initial);
  }

  const latest = useRef(profiles);
  useEffect(() => {
    latest.current = profiles;
  }, [profiles]);
  const timers = useRef<Partial<Record<Mode, ReturnType<typeof setTimeout>>>>({});
  useEffect(() => () => Object.values(timers.current).forEach((t) => t && clearTimeout(t)), []);

  // Load (or seed) the profiles whenever a user signs in.
  useEffect(() => {
    if (!client || !userId) return;
    let alive = true;
    (async () => {
      try {
        const loaded = await loadScannerProfiles(client);
        const next = { ...latest.current };
        for (const mode of ['cosmetics', 'fabrics'] as const) {
          const r = loaded[mode];
          if (r && !isEmptyProfile(r)) next[mode] = r;
          else if (r) await saveScannerProfile(client, userId, mode, latest.current[mode]);
        }
        if (!alive) return;
        setProfiles(next);
        setRemote({ user: userId, state: 'synced' });
      } catch {
        if (alive) setRemote({ user: userId, state: 'error' });
      }
    })();
    return () => {
      alive = false;
    };
  }, [client, userId]);

  const toggle = useCallback(
    (mode: Mode, group: ProfileGroup, option: string) => {
      setProfiles((p) => {
        const cur = p[mode][group];
        const nextGroup = cur.includes(option) ? cur.filter((x) => x !== option) : [...cur, option];
        return { ...p, [mode]: { ...p[mode], [group]: nextGroup } };
      });
      if (!client || !userId) return;
      setRemote({ user: userId, state: 'saving' });
      const t = timers.current[mode];
      if (t) clearTimeout(t);
      timers.current[mode] = setTimeout(() => {
        saveScannerProfile(client, userId, mode, latest.current[mode])
          .then(() => setRemote({ user: userId, state: 'synced' }))
          .catch(() => setRemote({ user: userId, state: 'error' }));
      }, SAVE_DELAY);
    },
    [client, userId],
  );

  const sync: SyncState = !userId ? 'local' : remote.user === userId ? remote.state : 'loading';
  const value = useMemo(() => ({ profiles, toggle, sync }), [profiles, toggle, sync]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useScannerProfiles(): Value {
  const v = useContext(Ctx);
  if (!v) throw new Error('useScannerProfiles needs <ScannerProfileProvider>');
  return v;
}
