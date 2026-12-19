"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Heart, MapPin, Maximize2, MessageCircle, Minus, Phone, Play, Plus } from "lucide-react";
import { Img } from "@/components/Img";
import { Overlay } from "@/components/Overlay";
import { ProductCard } from "@/components/ProductCard";
import { ColourSelector, SizeSelector } from "@/components/variant";
import { colourIndexByName, discountOf, findVariant, getProduct, lookFor, totalStock, variantsOf } from "@/lib/catalogue";
import { BRANCHES, CATEGORY_LABEL, DEPT_LABEL, PRODUCT_VIDEOS } from "@/lib/config";
import { inr } from "@/lib/format";
import { offerFor } from "@/lib/pricing";
import { inBag, useShop, useUI } from "@/state/store";

export function ProductView({ id }: { id: string }) {
  const p = getProduct(id)!, sp = useSearchParams(), router = useRouter();
  const { lines, addLine, hydrated, pushRecent, recent, wishlist, toggleWish } = useShop();
  const set = useUI((s) => s.set), toast = useUI((s) => s.toast);
  const urlSize = sp.get("size"), urlColour = colourIndexByName(p, sp.get("colour"));
  const [colour, setColour] = useState(urlColour), [size, setSize] = useState<string | null>(urlSize && p.sizes.includes(urlSize) ? urlSize : null);
  const [qty, setQty] = useState(1), [err, setErr] = useState(false), [note, setNote] = useState(""), [zoom, setZoom] = useState<number | null>(null);
  const busy = useRef(false);

  useEffect(() => { // follow external links to a different variant of this same style
    const ns = urlSize && p.sizes.includes(urlSize) ? urlSize : null;
    setColour(urlColour); setSize((cur) => (cur === ns ? cur : ns)); /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [urlColour, urlSize]);
  useEffect(() => { if (hydrated) pushRecent(p.id);   }, [hydrated, p.id]);
  useEffect(() => { document.body.classList.add("has-sticky"); return () => document.body.classList.remove("has-sticky"); }, []);
  const sync = (c: number, s: string | null) => { const u = new URL(window.location.href); u.searchParams.set("colour", p.colours[c].name); if (s) u.searchParams.set("size", s); else u.searchParams.delete("size"); window.history.replaceState(null, "", u); };

  const v = size ? findVariant(p.id, colour, size) : undefined;
  const have = v ? inBag(lines, v.sku) : 0, avail = v ? totalStock(v) - have : 0;
  const media = variantsOf(p.id).find((x) => x.colourIndex === colour)!.media;
  const off = discountOf(p), offer = offerFor(p.id);
  const used = (x: { sku: string }) => inBag(lines, x.sku);
  const q = Math.max(1, Math.min(qty, Math.max(avail, 1)));

  const pickColour = (i: number) => {
    let s = size; setNote("");
    if (s) { const nv = findVariant(p.id, i, s)!; if (totalStock(nv) <= 0) { setNote(`Size ${s} isn’t available in ${p.colours[i].name}. Choose another size.`); s = null; setSize(null); } }
    setColour(i); setQty(1); setErr(false); sync(i, s);
  };
  const pickSize = (s: string) => { setSize(s); setErr(false); setNote(""); setQty(1); sync(colour, s); };
  const need = () => { setErr(true); document.querySelector("[data-size-field]")?.scrollIntoView({ block: "center" }); (document.querySelector("[data-size]:not([disabled])") as HTMLElement | null)?.focus({ preventScroll: true }); };
  const add = (open: boolean) => {
    if (!v) { need(); return false; }
    if (busy.current) return false; busy.current = true; setTimeout(() => (busy.current = false), 400);
    const n = addLine(v.sku, q);
    if (!n) { toast("All available units of this size are already in your bag."); return false; }
    if (n < q) toast(`Only ${n} available, so ${n} added.`);
    if (open) set({ bag: true });
    setQty(1); return true;
  };
  const buyNow = () => { if (add(false)) router.push("/cart?step=checkout"); };
  const saved = hydrated && wishlist.includes(p.id);
  const look = lookFor(p).map((i) => getProduct(i)!), related = p.relatedIds.map((i) => getProduct(i)!), seen = recent.filter((i) => i !== p.id).map((i) => getProduct(i)!).filter(Boolean).slice(0, 4);

  return (
    <div className="wrap page-pad pdp">
      <nav className="crumbs" aria-label="Breadcrumb"><ol><li><Link href="/">Home</Link></li><li><Link href={`/shop?dept=${p.department}`}>{DEPT_LABEL[p.department]}</Link></li><li><Link href={`/shop?dept=${p.department}&category=${p.category}`}>{CATEGORY_LABEL[p.category]}</Link></li><li aria-current="page">{p.title}</li></ol></nav>
      <div className="pdp-grid">
        <Gallery key={colour} p={p} media={media} onZoom={setZoom} />
        <div className="pdp-info">
          <h1 className="h-xl">{p.title}</h1>
          <p className="price-row big"><span className="price">{inr(p.pricePaise)}</span>{off > 0 && <><s className="mrp" aria-label={`MRP ${inr(p.mrpPaise)}`}>{inr(p.mrpPaise)}</s><span className="off">{off}% off</span></>}</p>
          <p className="muted sm">Inclusive of applicable taxes</p>
          <ColourSelector p={p} value={colour} onChange={pickColour} />
          <SizeSelector p={p} colour={colour} value={size} onChange={pickSize} used={used} error={err} onGuide={() => set({ sizeGuide: { chart: p.sizeChartId } })} />
          {note && <p className="hint warn" role="status">{note}</p>}
          <div className="field"><span className="legend">Quantity</span>
            <div className="qty-row">
              <div className="stepper" role="group" aria-label="Quantity">
                <button type="button" aria-label="Decrease quantity" disabled={q <= 1} onClick={() => setQty(q - 1)}><Minus size={16} /></button>
                <output aria-live="polite">{q}</output>
                <button type="button" aria-label="Increase quantity" disabled={!v || q >= avail} onClick={() => setQty(q + 1)}><Plus size={16} /></button>
              </div>
              <p className="ext" aria-live="polite">{q > 1 ? `${inr(p.pricePaise * q)} for ${q}` : ""}</p>
            </div>
            {v && have > 0 && <p className="hint">{have} already in your bag. {avail > 0 ? `${avail} more available.` : "No more available."}</p>}
          </div>
          {offer && (
            <div className="deal"><p><b>{offer.id === "tracks" ? "Buy any 2 for ₹1,199 — Save ₹199" : "Pick any 3 for ₹1,200 — Save ₹300"}</b></p>
              <Link className="link-btn" href={`/combos?offer=${offer.id}&product=${p.id}&colour=${encodeURIComponent(p.colours[colour].name)}${size ? `&size=${encodeURIComponent(size)}` : ""}`}>Build this combo with your selection</Link></div>
          )}
          <div className="buy">
            <button type="button" className="btn btn-solid btn-block" onClick={() => add(true)}>Add to Bag</button>
            <button type="button" className="btn btn-outline btn-block" onClick={buyNow}>Buy Now</button>
            <button type="button" className="btn btn-outline icon-only" aria-pressed={saved} aria-label={saved ? "Remove from wishlist" : "Save to wishlist"} onClick={() => { const on = toggleWish(p.id); toast(on ? `Saved ${p.title}` : `Removed ${p.title} from your wishlist`); }}><Heart size={20} fill={saved ? "currentColor" : "none"} /></button>
            <button type="button" className="btn btn-outline btn-block wa-btn" onClick={() => set({ enquiry: { productId: p.id, sku: v?.sku ?? findVariant(p.id, colour, p.sizes[0])!.sku } })}><MessageCircle size={18} aria-hidden /> WhatsApp enquiry</button>
          </div>
          <section className="branches" aria-labelledby="br-h">
            <h2 id="br-h" className="h-sm">Branch availability</h2>
            <p className="chip-demo">Sample availability</p>
            {v ? <ul>{BRANCHES.map((b) => { const n = v.stock[b.id]; return (
              <li key={b.id}><div><b>{b.name}</b><span className={n > 0 ? "ok" : "no"}>{n > 0 ? `In stock${n <= 5 ? `, ${n} left` : ""}` : "Out of stock"}</span></div>
                <div className="row-gap"><button type="button" className="link-btn" onClick={() => set({ stores: { branch: b.id, mode: "directions" } })}><MapPin size={14} aria-hidden /> Get Directions</button><button type="button" className="link-btn" onClick={() => set({ stores: { branch: b.id, mode: "contact" } })}><Phone size={14} aria-hidden /> Contact Store</button></div></li>); })}</ul>
              : <p className="muted">Choose a size to see what each branch has in {p.colours[colour].name}.</p>}
            {!v && <div className="row-gap">{BRANCHES.map((b) => <button key={b.id} type="button" className="link-btn" onClick={() => set({ stores: { branch: b.id, mode: "directions" } })}>Get Directions: {b.name}</button>)}</div>}
          </section>
          <div className="acc">
            {[["Description", p.description], ["Material", p.fabric], ["Wash care", p.care], ["Size and fit", p.fit]].map(([h, t], i) => <details key={h} open={i === 0}><summary>{h}</summary><p>{t}{h === "Size and fit" && <> <button type="button" className="link-btn" onClick={() => set({ sizeGuide: { chart: p.sizeChartId } })}>Open size guide</button></>}</p></details>)}
            <p className="muted sm">Style code {p.id.toUpperCase()}{v ? ` · SKU ${v.sku}` : ""}</p>
          </div>
        </div>
      </div>

      {look.length > 0 && <Rail title="Complete the look" items={look} />}
      <Rail title="You may also like" items={related} />
      {hydrated && seen.length > 0 && <Rail title="Recently viewed" items={seen} />}

      <div className="sticky-buy" role="region" aria-label="Purchase">
        <div><b>{inr(p.pricePaise * q)}</b>{off > 0 && <s className="mrp"> {inr(p.mrpPaise * q)}</s>}{err && <span className="field-err" role="alert"> Choose a size</span>}</div>
        <button type="button" className="btn btn-solid" onClick={() => add(true)}>Add to Bag</button>
      </div>
      <Overlay open={zoom !== null} onClose={() => setZoom(null)} label="Image zoom" className="zoom-ov">{zoom !== null && <Zoom media={media} start={zoom} name={p.title} />}</Overlay>
    </div>
  );
}

function Rail({ title, items }: { title: string; items: NonNullable<ReturnType<typeof getProduct>>[] }) {
  return <section className="sec-sm" aria-label={title}><h2 className="h-lg">{title}</h2><div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div></section>;
}

function Gallery({ p, media, onZoom }: { p: NonNullable<ReturnType<typeof getProduct>>; media: { src: string; alt: string; kind: string }[]; onZoom: (i: number) => void }) {
  const [i, setI] = useState(0), box = useRef<HTMLDivElement>(null), set = useUI((s) => s.set);
  const labels: Record<string, string> = { front: "Photo", back: "Back", model: "On model", fabric: "Fabric" };
  const multi = media.length > 1;
  const go = (n: number) => { const el = box.current; if (!el) return; const c = Math.max(0, Math.min(media.length - 1, n)); el.scrollTo({ left: c * el.clientWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); setI(c); };
  const video = PRODUCT_VIDEOS[p.id];
  return (
    <div className={`gal ${multi || video ? "" : "solo"}`}>
      {(multi || video) && <div className="gal-thumbs" role="tablist" aria-label="Product views">
        {multi && media.map((m, n) => <button key={m.kind} type="button" role="tab" aria-selected={n === i} aria-label={`${labels[m.kind]} view`} className={n === i ? "on" : ""} onClick={() => go(n)}><Img src={m.src} alt="" name={labels[m.kind]} width={800} height={1000} /></button>)}
        {video && <button type="button" className="vid-thumb" aria-label="Watch product video" onClick={() => set({ video: p.id })}><Img src={media[0].src} alt="" name="Video" width={800} height={1000} /><Play size={20} aria-hidden /></button>}
      </div>}
      <div className="gal-main-wrap">
        <div className="gal-main" ref={box} onScroll={(e) => { const el = e.currentTarget; setI(Math.round(el.scrollLeft / el.clientWidth)); }} tabIndex={0} aria-label="Product images, swipe for more">
          {media.map((m, n) => <div className="gal-slide" key={m.kind}><button type="button" className="zoom-btn" aria-label={`Zoom ${labels[m.kind]} view`} onClick={() => onZoom(n)}><Img src={m.src} alt={m.alt} name={p.title} eager={n === 0} width={800} height={1000} /><span className="zoom-ic" aria-hidden="true"><Maximize2 size={18} /></span></button></div>)}
        </div>
        {multi && <button type="button" className="icon-btn gal-arrow l" aria-label="Previous image" disabled={i === 0} onClick={() => go(i - 1)}><ChevronLeft size={22} /></button>}
        {multi && <button type="button" className="icon-btn gal-arrow r" aria-label="Next image" disabled={i === media.length - 1} onClick={() => go(i + 1)}><ChevronRight size={22} /></button>}
        {multi && <div className="dots light" aria-hidden="true">{media.map((m, n) => <span key={m.kind} className={n === i ? "on" : ""} />)}</div>}
      </div>
    </div>
  );
}
function Zoom({ media, start, name }: { media: { src: string; alt: string; kind: string }[]; start: number; name: string }) {
  const [i, setI] = useState(start), [z, setZ] = useState(false), [o, setO] = useState("50% 50%");
  const m = media[i];
  return (
    <div className="zoom">
      <div className={`zoom-stage ${z ? "z" : ""}`} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setO(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); setZ(!z); }}>
        <Img src={m.src} alt={m.alt} name={name} style={{ transformOrigin: o }} width={800} height={1000} />
      </div>
      <p className="zoom-hint">{z ? "Click to zoom out" : "Click the image to zoom in"}</p>
      <div className="zoom-nav"><button type="button" className="icon-btn on-dark" aria-label="Previous image" disabled={i === 0} onClick={() => { setI(i - 1); setZ(false); }}><ChevronLeft size={26} /></button><span>{i + 1} / {media.length}</span><button type="button" className="icon-btn on-dark" aria-label="Next image" disabled={i === media.length - 1} onClick={() => { setI(i + 1); setZ(false); }}><ChevronRight size={26} /></button></div>
    </div>
  );
}
