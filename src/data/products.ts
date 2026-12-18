/** Sample catalogue: exactly 40 styles. Prices are illustrative and held in paise. */
export type Dept = "men" | "kids" | "footwear" | "accessories";
export type Colour = { name: string; hex: string };
export type SizeChartId = "shirt" | "kurta" | "trouser" | "track" | "footwear" | "kids" | "one";
export type Product = {
  id: string; slug: string; title: string; department: Dept; category: string; tags: string[];
  pricePaise: number; mrpPaise: number; releasedAt: string; rank: number;
  description: string; fabric: string; care: string; fit: string;
  sizeChartId: SizeChartId; sizes: string[]; colours: Colour[];
  art: { shape: string; pattern?: string }; relatedIds: string[]; lookIds: string[];
};

const C: Record<string, string> = {
  White: "#ECEBE6", Black: "#1C1C1F", Navy: "#22304F", Grey: "#8D9096", Olive: "#5F6541", Sky: "#9DBFDB",
  Sand: "#C9B394", Khaki: "#A89570", Stone: "#BDB6A8", Charcoal: "#3C3F44", Indigo: "#2F4670",
  "Light Blue": "#8AA8C8", "Mid Blue": "#4F6F98", Washed: "#7890A8", Maroon: "#6E1F2D", Red: "#B12A34",
  "Haldi Yellow": "#E5A81B", "Mehendi Green": "#5C7330", Ivory: "#EDE3CC", Midnight: "#171C33",
  Tan: "#A8743F", Brown: "#5A3A26", Teal: "#1F6B6A", Pink: "#D9798C", Mustard: "#C78F16", "Forest": "#24503A",
};
const colours = (list: string) => list.split("|").map((name) => ({ name, hex: C[name] }));

const ADULT = ["S", "M", "L", "XL", "XXL"], WAIST = ["30", "32", "34", "36", "38"],
  KIDS = ["2–3", "4–5", "6–7", "8–9"], UK = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"], ONE = ["Free Size"];

const COPY: Record<string, [string, string, string]> = {
  shirts: ["Cotton (sample composition)", "Machine wash cold with similar colours. Warm iron.", "Regular fit. Choose your usual size."],
  "cargo-pants": ["Cotton twill (sample composition)", "Machine wash cold, inside out. Do not bleach.", "Relaxed through the thigh with a tapered or straight leg."],
  "track-pants": ["Cotton-poly knit (sample composition)", "Machine wash cold. Tumble dry low.", "Elasticated waist with drawcord."],
  jeans: ["Denim (sample composition)", "Wash inside out in cold water. Line dry.", "Sits at the waist. Check the size guide for length."],
  zippers: ["Brushed knit (sample composition)", "Machine wash cold. Keep the zip closed.", "Regular fit, comfortable over a T-shirt."],
  kurtas: ["Cotton-silk blend (sample composition)", "Gentle hand wash or dry clean.", "Straight cut, ends around the knee."],
  kids: ["Soft cotton blend (sample composition)", "Gentle machine wash cold.", "Easy fit with room to move."],
  footwear: ["Synthetic upper (sample composition)", "Wipe clean with a damp cloth.", "UK / India sizing. Check foot length."],
  caps: ["Cotton canvas (sample composition)", "Spot clean only.", "Adjustable strap, one size."],
};

