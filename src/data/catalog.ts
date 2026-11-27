import { MATERIALS, PRICE_TIERS, SHAPES, SIZES_CM } from '@/constants/sticker-theme';
import { eurToInr } from '@/lib/currency';

export type Category = 'Stickers' | 'Labels' | 'Decals' | 'Transfers' | 'Samples';

export type Product = {
  slug: string;
  name: string;
  category: Category;
  tagline: string;
  description: string;
  /** configurable: shape, material, size and quantity tiers. fixed: one price. quote: no price yet. */
  kind: 'configurable' | 'fixed' | 'quote';
  fixedPriceInr?: number;
  /** Quantity tiers for configurable products, in rupees. */
  tiers?: { qty: number; totalInr: number }[];
};

export const CATEGORIES: Category[] = ['Stickers', 'Labels', 'Decals', 'Transfers', 'Samples'];

/** Sticker options, from the public configurator on stickerapp.eu/custom-stickers. */
export const STICKER_SHAPES = SHAPES;
export const STICKER_MATERIALS = MATERIALS;
export const STICKER_SIZES_CM = SIZES_CM;

/** Quantity tiers in rupees. */
export const INR_TIERS = PRICE_TIERS.map((t) => ({ qty: t.qty, totalInr: eurToInr(t.total) }));

/** Discount against the smallest tier's unit price, as a whole percent. */
export function tierDiscountPercent(tier: { qty: number; totalInr: number }): number {
  const base = INR_TIERS[0].totalInr / INR_TIERS[0].qty;
  const unit = tier.totalInr / tier.qty;
  return Math.round((1 - unit / base) * 100);
}

export const SAMPLE_PACK_INR = eurToInr(2);

export const PRODUCTS: Product[] = [
  {
    slug: 'custom-stickers',
    name: 'Custom stickers',
    category: 'Stickers',
    tagline: 'Custom stickers that last',
    description: 'Waterproof, durable, and precision cut to any shape. Pick a shape, material and size, then upload your artwork.',
    kind: 'configurable',
    tiers: INR_TIERS,
  },
  {
    slug: 'sticker-sheets',
    name: 'Sticker sheets',
    category: 'Stickers',
    tagline: 'Multiple designs',
    description: 'Several designs on one sheet, ready to peel.',
    kind: 'quote',
  },
  {
    slug: 'custom-sticker-packs',
    name: 'Custom sticker packs',
    category: 'Stickers',
    tagline: 'Custom packaging',
    description: 'Stickers packed in your own packaging.',
    kind: 'quote',
  },
  {
    slug: 'heavy-duty-stickers',
    name: 'Heavy duty stickers',
    category: 'Stickers',
    tagline: 'Industrial strength',
    description: 'For tougher surfaces and longer outdoor use.',
    kind: 'quote',
  },
  {
    slug: 'sample-pack',
    name: 'Sample pack',
    category: 'Samples',
    tagline: 'Try before you buy',
    description: 'Get a feel for our sticker materials, laminates and CMYK colour charts before you order.',
    kind: 'fixed',
    fixedPriceInr: SAMPLE_PACK_INR,
  },
  {
    slug: 'labels-on-roll',
    name: 'Labels on roll',
    category: 'Labels',
    tagline: 'Fast, pro-level labeling',
    description: 'High-quality labels on rolls, for products and packaging.',
    kind: 'quote',
  },
  {
    slug: 'custom-decals',
    name: 'Custom decals',
    category: 'Decals',
    tagline: 'Your design, any shape',
    description: 'Larger graphics for smooth surfaces.',
    kind: 'quote',
  },
  {
    slug: 'temporary-tattoo',
    name: 'Temporary tattoos',
    category: 'Transfers',
    tagline: 'Easy-on, easy-off',
    description: 'Temporary tattoo transfers with your design.',
    kind: 'quote',
  },
  {
    slug: 'uv-dtf',
    name: 'UV DTF transfers',
    category: 'Transfers',
    tagline: 'Transfers for hard surfaces',
    description: 'Transfers for hard surfaces such as bottles, cases and tools.',
    kind: 'quote',
  },
  {
    slug: 'dtf-heat-transfers',
    name: 'DTF heat transfers',
    category: 'Transfers',
    tagline: 'Vibrant textile prints',
    description: 'Heat transfers for fabrics, with vibrant colour.',
    kind: 'quote',
  },
  {
    slug: 'epoxy-dome',
    name: 'Epoxy dome stickers',
    category: 'Stickers',
    tagline: 'Tactile 3D effect',
    description: 'A raised, glossy dome finish.',
    kind: 'quote',
  },
  {
    slug: 'hang-tags',
    name: 'Hang tags',
    category: 'Labels',
    tagline: 'Punctured hole',
    description: 'Tags with a punched hole for attaching to products.',
    kind: 'quote',
  },
];

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

/** The "from" price shown on cards: the cheapest option for configurable, the fixed price otherwise. */
export function fromPriceInr(product: Product): number | undefined {
  if (product.kind === 'configurable') return product.tiers?.[0]?.totalInr;
  if (product.kind === 'fixed') return product.fixedPriceInr;
  return undefined;
}
