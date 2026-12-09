import { useIsFocused } from 'expo-router';
import { Children, isValidElement, useEffect, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { colors, ease, motion, space, TAB_BAR_SPACE } from './tokens';

/** Two soft, blurred colour orbs behind every screen (prototype `.orb`). */
function Orbs() {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Svg width={420} height={420} style={{ position: 'absolute', top: -170, right: -180 }}>
        <Defs>
          <RadialGradient id="oa" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={colors.secondary} stopOpacity={0.16} />
            <Stop offset="1" stopColor={colors.secondary} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={210} cy={210} r={210} fill="url(#oa)" />
      </Svg>
      <Svg width={420} height={420} style={{ position: 'absolute', bottom: 0, left: -210 }}>
        <Defs>
          <RadialGradient id="ob" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={colors.accent} stopOpacity={0.4} />
            <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={210} cy={210} r={210} fill="url(#ob)" />
      </Svg>
    </View>
  );
}

/** Fades and lifts its child in each time the screen gains focus (prototype `.in`). */
export function Reveal({ children, index = 0, style }: { children: ReactNode; index?: number; style?: StyleProp<ViewStyle> }) {
  const focused = useIsFocused();
  const reduced = useReducedMotion();
  const p = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (!focused || reduced) return;
    p.set(0);
    p.set(withDelay(index * motion.revealStagger, withTiming(1, { duration: motion.reveal, easing: ease })));
  }, [focused, index, p, reduced]);
  const a = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: (1 - p.value) * 16 }] }));
  return <Animated.View style={[a, style]}>{children}</Animated.View>;
}

/**
 * Scrollable screen with the app background, safe-area padding and room for the tab bar.
 * Direct children are revealed one after another.
 */
export function Screen({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const insets = useSafeAreaInsets();
  let i = 0;
  return (
    <View style={s.root}>
      <Orbs />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: TAB_BAR_SPACE + insets.bottom, paddingHorizontal: space.screenX }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {Children.map(children, (c) => (isValidElement(c) ? <Reveal index={i++}>{c}</Reveal> : c))}
      </ScrollView>
      {footer}
    </View>
  );
}

const s = StyleSheet.create({ root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' } });