type Row = [string, string, Dept, string, number, number, string, string[], string, string?, string?];
// id, title, department, category, price ₹, MRP ₹, colours, tags, shape, pattern, description
const rows: Row[] = [
  ["sh1", "Oxford White Shirt", "men", "shirts", 500, 899, "White|Sky", ["new", "best"], "shirt", "oxford", "A button-down Oxford that goes from work to dinner."],
  ["sh2", "Midnight Black Shirt", "men", "shirts", 500, 899, "Black|Maroon", ["new", "best"], "shirt", "", "A clean black shirt with a soft finish."],
  ["sh3", "Olive Check Shirt", "men", "shirts", 500, 799, "Olive|Navy", [], "shirt", "check", "A weekend check in earthy tones."],
  ["sh4", "Sky Stripe Shirt", "men", "shirts", 500, 799, "Sky|Grey", ["new"], "shirt", "stripe", "Fine vertical stripes for a sharp, light look."],
  ["sh5", "Sand Linen Blend Shirt", "men", "shirts", 500, 999, "Sand|White", [], "shirt", "linen", "A breathable linen-blend texture for warm days."],
  ["sh6", "Navy Print Shirt", "men", "shirts", 500, 849, "Navy|Forest", [], "shirt", "print", "A small all-over print with an easy collar."],
  ["cg1", "Premium Baggy Cargo Pants", "men", "cargo-pants", 899, 1499, "Olive|Black|Khaki", ["new", "best"], "cargo-baggy", "", "A roomy cargo with deep flap pockets."],
  ["cg2", "Relaxed Cargo Pants", "men", "cargo-pants", 899, 1299, "Khaki|Black", ["best"], "cargo", "", "The everyday cargo: relaxed, sturdy and easy to style."],
  ["cg3", "Utility Jogger Cargo", "men", "cargo-pants", 999, 1399, "Charcoal|Olive", [], "cargo-jogger", "", "Cargo pockets with cuffed ankles."],
  ["cg4", "Straight Fit Cargo", "men", "cargo-pants", 1099, 1099, "Stone|Navy", [], "cargo", "", "A neater straight leg with low-profile pockets."],
  ["tr1", "Premium Relaxed Fit Track Pants", "men", "track-pants", 699, 999, "Black|Navy|Grey|Olive", ["new", "best"], "track", "", "Soft, structured track pants with a relaxed leg, zip-safe side pockets and a flat drawcord."],
  ["tr2", "Tapered Track Pants", "men", "track-pants", 699, 999, "Grey|Black", ["new"], "track-taper", "stripe-side", "A slimmer leg with a ribbed cuff."],
  ["tr3", "Zip Pocket Track Pants", "men", "track-pants", 699, 899, "Navy|Charcoal", [], "track-zip", "", "Zip pockets keep your phone where you left it."],
  ["tr4", "Classic Track Pants", "men", "track-pants", 699, 699, "Black|Maroon", [], "track", "stripe-side", "The straightforward classic with a side stripe."],
  ["jn1", "Straight Fit Jeans", "men", "jeans", 999, 1499, "Mid Blue|Black", ["best"], "jeans", "denim", "A true straight leg in a versatile wash."],
  ["jn2", "Baggy Fit Jeans", "men", "jeans", 1199, 1799, "Light Blue|Charcoal", ["new"], "jeans-baggy", "denim", "Loose from hip to hem."],
  ["jn3", "Washed Denim Jeans", "men", "jeans", 1099, 1599, "Washed|Indigo", [], "jeans", "denim", "A faded wash with a lived-in feel."],
  ["jn4", "Slim Fit Jeans", "men", "jeans", 999, 999, "Indigo|Black", [], "jeans-slim", "denim", "A close, clean leg in dark denim."],
  ["zp1", "Classic Zip Jacket", "men", "zippers", 799, 1199, "Black|Navy", ["new"], "zipper", "", "A light zip layer with a stand collar."],
  ["zp2", "Colour Block Zip Jacket", "men", "zippers", 899, 1399, "Navy|Red", ["best"], "zipper", "block", "Two-tone panels with contrast ribbing."],
  ["zp3", "Ribbed Zip Jacket", "men", "zippers", 999, 999, "Charcoal|Sand", [], "zipper", "rib", "A textured rib knit with a full zip."],
  ["ku1", "Haldi Yellow Kurta", "men", "kurtas", 899, 1399, "Haldi Yellow|Mustard", ["haldi", "new"], "kurta", "buti", "A sunny kurta for the haldi morning."],
  ["ku2", "Mehendi Green Kurta", "men", "kurtas", 999, 1499, "Mehendi Green|Teal", ["mehendi"], "kurta", "buti", "Deep green with a fine woven motif."],
  ["ku3", "Ivory Wedding Kurta", "men", "kurtas", 1499, 2199, "Ivory|Maroon", ["wedding", "best", "new"], "kurta", "brocade", "An ivory kurta with a tonal weave and gold-finish buttons."],
  ["ku4", "Midnight Reception Kurta", "men", "kurtas", 1299, 1899, "Midnight|Black", ["reception"], "kurta", "brocade", "A tailored evening kurta in deep midnight."],
  ["kd1", "Kids Printed Shirt", "kids", "shirts", 449, 699, "Sky|Mustard", ["new"], "shirt", "print", "A playful print for weekends out."],
  ["kd2", "Kids Check Shirt", "kids", "shirts", 499, 699, "Red|Forest", [], "shirt", "check", "A bright check that layers well."],
  ["kd3", "Kids Play Coordinated Set", "kids", "sets", 799, 1199, "Teal|Mustard", ["new", "best"], "set", "", "A matching tee and jogger set made for adventures."],
  ["kd4", "Kids Weekend Coordinated Set", "kids", "sets", 899, 1299, "Grey|Navy", [], "set", "stripe", "A striped top with easy-pull bottoms."],
  ["kd5", "Kids Denim Jeans", "kids", "jeans", 699, 999, "Mid Blue|Indigo", [], "jeans", "denim", "Hard-wearing denim with a soft waist."],
  ["kd6", "Kids Cargo Pants", "kids", "cargo-pants", 649, 899, "Olive|Khaki", ["best"], "cargo", "", "Pockets for every important find."],
  ["kd7", "Kids Festive Kurta Set", "kids", "kurta-sets", 999, 1499, "Ivory|Haldi Yellow", ["wedding", "haldi", "new"], "kurtaset", "brocade", "A kurta and churidar set that matches the grown-up look."],
  ["kd8", "Kids Party Waistcoat Set", "kids", "party-sets", 1299, 1799, "Midnight|Maroon", ["reception"], "party", "", "Waistcoat, shirt and trousers with a bow tie."],
  ["fw1", "Street Low Sneakers", "footwear", "sneakers", 999, 1499, "White|Black", ["new", "best"], "sneaker", "", "A low-profile sneaker that works with cargos or jeans."],
  ["fw2", "Court Runner Sneakers", "footwear", "sneakers", 1199, 1699, "Grey|Navy", [], "sneaker", "runner", "A lightweight sneaker with a cushioned sole."],
  ["fw3", "Festive Strap Sandals", "footwear", "sandals", 799, 1099, "Tan|Brown", ["wedding", "reception", "mehendi"], "sandal", "", "A strap sandal that pairs well with kurtas."],
  ["fw4", "Everyday Comfort Clogs", "footwear", "clogs", 499, 499, "Black|Olive", [], "clog", "", "Slip on and go."],
  ["cp1", "Classic Baseball Cap", "accessories", "caps", 299, 499, "Black|Navy", ["new", "best"], "cap", "", "A curved-peak cap with an adjustable strap."],
  ["cp2", "Two-Tone Trucker Cap", "accessories", "caps", 349, 499, "Olive|Maroon", [], "cap", "trucker", "A mesh-back trucker in two tones."],
  ["cp3", "Flat Brim Snapback", "accessories", "caps", 449, 449, "Stone|Black", [], "cap", "flat", "A structured flat-brim snapback."],
];

