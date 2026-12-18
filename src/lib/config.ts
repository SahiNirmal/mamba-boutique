/** Everything the owner must confirm lives here. Nothing below is a verified real-world detail. */
export type Branch = { id: "thane" | "mulund"; name: string; image: string; address: string | null; phone: string | null; mapUrl: string | null; hours: string | null };
export const BRANCHES: Branch[] = [
  { id: "thane", name: "Thane East", image: "/media/site/store-thane.webp", address: null, phone: null, mapUrl: null, hours: null },
  { id: "mulund", name: "Mulund West", image: "/media/site/store-mulund.webp", address: null, phone: null, mapUrl: null, hours: null },
];
export const branchById = (id: string) => BRANCHES.find((b) => b.id === id)!;
/** Leave empty until the owner confirms a WhatsApp number. Without it the enquiry is copy-only. */
export const WHATSAPP_NUMBER = "";
export const INSTAGRAM_URL = "https://www.instagram.com/mamba_boutique_kids/";
export const DEMO_ORDER_ID = "DEMO-1024";
export const PRODUCT_VIDEOS: Record<string, string> = { tr1: "/media/video/tr1.mp4" };

export const imgPath = (id: string, ci: number, view: "front" | "back" | "model" | "fabric") => `/media/p/${id}-${ci}-${view}.webp`;
export const SITE = {
  hero: { men: { wide: "/media/site/hero-men-wide.webp", tall: "/media/site/hero-men-tall.webp" }, kids: { wide: "/media/site/hero-kids-wide.webp", tall: "/media/site/hero-kids-tall.webp" }, wedding: { wide: "/media/site/hero-wedding-wide.webp", tall: "/media/site/hero-wedding-tall.webp" } },
  weddingPortrait: "/media/site/wedding-portrait.webp",
  cat: (name: string) => `/media/site/cat-${name}.webp`,
};

export type Look = { id: string; title: string; poster: string; video: string | null; items: { id: string; colour: number }[]; note: string; link?: { href: string; label: string } };
export const LOOKS: Look[] = [
  { id: "01", title: "Cargo outfit", poster: "/media/looks/look-01.webp", video: "/media/video/look-01.mp4", items: [{ id: "sh2", colour: 0 }, { id: "cg2", colour: 1 }, { id: "fw1", colour: 0 }], note: "Black shirt, relaxed cargo and clean white sneakers." },
  { id: "02", title: "Kids’ outfit", poster: "/media/looks/look-02.webp", video: "/media/video/look-02.mp4", items: [{ id: "kd3", colour: 0 }, { id: "cp1", colour: 0 }], note: "A coordinated play set with a cap. Kids’ sizes shown." },
  { id: "03", title: "Kurta outfit", poster: "/media/looks/look-03.webp", video: "/media/video/look-03.mp4", items: [{ id: "ku3", colour: 0 }, { id: "fw3", colour: 0 }], note: "Ivory wedding kurta with festive sandals.", link: { href: "/wedding?occasion=wedding", label: "See the Wedding Edit" } },
  { id: "04", title: "Shirt outfit", poster: "/media/looks/look-04.webp", video: null, items: [{ id: "sh1", colour: 0 }, { id: "jn1", colour: 0 }], note: "Oxford white shirt over straight jeans." },
];

export const HOME_CATEGORIES = [
  { label: "Shirts", href: "/shop?dept=men&category=shirts", img: "shirts" },
  { label: "Cargo Pants", href: "/shop?dept=men&category=cargo-pants", img: "cargo-pants" },
  { label: "Track Pants", href: "/shop?dept=men&category=track-pants", img: "track-pants" },
  { label: "Kurtas", href: "/shop?dept=men&category=kurtas", img: "kurtas" },
  { label: "Jeans", href: "/shop?dept=men&category=jeans", img: "jeans" },
  { label: "Zippers", href: "/shop?dept=men&category=zippers", img: "zippers" },
  { label: "Footwear", href: "/shop?dept=footwear", img: "footwear" },
  { label: "Caps", href: "/shop?dept=accessories&category=caps", img: "caps" },
];
export const BEST_SELLER_IDS = ["cg1", "tr1", "ku3", "sh1", "jn1", "fw1", "zp2", "kd3", "kd6", "cp1"];
export const BUDGETS = [499, 699, 999, 1499];
export const DEPT_LABEL: Record<string, string> = { men: "Men", kids: "Kids", footwear: "Footwear", accessories: "Accessories" };
export const CATEGORY_LABEL: Record<string, string> = {
  shirts: "Shirts", "cargo-pants": "Cargo Pants", "track-pants": "Track Pants", jeans: "Jeans", zippers: "Zippers", kurtas: "Kurtas",
  sets: "Coordinated Sets", "kurta-sets": "Kurta Sets", "party-sets": "Party Sets", sneakers: "Sneakers", sandals: "Sandals", clogs: "Clogs", caps: "Caps",
};
