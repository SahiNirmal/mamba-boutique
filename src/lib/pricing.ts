/** Single source of truth for offer maths. Used by the combo builder, bag drawer, bag page and checkout. All values in paise. */
export type OfferId = "tracks" | "shirts";
export type Offer = { id: OfferId; title: string; short: string; noun: string; eligibleIds: string[]; units: number; bundlePaise: number };

export const OFFERS: Offer[] = [
  { id: "tracks", title: "Buy Any 2 Track Pants for Just ₹1,199", short: "2 Track Pants", noun: "track pants", eligibleIds: ["tr1", "tr2", "tr3", "tr4"], units: 2, bundlePaise: 119900 },
  { id: "shirts", title: "Pick Any 3 Shirts for ₹1,200", short: "3 Shirts", noun: "shirts", eligibleIds: ["sh1", "sh2", "sh3", "sh4", "sh5", "sh6"], units: 3, bundlePaise: 120000 },
];
export const offerById = (id: string | null | undefined) => OFFERS.find((o) => o.id === id);
export const offerFor = (productId: string) => OFFERS.find((o) => o.eligibleIds.includes(productId));

export const COUPON = { code: "MAMBA10", percent: 10 };
export const isValidCoupon = (code: string) => code.trim().toUpperCase() === COUPON.code;

export type PriceLine = { sku: string; productId: string; qty: number; unitPaise: number };
export type OfferResult = { offer: Offer; eligibleUnits: number; groups: number; savingPaise: number; missing: number; regularGroupPaise: number };
export type Totals = {
  subtotalPaise: number; comboSavingPaise: number; afterComboPaise: number; couponPaise: number; deliveryPaise: number; totalPaise: number;
  units: number; offers: OfferResult[]; lineSavings: number[];
};

export function priceCart(lines: PriceLine[], coupon: string | null = null): Totals {
  const subtotalPaise = lines.reduce((s, l) => s + l.unitPaise * l.qty, 0);
  const lineSavings = lines.map(() => 0);
  const offers: OfferResult[] = [];
  for (const offer of OFFERS) {
    // expand eligible lines into single units, highest price first so the shopper gets the best saving
    const units: { line: number; price: number }[] = [];
    lines.forEach((l, i) => { if (offer.eligibleIds.includes(l.productId)) for (let k = 0; k < l.qty; k++) units.push({ line: i, price: l.unitPaise }); });
    units.sort((a, b) => b.price - a.price);
    const groups = Math.floor(units.length / offer.units);
    let saving = 0, regular = 0;
    for (let g = 0; g < groups; g++) {
      const grp = units.slice(g * offer.units, (g + 1) * offer.units);
      const sum = grp.reduce((s, u) => s + u.price, 0);
      regular = sum;
      const gs = Math.max(0, sum - offer.bundlePaise);
      saving += gs;
      const base = Math.floor(gs / grp.length);
      let rem = gs - base * grp.length;
      grp.forEach((u) => { lineSavings[u.line] += base + (rem-- > 0 ? 1 : 0); });
    }
    const rem = units.length % offer.units;
    offers.push({ offer, eligibleUnits: units.length, groups, savingPaise: saving, missing: units.length > 0 && rem !== 0 ? offer.units - rem : 0, regularGroupPaise: regular });
  }
  const comboSavingPaise = offers.reduce((s, o) => s + o.savingPaise, 0);
  const afterComboPaise = subtotalPaise - comboSavingPaise;
  const couponPaise = coupon && isValidCoupon(coupon) ? Math.round((afterComboPaise * COUPON.percent) / 100) : 0;
  const deliveryPaise = 0;
  return { subtotalPaise, comboSavingPaise, afterComboPaise, couponPaise, deliveryPaise, totalPaise: afterComboPaise - couponPaise + deliveryPaise, units: lines.reduce((s, l) => s + l.qty, 0), offers, lineSavings };
}
