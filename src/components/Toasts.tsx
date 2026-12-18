"use client";
import { useUI } from "@/state/store";
export function Toasts() {
  const toasts = useUI((s) => s.toasts), dismiss = useUI((s) => s.dismiss);
  return (
    <div className="toasts" role="status" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => (
        <div className="toast" key={t.id}><span>{t.msg}</span>
          {t.action && <button type="button" onClick={() => { t.action!.run(); dismiss(t.id); }}>{t.action.label}</button>}
        </div>
      ))}
    </div>
  );
}
