"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { SITE } from "@/lib/config";
import { Img } from "./Img";

const SLIDES = [
  { id: "men", h: "OWN YOUR STYLE.", sub: "Everyday essentials. Extraordinary fits.", cta: "SHOP MEN", href: "/shop?dept=men", img: SITE.hero.men, tone: "dark", alt: "Two men in a black zip jacket with olive cargo pants and an Oxford white shirt with blue jeans" },
  { id: "kids", h: "LITTLE LEGENDS. BIG STYLE.", sub: "Fashion made for their adventures.", cta: "SHOP KIDS", href: "/shop?dept=kids", img: SITE.hero.kids, tone: "dark", alt: "Two children in colourful play clothes against a sunny yellow wall" },
  { id: "wedding", h: "THE WEDDING EDIT", sub: "Traditions, tailored for today.", cta: "EXPLORE COLLECTION", href: "/wedding", img: SITE.hero.wedding, tone: "light", alt: "Two men in ivory and maroon kurtas in front of an arch" },
] as const;

export function Hero() {
  const [i, setI] = useState(0), [paused, setPaused] = useState(false), x0 = useRef<number | null>(null);
  const go = (n: number) => setI((n + SLIDES.length) % SLIDES.length);
  return (
    <section className="hero" aria-roledescription="carousel" aria-label="Featured campaigns"
      onPointerDown={(e) => { x0.current = e.clientX; }}
      onPointerUp={(e) => { if (x0.current !== null && Math.abs(e.clientX - x0.current) > 50) go(i + (e.clientX < x0.current ? 1 : -1)); x0.current = null; }}>
      {SLIDES.map((s, n) => (
        <div key={s.id} className={`hero-slide ${n === i ? "on" : ""} ${s.tone}`} role="group" aria-roledescription="slide" aria-label={`${n + 1} of ${SLIDES.length}`} inert={n !== i}>
          <picture className={`hero-pic ${paused ? "paused" : ""}`}>
            <source media="(max-width: 720px)" srcSet={s.img.tall} />
            <Img src={s.img.wide} alt={s.alt} eager={n === 0} width={1920} height={900} />
          </picture>
          <div className="hero-copy">
            <h1 className="bebas hero-h">{s.h}</h1>
            <p className="hero-sub">{s.sub}</p>
            <Link href={s.href} className={`btn ${s.tone === "light" ? "btn-gold" : "btn-solid"}`}>{s.cta}</Link>
          </div>
        </div>
      ))}
      <div className="hero-ctl">
        <button type="button" className="icon-btn hero-arrow" aria-label="Previous slide" onClick={() => go(i - 1)}><ChevronLeft size={24} /></button>
        <div className="dots" role="group" aria-label="Choose slide">{SLIDES.map((s, n) => <button type="button" key={s.id} aria-label={`Show slide ${n + 1}`} aria-current={n === i} className={n === i ? "on" : ""} onClick={() => setI(n)} />)}</div>
        <button type="button" className="icon-btn hero-arrow" aria-label="Next slide" onClick={() => go(i + 1)}><ChevronRight size={24} /></button>
        <button type="button" className="icon-btn hero-pause" aria-label={paused ? "Play slideshow" : "Pause slideshow"} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? <Play size={18} /> : <Pause size={18} />}</button>
      </div>
      <div className="hero-bar" aria-hidden="true"><span key={`${i}-${paused ? "p" : "r"}`} className={paused ? "paused" : ""} onAnimationEnd={() => !paused && go(i + 1)} /></div>
    </section>
  );
}
