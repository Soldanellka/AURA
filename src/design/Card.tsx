import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, shadow } from './tokens';

/** Glass card: translucent white, hairline highlight border, soft shadow. */
export function Card({ children, style, dark, testID }: { children: ReactNode; style?: StyleProp<ViewStyle>; dark?: boolean; testID?: string }) {
  if (dark) {
    return (
      <View testID={testID} style={[s.card, s.darkWrap, style]}>
        <LinearGradient colors={colors.deep} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 1 }} style={StyleSheet.absoluteFill} />
        {children}
      </View>
    );
  }
  return (
    <View testID={testID} style={[s.card, style]}>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: radius.lg,
    ...shadow.md,
  },
  darkWrap: { overflow: 'hidden', borderColor: 'transparent', backgroundColor: colors.deep[1] },
});
