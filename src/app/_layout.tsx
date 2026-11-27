import { Ionicons } from '@expo/vector-icons';
import { BowlbyOneSC_400Regular } from '@expo-google-fonts/bowlby-one-sc';
import {
  SofiaSans_400Regular,
  SofiaSans_600SemiBold,
  SofiaSans_700Bold,
} from '@expo-google-fonts/sofia-sans';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { StickerColors, StickerFonts } from '@/constants/sticker-theme';
import { AuthProvider } from '@/lib/auth';
import { CatalogProvider } from '@/lib/catalog';
import { StoreProvider } from '@/lib/store';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Ionicons is loaded here, once, so the dock's icons never start their own font download.
  const [loaded, error] = useFonts({
    ...Ionicons.font,
    BowlbyOneSC_400Regular,
    SofiaSans_400Regular,
    SofiaSans_600SemiBold,
    SofiaSans_700Bold,
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <AuthProvider>
    <CatalogProvider>
    <StoreProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: StickerColors.paper },
          headerTintColor: StickerColors.ink,
          headerShadowVisible: false,
          headerTitleStyle: { fontFamily: StickerFonts.bodyBold, color: StickerColors.ink },
          contentStyle: { backgroundColor: StickerColors.paper },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="product/[slug]" options={{ title: 'Product' }} />
        <Stack.Screen name="checkout" options={{ title: 'Checkout' }} />
        <Stack.Screen name="order/[id]" options={{ title: 'Order' }} />
        <Stack.Screen name="support" options={{ title: 'Support' }} />
      </Stack>
    </StoreProvider>
    </CatalogProvider>
    </AuthProvider>
  );
}
