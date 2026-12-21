const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");

const DIST = path.join(__dirname, "dist");
const SHOTS = "./shots-developers";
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

  // بازنویسی مسیرهای عمیق — دقیقاً مانند ruleهای public/.htaccess
  if (/^developers\/[^/]+\/index\.html$/.test(relative)) relative = "developers/index.html";
  if (/^projects\/[^/]+\/index\.html$/.test(relative)) relative = "projects/index.html";

  const file = path.join(DIST, relative);
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("not found");
      return;
    }
    res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});

let passed = 0;
let failed = 0;
const problems = [];

function check(name, condition, extra) {
  if (condition) {
    passed += 1;
    console.log(`  PASS  ${name}`);
  } else {
    failed += 1;
    problems.push(name + (extra ? ` — ${extra}` : ""));
    console.log(`  FAIL  ${name}${extra ? ` — ${extra}` : ""}`);
  }
}

async function main() {
  await new Promise((resolve) => server.listen(4331, resolve));
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(String(error)));

  const base = "http://localhost:4331";

  console.log("\n[1] صفحهٔ فهرست سازندگان");
  await page.goto(`${base}/developers/`, { waitUntil: "networkidle" });
  await page.waitForSelector("#developers-list");

  check("عنوان صفحه", (await page.title()).includes("سازندگان"));
  check(
    "توضیح متا",
    (await page.locator('meta[name="description"]').getAttribute("content") || "").includes("سازندگان"),
  );
  check("canonical", (await page.locator('link[rel="canonical"]').getAttribute("href")) === `${base.replace("http://localhost:4331", "https://tahanam.info")}/developers/`);
  check("هدر سربرگ", (await page.locator("h1").first().innerText()).includes("سازندگان"));
  check("کارت سازندگان ≥ ۳", (await page.locator("#developers-list article").count()) >= 3);
  check("بخش سازندگان منتخب", (await page.locator("#featured-developers-title").count()) === 1);
  check("لینک پروفایل در کارت", (await page.locator('a[href^="/developers/"]').count()) >= 3);
  check("بدون فرم تماس", (await page.locator('form input[type="tel"], form textarea').count()) === 0);
  await page.screenshot({ path: path.join(SHOTS, "01-list.png"), fullPage: true });

  console.log("\n[2] جستجو و فیلتر");
  const total = await page.locator("#developers-list article").count();
  await page.fill('input[type="search"]', "ملکان");
  await page.waitForTimeout(250);
  const searched = await page.locator("#developers-list article").count();
  check("جستجو نتیجه را کم می‌کند", searched > 0 && searched < total, `${searched}/${total}`);
  await page.fill('input[type="search"]', "عبارتی-که-وجود-ندارد");
  await page.waitForTimeout(250);
  check("حالت خالی نمایش داده می‌شود", (await page.getByText("پیدا نشد").count()) > 0);
  await page.getByRole("button", { name: /نمایش همهٔ سازندگان/ }).click();
  await page.waitForTimeout(250);
  check("بازگشت به همهٔ نتایج", (await page.locator("#developers-list article").count()) === total);

  const citySelect = page.locator("select").first();
  await citySelect.selectOption({ label: "مشهد" });
  await page.waitForTimeout(250);
  check("فیلتر شهر", (await page.locator("#developers-list article").count()) === 3);

  const specialtySelect = page.locator("select").nth(1);
  await specialtySelect.selectOption({ label: "بازسازی" });
  await page.waitForTimeout(250);
  check("فیلتر حوزهٔ تخصصی", (await page.locator("#developers-list article").count()) === 1);

  await page.getByRole("button", { name: /پاک کردن فیلترها/ }).click();
  await page.waitForTimeout(250);
  check("پاک شدن فیلترها", (await page.locator("#developers-list article").count()) === total);
  await page.screenshot({ path: path.join(SHOTS, "02-filtered.png"), fullPage: false });

  console.log("\n[3] پروفایل اختصاصی سازنده");
  await page.goto(`${base}/developers/malekan-group/`, { waitUntil: "networkidle" });
  await page.waitForSelector("h1");
  check("نام سازنده در h1", (await page.locator("h1").first().innerText()).includes("ملکان"));
  check("عنوان متا اختصاصی", (await page.title()).includes("ملکان"));
  check("breadcrumb سازندگان", (await page.locator('a[href="/developers/"]').count()) >= 1);
  check("آمار پروژه‌ها", (await page.getByText("آمار پروژه‌ها").count()) === 1);
  check("بخش وضعیت پروژه", (await page.getByRole("heading", { name: /پروژه‌های (تکمیل‌شده|در حال اجرا|پیش‌فروش)/ }).count()) >= 1);
  check("پین روی نقشه", (await page.locator('g[role="button"][aria-label^="نمایش جزئیات"]').count()) >= 2);
  check("بدون برچسب نقشهٔ نمایشی", (await page.getByText("نقشهٔ نمایشی").count()) === 0);
  check("بدون یادداشت منبع اطلاعات", (await page.getByText("منبع اطلاعات").count()) === 0);
  check("پنل تماس تعاملی سازنده", (await page.locator('a[href^="tel:"]').count()) >= 1);
  check("دکمهٔ کپی شماره", (await page.getByRole("button", { name: /کپی شماره/ }).count()) === 1);
  check("کانال اینستاگرام سازنده", (await page.locator('a[href*="instagram.com"]').count()) >= 1);
  await page.screenshot({ path: path.join(SHOTS, "03-profile.png"), fullPage: true });

  const pin = page.locator('g[role="button"][aria-label^="نمایش جزئیات"]').first();
  await pin.click();
  await page.waitForTimeout(300);
  check("کارت جزئیات پین باز می‌شود", (await page.locator('a[href^="/projects/"]').count()) >= 1);

  console.log("\n[3b] پروفایل گروه طحان (گزارش پژوهشی)");
  await page.goto(`${base}/developers/tahan-group/`, { waitUntil: "networkidle" });
  await page.waitForSelector("h1");
  check("نام طحان در h1", (await page.locator("h1").first().innerText()).includes("طحان"));
  check("شماره تماس منتشرشده", (await page.locator('a[href^="tel:"]').count()) >= 1);
  check(
    "کانال اینستاگرام طحان",
    (await page.locator('a[href*="tahan.building.group"]').count()) >= 1,
  );
  check(
    "پروژههای طحان در پروفایل",
    (await page.locator('a[href^="/projects/"]').count()) >= 3,
  );
  check(
    "یادداشت وضعیت گزارش‌شده",
    (await page.getByText("تأیید نشده").count()) >= 1,
  );
  check(
    "کاور واقعی طحان از پستهای رسمی",
    (await page.locator('img[src*="/developers/tahan/"]').count()) >= 1,
  );
  check(
    "گالری تصاویر طحان",
    (await page.getByRole("heading", { name: "گالری تصاویر" }).count()) === 1,
  );
  check(
    "نقشهٔ پروژههای طحان",
    (await page.getByRole("heading", { name: "موقعیت پروژه‌ها روی نقشه" }).count()) === 1,
  );
  check(
    "پین روی نقشه طحان",
    (await page.locator('g[role="button"][aria-label^="نمایش جزئیات"]').count()) >= 3,
  );

  console.log("\n[3c] پروفایل گروه ماکان (گزارش پژوهشی)");
  await page.goto(`${base}/developers/makan-group/`, { waitUntil: "networkidle" });
  await page.waitForSelector("h1");
  check("نام ماکان در h1", (await page.locator("h1").first().innerText()).includes("ماکان"));
  check(
    "کاور واقعی ماکان از پستهای رسمی",
    (await page.locator('img[src*="/developers/makan/"]').count()) >= 1,
  );
  check(
    "گالری تصاویر ماکان",
    (await page.getByRole("heading", { name: "گالری تصاویر" }).count()) === 1,
  );
  check(
    "نقشهٔ پروژههای ماکان",
    (await page.getByRole("heading", { name: "موقعیت پروژه‌ها روی نقشه" }).count()) === 1,
  );
  check(
    "پین روی نقشه ماکان",
    (await page.locator('g[role="button"][aria-label^="نمایش جزئیات"]').count()) >= 2,
  );
  check("اینستاگرام ماکان", (await page.locator('a[href*="makan_constructionn"]').count()) >= 1);
  check(
    "پروژههای ماکان در پروفایل",
    (await page.locator('a[href^="/projects/"]').count()) >= 2,
  );
  check("هشدار تفکیک ماکان هومز", (await page.getByText("ماکان هومز").count()) >= 1);
  check(
    "بدون شماره تماس ساختگی",
    (await page.locator('section[aria-labelledby="developer-contact-title"] a[href^="tel:"]').count()) === 0,
  );
  await page.screenshot({ path: path.join(SHOTS, "03c-makan.png"), fullPage: true });

  console.log("\n[4] صفحهٔ جزئیات پروژه");
  await page.goto(`${base}/projects/hashemieh-91/`, { waitUntil: "networkidle" });
  await page.waitForSelector("h1");
  check("نام پروژه در h1", (await page.locator("h1").first().innerText()).includes("هاشمیه"));
  check("نشان وضعیت", (await page.getByText("در حال اجرا").count()) >= 1);
  check("مشخصات فنی", (await page.getByText("مشخصات فنی").count()) === 1);
  check("خط زمانی وضعیت", (await page.getByText("وضعیت پروژه").count()) === 1);
  check("لینک پروفایل سازنده", (await page.locator('a[href="/developers/malekan-group/"]').count()) >= 1);
  check("پروژه‌های مرتبط", (await page.locator('a[href^="/projects/"]').count()) >= 2);
  check(
    "کاور واقعی پروژه",
    (await page.locator('img[src*="/developers/malekan/projects/"]').count()) >= 1,
  );
  check(
    "برچسب شفافیت کاور",
    (await page.getByText("تصویر از گالری سازنده").count()) >= 1,
  );
  check(
    "گالری تصاویر پروژه",
    (await page.getByRole("heading", { name: "گالری تصاویر" }).count()) === 1,
  );
  await page.screenshot({ path: path.join(SHOTS, "04-project.png"), fullPage: true });

  console.log("\n[4b] منبع پروژههای گزارشی");
  await page.goto(`${base}/projects/adib-9/`, { waitUntil: "networkidle" });
  await page.waitForSelector("h1");
  check("نام پروژه در h1", (await page.locator("h1").first().innerText()).includes("ادیب"));
  check(
    "لینک منبع پروژه (پست رسمی)",
    (await page.locator('a[href*="instagram.com"][href*="C2kY_lENBCO"]').count()) === 1,
  );
  check(
    "برچسب منبع",
    (await page.getByText("منبع: پست رسمی سازنده").count()) === 1,
  );

  await page.goto(`${base}/projects/falahi-27/`, { waitUntil: "networkidle" });
  await page.waitForSelector("h1");
  check("نام پروژه در h1", (await page.locator("h1").first().innerText()).includes("فلاحی"));
  check(
    "کاور از پست رسمی خود پروژه",
    (await page.locator('img[src*="/developers/tahan/Czgxod5teJ_"]').count()) === 1,
  );
  check(
    "برچسب شفافیت تصویر پروژه",
    (await page.getByText("تصویر از پست رسمی همین پروژه").count()) >= 1,
  );
  await page.screenshot({ path: path.join(SHOTS, "04b-report-project.png"), fullPage: true });

  console.log("\n[5] صفحهٔ ۴۰۴ داخلی");
  await page.goto(`${base}/developers/does-not-exist/`, { waitUntil: "networkidle" });
  await page.waitForSelector("h1");
  check("پیام ۴۰۴", (await page.locator("h1").first().innerText()).includes("در فهرست نیست"));
  check("دکمهٔ بازگشت", (await page.locator('a[href="/developers/"]').count()) >= 1);
  check("robots noindex", ((await page.locator('meta[name="robots"]').getAttribute("content")) || "").includes("noindex"));
  await page.screenshot({ path: path.join(SHOTS, "05-notfound.png"), fullPage: false });

  console.log("\n[6] ناوبری سایت");
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  await page.waitForSelector("#developers-teaser-title");
  check("بخش مستقل سازندگان در خانه", (await page.locator("#developers-teaser-title").count()) === 1);
  check(
    "نوار آمار محاسبه‌شده",
    (await page.locator('section[aria-labelledby="developers-teaser-title"] dl').count()) === 1,
  );
  check(
    "کارت سازندگان منتخب",
    (await page.locator('section[aria-labelledby="developers-teaser-title"] a[href^="/developers/"]').count()) >= 3,
  );
  check("لینک هدر", (await page.locator('header a[href="/developers/"]').count()) >= 1);
  check("لینک فوتر", (await page.locator('footer a[href="/developers/"]').count()) >= 1);
  await page.screenshot({ path: path.join(SHOTS, "06-home-teaser.png"), fullPage: false });

  console.log("\n[7] موبایل");
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
  const mpage = await mobile.newPage();
  const mobileErrors = [];
  mpage.on("console", (message) => {
    if (message.type() === "error") mobileErrors.push(message.text());
  });
  mpage.on("pageerror", (error) => mobileErrors.push(String(error)));
  for (const url of ["/developers/", "/developers/tahan-group/", "/projects/amozegar-74/"]) {
    await mpage.goto(`${base}${url}`, { waitUntil: "networkidle" });
    await mpage.waitForSelector("h1");
    const overflow = await mpage.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    check(`بدون اسکرول افقی ${url}`, overflow <= 1, `overflow=${overflow}`);
  }
  await mpage.screenshot({ path: path.join(SHOTS, "07-mobile.png"), fullPage: true });
  await mobile.close();

  console.log("\n[8] خطاها");
  check("بدون خطای کنسول (دسکتاپ)", consoleErrors.length === 0, consoleErrors.slice(0, 3).join(" | "));
  check("بدون خطای کنسول (موبایل)", mobileErrors.length === 0, mobileErrors.slice(0, 3).join(" | "));

  await browser.close();
  server.close();

  console.log(`\nنتیجه: ${passed} موفق / ${failed} ناموفق`);
  if (failed > 0) {
    problems.forEach((item) => console.log(`  - ${item}`));
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  server.close();
  process.exit(1);
});
