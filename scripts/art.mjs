/** Draws the original placeholder artwork. Run: npm run art. Replace files in public/media with approved photos. */
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { products } from "../src/data/products.ts";

const out = new URL("../public/media/", import.meta.url).pathname;
for (const d of ["p", "site", "looks"]) mkdirSync(out + d, { recursive: true });

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f));
  return "#" + ch.map((c) => c.toString(16).padStart(2, "0")).join("");
};
let uid = 0;

function patternDef(id, colour, kind, k = 1) {
  const d = shade(colour, -0.28), l = shade(colour, 0.32);
  const P = (w, h, body) => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w}" height="${h}" patternTransform="scale(${k})"><rect width="${w}" height="${h}" fill="${colour}"/>${body}</pattern>`;
  switch (kind) {
    case "stripe": return P(16, 16, `<rect width="3" height="16" fill="${l}"/><rect x="8" width="1.2" height="16" fill="${d}"/>`);
    case "check": return P(48, 48, `<rect width="16" height="48" fill="${d}" opacity=".55"/><rect width="48" height="16" fill="${d}" opacity=".55"/><rect x="30" width="2" height="48" fill="${l}" opacity=".7"/><rect y="30" width="48" height="2" fill="${l}" opacity=".7"/>`);
    case "print": return P(30, 30, `<path d="M6 3l2.5 3.5L6 10 3.500 6.500z" fill="${l}"/><circle cx="21" cy="20" r="2.600" fill="${l}" opacity=".8"/>`);
    case "linen": return P(7, 9, `<path d="M0 2h7M0 6h4" stroke="${d}" stroke-width=".8" opacity=".45"/><path d="M3 0v9" stroke="${l}" stroke-width=".8" opacity=".55"/>`);
    case "oxford": return P(5, 5, `<rect width="2" height="2" fill="${d}" opacity=".18"/><rect x="2.5" y="2.5" width="2" height="2" fill="${l}" opacity=".7"/>`);
    case "denim": return P(8, 8, `<path d="M-2 2L2-2M0 8L8 0M6 10L10 6" stroke="${l}" stroke-width="1.3" opacity=".3"/><path d="M0 4L4 0M4 8L8 4" stroke="${d}" stroke-width="1" opacity=".35"/>`);
    case "rib": return P(12, 12, `<rect width="5" height="12" fill="${d}" opacity=".35"/><rect x="6" width="2" height="12" fill="${l}" opacity=".3"/>`);
    case "buti": return P(40, 40, `<g fill="${l}" opacity=".75"><circle cx="10" cy="10" r="1.800"/><circle cx="10" cy="5.500" r="1.200"/><circle cx="10" cy="14.500" r="1.200"/><circle cx="5.500" cy="10" r="1.200"/><circle cx="14.500" cy="10" r="1.200"/><circle cx="30" cy="30" r="1.500"/></g>`);
    case "brocade": return P(36, 44, `<g fill="none" stroke="${l}" stroke-width="1.100" opacity=".55"><path d="M18 4c9 8 9 14 0 18-9-4-9-10 0-18zM0 26c9 8 9 14 0 18M36 26c-9 8-9 14 0 18"/><circle cx="18" cy="33" r="2.500"/></g>`);
    default: return P(6, 6, `<path d="M0 6L6 0" stroke="${d}" stroke-width=".7" opacity=".22"/>`);
  }
}

