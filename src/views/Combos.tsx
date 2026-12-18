"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Repeat, X } from "lucide-react";
import { Img } from "@/components/Img";
import { colourIndexByName, findVariant, getProduct, getVariant, totalStock } from "@/lib/catalogue";
import { imgPath } from "@/lib/config";
import { inr } from "@/lib/format";
import { OFFERS, offerById, type Offer } from "@/lib/pricing";
import { useShop, useUI } from "@/state/store";

export function CombosView() {
  const sp = useSearchParams(), router = useRouter(), offer = offerById(sp.get("offer"));
  const hydrated = useShop((s) => s.hydrated);
  const choose = (id: string) => { router.replace(`/combos?offer=${id}`, { scroll: false }); setTimeout(() => document.getElementById("builder")?.scrollIntoView({ block: "start" }), 50); };
  return (
    <div className="wrap page-pad combos">
      <h1 className="h-xl">Combo offers</h1>
      <p className="muted">Pick your own styles, colours and sizes. The saving is worked out for you.</p>
      <div className="combo-cards two">
        {OFFERS.map((o) => {
          const regular = o.id === "tracks" ? 139800 : 150000;
          return (
            <article key={o.id} className={`combo-card ${offer?.id === o.id ? "active" : ""}`}>
              <div className="combo-thumbs">{o.eligibleIds.slice(0, o.units === 2 ? 2 : 3).map((id) => <Img key={id} src={imgPath(id, 0, "front")} alt="" name={getProduct(id)!.title} width={800} height={1000} />)}</div>
              <div className="combo-info"><h2 className="h-md">{o.title}</h2>
                <dl className="combo-math"><div><dt>Regular total</dt><dd><s>{inr(regular)}</s></dd></div><div><dt>Deal total</dt><dd><b>{inr(o.bundlePaise)}</b></dd></div><div className="save"><dt>You save</dt><dd>{inr(regular - o.bundlePaise)}</dd></div></dl>
                <button type="button" className="btn btn-solid" aria-pressed={offer?.id === o.id} onClick={() => choose(o.id)}>Build Your Combo</button></div>
            </article>
          );
        })}
      </div>
      <div id="builder" className="builder-anchor">
        {!offer && <p className="empty-note">Choose an offer above to start building.</p>}
        {offer && hydrated && <Builder key={offer.id} offer={offer} start={{ product: sp.get("product"), colour: sp.get("colour"), size: sp.get("size") }} />}
      </div>
    </div>
  );
}

