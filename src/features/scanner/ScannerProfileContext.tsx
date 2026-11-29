/**
 * Scanner profiles (skin + fabric) held in memory. Starts with Julia's demo profile.
 * M2 will load and save these from Supabase (skin_profiles, fabric_profiles).
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { DEFAULT_PROFILES, type Mode, type ProfileGroup, type ScanProfile } from '@/scanner/engine';

interface Value {
  profiles: Record<Mode, ScanProfile>;
  toggle: (mode: Mode, group: ProfileGroup, option: string) => void;
}

const Ctx = createContext<Value | null>(null);

export function ScannerProfileProvider({ children, initial = DEFAULT_PROFILES }: { children: ReactNode; initial?: Record<Mode, ScanProfile> }) {
  const [profiles, setProfiles] = useState(initial);
  const toggle = useCallback((mode: Mode, group: ProfileGroup, option: string) => {
    setProfiles((p) => {
      const cur = p[mode][group];
      const next = cur.includes(option) ? cur.filter((x) => x !== option) : [...cur, option];
      return { ...p, [mode]: { ...p[mode], [group]: next } };
    });
  }, []);
  const value = useMemo(() => ({ profiles, toggle }), [profiles, toggle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useScannerProfiles(): Value {
  const v = useContext(Ctx);
  if (!v) throw new Error('useScannerProfiles needs <ScannerProfileProvider>');
  return v;
}
