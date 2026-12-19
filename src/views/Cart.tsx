"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { ComboNudges } from "@/components/BagDrawer";
import { Img } from "@/components/Img";
import { findVariant, totalStock } from "@/lib/catalogue";
import { BRANCHES, DEMO_ORDER_ID, imgPath } from "@/lib/config";
import { inr } from "@/lib/format";
import { COUPON } from "@/lib/pricing";
import { resolveLines, totalsFor, useShop, useUI } from "@/state/store";

export function CartView() {
  const step = useSearchParams().get("step"), hydrated = useShop((s) => s.hydrated);
  if (!hydrated) return <div className="wrap page-pad"><div className="skel" style={{ height: 320 }} /></div>;
  return step === "checkout" ? <Checkout /> : <Bag />;
}

function Summary({ coupon, lines }: { coupon: string | null; lines: { sku: string; qty: number }[] }) {
  const t = totalsFor(lines, coupon);
  return (
    <dl className="sum">
      <div><dt>Subtotal ({t.units} item{t.units === 1 ? "" : "s"})</dt><dd>{inr(t.subtotalPaise)}</dd></div>
      {t.comboSavingPaise > 0 && <div className="save"><dt>Combo savings</dt><dd>−{inr(t.comboSavingPaise)}</dd></div>}
      {t.couponPaise > 0 && <div className="save"><dt>Coupon {coupon}</dt><dd>−{inr(t.couponPaise)}</dd></div>}
      <div><dt>Delivery (demo)</dt><dd>{inr(t.deliveryPaise)}</dd></div>
      <div className="tot"><dt>Total</dt><dd data-testid="total">{inr(t.totalPaise)}</dd></div>
    </dl>
  );
}