function Builder({ offer, start }: { offer: Offer; start: { product: string | null; colour: string | null; size: string | null } }) {
  const { lines, addLines } = useShop(), set = useUI((s) => s.set), toast = useUI((s) => s.toast);
  const prod = start.product && offer.eligibleIds.includes(start.product) ? getProduct(start.product) : undefined;
  const initial = useMemo(() => {
    if (!prod || !start.size) return [] as string[];
    const v = findVariant(prod.id, colourIndexByName(prod, start.colour), start.size);
    return v && totalStock(v) - (lines.find((l) => l.sku === v.sku)?.qty ?? 0) > 0 ? [v.sku] : [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [picks, setPicks] = useState<string[]>(initial), asked = useRef(false);
  const n = offer.units;
  useEffect(() => { document.body.classList.add("has-sticky"); return () => document.body.classList.remove("has-sticky"); }, []);
  // units of this offer already in the bag, counted toward an incomplete group
  const bagUnits = lines.flatMap((l) => { const v = getVariant(l.sku); return v && offer.eligibleIds.includes(v.productId) ? Array(l.qty).fill(v.sku) as string[] : []; });
  const rem = bagUnits.length % n, existing = bagUnits.slice(bagUnits.length - rem), need = n - rem;
  const selected = rem + Math.min(picks.length, need), full = picks.length >= need;
  const blocked = (skip = -1) => picks.reduce<Record<string, number>>((m, s, i) => { if (i !== skip) m[s] = (m[s] ?? 0) + 1; return m; }, {});
  const priceOf = (sku: string) => getProduct(getVariant(sku)!.productId)!.pricePaise;
  const regular = [...existing, ...picks].reduce((s, k) => s + priceOf(k), 0), saving = Math.max(0, regular - offer.bundlePaise);

  useEffect(() => { // a product link without a size opens the chooser for that style
    if (asked.current || !prod || initial.length) return; asked.current = true;
    set({ picker: { productId: prod.id, colour: colourIndexByName(prod, start.colour), mode: "select", cta: "Add to combo", blockedSkus: {}, onSelect: (sku) => setPicks((p) => (p.length < need ? [...p, sku] : p)) } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choose = (pid: string) => set({ picker: { productId: pid, mode: "select", cta: "Add to combo", title: getProduct(pid)!.title, blockedSkus: blocked(), onSelect: (sku) => setPicks((p) => (p.length < need ? [...p, sku] : p)) } });
  const replace = (i: number) => { const v = getVariant(picks[i])!; set({ picker: { productId: v.productId, colour: v.colourIndex, size: undefined, mode: "select", cta: "Replace item", blockedSkus: blocked(i), onSelect: (sku) => setPicks((p) => p.map((x, k) => (k === i ? sku : x))) } }); };
  const commit = () => {
    if (!full) return;
    const grouped = Object.entries(picks.reduce<Record<string, number>>((m, s) => ((m[s] = (m[s] ?? 0) + 1), m), {})).map(([sku, qty]) => ({ sku, qty }));
    const added = addLines(grouped);
    if (added < picks.length) { toast("Some units are no longer available. Check your bag."); set({ bag: true }); return; }
    setPicks([]); toast("Combo added to your bag"); set({ bag: true });
  };
  const eligible = offer.eligibleIds.map((i) => getProduct(i)!);
  const msg = full ? "Combo Unlocked!" : `Select ${need - picks.length === 1 ? "one" : need - picks.length} more to unlock your offer`;
  return (
    <section className="builder" aria-label={`Build your combo: ${offer.title}`}>
      <div className="builder-head"><h2 className="h-lg">{offer.title}</h2>
        <p className="muted">Regular total {inr(offer.id === "tracks" ? 139800 : 150000)}. Deal total {inr(offer.bundlePaise)}. Save {inr(offer.id === "tracks" ? 19900 : 30000)}.</p></div>
      <div className="builder-grid">
        <div>
          <h3 className="h-sm">Choose your {offer.noun}</h3>
          <ul className="eligible">
            {eligible.map((p) => (
              <li key={p.id} className="elig">
                <Img src={imgPath(p.id, 0, "front")} alt={`${p.title} in ${p.colours[0].name}`} name={p.title} width={800} height={1000} />
                <div><p className="elig-name"><Link href={`/products/${p.slug}`}>{p.title}</Link></p><p className="price-row"><span className="price">{inr(p.pricePaise)}</span>{p.mrpPaise > p.pricePaise && <s className="mrp">{inr(p.mrpPaise)}</s>}</p>
                  <div className="swatches">{p.colours.map((c) => <span key={c.name} className="sw" style={{ background: c.hex }} title={c.name} />)}</div></div>
                <button type="button" className="btn btn-outline btn-sm" disabled={full} onClick={() => choose(p.id)}>{full ? "Combo full" : "Select"}</button>
              </li>
            ))}
          </ul>
        </div>
        <aside className="tray" aria-label="Your combo">
          <h3 className="h-sm">Your combo</h3>
          <p className="tray-count" aria-live="polite"><b>{selected} of {n} selected</b></p>
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={n} aria-valuenow={selected} aria-label="Combo progress"><span style={{ width: `${(selected / n) * 100}%` }} /></div>
          <ol className="slots">
            {Array.from({ length: n }, (_, i) => {
              if (i < rem) { const v = getVariant(existing[i])!, p = getProduct(v.productId)!; return <li key={`e${i}`} className="slot filled locked"><Img src={imgPath(p.id, v.colourIndex, "front")} alt="" name={p.title} width={800} height={1000} /><div><b>{p.title}</b><p className="muted sm">{v.colourName} · {v.size}</p><p className="sm ok">Already in your bag</p></div></li>; }
              const sku = picks[i - rem];
              if (!sku) return <li key={`s${i}`} className="slot"><span className="slot-empty">Item {i + 1}: choose from the list</span></li>;
              const v = getVariant(sku)!, p = getProduct(v.productId)!;
              return (
                <li key={`s${i}`} className="slot filled"><Img src={imgPath(p.id, v.colourIndex, "front")} alt={`${p.title} in ${v.colourName}`} name={p.title} width={800} height={1000} />
                  <div><b>{p.title}</b><p className="muted sm">{v.colourName} · Size {v.size}</p>
                    <div className="row-gap"><button type="button" className="link-btn" onClick={() => replace(i - rem)}><Repeat size={13} aria-hidden /> Replace</button><button type="button" className="link-btn" onClick={() => setPicks(picks.filter((_, k) => k !== i - rem))} aria-label={`Remove ${p.title}`}><X size={13} aria-hidden /> Remove</button></div></div></li>
              );
            })}
          </ol>
          <p className={`tray-msg ${full ? "unlocked" : ""}`} role="status">{full && <Check size={18} aria-hidden />} {msg}</p>
          <dl className="sum">
            <div><dt>Regular total</dt><dd>{full ? <s>{inr(regular)}</s> : inr(regular)}</dd></div>
            {full && <><div><dt>Deal total</dt><dd><b>{inr(offer.bundlePaise)}</b></dd></div><div className="save"><dt>You save</dt><dd>{inr(saving)}</dd></div></>}
            {!full && selected > 0 && <div><dt>You pay so far</dt><dd>{inr(regular)}</dd></div>}
          </dl>
          <button type="button" className="btn btn-solid btn-block" disabled={!full} onClick={commit}>Add Combo to Bag</button>
        </aside>
      </div>
      <div className="combo-bar" role="region" aria-label="Combo progress"><span><b>{selected} of {n}</b> selected</span><button type="button" className="btn btn-solid btn-sm" disabled={!full} onClick={commit}>Add Combo to Bag</button></div>
    </section>
  );
}
