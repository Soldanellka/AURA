import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedReaction, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Circle, Defs, Ellipse, Path, LinearGradient as SvgGradient, Stop } from 'react-native-svg';

import { PrimaryButton } from '@/design/Button';
import { Card } from '@/design/Card';
import { Screen } from '@/design/Screen';
import { Display, Kicker, Small, Title } from '@/design/Text';
import { useToast } from '@/design/Toast';
import { colors, ease, fonts, shadow } from '@/design/tokens';
import { TRY_ON_SCORE } from '@/features/demo';

const ACircle = Animated.createAnimatedComponent(Circle);
const C = 2 * Math.PI * 42;

/** Match ring that fills to the score whenever the screen is opened (prototype runScore). */
function ScoreRing({ score }: { score: number }) {
  const { t } = useTranslation();
  const focused = useIsFocused();
  const p = useSharedValue(0);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!focused) return;
    p.set(0);
    p.set(withTiming(score / 100, { duration: 1600, easing: ease }));
  }, [focused, p, score]);
  useAnimatedReaction(
    () => Math.round(p.value * 100),
    (v, prev) => {
      if (v !== prev) scheduleOnRN(setShown, v);
    },
  );
  const props = useAnimatedProps(() => ({ strokeDashoffset: C * (1 - p.value) }));
  return (
    <View style={s.ring} accessibilityLabel={`${score}% ${t('common.match')}`}>
      <Svg width={96} height={96} viewBox="0 0 96 96" style={{ transform: [{ rotate: '-90deg' }] }}>
        <Defs>
          <SvgGradient id="rg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#D6C3A5" />
            <Stop offset="0.5" stopColor="#7D5BA6" />
            <Stop offset="1" stopColor="#2B203B" />
          </SvgGradient>
        </Defs>
        <Circle cx={48} cy={48} r={42} stroke="rgba(43,32,59,0.08)" strokeWidth={6} fill="none" />
        <ACircle cx={48} cy={48} r={42} stroke="url(#rg)" strokeWidth={6} strokeLinecap="round" fill="none" strokeDasharray={C} animatedProps={props} />
      </Svg>
      <View style={s.ringValue}>
        <Text style={s.ringNum}>{shown}%</Text>
        <Text style={s.ringLabel}>{t('common.match')}</Text>
      </View>
    </View>
  );
}

export function TryOnScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const good = t('tryOn.good', { returnObjects: true }) as string[];
  const warn = t('tryOn.warn', { returnObjects: true }) as string[];

  return (
    <Screen>
      <View>
        <Kicker>{t('tryOn.kicker')}</Kicker>
        <Display em={t('tryOn.title2')} style={{ marginTop: 10 }}>
          {t('tryOn.title1')}
        </Display>
      </View>

      <View style={s.vs}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('tryOn.upload')} onPress={() => toast(t('tryOn.soon'))} style={s.panel}>
          <LinearGradient colors={['#ecebee', '#d9d6de']} style={StyleSheet.absoluteFill} />
          <Svg width={120} height={270} viewBox="0 0 120 270" style={s.fig}>
            <Ellipse cx={60} cy={34} rx={15} ry={18} fill="#cfc2b6" />
            <Path d="M54 50h12v12H54z" fill="#cfc2b6" />
            <Path d="M34 66Q60 56 86 66L92 130Q60 142 28 130Z" fill="#8a7a99" />
            <Path d="M28 130Q60 142 92 130L100 270H20Z" fill="#7b6a8c" />
            <Path d="M52 270V200M68 270V200" stroke="#cfc2b6" strokeWidth={7} />
          </Svg>
          <Text style={s.lab}>{t('tryOn.store')}</Text>
          <Text style={s.drop}>{t('tryOn.upload')}</Text>
        </Pressable>
        <View style={s.panel}>
          <LinearGradient colors={['#efe6db', '#dccbb7']} style={StyleSheet.absoluteFill} />
          <Svg width={150} height={270} viewBox="0 0 150 270" style={s.fig}>
            <Path d="M50 52c0-22 11-36 25-36s25 14 25 36c0 6-1 12-3 16 6 3 9 7 9 7H44s3-4 9-7c-2-4-3-10-3-16z" fill="#5a4636" />
            <Ellipse cx={75} cy={52} rx={19} ry={23} fill="#c9b29d" />
            <Path d="M67 72h16v14H67z" fill="#c9b29d" />
            <Path d="M30 92Q75 78 120 92L124 140Q75 154 26 140Z" fill="#33406b" />
            <Path d="M26 140Q75 154 124 140L136 270H14Z" fill="#2c3860" />
            <Path d="M75 92l-12 6 12 22 12-22z" fill="#c9b29d" />
          </Svg>
          <Text style={[s.lab, s.labYou]}>{t('tryOn.you')}</Text>
        </View>
        <View style={s.vsDot} pointerEvents="none">
          <Text style={s.vsText}>{t('tryOn.vs')}</Text>
        </View>
      </View>

      <Card style={s.result}>
        <View style={{ flexDirection: 'row', gap: 18, alignItems: 'center' }}>
          <ScoreRing score={TRY_ON_SCORE} />
          <View style={{ flex: 1 }}>
            <Kicker>{t('tryOn.item')}</Kicker>
            <Title style={{ fontSize: 24, lineHeight: 26, marginTop: 6 }}>{t('tryOn.headline')}</Title>
            <Small style={{ marginTop: 6 }}>{t('tryOn.sub')}</Small>
          </View>
        </View>
        <View style={s.list}>
          {good.map((g) => (
            <View key={g} style={s.li}>
              <View style={[s.ic, s.icOk]}>
                <Text style={[s.icText, { color: colors.secondary }]}>✓</Text>
              </View>
              <Text style={s.liText}>{g}</Text>
            </View>
          ))}
          <Text style={s.hd}>{t('tryOn.notes')}</Text>
          {warn.map((w) => (
            <View key={w} style={s.li}>
              <View style={[s.ic, s.icWarn]}>
                <Text style={[s.icText, { color: colors.warnText }]}>!</Text>
              </View>
              <Text style={s.liText}>{w}</Text>
            </View>
          ))}
        </View>
      </Card>

      <PrimaryButton label={t('tryOn.generate')} onPress={() => toast(t('tryOn.soon'))} />
    </Screen>
  );
}

