"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Heart, MapPin, Menu, Pause, Play, Search, ShoppingBag } from "lucide-react";
import { bagCount, useShop, useUI } from "@/state/store";
import { CATEGORY_LABEL, SITE } from "@/lib/config";
import { DEPT_CATEGORIES } from "@/lib/catalogue";
import { Overlay } from "./Overlay";

const MSGS = [
  { text: "Buy Any 2 Track Pants for Just ₹1,199", href: "/combos?offer=tracks" },
  { text: "Pick Any 3 Shirts for ₹1,200", href: "/combos?offer=shirts" },
  { text: "Visit Us at Thane East & Mulund West", href: "" },
];
function Announcement() {
  const [i, setI] = useState(0), [paused, setPaused] = useState(false), [hold, setHold] = useState(false), [reduced, setReduced] = useState(false);
  const set = useUI((s) => s.set);
  useEffect(() => { setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useEffect(() => { if (paused || hold || reduced) return; const t = setInterval(() => setI((x) => (x + 1) % MSGS.length), 5000); return () => clearInterval(t); }, [paused, hold, reduced]);
  const m = MSGS[i], auto = !paused && !hold && !reduced;
  return (
    <div className="strip" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)} role="region" aria-roledescription="carousel" aria-label="Announcements">
      <div className="strip-in">
        <button type="button" className="strip-btn" aria-label="Previous announcement" onClick={() => setI((i + MSGS.length - 1) % MSGS.length)}><ChevronLeft size={16} /></button>
        <p aria-live={auto ? "off" : "polite"} key={i} className="strip-msg">
          {m.href ? <Link href={m.href}>{m.text}</Link> : <button type="button" onClick={() => set({ stores: {} })}>{m.text}</button>}
        </p>
        <button type="button" className="strip-btn" aria-label="Next announcement" onClick={() => setI((i + 1) % MSGS.length)}><ChevronRight size={16} /></button>
        <button type="button" className="strip-btn strip-pause" aria-label={paused ? "Resume announcements" : "Pause announcements"} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? <Play size={14} /> : <Pause size={14} />}</button>
      </div>
    </div>
  );
}

const MENUS = [
  { key: "men", label: "Men", dept: "men", cats: ["shirts", "cargo-pants", "track-pants", "jeans", "zippers", "kurtas"], img: SITE.hero.men.tall, blurb: "Everyday essentials. Extraordinary fits." },
  { key: "kids", label: "Kids", dept: "kids", cats: ["shirts", "sets", "jeans", "cargo-pants", "kurta-sets", "party-sets"], img: SITE.hero.kids.tall, blurb: "Fashion made for their adventures." },
  { key: "footwear", label: "Footwear", dept: "footwear", cats: ["sneakers", "sandals", "clogs"], img: SITE.cat("footwear"), blurb: "Sneakers, sandals and clogs." },
];
const populated = (dept: string, cats: string[]) => { const have = new Set(DEPT_CATEGORIES(dept).map(([c]) => c)); return cats.filter((c) => have.has(c)); };

