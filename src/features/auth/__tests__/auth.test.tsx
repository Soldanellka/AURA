import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from '@/design/Toast';
import { ScannerProfileProvider } from '@/features/scanner/ScannerProfileContext';
import { ScannerScreen } from '@/features/scanner/ScannerScreen';
import { initI18n } from '@/lib/i18n';
import type { AuraSupabase } from '@/lib/supabase/client';

import { AuthProvider } from '../AuthContext';
import { AuthScreen, authErrorKey } from '../AuthScreen';

const mockBack = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ navigate: jest.fn(), back: mockBack, canGoBack: () => true, replace: jest.fn() }), useIsFocused: () => true }));

const i18n = initI18n('en');
const metrics = { frame: { x: 0, y: 0, width: 375, height: 812 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };

type Call = { table: string; op: string; args: unknown[] };

/** Stand-in for the Supabase client: auth methods + a chainable query builder that records calls. */
function fakeClient(opts: { session?: object | null; signIn?: object; signUp?: object; tables?: Record<string, unknown> } = {}) {
  const calls: Call[] = [];
  const auth = {
    getSession: jest.fn(async () => ({ data: { session: opts.session ?? null } })),
    onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
    signInWithPassword: jest.fn(async () => opts.signIn ?? { error: null }),
    signUp: jest.fn(async () => opts.signUp ?? { data: { session: {} }, error: null }),
    signOut: jest.fn(async () => ({ error: null })),
  };
  const from = (table: string) => {
    const chain: Record<string, unknown> = {};
    for (const op of ['select', 'insert', 'update', 'eq', 'order', 'limit']) {
      chain[op] = (...args: unknown[]) => {
        calls.push({ table, op, args });
        return chain;
      };
    }
    const res = () => Promise.resolve(opts.tables?.[`${table}`] ?? { data: null, error: null });
    chain.maybeSingle = res;
    chain.single = res;
    chain.then = (ok: (v: unknown) => unknown, ko: (e: unknown) => unknown) => res().then(ok, ko);
    return chain;
  };
  return { client: { auth, from } as unknown as AuraSupabase, auth, calls };
}

function wrap(client: AuraSupabase | null, children: ReactNode) {
  return (
    <I18nextProvider i18n={i18n}>
      <SafeAreaProvider initialMetrics={metrics}>
        <AuthProvider client={client}>
          <ScannerProfileProvider>
            <ToastProvider>{children}</ToastProvider>
          </ScannerProfileProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </I18nextProvider>
  );
}

beforeEach(() => mockBack.mockClear());

describe('auth error messages', () => {
  it('maps Supabase error codes, unknown codes fall back to a generic message', () => {
    expect(authErrorKey('invalid_credentials')).toBe('auth.errors.invalidCredentials');
    expect(authErrorKey('email_not_confirmed')).toBe('auth.errors.notConfirmed');
    expect(authErrorKey('user_already_exists')).toBe('auth.errors.exists');
    expect(authErrorKey('something_new')).toBe('auth.errors.generic');
  });
});

describe('sign-in screen', () => {
  it('validates e-mail and password length before calling Supabase', async () => {
    const { client, auth } = fakeClient();
    await render(wrap(client, <AuthScreen />));
    await fireEvent.changeText(screen.getByTestId('auth-email'), 'not-an-email');
    await fireEvent.press(screen.getByTestId('auth-submit'));
    expect(screen.getByTestId('auth-error')).toHaveTextContent('Enter a valid e-mail address.');
    await fireEvent.changeText(screen.getByTestId('auth-email'), 'julia@example.com');
    await fireEvent.changeText(screen.getByTestId('auth-password'), 'short');
    await fireEvent.press(screen.getByTestId('auth-submit'));
    expect(screen.getByTestId('auth-error')).toHaveTextContent(/at least 8 characters/);
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it('signs in with trimmed e-mail and closes the screen', async () => {
    const { client, auth } = fakeClient();
    await render(wrap(client, <AuthScreen />));
    await fireEvent.changeText(screen.getByTestId('auth-email'), '  julia@example.com ');
    await fireEvent.changeText(screen.getByTestId('auth-password'), 'correct horse');
    await fireEvent.press(screen.getByTestId('auth-submit'));
    expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: 'julia@example.com', password: 'correct horse' });
    expect(mockBack).toHaveBeenCalled();
  });

  it('shows a translated error for wrong credentials', async () => {
    const { client } = fakeClient({ signIn: { error: { code: 'invalid_credentials', message: 'Invalid login credentials' } } });
    await render(wrap(client, <AuthScreen />));
    await fireEvent.changeText(screen.getByTestId('auth-email'), 'julia@example.com');
    await fireEvent.changeText(screen.getByTestId('auth-password'), 'wrong password');
    await fireEvent.press(screen.getByTestId('auth-submit'));
    expect(screen.getByTestId('auth-error')).toHaveTextContent('E-mail or password is not right.');
    expect(mockBack).not.toHaveBeenCalled();
  });

  it('after sign-up without a session asks to confirm the e-mail', async () => {
    const { client, auth } = fakeClient({ signUp: { data: { session: null }, error: null } });
    await render(wrap(client, <AuthScreen />));
    await fireEvent.press(screen.getByTestId('auth-switch'));
    await fireEvent.changeText(screen.getByTestId('auth-email'), 'julia@example.com');
    await fireEvent.changeText(screen.getByTestId('auth-password'), 'correct horse');
    await fireEvent.press(screen.getByTestId('auth-submit'));
    expect(auth.signUp).toHaveBeenCalled();
    expect(screen.getByTestId('auth-info')).toHaveTextContent(/confirmation link to julia@example.com/);
  });

  it('explains when accounts are not configured (offline build)', async () => {
    await render(wrap(null, <AuthScreen />));
    expect(screen.getByTestId('auth-unavailable')).toBeTruthy();
  });
});

describe('scanner with an account', () => {
  const session = { user: { id: 'u1', email: 'julia@example.com' } };
  const emptyRows = {
    skin_profiles: { data: { skin_types: [], allergies: [], preferences: [] }, error: null },
    fabric_profiles: { data: { body_flags: [], allergies: [], preferences: [] }, error: null },
    scans: { data: [], error: null },
  };

  it('uploads the local profile to a fresh account and saves an analysed scan', async () => {
    const { client, calls } = fakeClient({ session, tables: emptyRows });
    await render(wrap(client, <ScannerScreen />));
    await act(async () => {});
    // Fresh account (empty rows): the demo profile set up before signing in is kept and uploaded.
    expect(calls.filter((c) => c.op === 'update').map((c) => c.table)).toEqual(['skin_profiles', 'fabric_profiles']);

    await fireEvent.press(screen.getByTestId('sample-0'));
    await act(async () => {});
    const insert = calls.find((c) => c.table === 'scans' && c.op === 'insert');
    expect(insert?.args[0]).toMatchObject({ mode: 'cosmetics', product_name: 'Luminous Skin Foundation', verdict: 'unsuitable', score: 9 });
    expect(screen.getByTestId('recent-scans')).toBeTruthy();
  });

  it('offers to sign in instead of saving when signed out', async () => {
    const { client, calls } = fakeClient({ session: null });
    await render(wrap(client, <ScannerScreen />));
    await fireEvent.press(screen.getByTestId('sample-0'));
    expect(screen.getByTestId('sign-in-to-save')).toBeTruthy();
    expect(calls.some((c) => c.op === 'insert')).toBe(false);
  });
});
