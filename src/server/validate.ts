export const CATEGORIES = ['Stickers', 'Labels', 'Decals', 'Transfers', 'Samples'] as const;
export const KINDS = ['configurable', 'fixed', 'quote'] as const;
export const ORDER_STATUSES = ['received', 'in_production', 'shipped', 'delivered', 'cancelled'] as const;

type Dict = Record<string, unknown>;

const isInt = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n);
const str = (v: unknown, max = 200): v is string =>
  typeof v === 'string' && v.trim().length > 0 && v.length <= max;

/** Address rules match the mobile checkout. Returns an error message, or null when valid. */
export function checkAddress(a: unknown): string | null {
  if (!a || typeof a !== 'object') return 'Address is required';
  const addr = a as Dict;
  if (!str(addr.name, 80)) return 'Enter your name';
  if (!/^[6-9]\d{9}$/.test(String(addr.phone ?? '').trim())) return 'Enter a 10-digit Indian mobile number';
  if (!str(addr.line1, 200)) return 'Enter your address';
  if (!str(addr.city, 80)) return 'Enter your city';
  if (!str(addr.state, 80)) return 'Enter your state';
  if (!/^\d{6}$/.test(String(addr.pincode ?? '').trim())) return 'Enter a 6-digit PIN code';
  return null;
}

/** Product fields an admin may set. Returns an error message, or null when valid. */
export function checkProduct(p: Dict, { requireSlug = false } = {}): string | null {
  if (requireSlug && !/^[a-z0-9-]{2,60}$/.test(String(p.slug ?? ''))) {
    return 'Slug must be lowercase letters, numbers and dashes';
  }
  if (!str(p.name, 120)) return 'Name is required';
  if (!str(p.tagline, 160)) return 'Tagline is required';
  if (!str(p.description, 1000)) return 'Description is required';
  if (!(CATEGORIES as readonly unknown[]).includes(p.category)) {
    return `Category must be one of ${CATEGORIES.join(', ')}`;
  }
  if (!(KINDS as readonly unknown[]).includes(p.kind)) return `Kind must be one of ${KINDS.join(', ')}`;
  if (typeof p.active !== 'boolean') return 'Active must be true or false';
  if (!isInt(p.sort ?? 0)) return 'Sort must be a whole number';
  if (p.kind === 'fixed' && (!isInt(p.fixedPriceInr) || p.fixedPriceInr <= 0)) {
    return 'Fixed products need a whole-rupee price above 0';
  }
  if (p.kind === 'configurable') {
    if (!Array.isArray(p.tiers) || p.tiers.length === 0) return 'Configurable products need quantity tiers';
    for (const t of p.tiers as Dict[]) {
      if (!isInt(t.qty) || t.qty <= 0 || !isInt(t.totalInr) || t.totalInr <= 0) {
        return 'Each tier needs a whole-number qty and totalInr above 0';
      }
    }
  }
  return null;
}
