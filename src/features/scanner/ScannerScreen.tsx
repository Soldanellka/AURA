import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { PrimaryButton } from '@/design/Button';
import { Card } from '@/design/Card';
import { Chip } from '@/design/Chip';
import { Chevron } from '@/design/icons';
import { Screen } from '@/design/Screen';
import { Display, Kicker, Label, Small, Title } from '@/design/Text';
import { useToast } from '@/design/Toast';
import { colors, fonts, radius, shadow } from '@/design/tokens';
import { useAuth } from '@/features/auth/AuthContext';
import { DEMO_UNDERTONE } from '@/features/demo';
import { analyse, parseFabric, PROFILE_OPTIONS, type Mode, type ProfileGroup, type ScanResult } from '@/scanner/engine';

import { RecentScans } from './RecentScans';
import { useScannerProfiles } from './ScannerProfileContext';
import { SAMPLE_TEXTS } from './samples';
import { useScanHistory } from './useScanHistory';
import { VerdictCard } from './VerdictCard';

const MODES: Mode[] = ['cosmetics', 'fabrics'];
const GROUPS: ProfileGroup[] = ['type', 'allergy', 'pref'];

function ScanFrame({ caption, sub, onPress, a11y }: { caption: string; sub: string; onPress: () => void; a11y: string }) {
  const reduced = useReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    if (!reduced) y.set(withRepeat(withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.ease) }), -1, true));
  }, [reduced, y]);
  const line = useAnimatedStyle(() => ({ top: 30 + y.value * 148 }));
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={a11y} onPress={onPress} style={s.scanner}>
      <LinearGradient colors={['#3a2c50', '#16111e']} style={StyleSheet.absoluteFill} />
      <View style={s.frame} pointerEvents="none">
        <View style={[s.corner, { top: 0, left: 0, borderTopWidth: 2, borderLeftWidth: 2, borderTopLeftRadius: 14 }]} />
        <View style={[s.corner, { top: 0, right: 0, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 14 }]} />
        <View style={[s.corner, { bottom: 0, left: 0, borderBottomWidth: 2, borderLeftWidth: 2, borderBottomLeftRadius: 14 }]} />
        <View style={[s.corner, { bottom: 0, right: 0, borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 14 }]} />
      </View>
      <Animated.View pointerEvents="none" style={[s.line, line]}>
        <LinearGradient colors={['transparent', colors.accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <View style={s.cap} pointerEvents="none">
        <Text style={s.capTitle}>{caption}</Text>
        <Text style={s.capSub}>{sub}</Text>
      </View>
    </Pressable>
  );
}

