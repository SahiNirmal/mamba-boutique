import { products, completeTheLook, type Product } from "@/data/products";
import { imgPath } from "./config";
import { pct } from "./format";

export type Stock = { thane: number; mulund: number };
export type Media = { src: string; alt: string; kind: "front" | "back" | "model" | "fabric" };
export type Variant = { sku: string; productId: string; colourIndex: number; colourName: string; colourHex: string; size: string; media: Media[]; stock: Stock };

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
/** Sample availability only. Fixed overrides match section 07 of the brief. */
const OVERRIDES: Record<string, Stock> = { "tr1-0-L": { thane: 3, mulund: 0 }, "tr1-2-XL": { thane: 2, mulund: 4 }, "tr1-1-XXL": { thane: 0, mulund: 0 } };
function stockFor(id: string, ci: number, size: string): Stock {
  const k = `${id}-${ci}-${size}`;
  if (OVERRIDES[k]) return OVERRIDES[k];
  const h = hash(k), t = h % 9, m = (h >>> 5) % 9;
  return { thane: t < 2 ? 0 : t - 1, mulund: m < 2 ? 0 : m - 1 };
}

function build(p: Product): Variant[] {
  const out: Variant[] = [];
  p.colours.forEach((c, ci) => {
    const views = (["front", "back", "model", "fabric"] as const).map((kind) => ({
      kind, src: imgPath(p.id, ci, kind),
      alt: `${p.title} in ${c.name}, ${{ front: "front view", back: "back view", model: "worn by a model", fabric: "fabric close-up" }[kind]}`,
    }));
    p.sizes.forEach((size) => out.push({ sku: `MB-${p.id.toUpperCase()}-${c.name.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase()}-${size.replace(/[^A-Za-z0-9]/g, "")}`, productId: p.id, colourIndex: ci, colourName: c.name, colourHex: c.hex, size, media: views, stock: stockFor(p.id, ci, size) }));
  });
  return out;
}
const byProduct = new Map<string, Variant[]>(products.map((p) => [p.id, build(p)]));
const bySku = new Map<string, Variant>(); byProduct.forEach((vs) => vs.forEach((v) => bySku.set(v.sku, v)));
const byId = new Map(products.map((p) => [p.id, p])), bySlug = new Map(products.map((p) => [p.slug, p]));

/** Catalogue interface. Swap `localCatalogue` for an API-backed implementation later. */
export interface Catalogue { all(): Product[]; byId(id: string): Product | undefined; bySlug(slug: string): Product | undefined; variants(productId: string): Variant[]; variant(sku: string): Variant | undefined }
export const localCatalogue: Catalogue = { all: () => products, byId: (i) => byId.get(i), bySlug: (s) => bySlug.get(s), variants: (i) => byProduct.get(i) ?? [], variant: (s) => bySku.get(s) };

export const getProduct = (id: string) => localCatalogue.byId(id);
export const getBySlug = (s: string) => localCatalogue.bySlug(s);
export const variantsOf = (id: string) => localCatalogue.variants(id);
export const getVariant = (sku: string) => localCatalogue.variant(sku);
export const allVariants = () => [...bySku.values()];
export const findVariant = (id: string, colour: number, size: string) => variantsOf(id).find((v) => v.colourIndex === colour && v.size === size);
export const totalStock = (v: Pick<Variant, "stock">) => v.stock.thane + v.stock.mulund;
export const discountOf = (p: Product) => pct(p.mrpPaise, p.pricePaise);
export const colourIndexByName = (p: Product, name?: string | null) => Math.max(0, p.colours.findIndex((c) => c.name.toLowerCase() === (name ?? "").toLowerCase()));
export const lookFor = (p: Product) => (completeTheLook[p.category] ?? completeTheLook[p.department === "kids" ? "kids" : p.department] ?? []).filter((i) => i !== p.id).slice(0, 4);
export const isNew = (p: Product) => p.tags.includes("new");
export const productImage = (p: Product, ci = 0, view: "front" | "back" | "model" | "fabric" = "front") => imgPath(p.id, ci, view);

/* ---------- search ---------- */
const hay = (p: Product) => [p.title, p.department, p.category.replace(/-/g, " "), p.category, ...p.tags, ...p.colours.map((c) => c.name), ...variantsOf(p.id).filter((v) => v.size === p.sizes[0]).map((v) => v.sku)].join(" ").toLowerCase();
const hayCache = new Map<string, string>();
export function matchesQuery(p: Product, q: string) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  let h = hayCache.get(p.id); if (!h) { h = hay(p) + " " + variantsOf(p.id).map((v) => v.sku.toLowerCase()).join(" "); hayCache.set(p.id, h); }
  return terms.every((t) => h!.includes(t));
}
export const search = (q: string) => products.filter((p) => matchesQuery(p, q));

/* ---------- filters ---------- */
export type Filters = { dept?: string; categories: string[]; q: string; tag?: string; budget?: number; min: number; max: number; sizes: string[]; colours: string[]; stock: boolean; disc: number; sort: string };
export const SORTS = [["recommended", "Recommended"], ["newest", "Newest First"], ["price-asc", "Price Low to High"], ["price-desc", "Price High to Low"], ["discount", "Highest Discount"]] as const;
export function applyFilters(list: Product[], f: Filters): Product[] {
  const out = list.filter((p) => {
    if (f.dept && p.department !== f.dept) return false;
    if (f.categories.length && !f.categories.includes(p.category)) return false;
    if (f.tag && !p.tags.includes(f.tag)) return false;
    if (f.budget && !(p.pricePaise < f.budget * 100)) return false;
    if (p.pricePaise < f.min * 100 || p.pricePaise > f.max * 100) return false;
    if (f.disc && discountOf(p) < f.disc) return false;
    if (f.q && !matchesQuery(p, f.q)) return false;
    if (f.sizes.length || f.colours.length || f.stock)
      return variantsOf(p.id).some((v) => (!f.sizes.length || f.sizes.includes(v.size)) && (!f.colours.length || f.colours.includes(v.colourName)) && (!f.stock || totalStock(v) > 0));
    return true;
  });
  const tie = (a: Product, b: Product) => a.id.localeCompare(b.id);
  const cmp: Record<string, (a: Product, b: Product) => number> = {
    recommended: (a, b) => a.rank - b.rank, newest: (a, b) => b.releasedAt.localeCompare(a.releasedAt),
    "price-asc": (a, b) => a.pricePaise - b.pricePaise, "price-desc": (a, b) => b.pricePaise - a.pricePaise, discount: (a, b) => discountOf(b) - discountOf(a),
  };
  const c = cmp[f.sort] ?? cmp.recommended;
  return out.sort((a, b) => c(a, b) || tie(a, b));
}
export const DEPT_CATEGORIES = (dept?: string) => {
  const m = new Map<string, number>();
  products.filter((p) => !dept || p.department === dept).forEach((p) => m.set(p.category, (m.get(p.category) ?? 0) + 1));
  return [...m.entries()];
};