const sizesFor = (d: Dept, c: string) =>
  c === "caps" ? ONE : d === "kids" ? KIDS : d === "footwear" ? UK : c === "cargo-pants" || c === "jeans" ? WAIST : ADULT;
const chartFor = (d: Dept, c: string): SizeChartId =>
  c === "caps" ? "one" : d === "kids" ? "kids" : d === "footwear" ? "footwear" : c === "track-pants" ? "track"
    : c === "cargo-pants" || c === "jeans" ? "trouser" : c === "kurtas" ? "kurta" : "shirt";

export const products: Product[] = rows.map(([id, title, department, category, price, mrp, cols, tags, shape, pattern, description], i) => {
  const [fabric, care, fit] = COPY[department === "kids" ? "kids" : category] ?? COPY.footwear;
  const peers = rows.filter((r) => r[0] !== id && r[2] === department && r[3] === category);
  const extra = rows.filter((r) => r[0] !== id && r[2] === department && r[3] !== category);
  return {
    id, title, department, category, tags,
    slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    pricePaise: price * 100, mrpPaise: mrp * 100,
    releasedAt: new Date(Date.UTC(2026, 11, 1) - ((i * 17) % 40) * 86400000 + (tags.includes("new") ? 15 * 86400000 : -30 * 86400000)).toISOString().slice(0, 10),
    rank: (i * 13) % 40,
    description: description!, fabric, care, fit,
    sizeChartId: chartFor(department, category), sizes: sizesFor(department, category), colours: colours(cols),
    art: { shape, pattern: pattern || undefined },
    relatedIds: [...peers, ...extra].slice(0, 4).map((r) => r[0]),
    lookIds: [],
  };
});

/** "Complete the Look" pairings, by product id. */
export const completeTheLook: Record<string, string[]> = {
  shirts: ["jn1", "fw1", "cp1"], "cargo-pants": ["sh2", "fw1", "cp1"], "track-pants": ["zp1", "fw2", "cp1"],
  jeans: ["sh1", "fw1", "zp2"], zippers: ["tr1", "fw2", "cp2"], kurtas: ["fw3"], kids: ["cp1", "kd3", "kd6"],
  footwear: ["cg2", "sh2", "tr1"], caps: ["sh2", "cg2", "fw1"],
};
