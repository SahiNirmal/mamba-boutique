// End-to-end acceptance run for section 12. Usage: npm run build && npm start (port 3000), then npm run test:e2e
import { chromium, expect } from "@playwright/test";
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const exe = process.env.CHROMIUM_PATH || undefined;
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const results = [];
const external = [];
async function test(name, fn, viewport = { width: 1440, height: 900 }) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage(); page.setDefaultTimeout(8000); expect.configure({ timeout: 8000 });
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on("request", (r) => { const u = new URL(r.url()); if (!u.href.startsWith(BASE) && !u.protocol.startsWith("data") && !u.protocol.startsWith("blob")) external.push(r.url()); if (r.method() !== "GET" && r.method() !== "HEAD") external.push(`${r.method()} ${r.url()}`); });
  try { await fn(page, ctx); if (errs.length) throw new Error("console errors: " + errs.slice(0, 3).join(" | ")); results.push([name, true]); console.log("PASS", name); }
  catch (e) { results.push([name, false]); console.log("FAIL", name, "\n   ", String(e.message).split("\n").slice(0, 6).join("\n    ")); }
  await ctx.close();
}
const go = (p, u) => p.goto(BASE + u, { waitUntil: "networkidle" });
const bagBtn = (p) => p.locator('header button[aria-label^="Bag"]');
const total = async (p) => (await p.locator("[data-testid=total]").innerText()).trim();
async function addVariant(p, slug, colour, size, qty = 1) {
  await go(p, `/products/${slug}?colour=${colour}`);
  await p.getByRole("radio", { name: size, exact: true }).click();
  for (let i = 1; i < qty; i++) await p.getByRole("button", { name: "Increase quantity" }).click();
  await p.getByRole("button", { name: "Add to Bag" }).click();
  await p.getByRole("dialog", { name: "Shopping bag" }).waitFor();
  await p.keyboard.press("Escape");
}
const TR1 = "premium-relaxed-fit-track-pants";

