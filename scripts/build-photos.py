"""Builds the web-ready photo set in public/images from assets/photo-originals.
Usage: python3 scripts/build-photos.py   (needs Pillow)
Product tiles are 4:5 crops; focus points keep the garment in frame."""
import json, glob, os
from PIL import Image, ImageFilter, ImageOps
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = f"{R}/assets/photo-originals", f"{R}/public/images"
FOCUS = {  # stem number -> (fx, fy) focus as fractions of the source
 "15": (.62, .5), "19": (.47, .5), "36": (.5, .5), "39": (.51, .55), "47": (.5, .5), "48": (.5, .5),
 "50": (.5, .5), "51": (.5, .5), "54": (.5, .5), "55": (.35, .5), "56": (.5, .5), "57": (.62, .5),
}
def load(stem): return ImageOps.exif_transpose(Image.open(f"{SRC}/{stem}.jpg")).convert("RGB")
def focus(stem): return FOCUS.get(stem[:2], (.5, .4))
def crop(im, ratio, fx, fy, tw=None):
    w, h = im.size
    if w / h > ratio: cw, ch = int(h * ratio), h
    else: cw, ch = w, int(w / ratio)
    x = min(max(int(fx * w - cw / 2), 0), w - cw); y = min(max(int(fy * h - ch / 2), 0), h - ch)
    c = im.crop((x, y, x + cw, y + ch))
    if tw and c.width != tw: c = c.resize((tw, round(tw / ratio)), Image.LANCZOS)
    return c
def blurfill(im, ratio, tw):
    th = round(tw / ratio); bg = crop(im, ratio, .5, .5, tw).filter(ImageFilter.GaussianBlur(24))
    bg = Image.blend(bg, Image.new("RGB", bg.size, (245, 243, 238)), .35)
    fg = im.resize((tw, round(im.height * tw / im.width)), Image.LANCZOS); bg.paste(fg, (0, (th - fg.height) // 2)); return bg
def save(im, path, q=82): os.makedirs(os.path.dirname(path), exist_ok=True); im.save(path, "WEBP", quality=q, method=6)

MAP = json.load(open(f"{R}/src/data/photo-map.json"))
USED = {st for k, v in MAP.items() if not k.startswith("_") for st, _ in v}
stems = sorted(os.path.basename(f)[:-4] for f in glob.glob(f"{SRC}/*.jpg") if os.path.basename(f)[:-4] in USED)
for s in stems:
    im = load(s); fx, fy = focus(s)
    if True:
        t = crop(im, .8, fx, fy); t = t.resize((min(t.width, 1000), round(min(t.width, 1000) / .8)), Image.LANCZOS)
    save(t, f"{OUT}/products/{s}.webp")

# pending tile: neutral, honest placeholder
logo = Image.open(f"{SRC}/clothing-hub-logo-supplied.png").convert("RGBA")
bg = Image.new("RGBA", logo.size, (255, 255, 255, 255)); bg.alpha_composite(logo); sign = bg.convert("RGB")
ph = Image.new("RGB", (800, 1000), (238, 236, 231)); s2 = sign.resize((520, 347), Image.LANCZOS)
ph.paste(s2, (140, 330)); save(ph, f"{OUT}/products/pending.webp")
save(sign.resize((1200, 800), Image.LANCZOS), f"{OUT}/site/store-1.webp"); save(sign.resize((1200, 800), Image.LANCZOS), f"{OUT}/site/store-2.webp")

# category tiles 4:5
CAT = {"shirts": "02-shirts-sky-blue", "cargo-pants": "09-cargos-olive-cargo", "track-pants": "14-track-taupe", "kurtas": "20-kurtas-mehendi-mint",
       "jeans": "25-denim-blue-fit", "zippers": "34-zip-grey", "footwear": "44-footwear-multicolour", "caps": "52-caps-green"}
for k, s in CAT.items(): save(crop(load(s), .8, *focus(s), tw=800), f"{OUT}/site/cat-{k}.webp")
# heroes
HERO = {"men": "55-banners-mens-hero", "kids": "56-banners-kids-hero", "wedding": "57-banners-wedding-hero"}
for k, s in HERO.items():
    im = load(s); fx, fy = focus(s)
    save(crop(im, 1920 / 900, .5, .5 if k != "men" else .35, tw=1600), f"{OUT}/site/hero-{k}-wide.webp", 84)
    save(crop(im, 720 / 1100, fx, fy, tw=720), f"{OUT}/site/hero-{k}-tall.webp", 84)
save(crop(load("58-banners-ivory-detail"), 900 / 1100, .5, .45, tw=900), f"{OUT}/site/wedding-portrait.webp")
# look posters 9:16
LOOK = {"01": "08-cargos-sand-cargo", "02": "39-kids-sand-outfit", "03": "58-banners-ivory-detail", "04": "01-shirts-white"}
for k, s in LOOK.items():
    im = load(s); p = crop(im, 720 / 1280, *focus(s), tw=720)
    save(p, f"{OUT}/looks/look-{k}.webp")
# brand logo (supplied reconstruction, trimmed)
l = logo; l = l.crop(l.getbbox()); l.thumbnail((960, 960)); l.save(f"{R}/public/media/brand/clothing-hub-logo.png", optimize=True)
print("done", len(stems))
