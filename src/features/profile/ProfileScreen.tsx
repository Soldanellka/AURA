import { useIsFocused, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';

import { Card } from '@/design/Card';
import { Chevron } from '@/design/icons';
import { Screen } from '@/design/Screen';
import { Kicker } from '@/design/Text';
import { colors, ease, fonts } from '@/design/tokens';
import { useAuth } from '@/features/auth/AuthContext';
import { FAVOURITE_COLORS, PROFILE_STATS, SPARK } from '@/features/demo';
import type { Language } from '@/lib/i18n';

/** Number that counts up each time the screen opens (prototype runStats). */
function CountUp({ to, style }: { to: number; style: object }) {
  const focused = useIsFocused();
  const p = useSharedValue(0);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!focused) return;
    p.set(0);
    p.set(withTiming(1, { duration: 1200, easing: ease }));
  }, [focused, p]);
  useAnimatedReaction(
    () => Math.round(p.value * to),
    (v, prev) => {
      if (v !== prev) scheduleOnRN(setN, v);
    },
  );
  return <Text style={style}>{n}</Text>;
}

function SparkBar({ h, i }: { h: number; i: number }) {
  const focused = useIsFocused();
  const v = useSharedValue(0);
  useEffect(() => {
    if (!focused) return;
    v.set(0);
    v.set(withDelay(i * 40, withTiming(h, { duration: 1000, easing: ease })));
  }, [focused, h, i, v]);
  const a = useAnimatedStyle(() => ({ height: `${v.value}%` }));
  return <Animated.View style={[s.sparkBar, a]} />;
}