export function Header() {
  const path = usePathname(), [open, setOpen] = useState<string | null>(null);
  const skipFocus = useRef(false), timer = useRef<ReturnType<typeof setTimeout>>(undefined), btns = useRef<Record<string, HTMLButtonElement | null>>({});
  const { wishlist, hydrated, lines } = useShop(), bag = hydrated ? bagCount({ lines }) : 0, saved = hydrated ? wishlist.length : 0;
  const bump = useUI((s) => s.bump), set = useUI((s) => s.set), mobile = useUI((s) => s.mobileMenu);
  useEffect(() => { setOpen(null); }, [path]);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") { const o = open; setOpen(null); skipFocus.current = true; btns.current[o]?.focus(); setTimeout(() => (skipFocus.current = false), 50); } }; document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [open]);
  const hover = (k: string | null, delay = 0) => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(k), delay); };
  return (
    <header className="hdr">
      <Announcement />
      <div className="nav-row" onMouseLeave={() => hover(null, 120)}>
        <div className="nav-in">
          <button type="button" className="icon-btn burger" aria-label="Open menu" onClick={() => set({ mobileMenu: true })}><Menu size={24} /></button>
          <Link href="/" className="wordmark" aria-label="Mamba Boutique, home">MAMBA <span>BOUTIQUE</span></Link>
          <nav aria-label="Main" className="nav-desktop">
            <Link href="/shop?tag=new&sort=newest" className={path === "/shop" ? "" : ""}>New Arrivals</Link>
            {MENUS.map((m) => (
              <div key={m.key} className="nav-item" onMouseEnter={() => hover(m.key, 80)} onFocus={() => { if (!skipFocus.current) hover(m.key); }}>
                <button type="button" ref={(el) => { btns.current[m.key] = el; }} aria-expanded={open === m.key} aria-controls={`mega-${m.key}`} onClick={() => setOpen(open === m.key ? null : m.key)}>{m.label} <ChevronDown size={14} aria-hidden /></button>
                {open === m.key && (
                  <div className="mega" id={`mega-${m.key}`}>
                    <div className="mega-in">
                      <ul>
                        <li><Link className="mega-all" href={`/shop?dept=${m.dept}`}>Shop All {m.label}</Link></li>
                        {populated(m.dept, m.cats).map((c) => <li key={c}><Link href={`/shop?dept=${m.dept}&category=${c}`}>{CATEGORY_LABEL[c]}</Link></li>)}
                        {m.key === "footwear" && <li><Link href="/shop?dept=accessories&category=caps">Caps</Link></li>}
                      </ul>
                      <Link href={`/shop?dept=${m.dept}`} className="mega-feature">
                        { }
                        <img src={m.img} alt="" loading="lazy" width={400} height={550} /><span>{m.blurb}</span>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            ))}
            <Link href="/wedding" className="nav-wed">Wedding Special</Link>
            <Link href="/combos" className="nav-combo">Combos</Link>
          </nav>
          <div className="nav-icons">
            <button type="button" className="icon-btn" aria-label="Search" onClick={() => set({ search: true })}><Search size={22} /></button>
            <button type="button" className="icon-btn hide-sm" aria-label="Store locator" onClick={() => set({ stores: {} })}><MapPin size={22} /></button>
            <Link href="/wishlist" className="icon-btn hide-sm" aria-label={`Wishlist, ${saved} saved`}><Heart size={22} />{saved > 0 && <b className="count">{saved}</b>}</Link>
            <button type="button" className="icon-btn" aria-label={`Bag, ${bag} item${bag === 1 ? "" : "s"}`} onClick={() => set({ bag: true })}><ShoppingBag size={22} />{bag > 0 && <b className="count bump" key={bump}>{bag}</b>}</button>
          </div>
        </div>
      </div>
      <MobileMenu open={mobile} />
    </header>
  );
}

function MobileMenu({ open }: { open: boolean }) {
  const set = useUI((s) => s.set), close = () => set({ mobileMenu: false });
  const [acc, setAcc] = useState<string | null>(null);
  return (
    <Overlay open={open} onClose={close} label="Menu" side="left" className="drawer mob-menu">
      <div className="drawer-head"><span className="wordmark sm">MAMBA <span>BOUTIQUE</span></span></div>
      <nav aria-label="Mobile" className="mob-nav">
        <Link href="/shop?tag=new&sort=newest" onClick={close}>New Arrivals</Link>
        {MENUS.map((m) => (
          <div key={m.key}>
            <button type="button" aria-expanded={acc === m.key} onClick={() => setAcc(acc === m.key ? null : m.key)}>{m.label}<ChevronDown size={18} aria-hidden /></button>
            {acc === m.key && <ul>
              <li><Link href={`/shop?dept=${m.dept}`} onClick={close}>Shop All {m.label}</Link></li>
              {populated(m.dept, m.cats).map((c) => <li key={c}><Link href={`/shop?dept=${m.dept}&category=${c}`} onClick={close}>{CATEGORY_LABEL[c]}</Link></li>)}
              {m.key === "footwear" && <li><Link href="/shop?dept=accessories&category=caps" onClick={close}>Caps</Link></li>}
            </ul>}
          </div>
        ))}
        <Link href="/wedding" className="nav-wed" onClick={close}>Wedding Special</Link>
        <Link href="/combos" className="nav-combo" onClick={close}>Combos</Link>
        <Link href="/wishlist" onClick={close}>Wishlist</Link>
        <button type="button" onClick={() => set({ mobileMenu: false, stores: {} })}>Stores</button>
        <button type="button" onClick={() => set({ mobileMenu: false, sizeGuide: {} })}>Size Guide</button>
      </nav>
    </Overlay>
  );
}
