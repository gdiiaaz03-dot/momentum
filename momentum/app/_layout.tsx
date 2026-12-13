import { Stack, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { activeChain, syncAlarms } from '../src/alarm';
import { C } from '../src/ui';

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const path = useRef(pathname);
  path.current = pathname;

  useEffect(() => {
    // Whenever the app opens during an alarm, go straight to the wake-code scanner.
    const check = async () => {
      if (await activeChain()) {
        // Don't override an NFC deep link that's already on the wake screen.
        if (path.current !== '/wake') router.replace('/wake');
      }
      else syncAlarms().catch(() => {});
    };
    check();
    const sub = AppState.addEventListener('change', st => st === 'active' && check());
    return () => sub.remove();
  }, [router]);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: C.bg },
          headerTintColor: C.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: C.bg },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Momentum', headerLargeTitle: true }} />
        <Stack.Screen name="wake" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="morning" options={{ title: 'Good morning', headerBackVisible: false }} />
        <Stack.Screen name="workout" options={{ title: 'Workout' }} />
        <Stack.Screen name="checkin" options={{ title: 'Check-in' }} />
        <Stack.Screen name="recap" options={{ title: 'This week' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      </Stack>
    </>
  );
}
