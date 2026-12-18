"use client";
import Link from "next/link";
import { useShop, useUI } from "@/state/store";
import { INSTAGRAM_URL } from "@/lib/config";

export function Footer() {
  const set = useUI((s) => s.set), reset = useShop((s) => s.resetDemo), toast = useUI((s) => s.toast);
  return (
    <footer className="ftr">
      <div className="wrap ftr-grid">
        <div className="ftr-brand"><p className="wordmark lg">MAMBA <span>BOUTIQUE</span></p><p>Men’s and kids’ clothing, selected footwear and accessories. Thane East and Mulund West.</p></div>
        <nav aria-label="Shop"><h2 className="ftr-h">Shop</h2><ul>
          <li><Link href="/shop?tag=new&sort=newest">New Arrivals</Link></li><li><Link href="/shop?dept=men">Men</Link></li><li><Link href="/shop?dept=kids">Kids</Link></li>
          <li><Link href="/shop?dept=footwear">Footwear</Link></li><li><Link href="/wedding">Wedding Special</Link></li><li><Link href="/combos">Combos</Link></li></ul></nav>
        <nav aria-label="Help"><h2 className="ftr-h">Help</h2><ul>
          <li><button type="button" onClick={() => set({ sizeGuide: {} })}>Size Guide</button></li><li><button type="button" onClick={() => set({ stores: {} })}>Store Locator</button></li>
          <li><button type="button" onClick={() => set({ enquiry: {} })}>Contact and WhatsApp enquiry</button></li><li><a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Instagram @mamba_boutique_kids</a></li></ul></nav>
        <div><h2 className="ftr-h">Demo</h2>
          <p>Preview build with sample data. Stock, prices and checkout are demonstrations. No payment is taken and no order is placed.</p>
          <button type="button" className="btn btn-light btn-sm" onClick={() => { reset(); set({ bag: false }); toast("Demo reset. Bag, wishlist and coupon cleared."); }}>Reset demo</button></div>
      </div>
      <div className="wrap ftr-base"><p>© Mamba Boutique. Client preview, not the live store.</p></div>
    </footer>
  );
}
