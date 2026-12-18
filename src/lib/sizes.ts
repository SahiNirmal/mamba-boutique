import type { SizeChartId } from "@/data/products";
export type Unit = "in" | "cm";
type Val = number | [number, number];
export type Chart = {
  id: SizeChartId; title: string; sourceUnit: Unit; illustrative: boolean; measure: string; inputLabel: string;
  cols: { key: string; label: string; unit: Unit | null }[]; rows: { size: string; vals: Record<string, Val> }[]; how: string[];
};
/** Convert from the original source value (1 inch = 2.54 cm) and round to one decimal place. */
export const convert = (v: number, from: Unit, to: Unit) => Number(((from === to ? v : from === "in" ? v * 2.54 : v / 2.54)).toFixed(1));
export const fmtVal = (v: Val, from: Unit | null, to: Unit) => {
  const f = (n: number) => String(from ? convert(n, from, to) : n);
  return Array.isArray(v) ? `${f(v[0])}–${f(v[1])}` : f(v);
};
const r = (size: string, vals: Record<string, Val>) => ({ size, vals });
export const CHARTS: Chart[] = [
  { id: "shirt", title: "Shirts and tops", sourceUnit: "in", illustrative: true, measure: "chest", inputLabel: "Chest of a shirt that fits you (flat, doubled)",
    cols: [{ key: "chest", label: "Chest circumference", unit: "in" }, { key: "back", label: "Back length", unit: "in" }, { key: "shoulder", label: "Shoulder width", unit: "in" }],
    rows: [r("S", { chest: 38, back: 27, shoulder: 17 }), r("M", { chest: 40, back: 28, shoulder: 18 }), r("L", { chest: 42, back: 29, shoulder: 19 }), r("XL", { chest: 44, back: 30, shoulder: 20 })],
    how: ["Lay a similar shirt that fits you well flat on a table.", "Measure from armpit to armpit and double it for the chest.", "Measure from the collar seam to the hem for the length.", "Measure from shoulder seam to shoulder seam for the width."] },
  { id: "kurta", title: "Kurtas", sourceUnit: "in", illustrative: true, measure: "chest", inputLabel: "Chest of a kurta that fits you (flat, doubled)",
    cols: [{ key: "chest", label: "Chest circumference", unit: "in" }, { key: "len", label: "Length", unit: "in" }, { key: "shoulder", label: "Shoulder width", unit: "in" }],
    rows: [r("S", { chest: 38, len: 38, shoulder: 17 }), r("M", { chest: 40, len: 39, shoulder: 18 }), r("L", { chest: 42, len: 40, shoulder: 19 }), r("XL", { chest: 44, len: 41, shoulder: 20 }), r("XXL", { chest: 46, len: 42, shoulder: 21 })],
    how: ["Lay a kurta that fits you flat.", "Measure armpit to armpit and double it for the chest.", "Measure from the collar seam to the hem for the length."] },
  { id: "trouser", title: "Jeans and cargo pants", sourceUnit: "in", illustrative: true, measure: "waist", inputLabel: "Your waist",
    cols: [{ key: "waist", label: "Waist", unit: "in" }, { key: "len", label: "Length", unit: "in" }],
    rows: [r("30", { waist: 30, len: 39 }), r("32", { waist: 32, len: 40 }), r("34", { waist: 34, len: 40.5 }), r("36", { waist: 36, len: 41 }), r("38", { waist: 38, len: 41.5 })],
    how: ["Measure around your waist where you wear your trousers.", "Keep the tape snug but not tight.", "For length, measure from the waistband to the ankle on a pair that fits."] },
  { id: "track", title: "Track pants", sourceUnit: "in", illustrative: true, measure: "waist", inputLabel: "Your waist",
    cols: [{ key: "waist", label: "Waist range", unit: "in" }, { key: "len", label: "Length", unit: "in" }],
    rows: [r("S", { waist: [28, 30], len: 38 }), r("M", { waist: [31, 32], len: 39 }), r("L", { waist: [33, 34], len: 40 }), r("XL", { waist: [35, 36], len: 40.5 }), r("XXL", { waist: [37, 38], len: 41 })],
    how: ["Measure around your natural waist.", "Track pants stretch, so the chart shows a waist range for each size."] },
  { id: "footwear", title: "Footwear", sourceUnit: "cm", illustrative: true, measure: "foot", inputLabel: "Your foot length",
    cols: [{ key: "foot", label: "Foot length", unit: "cm" }],
    rows: [r("UK 6", { foot: 24.5 }), r("UK 7", { foot: 25.4 }), r("UK 8", { foot: 26.2 }), r("UK 9", { foot: 27.1 }), r("UK 10", { foot: 27.9 })],
    how: ["Stand on a sheet of paper and mark your longest toe and heel.", "Measure the distance between the marks.", "UK and India sizes are the same number."] },
  { id: "kids", title: "Kids’ clothing", sourceUnit: "cm", illustrative: true, measure: "height", inputLabel: "Your child’s height",
    cols: [{ key: "age", label: "Age (years)", unit: null }, { key: "height", label: "Height", unit: "cm" }],
    rows: [r("2–3", { age: 0, height: [92, 98] }), r("4–5", { age: 0, height: [104, 110] }), r("6–7", { age: 0, height: [116, 122] }), r("8–9", { age: 0, height: [128, 134] })],
    how: ["Measure height barefoot against a wall.", "Choose the band that contains the height.", "Heights between bands are not guessed. Please check with the store."] },
  { id: "one", title: "Caps", sourceUnit: "in", illustrative: true, measure: "head", inputLabel: "Your head circumference",
    cols: [{ key: "head", label: "Head circumference", unit: "in" }],
    rows: [r("Free Size", { head: [21, 23] })],
    how: ["Measure around your head just above the eyebrows.", "The strap adjusts across the range shown."] },
];
export const chartById = (id: string) => CHARTS.find((c) => c.id === id) ?? CHARTS[0];

/** Recommend a size. `input` is in `unit`. Never guesses outside the chart or inside a gap. */
export function findSize(id: SizeChartId, input: number, unit: Unit): { size: string | null; note: string } {
  const c = chartById(id);
  const v = unit === c.sourceUnit ? input : c.sourceUnit === "in" ? input / 2.54 : input * 2.54;
  const key = c.cols[0].key === "age" ? "height" : c.cols[0].key;
  const rows = c.rows.map((x) => ({ size: x.size, v: x.vals[key] }));
  if (!Number.isFinite(v) || v <= 0) return { size: null, note: "Enter a measurement to see a suggestion." };
  const check = { size: null, note: "Check with store" };
  const e = 1e-9;
  if (rows.some((x) => Array.isArray(x.v))) { const hit = rows.find((x) => { const [a, b] = x.v as [number, number]; return v >= a - e && v <= b + e; }); return hit ? { size: hit.size, note: `Suggested size ${hit.size}` } : check; }
  const nums = rows.map((x) => ({ size: x.size, n: x.v as number }));
  const max = Math.max(...nums.map((x) => x.n)), min = Math.min(...nums.map((x) => x.n));
  if (v > max + e || v < min - e) return check;
  const hit = nums.filter((x) => x.n >= v - e).sort((a, b) => a.n - b.n)[0];
  return hit ? { size: hit.size, note: `Suggested size ${hit.size}` } : check;
}