const s = StyleSheet.create({
  vs: { flexDirection: 'row', gap: 10, marginTop: 22 },
  panel: { flex: 1, height: 290, borderRadius: 24, overflow: 'hidden', ...shadow.md },
  fig: { position: 'absolute', bottom: 0, alignSelf: 'center' },
  lab: {
    position: 'absolute',
    left: 12,
    top: 12,
    fontFamily: fonts.sansBold,
    fontSize: 9.5,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.primary,
    backgroundColor: 'rgba(255,255,255,0.78)',
    paddingVertical: 6,
    paddingHorizontal: 9,
    borderRadius: 10,
    overflow: 'hidden',
  },
  labYou: { backgroundColor: colors.primary, color: colors.accent },
  drop: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    textAlign: 'center',
    padding: 9,
    borderRadius: 14,
    overflow: 'hidden',
    color: colors.primary,
    backgroundColor: 'rgba(255,255,255,0.75)',
  },
  vsDot: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 46,
    height: 46,
    marginLeft: -23,
    marginTop: -23,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
    borderWidth: 5,
    borderColor: 'rgba(248,246,243,0.6)',
    ...shadow.md,
  },
  vsText: { fontFamily: fonts.serifItalic, fontSize: 17, color: colors.primary },
  result: { marginTop: 14, padding: 20 },
  ring: { width: 96, height: 96 },
  ringValue: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  ringNum: { fontFamily: fonts.serif, fontSize: 30, color: colors.primary },
  ringLabel: { fontFamily: fonts.sans, fontSize: 9, letterSpacing: 1.8, textTransform: 'uppercase', color: colors.muted, marginTop: 2 },
  list: { marginTop: 16, borderTopWidth: 1, borderTopColor: colors.hair },
  li: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.hair },
  liText: { flex: 1, fontFamily: fonts.sans, fontSize: 14, color: colors.primary },
  hd: { fontFamily: fonts.sansSemiBold, fontSize: 10.5, letterSpacing: 2.1, textTransform: 'uppercase', color: colors.muted, paddingTop: 16, paddingBottom: 4 },
  ic: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  icOk: { backgroundColor: 'rgba(125,91,166,0.12)' },
  icWarn: { backgroundColor: 'rgba(214,195,165,0.35)' },
  icText: { fontFamily: fonts.sansBold, fontSize: 12 },
});

