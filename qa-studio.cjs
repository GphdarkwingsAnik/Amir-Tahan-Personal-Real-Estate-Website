const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");

const DIST = path.join(__dirname, "dist");
const SHOTS = "/tmp/shots2";
fs.mkdirSync(SHOTS, { recursive: true });
const types = { ".html": "text/html", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".xml": "application/xml", ".txt": "text/plain", ".webmanifest": "application/manifest+json" };
const server = http.createServer((req, res) => {
  const url = req.url.split("?")[0].split("#")[0];
  fs.readFile(path.join(DIST, url === "/" ? "index.html" : url), (err, data) => {
    if (err) { res.writeHead(404); res.end("nf"); return; }
    res.writeHead(200, { "Content-Type": types[path.extname(url === "/" ? "index.html" : url)] || "application/octet-stream" });
    res.end(data);
  });
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise((r) => server.listen(4322, r));
  const browser = await chromium.launch();
  const errors = [];
  const report = [];
  const ok = (n, v, extra = "") => report.push(`${v ? "PASS" : "FAIL"}  ${n}${extra ? " :: " + extra : ""}`);

  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 950 },
    permissions: ["clipboard-read", "clipboard-write"],
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  await page.goto("http://localhost:4322/", { waitUntil: "networkidle" });
  await wait(1200);

  // test fixture built in-browser (never shipped with the project)
  const dataUrl = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 1120; c.height = 1500;
    const x = c.getContext("2d");
    x.fillStyle = "#000"; x.fillRect(0, 0, 1120, 1500);
    const g = x.createLinearGradient(0, 300, 0, 1500);
    g.addColorStop(0, "#22409A"); g.addColorStop(1, "#16255C");
    x.fillStyle = g; x.fillRect(150, 620, 820, 880);
    x.fillStyle = "#E8B48C"; x.beginPath(); x.ellipse(560, 400, 190, 240, 0, 0, 7); x.fill();
    x.fillStyle = "#2A2320"; x.beginPath(); x.ellipse(560, 240, 195, 130, 0, 0, 7); x.fill();
    x.fillStyle = "#101820"; x.fillRect(430, 360, 70, 26); x.fillRect(620, 360, 70, 26);
    return c.toDataURL("image/png");
  });
  const fixture = { name: "test-portrait.png", mimeType: "image/png", buffer: Buffer.from(dataUrl.split(",")[1], "base64") };

  // ---- studio ----
  await page.goto("http://localhost:4322/#portrait", { waitUntil: "networkidle" });
  await wait(1000);
  const emptyState = await page.getByText("تصویر پرتره را این‌جا رها کنید").isVisible();
  ok("studio empty state", emptyState);
  await page.screenshot({ path: `${SHOTS}/s1-empty.png` });

  await page.locator('input[type="file"]').setInputFiles(fixture);
  await wait(1400);
  const canvasVisible = await page.locator("canvas").first().isVisible();
  const metaText = await page.locator("text=ابعاد اصلی").locator("..").innerText();
  ok("import renders canvas", canvasVisible && metaText.includes("۱۱۲۰"), metaText.replace(/\n/g, " "));
  await wait(700);
  const sizeText = await page.locator("text=حجم تقریبی").locator("..").innerText();
  ok("live output size computed", /کیلوبایت/.test(sizeText) && !/—/.test(sizeText), sizeText.replace(/\n/g, " "));
  await page.screenshot({ path: `${SHOTS}/s2-imported.png` });

  const hash = () => page.evaluate(() => document.querySelector("canvas").toDataURL().length + ":" + document.querySelector("canvas").toDataURL().slice(500, 560));
  const before = await hash();
  await page.locator('input[type="range"]').first().focus();
  for (let i = 0; i < 25; i++) await page.keyboard.press("ArrowLeft"); // RTL: ArrowLeft increases
  await wait(600);
  const afterZoom = await hash();
  ok("zoom slider changes render", before !== afterZoom);

  const warmth = page.locator("#sl-گرمای-رنگ");
  await warmth.focus();
  for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowLeft");
  await wait(600);
  ok("warmth slider changes render", (await hash()) !== afterZoom);

  await page.getByRole("button", { name: "مربع ۱:۱" }).click();
  await wait(700);
  const dims = await page.evaluate(() => { const c = document.querySelector("canvas"); return c.width + "x" + c.height; });
  ok("aspect switch", dims === "900x900", dims);
  await page.getByRole("button", { name: "پرتره ۳:۴" }).click();
  await wait(500);

  await page.getByRole("switch", { name: /خطوط راهنما/ }).click();
  await wait(400);
  const guidesOn = await page.getByRole("switch", { name: /خطوط راهنما/ }).getAttribute("aria-checked");
  ok("guides toggle", guidesOn === "true");
  await page.screenshot({ path: `${SHOTS}/s3-guides.png` });

  const cmp = page.getByRole("button", { name: /مقایسه با اصل/ });
  await cmp.hover(); await page.mouse.down();
  await wait(500);
  const cmpBadge = await page.getByText("تصویر اصلی", { exact: true }).isVisible();
  await page.mouse.up();
  await wait(400);
  ok("hold-to-compare original", cmpBadge);

  await page.getByRole("button", { name: "ادیتوریال" }).click();
  await wait(600);
  ok("preset applies", (await hash()) !== afterZoom);
  await page.getByRole("button", { name: "استودیو سرمه‌ای" }).click();
  await wait(500);
  await page.getByRole("button", { name: "پیشنهاد تصادفی" }).click();
  await wait(500);
  await page.getByRole("button", { name: "بازنشانی" }).click();
  await wait(500);
  await page.screenshot({ path: `${SHOTS}/s4-graded.png` });

  // apply -> site
  await page.getByRole("button", { name: "اعمال روی سایت" }).click();
  await wait(900);
  const applied = await page.getByText(/تصویر روی سایت اعمال شد/).isVisible();
  ok("apply to site toast", applied);

  // exports
  const dl1 = page.waitForEvent("download", { timeout: 8000 }).catch(() => null);
  await page.getByRole("button", { name: "خروجی WebP سایت" }).click();
  const d1 = await dl1;
  ok("export webp", Boolean(d1) && d1.suggestedFilename() === "amir-tahan.webp", d1 ? d1.suggestedFilename() : "none");
  const dl2 = page.waitForEvent("download", { timeout: 8000 }).catch(() => null);
  await page.getByRole("button", { name: "خروجی پوستر برند (JPG)" }).click();
  const d2 = await dl2;
  ok("export poster jpg", Boolean(d2) && d2.suggestedFilename() === "amir-tahan-poster.jpg", d2 ? d2.suggestedFilename() : "none");
  if (d2) { await d2.saveAs(`${SHOTS}/poster.jpg`); }

  await page.getByRole("button", { name: /کپی تنظیمات/ }).click();
  await wait(500);
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  let parsed = null; try { parsed = JSON.parse(clip); } catch { /* noop */ }
  ok("copy settings JSON", parsed && typeof parsed.zoom === "number", clip.slice(0, 40).replace(/\n/g, " "));

  const pubTarget = page.getByText("src/assets/portrait/amir-tahan.webp").first();
  if (!(await pubTarget.isVisible().catch(() => false))) {
    await page.getByRole("button", { name: /انتشار دائمی روی سایت/ }).click();
    await wait(600);
  }
  const publishVisible = await pubTarget.isVisible();
  ok("publish instructions", publishVisible);
  await page.screenshot({ path: `${SHOTS}/s5-publish.png`, fullPage: true });

  // back to site: hero portrait live
  await page.getByRole("button", { name: "بازگشت به سایت" }).click();
  await wait(1600);
  const heroImg = await page.evaluate(() => {
    const el = document.querySelector("#hero img");
    if (!el) return null;
    return { src: el.src.slice(0, 22), w: el.naturalWidth, h: el.naturalHeight, blend: getComputedStyle(el).mixBlendMode };
  });
  ok("hero shows applied portrait", Boolean(heroImg) && heroImg.w > 0 && heroImg.blend === "lighten", JSON.stringify(heroImg));
  const aboutAvatar = await page.evaluate(() => {
    const el = document.querySelector("#about img");
    return el ? el.naturalWidth > 0 : false;
  });
  ok("about avatar shows portrait", aboutAvatar);
  await page.screenshot({ path: `${SHOTS}/s6-hero-portrait.png` });

  // persistence
  await page.reload({ waitUntil: "networkidle" });
  await wait(1500);
  const persisted = await page.evaluate(() => {
    const el = document.querySelector("#hero img");
    return el ? el.naturalWidth > 0 : false;
  });
  ok("portrait persists after reload", persisted);
  await page.screenshot({ path: `${SHOTS}/s7-hero-reload.png` });

  // mobile studio
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true });
  const mp = await mctx.newPage();
  mp.on("pageerror", (e) => errors.push("mobile pageerror: " + e.message));
  mp.on("console", (m) => { if (m.type() === "error") errors.push("mobile console: " + m.text()); });
  await mp.goto("http://localhost:4322/#portrait", { waitUntil: "networkidle" });
  await wait(1200);
  await mp.locator('input[type="file"]').setInputFiles(fixture);
  await wait(1500);
  const mo = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  ok("studio mobile 390 no h-overflow", mo.sw <= mo.cw + 1, JSON.stringify(mo));
  await mp.screenshot({ path: `${SHOTS}/m1-studio.png`, fullPage: false });
  await mp.evaluate(() => window.scrollTo(0, 900));
  await wait(600);
  await mp.screenshot({ path: `${SHOTS}/m2-studio-controls.png` });
  const sliders = await mp.locator('input[type="range"]').count();
  ok("mobile control rail reachable", sliders >= 9, `sliders=${sliders}`);
  await mp.setViewportSize({ width: 320, height: 568 });
  await wait(800);
  const so = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  ok("studio mobile 320 no h-overflow", so.sw <= so.cw + 1, JSON.stringify(so));

  // delete flow back on desktop
  await page.goto("http://localhost:4322/#portrait", { waitUntil: "networkidle" });
  await wait(1400);
  await page.getByRole("button", { name: "حذف تصویر از سایت" }).click();
  await wait(400);
  await page.getByRole("button", { name: "بله، حذف کن" }).click();
  await wait(700);
  await page.getByRole("button", { name: "بازگشت به سایت" }).click();
  await wait(1400);
  const fallback = await page.evaluate(() => ({ img: !!document.querySelector("#hero img"), svg: !!document.querySelector("#hero svg[role='img']") }));
  ok("delete restores brand emblem", !fallback.img && fallback.svg, JSON.stringify(fallback));

  console.log(report.join("\n"));
  console.log("\nERRORS (" + errors.length + "):");
  console.log(errors.slice(0, 15).join("\n") || "none");
  await browser.close();
  server.close();
})();
