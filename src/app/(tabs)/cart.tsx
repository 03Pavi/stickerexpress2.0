import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, DieCard, sharedStyles, Tag } from '@/components/sticker-ui';
import { StickerColors, StickerFonts, StickerSpace } from '@/constants/sticker-theme';
import { formatINR } from '@/lib/currency';
import { useStore } from '@/lib/store';

export default function CartScreen() {
  const { cart, cartTotal, removeLine } = useStore();

  if (cart.length === 0) {
    return (
      <View style={[sharedStyles.screen, styles.empty]}>
        <Text style={styles.emptyTitle}>YOUR CART IS EMPTY</Text>
        <Text style={styles.emptyBody}>Design some stickers, then come back here to check out.</Text>
        <Button label="Browse products" onPress={() => router.push('/shop')} />
      </View>
    );
  }

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.content}>
      {cart.map((line) => (
        <DieCard key={line.id} style={styles.line}>
          <Text style={styles.name}>{line.productName}</Text>
          <Text style={styles.summary}>{line.summary}</Text>
          {line.artwork ? <Tag label={`Artwork: ${line.artwork.name}`} tone="ink" /> : null}
          <View style={styles.lineBottom}>
            <Text style={styles.lineTotal}>{formatINR(line.lineTotal)}</Text>
            <Button label="Remove" variant="ghost" onPress={() => removeLine(line.id)} style={styles.removeBtn} />
          </View>
        </DieCard>
      ))}

      <View style={styles.totals}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Subtotal</Text>
          <Text style={styles.totalValue}>{formatINR(cartTotal)}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Shipping</Text>
          <Text style={styles.totalValue}>Free</Text>
        </View>
        <View style={[styles.totalRow, styles.grand]}>
          <Text style={styles.grandLabel}>Total</Text>
          <Text style={styles.grandValue}>{formatINR(cartTotal)}</Text>
        </View>
      </View>

      <Button label="Checkout" onPress={() => router.push('/checkout')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  empty: { padding: StickerSpace.lg, justifyContent: 'center', gap: StickerSpace.md },
  emptyTitle: { fontFamily: StickerFonts.display, fontSize: 30, color: StickerColors.ink },
  emptyBody: { fontFamily: StickerFonts.body, fontSize: 16, color: StickerColors.muted },
  line: { gap: StickerSpace.xs, backgroundColor: StickerColors.white },
  name: { fontFamily: StickerFonts.display, fontSize: 20, color: StickerColors.ink },
  summary: { fontFamily: StickerFonts.body, fontSize: 15, color: StickerColors.muted },
  lineBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: StickerSpace.xs },
  lineTotal: { fontFamily: StickerFonts.display, fontSize: 22, color: StickerColors.ink },
  removeBtn: { height: 40, paddingHorizontal: StickerSpace.md },
  totals: { gap: StickerSpace.sm, borderTopWidth: 2, borderStyle: 'dashed', borderColor: StickerColors.rule, paddingTop: StickerSpace.md },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontFamily: StickerFonts.body, fontSize: 16, color: StickerColors.muted },
  totalValue: { fontFamily: StickerFonts.bodySemi, fontSize: 16, color: StickerColors.ink },
  grand: { marginTop: StickerSpace.xs },
  grandLabel: { fontFamily: StickerFonts.bodyBold, fontSize: 18, color: StickerColors.ink },
  grandValue: { fontFamily: StickerFonts.display, fontSize: 24, color: StickerColors.ink },
});
