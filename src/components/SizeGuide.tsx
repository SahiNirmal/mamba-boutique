"use client";
import { useState } from "react";
import { Overlay } from "./Overlay";
import { CHARTS, chartById, findSize, fmtVal, type Unit } from "@/lib/sizes";
import type { SizeChartId } from "@/data/products";
import { useUI } from "@/state/store";

export function SizeGuide() {
  const s = useUI((x) => x.sizeGuide), set = useUI((x) => x.set);
  return <Overlay open={!!s} onClose={() => set({ sizeGuide: null })} label="Size guide" className="guide-ov">{s && <Body initial={(s.chart as SizeChartId) ?? "shirt"} />}</Overlay>;
}
const TABS = ["Size Chart", "How to Measure", "Find My Size"] as const;
function Body({ initial }: { initial: SizeChartId }) {
  const [id, setId] = useState<SizeChartId>(initial), [tab, setTab] = useState<(typeof TABS)[number]>("Size Chart");
  const chart = chartById(id), [unit, setUnit] = useState<Unit>(chartById(initial).sourceUnit);
  const [val, setVal] = useState("");
  const change = (n: SizeChartId) => { setId(n); setUnit(chartById(n).sourceUnit); setVal(""); };
  const rec = val.trim() ? findSize(id, parseFloat(val), unit) : null;
  return (
    <div className="guide">
      <h2 className="h-md">Size guide</h2>
      <div className="guide-top">
        <label className="sel"><span>Garment</span><select value={id} onChange={(e) => change(e.target.value as SizeChartId)}>{CHARTS.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
        <div className="seg" role="group" aria-label="Units">{(["in", "cm"] as Unit[]).map((u) => <button key={u} type="button" aria-pressed={unit === u} className={unit === u ? "on" : ""} onClick={() => setUnit(u)}>{u === "in" ? "Inches" : "Centimetres"}</button>)}</div>
      </div>
      <div role="tablist" aria-label="Size guide sections" className="tabs">
        {TABS.map((t) => <button key={t} role="tab" id={`tab-${t}`} aria-selected={tab === t} aria-controls="guide-panel" className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      <div role="tabpanel" id="guide-panel" aria-labelledby={`tab-${tab}`} className="tabpanel">
        {tab === "Size Chart" && (
          <div className="table-wrap"><table className="chart">
            <caption className="sr-only">{chart.title} size chart in {unit === "in" ? "inches" : "centimetres"}</caption>
            <thead><tr><th scope="col">Size</th>{chart.cols.map((c) => <th scope="col" key={c.key}>{c.label}{c.unit ? ` (${unit})` : ""}</th>)}</tr></thead>
            <tbody>{chart.rows.map((r) => <tr key={r.size}><th scope="row">{r.size}</th>{chart.cols.map((c) => <td key={c.key}>{c.unit ? fmtVal(r.vals[c.key], c.unit, unit) : r.size}</td>)}</tr>)}</tbody>
          </table></div>
        )}
        {tab === "How to Measure" && <ol className="howto">{chart.how.map((h) => <li key={h}>{h}</li>)}</ol>}
        {tab === "Find My Size" && (
          <div>
            <label className="sel"><span>{chart.inputLabel} ({unit})</span><input inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} placeholder={unit === "in" ? "e.g. 41" : "e.g. 104"} /></label>
            <div className="rec" aria-live="polite">{rec && (rec.size ? <p><b>{rec.note}</b>. This is the smallest chart size at least as large as your measurement.</p> : <p><b>{rec.note}</b>. {rec.note === "Check with store" ? "Your measurement falls outside or between the chart sizes, so we won’t guess." : ""}</p>)}</div>
            <p className="muted sm">What you type here stays in this window and is not saved.</p>
          </div>
        )}
      </div>
      <p className="muted sm">Illustrative garment measurements for this demo. Conversions use 1 inch = 2.54 cm, rounded to one decimal place.</p>
    </div>
  );
}
