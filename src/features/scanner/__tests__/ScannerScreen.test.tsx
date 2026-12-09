import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from '@/design/Toast';
import { AuthProvider } from '@/features/auth/AuthContext';
import { initI18n } from '@/lib/i18n';

import { ScannerProfileProvider } from '../ScannerProfileContext';
import { ScannerScreen } from '../ScannerScreen';

jest.mock('expo-router', () => ({ useRouter: () => ({ navigate: jest.fn() }), useIsFocused: () => true }));

const i18n = initI18n('en');
const metrics = { frame: { x: 0, y: 0, width: 375, height: 812 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };

function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nextProvider i18n={i18n}>
      <SafeAreaProvider initialMetrics={metrics}>
        <AuthProvider client={null}>
          <ScannerProfileProvider>
            <ToastProvider>{children}</ToastProvider>
          </ScannerProfileProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </I18nextProvider>
  );
}

async function renderScanner() {
  await render(
    <Providers>
      <ScannerScreen />
    </Providers>,
  );
}

describe('Beauty Scanner screen', () => {
  // The toast hides itself with a timer; fake timers keep Jest from waiting for it.
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('shows the verdict with reasons for a sample (Julia’s profile)', async () => {
    await renderScanner();
    await fireEvent.press(screen.getByTestId('sample-0'));
    expect(screen.getByTestId('verdict-score')).toHaveTextContent('9');
    expect(screen.getByTestId('verdict-label')).toHaveTextContent('Not suitable for you');
    expect(screen.getByText('— You are allergic to fragrance.', { exact: false })).toBeTruthy();
    expect(screen.getByText(/medical diagnosis/)).toBeTruthy();
  });

  it('re-scores live when the profile changes', async () => {
    await renderScanner();
    await fireEvent.press(screen.getByTestId('sample-0'));
    // Remove the fragrance allergy and the non-comedogenic preference.
    await fireEvent.press(screen.getByText('Fragrance'));
    await fireEvent.press(screen.getByText('Non-comedogenic'));
    // Left: parfum warn 15, allergens warn 8, alcohol warn 12, comedogenic warn 12, 2 good → 100 − 47 + 6 = 59.
    expect(screen.getByTestId('verdict-score')).toHaveTextContent('59');
    expect(screen.getByTestId('verdict-label')).toHaveTextContent('Suitable with caution');
  });

  it('analyses typed fabric text and shows the composition', async () => {
    await renderScanner();
    await fireEvent.press(screen.getByTestId('mode-fabrics'));
    await fireEvent.changeText(screen.getByTestId('scanner-input'), '65% polyester, 35% bavlna');
    await fireEvent.press(screen.getByTestId('analyse'));
    expect(screen.getByTestId('verdict-score')).toHaveTextContent('45');
    // Legend of the composition bar + the result line for cotton.
    expect(screen.getByText('65% Polyester')).toBeTruthy();
    expect(screen.getAllByText('35% Cotton')).toHaveLength(2);
  });

  it('does not analyse empty input or text without fibres', async () => {
    await renderScanner();
    await fireEvent.press(screen.getByTestId('analyse'));
    expect(screen.queryByTestId('verdict')).toBeNull();
    await fireEvent.press(screen.getByTestId('mode-fabrics'));
    await fireEvent.changeText(screen.getByTestId('scanner-input'), 'Made in Portugal');
    await fireEvent.press(screen.getByTestId('analyse'));
    expect(screen.queryByTestId('verdict')).toBeNull();
  });
});