export function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const { available, session, signOut } = useAuth();
  const router = useRouter();
  const lang = i18n.language as Language;

  return (
    <Screen>
      <Kicker>{t('profile.kicker')}</Kicker>

      <View style={s.me}>
        <View style={s.av}>
          <Svg width={76} height={76} style={StyleSheet.absoluteFill}>
            <Defs>
              <SvgGradient id="av" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor={colors.accent} />
                <Stop offset="0.5" stopColor={colors.secondary} />
                <Stop offset="1" stopColor={colors.primary} />
              </SvgGradient>
            </Defs>
            <Circle cx={38} cy={38} r={38} fill="url(#av)" />
          </Svg>
          <View style={s.avInner}>
            <Text style={s.avText}>{t('profile.name').charAt(0)}</Text>
          </View>
        </View>
        <View>
          <Text style={s.name}>{t('profile.name')}</Text>
          <Text style={s.member}>{t('profile.member')}</Text>
        </View>
      </View>

      <View style={s.stats}>
        <Card style={s.stat}>
          <Text style={s.delta}>+{PROFILE_STATS.outfitsDelta}</Text>
          <CountUp to={PROFILE_STATS.outfits} style={s.n} />
          <Text style={s.l}>{t('profile.outfits')}</Text>
        </Card>
        <Card dark style={s.stat}>
          <Text style={[s.delta, { color: colors.accent }]}>{t('profile.thisYear')}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text style={[s.n, { color: colors.white, fontSize: 22 }]}>€</Text>
            <CountUp to={PROFILE_STATS.saved} style={[s.n, { color: colors.white }]} />
          </View>
          <Text style={[s.l, { color: 'rgba(255,255,255,0.65)' }]}>{t('profile.saved')}</Text>
        </Card>
        <Card style={[s.stat, s.wide]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}>
              <CountUp to={PROFILE_STATS.unused} style={s.n} />
              <Text style={s.l}>{t('profile.unused')}</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={() => router.navigate('/wardrobe')}>
              <Text style={s.more}>{t('profile.styleThem')}</Text>
            </Pressable>
          </View>
          <View style={s.spark} importantForAccessibility="no-hide-descendants">
            {SPARK.map((h, i) => (
              <SparkBar key={i} h={h} i={i} />
            ))}
          </View>
        </Card>
        <Card style={[s.stat, s.wide]}>
          <Text style={[s.l, { marginTop: 0 }]}>{t('profile.favColors')}</Text>
          <View style={s.favs}>
            {FAVOURITE_COLORS.map((c) => (
              <View key={c.id} style={{ flex: 1, gap: 8 }}>
                <View style={[s.favSwatch, { backgroundColor: c.color }]} />
                <Text style={s.favText}>{t(`profile.colors.${c.id}`)}</Text>
              </View>
            ))}
          </View>
        </Card>
      </View>

      {available && (
        <Card style={s.menu}>
          {session ? (
            <>
              <View style={s.menuRow}>
                <Text style={[s.menuText, { flex: 1 }]} numberOfLines={1} testID="account-email">
                  {t('account.signedInAs', { email: session.user.email ?? '' })}
                </Text>
              </View>
              <Pressable accessibilityRole="button" testID="sign-out" onPress={() => void signOut()} style={[s.menuRow, s.menuSep]}>
                <Text style={[s.menuText, { color: colors.secondary }]}>{t('account.signOut')}</Text>
              </Pressable>
            </>
          ) : (
            <Pressable accessibilityRole="button" testID="sign-in" onPress={() => router.navigate('/auth')} style={s.menuRow}>
              <Text style={[s.menuText, { color: colors.secondary }]}>{t('account.signIn')}</Text>
              <Chevron />
            </Pressable>
          )}
        </Card>
      )}

      <Card style={s.menu}>
        {(['retake', 'subscription', 'privacy'] as const).map((k) => (
          <Pressable key={k} accessibilityRole="button" style={[s.menuRow, k !== 'retake' && s.menuSep]}>
            <Text style={s.menuText}>{t(`profile.${k}`)}</Text>
            <Chevron />
          </Pressable>
        ))}
        <Pressable
          accessibilityRole="button"
          testID="language"
          style={[s.menuRow, s.menuSep]}
          onPress={() => void i18n.changeLanguage(lang === 'sk' ? 'en' : 'sk')}
        >
          <Text style={s.menuText}>{t('profile.language')}</Text>
          <Text style={[s.menuText, { color: colors.muted }]}>{t('profile.languageValue')}</Text>
        </Pressable>
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  me: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 20 },
  av: { width: 76, height: 76, padding: 2 },
  avInner: { flex: 1, borderRadius: 36, borderWidth: 3, borderColor: colors.bg, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
  avText: { fontFamily: fonts.serif, fontSize: 32, color: colors.primary },
  name: { fontFamily: fonts.serif, fontSize: 30, color: colors.primary },
  member: {
    alignSelf: 'flex-start',
    marginTop: 8,
    fontFamily: fonts.sansBold,
    fontSize: 10.5,
    letterSpacing: 1.7,
    textTransform: 'uppercase',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.primary,
    color: colors.accent,
  },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 24 },
  stat: { width: '48%', flexGrow: 1, paddingTop: 34, paddingBottom: 20, paddingHorizontal: 18 },
  wide: { width: '100%', paddingTop: 20 },
  n: { fontFamily: fonts.serif, fontSize: 44, lineHeight: 46, color: colors.primary, fontVariant: ['tabular-nums'] },
  l: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 8 },
  delta: { position: 'absolute', top: 16, right: 16, fontFamily: fonts.sansBold, fontSize: 10.5, color: colors.secondary },
  more: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.secondary },
  spark: { marginTop: 14, flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 44 },
  sparkBar: { flex: 1, borderTopLeftRadius: 4, borderTopRightRadius: 4, borderBottomLeftRadius: 2, borderBottomRightRadius: 2, backgroundColor: 'rgba(125,91,166,0.55)' },
  favs: { flexDirection: 'row', gap: 10, marginTop: 14 },
  favSwatch: { height: 54, borderRadius: 14 },
  favText: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted },
  menu: { marginTop: 12, paddingVertical: 4, paddingHorizontal: 20 },
  menuRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16 },
  menuSep: { borderTopWidth: 1, borderTopColor: colors.hair },
  menuText: { fontFamily: fonts.sans, fontSize: 14, color: colors.primary },
});

