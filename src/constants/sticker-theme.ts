/**
 * StickerApp "Sticker" theme (Hallmark, playful genre).
 * Warm off-white sheet, warm black ink, pink and lime fills, hard offset shadows.
 * Values come from the theme spec; oklch is converted to hex for React Native.
 */

export const StickerColors = {
  paper: '#F7F2EA',
  paper2: '#F0E9DE',
  ink: '#2A251E',
  ink2: '#3F3A31',
  muted: '#7A6F60',
  rule: '#E4DCCE',
  white: '#FFFCF8',
  accent: '#E8246B', // hot pink: fills that act (primary, price)
  accentDeep: '#C41C58',
  accent2: '#D6F26B', // lime: fills that mark (tag, count, highlight)
  slot: '#FCEFF4',
} as const;

export const StickerFonts = {
  display: 'BowlbyOneSC_400Regular',
  body: 'SofiaSans_400Regular',
  bodySemi: 'SofiaSans_600SemiBold',
  bodyBold: 'SofiaSans_700Bold',
} as const;

export const StickerRadius = {
  card: 18,
  photo: 22,
  pill: 999,
} as const;

export const StickerSpace = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 36,
} as const;

/** Die-cut: thick white border, hard offset shadow with no blur. */
export const DieCut = {
  borderWidth: 6,
  borderColor: StickerColors.white,
  shadowColor: StickerColors.ink,
  shadowOpacity: 1,
  shadowRadius: 0,
  shadowOffset: { width: 5, height: 6 },
  elevation: 0,
} as const;

/** Option lists, taken from the public configurator at stickerapp.eu/custom-stickers. */
export const SHAPES = ['Die cut', 'Contour cut', 'Square', 'Circle', 'Rounded corners'] as const;

export const MATERIALS = [
  'Vinyl',
  'Holographic',
  'Transparent',
  'Glitter',
  'Mirror',
  'Pixie Dust',
  'Prismatic',
  'Brushed Aluminum',
  'Kraft Paper',
  'Hi-Tack Vinyl',
  'Low-Tack Vinyl',
  'Reflective',
  'Glow In The Dark',
] as const;

export const SIZES_CM = [4, 6, 8, 10, 12, 14, 18, 20, 24] as const;

/** Quantity tiers and total prices in EUR, as shown on the public site. */
export const PRICE_TIERS: { qty: number; total: number }[] = [
  { qty: 44, total: 29 },
  { qty: 50, total: 31 },
  { qty: 100, total: 45 },
  { qty: 200, total: 66 },
  { qty: 300, total: 83 },
  { qty: 500, total: 111 },
  { qty: 600, total: 124 },
  { qty: 900, total: 158 },
  { qty: 1200, total: 189 },
];

export function unitPrice(tier: { qty: number; total: number }): number {
  return tier.total / tier.qty;
}

/** Discount against the smallest tier's unit price, rounded to a whole percent. */
export function discountPercent(tier: { qty: number; total: number }): number {
  const base = unitPrice(PRICE_TIERS[0]);
  return Math.round((1 - unitPrice(tier) / base) * 100);
}
