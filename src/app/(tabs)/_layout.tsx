import { Tabs } from 'expo-router';

import { FloatingDock } from '@/components/floating-dock';
import { StickerColors, StickerFonts } from '@/constants/sticker-theme';
import { useStore } from '@/lib/store';

export default function TabsLayout() {
  const { cartCount } = useStore();
  return (
    <Tabs
      tabBar={(props) => <FloatingDock {...props} />}
      screenOptions={{
        headerStyle: { backgroundColor: StickerColors.paper },
        headerShadowVisible: false,
        headerTitleStyle: { fontFamily: StickerFonts.display, color: StickerColors.ink, fontSize: 22 },
      }}>
      <Tabs.Screen name="index" options={{ title: 'StickerApp', tabBarLabel: 'Home' }} />
      <Tabs.Screen name="shop" options={{ title: 'Shop', tabBarLabel: 'Shop' }} />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          tabBarLabel: 'Cart',
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
        }}
      />
      <Tabs.Screen name="orders" options={{ title: 'Orders', tabBarLabel: 'Orders' }} />
      <Tabs.Screen name="account" options={{ title: 'Account', tabBarLabel: 'Account' }} />
    </Tabs>
  );
}