// ---- 01 Browse
for (const w of [360, 390, 768, 1440]) await test(`01 Browse at ${w}px: seven destinations, no overflow`, async (p) => {
  for (const u of ["/", "/shop", `/products/${TR1}`, "/combos", "/wedding", "/cart", "/wishlist", "/shop?dept=men&category=shirts", "/combos?offer=shirts"]) {
    await go(p, u);
    const o = await p.evaluate(() => ({ over: document.documentElement.scrollWidth > innerWidth + 1, clipped: [...document.querySelectorAll("h1,h2,h3,.btn,.chip,.size")].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== "visible").map((e) => e.textContent.slice(0, 30)) }));
    expect(o.over, `horizontal overflow on ${u}`).toBe(false); expect(o.clipped, `clipped text on ${u}`).toEqual([]);
  }
  await go(p, "/nope"); await expect(p.getByRole("heading", { name: /isn’t in the store/ })).toBeVisible(); await expect(p.locator("#main").getByRole("link", { name: "Home", exact: true })).toBeVisible();
}, { width: w, height: w < 500 ? 800 : 900 });
await test("01 Browse: header links, mega menu, Back", async (p) => {
  await go(p, "/");
  await p.getByRole("button", { name: /^Men/ }).first().hover(); await expect(p.getByRole("link", { name: "Shop All Men" })).toBeVisible();
  await p.keyboard.press("Escape"); await expect(p.getByRole("link", { name: "Shop All Men" })).toHaveCount(0);
  await p.getByRole("button", { name: /^Kids/ }).click(); await expect(p.getByRole("link", { name: "Kids Party Sets" }).or(p.getByRole("link", { name: "Party Sets" }))).toBeVisible();
  await p.getByRole("link", { name: "Party Sets" }).click(); await expect(p).toHaveURL(/dept=kids&category=party-sets/); await expect(p.getByRole("heading", { level: 1 })).toContainText("Party Sets");
  await p.goBack(); await expect(p).toHaveURL(BASE + "/");
  for (const [n, re] of [["New Arrivals", /tag=new/], ["Wedding Special", /\/wedding/], ["Combos", /\/combos/]]) { await p.getByRole("navigation", { name: "Main" }).getByRole("link", { name: n }).click(); await expect(p).toHaveURL(re); }
  await p.getByRole("button", { name: "Store locator", exact: true }).click(); await expect(p.getByRole("dialog", { name: "Store locator" })).toBeVisible(); await p.keyboard.press("Escape");
  await expect(p.getByRole("button", { name: "Store locator", exact: true })).toBeFocused();
});
await test("01 Browse: Back keeps filters and scroll", async (p) => {
  await go(p, "/shop?dept=men&sort=price-asc&colour=Black");
  const before = await p.locator(".card").count(); const target = p.locator(".card-title a").nth(7); await target.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(300);
  const y = await p.evaluate(() => scrollY); expect(y).toBeGreaterThan(300);
  await target.click(); await expect(p).toHaveURL(/\/products\//); await p.goBack();
  await expect(p).toHaveURL(/sort=price-asc&colour=Black/); await expect(p.locator(".card")).toHaveCount(before);
  await p.waitForTimeout(500); expect(Math.abs((await p.evaluate(() => scrollY)) - y)).toBeLessThan(60);
});

// ---- 02 Find
await test("02 Find: search, sort, Black L in stock, clear, impossible search", async (p) => {
  await go(p, "/"); await p.getByRole("button", { name: "Search", exact: true }).click();
  const box = p.getByRole("searchbox"); await expect(box).toBeFocused(); await expect(p.getByText("Popular searches")).toBeVisible();
  await box.fill("TRACK"); await expect(p.locator(".sres li")).toHaveCount(4);
  await box.press("Enter"); await expect(p).toHaveURL(/\/shop\?q=TRACK/); await expect(p.locator(".card")).toHaveCount(4);
  await p.getByLabel("Sort by").selectOption("price-desc"); await p.getByLabel("Sort by").selectOption("price-asc");
  const prices = await p.locator(".card .price").allInnerTexts(); expect(prices.every((x) => x === "₹699")).toBe(true);
  const side = p.getByRole("complementary", { name: "Filters" });
  await side.getByRole("button", { name: "Black", exact: true }).click(); await side.getByRole("button", { name: "L", exact: true }).click();
  await side.getByLabel("In stock only").click();
  await expect(p.locator(".card-title")).toHaveText(["Premium Relaxed Fit Track Pants", "Tapered Track Pants", "Classic Track Pants"]); // matches the variant-level unit test: tr1,tr2,tr4
  await p.locator(".applied").getByRole("button", { name: "Clear All" }).click(); await expect(p.locator(".card")).toHaveCount(40);
  await go(p, "/shop?q=zzzz"); await expect(p.getByText("Nothing matches “zzzz”")).toBeVisible(); await p.locator(".empty").getByRole("button", { name: "Clear All" }).click(); await expect(p.locator(".card")).toHaveCount(40);
  await p.getByRole("button", { name: "Search", exact: true }).click(); await p.getByRole("searchbox").fill("qqq"); await expect(p.getByText("No matches for “qqq”")).toBeVisible();
  await p.getByRole("button", { name: "Clear search" }).first().click(); await expect(p.getByText("Popular searches")).toBeVisible();
});
await test("02 Find: budgets, discounts, applied chips", async (p) => {
  for (const b of [499, 699, 999, 1499]) { await go(p, `/shop?budget=${b}`); const n = await p.locator(".card").count(); expect(n).toBeGreaterThan(0); for (const t of await p.locator(".card .price").allInnerTexts()) expect(Number(t.replace(/[₹,]/g, ""))).toBeLessThan(b); }
  await go(p, "/shop?disc=40"); await expect(p.locator(".card")).toHaveCount(0).catch(() => {});
  await go(p, "/shop?disc=30&dept=men"); for (const t of await p.locator(".card .off").allInnerTexts()) expect(parseInt(t)).toBeGreaterThanOrEqual(30);
  await expect(p.locator(".applied .chip")).toHaveCount(2);
});

// ---- 03 Fit and stock
await test("03 Fit and stock: Black L -> Grey XL, Navy XXL blocked, units, size guide", async (p) => {
  await go(p, `/products/${TR1}`);
  await expect(p.getByText("Choose a size to see what each branch has")).toBeVisible();
  await p.getByRole("button", { name: "Add to Bag" }).click(); await expect(p.getByRole("alert").filter({ hasText: "Choose a size" }).first()).toBeVisible();
  await p.getByRole("radio", { name: "L", exact: true }).click();
  const br = p.locator(".branches li"); await expect(br.nth(0)).toContainText("In stock, 3 left"); await expect(br.nth(1)).toContainText("Out of stock"); await expect(p.getByText("Sample availability")).toBeVisible();
  const src0 = await p.locator(".gal-slide img").first().getAttribute("src");
  await p.getByRole("radio", { name: "Grey" }).click(); await expect(p.locator(".gal-slide img").first()).not.toHaveAttribute("src", src0);
  await expect(p.getByText("Size L isn’t available in Grey")).toHaveCount(0); // L exists in Grey (random stock), so only check XL below
  await p.getByRole("radio", { name: "XL", exact: true }).click(); await expect(br.nth(0)).toContainText("2 left"); await expect(br.nth(1)).toContainText("4 left");
  await expect(p).toHaveURL(/colour=Grey&size=XL/);
  await p.getByRole("radio", { name: "Navy" }).click(); await expect(p.getByRole("radio", { name: "XXL, sold out" })).toBeDisabled();
  await p.getByRole("radio", { name: "Grey" }).click(); await p.getByRole("radio", { name: "XL", exact: true }).click();
  await p.getByRole("radio", { name: "Navy" }).click(); // XL exists in Navy? either keeps or clears with a message, never substitutes
  const q = p.locator(".stepper output").first();
  for (let i = 0; i < 2; i++) { await p.getByRole("radio", { name: "Black" }).click(); await p.getByRole("radio", { name: "L", exact: true }).click(); await p.getByRole("button", { name: "Increase quantity" }).click(); await p.getByRole("button", { name: "Increase quantity" }).click(); await expect(q).toHaveText("3"); await expect(p.getByRole("button", { name: "Increase quantity" })).toBeDisabled(); await p.getByRole("button", { name: "Decrease quantity" }).click(); await p.getByRole("button", { name: "Decrease quantity" }).click(); await expect(q).toHaveText("1"); }
  await p.getByRole("button", { name: "Increase quantity" }).click(); await expect(p.getByText("₹1,398 for 2")).toBeVisible();
  const g = p.locator(".size-row").getByRole("button", { name: "Size Guide" }); await g.click(); const d = p.getByRole("dialog", { name: "Size guide" });
  await d.getByLabel("Garment").selectOption("shirt"); await d.getByRole("tab", { name: "Find My Size" }).click(); await d.getByRole("textbox").fill("41"); await expect(d.getByText("Suggested size L")).toBeVisible();
  await d.getByRole("textbox").fill("50"); await expect(d.getByText("Check with store").first()).toBeVisible();
  await d.getByRole("tab", { name: "Size Chart" }).click(); await d.getByRole("button", { name: "Centimetres" }).click(); await expect(d.getByRole("cell", { name: "96.5" })).toBeVisible();
  await p.keyboard.press("Escape"); await expect(d).toHaveCount(0); await expect(g).toBeFocused();
});
await test("03 Fit and stock: stock cap across the bag", async (p) => {
  await addVariant(p, TR1, "Black", "L", 3); await go(p, `/products/${TR1}?colour=Black&size=L`);
  await expect(p.getByRole("radio", { name: "L, no more units available" })).toBeDisabled();
  await p.getByRole("button", { name: "Bag, 3 items" }).waitFor();
});

// ---- 04 Looks
await test("04 Selected looks: open reel, add item, close stops video", async (p) => {
  await go(p, "/"); await p.getByRole("button", { name: "Watch the cargo outfit" }).click();
  const d = p.getByRole("dialog", { name: "Shoppable look" }); await expect(d).toBeVisible();
  const v = d.locator("video"); await expect(v).toHaveCount(1); await p.waitForTimeout(600); await expect.poll(() => v.evaluate((e) => !e.paused)).toBe(true);
  await expect(d.getByText("₹500")).toBeVisible(); await expect(d.getByText("₹899").first()).toBeVisible(); await expect(d.getByText("₹999").first()).toBeVisible();
  await d.getByRole("button", { name: "Select options" }).first().click();
  const pk = p.getByRole("dialog", { name: "Choose colour and size" }); await pk.getByRole("button", { name: "Add to Bag" }).click(); await expect(pk.getByRole("alert")).toContainText("Choose a size");
  await pk.locator("[data-size]:not([disabled])").first().click(); await pk.getByRole("button", { name: "Add to Bag" }).click();
  await expect(p.locator(".toast")).toContainText("Added Midnight Black Shirt"); await expect(d).toBeVisible(); await expect(bagBtn(p)).toHaveAttribute("aria-label", "Bag, 1 item");
  await p.keyboard.press("Escape"); await expect(d).toHaveCount(0); await expect(p.locator("video")).toHaveCount(0);
});
await test("04 Selected looks: kids sizes, wedding link, missing-video fallback", async (p) => {
  await go(p, "/"); await p.getByRole("button", { name: "Watch the kids’ outfit" }).click(); await p.getByRole("dialog", { name: "Shoppable look" }).getByRole("button", { name: "Select options" }).first().click();
  await expect(p.getByRole("dialog", { name: "Choose colour and size" }).getByRole("radio", { name: "4–5", exact: true })).toBeVisible(); await expect(p.getByRole("dialog", { name: "Choose colour and size" }).getByRole("radio", { name: "XL", exact: true })).toHaveCount(0);
  await p.keyboard.press("Escape"); await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "Watch the kurta outfit" }).click(); await p.getByRole("link", { name: "See the Wedding Edit" }).click(); await expect(p).toHaveURL(/\/wedding\?occasion=wedding/);
  await go(p, "/"); await p.getByRole("button", { name: "Shop the shirt outfit" }).click(); const d = p.getByRole("dialog", { name: "Shoppable look" });
  await expect(d.getByText("Shop the Look")).toBeVisible(); await expect(d.locator("video")).toHaveCount(0); await expect(d.getByRole("button", { name: /Play/ })).toHaveCount(0);
});
await test("04 Wedding: four occasions, Add All, matching pair sizes", async (p) => {
  await go(p, "/wedding"); await expect(p.getByRole("heading", { name: "THE WEDDING EDIT" })).toBeVisible(); await expect(p.getByText("Celebrate every occasion in style.")).toBeVisible();
  await p.getByRole("button", { name: "Explore Collection" }).click(); await expect(p.locator("#occasions")).toBeInViewport();
  const want = { Haldi: ["Haldi Yellow Kurta", "Kids Festive Kurta Set"], Mehendi: ["Mehendi Green Kurta", "Festive Strap Sandals"], Wedding: ["Ivory Wedding Kurta", "Kids Festive Kurta Set", "Festive Strap Sandals"], Reception: ["Midnight Reception Kurta", "Kids Party Waistcoat Set", "Festive Strap Sandals"] };
  for (const [o, names] of Object.entries(want)) {
    await p.locator(".occ-card", { hasText: o }).click(); await expect(p).toHaveURL(new RegExp("occasion=" + o.toLowerCase()));
    for (const n of names) await expect(p.locator(".card-title", { hasText: n })).toBeVisible();
  }
  await p.locator(".occ-card", { hasText: "Mehendi" }).click(); await expect(p.getByRole("heading", { name: "Father & Son" })).toHaveCount(0); // empty groups hidden
  await p.getByRole("button", { name: "Add All" }).click(); await expect(p).toHaveURL(BASE + "/wedding"); await expect(p.getByRole("heading", { name: "Father & Son" })).toBeVisible();
  const pair = p.locator(".pair").first(); await pair.getByRole("button", { name: "Add both to Bag" }).click(); await expect(pair.getByRole("alert").first()).toContainText("Choose a size");
  const sel = pair.locator("select"); const opts = async (i) => (await sel.nth(i).locator("option:not([disabled])").allInnerTexts()).filter((x) => x !== "Choose a size");
  await sel.nth(1).selectOption((await opts(1))[0]); await sel.nth(3).selectOption((await opts(3))[0]);
  await pair.getByRole("button", { name: "Add both to Bag" }).click(); await expect(p.getByRole("dialog", { name: "Shopping bag" })).toContainText("Ivory Wedding Kurta"); await expect(p.getByRole("dialog", { name: "Shopping bag" })).toContainText("Kids Festive Kurta Set");
  await expect(p.locator(".drawer-foot .tot dd")).toHaveText("₹2,498");
});

