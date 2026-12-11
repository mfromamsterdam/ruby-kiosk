/**
 * Money is stored as whole euro cents (4000 = €40) to avoid rounding errors.
 */
export type Cents = number

/** Format for the guest's language, e.g. "€40" (en) or "40 €" (de). Whole amounts without decimals, as in the designs. */
export function formatMoney(cents: Cents, locale: string): string {
  const digits = cents % 100 === 0 ? 0 : 2
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(cents / 100)
}
