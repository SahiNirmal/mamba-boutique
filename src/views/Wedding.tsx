"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { CardSkeletons, ProductCard } from "@/components/ProductCard";
import { Img } from "@/components/Img";
import { applyFilters, findVariant, getProduct, SORTS, totalStock, type Filters } from "@/lib/catalogue";
import { products, type Product } from "@/data/products";
import { SITE, imgPath } from "@/lib/config";
import { inr } from "@/lib/format";
import { inBag, useShop, useUI } from "@/state/store";

const OCC = [
  { id: "haldi", label: "Haldi", note: "Sunlit yellow outfits", img: ["ku1", 0], bg: "#F3D77A" },
  { id: "mehendi", label: "Mehendi", note: "Green and festive styles", img: ["ku2", 0], bg: "#B9C79A" },
  { id: "wedding", label: "Wedding", note: "Ivory and richly coloured pieces", img: ["ku3", 0], bg: "#EDE3CC" },
  { id: "reception", label: "Reception", note: "Tailored evening looks", img: ["ku4", 0], bg: "#C9CBD8" },
] as const;
const PAIRS = [{ men: "ku3", kid: "kd7", occ: "wedding" }, { men: "ku1", kid: "kd7", occ: "haldi" }, { men: "ku4", kid: "kd8", occ: "reception" }];
const base: Filters = { categories: [], q: "", min: 0, max: 2000, sizes: [], colours: [], stock: false, disc: 0, sort: "recommended" };

