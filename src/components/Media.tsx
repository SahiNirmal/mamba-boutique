"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Overlay } from "./Overlay";
import { Img } from "./Img";
import { LOOKS } from "@/lib/config";
import { getProduct } from "@/lib/catalogue";
import { imgPath } from "@/lib/config";
import { inr } from "@/lib/format";
import { useUI } from "@/state/store";

/** Vertical clip that loads on demand, starts muted, pauses off-screen and stops when unmounted. */
export function Clip({ src, poster, label, onFail }: { src: string; poster: string; label: string; onFail?: () => void }) {
  const v = useRef<HTMLVideoElement>(null), box = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false), [muted, setMuted] = useState(true);
  useEffect(() => {
    const el = v.current, b = box.current; if (!el || !b) return;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) el.pause(); }, { threshold: 0.2 }); io.observe(b);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) el.play().catch(() => {});
    return () => { io.disconnect(); el.pause(); el.removeAttribute("src"); el.load(); };
  }, []);
  return (
    <div className="clip" ref={box}>
      <video ref={v} src={src} poster={poster} muted={muted} loop playsInline preload="auto" aria-label={label}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={onFail} onClick={() => (v.current!.paused ? v.current!.play() : v.current!.pause())} />
      <div className="clip-ctl">
        <button type="button" className="icon-btn on-dark" aria-label={playing ? "Pause video" : "Play video"} onClick={() => (playing ? v.current!.pause() : v.current!.play())}>{playing ? <Pause size={20} /> : <Play size={20} />}</button>
        <button type="button" className="icon-btn on-dark" aria-label={muted ? "Unmute video" : "Mute video"} aria-pressed={!muted} onClick={() => setMuted(!muted)}>{muted ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>
      </div>
    </div>
  );
}

export function LookOverlay() {
  const id = useUI((s) => s.look), set = useUI((s) => s.set);
  return <Overlay open={!!id} onClose={() => set({ look: null })} label="Shoppable look" className="look-ov">{id && <Look id={id} />}</Overlay>;
}
function Look({ id }: { id: string }) {
  const look = LOOKS.find((l) => l.id === id)!, set = useUI((s) => s.set);
  const [failed, setFailed] = useState(false);
  const items = look.items.map((i) => ({ ...i, p: getProduct(i.id)! }));
  const total = items.reduce((s, i) => s + i.p.pricePaise, 0);
  const hasVideo = !!look.video && !failed;
  return (
    <div className="look">
      <div className="look-media">
        {hasVideo ? <Clip src={look.video!} poster={look.poster} label={`${look.title} video`} onFail={() => setFailed(true)} />
          : <div className="look-photo"><Img src={look.poster} alt={`${look.title}: ${look.note}`} name={look.title} width={720} height={1280} /><span className="tag-shop">Shop the Look</span></div>}
      </div>
      <div className="look-panel">
        <h2 className="h-md">{look.title}</h2><p className="muted">{look.note}</p>
        <ul className="look-items">
          {items.map(({ p, colour }) => (
            <li key={p.id}>
              <Img className="look-thumb" src={imgPath(p.id, colour, "front")} alt={`${p.title} in ${p.colours[colour].name}`} name={p.title} width={800} height={1000} />
              <div><Link href={`/products/${p.slug}?colour=${encodeURIComponent(p.colours[colour].name)}`} onClick={() => set({ look: null })} className="look-name">{p.title}</Link><p className="price-row"><span className="price">{inr(p.pricePaise)}</span>{p.mrpPaise > p.pricePaise && <s className="mrp">{inr(p.mrpPaise)}</s>}</p></div>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => set({ picker: { productId: p.id, colour } })}>Select options</button>
            </li>
          ))}
        </ul>
        <p className="look-total">Whole look <b>{inr(total)}</b></p>
        {look.link && <Link className="btn btn-outline" href={look.link.href} onClick={() => set({ look: null })}>{look.link.label}</Link>}
      </div>
    </div>
  );
}
export function ProductVideoOverlay() {
  const p = useUI((s) => s.video), set = useUI((s) => s.set);
  const prod = p ? getProduct(p) : null;
  return <Overlay open={!!p} onClose={() => set({ video: null })} label="Product video" className="video-ov">{p && prod && <div className="pv"><Clip src={`/media/video/${p}.mp4`} poster={imgPath(p, 0, "model")} label={`${prod.title} video`} /></div>}</Overlay>;
}