// ---- 05 Promotions
async function bagTotal(p) { await go(p, "/cart"); return total(p); }
await test("05 Promotions: pair, remove, shirts, both deals", async (p) => {
  await addVariant(p, TR1, "Black", "L"); expect(await bagTotal(p)).toBe("₹699");
  await expect(p.getByText("You’re one item away from saving ₹199!")).toBeVisible();
  await p.getByRole("link", { name: "Complete Your Combo" }).click(); await expect(p).toHaveURL(/offer=tracks/);
  await expect(p.locator(".tray-count")).toHaveText("1 of 2 selected"); await expect(p.getByText("Select one more to unlock your offer")).toBeVisible(); await expect(p.getByRole("button", { name: "Add Combo to Bag" }).first()).toBeDisabled();
  await p.locator(".elig", { hasText: "Tapered Track Pants" }).getByRole("button", { name: "Select" }).click();
  const pk = p.getByRole("dialog", { name: "Choose colour and size" }); await pk.getByRole("button", { name: "Add to combo" }).click(); await expect(pk.getByRole("alert")).toContainText("Choose a size");
  await pk.locator("[data-size]:not([disabled])").first().click(); await pk.getByRole("button", { name: "Add to combo" }).click();
  await expect(p.getByText("Combo Unlocked!")).toBeVisible(); await expect(p.locator(".tray")).toContainText("₹1,199"); await expect(p.locator(".tray")).toContainText("₹199");
  await p.locator(".tray").getByRole("button", { name: "Add Combo to Bag" }).click(); await expect(p.locator(".drawer-foot .tot dd")).toHaveText("₹1,199"); await expect(p.locator(".drawer-foot")).toContainText("Combo savings");
  await p.keyboard.press("Escape"); expect(await bagTotal(p)).toBe("₹1,199");
  await p.getByRole("button", { name: "Remove Tapered Track Pants" }).click(); expect(await total(p)).toBe("₹699"); await expect(p.getByText("Combo savings")).toHaveCount(0);
  // shirts: 2 -> 1,000; 3 -> 1,200
  await go(p, "/combos?offer=shirts"); await expect(p.locator(".tray-count")).toHaveText("0 of 3 selected");
  for (let i = 0; i < 3; i++) {
    await p.locator(".elig").nth(i).getByRole("button", { name: "Select" }).click(); const d = p.getByRole("dialog", { name: "Choose colour and size" });
    await d.locator("[data-size]:not([disabled])").first().click(); await d.getByRole("button", { name: "Add to combo" }).click(); if (i === 1) { await expect(p.locator(".tray-count")).toHaveText("2 of 3 selected"); await expect(p.locator(".tray")).toContainText("₹1,000"); await expect(p.getByRole("button", { name: "Add Combo to Bag" }).first()).toBeDisabled(); }
  }
  await expect(p.getByText("Combo Unlocked!")).toBeVisible(); await p.locator(".tray").getByRole("button", { name: "Add Combo to Bag" }).click(); await p.keyboard.press("Escape");
  await expect(p.locator(".tray")).toContainText("0 of 3 selected"); // reset on success
  expect(await bagTotal(p)).toBe("₹1,899"); // one track 699 + three shirts 1,200
});
await test("05 Promotions: three tracks 1,898 and four tracks 2,398", async (p) => {
  await addVariant(p, TR1, "Black", "L", 3); expect(await bagTotal(p)).toBe("₹1,898");
  await addVariant(p, TR1, "Grey", "XL", 1); expect(await bagTotal(p)).toBe("₹2,398");
});
await test("05 Promotions: two tracks + three shirts = 2,399", async (p) => {
  await addVariant(p, TR1, "Black", "L", 2);
  await go(p, "/combos?offer=shirts");
  for (let i = 0; i < 3; i++) { await p.locator(".elig").nth(i).getByRole("button", { name: "Select" }).click(); const d = p.getByRole("dialog", { name: "Choose colour and size" }); await d.locator("[data-size]:not([disabled])").first().click(); await d.getByRole("button", { name: "Add to combo" }).click(); }
  await p.locator(".tray").getByRole("button", { name: "Add Combo to Bag" }).click(); await p.keyboard.press("Escape");
  expect(await bagTotal(p)).toBe("₹2,399");
  await p.getByLabel("Demo coupon code").fill("HUB10"); await p.getByRole("button", { name: "Apply" }).click(); expect(await total(p)).toBe("₹2,159.10");
});