/** A shaded fabric piece: fill, volume, folds, grain and edge. */
function cloth(d, colour, pattern, { folds = [], flat = false } = {}) {
  const id = "c" + ++uid;
  return `<defs>${patternDef(id + "p", colour, pattern)}<clipPath id="${id}"><path d="${d}"/></clipPath></defs>
  <path d="${d}" fill="url(#${id}p)" ${flat ? "" : 'filter="url(#drop)"'}/>
  <g clip-path="url(#${id})">
    <path d="${d}" fill="url(#vol)"/>
    <path d="${d}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="16" filter="url(#b8)"/>
    ${folds.map((f) => `<path d="${f}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="9" stroke-linecap="round" filter="url(#b8)"/><path d="${f}" fill="none" transform="translate(9,3)" stroke="#fff" stroke-opacity=".16" stroke-width="8" stroke-linecap="round" filter="url(#b8)"/>`).join("")}
    <rect x="-400" y="-200" width="1800" height="1600" filter="url(#grain)" opacity=".16"/>
  </g>
  <path d="${d}" fill="none" stroke="${shade(colour, -0.4)}" stroke-opacity=".55" stroke-width="1.200"/>`;
}
const stitch = (d, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.600" stroke-dasharray="6 4" opacity=".75"/>`;
const line = (d, c = "#000", o = 0.35, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round"/>`;
const thread = (c) => (parseInt(c.slice(1, 3), 16) > 150 ? shade(c, -0.35) : shade(c, 0.45));

/* ---------- flat-lay garments (800 x 1000) ---------- */
function topFlat(kind, colour, pattern, back) {
  const t = thread(colour), dk = shade(colour, -0.18);
  const long = kind === "kurta", hem = long ? 900 : 790, top = long ? 150 : 195, w = long ? 172 : 182;
  const body = `M335 ${top}Q400 ${top + 26} 465 ${top}L548 ${top + 34}Q${400 + w - 12} ${top + 170} ${400 + w - 8} ${top + 235}L${400 + w + (long ? 26 : -4)} ${hem - 14}Q400 ${hem + 22} ${400 - w - (long ? 26 : -4)} ${hem - 14}L${400 - w + 8} ${top + 235}Q${400 - w + 12} ${top + 170} 252 ${top + 34}Z`;
  const sl = `M256 ${top + 33}Q190 ${top + 60} 168 ${top + 150}L104 ${top + 470}L181 ${top + 490}L248 ${top + 235}Z`;
  const sr = `M544 ${top + 33}Q610 ${top + 60} 632 ${top + 150}L696 ${top + 470}L619 ${top + 490}L552 ${top + 235}Z`;
  const block = pattern === "block";
  const sleeveCol = block ? (colour === "#22304f" || colour === "#22304F" ? "#B12A34" : "#22304F") : colour;
  const p = block ? "" : pattern;
  let s = cloth(sl, sleeveCol, p, { folds: [`M235 ${top + 90}Q190 ${top + 220} 190 ${top + 330}`, `M205 ${top + 300}l-60 40`] })
    + cloth(sr, sleeveCol, p, { folds: [`M565 ${top + 90}Q610 ${top + 220} 610 ${top + 330}`] })
    + cloth(body, colour, p, { folds: [`M270 ${top + 250}Q300 ${top + 400} 285 ${hem - 90}`, `M525 ${top + 270}Q492 ${top + 420} 515 ${hem - 60}`, `M330 ${hem - 150}q60 24 130-8`] });
  s += stitch(`M106 ${top + 450}L183 ${top + 471}M694 ${top + 450}L617 ${top + 471}M${400 - w + 6} ${hem - 30}Q400 ${hem + 4} ${400 + w - 6} ${hem - 30}`, t);
  if (block) s += cloth(`M${400 - w + 9} ${top + 235}L${400 + w - 9} ${top + 235}L${400 + w - 7} ${top + 330}L${400 - w + 7} ${top + 330}Z`, "#ECEBE6", "", { flat: true });
  if (kind === "zipper") {
    s += cloth(`M330 ${top - 8}Q400 ${top + 16} 470 ${top - 8}L478 ${top + 30}Q400 ${top + 62} 322 ${top + 30}Z`, dk, "rib", { flat: true });
    s += cloth(`M${400 - w - 2} ${hem - 55}Q400 ${hem - 22} ${400 + w + 2} ${hem - 55}L${400 + w - 4} ${hem - 14}Q400 ${hem + 22} ${400 - w + 4} ${hem - 14}Z`, dk, "rib", { flat: true });
    if (!back) s += line(`M400 ${top + 45}V${hem - 8}`, "#000", 0.6, 9) + `<path d="M400 ${top + 45}V${hem - 8}" stroke="#c9c9cc" stroke-width="4" stroke-dasharray="2 3"/><rect x="393" y="${top + 60}" width="14" height="30" rx="4" fill="#d6d6d8"/>` + line(`M292 ${hem - 210}l-30 90M508 ${hem - 210}l30 90`, "#000", 0.55, 5);
  } else if (back) {
    s += cloth(`M335 ${top}Q400 ${top + 26} 465 ${top}L472 ${top + 18}Q400 ${top + 46} 328 ${top + 18}Z`, dk, p, { flat: true });
    s += stitch(`M262 ${top + 95}Q400 ${top + 122} 538 ${top + 95}`, t) + line(`M400 ${top + 112}v60`, "#000", 0.25, 3);
  } else if (long) {
    s += cloth(`M338 ${top - 6}Q400 ${top + 24} 462 ${top - 6}L466 ${top + 22}Q400 ${top + 58} 334 ${top + 22}Z`, dk, p, { flat: true });
    s += `<path d="M386 ${top + 42}h28v250l-14 16-14-16z" fill="${dk}"/>` + stitch(`M390 ${top + 46}v244M410 ${top + 46}v244`, "#C5A46D");
    for (let i = 0; i < 5; i++) s += `<circle cx="400" cy="${top + 70 + i * 48}" r="7" fill="#C5A46D" stroke="#7a6138"/>`;
    s += stitch(`M340 ${top + 14}Q400 ${top + 48} 460 ${top + 14}M108 ${top + 438}L184 ${top + 458}M692 ${top + 438}L616 ${top + 458}`, "#C5A46D") + line(`M${400 - w - 18} ${hem - 120}v100M${400 + w + 18} ${hem - 120}v100`, "#000", 0.4, 3);
  } else {
    s += cloth(`M338 ${top - 4}L400 ${top + 50}L352 ${top + 82}L300 ${top + 16}Z`, colour, p) + cloth(`M462 ${top - 4}L400 ${top + 50}L448 ${top + 82}L500 ${top + 16}Z`, colour, p);
    s += line(`M386 ${top + 46}V${hem + 6}M416 ${top + 46}V${hem + 6}`, "#000", 0.3, 1.6);
    for (let i = 0; i < 7; i++) s += `<circle cx="401" cy="${top + 80 + i * 76}" r="7" fill="${shade(colour, 0.5)}" stroke="#000" stroke-opacity=".35"/>`;
    s += cloth(`M452 ${top + 170}h72v70l-36 18-36-18z`, colour, p, { flat: true }) + stitch(`M456 ${top + 180}h64`, t);
  }
  return s;
}

function bottomFlat(shape, colour, pattern, back) {
  const t = shape.startsWith("jeans") ? "#C8913E" : thread(colour), dk = shade(colour, -0.14);
  const hemOut = shape.includes("baggy") ? 214 : shape.includes("slim") || shape.includes("taper") || shape.includes("jogger") ? 132 : 172;
  const hemIn = shape.includes("baggy") ? 30 : 44;
  const kneeOut = shape.includes("baggy") ? 208 : shape.includes("slim") || shape.includes("taper") ? 152 : 180;
  const d = `M258 150Q400 164 542 150L556 250Q${400 + kneeOut} 430 ${400 + kneeOut - 6} 600L${400 + hemOut} 892Q${400 + (hemOut + hemIn) / 2} 904 ${400 + hemIn} 892L400 385L${400 - hemIn} 892Q${400 - (hemOut + hemIn) / 2} 904 ${400 - hemOut} 892L${400 - kneeOut + 6} 600Q${400 - kneeOut} 430 244 250Z`;
  const stripe = pattern === "stripe-side";
  let s = cloth(d, colour, stripe ? "" : pattern, { folds: ["M300 330Q360 380 398 392", "M500 330Q450 375 404 392", "M262 560q60 26 96-4", "M548 570q-52 30-92 0", "M290 780q34 16 70 2", "M515 800q-34 16-66 0"] });
  if (shape.startsWith("jeans") || pattern === "denim") s += `<g filter="url(#b30)" opacity=".22"><ellipse cx="315" cy="520" rx="34" ry="170" fill="#fff"/><ellipse cx="485" cy="520" rx="34" ry="170" fill="#fff"/></g>`;
  const track = shape.startsWith("track") || shape.includes("jogger");
  s += cloth("M258 150Q400 164 542 150L546 196Q400 212 254 196Z", dk, track ? "rib" : pattern, { flat: true });
  if (track) { for (let x = 270; x < 540; x += 12) s += line(`M${x} 160v38`, "#000", 0.25, 1.5); if (!back) s += line("M390 190q-22 50-12 120M410 190q26 44 14 104", shade(colour, 0.6), 0.95, 6); }
  else { s += stitch("M258 188Q400 204 542 188", t); for (const x of [285, 355, 440, 508]) s += `<rect x="${x}" y="150" width="11" height="54" fill="${dk}" stroke="#000" stroke-opacity=".3"/>`; if (!back) s += `<circle cx="400" cy="178" r="9" fill="#b98d52"/>`; }
  if (stripe) s += line(`M262 205Q${400 - kneeOut + 14} 450 ${400 - hemOut + 14} 884M538 205Q${400 + kneeOut - 14} 450 ${400 + hemOut - 14} 884`, shade(colour, 0.75), 0.95, 10);
  if (back) { s += stitch("M262 240L400 268L538 240M400 205V382", t); for (const x of [285, 425]) s += cloth(`M${x} 278h90v92l-45 22-45-22z`, colour, pattern === "denim" ? "denim" : "", { flat: true }) + stitch(`M${x + 6} 286h78v80l-39 19-39-19z`, t); }
  else if (!track) s += stitch("M400 205v150q-4 30-34 34M275 200q10 76 78 84M525 200q-10 76-78 84", t);
  else s += shape.includes("zip") ? line("M292 232l-22 110M508 232l22 110", "#d6d6d8", 0.95, 6) : stitch("M290 215l-30 130M510 215l30 130", t);
  if (shape.startsWith("cargo")) for (const [x, sgn] of [[400 - kneeOut + 14, 1], [400 + kneeOut - 100, -1]]) {
    s += cloth(`M${x} 470h86l${sgn * 3} 126q-44 14-92 0z`, colour, "") + cloth(`M${x - 5} 462h96v34l-48 14-48-14z`, dk, "", { flat: true }) + stitch(`M${x + 6} 520v66M${x + 80} 520v66`, t) + `<circle cx="${x + 43}" cy="492" r="5" fill="#222"/>`;
  }
  if (track && !shape.includes("track-zip") && (shape.includes("taper") || shape.includes("jogger"))) for (const x of [400 - hemOut, 400 + hemIn]) s += cloth(`M${x} 850h${hemOut - hemIn}v44h-${hemOut - hemIn}z`, dk, "rib", { flat: true });
  else s += stitch(`M${400 - hemOut + 6} 872H${400 - hemIn - 4}M${400 + hemIn + 4} 872H${400 + hemOut - 6}`, t);
  return s;
}

function shoe(shape, colour, pattern, back) {
  const t = thread(colour), dk = shade(colour, -0.2), sole = colour === "#ECEBE6" ? "#d9d4c8" : "#efece5";
  const one = (dx, dy, flip) => {
    let s = `<g transform="translate(${dx},${dy}) ${flip ? "translate(800,0) scale(-1,1)" : ""}">`;
    if (shape === "sneaker") {
      s += cloth("M130 560Q125 470 175 440Q215 425 250 452Q300 485 345 440L420 415Q450 455 520 505Q600 545 665 565Q700 585 690 625L140 625Z", colour, pattern === "runner" ? "rib" : "linen", { folds: ["M300 560q90 30 200 25"] });
      s += cloth("M122 610Q400 632 694 606Q712 660 660 678Q400 700 150 680Q112 668 122 610Z", sole, "", { flat: true }) + stitch("M135 645Q400 668 688 640", "#8b877d");
      s += cloth("M560 530Q640 556 678 590L680 622L560 618Z", dk, "", { flat: true }) + cloth("M132 556Q132 478 175 450L215 520L205 618L140 620Z", dk, "", { flat: true });
      for (let i = 0; i < 5; i++) s += line(`M${352 + i * 34} ${462 + i * 17}l-22 42`, shade(colour, parseInt(colour.slice(1, 3), 16) > 150 ? -0.5 : 0.7), 0.95, 8);
      s += stitch("M205 600Q330 575 420 520Q500 560 560 560", t) + (pattern === "runner" ? line("M230 590Q380 520 560 600", "#C5A46D", 1, 12) : "");
    } else if (shape === "sandal") {
      s += cloth("M118 615Q200 590 330 612Q470 632 670 600Q715 612 690 650Q500 690 300 668Q180 690 122 662Q96 640 118 615Z", dk, "", {}) + cloth("M130 612Q300 590 400 620Q520 634 672 602Q640 586 540 600Q420 600 330 588Q200 570 130 612Z", colour, "");
      s += cloth("M420 612Q450 470 540 476Q610 486 615 606L570 610Q562 525 525 522Q480 525 470 616Z", colour, "linen") + cloth("M190 596Q170 470 250 455Q300 462 345 596L300 596Q285 505 250 500Q220 505 232 592Z", colour, "linen");
      s += cloth("M180 478Q250 440 335 488L326 520Q255 480 188 512Z", colour, "linen") + `<circle cx="212" cy="492" r="12" fill="#C5A46D"/>` + stitch("M435 600Q458 490 535 492Q596 500 600 596", t);
    } else {
      s += cloth("M125 600Q120 480 260 505Q330 515 380 450Q450 385 565 430Q690 485 700 590Q700 650 620 660L180 665Q128 655 125 600Z", colour, "", { folds: ["M200 620q200 26 450-12"] });
      s += cloth("M122 620Q400 650 702 602Q712 680 640 690L170 692Q118 686 122 620Z", dk, "", { flat: true });
      for (const [x, y] of [[440, 465], [500, 462], [555, 485], [470, 510], [530, 515], [595, 525]]) s += `<ellipse cx="${x}" cy="${y}" rx="17" ry="11" fill="#000" opacity=".42" transform="rotate(20 ${x} ${y})"/>`;
      s += line("M185 505Q200 410 330 430Q390 445 400 470", dk, 1, 24) + `<circle cx="370" cy="468" r="14" fill="${shade(colour, 0.2)}"/>`;
    }
    return s + "</g>";
  };
  return back ? one(0, -130, true) + one(0, 170, true) : one(20, -150, false) + one(-20, 130, false);
}

function cap(colour, pattern, back) {
  const t = thread(colour), dk = shade(colour, -0.2), front = pattern === "trucker" ? shade(colour, 0.7) : colour;
  if (back) return cloth("M190 610Q180 320 400 310Q620 320 610 610Q560 640 505 625Q500 520 400 515Q300 520 295 625Q240 640 190 610Z", colour, pattern === "trucker" ? "check" : "", { folds: ["M400 320V500"] })
    + cloth("M290 600Q400 570 510 600L508 640Q400 612 292 640Z", dk, "rib") + `<circle cx="400" cy="312" r="16" fill="${dk}"/>` + stitch("M400 325V505M300 360Q330 450 300 590M500 360Q470 450 500 590", t);
  const brim = pattern === "flat" ? "M175 575Q380 548 590 560L720 640Q500 690 262 652Z" : "M180 575Q380 545 585 558Q730 610 735 690Q640 720 530 665Q380 630 180 575Z";
  return cloth("M178 582Q165 340 385 318Q610 320 602 562Q390 540 178 582Z", colour, pattern === "trucker" ? "check" : "", { folds: ["M300 380q-60 80-70 170"] })
    + (pattern === "trucker" ? cloth("M360 322Q580 316 602 562Q480 548 342 555Q320 420 360 322Z", front, "linen", { flat: true }) : "")
    + cloth(brim, dk, "") + stitch("M385 322Q290 420 292 566M390 322Q510 400 515 550", t) + `<ellipse cx="386" cy="318" rx="20" ry="10" fill="${dk}"/>`
    + `<g transform="translate(455,450)"><circle r="31" fill="none" stroke="#C5A46D" stroke-width="3"/><text text-anchor="middle" y="12" font-family="Arial Black,sans-serif" font-size="34" fill="#C5A46D">M</text></g>`;
}

function kidsSet(shape, colour, pattern, back) {
  const top = (inner) => `<g transform="translate(150,45) scale(.625)">${inner}</g>`, bot = (inner) => `<g transform="translate(188,470) scale(.53)">${inner}</g>`;
  const dk = shade(colour, -0.12);
  if (shape === "kurtaset") return bot(bottomFlat("jeans-slim", "#E9E1CF", "", back)) + `<g transform="translate(120,20) scale(.70)">${topFlat("kurta", colour, pattern, back)}</g>`;
  if (shape === "party") return bot(bottomFlat("jeans", colour, "", back)) + top(topFlat("shirt", "#ECEBE6", "oxford", back))
    + `<g transform="translate(150,45) scale(.625)">${cloth(back ? "M262 250Q400 280 538 250L560 730H240Z" : "M300 214L400 430L500 214L548 232Q535 390 560 430L572 740L460 800L400 735L340 800L228 740L240 430Q265 390 252 232Z", colour, "")}${back ? "" : [520, 590, 660].map((y) => `<circle cx="400" cy="${y}" r="10" fill="#C5A46D"/>`).join("") + `<path d="M400 248l-46-24v52zM400 248l46-24v52z" fill="#8c1f2f"/><circle cx="400" cy="250" r="12" fill="#6e1826"/>`}</g>`;
  const tee = `M335 195Q400 250 465 195L545 225L668 345L598 420L552 375V780Q400 806 248 780V375L202 420L132 345L255 225Z`;
  return bot(bottomFlat("track-taper", dk, pattern === "stripe" ? "" : "stripe-side", back))
    + top(cloth(tee, colour, pattern, { folds: ["M270 420q25 140 5 300", "M530 420q-30 150-8 310"] }) + line("M335 195Q400 250 465 195", shade(colour, -0.3), 1, 20)
      + (back ? "" : `<circle cx="400" cy="450" r="74" fill="${shade(colour, 0.75)}"/><path d="M350 480l40-66 24 36 18-24 30 54z" fill="${shade(colour, -0.3)}"/>`));
}

const flat = (p, colour, back) => {
  const { shape, pattern = "" } = p.art;
  if (["shirt", "kurta", "zipper"].includes(shape)) return topFlat(shape, colour, pattern, back);
  if (["sneaker", "sandal", "clog"].includes(shape)) return shoe(shape, colour, pattern, back);
  if (shape === "cap") return cap(colour, pattern, back);
  if (["set", "kurtaset", "party"].includes(shape)) return kidsSet(shape, colour, pattern, back);
  return bottomFlat(shape, colour, pattern, back);
};

/* ---------- styled figure (feet at y=940, centre x=400) ---------- */
function figure(o) {
  const skin = o.skin ?? "#B9805C", hair = "#221a17", kid = o.kid;
  const { top, bottom, shoes = "#efece5", capColour } = o;
  const kurta = top.kind === "kurta", p = top.pattern ?? "";
  const bw = bottom.fit === "baggy" ? 80 : bottom.fit === "slim" ? 45 : 62;
  const leg = `M322 455Q400 468 478 455L488 560L${470 + (bw - 60) / 2} 898L${470 - bw} 900L400 560L${330 + bw} 900L${330 - (bw - 60) / 2} 898L312 560Z`;
  let s = `<ellipse cx="400" cy="948" rx="180" ry="17" fill="#000" opacity=".24" filter="url(#b8)"/>`;
  s += cloth(leg, bottom.colour, bottom.pattern ?? "", { flat: true, folds: ["M345 500q30 40 56 54", "M330 720q30 14 52 0", "M470 730q-30 14-50-2", "M350 850l40 6"] });
  if (bottom.cargo) for (const x of [312, 436]) s += cloth(`M${x} 640h52v78q-26 8-52 0z`, shade(bottom.colour, -0.1), "", { flat: true });
  for (const [x, f] of [[470 - bw / 2 + (bw - 60) / 4, 1], [330 + bw / 2 - (bw - 60) / 4, -1]]) s += `<g transform="translate(${x},905) scale(${f},1)"><path d="M-27 -10Q0 -20 22 -8Q58 6 60 26Q62 38 44 38H-28Q-36 20 -27 -10Z" fill="${shoes}" stroke="#000" stroke-opacity=".3"/><path d="M-30 30H61v9H-30z" fill="#d8d3c8"/></g>`;
  // hands, neck and head
  s += `<path d="M262 500q-8 40 6 58 8 8 12-4l2-24 8 14q10 2 6-12l-8-36zM538 500q8 40-6 58-8 8-12-4l-2-24-8 14q-10 2-6-12l8-36z" fill="${skin}"/>`;
  s += `<path d="M376 165h48v62q-24 22-48 0z" fill="${shade(skin, -0.14)}"/>`;
  s += `<ellipse cx="400" cy="126" rx="${kid ? 56 : 47}" ry="${kid ? 62 : 62}" fill="${skin}"/><ellipse cx="353" cy="132" rx="7" ry="13" fill="${skin}"/><ellipse cx="447" cy="132" rx="7" ry="13" fill="${skin}"/>`;
  s += `<path d="M${kid ? 343 : 352} 122Q${kid ? 335 : 345} 52 405 54Q465 52 ${kid ? 456 : 448} 128Q440 92 420 86Q390 106 ${kid ? 343 : 352} 122Z" fill="${hair}"/>`;
  if (!kid && !o.clean) s += `<path d="M360 150Q366 190 400 192Q434 190 440 150Q432 172 418 170Q400 160 382 170Q368 172 360 150Z" fill="${hair}" opacity=".88"/>`;
  // top
  const hem = kurta ? 690 : 488;
  const torso = `M368 206Q400 232 432 206L492 225Q510 232 512 262L${kurta ? "486 420L510 " + hem + "Q400 " + (hem + 16) + " 290 " + hem + "L314 420" : "484 372L488 " + hem + "Q400 " + (hem + 14) + " 312 " + hem + "L316 372"}L288 262Q290 232 308 225Z`;
  const armL = `M306 226Q274 238 268 290L252 ${top.short ? 345 : 506}L${top.short ? 302 : 290} ${top.short ? 355 : 512}L326 300Z`;
  const armR = `M494 226Q526 238 532 290L548 ${top.short ? 345 : 506}L${top.short ? 498 : 510} ${top.short ? 355 : 512}L474 300Z`;
  if (top.short) s += `<path d="M258 340l40 8-10 168-22-2zM542 340l-40 8 10 168 22-2z" fill="${skin}"/>`;
  s += cloth(armL, top.sleeve ?? top.colour, p, { flat: true, folds: ["M288 300l-16 110", "M270 420l24 10"] }) + cloth(armR, top.sleeve ?? top.colour, p, { flat: true, folds: ["M512 300l16 110"] });
  s += cloth(torso, top.colour, p, { folds: ["M340 330q14 60-6 140", "M462 330q-18 66 2 130", `M350 ${hem - 60}q50 18 100-6`, "M318 280q10 30 30 44"] });
  if (top.kind === "shirt") { s += cloth("M368 204L400 244L374 262L350 218Z", top.colour, p, { flat: true }) + cloth("M432 204L400 244L426 262L450 218Z", top.colour, p, { flat: true }) + line(`M400 244V${hem + 8}`, "#000", 0.35, 2); for (let y = 270; y < hem; y += 46) s += `<circle cx="406" cy="${y}" r="3.500" fill="${thread(top.colour)}"/>`; }
  if (kurta) { s += `<path d="M366 204Q400 232 434 204l3 14Q400 248 363 218z" fill="${shade(top.colour, -0.2)}"/>` + stitch("M391 240v150M409 240v150", "#C5A46D"); for (let y = 254; y < 390; y += 30) s += `<circle cx="400" cy="${y}" r="4.500" fill="#C5A46D"/>`; }
  if (top.kind === "zipper") s += line(`M400 222V${hem + 6}`, "#d8d8da", 1, 4) + cloth("M362 190Q400 214 438 190L444 222Q400 248 356 222Z", shade(top.colour, -0.15), "rib", { flat: true });
  if (top.kind === "tee") s += line("M368 206Q400 236 432 206", shade(top.colour, -0.3), 1, 10);
  if (top.waistcoat) s += cloth("M360 214L400 330L440 214L478 224L462 300L484 480L425 506L400 476L375 506L316 480L338 300L322 224Z", top.waistcoat, "", { flat: true });
  if (capColour) s += cloth("M345 100Q345 46 402 44Q458 46 456 100Q400 86 345 100Z", capColour, "", { flat: true }) + cloth("M346 97Q400 80 462 96L500 116Q430 118 346 106Z", shade(capColour, -0.2), "", { flat: true });
  return s;
}
const at = (x, y, k, inner) => `<g transform="translate(${x},${y}) scale(${k}) translate(-400,-940)">${inner}</g>`;

/** What a product looks like when worn. */
function worn(p, colour) {
  const { shape, pattern = "" } = p.art, kid = p.department === "kids";
  const o = { kid, top: { kind: "tee", colour: "#E8E6E1", short: true }, bottom: { colour: "#3b3f47" } };
  const pat = ["block", "stripe-side"].includes(pattern) ? "" : pattern;
  if (["shirt", "kurta", "zipper"].includes(shape)) { o.top = { kind: shape, colour, pattern: pat }; if (shape === "kurta") o.bottom = { colour: "#ECE5D4", fit: "slim" }; else o.bottom = { colour: "#2F4670", pattern: "denim" }; }
  else if (["sneaker", "sandal", "clog"].includes(shape)) { o.shoes = colour; }
  else if (shape === "cap") { o.capColour = colour; o.top = { kind: "tee", colour: "#2d2f34", short: true }; }
  else if (shape === "set") { o.top = { kind: "tee", colour, pattern: pat, short: true }; o.bottom = { colour: shade(colour, -0.15), fit: "slim" }; }
  else if (shape === "kurtaset") { o.top = { kind: "kurta", colour, pattern: pat }; o.bottom = { colour: "#E9E1CF", fit: "slim" }; }
  else if (shape === "party") { o.top = { kind: "shirt", colour: "#ECEBE6", waistcoat: colour }; o.bottom = { colour, fit: "slim" }; }
  else o.bottom = { colour, pattern: pat, cargo: shape.startsWith("cargo"), fit: shape.includes("baggy") ? "baggy" : shape.includes("slim") || shape.includes("taper") ? "slim" : "regular" };
  return o;
}

const defs = `<defs>
<filter id="drop" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-opacity=".2"/></filter>
<filter id="b8" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="b30" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="28"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix type="saturate" values="0"/></filter>
<linearGradient id="vol" x1="0" x2="1" y1="0" y2=".25"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".33" stop-color="#fff" stop-opacity=".12"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
</defs>`;
const svg = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${inner}</svg>`;

/** Studio backdrop: wall, floor and a shaft of window light. */
function studio(w, h, wall, floor = 0.82, light = 0.5) {
  const id = "s" + ++uid, fy = h * floor;
  return `<defs><radialGradient id="${id}" cx="${light}" cy=".34" r=".8"><stop offset="0" stop-color="${shade(wall, 0.3)}"/><stop offset="1" stop-color="${shade(wall, -0.14)}"/></radialGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#${id})"/><rect y="${fy}" width="${w}" height="${h - fy}" fill="#000" opacity=".09"/>
  <path d="M${w * (light - 0.1)} 0L${w * (light + 0.22)} 0L${w * (light - 0.02)} ${fy}L${w * (light - 0.34)} ${fy}Z" fill="#fff" opacity=".13" filter="url(#b30)"/>`;
}
const arch = (x, y, w, h, fill, extra = "") => `<path d="M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z" fill="${fill}" ${extra}/>`;

const jobs = [];
const add = (file, w, h, body, q = 0.8) => jobs.push({ file, svg: svg(w, h, body), w, h, q });

const byId = Object.fromEntries(products.map((p) => [p.id, p]));
for (const p of products) for (const [ci, c] of p.colours.entries()) {
  const base = `p/${p.id}-${ci}`;
  const bg = `<rect width="800" height="1000" fill="#F1F1F0"/><ellipse cx="400" cy="420" rx="430" ry="480" fill="#fff" opacity=".55" filter="url(#b30)"/>`;
  add(`${base}-front.webp`, 800, 1000, bg + flat(p, c.hex, false));
  add(`${base}-back.webp`, 800, 1000, bg + flat(p, c.hex, true));
  const o = worn(p, c.hex), shoeItem = p.department === "footwear", capItem = p.category === "caps";
  const fig = shoeItem ? at(400, 850, 2.6, figure(o)) : capItem ? at(400, 2430, 2.6, figure(o)) : at(400, 962, p.department === "kids" ? 0.93 : 1, figure(o));
  add(`${base}-model.webp`, 800, 1000, studio(800, 1000, "#D9D5CE", shoeItem ? 0.9 : 0.86) + fig);
  const pid = "f" + ++uid, pat = ["block", "stripe-side", "flat", "trucker", "runner"].includes(p.art.pattern) ? "" : p.art.pattern ?? "";
  add(`${base}-fabric.webp`, 800, 1000, `<defs>${patternDef(pid, c.hex, pat, 4)}</defs><rect width="800" height="1000" fill="url(#${pid})"/>
    <path d="M-40 250Q260 380 420 1040M250-40Q470 320 860 430" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="90" filter="url(#b30)"/>
    <path d="M-20 200Q300 340 500 1040" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="70" filter="url(#b30)"/>
    <rect width="800" height="1000" filter="url(#grain)" opacity=".3"/>
    <path d="M610-20Q640 500 600 1020" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="10"/>${stitch("M585-20Q615 500 575 1020M635-20Q665 500 625 1020", thread(c.hex))}`, 0.72);
}

/* Category tiles */
const cats = [["shirts", "sh4", "#B9C4CC"], ["cargo-pants", "cg1", "#C8BFA9"], ["track-pants", "tr1", "#BFC2C6"], ["kurtas", "ku1", "#8F5A3C"], ["jeans", "jn2", "#B7AFA4"], ["zippers", "zp2", "#A9B2A8"], ["footwear", "fw1", "#C9A88B"], ["caps", "cp1", "#9DA6B4"]];
for (const [name, id, wall] of cats) {
  const p = byId[id], o = worn(p, p.colours[0].hex);
  const fig = name === "footwear" ? at(400, 860, 2.4, figure(o)) : name === "caps" ? at(400, 2150, 2.3, figure(o))
    : ["cargo-pants", "track-pants", "jeans"].includes(name) ? at(400, 1035, 1.7, figure(o)) : at(400, 1285, 1.35, figure(o));
  add(`site/cat-${name}.webp`, 800, 1000, studio(800, 1000, wall) + fig);
}

/* Hero: a wide and a tall crop for each slide */
const men = [
  { top: { kind: "zipper", colour: "#1C1C1F" }, bottom: { colour: "#5F6541", cargo: true, fit: "baggy" }, shoes: "#ECEBE6" },
  { top: { kind: "shirt", colour: "#ECEBE6", pattern: "oxford" }, bottom: { colour: "#4F6F98", pattern: "denim" }, shoes: "#5A3A26", skin: "#9d6a4a" },
];
const kids = [
  { kid: true, top: { kind: "tee", colour: "#C78F16", short: true }, bottom: { colour: "#1F6B6A", fit: "slim" }, capColour: "#B12A34" },
  { kid: true, top: { kind: "shirt", colour: "#B12A34", pattern: "check" }, bottom: { colour: "#4F6F98", pattern: "denim" }, shoes: "#ECEBE6", skin: "#c8926c" },
];
const wed = [
  { top: { kind: "kurta", colour: "#EDE3CC", pattern: "brocade" }, bottom: { colour: "#d9cdb0", fit: "slim" }, shoes: "#A8743F" },
  { top: { kind: "kurta", colour: "#6E1F2D", pattern: "brocade" }, bottom: { colour: "#EDE3CC", fit: "slim" }, shoes: "#5A3A26", skin: "#a8734f" },
];
const scenes = {
  men: (W, H, cx, k) => studio(W, H, "#B8BDB4", 0.86, cx / W) + `<rect x="${cx - 40 * k}" y="${H * 0.1}" width="${330 * k}" height="${H * 0.76}" fill="#8E9688"/>` + at(cx + 150 * k, H * 0.93, k * 0.93, figure(men[1])) + at(cx - 110 * k, H * 0.98, k, figure(men[0])),
  kids: (W, H, cx, k) => studio(W, H, "#E8B84B", 0.84, cx / W) + `<circle cx="${cx}" cy="${H * 0.4}" r="${250 * k}" fill="#D9543F"/>` + at(cx - 130 * k, H * 0.96, k * 0.74, figure(kids[0])) + at(cx + 130 * k, H * 0.93, k * 0.68, figure(kids[1])),
  wedding: (W, H, cx, k) => studio(W, H, "#4A1F24", 0.86, cx / W) + arch(cx - 290 * k, H * 0.07, 580 * k, H * 0.82, "#E9D9B8") + arch(cx - 262 * k, H * 0.07 + 28 * k, 524 * k, H * 0.82 - 28 * k, "none", 'stroke="#A8844C" stroke-width="3"') + at(cx + 125 * k, H * 0.92, k * 0.9, figure(wed[1])) + at(cx - 100 * k, H * 0.97, k, figure(wed[0])),
};
for (const [name, fn] of Object.entries(scenes)) {
  add(`site/hero-${name}-wide.webp`, 1920, 900, fn(1920, 900, 1340, 0.98), 0.82);
  add(`site/hero-${name}-tall.webp`, 800, 1100, fn(800, 1100, 400, 0.62), 0.82);
}
add("site/wedding-portrait.webp", 900, 1100, studio(900, 1100, "#EAD9B9", 0.88) + arch(100, 70, 700, 900, "#7C2D35") + arch(128, 98, 644, 872, "none", 'stroke="#C5A46D" stroke-width="4"') + at(535, 1030, 0.93, figure(wed[1])) + at(355, 1070, 1.02, figure(wed[0])), 0.85);

/* Branch placeholders */
for (const [id, name, awning, wall] of [["thane", "THANE EAST", "#1a1a1a", "#CFC7B8"], ["mulund", "MULUND WEST", "#23302b", "#C4C9CC"]]) {
  add(`site/store-${id}.webp`, 1200, 800, studio(1200, 800, wall, 0.86) + `<rect x="130" y="130" width="940" height="560" fill="#2b2926" filter="url(#drop)"/><rect x="130" y="130" width="940" height="120" fill="${awning}"/>
  <text x="600" y="192" text-anchor="middle" font-family="Montserrat,Arial" font-weight="700" font-size="44" letter-spacing="10" fill="#fff">MAMBA BOUTIQUE</text><text x="600" y="230" text-anchor="middle" font-family="Montserrat,Arial" font-size="20" letter-spacing="6" fill="#C5A46D">${name}</text>
  <rect x="165" y="280" width="345" height="380" fill="#F3E7CF"/><rect x="690" y="280" width="345" height="380" fill="#F3E7CF"/><rect x="535" y="280" width="130" height="410" fill="#161513"/><rect x="641" y="460" width="8" height="60" fill="#C5A46D"/>
  ${at(255, 652, 0.4, figure(men[0])) + at(415, 652, 0.4, figure(men[1])) + at(790, 652, 0.4, figure(wed[0])) + at(945, 652, 0.4, figure(kids[0]))}
  <text x="600" y="752" text-anchor="middle" font-family="Arial" font-size="20" fill="#333">Illustrative storefront. Branch photograph to follow.</text>`);
}

/* Look posters (9:16) */
const item = (id, ci = 0) => worn(byId[id], byId[id].colours[ci].hex);
const looks = {
  "01": ["#A9ADA3", at(360, 1170, 1.16, figure({ top: item("sh2").top, bottom: item("cg2", 1).bottom, shoes: "#ECEBE6" }))],
  "02": ["#E2B458", at(360, 1170, 1.08, figure({ ...item("kd3"), capColour: byId.cp1.colours[0].hex, shoes: "#ECEBE6" }))],
  "03": ["#8A3A3F", arch(80, 170, 560, 1000, "#E9D9B8") + at(360, 1170, 1.12, figure({ ...item("ku3"), shoes: "#A8743F" }))],
  "04": ["#AFC0CE", at(360, 1170, 1.16, figure({ top: item("sh1").top, bottom: item("jn1").bottom, shoes: "#5A3A26" }))],
};
for (const [id, [wall, fig]] of Object.entries(looks)) add(`looks/look-${id}.webp`, 720, 1280, studio(720, 1280, wall, 0.88) + fig, 0.82);

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage();
await page.setContent("<canvas></canvas>");
let n = 0;
for (const j of jobs) {
  const data = await page.evaluate(async ({ svg, w, h, q }) => {
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    await img.decode();
    const c = document.querySelector("canvas"); c.width = w; c.height = h;
    c.getContext("2d").drawImage(img, 0, 0);
    URL.revokeObjectURL(img.src);
    return c.toDataURL("image/webp", q).split(",")[1];
  }, j);
  writeFileSync(out + j.file, Buffer.from(data, "base64"));
  if (++n % 100 === 0) console.log(n, "/", jobs.length);
}
await browser.close();
console.log("wrote", n, "images");
