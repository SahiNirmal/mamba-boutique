# Clothing Hub: client demo website

Interactive demonstration store for the first client meeting. Seven page types, 40 sample products, three shoppable video looks plus one photo look, two combo offers and one simulated checkout. Everything runs on local sample data.

> **Demo boundary.** Nothing is charged, transmitted or reserved. Stock, branch availability, prices and checkout are demonstrations. No card, UPI ID, PIN or OTP is ever requested. Orders are never sent anywhere.

## Run it

Requires Node 20 or newer.

```bash
npm install
npm run dev            # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run lint` | ESLint (0 errors) |
| `npm test` | 22 unit tests: offer maths, coupon, Indian grouping, catalogue integrity, size conversion, filters |
| `npm run build` then `npm start` | Production build and server |
| `npm run test:e2e` | 24 browser checks that follow brief section 12. Needs the production server running on port 3000. Set `CHROMIUM_PATH` if Playwright cannot find a browser |
| `npm run build:static` | Plain static site in `out/` for any static host (`npx serve out`) |
| `npm run photos` | Rebuilds the web-ready crops in `public/images` from `assets/photo-originals` |

Deploys to Vercel with default settings (Next.js, no environment variables).

## Walkthrough for the meeting (brief section 12)

1. Home: hero, categories, new arrivals, combos, reels, wedding, best sellers, budgets, stores.
2. Open a reel (Cargo outfit), add the shirt, close it. The video stops.
3. Product page `Premium Relaxed Fit Track Pants`: Black L (Thane 3, Mulund 0), then Grey XL (Thane 2, Mulund 4). Navy XXL is crossed out.
4. Size Guide: Find My Size, enter 41 for a shirt, get L. Switch to centimetres.
5. Store locator and Get Directions (shows "Exact directions pending confirmation").
6. Combos: add one track, press Complete Your Combo, finish the pair for ₹1,199. Build three shirts for ₹1,200.
7. Wedding Special: Haldi, Mehendi, Wedding, Reception, Add All, Father & Son pair.
8. Bag: coupon `HUB10` takes two tracks from ₹1,199 to ₹1,079.10.
9. Checkout: Use Sample Details, Place Demo Order, Order ID DEMO-1024.
10. Footer: **Reset demo** clears this site's bag, wishlist, coupon and recently viewed. The catalogue is untouched.

Demo state lives in `localStorage` under the key `clothinghub-demo-state-v1`. Reset also removes it.

## Structure

```
app/                 routes (/, /shop, /products/[slug], /combos, /wedding, /cart, /wishlist, 404)
src/data/products.ts 40 typed styles, prices in paise
src/lib/catalogue.ts variants, branch stock, search, filters, sorting (Catalogue interface for a future API)
src/lib/pricing.ts   shared offer + coupon function used by builder, drawer, bag and checkout
src/lib/sizes.ts     size charts, 2.54 conversion, size finder
src/lib/config.ts    branches, looks, media paths, WhatsApp number, hero and category art
src/state/store.ts   Zustand store with safe localStorage persistence
src/components, src/views   shared UI and one view per route
tests/, e2e/         unit and browser tests
scripts/build-photos.py   crops the supplied photographs for the site
```

## Routes and URLs

`/shop?dept=men&category=shirts`, `?tag=new&sort=newest`, `?budget=699` (strictly below), `?q=track`, `?size=L&colour=Black&stock=1&disc=30&min=0&max=2000`.
`/products/[slug]?colour=Grey&size=XL`. `/combos?offer=tracks|shirts[&product=tr1&colour=Black&size=L]`. `/wedding?occasion=haldi|mehendi|wedding|reception`. `/cart?step=checkout`.

## Substituted assets and unconfirmed details

Please confirm or replace before any public use.

- **Imagery is now real photographs**, supplied by the owner and stored in `public/images` (originals in `assets/photo-originals`). They are sample photos, not verified inventory or endorsements. Check rights for people and brands before public advertising. Colour and product matches are approximate in places: see `docs/PHOTO-MATCH-REPORT.md` for the gaps, `docs/PHOTO-CREDITS.md` for sources and `docs/PHOTO-REPLACEMENT.md` for swapping photos. Six product colours show a neutral Clothing Hub tile because no suitable photo was supplied.
- **Videos** (`public/media/video`) are 5-second slow-zoom clips made from the look photographs. Reel 04 deliberately has no clip to demonstrate the "Shop the Look" fallback. A product video exists only for Premium Relaxed Fit Track Pants.
- **Store names, addresses, hours, phone numbers, map URLs and the WhatsApp number are not confirmed.** Branches are labelled "Store 1" and "Store 2". Set real details in `src/lib/config.ts` (`BRANCHES`, `WHATSAPP_NUMBER`). Until then directions show "Exact directions pending confirmation" and the enquiry is copy-only.
- **Prices, MRPs, fabrics, wash care, sizes and measurements are sample values**. Only the prices and sizes named in the brief are fixed. Size charts other than shirts are illustrative.
- **Stock** is generated deterministically from the SKU, apart from the three fixed cases in the brief. SKU format is `CH-<STYLE>-<COLOUR3>-<SIZE>`.
- **Offer and coupon stacking rules are provisional**, as in the brief. Eligible styles: tracks `tr1`-`tr4`, shirts `sh1`-`sh6` (men's only). The coupon applies once per bag after combos.
- The Instagram footer link points to the handle named in the brief and needs internet when clicked. Nothing else needs it.

## Known limitations

- Images are plain `<img>` elements with reserved aspect ratios and lazy loading, not `next/image`, so the site can also export to a static host. Files are already sized WebP.
- Demo order ID is always `DEMO-1024`. Delivery is ₹0.
- Demo state is per browser. No accounts, no server, no real inventory.
- Hero zoom, announcement rotation and reveals stop under `prefers-reduced-motion`.
- Sections 13-14 (production roadmap) are intentionally not built. The optional owner dashboard was not built.

## Test status

Run on the delivered build: `npm run lint` 0 errors; `npm test` 22/22; `npm run test:e2e` 24/24 (browse at 360/390/768/1440, search/filter/sort, fit and stock, reels and wedding, promotions, persistence, checkout, reset, no external or non-GET requests). Visual review was done by screenshot at 390 and 1440 px only; real phones and Safari were not tested.
