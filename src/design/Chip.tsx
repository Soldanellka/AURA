import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts } from './tokens';

/** Toggle chip (prototype `.tg button`, `.cat`). `tone="alert"` is used for allergies. */
export function Chip({
  label,
  on,
  onPress,
  tone = 'primary',
  size = 'sm',
  style,
}: {
  label: string;
  on: boolean;
  onPress: () => void;
  tone?: 'primary' | 'alert';
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
}) {
  const active = tone === 'alert' ? colors.warnText : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={[size === 'md' ? s.md : s.sm, on && { backgroundColor: active, borderColor: active }, style]}
    >
      <Text style={[size === 'md' ? s.mdText : s.smText, on && s.onText]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  sm: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: colors.hair, backgroundColor: 'rgba(255,255,255,0.7)' },
  md: { height: 40, paddingHorizontal: 18, justifyContent: 'center', borderRadius: 20, borderWidth: 1, borderColor: colors.hair, backgroundColor: colors.glassHi },
  smText: { fontFamily: fonts.sans, fontSize: 12, color: colors.primary },
  mdText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.primary },
  onText: { color: colors.white },
});
