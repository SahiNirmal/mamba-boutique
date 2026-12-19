"use client";
import { useEffect } from "react";
/** Remember scroll per URL so Back from a product lands where the shopper left. */
const KEY = (u: string) => `clothinghub-scroll:${u}`;
let poppedAt = 0;
if (typeof window !== "undefined") window.addEventListener("popstate", () => { poppedAt = Date.now(); });
export const saveScroll = () => { try { sessionStorage.setItem(KEY(location.pathname + location.search), String(window.scrollY)); } catch {} };
export function useScrollRestore(ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    let y = 0; try { y = Number(sessionStorage.getItem(KEY(location.pathname + location.search)) ?? 0); } catch {}
    const back = Date.now() - poppedAt < 3000 || (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "reload";
    if (y > 0 && back) { const t = [0, 80, 250, 600].map((d) => setTimeout(() => { if (Math.abs(window.scrollY - y) > 4) window.scrollTo(0, y); }, d)); return () => t.forEach(clearTimeout); }
  }, [ready]);
}
