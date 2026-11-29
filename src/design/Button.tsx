import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Sparkle } from './icons';
import { colors, ease, fonts, shadow } from './tokens';

const APressable = Animated.createAnimatedComponent(Pressable);

/** Primary CTA: deep plum gradient pill with a gold sparkle (prototype `.btn`). */
export function PrimaryButton({
  label,
  onPress,
  icon,
  busy,
  style,
  testID,
}: {
  label: string;
  onPress: () => void;
  icon?: ReactNode;
  busy?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const scale = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <APressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ busy: !!busy, disabled: !!busy }}
      disabled={busy}
      onPress={onPress}
      onPressIn={() => scale.set(withTiming(0.985, { duration: 150, easing: ease }))}
      onPressOut={() => scale.set(withTiming(1, { duration: 300, easing: ease }))}
      style={[s.btn, a, style]}
    >
      <LinearGradient colors={colors.button} style={StyleSheet.absoluteFill} />
      <View style={s.row}>
        {busy ? <ActivityIndicator color={colors.accent} /> : (icon ?? <Sparkle color={colors.accent} />)}
        <Text style={s.label}>{label}</Text>
      </View>
    </APressable>
  );
}

const s = StyleSheet.create({
  btn: { height: 60, borderRadius: 32, overflow: 'hidden', marginTop: 22, justifyContent: 'center', ...shadow.button },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  label: { color: colors.white, fontFamily: fonts.sansSemiBold, fontSize: 15, letterSpacing: 0.45 },
});
