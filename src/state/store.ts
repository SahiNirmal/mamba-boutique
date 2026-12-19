"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getProduct, getVariant, totalStock } from "@/lib/catalogue";
import { isValidCoupon, priceCart } from "@/lib/pricing";

export const STORAGE_KEY = "clothinghub-demo-state-v1";
export type Line = { sku: string; qty: number };

type Shop = {
  hydrated: boolean; lines: Line[]; wishlist: string[]; coupon: string | null; recent: string[]; lastRemoved: { line: Line; index: number } | null;
  /** Adds up to the available stock across the bag. Returns the units actually added. */
  addLine: (sku: string, qty?: number) => number;
  addLines: (items: { sku: string; qty: number }[]) => number;
  setQty: (sku: string, qty: number) => void;
  removeLine: (sku: string) => void; undoRemove: () => void;
  changeVariant: (oldSku: string, newSku: string) => boolean;
  moveToWishlist: (sku: string) => void;
  toggleWish: (id: string) => boolean; removeWish: (id: string) => void;
  applyCoupon: (code: string) => "applied" | "invalid" | "already"; removeCoupon: () => void;
  clearBag: () => void; pushRecent: (id: string) => void; resetDemo: () => void;
};

const cap = (sku: string) => { const v = getVariant(sku); return v ? totalStock(v) : 0; };
const sanitize = (lines: Line[]): Line[] => {
  const seen = new Map<string, number>();
  for (const l of lines ?? []) { const m = cap(l.sku); if (m > 0 && Number.isFinite(l.qty) && l.qty > 0) seen.set(l.sku, Math.min(m, (seen.get(l.sku) ?? 0) + Math.floor(l.qty))); }
  return [...seen].map(([sku, qty]) => ({ sku, qty }));
};
const memory: Record<string, string> = {};
const safeStorage = {
  getItem: (k: string) => { try { return window.localStorage.getItem(k); } catch { return memory[k] ?? null; } },
  setItem: (k: string, v: string) => { try { window.localStorage.setItem(k, v); } catch { memory[k] = v; } },
  removeItem: (k: string) => { try { window.localStorage.removeItem(k); } catch { delete memory[k]; } },
};

export const useShop = create<Shop>()(persist((set, get) => ({
  hydrated: false, lines: [], wishlist: [], coupon: null, recent: [], lastRemoved: null,
  addLines: (items) => {
    const lines = [...get().lines]; let added = 0;
    for (const it of items) {
      const i = lines.findIndex((l) => l.sku === it.sku), have = i >= 0 ? lines[i].qty : 0;
      const n = Math.max(0, Math.min(it.qty, cap(it.sku) - have)); if (!n) continue;
      added += n; if (i >= 0) lines[i] = { ...lines[i], qty: have + n }; else lines.push({ sku: it.sku, qty: n });
    }
    set({ lines }); return added;
  },
  addLine: (sku, qty = 1) => get().addLines([{ sku, qty }]),
  setQty: (sku, qty) => set({ lines: get().lines.map((l) => (l.sku === sku ? { ...l, qty: Math.max(1, Math.min(qty, cap(sku))) } : l)) }),
  removeLine: (sku) => { const lines = get().lines, index = lines.findIndex((l) => l.sku === sku); if (index < 0) return; set({ lastRemoved: { line: lines[index], index }, lines: lines.filter((l) => l.sku !== sku) }); },
  undoRemove: () => { const r = get().lastRemoved; if (!r) return; const lines = get().lines.filter((l) => l.sku !== r.line.sku); lines.splice(Math.min(r.index, lines.length), 0, r.line); set({ lines: sanitize(lines), lastRemoved: null }); },
  changeVariant: (oldSku, newSku) => {
    if (oldSku === newSku) return true; if (cap(newSku) <= 0) return false;
    const cur = get().lines.find((l) => l.sku === oldSku); if (!cur) return false;
    const rest = get().lines.filter((l) => l.sku !== oldSku), idx = get().lines.findIndex((l) => l.sku === oldSku), ex = rest.find((l) => l.sku === newSku);
    const qty = Math.min(cap(newSku), cur.qty + (ex?.qty ?? 0));
    const lines = rest.filter((l) => l.sku !== newSku); lines.splice(Math.min(idx, lines.length), 0, { sku: newSku, qty }); set({ lines }); return true;
  },
  moveToWishlist: (sku) => { const v = getVariant(sku); if (!v) return; const w = get().wishlist; set({ lines: get().lines.filter((l) => l.sku !== sku), wishlist: w.includes(v.productId) ? w : [...w, v.productId] }); },
  toggleWish: (id) => { const w = get().wishlist, on = !w.includes(id); set({ wishlist: on ? [...w, id] : w.filter((x) => x !== id) }); return on; },
  removeWish: (id) => set({ wishlist: get().wishlist.filter((x) => x !== id) }),
  applyCoupon: (code) => { if (!isValidCoupon(code)) return "invalid"; if (get().coupon) return "already"; set({ coupon: code.trim().toUpperCase() }); return "applied"; },
  removeCoupon: () => set({ coupon: null }),
  clearBag: () => set({ lines: [], coupon: null, lastRemoved: null }),
  pushRecent: (id) => set({ recent: [id, ...get().recent.filter((x) => x !== id)].slice(0, 8) }),
  resetDemo: () => { safeStorage.removeItem(STORAGE_KEY); set({ lines: [], wishlist: [], coupon: null, recent: [], lastRemoved: null }); },
}), {
  name: STORAGE_KEY, version: 1, skipHydration: true, storage: createJSONStorage(() => safeStorage),
  partialize: (s) => ({ lines: s.lines, wishlist: s.wishlist, coupon: s.coupon, recent: s.recent }),
  merge: (saved, cur) => {
    const s = (saved ?? {}) as Partial<Shop>;
    return { ...cur, lines: sanitize(s.lines ?? []), wishlist: (s.wishlist ?? []).filter((id) => !!getProduct(id)), recent: (s.recent ?? []).filter((id) => !!getProduct(id)), coupon: s.coupon && isValidCoupon(s.coupon) ? s.coupon : null };
  },
}));

