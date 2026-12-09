/**
 * E-mail + password sign-in through Supabase Auth. Signing in is optional: without an
 * account the scanner works offline exactly as in M1; with one, profiles and scans are kept.
 */
import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { supabase, type AuraSupabase } from '@/lib/supabase/client';

export type AuthResult = { ok: true; needsConfirmation?: boolean } | { ok: false; error: string };

interface Value {
  /** False when the Supabase env vars are missing (offline build). */
  available: boolean;
  /** True until the stored session has been read. */
  loading: boolean;
  session: Session | null;
  client: AuraSupabase | null;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<Value | null>(null);

export function AuthProvider({ children, client = supabase }: { children: ReactNode; client?: AuraSupabase | null }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(!!client);

  useEffect(() => {
    if (!client) return;
    let alive = true;
    void client.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSession(data.session);
      setLoading(false);
    });
    const { data } = client.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, [client]);

  const value = useMemo<Value>(
    () => ({
      available: !!client,
      loading,
      session,
      client,
      async signIn(email, password) {
        if (!client) return { ok: false, error: 'unavailable' };
        const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
        return error ? { ok: false, error: error.code ?? error.message } : { ok: true };
      },
      async signUp(email, password) {
        if (!client) return { ok: false, error: 'unavailable' };
        const { data, error } = await client.auth.signUp({ email: email.trim(), password });
        if (error) return { ok: false, error: error.code ?? error.message };
        // With e-mail confirmation on, Supabase returns no session until the link is clicked.
        return { ok: true, needsConfirmation: !data.session };
      },
      async signOut() {
        if (client) await client.auth.signOut();
      },
    }),
    [client, loading, session],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): Value {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth needs <AuthProvider>');
  return v;
}
