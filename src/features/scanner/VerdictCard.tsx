import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/design/Card';
import { Title } from '@/design/Text';
import { colors, fonts, radius } from '@/design/tokens';
import type { Kind, ScanResult, Undertone } from '@/scanner/engine';

import { FIBRE_COLORS } from './fibreColors';
import { fibreName, reasonText, subjectLabel } from './format';

const BADGE = {
  suitable: { bg: 'rgba(125,91,166,0.12)', fg: colors.secondary },
  caution: { bg: 'rgba(214,195,165,0.4)', fg: colors.midText },
  unsuitable: { bg: colors.primary, fg: colors.accent },
} as const;

const ICON: Record<Kind, { char: string; bg: string; fg: string }> = {
  bad: { char: '✕', bg: colors.primary, fg: colors.accent },
  warn: { char: '!', bg: 'rgba(214,195,165,0.35)', fg: colors.warnText },
  good: { char: '✓', bg: 'rgba(125,91,166,0.12)', fg: colors.secondary },
};

const SHADE_CHIPS = ['#EAD3C6', '#E0C3B2', '#D3B19C'];

export function VerdictCard({ result, productName, undertone }: { result: ScanResult; productName?: string; undertone: Undertone }) {
  const { t } = useTranslation();
  const { mode } = result;
  const groups: Kind[] = ['bad', 'warn', 'good'];
  const by = (k: Kind) => result.results.filter((r) => r.kind === k);
  const bad = by('bad').length;
  const warn = by('warn').length;
  const suffix = mode === 'cosmetics' ? 'Cosmetics' : 'Fabrics';
  const summary = bad
    ? t(`scanner.summary.bad${suffix}`, { count: bad })
    : warn
      ? t('scanner.summary.warn', { count: warn })
      : t(`scanner.summary.none${suffix}`);
  const badge = BADGE[result.verdict];

  return (
    <Card style={s.card} testID="verdict">
      <View style={s.head}>
        <View style={[s.badge, { backgroundColor: badge.bg }]}>
          <Text style={[s.score, { color: badge.fg }]} testID="verdict-score">
            {result.score}
          </Text>
          <Text style={[s.outOf, { color: badge.fg }]}>{t('scanner.outOf')}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.kicker}>{productName ?? t(`scanner.product.${mode}`)}</Text>
          <Title style={s.verdict} testID="verdict-label">
            {t(`scanner.verdict.${result.verdict}`)}
          </Title>
          <Text style={s.sub}>{summary}</Text>
        </View>
      </View>

      {mode === 'fabrics' && result.fibres && result.fibres.length > 0 && (
        <View>
          <View style={s.comp} accessible={false}>
            {result.fibres.map((f) => (
              <View key={f.id} style={{ flex: f.pct, backgroundColor: FIBRE_COLORS[f.id] ?? colors.accent }} />
            ))}
          </View>
          <View style={s.legend}>
            {result.fibres.map((f) => (
              <View key={f.id} style={s.legendItem}>
                <View style={[s.dot, { backgroundColor: FIBRE_COLORS[f.id] ?? colors.accent }]} />
                <Text style={s.legendText}>{t('scanner.fibreLabel', { pct: Math.round(f.pct), name: fibreName(t, f.id) })}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={{ marginTop: 14 }}>
        {groups.map((k) => {
          const lines = by(k);
          if (!lines.length) return null;
          return (
            <View key={k}>
              <Text style={s.hd}>{t(`scanner.sections.${k}`)}</Text>
              {lines.map((r, i) => (
                <View key={`${r.ruleId}-${i}`} style={s.row}>
                  <View style={[s.ic, { backgroundColor: ICON[k].bg }]}>
                    <Text style={[s.icText, { color: ICON[k].fg }]}>{ICON[k].char}</Text>
                  </View>
                  <Text style={s.rowText}>
                    <Text style={s.rowName}>{subjectLabel(t, mode, r.subject)}</Text>
                    <Text style={s.rowWhy}> — {reasonText(t, mode, r)}</Text>
                  </Text>
                </View>
              ))}
            </View>
          );
        })}
        {result.results.length === 0 && (
          <View>
            <Text style={s.hd}>{t('scanner.sections.none')}</Text>
            <View style={s.row}>
              <View style={[s.ic, { backgroundColor: ICON.good.bg }]}>
                <Text style={[s.icText, { color: ICON.good.fg }]}>✓</Text>
              </View>
              <Text style={s.rowText}>{t('scanner.noConflicts')}</Text>
            </View>
          </View>
        )}
      </View>

      {mode === 'cosmetics' && (
        <View style={s.shade}>
          <View style={{ flexDirection: 'row' }}>
            {SHADE_CHIPS.map((c, i) => (
              <View key={c} style={[s.shadeChip, { backgroundColor: c, marginLeft: i ? -6 : 0 }]} />
            ))}
          </View>
          <Text style={s.shadeText}>
            {t(`scanner.shade.${undertone}.pre`)}
            <Text style={{ fontFamily: fonts.sansBold }}>{t(`scanner.shade.${undertone}.bold`)}</Text>
            {t(`scanner.shade.${undertone}.post`)}
          </Text>
        </View>
      )}

      <Text style={s.note}>{t('scanner.note')}</Text>
    </Card>
  );
}

const s = StyleSheet.create({
  card: { marginTop: 20, padding: 22 },
  head: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  badge: { width: 72, height: 72, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  score: { fontFamily: fonts.serif, fontSize: 28, lineHeight: 30 },
  outOf: { fontFamily: fonts.sansBold, fontSize: 8.5, letterSpacing: 1.4, textTransform: 'uppercase', marginTop: 2 },
  kicker: { fontFamily: fonts.sansSemiBold, fontSize: 10.5, letterSpacing: 2.7, textTransform: 'uppercase', color: colors.secondary },
  verdict: { fontSize: 24, lineHeight: 26, marginTop: 6 },
  sub: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, marginTop: 4 },
  comp: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', marginTop: 16, gap: 2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 6, marginTop: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontFamily: fonts.sans, fontSize: 11.5, color: colors.muted },
  hd: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10.5,
    letterSpacing: 2.1,
    textTransform: 'uppercase',
    color: colors.muted,
    paddingTop: 14,
    paddingBottom: 6,
    borderTopWidth: 1,
    borderTopColor: colors.hair,
  },
  row: { flexDirection: 'row', gap: 12, paddingVertical: 9 },
  ic: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  icText: { fontFamily: fonts.sansBold, fontSize: 12 },
  rowText: { flex: 1, fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.primary },
  rowName: { fontFamily: fonts.sansSemiBold },
  rowWhy: { color: colors.muted },
  shade: { marginTop: 12, padding: 14, borderRadius: 18, backgroundColor: 'rgba(214,195,165,0.22)', flexDirection: 'row', gap: 12, alignItems: 'center' },
  shadeChip: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.white },
  shadeText: { flex: 1, fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 19, color: colors.primary },
  note: { fontFamily: fonts.sans, fontSize: 11, lineHeight: 16.5, color: colors.muted, marginTop: 14 },
});
