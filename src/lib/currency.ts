/**
 * Rupee pricing.
 *
 * The source price list is the EUR list on stickerapp.eu. The app shows rupees,
 * converted with EUR_TO_INR and rounded to the nearest ₹10.
 *
 * PLACEHOLDER: 90 is not a live rate. Set it to the rate you want to charge.
 */
export const EUR_TO_INR = 90;

export function eurToInr(eur: number): number {
  return Math.round((eur * EUR_TO_INR) / 10) * 10;
}

/** Indian digit grouping: ₹1,23,456.78 */
export function formatINR(amount: number, decimals = 0): string {
  const fixed = Math.abs(amount).toFixed(decimals);
  const [intPart, frac] = fixed.split('.');
  let out = intPart.length > 3 ? intPart.slice(-3) : intPart;
  let rest = intPart.length > 3 ? intPart.slice(0, -3) : '';
  while (rest.length > 2) {
    out = `${rest.slice(-2)},${out}`;
    rest = rest.slice(0, -2);
  }
  if (rest) out = `${rest},${out}`;
  const sign = amount < 0 ? '-' : '';
  return `${sign}₹${out}${frac ? `.${frac}` : ''}`;
}
