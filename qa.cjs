const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");

const DIST = path.join(__dirname, "dist");
const SHOTS = "/tmp/shots";
fs.mkdirSync(SHOTS, { recursive: true });

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".webmanifest": "application/manifest+json",
};

const server = http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  const file = path.join(DIST, url === "/" ? "index.html" : url);
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end("nf"); return; }
    res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise((r) => server.listen(4321, r));
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const errors = [];
  const report = [];
  const ok = (n, v, extra = "") => report.push(`${v ? "PASS" : "FAIL"}  ${n}${extra ? " :: " + extra : ""}`);

  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("requestfailed", (r) => errors.push("reqfail: " + r.url().slice(0, 90) + " " + (r.failure()?.errorText || "")));

  await page.goto("http://localhost:4321/", { waitUntil: "networkidle" });
  await wait(1800);

  // fonts actually applied
  const fontOk = await page.evaluate(async () => {
    await document.fonts.ready;
    return { vazir: document.fonts.check('16px Vazirmatn'), sora: document.fonts.check('16px Sora'), count: document.fonts.size };
  });
  ok("fonts loaded", fontOk.vazir && fontOk.sora, JSON.stringify(fontOk));

  const dir = await page.evaluate(() => document.documentElement.dir + "/" + document.documentElement.lang);
  ok("RTL + fa", dir === "rtl/fa", dir);

  const overflow = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  ok("desktop no h-overflow", overflow.sw <= overflow.cw + 1, JSON.stringify(overflow));

  await page.screenshot({ path: `${SHOTS}/01-hero-desktop.png` });

  // nav scroll
  await page.getByRole("navigation", { name: "ناوبری اصلی" }).getByText("خدمات", { exact: true }).click();
  await wait(1300);
  const servicesTop = await page.evaluate(() => Math.round(document.getElementById("services").getBoundingClientRect().top));
  ok("nav anchor lands below header", servicesTop >= 60 && servicesTop <= 110, `top=${servicesTop}`);
  await page.screenshot({ path: `${SHOTS}/04-services-desktop.png` });

  // services tab switching
  const tabs = page.getByRole("tab");
  const tabCount = await tabs.count();
  await tabs.nth(2).click();
  await wait(700);
  const panelText = await page.locator('[role="tabpanel"]').innerText();
  ok("service tabs", tabCount === 4 && panelText.includes("سرمایه‌گذاری"), `tabs=${tabCount}`);
  await page.screenshot({ path: `${SHOTS}/05-services-tab3.png` });

  // keyboard tab nav
  await page.locator('[role="tab"][aria-selected="true"]').focus();
  await page.keyboard.press("ArrowDown");
  await wait(500);
  const selected = await page.locator('[role="tab"][aria-selected="true"]').innerText();
  ok("tab keyboard nav", selected.includes("ارزش‌افزایی"), selected.split("\n")[0]);

  // about + expertise screenshots
  await page.evaluate(() => document.getElementById("about").scrollIntoView());
  await wait(1200);
  await page.screenshot({ path: `${SHOTS}/02-about-desktop.png` });
  await page.evaluate(() => document.getElementById("expertise").scrollIntoView());
  await wait(1400);
  await page.screenshot({ path: `${SHOTS}/03-expertise-desktop.png` });

  // expertise CTA -> prefills composer
  await page.getByRole("button", { name: /درخواست مشاوره در این حوزه/ }).nth(3).click();
  await wait(1800);
  const pressed = await page.locator('button[aria-pressed="true"]').first().innerText();
  ok("expertise CTA prefills topic", pressed.includes("سرمایه‌گذاری"), pressed);
  await page.screenshot({ path: `${SHOTS}/07-contact-prefill.png` });

  // validation
  await page.getByRole("button", { name: /ارسال در دایرکت اینستاگرام/ }).click();
  await wait(500);
  const alerts = await page.locator('[role="alert"]').allInnerTexts();
  ok("form validation blocks empty submit", alerts.length >= 2, alerts.join(" | "));

  // fill + slider + submit
  await page.locator("#rq-name").fill("سارا رضایی");
  await page.locator("#rq-phone").fill("۰۹۱۵۱۲۳۴۵۶۷");
  await page.locator("#rq-area").fill("قاسم‌آباد، بلوار حجاب");
  const slider = page.locator("#rq-budget");
  await slider.focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await wait(300);
  await page.locator("#rq-note").fill("قصد خرید آپارتمان دو خواب تا دو ماه آینده دارم.");
  const preview = await page.locator("pre").innerText();
  ok("live preview reflects input", preview.includes("سارا رضایی") && preview.includes("۰۹۱۵۱۲۳۴۵۶۷"), preview.split("\n").slice(2, 6).join(" / "));
  await page.screenshot({ path: `${SHOTS}/08-contact-filled.png` });

  const popupPromise = page.waitForEvent("popup", { timeout: 5000 }).catch(() => null);
  await page.getByRole("button", { name: /ارسال در دایرکت اینستاگرام/ }).click();
  const popup = await popupPromise;
  await wait(900);
  const successVisible = await page.getByText("متن درخواست شما آماده شد").isVisible();
  ok("submit -> success state", successVisible);
  ok("instagram DM opened", Boolean(popup) && popup.url().includes("ig.me"), popup ? popup.url() : "no popup");
  if (popup) await popup.close();
  let clip = "";
  try { clip = await page.evaluate(() => navigator.clipboard.readText()); } catch (e) { clip = "unreadable: " + e.message; }
  ok("message copied to clipboard", clip.includes("درخواست مشاوره") && clip.includes("سارا رضایی"), clip.split("\n")[0]);
  await page.screenshot({ path: `${SHOTS}/09-contact-success.png` });

  // reset flow
  await page.getByRole("button", { name: "شروع یک درخواست تازه" }).click();
  await wait(600);
  const nameVal = await page.locator("#rq-name").inputValue();
  ok("reset clears form", nameVal === "", `name="${nameVal}"`);

  // experience + instagram
  await page.evaluate(() => document.getElementById("experience").scrollIntoView());
  await wait(1500);
  const imgOk = await page.evaluate(() => {
    const imgs = [...document.images];
    return imgs.map((i) => ({ src: i.currentSrc.slice(0, 60), ok: i.complete && i.naturalWidth > 0 }));
  });
  ok("images loaded", imgOk.every((i) => i.ok), JSON.stringify(imgOk));
  await page.screenshot({ path: `${SHOTS}/06-experience-desktop.png` });
  await page.evaluate(() => document.getElementById("instagram").scrollIntoView());
  await wait(1300);
  await page.screenshot({ path: `${SHOTS}/10-instagram-desktop.png` });

  // floating contact hidden over contact section, visible elsewhere
  await page.evaluate(() => document.getElementById("contact").scrollIntoView());
  await wait(900);
  const fabOnContact = await page.getByRole("button", { name: "ارتباط با مشاور" }).isVisible().catch(() => false);
  await page.evaluate(() => document.getElementById("expertise").scrollIntoView());
  await wait(1100);
  const fabVisible = await page.getByRole("button", { name: "ارتباط با مشاور" }).isVisible();
  ok("FAB shows away from contact", fabVisible && !fabOnContact, `fab=${fabVisible} onContact=${fabOnContact}`);
  await page.getByRole("button", { name: "ارتباط با مشاور" }).click();
  await wait(700);
  const fabItems = await page.locator("ul >> text=دایرکت اینستاگرام").count();
  ok("FAB expands", fabItems > 0);
  await page.screenshot({ path: `${SHOTS}/11-fab-desktop.png` });
  await page.keyboard.press("Escape");
  await wait(400);

  // footer
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await wait(1200);
  await page.screenshot({ path: `${SHOTS}/12-footer-desktop.png` });
  const links = await page.evaluate(() =>
    [...document.querySelectorAll("a[href]")]
      .map((a) => a.getAttribute("href"))
      .filter((h) => h.startsWith("http") || h.startsWith("tel:") || h.startsWith("mailto:")),
  );
  ok("no empty/placeholder external links", links.every((l) => l.length > 8 && !l.includes("undefined")), `${links.length} links`);

  // ---------------- MOBILE ----------------
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const mp = await mctx.newPage();
  mp.on("console", (m) => { if (m.type() === "error") errors.push("mobile console: " + m.text()); });
  mp.on("pageerror", (e) => errors.push("mobile pageerror: " + e.message));
  await mp.goto("http://localhost:4321/", { waitUntil: "networkidle" });
  await wait(1800);
  const mo = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  ok("mobile 390 no h-overflow", mo.sw <= mo.cw + 1, JSON.stringify(mo));
  await mp.screenshot({ path: `${SHOTS}/m1-hero.png` });

  await mp.getByRole("button", { name: "باز کردن منو" }).click();
  await wait(900);
  const menuVisible = await mp.locator("#mobile-menu").isVisible();
  const bodyLocked = await mp.evaluate(() => document.body.style.overflow === "hidden");
  ok("mobile menu opens + scroll lock", menuVisible && bodyLocked);
  await mp.screenshot({ path: `${SHOTS}/m2-menu.png` });
  await mp.locator("#mobile-menu").getByText("تخصص‌ها").click();
  await wait(1500);
  const menuClosed = !(await mp.locator("#mobile-menu").isVisible().catch(() => false));
  const mtop = await mp.evaluate(() => Math.round(document.getElementById("expertise").getBoundingClientRect().top));
  ok("mobile menu navigates + closes", menuClosed && mtop >= 50 && mtop <= 110, `top=${mtop}`);
  await mp.screenshot({ path: `${SHOTS}/m3-expertise.png` });

  await mp.evaluate(() => document.getElementById("contact").scrollIntoView());
  await wait(1400);
  await mp.screenshot({ path: `${SHOTS}/m4-contact.png` });
  await mp.locator("#rq-name").fill("مهدی");
  await mp.locator("#rq-phone").fill("09151112233");
  await wait(400);
  await mp.screenshot({ path: `${SHOTS}/m5-contact-form.png`, fullPage: false });

  // small mobile
  await mp.setViewportSize({ width: 320, height: 568 });
  await wait(900);
  const so = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  ok("mobile 320 no h-overflow", so.sw <= so.cw + 1, JSON.stringify(so));
  await mp.evaluate(() => window.scrollTo(0, 0));
  await wait(700);
  await mp.screenshot({ path: `${SHOTS}/m6-small-hero.png` });

  // tablet
  const tctx = await browser.newContext({ viewport: { width: 834, height: 1112 } });
  const tp = await tctx.newPage();
  tp.on("pageerror", (e) => errors.push("tablet pageerror: " + e.message));
  await tp.goto("http://localhost:4321/", { waitUntil: "networkidle" });
  await wait(1600);
  const to = await tp.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  ok("tablet 834 no h-overflow", to.sw <= to.cw + 1, JSON.stringify(to));
  await tp.screenshot({ path: `${SHOTS}/t1-hero.png` });
  await tp.evaluate(() => document.getElementById("services").scrollIntoView());
  await wait(1300);
  await tp.screenshot({ path: `${SHOTS}/t2-services.png` });

  // reduced motion
  const rctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  const rp = await rctx.newPage();
  rp.on("pageerror", (e) => errors.push("reduced pageerror: " + e.message));
  await rp.goto("http://localhost:4321/", { waitUntil: "networkidle" });
  await wait(1200);
  const heroOpacity = await rp.evaluate(() => getComputedStyle(document.querySelector("h1")).opacity);
  ok("reduced-motion content visible", heroOpacity === "1", `opacity=${heroOpacity}`);
  await rp.screenshot({ path: `${SHOTS}/r1-reduced.png` });

  console.log(report.join("\n"));
  console.log("\nERRORS (" + errors.length + "):");
  console.log(errors.slice(0, 20).join("\n") || "none");

  await browser.close();
  server.close();
})();