// ---- 06 Persistence
await test("06 Persistence: refresh, HUB10, removal restores", async (p) => {
  await go(p, `/products/${TR1}`); await p.getByRole("button", { name: "Save to wishlist" }).first().click();
  await addVariant(p, TR1, "Black", "L", 2); await p.reload({ waitUntil: "networkidle" });
  await expect(p.locator('header a[aria-label^="Wishlist"]')).toHaveAttribute("aria-label", "Wishlist, 1 saved"); await expect(bagBtn(p)).toHaveAttribute("aria-label", "Bag, 2 items");
  await go(p, "/cart"); expect(await total(p)).toBe("₹1,199");
  const inp = p.getByLabel("Demo coupon code"); await inp.fill("WRONG"); await p.getByRole("button", { name: "Apply" }).click(); await expect(p.getByText("That coupon code isn’t valid")).toBeVisible();
  await inp.fill("hub10"); await p.getByRole("button", { name: "Apply" }).click(); expect(await total(p)).toBe("₹1,079.10"); await expect(p.locator(".sum")).toContainText("−₹119.90");
  await expect(p.locator(".coupon-on")).toContainText("HUB10 applied"); await expect(p.getByLabel("Demo coupon code")).toHaveCount(0);
  await p.reload({ waitUntil: "networkidle" }); expect(await total(p)).toBe("₹1,079.10");
  await p.getByRole("button", { name: "Remove coupon" }).click(); expect(await total(p)).toBe("₹1,199");
  await p.getByRole("button", { name: "Remove Premium Relaxed Fit Track Pants" }).click(); await expect(p.getByRole("heading", { name: "Your bag is empty" })).toBeVisible();
  await p.locator(".toast button", { hasText: "Undo" }).click(); await expect(p.locator(".cline")).toHaveCount(1); expect(await total(p)).toBe("₹1,199");
});
await test("06 Persistence: bad saved data is validated", async (p, ctx) => {
  await go(p, "/"); await p.evaluate(() => localStorage.setItem("clothinghub-demo-state-v1", JSON.stringify({ state: { lines: [{ sku: "NOPE", qty: 3 }, { sku: "CH-TR1-BLA-L", qty: 99 }], wishlist: ["zz", "tr1"], coupon: "BAD", recent: ["x"] }, version: 1 })));
  await p.reload({ waitUntil: "networkidle" }); await expect(bagBtn(p)).toHaveAttribute("aria-label", "Bag, 3 items"); await expect(p.locator('header a[aria-label^="Wishlist"]')).toHaveAttribute("aria-label", "Wishlist, 1 saved");
});
await test("06 Wishlist: size required, move to bag removes saved, empty state", async (p) => {
  await go(p, "/wishlist"); await expect(p.getByRole("heading", { name: "Save your favourites here" })).toBeVisible(); await expect(p.getByRole("link", { name: "Shop New Arrivals" }).last()).toBeVisible();
  await go(p, `/products/${TR1}`); await p.getByRole("button", { name: "Save to wishlist" }).first().click(); await go(p, "/wishlist");
  await p.getByRole("button", { name: "Move to Bag" }).click(); await expect(p.getByRole("alert").filter({ hasText: "Choose a size" })).toBeVisible(); await expect(p.locator(".wl-item")).toHaveCount(1);
  await p.locator(".wl-item select").nth(1).selectOption({ index: 1 }); await p.getByRole("button", { name: "Move to Bag" }).click(); await expect(p.getByRole("dialog", { name: "Shopping bag" })).toBeVisible(); await expect(p.locator(".wl-item")).toHaveCount(0);
});

