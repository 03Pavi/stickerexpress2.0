import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';

import { Chip, DieCard, sharedStyles, Tag } from '@/components/sticker-ui';
import { StickerColors, StickerFonts, StickerSpace } from '@/constants/sticker-theme';
import { CATEGORIES, type Category, fromPriceInr, type Product } from '@/data/catalog';
import { formatINR } from '@/lib/currency';
import { useCatalog } from '@/lib/catalog';

function priceLabel(p: Product): string {
  const price = fromPriceInr(p);
  if (price === undefined) return 'Quote on request';
  return p.kind === 'configurable' ? `From ${formatINR(price)}` : formatINR(price);
}

export default function ShopScreen() {
  const [filter, setFilter] = useState<Category | 'All'>('All');
  const { products, live, loading } = useCatalog();
  const items = products.filter((p) => filter === 'All' || p.category === filter);

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.content}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {(['All', ...CATEGORIES] as const).map((c) => (
          <Chip key={c} label={c} selected={filter === c} onPress={() => setFilter(c)} />
        ))}
      </ScrollView>

      {items.map((p) => (
        <Pressable
          key={p.slug}
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/product/[slug]', params: { slug: p.slug } })}>
          <DieCard style={styles.card}>
            <View style={styles.cardTop}>
              <Tag label={p.category} tone={p.kind === 'configurable' ? 'lime' : 'ink'} />
              <Text style={styles.price}>{priceLabel(p)}</Text>
            </View>
            <Text style={styles.name}>{p.name}</Text>
            <Text style={styles.tagline}>{p.tagline}</Text>
          </DieCard>
        </Pressable>
      ))}

      {items.length === 0 ? <Text style={styles.empty}>{loading ? 'Loading products…' : 'Nothing in this category yet.'}</Text> : null}
      <Text style={styles.note}>
        Prices in rupees. Quote items need a quote before you can order.
        {live ? '' : ' Showing the built-in list. Connect to the server for live prices.'}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chips: { gap: StickerSpace.xs, paddingRight: StickerSpace.lg },
  card: { gap: StickerSpace.xs, backgroundColor: StickerColors.white },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: StickerSpace.sm },
  price: { fontFamily: StickerFonts.bodyBold, fontSize: 15, color: StickerColors.accentDeep },
  name: { fontFamily: StickerFonts.display, fontSize: 20, color: StickerColors.ink },
  tagline: { fontFamily: StickerFonts.body, fontSize: 15, color: StickerColors.muted },
  empty: { fontFamily: StickerFonts.body, fontSize: 16, color: StickerColors.muted },
  note: { fontFamily: StickerFonts.body, fontSize: 14, color: StickerColors.muted },
});
