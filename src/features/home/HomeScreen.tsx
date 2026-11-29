import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Path, LinearGradient as SvgGradient, Stop } from 'react-native-svg';

import { PrimaryButton } from '@/design/Button';
import { Card } from '@/design/Card';
import { BellIcon, BottleIcon, CameraIcon, Chevron, ScanIcon } from '@/design/icons';
import { Screen } from '@/design/Screen';
import { Display, Small, Title } from '@/design/Text';
import { useToast } from '@/design/Toast';
import { colors, fonts, radius, shadow } from '@/design/tokens';
import { DEMO_NAME, greetingKey, LOOK_COLORS, OCCASIONS, type Occasion } from '@/features/demo';

function HeroFigure() {
  return (
    <Svg width={230} height={300} viewBox="0 0 230 300" style={{ position: 'absolute', bottom: 0, alignSelf: 'center' }}>
      <Defs>
        <SvgGradient id="skin" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#cdb8a5" />
          <Stop offset="1" stopColor="#b9a18c" />
        </SvgGradient>
        <SvgGradient id="coat" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#3d2f52" />
          <Stop offset="1" stopColor="#2B203B" />
        </SvgGradient>
      </Defs>
      <Path d="M82 70c0-26 15-44 33-44s33 18 33 44c0 8-2 16-4 22 8 4 12 10 12 10H74s4-6 12-10c-2-6-4-14-4-22z" fill="#5a4636" />
      <Ellipse cx={115} cy={76} rx={27} ry={33} fill="url(#skin)" />
      <Path d="M103 104h24v22h-24z" fill="url(#skin)" />
      <Path d="M40 300c2-70 22-150 75-170 53 20 73 100 75 170z" fill="url(#coat)" />
      <Path d="M115 130l-22 60 22 110 22-110z" fill="#e9e1d6" />
      <Path d="M115 130l-18 6 18 54 18-54z" fill="#d6c3a5" opacity={0.9} />
    </Svg>
  );
}

function LookFigure({ top, bottom }: { top: string; bottom: string }) {
  return (
    <Svg width={108} height={160} viewBox="0 0 108 160">
      <Circle cx={54} cy={20} r={13} fill="#cdb8a5" />
      <Path d="M47 31h14v7H47z" fill="#cdb8a5" />
      <Path d="M24 42Q54 32 84 42L90 94H18Z" fill={top} />
      <Path d="M22 92h64l-6 68H60l-6-44-6 44H28Z" fill={bottom} />
    </Svg>
  );
}

export function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const toast = useToast();
  const [occ, setOcc] = useState<Occasion>('Work');
  const look = LOOK_COLORS[occ];
  const pieces = t(`looks.${occ}.pieces`, { returnObjects: true }) as string[];

  return (
    <Screen>
      <View style={s.brandbar}>
        <Text style={s.logo} accessibilityRole="header">
          AURA
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('home.openScanner')} testID="open-scanner" onPress={() => router.navigate('/scanner')} style={s.round}>
            <ScanIcon />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={t('home.notifications')} style={s.round}>
            <BellIcon />
            <View style={s.bellDot} />
          </Pressable>
        </View>
      </View>

      <Pressable accessibilityRole="button" accessibilityLabel={t('home.portraitA11y')} onPress={() => toast(t('home.portraitSoon'))} style={s.hero}>
        <LinearGradient colors={['#efe7dd', '#e3d6c6', '#d8c8b4']} locations={[0, 0.6, 1]} style={StyleSheet.absoluteFill} />
        <View style={StyleSheet.absoluteFill}>
          <HeroFigure />
        </View>
        <LinearGradient colors={['rgba(43,32,59,0)', 'rgba(43,32,59,0.78)']} style={s.veil} />
        <View style={s.upl}>
          <CameraIcon />
          <Text style={s.uplText}>{t('home.yourPhoto')}</Text>
        </View>
        <View style={s.heroCopy}>
          <Text style={s.heroKicker}>{t('home.heroKicker')}</Text>
          <Display em={t('home.heroLine2')} size={34} style={{ color: colors.white, marginTop: 8 }}>
            {t('home.heroLine1')}
          </Display>
        </View>
      </Pressable>

      <View style={{ marginTop: 28 }}>
        <Small style={{ marginBottom: 6 }}>{t(`home.greeting.${greetingKey(new Date().getHours())}`, { name: DEMO_NAME })}</Small>
        <Display em={t('home.where2')}>{t('home.where1')}</Display>
      </View>

      <View style={s.occGrid} accessibilityLabel={t('home.occasionA11y')}>
        {OCCASIONS.map((o) => {
          const on = o.id === occ;
          return (
            <Pressable key={o.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setOcc(o.id)} style={[s.occ, on && s.occOn]}>
              {/* Occasion icons are the only emoji in the UI: grey until active (spec). */}
              <Text style={[s.occIcon, !on && s.occIconOff]} importantForAccessibility="no">
                {o.icon}
              </Text>
              <Text style={[s.occLabel, on && { color: colors.white }]}>{t(`occasions.${o.id}`)}</Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable accessibilityRole="button" onPress={() => router.navigate('/scanner')} testID="scanner-entry">
        <Card style={s.entry}>
          <LinearGradient colors={colors.deep} style={s.lens}>
            <BottleIcon />
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', rowGap: 4 }}>
              <Title style={{ fontSize: 19 }}>{t('home.scannerTitle')}</Title>
              <Text style={s.newBadge}>{t('home.scannerNew')}</Text>
            </View>
            <Small>{t('home.scannerSub')}</Small>
          </View>
          <Chevron />
        </Card>
      </Pressable>

      <View style={{ marginTop: 30 }}>
        <View style={s.secHead}>
          <Title style={{ fontSize: 20, flexShrink: 1 }}>{t('home.todays')}</Title>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              const i = OCCASIONS.findIndex((o) => o.id === occ);
              setOcc(OCCASIONS[(i + 1) % OCCASIONS.length].id);
            }}
          >
            <Text style={s.more}>{t('home.another')}</Text>
          </Pressable>
        </View>
        <Card style={s.rec}>
          <View style={s.vis}>
            <LinearGradient colors={['#f2ece4', '#e5d9cb']} style={StyleSheet.absoluteFill} />
            <Text style={s.tag}>{t(`occasions.${occ}`)}</Text>
            <View>
              <LookFigure top={look.top} bottom={look.bottom} />
            </View>
          </View>
          <View style={{ flex: 1, gap: 8 }}>
            <Title style={{ fontSize: 22, lineHeight: 24 }}>{t(`looks.${occ}.title`)}</Title>
            {pieces.map((p, i) => (
              <View key={p} style={s.piece}>
                <View style={[s.swatch, { backgroundColor: look.pieces[i] }]} />
                <Text style={s.pieceText}>{p}</Text>
              </View>
            ))}
            <Text style={s.why}>{t(`looks.${occ}.why`)}</Text>
            <Text style={s.extra}>
              <Text style={s.extraLabel}>{t('home.hair')} · </Text>
              {t(`looks.${occ}.hair`)}
            </Text>
            <Text style={s.extra}>
              <Text style={s.extraLabel}>{t('home.makeup')} · </Text>
              {t(`looks.${occ}.makeup`)}
            </Text>
          </View>
        </Card>
      </View>

      <PrimaryButton label={t('home.showMe')} onPress={() => router.navigate('/try-on')} />
    </Screen>
  );
}

