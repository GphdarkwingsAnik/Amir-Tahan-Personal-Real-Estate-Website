<?php
/**
 * صفحهٔ مقاله — /magazine/{slug}/
 * رندر کاملاً سمت سرور: متا، کنونیکال، OG و JSON-LD همگی در HTML اولیه‌اند.
 * مقاله‌های پیش‌نویس فقط با نشست معتبر پنل (preview=1) نمایش داده می‌شوند.
 */
declare(strict_types=1);

require __DIR__ . '/lib.php';
require __DIR__ . '/_layout.php';

/** نشست پنل برای پیش‌نمایش مقالهٔ منتشرنشده — همان نام کوکیِ admin/_guard.php. */
function mag_preview_session_ok(): bool
{
    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_name('at_admin');
        $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'httponly' => true,
            'samesite' => 'Lax',
            'secure' => $secure,
        ]);
        session_start();
    }
    return !empty($_SESSION['at_admin']);
}

function mag_not_found(): void
{
    http_response_code(404);
    mag_page_head([
        'title' => 'مقاله پیدا نشد | مجله امیر طهان',
        'description' => 'مقالهٔ درخواستی در مجلهٔ امیر طهان وجود ندارد یا حذف شده است.',
        'canonical' => mag_base_url() . '/magazine/',
        'robots' => 'noindex, follow',
        'active' => 'magazine',
    ]);
    ?>
    <main id="main" class="m-section" style="padding-top:calc(var(--header-h) + 60px)">
      <div class="shell">
        <div class="m-empty">
          <strong>این مقاله پیدا نشد.</strong>
          <p>شاید حذف شده یا آدرس آن تغییر کرده باشد.</p>
          <p><a class="btn btn-gold" href="/magazine/" style="margin-top:10px">بازگشت به مجله</a></p>
        </div>
      </div>
    </main>
    <?php
    mag_page_foot();
    exit;
}

$slug = at_clean_text(rawurldecode((string) ($_GET['slug'] ?? '')), 160);
$wantsPreview = isset($_GET['preview']);
$preview = false;
if ($wantsPreview) {
    $preview = mag_preview_session_ok();
    header('X-Robots-Tag: noindex, nofollow');
}

if ($slug === '') {
    mag_not_found();
}

try {
    $article = mag_by_slug($slug, $preview);
} catch (Throwable $error) {
    $article = null;
}

if ($article === null) {
    mag_not_found();
}

$categories = mag_categories();
$catSlug = (string) $article['category'];
$catLabel = mag_category_label($catSlug);
$hasCategory = $catLabel !== '';

$built = mag_build_toc((string) $article['body']);
$bodyHtml = $built['html'];
$toc = $built['toc'];

$related = mag_related($article, 3);

$readTime = mag_read_time((string) $article['body']);
$publishDate = mag_fa_date($article['publish_at'] ?? $article['created_at'] ?? null);
$publishIso = $article['publish_at'] ?? $article['created_at'];
$updatedDate = mag_fa_date($article['updated_at'] ?? null);
$updatedIso = $article['updated_at'] ?? $publishIso;

$excerpt = mag_excerpt($article, 240);
$seoTitle = trim((string) $article['seo_title']) !== ''
    ? (string) $article['seo_title']
    : (string) $article['title'] . ' | مجله امیر طهان';
$metaDesc = trim((string) $article['meta_description']) !== ''
    ? (string) $article['meta_description']
    : $excerpt;

$canonical = trim((string) $article['canonical_url']) !== ''
    ? (string) $article['canonical_url']
    : mag_article_url($slug);

$noindex = !empty($article['noindex']) || $preview;
$ogImage = trim((string) $article['og_image']) !== ''
    ? (string) $article['og_image']
    : mag_base_url() . (string) ($article['cover'] !== '' ? $article['cover'] : '/og-image.jpg');
if (!preg_match('#^https?://#i', $ogImage)) {
    $ogImage = mag_base_url() . '/' . ltrim($ogImage, '/');
}

