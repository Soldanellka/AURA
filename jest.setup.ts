/**
 * Jest has no native UI runtime. Reanimated 4's own mock still initialises the native
 * module (fails with "setCSSEventHandler is not available"), so we mock the small API
 * surface the app uses. Animations jump straight to their end value.
 */
jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (fn: (...a: unknown[]) => void, ...args: unknown[]) => fn(...args),
  runOnJS: (fn: unknown) => fn,
}));

jest.mock('react-native-reanimated', () => {
  const RN = jest.requireActual('react-native');
  const id = <T,>(x: T) => x;
  const curve = () => id;
  const sharedValue = <T,>(init: T) => {
    let v = init;
    return {
      get value() {
        return v;
      },
      set value(n: T) {
        v = n;
      },
      get: () => v,
      set: (n: T) => {
        v = n;
      },
    };
  };
  const Animated = {
    View: RN.View,
    Text: RN.Text,
    ScrollView: RN.ScrollView,
    createAnimatedComponent: id,
  };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    useSharedValue: sharedValue,
    useAnimatedStyle: (fn: () => object) => fn(),
    useAnimatedProps: (fn: () => object) => fn(),
    useAnimatedReaction: () => {},
    useReducedMotion: () => true,
    withTiming: id,
    withDelay: (_ms: number, a: unknown) => a,
    withRepeat: id,
    Easing: { bezier: curve, inOut: curve, ease: id, linear: id },
  };
});

// AsyncStorage (Supabase session storage on native) has no native module in Jest.
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