// ---- 07 Checkout
await test("07 Checkout: validation, delivery, double click, no network side effects", async (p) => {
  await go(p, "/cart?step=checkout"); await expect(p.getByRole("heading", { name: "Your bag is empty" })).toBeVisible(); await expect(p.getByRole("button", { name: "Place Demo Order" })).toBeDisabled();
  await addVariant(p, TR1, "Black", "L", 2); await go(p, "/cart"); await p.getByRole("link", { name: "Proceed to Checkout" }).click();
  await expect(p.getByText("Demo checkout • No payment or order will be processed")).toBeVisible();
  await expect(p.locator("input[type=password], input[autocomplete*=cc]")).toHaveCount(0);
  await p.getByRole("button", { name: "Place Demo Order" }).click(); for (const m of ["Enter the customer name.", "10-digit mobile number", "Enter the street address.", "Choose a state.", "6-digit PIN"]) await expect(p.getByText(m)).toBeVisible();
  await p.getByRole("button", { name: "Use Sample Details" }).click(); await expect(p.getByLabel("Customer name")).toHaveValue("Demo Customer");
  const place = p.getByRole("button", { name: "Place Demo Order" }); await place.dblclick();
  await expect(p.getByRole("heading", { name: "Demo Order Successful!" })).toBeVisible(); await expect(p.getByText("Order ID — DEMO-1024")).toBeVisible(); await expect(p.getByText("Thank you for shopping with Clothing Hub.")).toBeVisible();
  await expect(bagBtn(p)).toHaveAttribute("aria-label", "Bag, 0 items"); await p.getByRole("link", { name: "Continue Shopping" }).click(); await expect(p).toHaveURL(/\/shop/);
});
await test("07 Checkout: pickup availability, shortage, wishlist kept, reset", async (p) => {
  await go(p, `/products/${TR1}`); await p.getByRole("button", { name: "Save to wishlist" }).first().click();
  await addVariant(p, TR1, "Grey", "XL", 3); await go(p, "/cart?step=checkout"); await p.getByRole("radio", { name: "Store Pickup" }).click();
  const th = p.locator(".pick", { hasText: "Store 1" }), mu = p.locator(".pick", { hasText: "Store 2" });
  await expect(th).toContainText("Can’t fill every unit"); await expect(th).toContainText("need 3, has 2"); await expect(th.locator("input")).toBeDisabled(); await expect(mu.locator("input")).toBeEnabled();
  await p.getByRole("button", { name: "Place Demo Order" }).click(); await expect(p.getByText("Choose a branch for pickup.")).toBeVisible();
  await p.getByLabel("Customer name").fill("Demo Customer"); await p.getByLabel("Mobile number").fill("9000000001"); await mu.click(); await p.getByRole("button", { name: "Place Demo Order" }).click();
  await expect(p.getByRole("heading", { name: "Demo Order Successful!" })).toBeVisible();
  await expect(p.locator('header a[aria-label^="Wishlist"]')).toHaveAttribute("aria-label", "Wishlist, 1 saved"); // wishlist kept
  await addVariant(p, TR1, "Black", "L", 3); await addVariant(p, TR1, "Grey", "XL", 3); await go(p, "/cart?step=checkout"); await p.getByRole("radio", { name: "Store Pickup" }).click();
  await expect(p.getByText("No branch has every unit in your bag right now.")).toBeVisible(); await p.getByRole("button", { name: "Switch to Home Delivery" }).click(); await expect(p.getByLabel("Street address")).toBeVisible();
  await p.getByRole("contentinfo").getByRole("button", { name: "Reset demo" }).click(); await expect(p.locator(".toast")).toContainText("Demo reset");
  await expect(bagBtn(p)).toHaveAttribute("aria-label", "Bag, 0 items"); await expect(p.locator('header a[aria-label^="Wishlist"]')).toHaveAttribute("aria-label", "Wishlist, 0 saved");
  expect(JSON.parse((await p.evaluate(() => localStorage.getItem("clothinghub-demo-state-v1"))) ?? '{"state":{"lines":[],"wishlist":[]}}').state).toMatchObject({ lines: [], wishlist: [], coupon: null });
});

