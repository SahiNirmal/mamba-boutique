"use client";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Overlay } from "./Overlay";
import { Img } from "./Img";
import { ColourSelector, SizeSelector } from "./variant";
import { findVariant, getProduct, totalStock } from "@/lib/catalogue";
import { imgPath } from "@/lib/config";
import { inr } from "@/lib/format";
import { inBag, useShop, useUI, type PickerReq } from "@/state/store";

/** Colour and size chooser used by Quick Add, the combo builder and shoppable looks. */
export function Picker() {
  const req = useUI((s) => s.picker), set = useUI((s) => s.set);
  const close = () => set({ picker: null });
  return <Overlay open={!!req} onClose={close} label="Choose colour and size" className="picker">{req && <Body req={req} close={close} />}</Overlay>;
}
function Body({ req, close }: { req: PickerReq; close: () => void }) {
  const p = getProduct(req.productId)!;
  const lines = useShop((s) => s.lines), addLine = useShop((s) => s.addLine), toast = useUI((s) => s.toast), set = useUI((s) => s.set);
  const [colour, setColour] = useState(req.colour ?? 0), [size, setSize] = useState<string | null>(req.size ?? null);
  const [qty, setQty] = useState(1), [err, setErr] = useState(false), [note, setNote] = useState("");
  const select = req.mode === "select";
  const used = (v: { sku: string }) => (select ? req.blockedSkus?.[v.sku] ?? 0 : 0) + inBag(lines, v.sku);
  const v = size ? findVariant(p.id, colour, size) : undefined;
  const left = v ? totalStock(v) - used(v) : 0;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (size && v && totalStock(v) - used(v) <= 0) setSize(null);   }, [lines]);
  const pickColour = (i: number) => {
    setColour(i); setErr(false);
    if (size) { const nv = findVariant(p.id, i, size)!; if (totalStock(nv) - used(nv) <= 0) { setNote(`Size ${size} isn’t available in ${p.colours[i].name}. Choose another size.`); setSize(null); } else setNote(""); }
  };
  const confirm = () => {
    if (!v) { setErr(true); ref.current?.querySelector<HTMLElement>("[data-size]:not([disabled])")?.focus(); return; }
    if (select) { req.onSelect?.(v.sku, 1); close(); return; }
    const n = addLine(v.sku, qty);
    if (!n) { toast("No more units of that size are available."); return; }
    toast(`Added ${p.title}, ${v.colourName}, ${v.size} to your bag${n < qty ? ` (only ${n} available)` : ""}`, { label: "View Bag", run: () => set({ bag: true }) });
    close();
  };
  return (
    <div className="picker-body" ref={ref}>
      <Img className="picker-img" src={imgPath(p.id, colour, "front")} alt={`${p.title} in ${p.colours[colour].name}`} name={p.title} width={800} height={1000} />
      <div className="picker-form">
        <h2 className="h-sm">{req.title ?? p.title}</h2>
        <p className="price-row"><span className="price">{inr(p.pricePaise)}</span>{p.mrpPaise > p.pricePaise && <s className="mrp">{inr(p.mrpPaise)}</s>}</p>
        <ColourSelector p={p} value={colour} onChange={pickColour} />
        <SizeSelector p={p} colour={colour} value={size} onChange={(s) => { setSize(s); setErr(false); setNote(""); }} used={used} error={err} onGuide={() => set({ sizeGuide: { chart: p.sizeChartId } })} />
        {note && <p className="hint warn" role="status">{note}</p>}
        {!select && (
          <div className="field"><span className="legend">Quantity</span>
            <div className="stepper" role="group" aria-label="Quantity">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))} disabled={qty <= 1}><Minus size={16} /></button>
              <output aria-live="polite">{qty}</output>
              <button type="button" aria-label="Increase quantity" onClick={() => setQty(Math.min(Math.max(left, 1), qty + 1))} disabled={!v || qty >= left}><Plus size={16} /></button>
            </div>
            {v && <span className="hint inline">{left <= 5 ? `${left} available` : ""}</span>}
          </div>
        )}
        <button type="button" className="btn btn-solid btn-block" onClick={confirm}>{req.cta ?? "Add to Bag"}</button>
      </div>
    </div>
  );
}
