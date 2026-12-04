import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, ease, fonts, shadow } from './tokens';

const Ctx = createContext<(msg: string) => void>(() => {});

/** Short status message at the top of the screen (prototype `.toast`). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState('');
  const p = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const show = useCallback(
    (m: string) => {
      setMsg(m);
      p.set(withTiming(1, { duration: 500, easing: ease }));
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => p.set(withTiming(0, { duration: 500, easing: ease })), 2400);
    },
    [p],
  );
  const a = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: (1 - p.value) * -16 }] }));
  const value = useMemo(() => show, [show]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <Animated.View pointerEvents="none" accessibilityLiveRegion="polite" style={[s.toast, { top: insets.top + 14 }, a]}>
        <Text accessibilityRole="alert" style={s.text}>
          {msg}
        </Text>
      </Animated.View>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);

const s = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    maxWidth: '90%',
    backgroundColor: 'rgba(43,32,59,0.92)',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 22,
    zIndex: 80,
    ...shadow.md,
  },
  text: { color: colors.white, fontFamily: fonts.sansMedium, fontSize: 13, textAlign: 'center' },
});