$breadcrumb = [['name' => 'خانه', 'url' => mag_base_url() . '/']];
if ($hasCategory) {
    $breadcrumb[] = ['name' => 'مجله', 'url' => mag_base_url() . '/magazine/'];
    $breadcrumb[] = ['name' => $catLabel, 'url' => mag_category_url($catSlug)];
    $breadcrumb[] = ['name' => (string) $article['title'], 'url' => mag_article_url($slug)];
} else {
    $breadcrumb[] = ['name' => 'مجله', 'url' => mag_base_url() . '/magazine/'];
    $breadcrumb[] = ['name' => (string) $article['title'], 'url' => mag_article_url($slug)];
}

$jsonld = [
    mag_breadcrumb_jsonld($breadcrumb),
    [
        '@type' => 'Article',
        '@id' => mag_article_url($slug) . '#article',
        'headline' => (string) $article['title'],
        'description' => $metaDesc,
        'image' => $ogImage,
        'datePublished' => $publishIso !== null ? substr($publishIso, 0, 10) : null,
        'dateModified' => $updatedIso !== null ? substr($updatedIso, 0, 10) : null,
        'inLanguage' => 'fa-IR',
        'articleSection' => $hasCategory ? $catLabel : null,
        'mainEntityOfPage' => ['@type' => 'WebPage', '@id' => mag_article_url($slug)],
        'author' => ['@id' => mag_base_url() . '/#person'],
        'publisher' => ['@id' => mag_base_url() . '/#organization'],
        'isPartOf' => ['@id' => mag_base_url() . '/#website'],
    ],
    [
        '@type' => 'Person',
        '@id' => mag_base_url() . '/#person',
        'name' => 'امیر طهان',
        'jobTitle' => 'مشاور املاک و سرمایه‌گذاری',
        'url' => mag_base_url() . '/',
        'image' => mag_base_url() . '/og-image.jpg',
    ],
    [
        '@type' => 'Organization',
        '@id' => mag_base_url() . '/#organization',
        'name' => 'امیر طهان',
        'url' => mag_base_url() . '/',
        'logo' => mag_base_url() . '/images/amir-tahan-logo.png',
    ],
];
/* nullها در JSON-LD مجاز نیستند */
$jsonld = json_decode(json_encode($jsonld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), true);
$jsonld = array_values(array_filter($jsonld, static fn ($n): bool => is_array($n)));

mag_page_head([
    'title' => $seoTitle,
    'description' => $metaDesc,
    'canonical' => $canonical,
    'robots' => ($noindex ? 'noindex, nofollow' : 'index, follow') . ', max-image-preview:large',
    'og_type' => 'article',
    'og_title' => (string) $article['title'],
    'og_description' => $metaDesc,
    'og_image' => $ogImage,
    'active' => 'magazine',
    'jsonld' => $jsonld,
]);
?>

