import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Card } from '@/design/Card';
import { Screen } from '@/design/Screen';
import { Display, Kicker, Label, Small, Title } from '@/design/Text';
import { colors, ease, fonts, radius, shadow } from '@/design/tokens';
import { AVOID_COLORS, FASHION_DNA, SHADES } from '@/features/demo';

function DnaBar({ pct }: { pct: number }) {
  const focused = useIsFocused();
  const w = useSharedValue(0);
  useEffect(() => {
    if (!focused) return;
    w.set(0);
    w.set(withTiming(pct, { duration: 1400, easing: ease }));
  }, [focused, pct, w]);
  const a = useAnimatedStyle(() => ({ width: `${w.value}%` }));
  return (
    <View style={s.bar}>
      <Animated.View style={[s.barFill, a]}>
        <LinearGradient colors={[colors.primary, colors.secondary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  );
}

function Fact({ k, v, d }: { k: string; v: string; d: string }) {
  return (
    <Card style={s.fact}>
      <Label>{k}</Label>
      <Text style={s.factV}>{v}</Text>
      <Text style={s.factD}>{d}</Text>
    </Card>
  );
}

export function AuraScreen() {
  const { t } = useTranslation();
  const [shade, setShade] = useState<string | null>(null);
  const chips = t('aura.chips', { returnObjects: true }) as string[];
  const cuts = t('aura.cuts', { returnObjects: true }) as string[];
  const picked = SHADES.find((x) => x.id === shade);

  return (
    <Screen>
      <View>
        <Kicker>{t('aura.kicker')}</Kicker>
        <Display em={t('aura.title2')} style={{ marginTop: 10 }}>
          {t('aura.title1')}
        </Display>
      </View>

      <View style={s.season}>
        <LinearGradient colors={colors.deep} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={['rgba(125,91,166,0.85)', 'rgba(125,91,166,0)']} start={{ x: 1, y: 0 }} end={{ x: 0.3, y: 0.7 }} style={StyleSheet.absoluteFill} />
        <Kicker color={colors.accent}>{t('aura.seasonKicker')}</Kicker>
        <Display size={46} style={{ color: colors.white, marginTop: 10 }}>
          {t('aura.season1')}
        </Display>
        <Text style={[s.seasonEm]}>{t('aura.season2')}</Text>
        <Text style={s.seasonText}>{t('aura.seasonText')}</Text>
        <View style={s.seasonChips}>
          {chips.map((c) => (
            <Text key={c} style={s.seasonChip}>
              {c}
            </Text>
          ))}
        </View>
      </View>

      <View style={s.duo}>
        <Fact k={t('aura.bodyShape')} v={t('aura.bodyShapeValue')} d={t('aura.bodyShapeText')} />
        <Fact k={t('aura.face')} v={t('aura.faceValue')} d={t('aura.faceText')} />
      </View>
      <Card style={[s.fact, { marginTop: 10 }]}>
        <Label>{t('aura.style')}</Label>
        <Text style={s.factV}>{t('aura.styleValue')}</Text>
        <Text style={s.factD}>{t('aura.styleText')}</Text>
      </Card>

      <View style={{ marginTop: 30 }}>
        <View style={s.secHead}>
          <Title>{t('aura.bestColors')}</Title>
          <Text style={s.more}>{t('aura.shadesCount', { count: SHADES.length })}</Text>
        </View>
        <Card style={{ padding: 20 }}>
          <View style={s.sws}>
            {SHADES.map((x) => {
              const on = x.id === shade;
              return (
                <Pressable key={x.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setShade(x.id)} style={s.sw}>
                  <View style={[s.swDot, { backgroundColor: x.color }, on && { transform: [{ translateY: -5 }, { scale: 1.06 }] }]} />
                  <Text style={[s.swName, on && { color: colors.primary }]}>{t(`aura.shades.${x.id}.name`)}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={s.swInfo}>
            {picked ? (
              <>
                <Text style={{ fontFamily: fonts.sansSemiBold }}>{t(`aura.shades.${picked.id}.name`)}</Text>
                <Text style={{ color: colors.muted }}>
                  {' '}
                  · {picked.color} · {t(`aura.shades.${picked.id}.tip`)}
                </Text>
              </>
            ) : (
              t('aura.tapShade')
            )}
          </Text>
        </Card>
        <Card style={s.avoid}>
          <View style={{ flexDirection: 'row' }}>
            {AVOID_COLORS.map((c, i) => (
              <View key={c} style={[s.avoidDot, { backgroundColor: c, marginLeft: i ? -9 : 0 }]}>
                <View style={s.strike} />
              </View>
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <Kicker color={colors.muted}>{t('aura.avoidKicker')}</Kicker>
            <Small color={colors.primary} style={{ marginTop: 4 }}>
              {t('aura.avoidText')}
            </Small>
          </View>
        </Card>
      </View>

      <View style={{ marginTop: 30 }}>
        <Title style={{ marginBottom: 14 }}>{t('aura.bestCuts')}</Title>
        <View style={s.cuts}>
          {cuts.map((c) => (
            <Text key={c} style={s.cut}>
              {c}
            </Text>
          ))}
        </View>
      </View>

      <Card style={s.beauty}>
        <Title style={{ fontSize: 21 }}>{t('aura.beauty')}</Title>
        {(
          [
            ['undertone', 'undertoneValue'],
            ['lips', 'lipsValue'],
            ['eyes', 'eyesValue'],
            ['hairCuts', 'hairCutsValue'],
          ] as const
        ).map(([k, v]) => (
          <View key={k} style={s.beautyRow}>
            <Label>{t(`aura.${k}`)}</Label>
            <Text style={s.beautyValue}>{t(`aura.${v}`)}</Text>
          </View>
        ))}
      </Card>

      <Card style={s.dna}>
        <Kicker>{t('aura.dnaKicker')}</Kicker>
        <Display em={t('aura.dna2')} size={26} style={{ marginTop: 8 }}>
          {t('aura.dna1')}
        </Display>
        <View style={{ gap: 14, marginTop: 18 }}>
          {FASHION_DNA.map((d) => (
            <View key={d.id}>
              <View style={s.dnaLabel}>
                <Text style={s.dnaName}>{t(`aura.styles.${d.id}`)}</Text>
                <Text style={s.dnaPct}>{d.pct}%</Text>
              </View>
              <DnaBar pct={d.pct} />
            </View>
          ))}
        </View>
        <View style={s.code}>
          <Small>{t('aura.dnaCode')}</Small>
          <Text style={s.codeText}>CL · MN · RO</Text>
        </View>
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  season: { marginTop: 20, borderRadius: radius.xl, paddingTop: 26, paddingHorizontal: 24, paddingBottom: 24, overflow: 'hidden', ...shadow.md },
  seasonEm: { fontFamily: fonts.serifItalic, fontSize: 46, lineHeight: 48, color: colors.white },
  seasonText: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 21, color: 'rgba(255,255,255,0.82)', marginTop: 12, maxWidth: 270 },
  seasonChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 18 },
  seasonChip: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.accent,
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(214,195,165,0.45)',
  },
  duo: { flexDirection: 'row', gap: 10, marginTop: 10 },
  fact: { flex: 1, padding: 18 },
  factV: { fontFamily: fonts.serif, fontSize: 24, color: colors.primary, marginTop: 6 },
  factD: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17.5, color: colors.muted, marginTop: 6 },
  secHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 },
  more: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.secondary },
  sws: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  sw: { width: '25%', alignItems: 'center', gap: 8 },
  swDot: { width: 58, height: 58, borderRadius: 29, borderWidth: 3, borderColor: 'rgba(255,255,255,0.55)', ...shadow.sm },
  swName: { fontFamily: fonts.sansSemiBold, fontSize: 10.5, lineHeight: 13, color: colors.muted, textAlign: 'center' },
  swInfo: { marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.hair, fontFamily: fonts.sans, fontSize: 12.5, color: colors.primary, minHeight: 20 },
  avoid: { flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 16, paddingHorizontal: 20, marginTop: 10 },
  avoidDot: { width: 34, height: 34, borderRadius: 17, borderWidth: 3, borderColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  strike: { width: 1.5, height: 22, backgroundColor: 'rgba(255,255,255,0.9)', transform: [{ rotate: '45deg' }] },
  cuts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cut: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: colors.glassHi,
    borderWidth: 1,
    borderColor: colors.hair,
    color: colors.primary,
  },
  beauty: { marginTop: 30, padding: 20 },
  beautyRow: { marginTop: 14, gap: 4 },
  beautyValue: { fontFamily: fonts.sans, fontSize: 13.5, color: colors.primary },
  dna: { marginTop: 30, padding: 22 },
  dnaLabel: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 7 },
  dnaName: { fontFamily: fonts.sans, fontSize: 12.5, color: colors.primary },
  dnaPct: { fontFamily: fonts.sans, fontSize: 12.5, color: colors.muted, fontVariant: ['tabular-nums'] },
  bar: { height: 5, borderRadius: 3, backgroundColor: 'rgba(43,32,59,0.07)', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3, overflow: 'hidden' },
  code: { marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.hair, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  codeText: { fontFamily: fonts.serif, fontSize: 18, letterSpacing: 3.6, color: colors.primary },
});
