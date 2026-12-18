"use client";
import Link from "next/link";
import { useState } from "react";
import { Img } from "@/components/Img";
import { findVariant, getProduct, totalStock } from "@/lib/catalogue";
import { imgPath } from "@/lib/config";
import { inr } from "@/lib/format";
import { inBag, useShop, useUI } from "@/state/store";

export function WishlistView() {
  const { wishlist, hydrated } = useShop();
  return (
    <div className="wrap page-pad">
      <h1 className="h-xl">Wishlist</h1>
      <p className="muted" role="status">{hydrated ? `${wishlist.length} saved` : "Loading"}</p>
      {hydrated && wishlist.length === 0 && <div className="empty"><h2 className="h-md">Save your favourites here</h2><p className="muted">Tap the heart on any style and it will wait for you on this page.</p><Link className="btn btn-solid" href="/shop?tag=new&sort=newest">Shop New Arrivals</Link></div>}
      <ul className="wl">{wishlist.map((id) => <Item key={id} id={id} />)}</ul>
    </div>
  );
}
function Item({ id }: { id: string }) {
  const p = getProduct(id)!, lines = useShop((s) => s.lines), { addLine, removeWish } = useShop(), set = useUI((s) => s.set), toast = useUI((s) => s.toast);
  const [c, setC] = useState(0), [size, setSize] = useState(""), [err, setErr] = useState(false);
  const move = () => {
    if (!size) { setErr(true); return; }
    const v = findVariant(p.id, c, size)!;
    const n = addLine(v.sku, 1);
    if (!n) { toast("That size has no units left to add."); return; }
    removeWish(p.id); toast(`Moved ${p.title} to your bag`); set({ bag: true });   // removed from saved only after a successful move
  };
  return (
    <li className="wl-item">
      <Link href={`/products/${p.slug}?colour=${encodeURIComponent(p.colours[c].name)}`}><Img src={imgPath(p.id, c, "front")} alt={`${p.title} in ${p.colours[c].name}`} name={p.title} width={800} height={1000} /></Link>
      <div className="wl-info">
        <h2 className="h-sm"><Link href={`/products/${p.slug}`}>{p.title}</Link></h2>
        <p className="price-row"><span className="price">{inr(p.pricePaise)}</span>{p.mrpPaise > p.pricePaise && <s className="mrp">{inr(p.mrpPaise)}</s>}</p>
        <div className="row-gap">
          <label className="sel"><span>Colour</span><select value={c} onChange={(e) => { setC(+e.target.value); setSize(""); }}>{p.colours.map((x, i) => <option key={x.name} value={i}>{x.name}</option>)}</select></label>
          <label className="sel"><span>Size {err && !size && <span className="field-err" role="alert">Choose a size</span>}</span><select value={size} onChange={(e) => { setSize(e.target.value); setErr(false); }}>
            <option value="">Choose a size</option>{p.sizes.map((z) => { const v = findVariant(p.id, c, z)!, left = totalStock(v) - inBag(lines, v.sku); return <option key={z} value={z} disabled={left <= 0}>{z}{left <= 0 ? " (sold out)" : ""}</option>; })}</select></label>
        </div>
        <div className="row-gap"><button type="button" className="btn btn-solid" onClick={move}>Move to Bag</button><button type="button" className="btn btn-outline" onClick={() => { removeWish(p.id); toast(`Removed ${p.title} from your wishlist`); }}>Remove</button></div>
      </div>
    </li>
  );
}
