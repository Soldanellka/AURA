/**
 * Floating glass tab bar with a sliding highlight pill (prototype `.tabbar`, `.pill`).
 * Routes that are not tabs (the Beauty Scanner) highlight their parent tab.
 */
import { BlurView } from 'expo-blur';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuraIcon, HomeIcon, ProfileIcon, TryOnIcon, WardrobeIcon } from '@/design/icons';
import { colors, ease, fonts, motion } from '@/design/tokens';

type Icon = ComponentType<{ color?: string }>;

export const TABS: { name: string; label: string; Icon: Icon }[] = [
  { name: 'index', label: 'tabs.home', Icon: HomeIcon },
  { name: 'try-on', label: 'tabs.tryOn', Icon: TryOnIcon },
  { name: 'aura', label: 'tabs.aura', Icon: AuraIcon },
  { name: 'wardrobe', label: 'tabs.wardrobe', Icon: WardrobeIcon },
  { name: 'profile', label: 'tabs.profile', Icon: ProfileIcon },
];

/** Sub-pages and the tab they belong to. */
const PARENT: Record<string, string> = { scanner: 'index' };

const PAD = 7;

export function GlassTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);

  const current = state.routes[state.index]?.name ?? 'index';
  const activeTab = PARENT[current] ?? current;
  const idx = Math.max(0, TABS.findIndex((x) => x.name === activeTab));
  const cell = width > 0 ? (width - PAD * 2) / TABS.length : 0;

  const left = useSharedValue(0);
  useEffect(() => {
    left.set(withTiming(PAD + idx * cell, { duration: motion.screen, easing: ease }));
  }, [idx, cell, left]);
  const pill = useAnimatedStyle(() => ({ left: left.value, width: cell }));

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={t('tabs.a11y')}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[s.bar, { bottom: Math.max(insets.bottom, 8) + 12 }]}
    >
      <BlurView intensity={Platform.OS === 'ios' ? 40 : 30} tint="light" style={[StyleSheet.absoluteFill, s.blur]} />
      {cell > 0 && <Animated.View pointerEvents="none" style={[s.pill, pill]} />}
      {TABS.map(({ name, label, Icon }) => {
        const on = name === activeTab;
        const color = on ? colors.primary : colors.muted;
        return (
          <Pressable
            key={name}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={t(label)}
            testID={`tab-${name}`}
            style={s.tab}
            onPress={() => {
              const route = state.routes.find((r) => r.name === name);
              if (!route) return;
              navigateToTab(route.key);
            }}
          >
            <Icon color={color} />
            <Text style={[s.label, { color }]}>{t(label)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 14,
    right: 14,
    height: 74,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PAD,
    backgroundColor: 'rgba(255,255,255,0.66)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    shadowColor: colors.primary,
    shadowOpacity: 0.22,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 20 },
    elevation: 10,
  },
  blur: { borderRadius: 30, overflow: 'hidden' },
  pill: { position: 'absolute', top: 6, height: 60, borderRadius: 23, backgroundColor: 'rgba(43,32,59,0.07)' },
  tab: { flex: 1, height: 60, alignItems: 'center', justifyContent: 'center', gap: 4 },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 10, letterSpacing: 0.2 },
});
