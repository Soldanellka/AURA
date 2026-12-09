import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/design/Card';
import { Title } from '@/design/Text';
import { colors, fonts } from '@/design/tokens';
import type { SavedScan } from '@/lib/supabase/repo';

const BADGE = {
  suitable: { bg: 'rgba(125,91,166,0.12)', fg: colors.secondary },
  caution: { bg: 'rgba(214,195,165,0.4)', fg: colors.midText },
  unsuitable: { bg: colors.primary, fg: colors.accent },
} as const;

/** The signed-in user's latest saved scans; tapping one shows its verdict again. */
export function RecentScans({ scans, onOpen }: { scans: SavedScan[]; onOpen: (scan: SavedScan) => void }) {
  const { t, i18n } = useTranslation();
  const date = new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'short' });

  return (
    <Card style={s.card} testID="recent-scans">
      <Title style={{ fontSize: 21 }}>{t('history.title')}</Title>
      {scans.length === 0 ? (
        <Text style={s.empty}>{t('history.empty')}</Text>
      ) : (
        scans.map((sc, i) => {
          const b = BADGE[sc.verdict];
          return (
            <Pressable
              key={sc.id}
              accessibilityRole="button"
              accessibilityLabel={`${sc.productName ?? sc.rawText}, ${sc.score} / 100, ${t(`scanner.verdict.${sc.verdict}`)}`}
              onPress={() => onOpen(sc)}
              style={[s.row, i > 0 && s.sep]}
            >
              <View style={[s.badge, { backgroundColor: b.bg }]}>
                <Text style={[s.score, { color: b.fg }]}>{sc.score}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.name} numberOfLines={1}>
                  {sc.productName ?? sc.rawText}
                </Text>
                <Text style={s.meta} numberOfLines={1}>
                  {t(`scanner.verdict.${sc.verdict}`)} · {date.format(new Date(sc.createdAt))}
                </Text>
              </View>
            </Pressable>
          );
        })
      )}
    </Card>
  );
}

const s = StyleSheet.create({
  card: { marginTop: 20, padding: 20 },
  empty: { fontFamily: fonts.sans, fontSize: 13, color: colors.muted, marginTop: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  sep: { borderTopWidth: 1, borderTopColor: colors.hair },
  badge: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  score: { fontFamily: fonts.serif, fontSize: 18 },
  name: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.primary },
  meta: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 2 },
});
