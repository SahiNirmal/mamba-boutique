"use client";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const stack: symbol[] = [];
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Dialog / drawer. Escape and the close button dismiss it, focus is trapped and then returned, page scroll position is untouched. */
export function Overlay({ open, onClose, label, side = "center", children, className = "", hideClose, initialFocus }: {
  open: boolean; onClose: () => void; label: string; side?: "center" | "right" | "left" | "top" | "bottom"; children: React.ReactNode; className?: string; hideClose?: boolean; initialFocus?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose); closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const id = Symbol(); stack.push(id);
    const prev = document.activeElement as HTMLElement | null;
    document.body.classList.add("locked");
    const t = setTimeout(() => {
      const el = box.current; if (!el) return;
      (initialFocus ? el.querySelector<HTMLElement>(initialFocus) : null)?.focus();
      if (!el.contains(document.activeElement)) (el.querySelector<HTMLElement>("[data-autofocus]") ?? el.querySelector<HTMLElement>(FOCUSABLE) ?? el).focus();
    }, 30);
    const key = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== id) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeRef.current(); }
      if (e.key === "Tab" && box.current) {
        const f = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null || x === document.activeElement);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || !box.current.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", key, true);
    return () => {
      clearTimeout(t); document.removeEventListener("keydown", key, true);
      stack.splice(stack.indexOf(id), 1);
      if (!stack.length) document.body.classList.remove("locked");
      if (prev && document.contains(prev)) prev.focus({ preventScroll: true });
    };
  }, [open, initialFocus]);
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div className={`ov ov-${side}`} data-overlay>
      <div className="ov-scrim" onClick={onClose} aria-hidden="true" />
      <div ref={box} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className={`ov-panel ${className}`}>
        {!hideClose && <button type="button" className="ov-close icon-btn" onClick={onClose} aria-label={`Close ${label.toLowerCase()}`}><X size={22} aria-hidden /></button>}
        {children}
      </div>
    </div>, document.body);
}