function Bag() {
  const { lines, coupon, setQty, removeLine, undoRemove, changeVariant, moveToWishlist, applyCoupon, removeCoupon } = useShop();
  const toast = useUI((s) => s.toast);
  const [code, setCode] = useState(""), [cmsg, setCmsg] = useState<{ t: "ok" | "bad"; m: string } | null>(null);
  const items = resolveLines(lines), t = totalsFor(lines, coupon);
  const apply = () => {
    const r = applyCoupon(code);
    setCmsg(r === "applied" ? { t: "ok", m: `${COUPON.code} applied. ${COUPON.percent}% off after combo savings.` } : r === "already" ? { t: "bad", m: "A coupon is already applied. Remove it to use another." } : { t: "bad", m: "That coupon code isn’t valid. Try HUB10." });
    if (r === "applied") setCode("");
  };
  if (!items.length) return <div className="wrap page-pad"><h1 className="h-xl">Your bag</h1><div className="empty"><h2 className="h-md">Your bag is empty</h2><p className="muted">Add something you like and it will wait for you here.</p><div className="row-gap"><Link href="/shop?tag=new&sort=newest" className="btn btn-solid">Shop New Arrivals</Link><button type="button" className="btn btn-solid" disabled>Proceed to Checkout</button></div></div></div>;
  return (
    <div className="wrap page-pad">
      <h1 className="h-xl">Your bag</h1>
      <div className="cart-grid">
        <div>
          <ComboNudges t={t} />
          <ul className="cart-lines">
            {items.map((l, i) => {
              const p = l.p;
              const change = (colour: number, size: string) => {
                const nv = findVariant(p.id, colour, size)!;
                if (totalStock(nv) <= 0) { toast(`${size} isn’t available in ${p.colours[colour].name}.`); return; }
                if (!changeVariant(l.sku, nv.sku)) toast("That option isn’t available.");
              };
              return (
                <li key={l.sku} className="cline">
                  <Link href={`/products/${p.slug}?colour=${encodeURIComponent(l.v.colourName)}&size=${encodeURIComponent(l.v.size)}`}><Img src={imgPath(p.id, l.v.colourIndex, "front")} alt={`${p.title} in ${l.v.colourName}`} name={p.title} width={800} height={1000} /></Link>
                  <div className="cline-body">
                    <h2 className="h-sm"><Link href={`/products/${p.slug}`}>{p.title}</Link></h2>
                    <div className="row-gap">
                      <label className="sel"><span>Colour</span><select value={l.v.colourIndex} onChange={(e) => change(+e.target.value, l.v.size)}>{p.colours.map((c, ci) => <option key={c.name} value={ci}>{c.name}</option>)}</select></label>
                      <label className="sel"><span>Size</span><select value={l.v.size} onChange={(e) => change(l.v.colourIndex, e.target.value)}>{p.sizes.map((s) => { const nv = findVariant(p.id, l.v.colourIndex, s)!; return <option key={s} value={s} disabled={totalStock(nv) <= 0 && s !== l.v.size}>{s}{totalStock(nv) <= 0 ? " (sold out)" : ""}</option>; })}</select></label>
                      <div className="field"><span className="legend">Quantity</span><div className="stepper" role="group" aria-label={`Quantity of ${p.title}`}>
                        <button type="button" aria-label="Decrease quantity" disabled={l.qty <= 1} onClick={() => setQty(l.sku, l.qty - 1)}><Minus size={16} /></button><output>{l.qty}</output>
                        <button type="button" aria-label="Increase quantity" disabled={l.qty >= totalStock(l.v)} onClick={() => setQty(l.sku, l.qty + 1)}><Plus size={16} /></button></div></div>
                    </div>
                    <div className="row-gap">
                      <button type="button" className="link-btn" onClick={() => { moveToWishlist(l.sku); toast(`Moved ${p.title} to your wishlist`); }}>Move to wishlist</button>
                      <button type="button" className="link-btn" aria-label={`Remove ${p.title}`} onClick={() => { removeLine(l.sku); toast(`Removed ${p.title}`, { label: "Undo", run: undoRemove }); }}><Trash2 size={14} aria-hidden /> Remove</button>
                    </div>
                  </div>
                  <div className="cline-price"><b>{inr(p.pricePaise * l.qty)}</b>{l.qty > 1 && <small>{inr(p.pricePaise)} each</small>}{t.lineSavings[i] > 0 && <span className="save">Combo −{inr(t.lineSavings[i])}</span>}</div>
                </li>
              );
            })}
          </ul>
          <div className="row-gap"><Link className="btn btn-outline" href="/shop">Continue Shopping</Link><Link className="btn btn-outline" href="/combos">Complete a combo</Link></div>
        </div>
        <aside className="cart-side" aria-label="Order summary">
          <h2 className="h-md">Summary</h2>
          <div className="coupon">
            {coupon ? <div className="coupon-on"><span><b>{coupon}</b> applied</span><button type="button" className="link-btn" onClick={() => { removeCoupon(); setCmsg({ t: "ok", m: "Coupon removed." }); }}>Remove coupon</button></div> : (
              <form onSubmit={(e) => { e.preventDefault(); apply(); }}><label className="sel"><span>Demo coupon code</span><div className="coupon-row"><input value={code} onChange={(e) => setCode(e.target.value)} placeholder="HUB10" autoCapitalize="characters" /><button type="submit" className="btn btn-outline">Apply</button></div></label></form>)}
            <p className={`hint ${cmsg?.t === "bad" ? "warn" : ""}`} role="status">{cmsg?.m}</p>
          </div>
          <Summary coupon={coupon} lines={lines} />
          <Link className="btn btn-solid btn-block" href="/cart?step=checkout">Proceed to Checkout</Link>
          <p className="muted sm">Demo prices. Provisional offer and coupon rules.</p>
        </aside>
      </div>
    </div>
  );
}

const STATES = ["Maharashtra", "Gujarat", "Goa", "Karnataka", "Delhi", "Rajasthan", "Madhya Pradesh", "Tamil Nadu", "Telangana", "Uttar Pradesh", "West Bengal", "Other"];
const SAMPLE = { name: "Demo Customer", phone: "9000000001", street: "12 Sample Street", city: "Sample City", state: "Maharashtra", pin: "400000" };

