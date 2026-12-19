"use client";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Overlay } from "./Overlay";
import { Img } from "./Img";
import { imgPath } from "@/lib/config";
import { inr } from "@/lib/format";
import { resolveLines, totalsFor, useShop, useUI } from "@/state/store";

export function ComboNudges({ t }: { t: ReturnType<typeof totalsFor> }) {
  return <>{t.offers.filter((o) => o.missing > 0).map((o) => (
    <div className="nudge" key={o.offer.id}>
      <p><b>You’re {o.missing === 1 ? "one item" : `${o.missing} items`} away from saving {inr(o.offer.id === "tracks" ? 19900 : 30000)}!</b> {o.offer.title}.</p>
      <Link className="btn btn-outline btn-sm" href={`/combos?offer=${o.offer.id}`}>Complete Your Combo</Link>
    </div>
  ))}</>;
}

export function BagDrawer() {
  const open = useUI((s) => s.bag), set = useUI((s) => s.set), toast = useUI((s) => s.toast);
  const { lines, coupon, setQty, removeLine, undoRemove, hydrated } = useShop();
  const items = resolveLines(lines), t = totalsFor(lines, coupon), close = () => set({ bag: false });
  return (
    <Overlay open={open} onClose={close} label="Shopping bag" side="right" className="drawer">
      <div className="drawer-head"><h2 className="h-sm">Your bag {hydrated && t.units > 0 && <span className="muted">({t.units})</span>}</h2></div>
      {items.length === 0 ? (
        <div className="empty"><h3>Your bag is empty</h3><p>Add something you like and it will wait for you here.</p><Link href="/shop?tag=new&sort=newest" className="btn btn-solid" onClick={close}>Shop New Arrivals</Link></div>
      ) : (<>
        <ul className="drawer-lines">
          {items.map((l, i) => (
            <li key={l.sku} className="dline">
              <Link href={`/products/${l.p.slug}?colour=${encodeURIComponent(l.v.colourName)}&size=${encodeURIComponent(l.v.size)}`} onClick={close}><Img className="dline-img" src={imgPath(l.p.id, l.v.colourIndex, "front")} alt={`${l.p.title} in ${l.v.colourName}`} name={l.p.title} width={800} height={1000} /></Link>
              <div>
                <p className="dline-name">{l.p.title}</p>
                <p className="muted sm">{l.v.colourName} · Size {l.v.size}</p>
                <div className="dline-row">
                  <div className="stepper sm" role="group" aria-label={`Quantity of ${l.p.title}`}>
                    <button type="button" aria-label="Decrease quantity" onClick={() => setQty(l.sku, l.qty - 1)} disabled={l.qty <= 1}><Minus size={14} /></button>
                    <output>{l.qty}</output>
                    <button type="button" aria-label="Increase quantity" onClick={() => setQty(l.sku, l.qty + 1)} disabled={l.qty >= l.v.stock.store1 + l.v.stock.store2}><Plus size={14} /></button>
                  </div>
                  <button type="button" className="icon-btn" aria-label={`Remove ${l.p.title}`} onClick={() => { removeLine(l.sku); toast(`Removed ${l.p.title}`, { label: "Undo", run: undoRemove }); }}><Trash2 size={18} /></button>
                </div>
              </div>
              <div className="dline-price"><b>{inr(l.p.pricePaise * l.qty)}</b>{t.lineSavings[i] > 0 && <span className="save">Combo −{inr(t.lineSavings[i])}</span>}</div>
            </li>
          ))}
        </ul>
        <div className="drawer-foot">
          <ComboNudges t={t} />
          <dl className="sum">
            <div><dt>Subtotal</dt><dd>{inr(t.subtotalPaise)}</dd></div>
            {t.comboSavingPaise > 0 && <div className="save"><dt>Combo savings</dt><dd>−{inr(t.comboSavingPaise)}</dd></div>}
            {t.couponPaise > 0 && <div className="save"><dt>Coupon {coupon}</dt><dd>−{inr(t.couponPaise)}</dd></div>}
            <div className="tot"><dt>Total</dt><dd>{inr(t.totalPaise)}</dd></div>
          </dl>
          <Link href="/cart" className="btn btn-outline btn-block" onClick={close}>View Bag</Link>
          <Link href="/cart?step=checkout" className="btn btn-solid btn-block" onClick={close}>Proceed to Checkout</Link>
        </div>
      </>)}
    </Overlay>
  );
}
