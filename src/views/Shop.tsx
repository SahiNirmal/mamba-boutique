"use client";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { CardSkeletons, ProductCard } from "@/components/ProductCard";
import { Overlay } from "@/components/Overlay";
import { applyFilters, DEPT_CATEGORIES, SORTS, type Filters } from "@/lib/catalogue";
import { products } from "@/data/products";
import { CATEGORY_LABEL, DEPT_LABEL } from "@/lib/config";
import { inr } from "@/lib/format";
import { saveScroll, useScrollRestore } from "@/lib/scroll";
import { useShop } from "@/state/store";

const csv = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);
export function parseFilters(sp: URLSearchParams): Filters {
  const n = (k: string, d: number) => { const v = Number(sp.get(k)); return sp.get(k) !== null && Number.isFinite(v) ? v : d; };
  return { dept: sp.get("dept") ?? undefined, categories: csv(sp.get("category")), q: sp.get("q") ?? "", tag: sp.get("tag") ?? undefined, budget: sp.get("budget") ? n("budget", 0) : undefined, min: n("min", 0), max: n("max", 2000), sizes: csv(sp.get("size")), colours: csv(sp.get("colour")), stock: sp.get("stock") === "1", disc: n("disc", 0), sort: sp.get("sort") ?? "recommended" };
}
const SIZE_GROUPS: [string, (s: string) => boolean][] = [["Clothing", (s) => ["S", "M", "L", "XL", "XXL"].includes(s)], ["Waist", (s) => /^\d{2}$/.test(s)], ["Kids’ age", (s) => s.includes("–")], ["Shoe size", (s) => s.startsWith("UK")], ["Caps", (s) => s === "Free Size"]];
const TAG_LABEL: Record<string, string> = { new: "New Arrivals", best: "Best Sellers", haldi: "Haldi", mehendi: "Mehendi", wedding: "Wedding", reception: "Reception" };