const s = StyleSheet.create({
  brandbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logo: { fontFamily: fonts.serif, fontSize: 30, letterSpacing: 10, color: colors.primary },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.glassHi, ...shadow.sm },
  bellDot: { position: 'absolute', top: 11, right: 12, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.secondary, borderWidth: 1.5, borderColor: colors.white },
  hero: { marginTop: 18, height: 330, borderRadius: radius.xl, overflow: 'hidden', ...shadow.md },
  veil: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '60%' },
  upl: {
    position: 'absolute',
    top: 16,
    right: 16,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.72)',
  },
  uplText: { fontFamily: fonts.sansSemiBold, fontSize: 11, letterSpacing: 0.6, color: colors.primary },
  heroCopy: { position: 'absolute', left: 22, right: 22, bottom: 20 },
  heroKicker: { fontFamily: fonts.sansSemiBold, fontSize: 10.5, letterSpacing: 2.7, textTransform: 'uppercase', color: colors.accent },
  occGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 18 },
  occ: {
    flexBasis: '30%',
    flexGrow: 1,
    height: 96,
    borderRadius: radius.md,
    padding: 14,
    justifyContent: 'space-between',
    backgroundColor: colors.glassHi,
    borderWidth: 1,
    borderColor: colors.hair,
    ...shadow.sm,
  },
  occOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  occIcon: { fontSize: 20 },
  occIconOff: { opacity: 0.75, filter: 'grayscale(1) contrast(1.1)' },
  occLabel: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.primary },
  entry: { marginTop: 14, padding: 18, flexDirection: 'row', gap: 16, alignItems: 'center' },
  lens: { width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  newBadge: {
    fontFamily: fonts.sansBold,
    fontSize: 9.5,
    letterSpacing: 1.5,
    color: colors.primary,
    backgroundColor: colors.accent,
    paddingVertical: 4,
    paddingHorizontal: 7,
    borderRadius: 8,
    marginLeft: 6,
    overflow: 'hidden',
    flexShrink: 0,
  },
  secHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 },
  more: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.secondary },
  rec: { flexDirection: 'row', gap: 16, padding: 16 },
  vis: { width: 118, minHeight: 176, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' },
  tag: {
    position: 'absolute',
    top: 9,
    left: 9,
    fontFamily: fonts.sansBold,
    fontSize: 9.5,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    color: colors.primary,
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 9,
    overflow: 'hidden',
    zIndex: 1,
  },
  piece: { flexDirection: 'row', gap: 9, alignItems: 'center' },
  swatch: { width: 12, height: 12, borderRadius: 6, borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' },
  pieceText: { flex: 1, fontFamily: fonts.sans, fontSize: 12.5, color: colors.text },
  why: { marginTop: 4, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.hair, fontFamily: fonts.sans, fontSize: 11.5, lineHeight: 16.5, color: colors.primary },
  extra: { fontFamily: fonts.sans, fontSize: 11.5, lineHeight: 16, color: colors.muted },
  extraLabel: { fontFamily: fonts.sansSemiBold, color: colors.primary },
});
