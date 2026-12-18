"use client";
import { Heart } from "lucide-react";
import { useShop, useUI } from "@/state/store";
import { getProduct } from "@/lib/catalogue";
export function HeartButton({ id, className = "" }: { id: string; className?: string }) {
  const on = useShop((s) => s.hydrated && s.wishlist.includes(id));
  const toggle = useShop((s) => s.toggleWish), toast = useUI((s) => s.toast);
  const name = getProduct(id)?.title ?? "item";
  return (
    <button type="button" className={`heart ${on ? "on" : ""} ${className}`} aria-pressed={on} aria-label={on ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); const now = toggle(id); toast(now ? `Saved ${name}` : `Removed ${name} from your wishlist`); }}>
      <Heart size={20} aria-hidden />
    </button>
  );
}
