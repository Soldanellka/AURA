import { Tabs } from 'expo-router/js-tabs';

import { colors } from '@/design/tokens';
import { GlassTabBar } from '@/navigation/GlassTabBar';
import { screenTransition } from '@/navigation/transition';

/**
 * Five tabs + the Beauty Scanner as a hidden sub-page of Home. The scanner is declared
 * right after Home so the slide direction matches the prototype (Home → Scanner → Try On).
 */
export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg }, ...screenTransition }}
    >
      <Tabs.Screen name="index" />
      {/* Not in GlassTabBar.TABS, so it has no tab button; the bar highlights Home while it is open. */}
      <Tabs.Screen name="scanner" />
      <Tabs.Screen name="try-on" />
      <Tabs.Screen name="aura" />
      <Tabs.Screen name="wardrobe" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
