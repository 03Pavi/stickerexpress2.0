import * as ImagePicker from 'expo-image-picker';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  BodyText,
  Button,
  Chip,
  DieCard,
  Headline,
  SectionLabel,
  sharedStyles,
  Stepper,
  Tag,
} from '@/components/sticker-ui';
import { StickerColors, StickerFonts, StickerSpace } from '@/constants/sticker-theme';
import {
  type Product,
  STICKER_MATERIALS,
  STICKER_SHAPES,
  STICKER_SIZES_CM,
} from '@/data/catalog';
import { useCatalog } from '@/lib/catalog';
import { formatINR } from '@/lib/currency';
import { type ArtworkRef, useStore } from '@/lib/store';

export default function ProductScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { products, loading } = useCatalog();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    return (
      <View style={[sharedStyles.screen, styles.notFound]}>
        <Stack.Screen options={{ title: loading ? 'Loading' : 'Not found' }} />
        <Text style={styles.notFoundText}>{loading ? 'Loading product…' : 'We could not find that product.'}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.content}>
      <Stack.Screen options={{ title: product.name }} />
      <Headline>{product.name.toUpperCase()}</Headline>
      <BodyText muted>{product.description}</BodyText>
      {product.kind === 'configurable' ? <StickerConfigurator product={product} /> : null}
      {product.kind === 'fixed' ? <FixedPriceProduct product={product} /> : null}
      {product.kind === 'quote' ? <QuoteOnlyProduct /> : null}
    </ScrollView>
  );
}

function StickerConfigurator({ product }: { product: Product }) {
  const { addLine } = useStore();
  const [shape, setShape] = useState<string>(STICKER_SHAPES[0]);
  const [material, setMaterial] = useState<string>(STICKER_MATERIALS[0]);
  const [sizeCm, setSizeCm] = useState<number>(8);
  const tiers = product.tiers ?? [];
  const [tierIndex, setTierIndex] = useState(2);
  const base = tiers[0] ? tiers[0].totalInr / tiers[0].qty : 0;
  const discountOf = (t: { qty: number; totalInr: number }) =>
    base > 0 ? Math.round((1 - t.totalInr / t.qty / base) * 100) : 0;
  const [artwork, setArtwork] = useState<ArtworkRef | undefined>(undefined);

  const tier = tiers[Math.min(tierIndex, tiers.length - 1)];
  if (!tier) return <Text style={styles.notFoundText}>This product has no prices yet.</Text>;

  async function pickArtwork() {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      setArtwork({ uri: asset.uri, name: asset.fileName ?? 'artwork' });
    }
  }

  function addToCart() {
    if (!artwork) return;
    addLine({
      productSlug: product.slug,
      productName: product.name,
      summary: `${shape} · ${material} · ${sizeCm}×${sizeCm} cm · ${tier.qty} pcs`,
      qty: tier.qty,
      lineTotal: tier.totalInr,
      options: { shape, material, sizeCm },
      artwork,
    });
    router.push('/cart');
  }

  return (
    <>
      <SectionLabel>Shape</SectionLabel>
      <View style={sharedStyles.wrap}>
        {STICKER_SHAPES.map((s) => (
          <Chip key={s} label={s} selected={s === shape} onPress={() => setShape(s)} />
        ))}
      </View>

      <SectionLabel>Material</SectionLabel>
      <View style={sharedStyles.wrap}>
        {STICKER_MATERIALS.map((m) => (
          <Chip key={m} label={m} selected={m === material} onPress={() => setMaterial(m)} />
        ))}
      </View>

      <SectionLabel>Size, cm (square)</SectionLabel>
      <View style={sharedStyles.wrap}>
        {STICKER_SIZES_CM.map((s) => (
          <Chip key={s} label={`${s}×${s}`} selected={s === sizeCm} onPress={() => setSizeCm(s)} />
        ))}
      </View>

      <SectionLabel>Quantity</SectionLabel>
      <View style={styles.tiers}>
        {tiers.map((t, i) => {
          const on = i === tierIndex;
          const off = discountOf(t);
          return (
            <Button
              key={t.qty}
              variant={on ? 'primary' : 'ghost'}
              label={`${t.qty} pcs · ${formatINR(t.totalInr)}${off > 0 ? ` · −${off}%` : ''}`}
              onPress={() => setTierIndex(i)}
            />
          );
        })}
      </View>

      <SectionLabel>Artwork</SectionLabel>
      <DieCard style={styles.drop}>
        <Text style={styles.dropTitle}>{artwork ? artwork.name : 'No artwork yet'}</Text>
        <BodyText muted>{artwork ? 'Tap to choose a different image.' : 'Choose an image from your photos to print.'}</BodyText>
        <Button label={artwork ? 'Change artwork' : 'Upload artwork'} variant="ghost" onPress={pickArtwork} />
      </DieCard>

      <DieCard tone="lime" style={styles.total}>
        <Text style={styles.totalLabel}>{tier.qty} stickers</Text>
        <Text style={styles.totalFigure}>{formatINR(tier.totalInr)}</Text>
        <Text style={styles.totalUnit}>
          {formatINR(tier.totalInr / tier.qty, 2)} each · {shape.toLowerCase()} · {material} · {sizeCm}×{sizeCm} cm
        </Text>
      </DieCard>

      <Button label={artwork ? 'Add to cart' : 'Upload artwork to add to cart'} disabled={!artwork} onPress={addToCart} />
    </>
  );
}

