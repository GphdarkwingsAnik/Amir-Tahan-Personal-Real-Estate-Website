/**
 * QA مجلهٔ تخصصی — صفحات عمومی /magazine/، سایت‌مپ پویا، API و پنل CMS.
 * نیازمند سرور PHP لوکال:
 *   php -S 127.0.0.1:8080 -t dist router-local.php
 * اجرا: node qa-magazine.cjs
 */
const { chromium } = require("playwright");

const BASE = process.env.MAG_BASE || "http://127.0.0.1:8080";
const SITE = "https://tahanam.info";
const SHOTS = "./shots-magazine";
require("fs").mkdirSync(SHOTS, { recursive: true });

/**
 * آدرس مطلق سایت از همان config.php خوانده می‌شود (لوکال: سرور QA، زنده: tahanam.info)
 * تا انتظار canonical و سایت‌مپ با پیکربندی واقعی هم‌خوان باشد.
 */
function configuredOrigin() {
  try {
    const raw = require("fs").readFileSync(require("path").join(__dirname, "dist", "api", "config.php"), "utf8");
    const match = raw.match(/'site_url'\s*=>\s*'([^']+)'/);
    if (match) return match[1].replace(/\/+$/, "");
  } catch (error) {
    /* config نبود: همان دامنهٔ اصلی */
  }
  return SITE;
}
const ORIGIN = configuredOrigin();

const TEST_SLUG = "qa-magazine-test-article";
const TEST_TITLE = "مقالهٔ آزمایشی QA مجله";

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

