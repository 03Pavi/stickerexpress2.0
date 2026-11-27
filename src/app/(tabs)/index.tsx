import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, DieCard, Headline, BodyText, sharedStyles, Tag } from '@/components/sticker-ui';
import { StickerColors, StickerFonts, StickerSpace } from '@/constants/sticker-theme';
import { INR_TIERS, SAMPLE_PACK_INR } from '@/data/catalog';
import { formatINR } from '@/lib/currency';
import { useStore } from '@/lib/store';

export default function HomeScreen() {
  const { orders, reorder } = useStore();
  const last = orders[0];
  const start = INR_TIERS[0];

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.content}>
      <Headline>PRINT CUSTOM STICKERS</Headline>
      <BodyText>Upload your artwork, pick a material and shape, and get stickers in 1 to 2 days.</BodyText>

      <View style={sharedStyles.row}>
        <Button label="Make stickers" onPress={() => router.push({ pathname: '/product/[slug]', params: { slug: 'custom-stickers' } })} />
        <Button label="Browse all" variant="ghost" onPress={() => router.push('/shop')} />
      </View>

      <DieCard tone="lime" style={styles.priceCard}>
        <Text style={styles.figure}>{formatINR(start.totalInr)}</Text>
        <BodyText>for {start.qty} stickers, free shipping</BodyText>
      </DieCard>

      <View style={styles.tiles}>
        <DieCard tone="lime" style={styles.tile}>
          <Text style={styles.tileNum}>4.7</Text>
          <Text style={styles.tileText}>from 21,213 Trustpilot reviews</Text>
        </DieCard>
        <DieCard tone="ink" style={styles.tile}>
          <Text style={[styles.tileNum, styles.light]}>1–2</Text>
          <Text style={[styles.tileText, styles.light]}>days to produce</Text>
        </DieCard>
      </View>

      {last ? (
        <DieCard style={styles.lastOrder}>
          <Tag label={`Last order ${last.id}`} />
          <Text style={styles.lastTotal}>{formatINR(last.total)}</Text>
          <View style={sharedStyles.row}>
            <Button
              label="Reorder"
              onPress={() => {
                reorder(last.id);
                router.push('/cart');
              }}
            />
            <Button label="View" variant="ghost" onPress={() => router.push({ pathname: '/order/[id]', params: { id: last.id } })} />
          </View>
        </DieCard>
      ) : null}

      <View style={styles.sample}>
        <Text style={styles.sampleTitle}>Try before you buy</Text>
        <BodyText muted>See our materials, laminates and colour charts in one pack.</BodyText>
        <Button
          label={`Get sample pack · ${formatINR(SAMPLE_PACK_INR)}`}
          variant="ghost"
          onPress={() => router.push({ pathname: '/product/[slug]', params: { slug: 'sample-pack' } })}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  priceCard: { backgroundColor: StickerColors.accent2, gap: StickerSpace.xs, padding: StickerSpace.lg },
  figure: { fontFamily: StickerFonts.display, fontSize: 64, lineHeight: 66, color: StickerColors.ink },
  tiles: { flexDirection: 'row', gap: StickerSpace.md },
  tile: { flex: 1, minHeight: 130, justifyContent: 'space-between' },
  tileNum: { fontFamily: StickerFonts.display, fontSize: 34, color: StickerColors.ink },
  tileText: { fontFamily: StickerFonts.bodySemi, fontSize: 14, color: StickerColors.ink },
  light: { color: StickerColors.white },
  lastOrder: { gap: StickerSpace.sm },
  lastTotal: { fontFamily: StickerFonts.display, fontSize: 28, color: StickerColors.ink },
  sample: { borderTopWidth: 2, borderStyle: 'dashed', borderColor: StickerColors.rule, paddingTop: StickerSpace.lg, gap: StickerSpace.sm },
  sampleTitle: { fontFamily: StickerFonts.bodyBold, fontSize: 18, color: StickerColors.ink },
});
