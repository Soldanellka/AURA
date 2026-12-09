import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { PrimaryButton } from '@/design/Button';
import { Card } from '@/design/Card';
import { Chevron } from '@/design/icons';
import { Screen } from '@/design/Screen';
import { Display, Kicker, Small } from '@/design/Text';
import { colors, fonts, shadow } from '@/design/tokens';

import { useAuth } from './AuthContext';

type Mode = 'signIn' | 'signUp';

const MIN_PASSWORD = 8;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Maps Supabase Auth error codes to our translated messages. */
export function authErrorKey(code: string): string {
  switch (code) {
    case 'invalid_credentials':
      return 'auth.errors.invalidCredentials';
    case 'email_not_confirmed':
      return 'auth.errors.notConfirmed';
    case 'user_already_exists':
    case 'email_exists':
      return 'auth.errors.exists';
    case 'weak_password':
      return 'auth.errors.weakPassword';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'auth.errors.rateLimit';
    default:
      return 'auth.errors.generic';
  }
}

export function AuthScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { signIn, signUp, available } = useAuth();
  const [mode, setMode] = useState<Mode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // Opened from Profile or the scanner there is a screen to return to; opened by URL there is not.
  const close = () => (router.canGoBack() ? router.back() : router.replace('/profile'));

  const submit = async () => {
    setError(null);
    setInfo(null);
    if (!EMAIL.test(email.trim())) return setError(t('auth.errors.email'));
    if (password.length < MIN_PASSWORD) return setError(t('auth.errors.password', { count: MIN_PASSWORD }));
    setBusy(true);
    const res = mode === 'signIn' ? await signIn(email, password) : await signUp(email, password);
    setBusy(false);
    if (!res.ok) return setError(t(authErrorKey(res.error)));
    if (res.needsConfirmation) {
      setMode('signIn');
      return setInfo(t('auth.confirm', { email: email.trim() }));
    }
    close();
  };

  return (
    <Screen>
      <Pressable accessibilityRole="button" onPress={close} style={s.back}>
        <Chevron dir="left" color={colors.primary} />
        <Text style={s.backText}>{t('auth.back')}</Text>
      </Pressable>

      <View style={{ marginTop: 18 }}>
        <Kicker>{t('auth.kicker')}</Kicker>
        <Display em={t(`auth.${mode}.title2`)} style={{ marginTop: 10 }}>
          {t(`auth.${mode}.title1`)}
        </Display>
        <Small style={{ marginTop: 10 }}>{t('auth.why')}</Small>
      </View>

      <Card style={s.card}>
        {!available ? (
          <Small testID="auth-unavailable">{t('auth.unavailable')}</Small>
        ) : (
          <>
            <Text style={s.label}>{t('auth.email')}</Text>
            <TextInput
              testID="auth-email"
              accessibilityLabel={t('auth.email')}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              placeholder="julia@example.com"
              placeholderTextColor={colors.muted}
              style={s.input}
            />
            <Text style={[s.label, { marginTop: 14 }]}>{t('auth.password')}</Text>
            <TextInput
              testID="auth-password"
              accessibilityLabel={t('auth.password')}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
              textContentType={mode === 'signIn' ? 'password' : 'newPassword'}
              onSubmitEditing={submit}
              style={s.input}
            />
            {error ? (
              <Text testID="auth-error" accessibilityRole="alert" style={s.error}>
                {error}
              </Text>
            ) : null}
            {info ? (
              <Text testID="auth-info" accessibilityRole="alert" style={s.info}>
                {info}
              </Text>
            ) : null}
            <PrimaryButton testID="auth-submit" label={t(`auth.${mode}.cta`)} busy={busy} onPress={submit} />
            <Pressable
              accessibilityRole="button"
              testID="auth-switch"
              onPress={() => {
                setMode(mode === 'signIn' ? 'signUp' : 'signIn');
                setError(null);
                setInfo(null);
              }}
              style={{ marginTop: 16, alignSelf: 'center' }}
            >
              <Text style={s.switch}>{t(`auth.${mode}.switch`)}</Text>
            </Pressable>
          </>
        )}
      </Card>

      <Small style={{ marginTop: 16 }}>{t('auth.privacy')}</Small>
    </Screen>
  );
}

const s = StyleSheet.create({
  back: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingLeft: 8,
    paddingRight: 14,
    borderRadius: 20,
    backgroundColor: colors.glassHi,
    ...shadow.sm,
  },
  backText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.primary },
  card: { marginTop: 20, padding: 20 },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: colors.muted, marginBottom: 8 },
  input: {
    height: 52,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.hair,
    backgroundColor: 'rgba(255,255,255,0.75)',
    paddingHorizontal: 16,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.text,
  },
  error: { marginTop: 12, fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.warnText },
  info: { marginTop: 12, fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.secondary },
  switch: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.secondary },
});
