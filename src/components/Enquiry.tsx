"use client";
import { useMemo, useState } from "react";
import { Copy } from "lucide-react";
import { Overlay } from "./Overlay";
import { BRANCHES, WHATSAPP_NUMBER } from "@/lib/config";
import { findVariant, getProduct, getVariant } from "@/lib/catalogue";
import { products } from "@/data/products";
import { useUI } from "@/state/store";

export function EnquiryOverlay() {
  const e = useUI((s) => s.enquiry), set = useUI((s) => s.set);
  return <Overlay open={!!e} onClose={() => set({ enquiry: null })} label="WhatsApp enquiry preview" className="enq-ov">{e && <Body init={e} />}</Overlay>;
}
function Body({ init }: { init: { productId?: string; sku?: string } }) {
  const toast = useUI((s) => s.toast);
  const [pid, setPid] = useState(init.productId ?? "tr1");
  const p = getProduct(pid)!;
  const iv = init.sku ? getVariant(init.sku) : undefined;
  const [ci, setCi] = useState(iv?.colourIndex ?? 0), [size, setSize] = useState(iv?.size ?? p.sizes[0]), [branch, setBranch] = useState(BRANCHES[0].id);
  const v = findVariant(pid, ci, size) ?? findVariant(pid, 0, p.sizes[0])!;
  const text = useMemo(() => {
    const origin = typeof window === "undefined" ? "" : window.location.origin;
    const url = `${origin}/products/${p.slug}?colour=${encodeURIComponent(v.colourName)}&size=${encodeURIComponent(v.size)}`;
    return `Hello Mamba Boutique, is ${p.title}, code ${v.sku}, in ${v.colourName}, size ${v.size} available at ${BRANCHES.find((b) => b.id === branch)!.name}? ${url}`;
  }, [p, v, branch]);
  const copy = async () => { try { await navigator.clipboard.writeText(text); toast("Enquiry copied"); } catch { toast("Select the text above and copy it"); } };
  return (
    <div className="enq">
      <h2 className="h-md">Draft a WhatsApp enquiry</h2>
      <p className="muted">Review the message first. Nothing is sent automatically.</p>
      <div className="enq-grid">
        <label className="sel"><span>Product</span><select value={pid} onChange={(e) => { setPid(e.target.value); setCi(0); setSize(getProduct(e.target.value)!.sizes[0]); }}>{products.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
        <label className="sel"><span>Colour</span><select value={ci} onChange={(e) => { setCi(+e.target.value); }}>{p.colours.map((c, i) => <option key={c.name} value={i}>{c.name}</option>)}</select></label>
        <label className="sel"><span>Size</span><select value={size} onChange={(e) => setSize(e.target.value)}>{p.sizes.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label className="sel"><span>Branch</span><select value={branch} onChange={(e) => setBranch(e.target.value as typeof branch)}>{BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      </div>
      <p className="draft" tabIndex={0} aria-label="Enquiry draft">{text}</p>
      <div className="row-gap">
        <button type="button" className="btn btn-solid" onClick={copy}><Copy size={16} aria-hidden /> Copy Enquiry</button>
        {WHATSAPP_NUMBER && <a className="btn btn-outline" target="_blank" rel="noreferrer" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`}>Open WhatsApp to review</a>}
      </div>
      {!WHATSAPP_NUMBER && <p className="muted sm">The shop’s WhatsApp number is pending confirmation, so this preview is copy-only.</p>}
    </div>
  );
}
