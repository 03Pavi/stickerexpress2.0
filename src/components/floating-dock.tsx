import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { type ComponentProps, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StickerColors, StickerFonts } from '@/constants/sticker-theme';

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

type Item = { label: string; icon: keyof typeof Ionicons.glyphMap; activeIcon: keyof typeof Ionicons.glyphMap };

const ITEMS: Record<string, Item> = {
  index: { label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  shop: { label: 'Shop', icon: 'grid-outline', activeIcon: 'grid' },
  cart: { label: 'Cart', icon: 'cart-outline', activeIcon: 'cart' },
  orders: { label: 'Orders', icon: 'receipt-outline', activeIcon: 'receipt' },
  account: { label: 'Account', icon: 'person-outline', activeIcon: 'person' },
};

const DOCK_HEIGHT = 72;
const PAD = 7;
const HIGHLIGHT_INSET = 5; // gap between the lime highlight and the dock edge, per side of each slot

/**
 * Floating translucent dock. It sits over the screen, not in a bar under it,
 * so screens leave room at the bottom (see DOCK_CLEARANCE in sticker-theme).
 */
export function FloatingDock({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const dockWidth = Math.min(width - 24, 400);
  const innerWidth = dockWidth - PAD * 2;
  const itemWidth = innerWidth / state.routes.length;

  const indicatorX = useSharedValue(state.index * itemWidth + HIGHLIGHT_INSET);
  useEffect(() => {
    indicatorX.value = withSpring(state.index * itemWidth + HIGHLIGHT_INSET, { damping: 20, stiffness: 240 });
  }, [state.index, itemWidth, indicatorX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={[styles.dock, { width: dockWidth, height: DOCK_HEIGHT }]}>
        <BlurView intensity={70} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.glassTint} pointerEvents="none" />

        <Animated.View
          pointerEvents="none"
          style={[styles.indicator, { width: itemWidth - HIGHLIGHT_INSET * 2, height: DOCK_HEIGHT - PAD * 2 - 4 }, indicatorStyle]}
        />

        {state.routes.map((route, i) => {
          const item = ITEMS[route.name];
          if (!item) return null;
          const focused = state.index === i;
          const badge = descriptors[route.key]?.options.tabBarBadge;

          return (
            <DockItem
              key={route.key}
              item={item}
              focused={focused}
              badge={badge}
              width={itemWidth}
              height={DOCK_HEIGHT - PAD * 2}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) {
                  navigateToTab(route.key);
                }
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

function DockItem({
  item,
  focused,
  badge,
  width,
  height,
  onPress,
}: {
  item: Item;
  focused: boolean;
  badge?: string | number;
  width: number;
  height: number;
  onPress: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const lift = useSharedValue(0);

  useEffect(() => {
    lift.value = withSpring(hovered ? 1 : 0, { damping: 14, stiffness: 260 });
  }, [hovered, lift]);

  const liftStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -3 * lift.value }, { scale: 1 + 0.08 * lift.value }],
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={item.label}
      accessibilityState={{ selected: focused }}
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={[styles.item, { width, height: height + PAD * 2 }]}>
      <Animated.View style={[styles.itemInner, liftStyle]}>
        <View>
          <Ionicons
            name={focused ? item.activeIcon : item.icon}
            size={21}
            color={StickerColors.ink}
          />
          {badge !== undefined && badge !== null && badge !== '' ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          ) : null}
        </View>
        <Text style={[styles.label, focused && styles.labelOn]} numberOfLines={1}>
          {item.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  dock: {
    borderRadius: 34,
    overflow: 'hidden',
    padding: PAD,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.75)',
    backgroundColor: 'transparent',
    shadowColor: StickerColors.ink,
    shadowOpacity: 0.9,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
  glassTint: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,252,248,0.55)',
  },
  indicator: {
    position: 'absolute',
    left: PAD,
    top: PAD + 2,
    borderRadius: 22,
    backgroundColor: StickerColors.accent2,
    borderWidth: 2,
    borderColor: StickerColors.white,
  },
  item: { alignItems: 'center', justifyContent: 'center' },
  itemInner: { alignItems: 'center', justifyContent: 'center', gap: 4 },
  label: {
    fontFamily: StickerFonts.bodySemi,
    fontSize: 11,
    lineHeight: 14,
    color: StickerColors.ink2,
  },
  labelOn: { fontFamily: StickerFonts.bodyBold, color: StickerColors.ink },
  badge: {
    position: 'absolute',
    top: -7,
    right: -11,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: StickerColors.ink,
    borderWidth: 1.5,
    borderColor: StickerColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontFamily: StickerFonts.bodyBold, fontSize: 10, lineHeight: 12, color: StickerColors.white },
});