export function ScannerScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const toast = useToast();
  const { profiles, toggle, sync } = useScannerProfiles();
  const { available } = useAuth();

  const [mode, setMode] = useState<Mode>('cosmetics');
  const [text, setText] = useState('');
  const [sample, setSample] = useState<number | null>(null);
  /** Text the current verdict was computed for; null = no verdict shown. */
  const [analysed, setAnalysed] = useState<string | null>(null);
  /** Product name for the shown verdict (sample name, or a saved scan's name). */
  const [productName, setProductName] = useState<string | undefined>(undefined);
  const history = useScanHistory(mode);

  // The verdict follows the profile live, like the prototype (re-analyses on every chip tap).
  const result: ScanResult | null = useMemo(
    () => (analysed === null ? null : analyse(mode, analysed, profiles[mode])),
    [analysed, mode, profiles],
  );

  const switchMode = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    setText('');
    setSample(null);
    setAnalysed(null);
    setProductName(undefined);
  };

  /** Shows the verdict for a label the user chose to analyse, and saves it when signed in. */
  const commit = (value: string, name?: string) => {
    setAnalysed(value);
    setProductName(name);
    void history.save(value, analyse(mode, value, profiles[mode]), name);
  };

  const run = (value: string) => {
    const v = value.trim();
    if (!v) return toast(t(`scanner.emptyInput.${mode}`));
    if (mode === 'fabrics' && parseFabric(v).length === 0) return toast(t('scanner.noFibres'));
    commit(v);
  };

  const sampleNames = t(`scanner.samples.${mode}`, { returnObjects: true }) as string[];

  return (
    <Screen>
      <Pressable accessibilityRole="button" onPress={() => router.navigate('/')} style={s.back}>
        <Chevron dir="left" color={colors.primary} />
        <Text style={s.backText}>{t('common.back')}</Text>
      </Pressable>

      <View style={{ marginTop: 18 }}>
        <Kicker>{t('scanner.kicker')}</Kicker>
        <Display em={t('scanner.title2')} style={{ marginTop: 10 }}>
          {t('scanner.title1')}
        </Display>
      </View>

      <View style={s.seg} accessibilityRole="tablist" accessibilityLabel={t('scanner.modeA11y')}>
        {MODES.map((m) => (
          <Pressable
            key={m}
            accessibilityRole="tab"
            accessibilityState={{ selected: m === mode }}
            testID={`mode-${m}`}
            onPress={() => switchMode(m)}
            style={[s.segBtn, m === mode && s.segOn]}
          >
            <Text style={[s.segText, m === mode && { color: colors.primary }]}>{t(`scanner.modes.${m}`)}</Text>
          </Pressable>
        ))}
      </View>

      <Card style={s.skin}>
        <View style={s.skinHead}>
          <Title style={{ fontSize: 21 }}>{t(`scanner.profileTitle.${mode}`)}</Title>
          <Small>{t('scanner.tapToEdit')}</Small>
        </View>
        {GROUPS.map((g) => (
          <View key={g} style={{ marginTop: 14 }}>
            <Label style={{ marginBottom: 8 }}>{t(`scanner.groups.${mode}.${g}`)}</Label>
            <View style={s.chips}>
              {PROFILE_OPTIONS[mode][g].map((opt) => (
                <Chip
                  key={opt}
                  label={t(`scanner.options.${opt}`)}
                  on={profiles[mode][g].includes(opt)}
                  tone={g === 'allergy' ? 'alert' : 'primary'}
                  onPress={() => toggle(mode, g, opt)}
                />
              ))}
            </View>
          </View>
        ))}
      </Card>

      <ScanFrame
        caption={t(`scanner.scanCaption.${mode}`)}
        sub={t('scanner.scanSub')}
        a11y={t('scanner.scanA11y')}
        onPress={() => toast(t('scanner.scanSoon'))}
      />

      <View>
        <View style={s.or}>
          <View style={s.orLine} />
          <Text style={s.orText}>{t(`scanner.or.${mode}`)}</Text>
          <View style={s.orLine} />
        </View>
        <TextInput
          testID="scanner-input"
          accessibilityLabel={t(`scanner.inputA11y.${mode}`)}
          multiline
          value={text}
          onChangeText={(v) => {
            setText(v);
            setSample(null);
            setProductName(undefined);
          }}
          placeholder={t(`scanner.placeholder.${mode}`)}
          placeholderTextColor={colors.muted}
          style={s.input}
        />
        <View style={s.samples}>
          {SAMPLE_TEXTS[mode].map((sampleText, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              testID={`sample-${i}`}
              onPress={() => {
                setText(sampleText);
                setSample(i);
                commit(sampleText, sampleNames[i]);
              }}
              style={s.sample}
            >
              <Text style={s.sampleText}>{t('scanner.sample', { name: sampleNames[i] })}</Text>
            </Pressable>
          ))}
        </View>
        <PrimaryButton testID="analyse" label={t(`scanner.analyse.${mode}`)} onPress={() => run(text)} style={{ marginTop: 16 }} />
      </View>

      {result ? <VerdictCard result={result} productName={productName ?? (sample !== null ? sampleNames[sample] : undefined)} undertone={DEMO_UNDERTONE} /> : null}

      {available && (result || history.signedIn) ? (
        <View>
          {history.signedIn ? (
            <Text testID="sync-status" style={[s.status, (history.status === 'error' || sync === 'error') && { color: colors.warnText }]}>
              {history.status === 'saving'
                ? t('history.saving')
                : history.status === 'saved'
                  ? t('history.saved')
                  : history.status === 'error'
                    ? t('history.saveFailed')
                    : sync === 'error'
                      ? t('history.syncError')
                      : t('history.synced')}
            </Text>
          ) : (
            <Pressable accessibilityRole="button" testID="sign-in-to-save" onPress={() => router.navigate('/auth')}>
              <Text style={[s.status, { color: colors.secondary }]}>{t('history.signInToSave')}</Text>
            </Pressable>
          )}
          {history.signedIn ? (
            <RecentScans
              scans={history.recent}
              onOpen={(sc) => {
                setText(sc.rawText);
                setSample(null);
                setAnalysed(sc.rawText);
                setProductName(sc.productName ?? undefined);
              }}
            />
          ) : null}
        </View>
      ) : null}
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
  seg: { flexDirection: 'row', marginTop: 20, padding: 4, borderRadius: 24, backgroundColor: 'rgba(43,32,59,0.06)' },
  segBtn: { flex: 1, height: 42, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: colors.white, ...shadow.sm },
  segText: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.muted },
  skin: { paddingVertical: 18, paddingHorizontal: 20, marginTop: 18 },
  skinHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  scanner: { marginTop: 14, height: 210, borderRadius: radius.lg, overflow: 'hidden', ...shadow.md },
  frame: { position: 'absolute', top: 26, bottom: 26, left: 40, right: 40 },
  corner: { position: 'absolute', width: 26, height: 26, borderColor: colors.accent },
  line: { position: 'absolute', left: 46, right: 46, height: 2, shadowColor: colors.accent, shadowOpacity: 0.8, shadowRadius: 12 },
  cap: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 60 },
  capTitle: { fontFamily: fonts.serif, fontSize: 22, color: colors.white, textAlign: 'center' },
  capSub: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  or: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, marginBottom: 10 },
  orLine: { flex: 1, height: 1, backgroundColor: colors.hair },
  orText: { fontFamily: fonts.sansSemiBold, fontSize: 10.5, letterSpacing: 2.1, textTransform: 'uppercase', color: colors.muted },
  input: {
    minHeight: 96,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.hair,
    backgroundColor: 'rgba(255,255,255,0.75)',
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19.5,
    color: colors.text,
    textAlignVertical: 'top',
  },
  samples: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  sample: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 14, backgroundColor: 'rgba(125,91,166,0.08)' },
  sampleText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.secondary },
  status: { marginTop: 14, textAlign: 'center', fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.muted },
});