function FixedPriceProduct({ product }: { product: Product }) {
  const { addLine } = useStore();
  const [qty, setQty] = useState(1);
  const unit = product.fixedPriceInr ?? 0;

  return (
    <>
      <DieCard tone="lime" style={styles.total}>
        <Tag label={product.category} tone="ink" />
        <Text style={styles.totalFigure}>{formatINR(unit)}</Text>
        <Text style={styles.totalUnit}>per pack · {product.tagline}</Text>
      </DieCard>
      <SectionLabel>Packs</SectionLabel>
      <Stepper value={qty} onChange={setQty} min={1} max={10} />
      <Button
        label={`Add ${qty} to cart · ${formatINR(unit * qty)}`}
        onPress={() => {
          addLine({
            productSlug: product.slug,
            productName: product.name,
            summary: `${qty} × pack`,
            qty,
            lineTotal: unit * qty,
          });
          router.push('/cart');
        }}
      />
    </>
  );
}

function QuoteOnlyProduct() {
  return (
    <DieCard style={styles.total}>
      <Text style={styles.totalLabel}>Quote on request</Text>
      <BodyText muted>
        Quote requests for this product are not in the app yet. Until then, this item cannot be added to your cart.
      </BodyText>
      <Button label="Request a quote (coming soon)" disabled />
    </DieCard>
  );
}

const styles = StyleSheet.create({
  notFound: { padding: StickerSpace.lg, justifyContent: 'center' },
  notFoundText: { fontFamily: StickerFonts.body, fontSize: 16, color: StickerColors.muted },
  tiers: { gap: StickerSpace.xs },
  drop: { gap: StickerSpace.xs, backgroundColor: StickerColors.slot },
  dropTitle: { fontFamily: StickerFonts.bodyBold, fontSize: 17, color: StickerColors.ink },
  total: { gap: StickerSpace.xs, padding: StickerSpace.lg },
  totalLabel: { fontFamily: StickerFonts.bodyBold, fontSize: 15, color: StickerColors.ink },
  totalFigure: { fontFamily: StickerFonts.display, fontSize: 52, lineHeight: 54, color: StickerColors.ink },
  totalUnit: { fontFamily: StickerFonts.body, fontSize: 15, lineHeight: 22, color: StickerColors.ink },
});
