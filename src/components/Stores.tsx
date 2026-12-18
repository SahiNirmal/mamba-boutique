"use client";
import { useState } from "react";
import { Copy, MapPin, Navigation, Phone } from "lucide-react";
import { Overlay } from "./Overlay";
import { Img } from "./Img";
import { BRANCHES, type Branch } from "@/lib/config";
import { useUI } from "@/state/store";

export function MapPreview({ b }: { b: Branch }) {
  return (
    <div className="map-prev" role="img" aria-label={`Location preview for ${b.name}`}>
      <svg viewBox="0 0 400 180" aria-hidden="true"><rect width="400" height="180" fill="#eceae4" /><path d="M0 120 C100 90 160 150 260 110 S380 90 400 100" stroke="#fff" strokeWidth="14" fill="none" /><path d="M120 0 L170 180" stroke="#fff" strokeWidth="10" /><path d="M300 0 L260 180" stroke="#fff" strokeWidth="8" /><path d="M0 40 L400 60" stroke="#fff" strokeWidth="6" />
        <g transform="translate(200 78)"><path d="M0 0 C-22 -30 -22 -52 0 -52 C22 -52 22 -30 0 0Z" fill="#111" /><circle cy="-34" r="7" fill="#C5A46D" /></g></svg>
      <p><b>{b.name}</b><br />Exact directions pending confirmation</p>
    </div>
  );
}
export function BranchCard({ b, mode }: { b: Branch; mode?: "directions" | "contact" }) {
  const [show, setShow] = useState<"directions" | "contact" | null>(mode ?? null);
  const set = useUI((s) => s.set);
  return (
    <article className="branch">
      <Img className="branch-img" src={b.image} alt={`Illustrative storefront for Mamba Boutique ${b.name}`} name={b.name} width={1200} height={800} />
      <h3 className="h-sm">Mamba Boutique, {b.name}</h3>
      <p className="muted"><MapPin size={14} aria-hidden /> {b.address ?? "Address to be confirmed"}</p>
      <p className="muted sm">{b.hours ?? "Opening hours to be confirmed"}</p>
      <div className="row-gap">
        {b.mapUrl ? <a className="btn btn-solid btn-sm" href={b.mapUrl} target="_blank" rel="noreferrer"><Navigation size={16} aria-hidden /> Get Directions</a>
          : <button type="button" className="btn btn-solid btn-sm" aria-expanded={show === "directions"} onClick={() => setShow(show === "directions" ? null : "directions")}><Navigation size={16} aria-hidden /> Get Directions</button>}
        {b.phone ? <a className="btn btn-outline btn-sm" href={`tel:${b.phone}`}><Phone size={16} aria-hidden /> Contact Store</a>
          : <button type="button" className="btn btn-outline btn-sm" aria-expanded={show === "contact"} onClick={() => setShow(show === "contact" ? null : "contact")}><Phone size={16} aria-hidden /> Contact Store</button>}
      </div>
      {show === "directions" && !b.mapUrl && <MapPreview b={b} />}
      {show === "contact" && !b.phone && (
        <div className="callout"><p>Contact number pending confirmation. You can draft an enquiry for this branch instead.</p>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => set({ stores: null, enquiry: {} })}><Copy size={14} aria-hidden /> Draft an enquiry</button></div>
      )}
    </article>
  );
}
export function StoresOverlay() {
  const s = useUI((x) => x.stores), set = useUI((x) => x.set);
  return (
    <Overlay open={!!s} onClose={() => set({ stores: null })} label="Store locator" className="stores-ov">
      {s && <div className="stores-body"><h2 className="h-md">Visit our stores</h2><p className="muted">Two branches: Thane East and Mulund West. Branch details are placeholders until the owner confirms them.</p>
        <div className="stores-grid">{BRANCHES.map((b) => <BranchCard key={b.id} b={b} mode={s.branch === b.id ? s.mode : undefined} />)}</div></div>}
    </Overlay>
  );
}
