import { ArchivoBlack_400Regular } from '@expo-google-fonts/archivo-black';
import { DMSans_500Medium, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { LilitaOne_400Regular } from '@expo-google-fonts/lilita-one';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { CAFE_DB, cafesFailed, cafesReady } from '../lib/cafes';

SplashScreen.preventAutoHideAsync().catch(() => {});
// Opening straight into a screen still leaves Home behind it.
export const unstable_settings = { initialRouteName: '(tabs)' };

export default function Layout() {
  const [loaded, failed] = useFonts({ Big: ArchivoBlack_400Regular, Bubble: LilitaOne_400Regular, DM: DMSans_500Medium, DMBold: DMSans_700Bold });
  const ready = loaded || !!failed;
  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  if (!ready) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="choose" options={{ presentation: 'card' }} />
        {/* No swipe here: it is too easy to lose half-answered questions. */}
        <Stack.Screen name="check-in" options={{ gestureEnabled: false }} />
      </Stack>
      {/* Opens the café list beside the app, so Home never waits for it. */}
      <SQLiteProvider databaseName={CAFE_DB} assetSource={{ assetId: require('../../assets/data/cafes.db') }} onInit={cafesReady} onError={cafesFailed}>{null}</SQLiteProvider>
    </GestureHandlerRootView>
  );
}
