import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BodyText, Button, DieCard, sharedStyles, SectionLabel, Tag } from '@/components/sticker-ui';
import { StickerColors, StickerFonts, StickerSpace } from '@/constants/sticker-theme';
import { formatINR } from '@/lib/currency';
import { useStore } from '@/lib/store';

const STEPS = ['Order received', 'In production', 'Shipped', 'Delivered'] as const;
const STEP_FOR_STATUS: Record<string, number> = {
  received: 0,
  in_production: 1,
  shipped: 2,
  delivered: 3,
};

export default function OrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders, reorder, ordersLoading } = useStore();
  const order = orders.find((o) => o.id === (id ?? ''));

  if (!order) {
    return (
      <View style={[sharedStyles.screen, styles.notFound]}>
        <Stack.Screen options={{ title: 'Order' }} />
        <Text style={styles.notFoundText}>{ordersLoading ? 'Loading order…' : 'We could not find that order.'}</Text>
      </View>
    );
  }

  const currentStep = STEP_FOR_STATUS[order.status] ?? 0;
  const cancelled = order.status === 'cancelled';

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.content}>
      <Stack.Screen options={{ title: order.id }} />
      {cancelled ? <Tag label="Cancelled" tone="ink" /> : null}

      <SectionLabel>Status</SectionLabel>
      <DieCard style={styles.timeline}>
        {STEPS.map((step, i) => (
          <View key={step} style={styles.stepRow}>
            <View style={[styles.dot, i <= currentStep && styles.dotOn]} />
            <Text style={[styles.stepText, i === currentStep && styles.stepNow]}>{step}</Text>
          </View>
        ))}
        <BodyText muted>Production takes 1 to 2 days. Shipping updates will appear here.</BodyText>
      </DieCard>

      <SectionLabel>Items</SectionLabel>
      {order.lines.map((l, i) => (
        <DieCard key={`${l.productSlug}-${i}`} style={styles.line}>
          <Text style={styles.lineName}>{l.productName}</Text>
          <Text style={styles.lineSummary}>{l.summary}</Text>
          <Text style={styles.lineTotal}>{formatINR(l.lineTotal)}</Text>
        </DieCard>
      ))}

      <SectionLabel>Delivering to</SectionLabel>
      <DieCard style={styles.address}>
        <Text style={styles.addrName}>{order.address.name}</Text>
        <Text style={styles.addrText}>{order.address.line1}</Text>
        <Text style={styles.addrText}>
          {order.address.city}, {order.address.state} {order.address.pincode}
        </Text>
        <Text style={styles.addrText}>+91 {order.address.phone}</Text>
      </DieCard>

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Order total</Text>
        <Text style={styles.totalValue}>{formatINR(order.total)}</Text>
      </View>

      <Button label="Reorder" variant="ghost" onPress={() => { reorder(order.id); router.push('/cart'); }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  notFound: { padding: StickerSpace.lg, justifyContent: 'center' },
  notFoundText: { fontFamily: StickerFonts.body, fontSize: 16, color: StickerColors.muted },
  timeline: { gap: StickerSpace.sm, backgroundColor: StickerColors.white },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: StickerSpace.sm },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: StickerColors.ink, backgroundColor: StickerColors.white },
  dotOn: { backgroundColor: StickerColors.accent2 },
  stepText: { fontFamily: StickerFonts.body, fontSize: 16, color: StickerColors.muted },
  stepNow: { fontFamily: StickerFonts.bodyBold, color: StickerColors.ink },
  line: { gap: 4, backgroundColor: StickerColors.white },
  lineName: { fontFamily: StickerFonts.display, fontSize: 18, color: StickerColors.ink },
  lineSummary: { fontFamily: StickerFonts.body, fontSize: 15, color: StickerColors.muted },
  lineTotal: { fontFamily: StickerFonts.bodySemi, fontSize: 15, color: StickerColors.ink },
  address: { gap: 2, backgroundColor: StickerColors.white },
  addrName: { fontFamily: StickerFonts.bodyBold, fontSize: 16, color: StickerColors.ink },
  addrText: { fontFamily: StickerFonts.body, fontSize: 15, color: StickerColors.ink },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 2, borderStyle: 'dashed', borderColor: StickerColors.rule, paddingTop: StickerSpace.md },
  totalLabel: { flex: 1, fontFamily: StickerFonts.body, fontSize: 15, color: StickerColors.muted },
  totalValue: { fontFamily: StickerFonts.display, fontSize: 24, color: StickerColors.ink },
});