async function getJsonLd(page) {
  return page.evaluate(() => {
    const nodes = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
    const out = [];
    for (const node of nodes) {
      try {
        const parsed = JSON.parse(node.textContent);
        const graph = parsed["@graph"] || [parsed];
        for (const item of graph) out.push(item);
      } catch (error) {
        out.push({ parseError: String(error) });
      }
    }
    return out;
  });
}

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  const badResponses = [];
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const url = (message.location() && message.location().url) || "";
    // 404 /api/developers.php طراحی‌شده است (دادهٔ پنل ساخته نشده؛ صفحه از دادهٔ بستهبندی‌شده استفاده می‌کند)
    if (url.endsWith("/api/developers.php")) return;
    consoleErrors.push(message.text() + (url ? ` @ ${url}` : ""));
  });
  page.on("pageerror", (error) => consoleErrors.push(String(error)));
  page.on("response", (res) => {
    // 404 /api/developers.php طراحی‌شده است: تا فایل دادهٔ پنل ساخته نشود،
    // صفحه از دادهٔ بستهبندی‌شده استفاده می‌کند (فقط در محیط لوکال رخ می‌دهد).
    if (res.status() >= 400 && !res.url().endsWith("/api/developers.php")) {
      badResponses.push(`${res.status()} ${res.url()}`);
    }
  });
  // تأیید همهٔ دیالوگ‌های confirm (حذف مقاله‌ها) — on نه once تا هر دو حذف انجام شود
  page.on("dialog", (dialog) => dialog.accept());

  /* ====================================================================== */
  console.log("\n[1] هاب مجله — /magazine/");
  let response = await page.goto(`${BASE}/magazine/`, { waitUntil: "networkidle" });
  check("وضعیت 200", response.status() === 200, String(response.status()));
  check("عنوان صفحه حاوی «مجله»", (await page.title()).includes("مجله"), await page.title());

  const metaDesc = (await page.locator('meta[name="description"]').getAttribute("content")) || "";
  check("متا دیسکریپشن موجود", metaDesc.length > 80, `${metaDesc.length}`);
  check(
    "canonical هاب",
    (await page.locator('link[rel="canonical"]').getAttribute("href")) === `${ORIGIN}/magazine/`,
  );
  check("robots ایندکس‌پذیر", ((await page.locator('meta[name="robots"]').getAttribute("content")) || "").includes("index, follow"));
  check("og:type website", (await page.locator('meta[property="og:type"]').getAttribute("content")) === "website");
  check("twitter card", (await page.locator('meta[name="twitter:card"]').getAttribute("content")) === "summary_large_image");
  check("og:image مطلق", ((await page.locator('meta[property="og:image"]').getAttribute("content")) || "").startsWith("http"));

  let jsonld = await getJsonLd(page);
  check(
    "JSON-LD CollectionPage",
    jsonld.some((n) => n["@type"] === "CollectionPage"),
  );
  check(
    "JSON-LD BreadcrumbList",
    jsonld.some((n) => n["@type"] === "BreadcrumbList"),
  );
  check(
    "JSON-LD Organization/Person",
    jsonld.some((n) => n["@type"] === "Organization" || n["@type"] === "Person"),
  );

  check("h1 تکی و مناسب", (await page.locator("h1").count()) === 1 && (await page.locator("h1").innerText()).includes("مجله"));
  check("فرم جستجو", (await page.locator('form[action="/magazine/"] input[name="q"]').count()) === 1);
  check("مقالهٔ ویژه نمایش داده می‌شود", (await page.locator(".m-featured").count()) >= 1);
  const cardCount = await page.locator(".m-card").count();
  check("کارت مقاله‌ها ≥ ۷", cardCount >= 7, String(cardCount));
  check("کارت‌ها به /magazine/{slug}/ لینک دارند", (await page.locator('a[href^="/magazine/"]').count()) >= cardCount);
  check("۵ کارت دسته‌بندی", (await page.locator(".m-cat-card").count()) === 5, String(await page.locator(".m-cat-card").count()));
  check("دسته‌ها به /magazine/category/ لینک‌اند", (await page.locator('a[href^="/magazine/category/"]').count()) >= 5);
  check("بخش نویسنده با پرتره", (await page.locator(".m-author-band img").count()) === 1);
  check("CTA مشاوره", (await page.locator('.m-cta-box a[href="/#contact"]').count()) >= 1);
  check("لینک ناوبری «مجله» در هدر", (await page.locator('.m-nav a[href="/magazine/"]').count()) === 1);
  check("منوی موبایل هم مجله دارد", (await page.locator('.m-mobile-menu a[href="/magazine/"]').count()) === 1);
  check("فوتر ابزارها (/arzyabi/ و /ejare/)", (await page.locator('.m-footer a[href="/arzyabi/"]').count()) >= 1 && (await page.locator('.m-footer a[href="/ejare/"]').count()) >= 1);
  check("SPA نیست (بدون #root)", (await page.locator("#root").count()) === 0);
  check("بدون localStorage", (await page.evaluate(() => window.localStorage.length)) === 0);
  check(
    "همهٔ تصاویر alt دارند",
    (await page.locator("img:not([alt])").count()) === 0,
    String(await page.locator("img:not([alt])").count()),
  );
  await page.screenshot({ path: `${SHOTS}/01-hub.png`, fullPage: true });

  /* ====================================================================== */
  console.log("\n[2] صفحهٔ مقاله — SSR و اسکیما");
  const articleUrl = `${BASE}/magazine/estimate-property-price/`;
  response = await page.goto(articleUrl, { waitUntil: "networkidle" });
  check("وضعیت 200", response.status() === 200, String(response.status()));
  check("عنوان حاوی «برآورد قیمت ملک»", (await page.title()).includes("برآورد قیمت ملک"), await page.title());
  check(
    "canonical مقاله",
    (await page.locator('link[rel="canonical"]').getAttribute("href")) === `${ORIGIN}/magazine/estimate-property-price/`,
  );
  const articleDesc = (await page.locator('meta[name="description"]').getAttribute("content")) || "";
  check("متا دیسکریپشن اختصاصی", articleDesc.includes("برآورد") && articleDesc.length > 80, `${articleDesc.length}`);
  check("og:type article", (await page.locator('meta[property="og:type"]').getAttribute("content")) === "article");
  check("og:image مطلق مقاله", ((await page.locator('meta[property="og:image"]').getAttribute("content")) || "").startsWith("http"));

  jsonld = await getJsonLd(page);
  const articleLd = jsonld.find((n) => n["@type"] === "Article");
  check("JSON-LD Article", Boolean(articleLd));
  check("Article: datePublished", Boolean(articleLd && articleLd.datePublished && /^\d{4}-\d{2}-\d{2}$/.test(articleLd.datePublished)));
  check("Article: dateModified", Boolean(articleLd && articleLd.dateModified));
  check("Article: author به Person لینک", Boolean(articleLd && articleLd.author && articleLd.author["@id"]));
  check("BreadcrumbList مقاله", jsonld.some((n) => n["@type"] === "BreadcrumbList" && Array.isArray(n.itemListElement) && n.itemListElement.length >= 3));

  const h1 = await page.locator("h1").innerText();
  check("H1 = عنوان مقاله", h1.includes("برآورد قیمت ملک"), h1);
  check("نانوکرومب دسته", (await page.locator('.m-breadcrumb a[href="/magazine/category/property-valuation/"]').count()) === 1);
  const tocLinks = await page.locator('.m-toc a[href^="#sec-"]').count();
  check("فهرست مطالب ≥ ۳ مورد", tocLinks >= 3, String(tocLinks));
  const h2Count = await page.locator(".m-prose h2").count();
  check("H2 در متن ≥ ۴", h2Count >= 4, String(h2Count));
  check("شناسه‌های sec-N روی تیترها", (await page.locator('.m-prose h2[id^="sec-"]').count()) >= 4);
  check("مقدمه (intro) موجود", ((await page.locator(".m-article-intro").first().innerText()) || "").length > 60);
  const metaLine = await page.locator(".m-article-head .m-meta").innerText();
  check("نویسنده در متای مقاله", metaLine.includes("امیر طهان"));
  check("تاریخ شمسی انتشار", /آذر|۱۴۰/.test(metaLine), metaLine.replace(/\n/g, " | "));
  check("زمان مطالعه", metaLine.includes("دقیقه مطالعه"));
  check("تصویر شاخص با alt", (await page.locator(".m-article-cover img[alt]").count()) === 1);
  check("بخش منابع", (await page.locator(".m-sources").count()) === 1);
  check("کارت نویسنده", (await page.locator(".m-author-card").count()) === 1);
  check("مقالات مرتبط ≥ ۱", (await page.locator(".m-related .m-card").count()) >= 1, String(await page.locator(".m-related .m-card").count()));
  const ctaText = await page.locator(".m-article-cta").innerText();
  check(
    "CTA پایان مقاله (متن دقیق)",
    ctaText.includes("برای بررسی شرایط ملک یا دریافت مشاوره تخصصی، با امیر طهان در ارتباط باشید."),
    ctaText.replace(/\n/g, " | "),
  );
  const proseHtml = await page.locator(".m-prose").innerHTML();
  check("لینک داخلی به /arzyabi/ در متن", proseHtml.includes('href="/arzyabi/"'));
  check(
    "محتوا در HTML اولیه است (SSR — بدون JS)",
    proseHtml.includes("سه نقش متفاوت") || proseHtml.includes("کارشناسی رسمی"),
  );
  check("بدون localStorage", (await page.evaluate(() => window.localStorage.length)) === 0);
  check(
    "همهٔ تصاویر alt دارند",
    (await page.locator("img:not([alt])").count()) === 0,
    String(await page.locator("img:not([alt])").count()),
  );
  await page.screenshot({ path: `${SHOTS}/02-article.png`, fullPage: true });

  // کلیک روی یکی از موارد فهرست مطالب
  await page.locator('.m-toc a[href^="#sec-"]').first().click();
  await page.waitForTimeout(400);
  check("لینک فهرست مطالب کار می‌کند", page.url().includes("#sec-"), page.url());

  /* لینک‌های داخلی طبیعی به ابزارهای سایت، در مقاله‌های مختلف */
  const internalLinks = [
    ["documents-before-buying-property", "/developers/"],
    ["rental-contract-notes", "/ejare/"],
    ["choosing-investment-property", "/arzyabi/"],
  ];
  for (const [slug, href] of internalLinks) {
    await page.goto(`${BASE}/magazine/${slug}/`, { waitUntil: "domcontentloaded" });
    const html = await page.locator(".m-prose").innerHTML();
    check(`لینک داخلی ${href} در مقالهٔ ${slug}`, html.includes(`href="${href}"`));
  }

  /* ====================================================================== */
  console.log("\n[3] دسته‌بندی‌ها و 404 واقعی");
  const categories = [
    "property-valuation",
    "buying-selling",
    "market-analysis",
    "investment",
    "real-estate-education",
  ];
  for (const slug of categories) {
    const res = await page.goto(`${BASE}/magazine/category/${slug}/`, { waitUntil: "domcontentloaded" });
    const ok = res.status() === 200 && (await page.locator("h1").count()) === 1;
    check(`دسته ${slug} → 200 با h1`, ok, `status=${res.status()}`);
    const canon = await page.locator('link[rel="canonical"]').getAttribute("href");
    check(`canonical دسته ${slug}`, canon === `${ORIGIN}/magazine/category/${slug}/`, String(canon));
  }
  await page.goto(`${BASE}/magazine/category/property-valuation/`, { waitUntil: "networkidle" });
  check("کارت مقاله در دسته", (await page.locator(".m-card").count()) >= 1);
  check("breadcrumb دسته", (await page.locator('.m-breadcrumb a[href="/magazine/"]').count()) >= 1);
  await page.screenshot({ path: `${SHOTS}/03-category.png`, fullPage: true });

  response = await page.goto(`${BASE}/magazine/category/no-such-category/`, { waitUntil: "domcontentloaded" });
  check("دستهٔ ناموجود → 404", response.status() === 404, String(response.status()));
  check("متن 404 دسته", (await page.locator("body").innerText()).includes("پیدا نشد"));

  response = await page.goto(`${BASE}/magazine/no-such-article/`, { waitUntil: "domcontentloaded" });
  check("مقالهٔ ناموجود → 404 واقعی", response.status() === 404, String(response.status()));
  check("robots صفحهٔ 404", ((await page.locator('meta[name="robots"]').getAttribute("content")) || "").includes("noindex"));

  response = await page.goto(`${BASE}/magazine/?page=99`, { waitUntil: "domcontentloaded" });
  check("صفحهٔ فهرست ناموجود → 404", response.status() === 404, String(response.status()));

  response = await page.goto(`${BASE}/magazine/category/investment/?page=99`, { waitUntil: "domcontentloaded" });
  check("صفحهٔ دستهٔ ناموجود → 404", response.status() === 404, String(response.status()));

  /* ====================================================================== */
  console.log("\n[4] جستجو");
  response = await page.goto(`${BASE}/magazine/?q=${encodeURIComponent("سند")}`, { waitUntil: "networkidle" });
  check("جستجو 200", response.status() === 200, String(response.status()));
  const searchCards = await page.locator(".m-card").count();
  check("نتیجهٔ جستجو ≥ ۱", searchCards >= 1, String(searchCards));
  check("robots جستجو noindex", ((await page.locator('meta[name="robots"]').getAttribute("content")) || "").startsWith("noindex"));
  const searchCanon = (await page.locator('link[rel="canonical"]').getAttribute("href")) || "";
  check("canonical جستجو شامل q", searchCanon.includes("q="), searchCanon);

  await page.goto(`${BASE}/magazine/?q=${encodeURIComponent("عبارت-بی-نتیجه-کاملا")}`, { waitUntil: "networkidle" });
  check("حالت بدون نتیجه", (await page.locator(".m-empty").count()) >= 1);

  /* ====================================================================== */
  console.log("\n[5] سایت‌مپ پویا و API");
  const sitemapRes = await page.request.get(`${BASE}/sitemap.xml`);
  const sitemapText = await sitemapRes.text();
  check("سایت‌مپ 200", sitemapRes.status() === 200, String(sitemapRes.status()));
  check("شامل URLهای ثابت قبلی", sitemapText.includes(`${SITE}/arzyabi/`) && sitemapText.includes(`${SITE}/developers/`));
  check("شامل هاب مجله", sitemapText.includes(`${ORIGIN}/magazine/`));
  check("شامل مقالهٔ مجله", sitemapText.includes(`${ORIGIN}/magazine/estimate-property-price/`));
  check("شامل دستهٔ مجله", sitemapText.includes(`${ORIGIN}/magazine/category/property-valuation/`));
  check("lastmod واقعی مقاله", /<lastmod>2026-1[12]-\d{2}<\/lastmod>/.test(sitemapText));
  const locCount = (sitemapText.match(/<loc>/g) || []).length;
  check("تعداد URLها ≥ ۱۵", locCount >= 15, String(locCount));
  check(
    "URL تکراری مقاله ندارد",
    sitemapText.split(`${ORIGIN}/magazine/estimate-property-price/`).length - 1 === 1,
  );

  const apiRes = await page.request.get(`${BASE}/api/magazine.php?limit=3`);
  check("API مجله 200", apiRes.status() === 200, String(apiRes.status()));
  const apiBody = await apiRes.json();
  check("API ok=true", apiBody.ok === true);
  check("API ۳ مقاله", Array.isArray(apiBody.articles) && apiBody.articles.length === 3, String(apiBody.articles && apiBody.articles.length));
  check(
    "ساختار مقاله‌های API",
    Boolean(apiBody.articles && apiBody.articles[0] && apiBody.articles[0].slug && apiBody.articles[0].title && apiBody.articles[0].categoryLabel),
  );
  const apiBig = await page.request.get(`${BASE}/api/magazine.php?limit=999`);
  const apiBigBody = await apiBig.json();
  check("سقف limit = ۱۲", apiBigBody.articles.length <= 12, String(apiBigBody.articles.length));

  /* ====================================================================== */
  console.log("\n[6] صفحات موجود دست‌نخورده‌اند");
  const errorsBeforeHome = consoleErrors.length;
  const badBeforeHome = badResponses.length;
  response = await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#magazine-teaser-title", { timeout: 15000 });
  check("صفحهٔ اصلی 200", response.status() === 200, String(response.status()));
  check("لینک «مجله» در هدر صفحهٔ اصلی", (await page.locator('header a[href="/magazine/"]').count()) >= 1);
  const teaserTitle = await page.locator("#magazine-teaser-title").count();
  check("بخش «از مجله تخصصی امیر طهان»", teaserTitle === 1, String(teaserTitle));
  const teaserCards = await page.locator('section[aria-labelledby="magazine-teaser-title"] article').count();
  check("۳ کارت مقاله در تیزر", teaserCards === 3, String(teaserCards));
  check("لینک «همهٔ مقاله‌ها» در تیزر", (await page.locator(`section[aria-labelledby="magazine-teaser-title"] a[href="/magazine/"]`).count()) >= 2);
  check(
    "بدون درخواست ناموفق در صفحهٔ اصلی",
    consoleErrors.length === errorsBeforeHome && badResponses.length === badBeforeHome,
    [...consoleErrors.slice(errorsBeforeHome), ...badResponses.slice(badBeforeHome)].join(" | "),
  );
  await page.screenshot({ path: `${SHOTS}/04-home-teaser.png`, fullPage: false });

  for (const route of ["/arzyabi/", "/ejare/", "/developers/"]) {
    const res = await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
    check(`صفحهٔ ${route} سالم است`, res.status() === 200, String(res.status()));
  }

  const robotsRes = await page.request.get(`${BASE}/robots.txt`);
  const robotsText = await robotsRes.text();
  check("robots.txt همچنان /admin/ و /api/ را مسدود می‌کند", robotsText.includes("Disallow: /admin/") && robotsText.includes("Disallow: /api/"));

  /* ====================================================================== */
  console.log("\n[7] امنیت: پنل بدون ورود");
  const errorsBeforeAdmin = consoleErrors.length;
  response = await page.goto(`${BASE}/admin/magazine.php`, { waitUntil: "domcontentloaded" });
  check("بدون ورود ریدایرکت می‌شود", response.status() === 302 || response.status() === 200, String(response.status()));
  const adminBody = await page.evaluate(() => document.body.innerText);
  check("محتوای پنل لو نمی‌رود", !adminBody.includes("مقالهٔ جدید"));

  /* ====================================================================== */
  console.log("\n[8] ورود به پنل");
  await page.goto(`${BASE}/admin/`, { waitUntil: "networkidle" });
  await page.fill('input[name="user"]', "admin");
  await page.fill('input[name="pass"]', "LocalAdmin123");
  await page.click('button[type="submit"]');
  await page.waitForSelector(".site-header", { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(400);
  const dashboardOk = (await page.locator(".site-header").count()) === 1;
  check("ورود موفق به پنل", dashboardOk, page.url());

  await page.goto(`${BASE}/admin/magazine.php`, { waitUntil: "networkidle" });
  check("فهرست مقاله‌ها باز شد", (await page.locator("table.data tbody tr").count()) >= 7, String(await page.locator("table.data tbody tr").count()));
  check("لینک «مقالهٔ جدید»", (await page.locator('a[href*="edit=0"]').count()) >= 1);
  check("فیلتر وضعیت", (await page.locator('a[href*="status=draft"]').count()) === 1);
  await page.screenshot({ path: `${SHOTS}/05-admin-list.png`, fullPage: true });

  /* ====================================================================== */
  console.log("\n[9] ایجاد، پیش‌نمایش و حذف مقاله");
  await page.goto(`${BASE}/admin/magazine.php?edit=0`, { waitUntil: "networkidle" });
  check("فیلدهای SEO در فرم", (await page.locator('input[name="seo_title"]').count()) === 1);
  check("focus keyword", (await page.locator('input[name="focus_keyword"]').count()) === 1);
  check("canonical", (await page.locator('input[name="canonical_url"]').count()) === 1);
  check("og image", (await page.locator('input[name="og_image"]').count()) === 1);
  check("noindex", (await page.locator('input[name="noindex"]').count()) === 1);
  check("ویرایشگر متن غنی", (await page.locator('#mag-editor[contenteditable="true"]').count()) === 1);
  check("نوار ابزار ویرایشگر", (await page.locator("#mag-toolbar button").count()) >= 8, String(await page.locator("#mag-toolbar button").count()));

  await page.fill('input[name="title"]', TEST_TITLE);
  await page.fill('input[name="slug"]', TEST_SLUG);
  await page.selectOption('select[name="category"]', "market-analysis");
  await page.fill('input[name="excerpt"]', "چکیدهٔ آزمایشی برای بررسی عملکرد CMS مجله در QA.");
  await page.fill('input[name="cover"]', "/developers/tahan/DD2T-68xCMB.jpg");
  await page.fill('input[name="cover_alt"]', "نمای ساختمان مسکونی آزمایشی");
  await page.fill('input[name="seo_title"]', "SEO تست مجله | امیر طهان");
  await page.fill('textarea[name="meta_description"]', "توضیح متا آزمایشی برای بررسی فیلدهای سئوی پنل مدیریت مجله تخصصی.");
  await page.fill('input[name="focus_keyword"]', "آزمون مجله");
  await page.locator("#mag-editor").evaluate((el, value) => {
    el.innerHTML = value;
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }, "<p>این مقاله فقط برای آزمون پنل مدیریت ساخته شده است و پس از تست حذف می‌شود.</p>" +
    "<h2>تیتر آزمایشی اول</h2><p>متن آزمایشی برای بررسی فهرست مطالب.</p>" +
    "<h3>زیرتیتر آزمایشی</h3><p>متن دیگری که باید ذخیره شود.</p>");
  await page.selectOption('select[name="status"]', "published");
  await Promise.all([
    page.waitForURL(new RegExp(`edit=\\d+`), { timeout: 8000 }),
    page.locator('#article-form button[type="submit"]').first().click(),
  ]);
  check("ذخیره و ریدایرکت به ویرایش", /edit=\d+/.test(page.url()), page.url());
  const flash = await page.locator(".flash").first().innerText().catch(() => "");
  check("پیام موفقیت ذخیره", flash.includes("منتشر شد") || flash.includes("ذخیره"), flash);

  const publicRes = await page.goto(`${BASE}/magazine/${TEST_SLUG}/`, { waitUntil: "networkidle" });
  check("مقالهٔ جدید عمومی است (200)", publicRes.status() === 200, String(publicRes.status()));
  check("H1 مقالهٔ جدید", (await page.locator("h1").innerText()) === TEST_TITLE);
  check("تیتر H2 ذخیره‌شده", (await page.locator(".m-prose h2").count()) >= 1);
  check("زیرتیتر H3 ذخیره‌شده", (await page.locator(".m-prose h3").count()) >= 1);
  check("فهرست مطالب مقالهٔ جدید", (await page.locator('.m-toc a[href^="#sec-"]').count()) >= 2);
  check("SEO title در متا", (await page.title()) === "SEO تست مجله | امیر طهان", await page.title());
  check("متا دیسکریپشن ذخیره‌شده", ((await page.locator('meta[name="description"]').getAttribute("content")) || "").includes("توضیح متا آزمایشی"));
  check("دستهٔ انتخابی", (await page.locator('.m-breadcrumb a[href="/magazine/category/market-analysis/"]').count()) === 1);
  await page.screenshot({ path: `${SHOTS}/06-new-article.png`, fullPage: true });

  // پیش‌نویس: عمومی 404 ولی پیش‌نمایش با نشست پنل باز می‌شود
  const DRAFT_SLUG = "qa-magazine-draft-article";
  await page.goto(`${BASE}/admin/magazine.php?edit=0`, { waitUntil: "networkidle" });
  await page.fill('input[name="title"]', "پیش‌نویس آزمایشی QA");
  await page.fill('input[name="slug"]', DRAFT_SLUG);
  await page.selectOption('select[name="category"]', "investment");
  await page.locator("#mag-editor").evaluate((el, value) => {
    el.innerHTML = value;
  }, "<p>متن پیش‌نویس برای بررسی وضعیت پیش‌نویس در پنل مجله.</p>");
  await page.selectOption('select[name="status"]', "draft");
  await Promise.all([
    page.waitForURL(new RegExp(`edit=\\d+`), { timeout: 8000 }),
    page.locator('#article-form button[type="submit"]').first().click(),
  ]);
  check("پیش‌نویس ذخیره شد", /edit=\d+/.test(page.url()), page.url());

  const draftPublic = await page.goto(`${BASE}/magazine/${DRAFT_SLUG}/`, { waitUntil: "domcontentloaded" });
  check("پیش‌نویس عمومی 404 است", draftPublic.status() === 404, String(draftPublic.status()));

  const draftPreview = await page.goto(`${BASE}/magazine/${DRAFT_SLUG}/?preview=1`, { waitUntil: "networkidle" });
  check("پیش‌نمایش پیش‌نویس با نشست پنل 200", draftPreview.status() === 200, String(draftPreview.status()));
  check("پیش‌نمایش noindex است", ((await page.locator('meta[name="robots"]').getAttribute("content")) || "").includes("noindex"));
  check("متن پیش‌نویس نمایش داده می‌شود", (await page.locator(".m-prose").innerText()).includes("پیش‌نویس"));
  await page.screenshot({ path: `${SHOTS}/07-preview.png`, fullPage: false });

  // پیش‌نویس را از فهرست منتشر کن
  await page.goto(`${BASE}/admin/magazine.php`, { waitUntil: "networkidle" });
  const draftRow = page.locator("table.data tbody tr", { hasText: "پیش‌نویس آزمایشی QA" }).first();
  await draftRow.locator('button:has-text("انتشار")').click();
  await page.waitForTimeout(700);
  const afterPublish = await page.goto(`${BASE}/magazine/${DRAFT_SLUG}/`, { waitUntil: "domcontentloaded" });
  check("دکمهٔ انتشار از فهرست کار می‌کند", afterPublish.status() === 200, String(afterPublish.status()));

  // حذف با تأیید (دیالوگ‌ها با handler سراسری بالا accept می‌شوند)
  await page.goto(`${BASE}/admin/magazine.php`, { waitUntil: "networkidle" });
  const testRow = page.locator("table.data tbody tr", { hasText: TEST_TITLE }).first();
  await testRow.locator('button:has-text("حذف")').click();
  await page.waitForTimeout(700);
  const afterDelete = await page.goto(`${BASE}/magazine/${TEST_SLUG}/`, { waitUntil: "domcontentloaded" });
  check("حذف مقاله ← 404 عمومی", afterDelete.status() === 404, String(afterDelete.status()));

  await page.goto(`${BASE}/admin/magazine.php`, { waitUntil: "networkidle" });
  const draftRow2 = page.locator("table.data tbody tr", { hasText: "پیش‌نویس آزمایشی QA" }).first();
  await draftRow2.locator('button:has-text("حذف")').click();
  await page.waitForTimeout(700);
  const remaining = await page.locator("table.data tbody tr", { hasText: "آزمایشی QA" }).count();
  check("هر دو مقالهٔ تستی حذف شدند", remaining === 0, String(remaining));

  /* ====================================================================== */
  console.log("\n[9b] رد کردن CSRF (بدون توکن)");
  const csrfRes = await page.request.post(`${BASE}/admin/magazine.php`, {
    form: { action: "art_delete", id: "1" },
    maxRedirects: 0,
  });
  check("POST بدون CSRF رد می‌شود", csrfRes.status() === 302, String(csrfRes.status()));

  /* ====================================================================== */
  console.log("\n[10] جمع‌بندی");
  // ناوبری‌های عمدی 404 (پیش‌نویس و مقالهٔ حذف‌شدهٔ تستی) خطا محسوب نمی‌شوند
  const unexpectedErrors = consoleErrors
    .slice(errorsBeforeAdmin)
    .filter((text) => !text.includes("/magazine/qa-magazine-"));
  check(
    "بدون خطای کنسول در صفحات مجله",
    unexpectedErrors.length === 0,
    unexpectedErrors.slice(0, 5).join(" | "),
  );

  await browser.close();

  console.log(`\nنتیجه: ${passed} PASS / ${failed} FAIL`);
  if (failed > 0) {
    console.log("\nموارد ناموفق:");
    for (const item of problems) console.log(`  - ${item}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
