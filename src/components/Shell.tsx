"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowUp, Heart, Home, LayoutGrid, MessageCircle, Search, ShoppingBag } from "lucide-react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Toasts } from "./Toasts";
import { BagDrawer } from "./BagDrawer";
import { SearchOverlay } from "./SearchOverlay";
import { StoresOverlay } from "./Stores";
import { SizeGuide } from "./SizeGuide";
import { EnquiryOverlay } from "./Enquiry";
import { Picker } from "./Picker";
import { LookOverlay, ProductVideoOverlay } from "./Media";
import { bagCount, useShop, useUI } from "@/state/store";

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(), set = useUI((s) => s.set), closeAll = useUI((s) => s.closeAll);
  const { hydrated, wishlist, lines } = useShop(), bag = hydrated ? bagCount({ lines }) : 0, saved = hydrated ? wishlist.length : 0;
  const [top, setTop] = useState(false);
  useEffect(() => { Promise.resolve(useShop.persist.rehydrate()).finally(() => useShop.setState({ hydrated: true })); }, []);
  useEffect(() => { closeAll(); }, [path, closeAll]);
  useEffect(() => { const f = () => setTop(window.scrollY > 700); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  const noFab = path.startsWith("/products/") || path === "/cart";
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
      <div className="fab">
        {top && <button type="button" className="fab-btn" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}><ArrowUp size={20} /></button>}
        {!noFab && <button type="button" className="fab-btn wa" aria-label="WhatsApp enquiry" onClick={() => set({ enquiry: {} })}><MessageCircle size={22} /></button>}
      </div>
      <nav className="bnav" aria-label="Quick links">
        <Link href="/" aria-current={path === "/" ? "page" : undefined}><Home size={20} /><span>Home</span></Link>
        <button type="button" onClick={() => set({ mobileMenu: true })}><LayoutGrid size={20} /><span>Categories</span></button>
        <button type="button" onClick={() => set({ search: true })}><Search size={20} /><span>Search</span></button>
        <Link href="/wishlist" aria-current={path === "/wishlist" ? "page" : undefined}><Heart size={20} /><span>Wishlist{saved ? ` (${saved})` : ""}</span></Link>
        <button type="button" onClick={() => set({ bag: true })}><ShoppingBag size={20} /><span>Bag{bag ? ` (${bag})` : ""}</span></button>
      </nav>
      <Toasts /><BagDrawer /><Suspense><SearchOverlay /></Suspense><StoresOverlay /><SizeGuide /><EnquiryOverlay /><Picker /><LookOverlay /><ProductVideoOverlay />
    </>
  );
}
