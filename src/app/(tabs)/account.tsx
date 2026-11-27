import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BodyText, Button, DieCard, sharedStyles, SectionLabel, Tag } from '@/components/sticker-ui';
import { StickerColors, StickerFonts, StickerSpace } from '@/constants/sticker-theme';
import { useAuth } from '@/lib/auth';

function friendlyAuthError(e: unknown): string {
  const code = typeof e === 'object' && e && 'code' in e ? String((e as { code: string }).code) : '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in was cancelled.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.';
    case 'auth/network-request-failed':
      return 'No connection. Check your internet and try again.';
    case 'auth/unauthorized-domain':
      return 'This site is not allowed to use Google sign-in yet. Add it under Firebase Authentication, Settings, Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'Google sign-in is not turned on in Firebase yet.';
    case 'native-google-unavailable':
      return 'Google sign-in on phones is not set up yet. It works in the web preview for now.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

function AuthCard() {
  const { user, signInWithGoogle, signOut } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function continueWithGoogle() {
    setError(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (e) {
      setError(friendlyAuthError(e));
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <DieCard tone="lime" style={styles.hero}>
        <Text style={styles.heroTitle}>HELLO</Text>
        <BodyText>{user.displayName ?? user.email ?? 'Signed in'}</BodyText>
        {user.email ? <BodyText muted>{user.email}</BodyText> : null}
        <BodyText muted>Your orders now sync to this account.</BodyText>
        <Button label="Sign out" variant="ghost" onPress={() => signOut()} />
      </DieCard>
    );
  }

  return (
    <DieCard tone="lime" style={styles.hero}>
      <Text style={styles.heroTitle}>SIGN IN</Text>
      <BodyText muted>Keep your orders and reorder from any device.</BodyText>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button label={busy ? 'Opening Google…' : 'Continue with Google'} disabled={busy} onPress={continueWithGoogle} />
    </DieCard>
  );
}

export default function AccountScreen() {
  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.content}>
      <AuthCard />

      <View style={styles.section}>
        <SectionLabel>Region</SectionLabel>
        <DieCard style={styles.row}>
          <Text style={styles.rowText}>India</Text>
          <Tag label="₹ INR" tone="ink" />
        </DieCard>
      </View>

      <View style={styles.section}>
        <SectionLabel>Shortcuts</SectionLabel>
        <Button label="My orders" variant="ghost" onPress={() => router.push('/orders')} />
        <Button label="Sample pack" variant="ghost" onPress={() => router.push({ pathname: '/product/[slug]', params: { slug: 'sample-pack' } })} />
        <Button label="Support" variant="ghost" onPress={() => router.push('/support')} />
      </View>

      <Text style={styles.foot}>StickerApp · Prices in rupees · Shipping is free</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: StickerColors.accent2, gap: StickerSpace.sm, padding: StickerSpace.lg },
  heroTitle: { fontFamily: StickerFonts.display, fontSize: 30, color: StickerColors.ink },
  section: { gap: StickerSpace.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: StickerColors.white },
  rowText: { fontFamily: StickerFonts.bodyBold, fontSize: 17, color: StickerColors.ink },
  foot: { fontFamily: StickerFonts.body, fontSize: 13, color: StickerColors.muted, textAlign: 'center' },
  error: { fontFamily: StickerFonts.bodySemi, fontSize: 14, color: StickerColors.accentDeep },
});