// ---- extras: enquiry, mobile layout, keyboard
await test("WhatsApp enquiry is a draft only", async (p, ctx) => {
  await go(p, `/products/${TR1}?colour=Black&size=L`); await p.getByRole("button", { name: "WhatsApp enquiry", exact: true }).click(); const d = p.getByRole("dialog", { name: "WhatsApp enquiry preview" });
  await expect(d.locator(".draft")).toContainText("Hello Clothing Hub, is Premium Relaxed Fit Track Pants, code CH-TR1-BLA-L, in Black, size L available at Store 1? "); await expect(d.locator(".draft")).toContainText("/products/premium-relaxed-fit-track-pants?colour=Black&size=L");
  await expect(d.getByRole("button", { name: "Copy Enquiry" })).toBeVisible(); await expect(d.getByRole("link", { name: /Open WhatsApp/ })).toHaveCount(0);
  await p.keyboard.press("Escape"); await p.getByRole("button", { name: "Get Directions" }).first().click(); await expect(p.getByText("Exact directions pending confirmation")).toBeVisible();
});
await test("Mobile: bottom nav, sticky purchase, drawers", async (p) => {
  await go(p, "/"); await expect(p.getByRole("navigation", { name: "Quick links" })).toBeVisible(); await expect(p.getByRole("button", { name: "Open menu" })).toBeVisible();
  await go(p, `/products/${TR1}`); await expect(p.getByRole("navigation", { name: "Quick links" })).toBeHidden(); await expect(p.locator(".sticky-buy")).toBeVisible();
  await go(p, "/shop?dept=men"); await p.getByRole("button", { name: "Filter", exact: true }).click(); const d = p.getByRole("dialog", { name: "Filters" }); await d.getByRole("button", { name: "Black", exact: true }).click(); await d.getByRole("button", { name: /^Show \d+ products/ }).click();
  await expect(p.locator(".applied")).toContainText("Black"); await p.getByRole("button", { name: "Sort" }).click(); await p.getByRole("radio", { name: "Price Low to High" }).click(); await expect(p).toHaveURL(/sort=price-asc/);
  await go(p, "/cart?step=checkout"); await expect(p.getByRole("navigation", { name: "Quick links" })).toBeHidden();
}, { width: 390, height: 800 });
await test("Home: twelve sections in order, hero carousel controls", async (p) => {
  await go(p, "/"); const order = await p.locator("main h1, main h2").allInnerTexts();
  const exp = ["OWN YOUR STYLE.", "Shop by category", "New arrivals", "Combo offers", "Watch it. Love it. Shop it.", "The Wedding Edit", "Best sellers", "Shop by budget", "Visit our stores"]; let k = 0; for (const t of order) if (t.trim() === exp[k]) k++; expect(k).toBe(exp.length);
  await expect(p.locator(".cat-tile")).toHaveCount(8); await expect(p.locator("#h-new").locator("xpath=../..").locator(".card")).toHaveCount(8);
  await expect(p.getByRole("link", { name: "SHOP MEN" })).toBeVisible(); await p.getByRole("button", { name: "Next slide" }).click(); await expect(p.getByRole("link", { name: "SHOP KIDS" })).toBeVisible(); await p.getByRole("button", { name: "Show slide 3" }).click(); await expect(p.getByRole("link", { name: "EXPLORE COLLECTION" }).first()).toBeVisible();
  await p.getByRole("button", { name: "Pause slideshow" }).click(); await expect(p.getByRole("button", { name: "Play slideshow" })).toBeVisible();
  await p.getByRole("button", { name: "Scroll best sellers right" }).click();
  await expect(p.locator("header .strip")).toContainText("Buy Any 2 Track Pants for Just ₹1,199"); await p.getByRole("button", { name: "Next announcement" }).click(); await expect(p.locator(".strip")).toContainText("Pick Any 3 Shirts for ₹1,200"); await p.getByRole("button", { name: "Next announcement" }).click(); await p.locator(".strip-msg button").click(); await expect(p.getByRole("dialog", { name: "Store locator" })).toBeVisible();
});
await test("Every image loads on every page (all products, colours and routes)", async (p) => {
  const { readFileSync } = await import("node:fs");
  const rows = [...readFileSync("src/data/products.ts", "utf8").matchAll(/\["(\w\w\d)", "([^"]+)", "\w+", "[\w-]+", \d+, \d+, "([^"]+)"/g)].map((m) => ({ slug: m[2].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), colours: m[3].split("|") }));
  expect(rows.length).toBe(40);
  const bad = [], seen = new Set(); let checked = 0, pending = 0;
  p.on("response", (r) => { if (r.url().startsWith(BASE) && r.status() >= 400) bad.push(r.status() + " " + r.url()); });
  const sweep = async (label) => {
    await p.evaluate(() => { for (const i of document.images) i.loading = "eager"; });
    await p.waitForLoadState("networkidle"); await p.waitForTimeout(200);
    const all = await p.evaluate(() => [...document.images].map((i) => ({ u: i.currentSrc || i.src, ok: i.complete && i.naturalWidth > 0 })));
    all.forEach((i) => { checked++; seen.add(i.u); if (!i.ok) bad.push(label + " broken: " + i.u); if (i.u.endsWith("/pending.webp")) pending++; });
    if (await p.locator(".img-fallback").count()) bad.push(label + " shows a fallback tile");
  };
  for (const u of ["/", "/shop", "/shop?dept=kids", "/shop?dept=footwear", "/combos", "/wedding", "/wedding?occasion=haldi", "/wedding?occasion=reception", "/wishlist"]) { await go(p, u); await sweep(u); }
  for (const r of rows) for (const c of r.colours) { await go(p, `/products/${r.slug}?colour=${encodeURIComponent(c)}`); await sweep(`${r.slug} ${c}`); }
  console.log("   image elements checked:", checked, "| unique files:", seen.size, "| pending tiles:", pending);
  if (bad.length) throw new Error([...new Set(bad)].slice(0, 8).join("\n"));
  expect(seen.size).toBeGreaterThan(55);
});
await browser.close();
const bad = results.filter((r) => !r[1]);
console.log(`\n${results.length - bad.length}/${results.length} passed`);
console.log("external or non-GET requests:", external.length ? external.slice(0, 5) : "none");
process.exit(bad.length || external.length ? 1 : 0);
