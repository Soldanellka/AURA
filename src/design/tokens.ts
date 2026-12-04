/**
 * Design tokens, taken from prototype/index.html (:root) and docs/PRODUCT_SPEC.md (Dizajn).
 */
import { Easing } from 'react-native-reanimated';

export const colors = {
  bg: '#F8F6F3',
  primary: '#2B203B',
  secondary: '#7D5BA6',
  accent: '#D6C3A5',
  text: '#222222',
  muted: '#6F6A75',
  hair: 'rgba(43,32,59,0.09)',
  cream: '#F1ECE5',
  glass: 'rgba(255,255,255,0.58)',
  glassHi: 'rgba(255,255,255,0.82)',
  glassBorder: 'rgba(255,255,255,0.75)',
  white: '#FFFFFF',
  /** Deep panel gradient (season card, dark stat, scanner frame). */
  deep: ['#3a2c50', '#1e1629'] as const,
  /** Primary button gradient. */
  button: ['#3a2d4d', '#2B203B'] as const,
  warnText: '#7a5a2a',
  midText: '#6d5126',
} as const;

export const radius = { sm: 14, md: 22, lg: 26, xl: 30, pill: 999 } as const;

export const space = { screenX: 24, section: 30 } as const;

export const fonts = {
  serif: 'BodoniModa_400Regular',
  serifItalic: 'BodoniModa_400Regular_Italic',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
  sansBold: 'Inter_700Bold',
} as const;

/** Soft shadows (sh-1, sh-2 in the prototype). */
export const shadow = {
  sm: { shadowColor: colors.primary, shadowOpacity: 0.06, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  md: { shadowColor: colors.primary, shadowOpacity: 0.16, shadowRadius: 28, shadowOffset: { width: 0, height: 14 }, elevation: 6 },
  button: { shadowColor: colors.primary, shadowOpacity: 0.45, shadowRadius: 24, shadowOffset: { width: 0, height: 14 }, elevation: 8 },
} as const;

/** cubic-bezier(.2,.8,.2,1) – the single easing curve of the app. */
export const BEZIER = [0.2, 0.8, 0.2, 1] as const;
export const ease = Easing.bezier(...BEZIER);

export const motion = {
  /** Screen transition (spec: 0.5–0.6 s). */
  screen: 550,
  /** Staggered entrance of blocks inside a screen. */
  reveal: 800,
  revealStagger: 60,
} as const;

/** Space the floating tab bar needs at the bottom of a scroll view. */
export const TAB_BAR_SPACE = 128;