export function WeddingView() {
  const sp = useSearchParams(), router = useRouter(), hydrated = useShop((s) => s.hydrated);
  const occ = OCC.find((o) => o.id === sp.get("occasion"))?.id ?? null;
  const [sort, setSort] = useState("recommended"), [stock, setStock] = useState(false);
  const pick = (id: string | null) => { router.replace(id ? `/wedding?occasion=${id}` : "/wedding", { scroll: false }); };
  const has = (p: Product) => (occ ? p.tags.includes(occ) : p.tags.some((t) => OCC.some((o) => o.id === t)));
  const f = (dept: string, cats: string[]) => applyFilters(products, { ...base, dept, categories: cats, sort, stock }).filter(has);
  const groups = useMemo(() => ({
    kurtas: f("men", ["kurtas"]), kids: f("kids", ["kurta-sets", "party-sets"]), shoes: f("footwear", []),
    pairs: PAIRS.filter((x) => !occ || x.occ === occ),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [occ, sort, stock]);
  const scroll = () => document.getElementById("occasions")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  const section = (id: string, title: string, items: Product[]) => items.length === 0 ? null : (
    <section className="sec-sm" aria-labelledby={id} key={id}><h2 id={id} className="serif h-lg">{title}</h2><div className="gold-rule left" /><div className="grid">{hydrated ? items.map((p) => <ProductCard key={p.id} p={p} />) : <CardSkeletons n={4} />}</div></section>
  );
  return (
    <div className="wed-page">
      <section className="wed-hero">
        <picture><source media="(max-width: 720px)" srcSet={SITE.hero.wedding.tall} /><Img src={SITE.hero.wedding.wide} alt="A groom in an ivory sherwani seated beside a bride in a red lehenga" eager width={1920} height={900} /></picture>
        <div className="wed-hero-copy"><h1 className="serif">THE WEDDING EDIT</h1><div className="gold-rule" /><p>Celebrate every occasion in style.</p><button type="button" className="btn btn-gold" onClick={scroll}>Explore Collection</button></div>
      </section>
      <div className="wrap page-pad">
        <section id="occasions" aria-labelledby="occ-h" className="occ">
          <h2 id="occ-h" className="serif h-lg">Choose the occasion</h2>
          <ul className="occ-grid">
            {OCC.map((o) => (
              <li key={o.id}><button type="button" aria-pressed={occ === o.id} className={`occ-card ${occ === o.id ? "on" : ""}`} style={{ background: o.bg }} onClick={() => pick(occ === o.id ? null : o.id)}>
                <Img src={imgPath(o.img[0], o.img[1], "model")} alt="" name={o.label} width={800} height={1000} /><span className="serif">{o.label}</span><small>{o.note}</small></button></li>
            ))}
          </ul>
          <div className="row-gap between"><button type="button" className="btn btn-outline btn-sm" disabled={!occ} onClick={() => pick(null)}>Add All</button>
            <div className="row-gap"><label className="chk"><input type="checkbox" checked={stock} onChange={() => setStock(!stock)} /> In stock only</label>
              <label className="sel sort"><span>Sort by</span><select value={sort} onChange={(e) => setSort(e.target.value)}>{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label></div></div>
          <p className="muted sm" role="status" aria-live="polite">{occ ? `Showing ${OCC.find((o) => o.id === occ)!.label} styles. Choose Add All to clear the selection.` : "Showing every occasion."}</p>
        </section>
        {section("g-kurtas", "Men’s Kurtas", groups.kurtas)}
        {section("g-kids", "Kids’ Ethnic Wear", groups.kids)}
        {groups.pairs.length > 0 && <section className="sec-sm" aria-labelledby="g-fs"><h2 id="g-fs" className="serif h-lg">Father &amp; Son</h2><div className="gold-rule left" /><p className="muted">Matching looks. Choose each size on its own and add both together.</p><div className="pairs">{groups.pairs.map((x) => <Pair key={x.men + x.kid} men={x.men} kid={x.kid} />)}</div></section>}
        {section("g-shoes", "Wedding Footwear", groups.shoes)}
        {!groups.kurtas.length && !groups.kids.length && !groups.shoes.length && !groups.pairs.length && <div className="empty"><h2 className="h-md">Nothing in stock for this occasion</h2><button className="btn btn-solid" onClick={() => { setStock(false); pick(null); }}>Show everything</button></div>}
        <p className="muted sm"><Link href="/shop?dept=men&category=kurtas">Browse all kurtas</Link></p>
      </div>
    </div>
  );
}

function Pair({ men, kid }: { men: string; kid: string }) {
  const m = getProduct(men)!, k = getProduct(kid)!, lines = useShop((s) => s.lines), addLines = useShop((s) => s.addLines), set = useUI((s) => s.set), toast = useUI((s) => s.toast);
  const [cm, setCm] = useState(0), [ck, setCk] = useState(0), [sm, setSm] = useState(""), [sk, setSk] = useState(""), [err, setErr] = useState(false);
  const side = (p: Product, c: number, setC: (n: number) => void, s: string, setS: (s: string) => void, who: string) => (
    <div className="pair-side">
      <Img src={imgPath(p.id, c, "front")} alt={`${p.title} in ${p.colours[c].name}`} name={p.title} width={800} height={1000} />
      <p><b>{p.title}</b><br />{inr(p.pricePaise)}</p>
      <label className="sel"><span>{who} colour</span><select value={c} onChange={(e) => { setC(+e.target.value); setS(""); }}>{p.colours.map((x, i) => <option key={x.name} value={i}>{x.name}</option>)}</select></label>
      <label className="sel"><span>{who} size</span><select value={s} onChange={(e) => { setS(e.target.value); setErr(false); }} aria-invalid={err && !s}>
        <option value="">Choose a size</option>{p.sizes.map((z) => { const v = findVariant(p.id, c, z)!, left = totalStock(v) - inBag(lines, v.sku); return <option key={z} value={z} disabled={left <= 0}>{z}{left <= 0 ? " (sold out)" : ""}</option>; })}</select></label>
      {err && !s && <p className="field-err" role="alert">Choose a size</p>}
    </div>
  );
  const add = () => {
    if (!sm || !sk) { setErr(true); return; }
    const a = findVariant(men, cm, sm)!, b = findVariant(kid, ck, sk)!;
    const n = addLines([{ sku: a.sku, qty: 1 }, { sku: b.sku, qty: 1 }]);
    if (n < 2) toast("One of these sizes just ran out. Check your bag."); else toast("Matching pair added to your bag");
    set({ bag: true });
  };
  return (
    <article className="pair">
      <div className="pair-sides">{side(m, cm, setCm, sm, setSm, "Father’s")}{side(k, ck, setCk, sk, setSk, "Son’s")}</div>
      <div className="pair-foot"><p>Pair total <b>{inr(m.pricePaise + k.pricePaise)}</b></p><button type="button" className="btn btn-solid" onClick={add}>Add both to Bag</button></div>
    </article>
  );
}
