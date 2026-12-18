"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/data/products";
import { discountOf, isNew } from "@/lib/catalogue";
import { imgPath } from "@/lib/config";
import { inr } from "@/lib/format";
import { useUI } from "@/state/store";
import { HeartButton } from "./Heart";
import { Img } from "./Img";

export function ProductCard({ p, priority, onNavigate }: { p: Product; priority?: boolean; onNavigate?: () => void }) {
  const [ci, setCi] = useState(0), [alt, setAlt] = useState(false);
  
  const sx = useRef<number | null>(null);
  const off = discountOf(p), href = `/products/${p.slug}${ci ? `?colour=${encodeURIComponent(p.colours[ci].name)}` : ""}`;
  return (
    <article className="card">
      <div className={`card-media ${alt ? "alt" : ""}`}
        onTouchStart={(e) => { sx.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { if (sx.current !== null && Math.abs(e.changedTouches[0].clientX - sx.current) > 30) setAlt((a) => !a); sx.current = null; }}>
        <Link href={href} onClick={onNavigate} aria-label={`${p.title}, ${inr(p.pricePaise)}`} tabIndex={-1}>
          <Img className="card-img a" src={imgPath(p.id, ci, "front")} alt={`${p.title} in ${p.colours[ci].name}`} name={p.title} eager={priority} width={800} height={1000} />
          <Img className="card-img b" src={imgPath(p.id, ci, "model")} alt={`${p.title} in ${p.colours[ci].name}, worn by a model`} name={p.title} width={800} height={1000} />
        </Link>
        {isNew(p) && <span className="badge-new">New</span>}
        <HeartButton id={p.id} className="card-heart" />
        <button type="button" className="quick-add" onClick={() => useUI.getState().set({ picker: { productId: p.id, colour: ci } })} aria-label={`Quick add ${p.title}`}><ShoppingBag size={16} aria-hidden /> Quick Add</button>
      </div>
      <div className="card-body">
        <h3 className="card-title"><Link href={href} onClick={onNavigate}>{p.title}</Link></h3>
        <p className="price-row">
          <span className="price">{inr(p.pricePaise)}</span>
          {off > 0 && <><s className="mrp" aria-label={`MRP ${inr(p.mrpPaise)}`}>{inr(p.mrpPaise)}</s><span className="off">{off}% off</span></>}
        </p>
        <div className="swatches" role="group" aria-label={`Colours for ${p.title}`}>
          {p.colours.map((c, i) => <button type="button" key={c.name} className={`sw ${i === ci ? "on" : ""}`} style={{ background: c.hex }} title={c.name} aria-label={c.name} aria-pressed={i === ci} onClick={() => setCi(i)} />)}
        </div>
      </div>
    </article>
  );
}
export function CardSkeletons({ n = 8 }: { n?: number }) {
  return <>{Array.from({ length: n }, (_, i) => <div className="card" key={i} aria-hidden="true"><div className="card-media skel" /><div className="skel skel-line" /><div className="skel skel-line short" /></div>)}</>;
}
