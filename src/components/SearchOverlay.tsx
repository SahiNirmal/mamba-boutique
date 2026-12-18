"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { Overlay } from "./Overlay";
import { Img } from "./Img";
import { search, getProduct } from "@/lib/catalogue";
import { imgPath } from "@/lib/config";
import { inr } from "@/lib/format";
import { useUI } from "@/state/store";

const SUGGEST = ["track", "cargo", "shirt", "kurta", "sneakers", "black", "cap"];
export function SearchOverlay() {
  const open = useUI((s) => s.search), set = useUI((s) => s.set);
  return <Overlay open={open} onClose={() => set({ search: false })} label="Search" side="top" className="search-ov" hideClose>{open && <Body close={() => set({ search: false })} />}</Overlay>;
}
function Body({ close }: { close: () => void }) {
  const [q, setQ] = useState(""), router = useRouter();
  const res = useMemo(() => (q.trim() ? search(q.trim()) : []), [q]);
  const go = () => { if (!q.trim()) return; close(); router.push(`/shop?q=${encodeURIComponent(q.trim())}`); };
  return (
    <div className="search-body">
      <form role="search" onSubmit={(e) => { e.preventDefault(); go(); }} className="search-form">
        <Search size={22} aria-hidden />
        <input data-autofocus autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search shirts, track pants, kurtas, SKU" aria-label="Search the store" autoComplete="off" />
        {q && <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => setQ("")}><X size={20} /></button>}
        <button type="button" className="btn btn-ghost" onClick={close}>Close</button>
      </form>
      <div className="search-res" aria-live="polite">
        {!q.trim() && <div><p className="muted">Popular searches</p><div className="chips">{SUGGEST.map((s) => <button key={s} type="button" className="chip" onClick={() => setQ(s)}>{s}</button>)}</div>
          <p className="muted mt">Trending now</p><ul className="sres">{["tr1", "cg1", "ku3", "sh1"].map((id) => getProduct(id)!).map((p) => <Row key={p.id} p={p} close={close} />)}</ul></div>}
        {q.trim() && res.length === 0 && <div className="no-match"><h3>No matches for “{q.trim()}”</h3><p className="muted">Check the spelling, or try a broader word like “shirt” or “black”.</p><div className="chips"><button className="btn btn-outline btn-sm" type="button" onClick={() => setQ("")}>Clear search</button>{SUGGEST.slice(0, 4).map((s) => <button key={s} type="button" className="chip" onClick={() => setQ(s)}>{s}</button>)}</div></div>}
        {res.length > 0 && <><p className="muted">{res.length} result{res.length > 1 ? "s" : ""}</p><ul className="sres">{res.slice(0, 6).map((p) => <Row key={p.id} p={p} close={close} />)}</ul>
          <button type="button" className="btn btn-outline" onClick={go}>See all {res.length} results</button></>}
      </div>
    </div>
  );
}
function Row({ p, close }: { p: NonNullable<ReturnType<typeof getProduct>>; close: () => void }) {
  return <li><Link href={`/products/${p.slug}`} onClick={close}><Img className="sres-img" src={imgPath(p.id, 0, "front")} alt="" name={p.title} width={800} height={1000} /><span className="sres-name">{p.title}</span><span className="price">{inr(p.pricePaise)}</span></Link></li>;
}