/** Resolved bag lines with the product, variant and unit price. */
export function resolveLines(lines: Line[]) {
  return lines.flatMap((l) => { const v = getVariant(l.sku), p = v && getProduct(v.productId); return v && p ? [{ ...l, v, p }] : []; });
}
export function totalsFor(lines: Line[], coupon: string | null) {
  const r = resolveLines(lines);
  return priceCart(r.map((x) => ({ sku: x.sku, productId: x.p.id, qty: x.qty, unitPaise: x.p.pricePaise })), coupon);
}
export const bagCount = (s: Pick<Shop, "lines">) => s.lines.reduce((n, l) => n + l.qty, 0);
export const inBag = (lines: Line[], sku: string) => lines.find((l) => l.sku === sku)?.qty ?? 0;

/* ---------- transient UI ---------- */
export type PickerReq = { productId: string; colour?: number; size?: string; mode?: "bag" | "select"; cta?: string; title?: string; blockedSkus?: Record<string, number>; onSelect?: (sku: string, qty: number) => void };
export type Toast = { id: number; msg: string; action?: { label: string; run: () => void } };
type UI = {
  search: boolean; stores: { branch?: string; mode?: "directions" | "contact" } | null; sizeGuide: { chart?: string } | null; picker: PickerReq | null; bag: boolean; mobileMenu: boolean;
  look: string | null; video: string | null; enquiry: { productId?: string; sku?: string } | null; toasts: Toast[]; bump: number;
  set: (p: Partial<UI>) => void; toast: (msg: string, action?: Toast["action"]) => void; dismiss: (id: number) => void; closeAll: () => void;
};
let tid = 0;
export const useUI = create<UI>((set, get) => ({
  search: false, stores: null, sizeGuide: null, picker: null, bag: false, mobileMenu: false, look: null, video: null, enquiry: null, toasts: [], bump: 0,
  set: (p) => set(p),
  toast: (msg, action) => { const id = ++tid; set({ toasts: [...get().toasts.slice(-2), { id, msg, action }], bump: get().bump + 1 }); setTimeout(() => get().dismiss(id), action ? 7000 : 4000); },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  closeAll: () => set({ search: false, stores: null, sizeGuide: null, picker: null, bag: false, mobileMenu: false, look: null, video: null, enquiry: null }),
}));