<main id="main">
  <article>
    <header class="m-article-head">
      <div class="shell">
        <nav aria-label="مسیر صفحه" style="margin-bottom:22px">
          <ol class="m-breadcrumb">
            <li><a href="/">خانه</a></li>
            <li><a href="/magazine/">مجله</a></li>
            <?php if ($hasCategory): ?>
              <li><a href="/magazine/category/<?= at_h($catSlug) ?>/"><?= at_h($catLabel) ?></a></li>
            <?php endif; ?>
            <li><span aria-current="page"><?= at_h((string) $article['title']) ?></span></li>
          </ol>
        </nav>

        <?php if ($hasCategory): ?>
          <a class="m-cat" href="/magazine/category/<?= at_h($catSlug) ?>/"><?= at_h($catLabel) ?></a>
        <?php endif; ?>

        <h1><?= at_h((string) $article['title']) ?></h1>

        <?php if ($excerpt !== ''): ?>
          <p class="m-article-intro"><?= at_h($excerpt) ?></p>
        <?php endif; ?>

        <?php mag_meta_line($article); ?>

        <?php if ($preview): ?>
          <p class="m-article-intro" style="color:var(--gold-300);font-size:13.5px;margin-top:14px">
            پیش‌نمایش پیش‌نویس — فقط برای شما قابل مشاهده است و در موتورهای جستجو ایندکس نمی‌شود.
            <a href="/magazine/<?= rawurlencode($slug) ?>/">بازگشت به نسخهٔ منتشرشده</a>
          </p>
        <?php endif; ?>
      </div>
    </header>

    <?php if ((string) $article['cover'] !== ''): ?>
      <figure class="m-article-cover" style="max-width:1000px;margin-inline:auto">
        <img src="<?= at_h((string) $article['cover']) ?>"
             alt="<?= at_h(trim((string) $article['cover_alt']) !== '' ? (string) $article['cover_alt'] : 'تصویر شاخص مقالهٔ ' . $article['title']) ?>"
             width="1200" height="675" />
      </figure>
    <?php endif; ?>

    <div class="shell">
      <div class="m-article-layout">
        <div class="m-prose">
          <?= $bodyHtml ?>

          <?php if (trim((string) $article['sources']) !== ''): ?>
            <section class="m-sources">
              <h2>منابع و توضیحات</h2>
              <ol>
                <?php foreach (preg_split('/\n+/', (string) $article['sources']) ?: [] as $sourceLine): ?>
                  <?php if (trim($sourceLine) !== ''): ?>
                    <li><?= at_h(trim($sourceLine)) ?></li>
                  <?php endif; ?>
                <?php endforeach; ?>
              </ol>
            </section>
          <?php endif; ?>

          <section class="m-author-card">
            <img src="/magazine/assets/portrait.webp" alt="پرتره امیر طهان" width="184" height="184" loading="lazy" />
            <div>
              <h2>امیر طهان</h2>
              <p class="m-author-role">مشاور املاک و سرمایه‌گذاری</p>
              <p>
                با ۷ سال تجربه در حوزهٔ املاک و تمرکز بر مشاورهٔ تخصصی در قاسم‌آباد مشهد؛
                همراه شما در خرید، فروش، قراردادهای اجاره و تصمیم‌گیری آگاهانهٔ ملکی.
              </p>
              <a class="m-more" href="/#about">دربارهٔ امیر طهان بیشتر بدانید ←</a>
            </div>
          </section>

          <?php if ($related): ?>
            <section class="m-related">
              <h2>مقاله‌های مرتبط</h2>
              <div class="m-card-grid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">
                <?php foreach ($related as $item) mag_card($item); ?>
              </div>
            </section>
          <?php endif; ?>

          <section class="m-article-cta m-cta-box" style="text-align:right">
            <h2 style="font-size:clamp(19px,2.6vw,24px)">مشاوره تخصصی ملک</h2>
            <p style="margin-inline:0;text-align:right">
              برای بررسی شرایط ملک یا دریافت مشاوره تخصصی، با امیر طهان در ارتباط باشید.
            </p>
            <div class="m-cta-actions" style="justify-content:flex-start">
              <a class="btn btn-gold" href="/#contact">درخواست مشاوره</a>
              <a class="btn btn-ghost" href="/arzyabi/">برآورد قیمت ملک</a>
            </div>
          </section>
        </div>

        <?php if (count($toc) > 1): ?>
          <aside class="m-toc" aria-label="فهرست مطالب">
            <h2>فهرست مطالب</h2>
            <ol>
              <?php foreach ($toc as $entry): ?>
                <li class="level-<?= (int) $entry['level'] ?>">
                  <a href="#<?= at_h($entry['id']) ?>"><?= at_h($entry['text']) ?></a>
                </li>
              <?php endforeach; ?>
            </ol>
          </aside>
        <?php endif; ?>
      </div>
    </div>
  </article>
</main>

<?php mag_page_foot(); ?>
