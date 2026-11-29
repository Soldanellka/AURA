import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { colors, fonts } from './tokens';

type P = TextProps & { color?: string; style?: TextProps['style'] };

function make(base: TextStyle) {
  return function Styled({ style, color, ...rest }: P) {
    return <Text {...rest} style={[base, color ? { color } : null, style]} />;
  };
}

const s = StyleSheet.create({
  kicker: { fontFamily: fonts.sansSemiBold, fontSize: 10.5, letterSpacing: 2.7, textTransform: 'uppercase', color: colors.secondary },
  display: { fontFamily: fonts.serif, fontSize: 40, lineHeight: 42, color: colors.primary, letterSpacing: -0.4 },
  title: { fontFamily: fonts.serif, fontSize: 26, lineHeight: 29, color: colors.primary },
  small: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19.5, color: colors.muted },
  body: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.primary },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: colors.muted },
  italic: { fontFamily: fonts.serifItalic },
});

export const Kicker = make(s.kicker);
export const Title = make(s.title);
export const Small = make(s.small);
export const Body = make(s.body);
export const Label = make(s.label);

/** Serif headline; `em` is the second line, set in italic (prototype: `.display em`). */
export function Display({ children, em, style, size }: { children: string; em?: string; style?: TextProps['style']; size?: number }) {
  const sized = size ? { fontSize: size, lineHeight: size * 1.05 } : null;
  return (
    <Text accessibilityRole="header" style={[s.display, sized, style]}>
      {children}
      {em ? (
        <>
          {'\n'}
          <Text style={s.italic}>{em}</Text>
        </>
      ) : null}
    </Text>
  );
}

export const textStyles = s;
