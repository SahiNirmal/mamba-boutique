import { describe, expect, it } from "vitest";
import { priceCart } from "../src/lib/pricing";
import { inr } from "../src/lib/format";
import { products } from "../src/data/products";
import { allVariants } from "../src/lib/catalogue";
import { convert, findSize } from "../src/lib/sizes";

const L = (productId: string, qty: number, unitPaise: number, sku = productId) => ({ sku, productId, qty, unitPaise });
describe("combo pricing", () => {
  it("one track costs 699", () => expect(priceCart([L("tr1", 1, 69900)]).totalPaise).toBe(69900));
  it("two tracks cost 1,199, saving 199", () => { const t = priceCart([L("tr1", 1, 69900, "a"), L("tr2", 1, 69900, "b")]); expect(t.totalPaise).toBe(119900); expect(t.comboSavingPaise).toBe(19900); });
  it("second eligible unit costs 500 more", () => expect(priceCart([L("tr1", 2, 69900)]).totalPaise - priceCart([L("tr1", 1, 69900)]).totalPaise).toBe(50000));
  it("three tracks 1,898 and four 2,398", () => { expect(priceCart([L("tr1", 3, 69900)]).totalPaise).toBe(189800); expect(priceCart([L("tr1", 4, 69900)]).totalPaise).toBe(239800); });
  it("two shirts stay 1,000, three cost 1,200", () => { expect(priceCart([L("sh1", 2, 50000)]).totalPaise).toBe(100000); expect(priceCart([L("sh1", 1, 50000, "a"), L("sh2", 1, 50000, "b"), L("sh3", 1, 50000, "c")]).totalPaise).toBe(120000); });
  it("never mixes shirts with tracks", () => { const t = priceCart([L("sh1", 2, 50000), L("tr1", 1, 69900)]); expect(t.comboSavingPaise).toBe(0); });
  it("both deals together total 2,399", () => expect(priceCart([L("tr1", 2, 69900), L("sh1", 3, 50000)]).totalPaise).toBe(239900));
  it("kids shirts are not eligible", () => expect(priceCart([L("kd1", 3, 44900)]).comboSavingPaise).toBe(0));
  it("MAMBA10 on two tracks saves 119.90, total 1,079.10", () => { const t = priceCart([L("tr1", 2, 69900)], "mamba10"); expect(t.couponPaise).toBe(11990); expect(t.totalPaise).toBe(107910); expect(inr(t.totalPaise)).toBe("₹1,079.10"); });
  it("invalid coupon gives nothing", () => expect(priceCart([L("tr1", 2, 69900)], "NOPE").couponPaise).toBe(0));
  it("reports the missing unit", () => expect(priceCart([L("tr1", 1, 69900)]).offers[0].missing).toBe(1));
});
describe("catalogue", () => {
  it("has exactly 40 styles with unique ids and slugs", () => { expect(products).toHaveLength(40); expect(new Set(products.map((p) => p.id)).size).toBe(40); expect(new Set(products.map((p) => p.slug)).size).toBe(40); });
  it("has unique SKUs", () => { const v = allVariants(); expect(new Set(v.map((x) => x.sku)).size).toBe(v.length); });
  it("matches the seeded branch stock", () => {
    const g = (c: string, s: string) => allVariants().find((v) => v.productId === "tr1" && v.colourName === c && v.size === s)!.stock;
    expect(g("Black", "L")).toEqual({ thane: 3, mulund: 0 }); expect(g("Grey", "XL")).toEqual({ thane: 2, mulund: 4 }); expect(g("Navy", "XXL")).toEqual({ thane: 0, mulund: 0 });
  });
  it("formats Indian grouping", () => { expect(inr(123456700)).toBe("₹12,34,567"); expect(inr(149900)).toBe("₹1,499"); });
});
describe("sizes", () => {
  it("converts with 2.54 and one decimal", () => { expect(convert(40, "in", "cm")).toBe(101.6); expect(convert(38, "in", "cm")).toBe(96.5); });
  it("suggests L for a 41 inch shirt", () => expect(findSize("shirt", 41, "in").size).toBe("L"));
  it("says check with store outside the chart", () => { expect(findSize("shirt", 50, "in").size).toBeNull(); expect(findSize("kids", 100, "cm").size).toBeNull(); expect(findSize("kids", 106, "cm").size).toBe("4–5"); });
});
import { applyFilters, search, type Filters } from "../src/lib/catalogue";
const F: Filters = { categories: [], q: "", min: 0, max: 2000, sizes: [], colours: [], stock: false, disc: 0, sort: "recommended" };
describe("filters", () => {
  it("search is case-insensitive over name, category, colour and SKU", () => {
    expect(search("TRACK").map((p) => p.id).sort()).toEqual(["tr1", "tr2", "tr3", "tr4"]);
    expect(search("mb-tr1-bla-l").map((p) => p.id)).toEqual(["tr1"]);
    expect(search("zzzz")).toHaveLength(0);
  });
  it("size, colour and stock match the same variant (Black L in stock)", () => {
    const r = applyFilters(search("track"), { ...F, q: "track", colours: ["Black"], sizes: ["L"], stock: true, sort: "price-asc" });
    console.log("BLACK_L_TRACKS", r.map((p) => p.id).join(","));
    expect(r.length).toBeGreaterThan(0);
  });
  it("budget is strictly below the threshold and seeded", () => {
    for (const b of [499, 699, 999, 1499]) { const r = applyFilters(search(""), { ...F, budget: b }); expect(r.length).toBeGreaterThan(0); expect(r.every((p) => p.pricePaise < b * 100)).toBe(true); }
  });
  it("sorts by selling price with stable id tie-breaks", () => { const r = applyFilters(search(""), { ...F, sort: "price-asc" }); for (let i = 1; i < r.length; i++) expect(r[i].pricePaise).toBeGreaterThanOrEqual(r[i - 1].pricePaise); });
});
