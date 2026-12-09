import { BodoniModa_400Regular, BodoniModa_400Regular_Italic } from '@expo-google-fonts/bodoni-moda';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { useFonts } from 'expo-font';
import { getLocales } from 'expo-localization';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { I18nextProvider } from 'react-i18next';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from '@/design/Toast';
import { colors } from '@/design/tokens';
import { AuthProvider } from '@/features/auth/AuthContext';
import { ScannerProfileProvider } from '@/features/scanner/ScannerProfileContext';
import { initI18n, pickLanguage } from '@/lib/i18n';

const i18n = initI18n(pickLanguage(getLocales().map((l) => l.languageTag)));

export default function RootLayout() {
  const [loaded] = useFonts({ BodoniModa_400Regular, BodoniModa_400Regular_Italic, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <I18nextProvider i18n={i18n}>
      <SafeAreaProvider>
        <AuthProvider>
          <ScannerProfileProvider>
            <ToastProvider>
              <StatusBar style="dark" />
              <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="auth" options={{ presentation: 'modal' }} />
              </Stack>
            </ToastProvider>
          </ScannerProfileProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </I18nextProvider>
  );
}
