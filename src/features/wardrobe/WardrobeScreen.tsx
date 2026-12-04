import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Chip } from '@/design/Chip';
import { CameraIcon, GalleryIcon, HeartIcon, LinkIcon, PlusIcon, ReceiptIcon } from '@/design/icons';
import { Screen } from '@/design/Screen';
import { Display, Kicker, Small, Title } from '@/design/Text';
import { useToast } from '@/design/Toast';
import { colors, fonts, shadow, TAB_BAR_SPACE } from '@/design/tokens';
import { CATEGORIES, WARDROBE, type Category } from '@/features/demo';

function Shape({ category, fill }: { category: Category; fill: string }) {
  return (
    <Svg width={100} height={100} viewBox="0 0 100 100">
      {category === 'Jackets' && (
        <>
          <Path d="M30 14l14-6 6 8 6-8 14 6 10 28-12 4v40H32V48l-12-4z" fill={fill} />
          <Path d="M50 16v70" stroke="rgba(255,255,255,.4)" strokeWidth={1.4} />
          <Circle cx={50} cy={50} r={1.8} fill="rgba(255,255,255,.5)" />
          <Circle cx={50} cy={62} r={1.8} fill="rgba(255,255,255,.5)" />
        </>
      )}
      {category === 'Shoes' && (
        <>
          <Path d="M12 62c0-12 6-20 12-24l10 14c8 6 22 8 34 10 10 2 18 6 18 12v6H12z" fill={fill} />
          <Path d="M12 74h74" stroke="rgba(0,0,0,.18)" strokeWidth={3} />
        </>
      )}
      {category === 'Dresses' && (
        <>
          <Path d="M40 8h20l-2 14 6 10-4 10 18 48H18l18-48-4-10 6-10z" fill={fill} />
          <Path d="M34 42h32" stroke="rgba(255,255,255,.35)" strokeWidth={2} />
        </>
      )}
      {category === 'Pants' && (
        <>
          <Path d="M30 8h40l6 84H56L50 36l-6 56H24z" fill={fill} />
          <Path d="M30 18h40" stroke="rgba(255,255,255,.4)" strokeWidth={1.4} />
        </>
      )}
      {category === 'Accessories' && (
        <>
          <Path d="M28 40h44l6 44H22z" fill={fill} />
          <Path d="M38 40c0-14 24-14 24 0" fill="none" stroke={fill} strokeWidth={4} />
          <Rect x={44} y={52} width={12} height={6} rx={2} fill="#D6C3A5" />
        </>
      )}
    </Svg>
  );
}

