import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, DieCard, sharedStyles, Tag } from '@/components/sticker-ui';
import { StickerColors, StickerFonts, StickerSpace } from '@/constants/sticker-theme';
import { useAuth } from '@/lib/auth';
import { formatINR } from '@/lib/currency';
import { useStore } from '@/lib/store';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function OrdersScreen() {
  const { orders, reorder, ordersLoading } = useStore();
  const { user } = useAuth();

  if (!user) {
    return (
      <View style={[sharedStyles.screen, styles.empty]}>
        <Text style={styles.emptyTitle}>SIGN IN FOR ORDERS</Text>
        <Text style={styles.emptyBody}>Orders are saved to your Google account, so you can see them from any device.</Text>
        <Button label="Go to sign in" onPress={() => router.push('/account')} />
      </View>
    );
  }

  if (ordersLoading && orders.length === 0) {
    return (
      <View style={[sharedStyles.screen, styles.empty]}>
        <Text style={styles.emptyBody}>Loading your orders…</Text>
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <View style={[sharedStyles.screen, styles.empty]}>
        <Text style={styles.emptyTitle}>NO ORDERS YET</Text>
        <Text style={styles.emptyBody}>Orders you place will show here, with their status.</Text>
        <Button label="Make stickers" onPress={() => router.push({ pathname: '/product/[slug]', params: { slug: 'custom-stickers' } })} />
      </View>
    );
  }

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.content}>
      {orders.map((o) => (
        <DieCard key={o.id} style={styles.card}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/order/[id]', params: { id: o.id } })}
            style={styles.top}>
            <Text style={styles.orderId}>{o.id}</Text>
            <Tag label="In production" />
          </Pressable>
          <Text style={styles.meta}>
            {formatDate(o.placedAt)} · {o.lines.length} {o.lines.length === 1 ? 'item' : 'items'}
          </Text>
          <Text style={styles.total}>{formatINR(o.total)}</Text>
          <Button label="Reorder" variant="ghost" onPress={() => { reorder(o.id); router.push('/cart'); }} style={styles.reorder} />
        </DieCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  empty: { padding: StickerSpace.lg, justifyContent: 'center', gap: StickerSpace.md },
  emptyTitle: { fontFamily: StickerFonts.display, fontSize: 30, color: StickerColors.ink },
  emptyBody: { fontFamily: StickerFonts.body, fontSize: 16, color: StickerColors.muted },
  card: { gap: StickerSpace.xs, backgroundColor: StickerColors.white },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderId: { fontFamily: StickerFonts.display, fontSize: 20, color: StickerColors.ink },
  meta: { fontFamily: StickerFonts.body, fontSize: 14, color: StickerColors.muted },
  total: { fontFamily: StickerFonts.display, fontSize: 24, color: StickerColors.ink },
  reorder: { alignSelf: 'flex-start', height: 40, paddingHorizontal: StickerSpace.md, marginTop: StickerSpace.xs },
});