function Checkout() {
  const { lines, coupon, clearBag } = useShop();
  const [f, setF] = useState({ name: "", phone: "", street: "", city: "", state: "", pin: "" });
  const [mode, setMode] = useState<"delivery" | "pickup">("delivery"), [branch, setBranch] = useState(""), [pay, setPay] = useState<"upi" | "cod">("upi");
  const [errors, setErrors] = useState<Record<string, string>>({}), [busy, setBusy] = useState(false), [done, setDone] = useState<null | { total: number; units: number }>(null);
  const lock = useRef(false), topRef = useRef<HTMLDivElement>(null);
  useEffect(() => { document.body.classList.add("in-checkout"); return () => document.body.classList.remove("in-checkout"); }, []);
  const items = resolveLines(lines), t = totalsFor(lines, coupon);

  const shortages = (b: string) => items.filter((l) => l.qty > l.v.stock[b as "store1"]).map((l) => `${l.p.title}, ${l.v.colourName}, ${l.v.size}: need ${l.qty}, has ${l.v.stock[b as "store1"]}`);
  const ok = BRANCHES.filter((b) => shortages(b.id).length === 0);
  const set = (k: keyof typeof f, v: string) => { setF((s) => ({ ...s, [k]: v })); setErrors((e) => ({ ...e, [k]: "" })); };

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); if (lock.current || busy) return;
    const er: Record<string, string> = {};
    if (!f.name.trim()) er.name = "Enter the customer name.";
    if (!/^[6-9]\d{9}$/.test(f.phone.trim())) er.phone = "Enter a 10-digit mobile number starting with 6 to 9.";
    if (mode === "delivery") {
      if (!f.street.trim()) er.street = "Enter the street address."; if (!f.city.trim()) er.city = "Enter the city."; if (!f.state) er.state = "Choose a state.";
      if (!/^\d{6}$/.test(f.pin.trim())) er.pin = "Enter a 6-digit PIN code.";
    } else { if (!branch) er.branch = "Choose a branch for pickup."; else if (shortages(branch).length) er.branch = "That branch can’t fill every unit. Choose another or use Home Delivery."; }
    setErrors(er);
    const first = Object.keys(er)[0];
    if (first) { requestAnimationFrame(() => (document.querySelector(`[data-field="${first}"]`) as HTMLElement | null)?.focus()); return; }
    lock.current = true; setBusy(true);
    setTimeout(() => { setDone({ total: t.totalPaise, units: t.units }); clearBag(); setBusy(false); window.scrollTo({ top: 0 }); }, 700);
  };

  if (done) return (
    <div className="wrap page-pad success" role="status">
      <h1 className="h-xl">Demo Order Successful!</h1>
      <p>Thank you for shopping with Clothing Hub.</p>
      <p className="order-id">Order ID — {DEMO_ORDER_ID}</p>
      <p className="muted">{done.units} item{done.units === 1 ? "" : "s"}, {inr(done.total)}. This was a demonstration. No payment was taken and no order was placed.</p>
      <div className="row-gap"><Link className="btn btn-solid" href="/shop">Continue Shopping</Link></div>
    </div>
  );
  if (!items.length) return <div className="wrap page-pad"><h1 className="h-xl">Checkout</h1><div className="empty"><h2 className="h-md">Your bag is empty</h2><p className="muted">Add items before you check out.</p><div className="row-gap"><Link href="/shop?tag=new&sort=newest" className="btn btn-solid">Shop New Arrivals</Link><button className="btn btn-solid" disabled>Place Demo Order</button></div></div></div>;

  const fld = (k: keyof typeof f, label: string, p: Record<string, string> = {}) => (
    <label className={`sel ${errors[k] ? "bad" : ""}`}><span>{label}</span><input data-field={k} value={f[k]} onChange={(e) => set(k, e.target.value)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} {...p} />{errors[k] && <em id={`e-${k}`} className="field-err" role="alert">{errors[k]}</em>}</label>
  );
  return (
    <div className="wrap page-pad" ref={topRef}>
      <p className="demo-banner">Demo checkout • No payment or order will be processed</p>
      <h1 className="h-xl">Checkout</h1>
      <div className="cart-grid">
        <form onSubmit={submit} noValidate className="co-form">
          <div className="row-gap"><button type="button" className="btn btn-outline btn-sm" onClick={() => { setF(SAMPLE); setErrors({}); }}>Use Sample Details</button><Link href="/cart" className="link-btn">Back to bag</Link></div>
          <fieldset><legend className="h-sm">Contact</legend><div className="two">{fld("name", "Customer name", { autoComplete: "off" })}{fld("phone", "Mobile number", { inputMode: "numeric", maxLength: "10", autoComplete: "off" })}</div></fieldset>
          <fieldset><legend className="h-sm">How would you like it?</legend>
            <div className="seg wide" role="radiogroup" aria-label="Delivery method">
              <button type="button" role="radio" aria-checked={mode === "delivery"} className={mode === "delivery" ? "on" : ""} onClick={() => setMode("delivery")}>Home Delivery</button>
              <button type="button" role="radio" aria-checked={mode === "pickup"} className={mode === "pickup" ? "on" : ""} onClick={() => setMode("pickup")}>Store Pickup</button></div>
            {mode === "delivery" ? (
              <div className="co-addr">{fld("street", "Street address", { autoComplete: "off" })}<div className="three">{fld("city", "City", { autoComplete: "off" })}
                <label className={`sel ${errors.state ? "bad" : ""}`}><span>State</span><select data-field="state" value={f.state} onChange={(e) => set("state", e.target.value)} aria-invalid={!!errors.state}><option value="">Choose a state</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select>{errors.state && <em className="field-err" role="alert">{errors.state}</em>}</label>
                {fld("pin", "PIN code", { inputMode: "numeric", maxLength: "6", autoComplete: "off" })}</div></div>
            ) : (
              <div className="pickup" role="radiogroup" aria-label="Pickup branch">
                {BRANCHES.map((b) => { const sh = shortages(b.id); return (
                  <label key={b.id} className={`pick ${sh.length ? "dis" : ""} ${branch === b.id ? "on" : ""}`}><input type="radio" name="branch" data-field="branch" disabled={sh.length > 0} checked={branch === b.id} onChange={() => { setBranch(b.id); setErrors((e) => ({ ...e, branch: "" })); }} />
                    <span><b>{b.name}</b><small>{sh.length ? "Can’t fill every unit (sample availability)" : "All units available (sample availability)"}</small>
                      {sh.length > 0 && <ul>{sh.map((s) => <li key={s}>{s}</li>)}</ul>}</span></label>); })}
                {errors.branch && <em className="field-err" role="alert">{errors.branch}</em>}
                {ok.length === 0 && <div className="callout"><p>No branch has every unit in your bag right now.</p><button type="button" className="btn btn-outline btn-sm" onClick={() => setMode("delivery")}>Switch to Home Delivery</button></div>}
              </div>
            )}
          </fieldset>
          <fieldset><legend className="h-sm">Payment (simulated)</legend>
            <div className="seg wide" role="radiogroup" aria-label="Payment method">
              <button type="button" role="radio" aria-checked={pay === "upi"} className={pay === "upi" ? "on" : ""} onClick={() => setPay("upi")}>UPI</button>
              <button type="button" role="radio" aria-checked={pay === "cod"} className={pay === "cod" ? "on" : ""} onClick={() => setPay("cod")}>Cash on Delivery</button></div>
            <p className="muted sm">Simulated only. No card number, UPI ID, PIN or OTP is asked for, and nothing is sent anywhere.</p></fieldset>
          <button type="submit" className="btn btn-solid btn-block" disabled={busy} aria-busy={busy}>{busy ? "Placing demo order…" : "Place Demo Order"}</button>
        </form>
        <aside className="cart-side" aria-label="Order summary">
          <h2 className="h-md">Order summary</h2>
          <ul className="mini">{items.map((l) => <li key={l.sku}><Img src={imgPath(l.p.id, l.v.colourIndex, "front")} alt="" name={l.p.title} width={800} height={1000} /><span>{l.p.title}<small>{l.v.colourName} · {l.v.size} · Qty {l.qty}</small></span><b>{inr(l.p.pricePaise * l.qty)}</b></li>)}</ul>
          {coupon && <p className="sm">Coupon <b>{coupon}</b> applied.</p>}
          <Summary coupon={coupon} lines={lines} />
        </aside>
      </div>
    </div>
  );
}