export function ShopView() {
  const sp = useSearchParams(), router = useRouter(), path = usePathname();
  const f = useMemo(() => parseFilters(new URLSearchParams(sp.toString())), [sp]);
  const hydrated = useShop((s) => s.hydrated);
  const [fOpen, setF] = useState(false), [sOpen, setS] = useState(false);
  const patch = (changes: Record<string, string | null>) => {
    const n = new URLSearchParams(sp.toString());
    Object.entries(changes).forEach(([k, v]) => (v === null || v === "" ? n.delete(k) : n.set(k, v)));
    router.replace(`${path}${n.toString() ? `?${n}` : ""}`, { scroll: false });
  };
  const list = useMemo(() => applyFilters(products, f), [f]);
  useScrollRestore(hydrated);

  const scope = useMemo(() => products.filter((p) => (!f.dept || p.department === f.dept) && (!f.categories.length || f.categories.includes(p.category))), [f.dept, f.categories]);
  const sizes = useMemo(() => { const s = new Set<string>(); scope.forEach((p) => p.sizes.forEach((x) => s.add(x))); return [...s]; }, [scope]);
  const colours = useMemo(() => { const m = new Map<string, string>(); scope.forEach((p) => p.colours.forEach((c) => m.set(c.name, c.hex))); return [...m]; }, [scope]);
  const cats = DEPT_CATEGORIES(f.dept);

  const title = f.q ? `Results for “${f.q}”` : f.budget ? `Under ${inr(f.budget * 100)}` : f.tag && TAG_LABEL[f.tag] && !f.dept ? TAG_LABEL[f.tag] : f.categories.length === 1 ? `${f.dept ? DEPT_LABEL[f.dept] + " " : ""}${CATEGORY_LABEL[f.categories[0]] ?? ""}` : f.dept ? DEPT_LABEL[f.dept] : "All products";
  const toggleIn = (key: string, cur: string[], v: string) => patch({ [key]: (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).join(",") });
  const chips: { label: string; clear: () => void }[] = [];
  if (f.q) chips.push({ label: `Search: ${f.q}`, clear: () => patch({ q: null }) });
  if (f.dept) chips.push({ label: DEPT_LABEL[f.dept] ?? f.dept, clear: () => patch({ dept: null, category: null }) });
  f.categories.forEach((c) => chips.push({ label: CATEGORY_LABEL[c] ?? c, clear: () => toggleIn("category", f.categories, c) }));
  if (f.tag) chips.push({ label: TAG_LABEL[f.tag] ?? f.tag, clear: () => patch({ tag: null }) });
  if (f.budget) chips.push({ label: `Under ${inr(f.budget * 100)}`, clear: () => patch({ budget: null }) });
  if (f.min > 0 || f.max < 2000) chips.push({ label: `${inr(f.min * 100)} – ${inr(f.max * 100)}`, clear: () => patch({ min: null, max: null }) });
  f.sizes.forEach((s) => chips.push({ label: `Size ${s}`, clear: () => toggleIn("size", f.sizes, s) }));
  f.colours.forEach((c) => chips.push({ label: c, clear: () => toggleIn("colour", f.colours, c) }));
  if (f.stock) chips.push({ label: "In stock only", clear: () => patch({ stock: null }) });
  if (f.disc) chips.push({ label: `${f.disc}% off or more`, clear: () => patch({ disc: null }) });
  const clearAll = () => patch({ dept: null, category: null, q: null, tag: null, budget: null, min: null, max: null, size: null, colour: null, stock: null, disc: null });

  const panel = (
    <div className="filters">
      <fieldset><legend>Department</legend><div className="chips">{[["", "All"], ...Object.entries(DEPT_LABEL)].map(([k, l]) => <button type="button" key={k} className={`chip ${(f.dept ?? "") === k ? "on" : ""}`} aria-pressed={(f.dept ?? "") === k} onClick={() => patch({ dept: k || null, category: null, size: null })}>{l}</button>)}</div></fieldset>
      <fieldset><legend>Category</legend>{cats.map(([c, n]) => <label key={c} className="chk"><input type="checkbox" checked={f.categories.includes(c)} onChange={() => toggleIn("category", f.categories, c)} /> {CATEGORY_LABEL[c] ?? c} <small>({n})</small></label>)}</fieldset>
      <fieldset><legend>Price</legend>
        <div className="range"><label>From <b>{inr(f.min * 100)}</b><input type="range" min={0} max={2000} step={50} value={f.min} onChange={(e) => patch({ min: Math.min(+e.target.value, f.max) ? String(Math.min(+e.target.value, f.max)) : null })} aria-label="Minimum price" /></label>
          <label>To <b>{inr(f.max * 100)}</b><input type="range" min={0} max={2000} step={50} value={f.max} onChange={(e) => patch({ max: +e.target.value >= 2000 ? null : String(Math.max(+e.target.value, f.min)) })} aria-label="Maximum price" /></label></div></fieldset>
      <fieldset><legend>Size</legend>{SIZE_GROUPS.map(([label, test]) => { const g = sizes.filter(test); return g.length ? <div key={label} className="size-grp"><small>{label}</small><div className="chips">{g.map((s) => <button type="button" key={s} className={`chip ${f.sizes.includes(s) ? "on" : ""}`} aria-pressed={f.sizes.includes(s)} onClick={() => toggleIn("size", f.sizes, s)}>{s}</button>)}</div></div> : null; })}</fieldset>
      <fieldset><legend>Colour</legend><div className="chips">{colours.map(([n, hex]) => <button type="button" key={n} className={`chip chip-sw ${f.colours.includes(n) ? "on" : ""}`} aria-pressed={f.colours.includes(n)} onClick={() => toggleIn("colour", f.colours, n)}><i style={{ background: hex }} />{n}</button>)}</div></fieldset>
      <fieldset><legend>Availability</legend><label className="chk"><input type="checkbox" checked={f.stock} onChange={() => patch({ stock: f.stock ? null : "1" })} /> In stock only</label></fieldset>
      <fieldset><legend>Minimum discount</legend>{[10, 20, 30, 50].map((d) => <label key={d} className="chk"><input type="radio" name="disc" checked={f.disc === d} onChange={() => patch({ disc: String(d) })} /> {d}% or more</label>)}{f.disc > 0 && <button type="button" className="link-btn" onClick={() => patch({ disc: null })}>Any discount</button>}</fieldset>
    </div>
  );
  const sortSel = (
    <label className="sel sort"><span>Sort by</span><select value={f.sort} onChange={(e) => patch({ sort: e.target.value === "recommended" ? null : e.target.value })}>{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
  );
  return (
    <div className="wrap page-pad">
      <nav className="crumbs" aria-label="Breadcrumb"><ol><li><Link href="/">Home</Link></li><li><Link href="/shop">Shop</Link></li>{f.dept && <li><Link href={`/shop?dept=${f.dept}`}>{DEPT_LABEL[f.dept]}</Link></li>}<li aria-current="page">{title}</li></ol></nav>
      <div className="shop-head"><h1 className="h-xl">{title}</h1><p className="muted" aria-live="polite" role="status">{hydrated ? `${list.length} product${list.length === 1 ? "" : "s"}` : "Loading"}</p></div>
      <div className="shop-bar">
        <button type="button" className="btn btn-outline btn-sm only-sm" onClick={() => setF(true)}><SlidersHorizontal size={16} aria-hidden /> Filter</button>
        <button type="button" className="btn btn-outline btn-sm only-sm" onClick={() => setS(true)}>Sort</button>
        <div className="hide-sm">{sortSel}</div>
      </div>
      {chips.length > 0 && <div className="applied" aria-label="Applied filters">{chips.map((c) => <button key={c.label} type="button" className="chip on" onClick={c.clear} aria-label={`Remove filter ${c.label}`}>{c.label} <X size={14} aria-hidden /></button>)}<button type="button" className="link-btn" onClick={clearAll}>Clear All</button></div>}
      <div className="shop-layout">
        <aside className="side hide-sm" aria-label="Filters">{panel}</aside>
        <div>
          {!hydrated ? <div className="grid"><CardSkeletons n={8} /></div> : list.length ? <div className="grid">{list.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} onNavigate={saveScroll} />)}</div> : (
            <div className="empty"><h2 className="h-md">Nothing matches {f.q ? `“${f.q}”` : "these filters"}</h2><p className="muted">Try removing a filter or searching for a broader word.</p><div className="row-gap"><button type="button" className="btn btn-solid" onClick={clearAll}>Clear All</button><Link className="btn btn-outline" href="/shop?tag=new&sort=newest">Shop New Arrivals</Link></div></div>
          )}
        </div>
      </div>
      <Overlay open={fOpen} onClose={() => setF(false)} label="Filters" side="bottom" className="sheet"><div className="sheet-body"><h2 className="h-md">Filter</h2>{panel}<div className="sheet-foot"><button type="button" className="btn btn-outline" onClick={clearAll}>Clear All</button><button type="button" className="btn btn-solid" onClick={() => setF(false)}>Show {list.length} products</button></div></div></Overlay>
      <Overlay open={sOpen} onClose={() => setS(false)} label="Sort" side="bottom" className="sheet"><div className="sheet-body"><h2 className="h-md">Sort by</h2>{SORTS.map(([v, l]) => <label key={v} className="chk big"><input type="radio" name="sort" checked={f.sort === v} onChange={() => { patch({ sort: v === "recommended" ? null : v }); setS(false); }} /> {l}</label>)}</div></Overlay>
    </div>
  );
}
