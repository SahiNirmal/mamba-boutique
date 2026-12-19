# Swapping photos

Originals live in `assets/photo-originals` (not deployed). `npm run photos` (needs Python and Pillow) rebuilds the web crops into `public/images`.

1. Add a JPG to `assets/photo-originals`.
2. Edit `src/data/photo-map.json`: each product id lists one `[photo, match]` pair per colour, in the order of the colours in `src/data/products.ts`.
3. Set a focus point for landscape photos in `FOCUS` in `scripts/build-photos.py`.
4. Run `npm run photos`.

A product marked `["pending","none"]` shows a neutral tile. See `PHOTO-MATCH-REPORT.md` for current gaps and `PHOTO-CREDITS.md` for sources.
