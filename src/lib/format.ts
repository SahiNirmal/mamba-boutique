const whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Formats paise as rupees with Indian digit grouping: 107910 -> ₹1,079.10, 119900 -> ₹1,199 */
export function inr(paise: number): string {
  const sign = paise < 0 ? "−" : "";
  const p = Math.abs(Math.round(paise));
  return `${sign}₹${p % 100 === 0 ? whole.format(p / 100) : cents.format(p / 100)}`;
}
export const pct = (mrp: number, price: number) => (mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);
