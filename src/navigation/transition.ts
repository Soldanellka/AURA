/**
 * Screen transition from the prototype: the new screen slides 24 px in and fades,
 * the old one slides 24 px the other way and fades out. 0.55 s, cubic-bezier(.2,.8,.2,1).
 * `progress` is −1 / 0 / 1 for screens before / at / after the active tab, so the direction
 * follows tab order automatically (the scanner sits between Home and Try On, as in the prototype).
 */
import { Easing } from 'react-native';
import type { BottomTabNavigationOptions } from 'expo-router/js-tabs';

import { BEZIER, motion } from '@/design/tokens';

export const screenTransition: Pick<BottomTabNavigationOptions, 'sceneStyleInterpolator' | 'transitionSpec' | 'animation'> = {
  animation: 'shift',
  transitionSpec: { animation: 'timing', config: { duration: motion.screen, easing: Easing.bezier(...BEZIER) } },
  sceneStyleInterpolator: ({ current }) => ({
    sceneStyle: {
      opacity: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }),
      transform: [{ translateX: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [-24, 0, 24] }) }],
    },
  }),
};
