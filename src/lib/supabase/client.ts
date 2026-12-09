/**
 * Supabase client for the app. Uses the PUBLISHABLE key (sb_publishable_…), which is safe in the
 * bundle because every table has Row Level Security. The secret key never goes into the app.
 * Without the env vars (CI, tests, a fresh clone) the app still runs fully offline: `supabase` is null.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import type { Database } from './database.types';

export type AuraSupabase = SupabaseClient<Database>;

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (key?.startsWith('eyJ')) {
  // A JWT means the legacy anon key slipped in; the project uses the new key system.
  throw new Error('EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY must be an sb_publishable_… key, not the legacy anon key.');
}

export const supabase: AuraSupabase | null =
  url && key
    ? createClient<Database>(url, key, {
        auth: {
          // Web uses localStorage (the default); native keeps the session in AsyncStorage.
          ...(Platform.OS === 'web' ? {} : { storage: AsyncStorage }),
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: Platform.OS === 'web',
        },
      })
    : null;

// Refresh the session only while the app is in the foreground (Supabase guidance for React Native).
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });
}