export function WardrobeScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('All');
  const [favs, setFavs] = useState<Set<string>>(new Set());
  const [sheet, setSheet] = useState(false);
  const list = WARDROBE.filter((i) => cat === 'All' || i.category === cat);

  const fab = (
    <Pressable accessibilityRole="button" accessibilityLabel={t('wardrobe.add')} onPress={() => setSheet(true)} style={[s.fab, { bottom: TAB_BAR_SPACE - 12 + insets.bottom }]}>
      <LinearGradient colors={colors.button} style={[StyleSheet.absoluteFill, { borderRadius: 31 }]} />
      <View>
        <PlusIcon />
      </View>
    </Pressable>
  );

  const add = () => {
    setSheet(false);
    toast(t('wardrobe.addSoon'));
  };

  return (
    <>
      <Screen footer={fab}>
        <View>
          <Kicker>{t('wardrobe.kicker')}</Kicker>
          <Display em={t('wardrobe.title2')} style={{ marginTop: 10 }}>
            {t('wardrobe.title1')}
          </Display>
          <Small style={{ marginTop: 8 }}>{t('wardrobe.count', { count: list.length, outfits: 96 })}</Small>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.cats} contentContainerStyle={s.catsInner} accessibilityLabel={t('wardrobe.categoryA11y')}>
          {CATEGORIES.map((c) => (
            <Chip key={c} size="md" label={t(`wardrobe.cats.${c}`)} on={c === cat} onPress={() => setCat(c)} />
          ))}
        </ScrollView>

        <View style={s.grid}>
          {list.map((item) => {
            const fav = favs.has(item.name);
            return (
              <View key={item.name} style={s.item}>
                <View style={[s.ph, { backgroundColor: item.bg }]}>
                  <Shape category={item.category} fill={item.color} />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: fav }}
                    accessibilityLabel={t('wardrobe.favourite', { name: item.name })}
                    onPress={() =>
                      setFavs((f) => {
                        const n = new Set(f);
                        if (n.has(item.name)) n.delete(item.name);
                        else n.add(item.name);
                        return n;
                      })
                    }
                    style={s.fav}
                  >
                    <HeartIcon filled={fav} color={fav ? colors.secondary : colors.primary} />
                  </Pressable>
                  {item.unused && <Text style={s.worn}>{t('wardrobe.unused90')}</Text>}
                </View>
                <View style={s.meta}>
                  <Text style={s.name}>{item.name}</Text>
                  <Text style={s.sub}>
                    {t(`wardrobe.kind.${item.category}`)} · {item.unused ? t('wardrobe.unusedShort') : t('wardrobe.worn', { count: item.worn })}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </Screen>

      <Modal visible={sheet} transparent animationType="slide" onRequestClose={() => setSheet(false)}>
        <Pressable style={s.scrim} onPress={() => setSheet(false)} accessibilityRole="button" />
        <View style={[s.sheet, { paddingBottom: 44 + insets.bottom }]}>
          <View style={s.grab} />
          <Title>{t('wardrobe.addTitle')}</Title>
          <Small style={{ marginTop: 6 }}>{t('wardrobe.addSub')}</Small>
          <View style={s.opts}>
            {(
              [
                ['addPhoto', <CameraIcon key="c" size={24} color={colors.secondary} />],
                ['addGallery', <GalleryIcon key="g" />],
                ['addLink', <LinkIcon key="l" />],
                ['addReceipts', <ReceiptIcon key="r" />],
              ] as const
            ).map(([k, icon]) => (
              <Pressable key={k} accessibilityRole="button" onPress={add} style={s.opt}>
                {icon}
                <Text style={s.optText}>{t(`wardrobe.${k}`)}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  cats: { marginTop: 20, marginHorizontal: -24 },
  catsInner: { paddingHorizontal: 24, gap: 8, paddingVertical: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12, marginTop: 16 },
  item: { width: '48.2%', borderRadius: 24, overflow: 'hidden', backgroundColor: colors.white, ...shadow.sm },
  ph: { height: 168, alignItems: 'center', justifyContent: 'center' },
  fav: { position: 'absolute', top: 10, right: 10, width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.8)' },
  worn: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    fontFamily: fonts.sansBold,
    fontSize: 9.5,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 9,
    overflow: 'hidden',
    backgroundColor: 'rgba(43,32,59,0.85)',
    color: colors.accent,
  },
  meta: { paddingTop: 12, paddingHorizontal: 14, paddingBottom: 14 },
  name: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.primary },
  sub: { fontFamily: fonts.sans, fontSize: 11, color: colors.muted, marginTop: 2 },
  fab: { position: 'absolute', right: 24, width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center', ...shadow.button },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(30,22,41,0.32)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.bg, borderTopLeftRadius: 34, borderTopRightRadius: 34, paddingTop: 14, paddingHorizontal: 24 },
  grab: { width: 40, height: 5, borderRadius: 3, backgroundColor: 'rgba(43,32,59,0.16)', alignSelf: 'center', marginBottom: 20 },
  opts: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 18 },
  opt: { width: '48%', flexGrow: 1, backgroundColor: colors.white, borderRadius: 20, paddingVertical: 18, paddingHorizontal: 16, gap: 12, ...shadow.sm },
  optText: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.primary },
});
