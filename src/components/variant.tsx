"use client";
import type { Product } from "@/data/products";
import { findVariant, totalStock, type Variant } from "@/lib/catalogue";

export function ColourSelector({ p, value, onChange }: { p: Product; value: number; onChange: (i: number) => void }) {
  return (
    <fieldset className="field">
      <legend>Colour: <b>{p.colours[value].name}</b></legend>
      <div className="swatch-lg" role="radiogroup" aria-label="Colour">
        {p.colours.map((c, i) => (
          <button type="button" role="radio" aria-checked={i === value} key={c.name} className={`swl ${i === value ? "on" : ""}`} onClick={() => onChange(i)}>
            <span className="swl-dot" style={{ background: c.hex }} /><span>{c.name}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** `used(v)` is the number of units of that variant already claimed (bag or combo tray). */
export function SizeSelector({ p, colour, value, onChange, used, error, onGuide }: { p: Product; colour: number; value: string | null; onChange: (s: string) => void; used?: (v: Variant) => number; error?: boolean; onGuide?: () => void }) {
  const cells = p.sizes.map((s) => { const v = findVariant(p.id, colour, s)!; const stock = totalStock(v), left = stock - (used?.(v) ?? 0); return { s, v, stock, left }; });
  const sold = cells.filter((c) => c.stock === 0), inBag = cells.filter((c) => c.stock > 0 && c.left <= 0);
  return (
    <fieldset className="field" data-size-field>
      <legend>
        Size {error && <span className="field-err" role="alert">Choose a size</span>}
      </legend>
      <div className="size-row" role="radiogroup" aria-label="Size">
        {cells.map(({ s, left, stock }) => (
          <button type="button" role="radio" aria-checked={value === s} key={s} disabled={left <= 0} data-size={s}
            className={`size ${value === s ? "on" : ""} ${left <= 0 ? "out" : ""}`} onClick={() => onChange(s)}
            aria-label={left <= 0 ? `${s}, ${stock === 0 ? "sold out" : "no more units available"}` : s}>{s}</button>
        ))}
        {onGuide && <button type="button" className="link-btn" onClick={onGuide}>Size Guide</button>}
      </div>
      {sold.length > 0 && <p className="hint">Crossed-out sizes ({sold.map((c) => c.s).join(", ")}) are sold out in {p.colours[colour].name} at both branches.</p>}
      {inBag.length > 0 && <p className="hint">{inBag.map((c) => c.s).join(", ")}: every available unit is already in your bag.</p>}
    </fieldset>
  );
}
