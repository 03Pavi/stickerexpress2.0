import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BodyText, Button, DieCard, Field, sharedStyles, SectionLabel } from '@/components/sticker-ui';
import { StickerColors, StickerFonts, StickerSpace } from '@/constants/sticker-theme';
import { useAuth } from '@/lib/auth';
import { formatINR } from '@/lib/currency';
import { type Address, useStore } from '@/lib/store';

type Errors = Partial<Record<keyof Address, string>>;

const EMPTY: Address = { name: '', phone: '', line1: '', city: '', state: '', pincode: '' };

function validate(a: Address): Errors {
  const e: Errors = {};
  if (!a.name.trim()) e.name = 'Enter your name';
  if (!/^[6-9]\d{9}$/.test(a.phone.trim())) e.phone = 'Enter a 10-digit Indian mobile number';
  if (!a.line1.trim()) e.line1 = 'Enter your address';
  if (!a.city.trim()) e.city = 'Enter your city';
  if (!a.state.trim()) e.state = 'Enter your state';
  if (!/^\d{6}$/.test(a.pincode.trim())) e.pincode = 'Enter a 6-digit PIN code';
  return e;
}

export default function CheckoutScreen() {
  const { cart, cartTotal, placeOrder } = useStore();
  const { user } = useAuth();
  const [address, setAddress] = useState<Address>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (!user) {
    return (
      <View style={[sharedStyles.screen, styles.empty]}>
        <Text style={styles.emptyText}>Sign in with Google to place your order. Your orders then show in your account.</Text>
        <Button label="Go to sign in" onPress={() => router.replace('/account')} />
      </View>
    );
  }

  if (cart.length === 0) {
    return (
      <View style={[sharedStyles.screen, styles.empty]}>
        <Text style={styles.emptyText}>Your cart is empty.</Text>
        <Button label="Browse products" onPress={() => router.replace('/shop')} />
      </View>
    );
  }

  function set<K extends keyof Address>(key: K, value: string) {
    setAddress((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    const e = validate(address);
    setErrors(e);
    setSubmitError(null);
    if (Object.keys(e).length > 0) return;

    setBusy(true);
    try {
      const order = await placeOrder({
        ...address,
        phone: address.phone.trim(),
        pincode: address.pincode.trim(),
      });
      router.replace({ pathname: '/order/[id]', params: { id: order.id } });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not place the order. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.content}>
      <SectionLabel>Delivery address</SectionLabel>
      <Field label="Full name" value={address.name} onChangeText={(v) => set('name', v)} error={errors.name} autoComplete="name" />
      <Field
        label="Mobile number"
        value={address.phone}
        onChangeText={(v) => set('phone', v)}
        error={errors.phone}
        keyboardType="phone-pad"
        maxLength={10}
      />
      <Field label="Address" value={address.line1} onChangeText={(v) => set('line1', v)} error={errors.line1} />
      <Field label="City" value={address.city} onChangeText={(v) => set('city', v)} error={errors.city} />
      <Field label="State" value={address.state} onChangeText={(v) => set('state', v)} error={errors.state} />
      <Field
        label="PIN code"
        value={address.pincode}
        onChangeText={(v) => set('pincode', v)}
        error={errors.pincode}
        keyboardType="number-pad"
        maxLength={6}
      />

      <SectionLabel>Summary</SectionLabel>
      <DieCard style={styles.summary}>
        {cart.map((l) => (
          <View key={l.id} style={styles.sumRow}>
            <Text style={styles.sumName}>{l.productName}</Text>
            <Text style={styles.sumValue}>{formatINR(l.lineTotal)}</Text>
          </View>
        ))}
        <View style={[styles.sumRow, styles.sumTotal]}>
          <Text style={styles.sumTotalLabel}>Total (free shipping)</Text>
          <Text style={styles.sumTotalValue}>{formatINR(cartTotal)}</Text>
        </View>
      </DieCard>

      <BodyText muted>
        Payment is not connected in this version. Placing this order records it but does not take payment.
      </BodyText>
      {submitError ? <Text style={styles.submitError}>{submitError}</Text> : null}
      <Button label={busy ? 'Placing order…' : 'Place order'} disabled={busy} onPress={submit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  empty: { padding: StickerSpace.lg, justifyContent: 'center', gap: StickerSpace.md },
  emptyText: { fontFamily: StickerFonts.body, fontSize: 16, color: StickerColors.muted },
  submitError: { fontFamily: StickerFonts.bodySemi, fontSize: 15, color: StickerColors.accentDeep },
  summary: { gap: StickerSpace.sm, backgroundColor: StickerColors.white },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', gap: StickerSpace.sm },
  sumName: { flex: 1, fontFamily: StickerFonts.body, fontSize: 15, color: StickerColors.ink },
  sumValue: { fontFamily: StickerFonts.bodySemi, fontSize: 15, color: StickerColors.ink },
  sumTotal: { borderTopWidth: 2, borderStyle: 'dashed', borderColor: StickerColors.rule, paddingTop: StickerSpace.sm },
  sumTotalLabel: { fontFamily: StickerFonts.bodyBold, fontSize: 16, color: StickerColors.ink },
  sumTotalValue: { fontFamily: StickerFonts.display, fontSize: 20, color: StickerColors.ink },
});
