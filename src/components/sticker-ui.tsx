import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native';

import {
  DieCut,
  StickerColors,
  StickerFonts,
  StickerRadius,
  StickerSpace,
} from '@/constants/sticker-theme';

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'ghost';
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        primary ? styles.btnPrimary : styles.btnGhost,
        disabled && styles.dim,
        pressed && !disabled && styles.pressed,
        style,
      ]}>
      <Text
        style={[styles.btnText, primary ? styles.btnTextPrimary : styles.btnTextGhost]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.chipOn, pressed && styles.pressed]}>
      <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

/** A raised die-cut surface. */
export function DieCard({
  children,
  tone = 'white',
  style,
}: {
  children: ReactNode;
  tone?: 'white' | 'lime' | 'ink' | 'pink';
  style?: ViewStyle;
}) {
  const bg =
    tone === 'lime'
      ? StickerColors.accent2
      : tone === 'ink'
        ? StickerColors.ink
        : tone === 'pink'
          ? StickerColors.accent
          : StickerColors.white;
  return <View style={[styles.card, { backgroundColor: bg }, style]}>{children}</View>;
}

export function Tag({ label, tone = 'lime' }: { label: string; tone?: 'lime' | 'ink' }) {
  return (
    <View style={[styles.tag, tone === 'ink' && styles.tagInk]}>
      <Text style={[styles.tagText, tone === 'ink' && styles.tagTextInk]}>{label}</Text>
    </View>
  );
}

export function Field({
  label,
  error,
  ...input
}: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor={StickerColors.muted}
        {...input}
        style={[styles.input, error ? styles.inputError : null]}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

export function Stepper({
  value,
  onChange,
  min = 1,
  max = 99,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease"
        disabled={value <= min}
        onPress={() => onChange(Math.max(min, value - 1))}
        style={[styles.stepBtn, value <= min && styles.dim]}>
        <Text style={styles.stepText}>−</Text>
      </Pressable>
      <Text style={styles.stepValue}>{value}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase"
        disabled={value >= max}
        onPress={() => onChange(Math.min(max, value + 1))}
        style={[styles.stepBtn, value >= max && styles.dim]}>
        <Text style={styles.stepText}>+</Text>
      </Pressable>
    </View>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <Text style={styles.sectionLabel}>{children}</Text>;
}

export function Headline({ children }: { children: ReactNode }) {
  return <Text style={styles.headline}>{children}</Text>;
}

export function BodyText({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  return <Text style={[styles.body, muted && styles.bodyMuted]}>{children}</Text>;
}

export const sharedStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: StickerColors.paper },
  // Bottom room clears the floating dock (about 66px) plus the home indicator.
  content: { padding: StickerSpace.lg, gap: StickerSpace.lg, paddingBottom: 120 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: StickerSpace.sm, alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: StickerSpace.xs },
});

const styles = StyleSheet.create({
  btn: {
    height: 52,
    paddingHorizontal: StickerSpace.lg,
    borderRadius: StickerRadius.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnPrimary: {
    backgroundColor: StickerColors.accent,
    borderWidth: 5,
    borderColor: StickerColors.white,
    shadowColor: StickerColors.ink,
    shadowOpacity: 1,
    shadowRadius: 0,
    shadowOffset: { width: 4, height: 5 },
  },
  btnGhost: { borderWidth: 2, borderColor: StickerColors.ink, backgroundColor: 'transparent' },
  btnText: { fontFamily: StickerFonts.bodyBold, fontSize: 16 },
  btnTextPrimary: { color: StickerColors.white },
  btnTextGhost: { color: StickerColors.ink },
  dim: { opacity: 0.45 },
  pressed: { opacity: 0.8 },
  chip: {
    paddingHorizontal: StickerSpace.md,
    height: 38,
    borderRadius: StickerRadius.pill,
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: StickerColors.ink,
    backgroundColor: StickerColors.white,
  },
  chipOn: { backgroundColor: StickerColors.ink },
  chipText: { fontFamily: StickerFonts.bodySemi, fontSize: 15, color: StickerColors.ink },
  chipTextOn: { color: StickerColors.white },
  card: { borderRadius: StickerRadius.card, ...DieCut, padding: StickerSpace.md, gap: StickerSpace.xs },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: StickerSpace.sm,
    paddingVertical: 3,
    borderRadius: StickerRadius.pill,
    backgroundColor: StickerColors.accent2,
  },
  tagInk: { backgroundColor: StickerColors.ink },
  tagText: { fontFamily: StickerFonts.bodyBold, fontSize: 13, color: StickerColors.ink },
  tagTextInk: { color: StickerColors.white },
  field: { gap: 6 },
  fieldLabel: { fontFamily: StickerFonts.bodyBold, fontSize: 14, color: StickerColors.muted },
  input: {
    minHeight: 48,
    borderWidth: 2,
    borderColor: StickerColors.ink,
    borderRadius: StickerRadius.card,
    paddingHorizontal: StickerSpace.md,
    fontFamily: StickerFonts.body,
    fontSize: 16,
    color: StickerColors.ink,
    backgroundColor: StickerColors.white,
  },
  inputError: { borderColor: StickerColors.accentDeep },
  errorText: { fontFamily: StickerFonts.bodySemi, fontSize: 13, color: StickerColors.accentDeep },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: StickerSpace.sm },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: StickerColors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: StickerColors.white,
  },
  stepText: { fontFamily: StickerFonts.bodyBold, fontSize: 22, color: StickerColors.ink },
  stepValue: {
    minWidth: 40,
    textAlign: 'center',
    fontFamily: StickerFonts.bodyBold,
    fontSize: 18,
    color: StickerColors.ink,
  },
  sectionLabel: { fontFamily: StickerFonts.bodyBold, fontSize: 15, color: StickerColors.muted },
  headline: { fontFamily: StickerFonts.display, fontSize: 34, lineHeight: 36, color: StickerColors.ink },
  body: { fontFamily: StickerFonts.body, fontSize: 16, lineHeight: 23, color: StickerColors.ink },
  bodyMuted: { color: StickerColors.muted },
});
