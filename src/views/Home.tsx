"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { Hero } from "@/components/Hero";
import { Img } from "@/components/Img";
import { CardSkeletons, ProductCard } from "@/components/ProductCard";
import { BEST_SELLER_IDS, BRANCHES, BUDGETS, HOME_CATEGORIES, LOOKS, SITE } from "@/lib/config";
import { applyFilters, getProduct, productImage, type Filters } from "@/lib/catalogue";
import { products } from "@/data/products";
import { BranchCard } from "@/components/Stores";
import { OFFERS } from "@/lib/pricing";
import { inr } from "@/lib/format";
import { useShop, useUI } from "@/state/store";

const base: Filters = { categories: [], q: "", min: 0, max: 2000, sizes: [], colours: [], stock: false, disc: 0, sort: "newest" };

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = ref.current; if (!el) return; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.12 }); io.observe(el); return () => io.disconnect(); }, []);
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}

export function HomeView() {
  const hydrated = useShop((s) => s.hydrated), set = useUI((s) => s.set);
  const arrivals = applyFilters(products, { ...base, tag: "new" }).slice(0, 8);
  const best = BEST_SELLER_IDS.map((id) => getProduct(id)!);
  const row = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => row.current?.scrollBy({ left: d * (row.current.clientWidth * 0.8), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <>
      <Hero />
      <section className="wrap sec" aria-labelledby="h-cat">
        <Reveal><h2 id="h-cat" className="h-lg">Shop by category</h2></Reveal>
        <ul className="cat-grid">
          {HOME_CATEGORIES.map((c) => (
            <li key={c.label}><Link href={c.href} className="cat-tile"><Img src={SITE.cat(c.img)} alt="" name={c.label} width={800} height={1000} /><span className="cat-name">{c.label}</span></Link></li>
          ))}
        </ul>
      </section>

      <section className="wrap sec" aria-labelledby="h-new">
        <div className="sec-head"><h2 id="h-new" className="h-lg">New arrivals</h2><Link href="/shop?tag=new&sort=newest" className="btn btn-outline btn-sm">View All New Arrivals</Link></div>
        <div className="grid">{hydrated ? arrivals.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} />) : <CardSkeletons />}</div>
      </section>

      <section className="wrap sec" aria-labelledby="h-combo">
        <h2 id="h-combo" className="h-lg">Combo offers</h2>
        <div className="combo-cards">
          {OFFERS.map((o) => {
            const sample = o.eligibleIds.slice(0, 3).map((id) => getProduct(id)!), regular = o.id === "tracks" ? 139800 : 150000;
            return (
              <article key={o.id} className="combo-card">
                <div className="combo-thumbs">{sample.slice(0, o.id === "tracks" ? 2 : 3).map((p) => <Img key={p.id} src={productImage(p, 0)} alt="" name={p.title} width={800} height={1000} />)}</div>
                <div className="combo-info">
                  <h3 className="h-md">{o.title}</h3>
                  <dl className="combo-math"><div><dt>Regular total</dt><dd><s>{inr(regular)}</s></dd></div><div><dt>Deal total</dt><dd><b>{inr(o.bundlePaise)}</b></dd></div><div className="save"><dt>You save</dt><dd>{inr(regular - o.bundlePaise)}</dd></div></dl>
                  <Link className="btn btn-solid" href={`/combos?offer=${o.id}`}>Build Your Combo</Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="reel-sec" aria-labelledby="h-reel">
        <div className="wrap sec">
          <p className="kicker">SEEN ON INSTAGRAM</p>
          <h2 id="h-reel" className="h-lg">Watch it. Love it. Shop it.</h2>
          <ul className="reels">
            {LOOKS.map((l) => (
              <li key={l.id}>
                <button type="button" className="reel" onClick={() => set({ look: l.id })} aria-label={`${l.video ? "Watch" : "Shop"} the ${l.title.toLowerCase()}`}>
                  <Img src={l.poster} alt="" name={l.title} width={720} height={1280} />
                  {l.video && <span className="reel-play" aria-hidden="true"><Play size={22} /></span>}
                  <span className="reel-cap"><b>{l.title}</b><small>{l.video ? "Watch and shop" : "Shop the Look"}</small></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wed-feature" aria-labelledby="h-wed">
        <div className="wrap wed-in">
          <Img className="wed-img" src={SITE.weddingPortrait} alt="An ivory embroidered sherwani with a red pocket square on a hanger" width={900} height={1100} />
          <div className="wed-copy"><h2 id="h-wed" className="serif">The Wedding Edit</h2><div className="gold-rule" /><p>Haldi, mehendi, the wedding and the reception. Kurtas for him, ethnic sets for the little ones and festive footwear to finish.</p><Link href="/wedding" className="btn btn-gold">Explore Collection</Link></div>
        </div>
      </section>

      <section className="wrap sec" aria-labelledby="h-best">
        <div className="sec-head"><h2 id="h-best" className="h-lg">Best sellers</h2>
          <div className="arrows"><button type="button" className="icon-btn ring" aria-label="Scroll best sellers left" onClick={() => scroll(-1)}><ChevronLeft size={20} /></button><button type="button" className="icon-btn ring" aria-label="Scroll best sellers right" onClick={() => scroll(1)}><ChevronRight size={20} /></button></div></div>
        <div className="rail" ref={row} tabIndex={0} aria-label="Best sellers, scrollable">{hydrated ? best.map((p) => <div className="rail-item" key={p.id}><ProductCard p={p} /></div>) : <CardSkeletons n={4} />}</div>
      </section>

      <section className="wrap sec" aria-labelledby="h-bud">
        <h2 id="h-bud" className="h-lg">Shop by budget</h2>
        <ul className="budgets">
          {BUDGETS.map((b) => { const n = applyFilters(products, { ...base, budget: b }).length; return <li key={b}><Link href={`/shop?budget=${b}`} className="budget"><span className="bebas">Under {inr(b * 100)}</span><small>{n} styles</small></Link></li>; })}
        </ul>
      </section>

      <section className="wrap sec" aria-labelledby="h-st">
        <h2 id="h-st" className="h-lg">Visit our stores</h2>
        <div className="stores-grid">{BRANCHES.map((b) => <BranchCard key={b.id} b={b} />)}</div>
      </section>
    </>
  );
}
