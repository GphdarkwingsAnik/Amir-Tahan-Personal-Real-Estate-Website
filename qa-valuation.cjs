const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");

const DIST = path.join(__dirname, "dist");
const SHOTS = "./shots";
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
  const urlPath = decodeURIComponent(req.url.split("?")[0]);
  let relative = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  if (relative.endsWith("/")) relative += "index.html";
  const file = path.join(DIST, relative);
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("not found");
      return;
    }
    res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const report = [];
const ok = (name, value, extra = "") => {
  const line = `${value ? "PASS" : "FAIL"}  ${name}${extra ? " :: " + extra : ""}`;
  report.push(line);
  console.log(line);
};

(async () => {
  await new Promise((resolve) => server.listen(4322, resolve));
  const browser = await chromium.launch(
    process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {},
  );
  const errors = [];
  const requests = [];

  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 950 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await ctx.newPage();
  page.on("console", (message) => {
    if (message.type() === "error") errors.push("console: " + message.text());
  });
  page.on("pageerror", (error) => errors.push("pageerror: " + error.message));
  page.on("request", (request) => requests.push(request.url()));

  await page.goto("http://localhost:4322/", { waitUntil: "networkidle" });
  await wait(1200);

  ok("home title", (await page.title()).includes("امیر طهان"));
  const teaser = page.getByRole("heading", { name: /برآورد اولیهٔ قیمت ملک/ });
  ok("home valuation teaser visible", await teaser.isVisible());
  const homeChunk = requests.some((url) => url.includes("ValuationPage"));
  ok("valuation chunk not loaded on home", !homeChunk);
  await page.screenshot({ path: `${SHOTS}/v0-home-teaser.png`, fullPage: false });

  const headerTool = page.locator("header").getByRole("link", { name: /برآورد قیمت/ });
  ok("header tool link present", (await headerTool.count()) === 1);

  await page.getByRole("link", { name: /شروع برآورد قیمت/ }).click();
  await page.waitForURL("**/arzyabi/");
  await page.waitForLoadState("networkidle");
  await wait(1200);

  ok("tool direct URL", page.url().endsWith("/arzyabi/"), page.url());
  ok("tool title", (await page.title()).includes("برآورد قیمت ملک"));
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  ok("tool canonical", canonical === "https://tahanam.info/arzyabi/", canonical || "missing");
  const h1 = await page.getByRole("heading", { level: 1 }).innerText();
  ok("tool h1", h1.includes("قیمت ملک خود در مشهد"), h1.replace(/\n/g, " "));
  const overflow = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  ok("tool desktop no h-overflow", overflow.sw <= overflow.cw + 1, JSON.stringify(overflow));
  const sectionLink = await page
    .locator("header")
    .getByRole("link", { name: "درباره من" })
    .getAttribute("href");
  ok("header sections link home from tool", sectionLink === "/#about", sectionLink || "missing");

  await page.screenshot({ path: `${SHOTS}/v1-tool-desktop.png` });

  // نقشهٔ شهر → منطقه → محله
  const districtZones = page.locator('path[role="button"][aria-label^="نمایش محله‌های"]');
  ok(
    "city district zones rendered",
    (await districtZones.count()) === 13,
    `count=${await districtZones.count()}`,
  );
  const cityStatus = await page.locator('#valuation-wizard [role="status"]').first().innerText();
  ok("city hint visible", cityStatus.includes("مناطق مشهد"), cityStatus);

  // کلیک روی خودِ نقشه: منطقه و بعد محله (هم ماوس و هم لمس)
  await page
    .locator('path[role="button"][aria-label="نمایش محله‌های منطقه ۹"]')
    .click({ force: true });
  await page.waitForFunction(
    () => document.querySelectorAll('path[role="button"][aria-label^="انتخاب محله"]').length > 10,
    null,
    { timeout: 15000 },
  );
  const mapDistrict = await page.locator("#val-area").inputValue();
  ok("map click opens district", mapDistrict === "5722613", mapDistrict || "empty");

  await page
    .locator('path[role="button"][aria-label="انتخاب محله حافظ"]')
    .click({ force: true });
  await wait(500);
  const mapHood = await page.locator("#val-hood").inputValue();
  ok("map click selects neighborhood in district", mapHood === "حافظ", mapHood || "empty");
  await page.getByRole("button", { name: "بازگشت به نقشه شهر" }).click();
  await wait(500);

  await page.getByRole("button", { name: "منطقه ۹", exact: true }).click();
  await page.waitForFunction(
    () => document.querySelectorAll('path[role="button"][aria-label^="انتخاب محله"]').length > 10,
    null,
    { timeout: 15000 },
  );
  const districtStatus = await page.locator('#valuation-wizard [role="status"]').first().innerText();
  const districtHoodZones = await page
    .locator('path[role="button"][aria-label^="انتخاب محله"]')
    .count();
  ok("district opens hoods", districtHoodZones >= 10, `count=${districtHoodZones}; ${districtStatus}`);
  await page.getByRole("button", { name: "حافظ", exact: true }).click({ force: true });
  await wait(600);
  const districtArea = await page.locator("#val-area").inputValue();
  const districtHood = await page.locator("#val-hood").inputValue();
  ok("district area recorded", districtArea === "5722613", districtArea || "empty");
  ok("district hood recorded", districtHood === "حافظ", districtHood || "empty");

  await page.getByRole("button", { name: "بازگشت به نقشه شهر" }).click();
  await wait(500);
  ok("back to city view", (await districtZones.count()) === 13, `count=${await districtZones.count()}`);
  await page.getByRole("button", { name: "قاسم‌آباد", exact: true }).click();
  await wait(700);
  const zones = page.locator('path[role="button"][aria-label^="انتخاب محله"]');
  ok("qasemabad zones rendered", (await zones.count()) === 17, `count=${await zones.count()}`);
  await page.getByRole("button", { name: "انتخاب محله فرهنگیان" }).click({ force: true });
  await wait(600);
  const areaValue = await page.locator("#val-area").inputValue();
  const hoodValue = await page.locator("#val-hood").inputValue();
  const mapStatus = await page.locator('#valuation-wizard [role="status"]').first().innerText();
  ok("map click selects area", areaValue === "ghasemabad", areaValue || "empty");
  ok("map click selects neighborhood", hoodValue === "فرهنگیان", hoodValue || "empty");
  ok("map status reports selection", mapStatus.includes("شناسایی شد"), mapStatus);
  const pinCount = await page.locator('path[fill="#E9C52E"]').count();
  ok("map pin visible", pinCount >= 1, `pins=${pinCount}`);
  await page.screenshot({ path: `${SHOTS}/v2-map-selected.png` });

  // مرحله ۲
  await page.getByRole("button", { name: /^ادامه/ }).click();
  await wait(500);
  ok(
    "step 2 heading",
    (await page.getByRole("heading", { name: /سال ساخت ملک چند است/ }).count()) === 1,
  );
  await page.locator("#val-year").selectOption("1398");
  await page.getByRole("button", { name: /^ادامه/ }).click();
  await wait(500);
  ok(
    "step 3 heading",
    (await page.getByRole("heading", { name: /متراژ و مشخصات ساختمان/ }).count()) === 1,
  );
  await page.locator("#val-sqm").fill("120");
  await page.locator("#val-bedrooms").fill("2");
  await page.locator("#val-floor").fill("3");
  await page.locator("#val-units").fill("2");
  await page.getByRole("button", { name: /^ادامه/ }).click();
  await wait(500);
  ok(
    "step 4 heading",
    (await page.getByRole("heading", { name: /امکانات و نوع سند/ }).count()) === 1,
  );
  await page.getByRole("radio", { name: /بدون پارکینگ/ }).click();
  await page.getByRole("switch", { name: "بالکن" }).click();
  await page.getByRole("button", { name: /^ادامه/ }).click();
  await wait(500);
  const summaryText = await page.locator("#valuation-wizard").innerText();
  ok(
    "step 5 summary",
    summaryText.includes("فرهنگیان") && summaryText.includes("۱۳۹۸") && summaryText.includes("۱۲۰"),
  );
  await page.locator("#val-phone").fill("09123456789");
  await page.getByRole("button", { name: /مشاهده برآورد/ }).click();
  await wait(1400);

  const resultText = await page.locator("main").innerText();
  ok("result rendered", resultText.includes("برآورد آماده شد"));
  ok("result shows factors", resultText.includes("ضرایب اثرگذار"));
  const whatsappHref = await page
    .getByRole("link", { name: /ارسال نتیجه به کارشناس/ })
    .getAttribute("href");
  ok(
    "whatsapp result link",
    Boolean(whatsappHref && whatsappHref.startsWith("https://wa.me/989155553230")),
    whatsappHref || "missing",
  );
  const toolLinkValue = await page.getByLabel("لینک مستقیم برآوردگر").inputValue();
  ok("tool share URL", toolLinkValue.endsWith("/arzyabi/"), toolLinkValue);
  const resultOverflow = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  ok("result no h-overflow", resultOverflow.sw <= resultOverflow.cw + 1, JSON.stringify(resultOverflow));
  await page.screenshot({ path: `${SHOTS}/v3-result-desktop.png` });

  await page.getByRole("button", { name: /کپی خلاصه/ }).click();
  await wait(400);
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  ok(
    "copy summary",
    clipboard.includes("برآورد قیمت ملک") && clipboard.includes("فرهنگیان"),
    clipboard.slice(0, 60),
  );

  await page.getByRole("button", { name: /برآورد دوباره/ }).click();
  await wait(700);
  const stepBadge = await page.locator("#valuation-wizard").getByText(/مرحله ۱ از ۵/).count();
  ok("recalculate resets wizard", stepBadge > 0);

  // بارگذاری مستقیم لینک
  await page.goto("http://localhost:4322/arzyabi/", { waitUntil: "networkidle" });
  await wait(700);
  ok("direct reload works", (await page.getByRole("heading", { level: 1 }).count()) === 1);

  // موبایل
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const mp = await mobile.newPage();
  mp.on("console", (message) => {
    if (message.type() === "error") errors.push("mobile console: " + message.text());
  });
  mp.on("pageerror", (error) => errors.push("mobile pageerror: " + error.message));
  await mp.goto("http://localhost:4322/arzyabi/", { waitUntil: "networkidle" });
  await wait(1000);
  const mOverflow = await mp.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  ok("mobile no h-overflow", mOverflow.sw <= mOverflow.cw + 1, JSON.stringify(mOverflow));
  const mapBox = await mp.locator("svg[aria-label^='نقشهٔ']").boundingBox();
  ok("mobile map visible", Boolean(mapBox && mapBox.height > 150), JSON.stringify(mapBox));
  ok(
    "mobile labels hidden",
    await mp.evaluate(() => {
      const label = document.querySelector(".map-hood-label");
      return !label || getComputedStyle(label).display === "none";
    }),
  );
  await mp.getByRole("button", { name: /^ادامه/ }).click();
  await wait(400);
  const mobileAlert = await mp.locator('[role="alert"]').first().innerText().catch(() => "");
  ok("mobile validation blocks empty step", mobileAlert.includes("محدوده"), mobileAlert);
  await mp.locator("#val-area").selectOption("ghasemabad");
  await wait(300);
  await mp.locator("#val-hood").selectOption("فرهنگیان");
  await wait(200);
  await mp.getByRole("button", { name: /^ادامه/ }).click();
  await wait(500);
  await mp.screenshot({ path: `${SHOTS}/v4-tool-mobile.png` });
  ok(
    "mobile wizard step 2",
    (await mp.getByRole("heading", { name: /سال ساخت/ }).count()) === 1,
  );

  // تبلت
  const tablet = await browser.newContext({ viewport: { width: 834, height: 1112 } });
  const tp = await tablet.newPage();
  await tp.goto("http://localhost:4322/arzyabi/", { waitUntil: "networkidle" });
  await wait(800);
  const tOverflow = await tp.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  ok("tablet no h-overflow", tOverflow.sw <= tOverflow.cw + 1, JSON.stringify(tOverflow));
  await tp.screenshot({ path: `${SHOTS}/v5-tool-tablet.png` });

  ok("no console/page errors", errors.length === 0, errors.slice(0, 4).join(" | "));

  console.log(report.join("\n"));
  const failed = report.filter((line) => line.startsWith("FAIL"));
  console.log(`\n${report.length - failed.length}/${report.length} checks passed`);

  await browser.close();
  server.close();
  process.exit(failed.length ? 1 : 0);
})().catch((error) => {
  console.error("QA crashed:", error);
  server.close();
  process.exit(2);
});
