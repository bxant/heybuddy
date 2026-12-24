/// <reference types="expo/types" />
import '@/global.css';

import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SaveWarning } from '@/components/save-warning';
import { CHALK_FONT, UI } from '@/constants/theme';
import { AppStateProvider, useAppState } from '@/state/app-state';

function Gate() {
  const { ready } = useAppState();
  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: UI.boardDeep, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={UI.chalk} size="large" accessibilityLabel="Loading" />
      </View>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: UI.boardDeep }}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: UI.boardDeep },
          animation: 'fade',
        }}
      />
      {/* Outside the screens, so it stays in view however far an editor is scrolled. */}
      <SaveWarning />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [CHALK_FONT]: require('@/assets/fonts/CabinSketch_700Bold.ttf'),
  });

  if (!fontsLoaded && !fontError) {
    return <View style={{ flex: 1, backgroundColor: UI.boardDeep }} />;
  }

  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <StatusBar style="light" />
        <Gate />
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
