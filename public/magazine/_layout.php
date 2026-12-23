<?php
/**
 * قالب مشترک صفحات عمومی مجله — هدر، فوتر، متا و اسکیما.
 * خروجی کاملاً سمت سرور رندر می‌شود؛ جاوااسکریپت فقط برای منوی موبایل و فهرست مطالب.
 */
declare(strict_types=1);

if (!function_exists('mag_article_url')) {
    http_response_code(500);
    echo 'Forbidden';
    exit;
}

/** آیتم‌های ناوبری هدر — با هدر سایت اصلی هم‌سبک است. */
function mag_nav_items(string $active): array
{
    return [
        ['key' => 'home', 'label' => 'خانه', 'href' => '/'],
        ['key' => 'magazine', 'label' => 'مجله', 'href' => '/magazine/'],
        ['key' => 'valuation', 'label' => 'برآورد قیمت', 'href' => '/arzyabi/'],
        ['key' => 'rental', 'label' => 'رهن و اجاره', 'href' => '/ejare/'],
        ['key' => 'developers', 'label' => 'سازندگان', 'href' => '/developers/'],
    ];
}

function mag_breadcrumb_jsonld(array $items): array
{
    $list = [];
    foreach ($items as $index => $item) {
        $list[] = [
            '@type' => 'ListItem',
            'position' => $index + 1,
            'name' => $item['name'],
            'item' => $item['url'],
        ];
    }
    return [
        '@type' => 'BreadcrumbList',
        '@id' => mag_base_url() . '/magazine/#breadcrumb',
        'itemListElement' => $list,
    ];
}

/** ساختار دادهٔ نویسنده/سازمان — در همهٔ صفحات مجله مشترک است. */
function mag_jsonld_publisher(): array
{
    $portrait = mag_base_url() . '/og-image.jpg';
    return [
        '@type' => 'Person',
        '@id' => mag_base_url() . '/#person',
        'name' => 'امیر طهان',
        'jobTitle' => 'مشاور املاک و سرمایه‌گذاری',
        'url' => mag_base_url() . '/',
        'image' => $portrait,
        'worksFor' => [
            '@type' => 'Organization',
            '@id' => mag_base_url() . '/#organization',
            'name' => 'امیر طهان',
            'url' => mag_base_url() . '/',
        ],
    ];
}

/**
 * شروع صفحه: doctype، متاها، اسکیما، هدر.
 *
 * @param array{
 *   title?: string, description?: string, canonical?: string, robots?: string,
 *   og_type?: string, og_title?: string, og_description?: string, og_image?: string,
 *   jsonld?: array<int, array<string, mixed>>, active?: string, extra_head?: string
 * } $meta
 */
function mag_page_head(array $meta = []): void
{
    $title = $meta['title'] ?? 'مجله تخصصی امیر طهان';
    $description = $meta['description'] ?? '';
    $canonical = $meta['canonical'] ?? mag_base_url() . '/magazine/';
    $robots = $meta['robots'] ?? 'index, follow, max-image-preview:large';
    $ogTitle = $meta['og_title'] ?? $title;
    $ogDesc = $meta['og_description'] ?? $description;
    $ogImage = $meta['og_image'] ?? mag_base_url() . '/og-image.jpg';
    $ogType = $meta['og_type'] ?? 'website';
    $active = $meta['active'] ?? 'magazine';
    $jsonld = $meta['jsonld'] ?? [];
    ?>
<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#0B1220" />
  <meta name="color-scheme" content="dark" />
  <title><?= at_h($title) ?></title>
  <?php if ($description !== ''): ?>
  <meta name="description" content="<?= at_h($description) ?>" />
  <?php endif; ?>
  <meta name="author" content="امیر طهان" />
  <meta name="robots" content="<?= at_h($robots) ?>" />
  <link rel="canonical" href="<?= at_h($canonical) ?>" />
  <link rel="alternate" type="application/rss+xml" title="مجله تخصصی امیر طهان" href="/magazine/feed.xml" />

  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />

  <meta property="og:type" content="<?= at_h($ogType) ?>" />
  <meta property="og:locale" content="fa_IR" />
  <meta property="og:site_name" content="امیر طهان" />
  <meta property="og:title" content="<?= at_h($ogTitle) ?>" />
  <?php if ($ogDesc !== ''): ?>
  <meta property="og:description" content="<?= at_h($ogDesc) ?>" />
  <?php endif; ?>
  <meta property="og:url" content="<?= at_h($canonical) ?>" />
  <meta property="og:image" content="<?= at_h($ogImage) ?>" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="<?= at_h($ogTitle) ?>" />
  <?php if ($ogDesc !== ''): ?>
  <meta name="twitter:description" content="<?= at_h($ogDesc) ?>" />
  <?php endif; ?>
  <meta name="twitter:image" content="<?= at_h($ogImage) ?>" />

  <link rel="stylesheet" href="/magazine/assets/magazine.css" />
  <?php if (!empty($meta['extra_head'])) echo $meta['extra_head']; ?>
  <?php if ($jsonld): ?>
  <script type="application/ld+json">
    <?= json_encode(['@context' => 'https://schema.org', '@graph' => $jsonld], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?>
  </script>
  <?php endif; ?>
</head>
<body>
  <a href="#main" class="skip-link">پرش به محتوای اصلی</a>

  <header class="m-header" id="m-header">
    <div class="shell m-header-inner">
      <a class="m-brand" href="/" aria-label="امیر طهان — صفحهٔ اصلی">
        <img src="/images/amir-tahan-logo.png" alt="لوگوی امیر طهان" width="512" height="512" />
      </a>

      <nav class="m-nav" aria-label="ناوبری اصلی">
        <?php foreach (mag_nav_items($active) as $item): ?>
          <a href="<?= at_h($item['href']) ?>"
             <?= $item['key'] === $active ? 'aria-current="page" class="active"' : '' ?>><?= at_h($item['label']) ?></a>
        <?php endforeach; ?>
      </nav>

      <div class="m-header-actions">
        <a class="btn btn-gold m-header-cta" href="/#contact">درخواست مشاوره</a>
        <button type="button" class="m-burger" id="m-burger"
                aria-expanded="false" aria-controls="m-mobile-menu" aria-label="باز کردن منو">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>

    <div class="m-mobile-menu" id="m-mobile-menu" hidden>
      <nav aria-label="منوی موبایل">
        <?php foreach (mag_nav_items($active) as $item): ?>
          <a href="<?= at_h($item['href']) ?>"
             <?= $item['key'] === $active ? 'aria-current="page" class="active"' : '' ?>><?= at_h($item['label']) ?></a>
        <?php endforeach; ?>
        <a class="btn btn-gold" href="/#contact">درخواست مشاوره</a>
      </nav>
    </div>
  </header>
<?php
}

/** متای مقاله: نویسنده، تاریخ انتشار/به‌روزرسانی، زمان مطالعه. */
function mag_meta_line(array $article, bool $showUpdated = true): void
{
    $author = 'امیر طهان';
    $publish = mag_fa_date($article['publish_at'] ?? $article['created_at'] ?? null);
    $updated = mag_fa_date($article['updated_at'] ?? null);
    $read = mag_read_time((string) ($article['body'] ?? ''));
    ?>
    <div class="m-meta">
      <span class="m-meta-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
          <path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20a7.5 7.5 0 0115 0" stroke-linecap="round"/>
        </svg>
        <?= at_h($author) ?>
      </span>
      <?php if ($publish !== ''): ?>
      <span class="m-dot" aria-hidden="true"></span>
      <span class="m-meta-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17" stroke-linecap="round"/>
        </svg>
        انتشار: <?= at_h($publish) ?>
      </span>
      <?php endif; ?>
      <?php if ($showUpdated && $updated !== '' && $updated !== $publish): ?>
      <span class="m-dot" aria-hidden="true"></span>
      <span class="m-meta-item">به‌روزرسانی: <?= at_h($updated) ?></span>
      <?php endif; ?>
      <span class="m-dot" aria-hidden="true"></span>
      <span class="m-meta-item">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2" stroke-linecap="round"/>
        </svg>
        <?= at_fa($read) ?> دقیقه مطالعه
      </span>
    </div>
    <?php
}

/** کارت مقاله در فهرست‌ها. */
function mag_card(array $article): void
{
    $slug = (string) $article['slug'];
    $catSlug = (string) $article['category'];
    $catLabel = mag_category_label($catSlug);
    $cover = (string) ($article['cover'] ?? '');
    $alt = trim((string) ($article['cover_alt'])) !== ''
        ? (string) $article['cover_alt']
        : 'تصویر شاخص مقالهٔ ' . $article['title'];
    $excerpt = mag_excerpt($article, 160);
    ?>
    <article class="m-card">
      <a class="m-card-media" href="/magazine/<?= rawurlencode($slug) ?>/" tabindex="-1" aria-hidden="true">
        <?php if ($cover !== ''): ?>
          <img src="<?= at_h($cover) ?>" alt="<?= at_h($alt) ?>" loading="lazy" width="640" height="360" />
        <?php endif; ?>
        <?php if ($catLabel !== ''): ?>
          <span class="m-cat"><?= at_h($catLabel) ?></span>
        <?php endif; ?>
      </a>
      <div class="m-card-body">
        <h3><a href="/magazine/<?= rawurlencode($slug) ?>/"><?= at_h((string) $article['title']) ?></a></h3>
        <?php if ($excerpt !== ''): ?>
          <p class="m-excerpt"><?= at_h($excerpt) ?></p>
        <?php endif; ?>
        <?php mag_meta_line($article, false); ?>
      </div>
    </article>
    <?php
}

/** صفحه‌بندی استاندارد با rel=prev/next. */
function mag_pagination(int $page, int $totalPages, callable $hrefFor): void
{
    if ($totalPages <= 1) {
        return;
    }
    echo '<nav class="m-pagination" aria-label="صفحه‌بندی مقاله‌ها">';
    if ($page > 1) {
        echo '<a rel="prev" href="' . at_h($hrefFor($page - 1)) . '">قبلی</a>';
    } else {
        echo '<span class="disabled">قبلی</span>';
    }
    $start = max(1, $page - 2);
    $end = min($totalPages, $page + 2);
    if ($start > 1) {
        echo '<a href="' . at_h($hrefFor(1)) . '">۱</a>';
        if ($start > 2) {
            echo '<span class="disabled">…</span>';
        }
    }
    for ($i = $start; $i <= $end; $i++) {
        if ($i === $page) {
            echo '<span class="current" aria-current="page">' . at_fa($i) . '</span>';
        } else {
            echo '<a href="' . at_h($hrefFor($i)) . '">' . at_fa($i) . '</a>';
        }
    }
    if ($end < $totalPages) {
        if ($end < $totalPages - 1) {
            echo '<span class="disabled">…</span>';
        }
        echo '<a href="' . at_h($hrefFor($totalPages)) . '">' . at_fa($totalPages) . '</a>';
    }
    if ($page < $totalPages) {
        echo '<a rel="next" href="' . at_h($hrefFor($page + 1)) . '">بعدی</a>';
    } else {
        echo '<span class="disabled">بعدی</span>';
    }
    echo '</nav>';
}

/** پایان صفحه: فوتر، اسکریپت‌ها. */
function mag_page_foot(): void
{
    $year = (int) mag_to_jalali((int) date('Y'), (int) date('n'), (int) date('j'))[0];
    ?>
  <footer class="m-footer">
    <div aria-hidden class="m-footer-glow"></div>
    <div class="shell">
      <div class="m-footer-grid">
        <div class="m-footer-brand">
          <a href="/" aria-label="امیر طهان — صفحهٔ اصلی">
            <img src="/images/amir-tahan-logo.png" alt="لوگوی امیر طهان" width="512" height="512" />
          </a>
          <p>
            مشاوره تخصصی خرید، فروش، اجاره و سرمایه‌گذاری ملکی در قاسم‌آباد، مشهد؛
            با تمرکز بر شفافیت قرارداد و تصمیم‌گیری آگاهانه.
          </p>
          <div class="m-footer-social">
            <a href="<?= at_h(mag_contact()['instagram']) ?>" target="_blank" rel="noopener noreferrer" aria-label="صفحهٔ اینستاگرام امیر طهان">اینستاگرام</a>
            <a href="tel:<?= at_h(mag_contact()['phone']) ?>" dir="ltr" aria-label="تماس تلفنی با امیر طهان"><?= at_h(at_fa(mag_contact()['phone'])) ?></a>
          </div>
        </div>

        <nav aria-label="مجله">
          <h3 class="eyebrow">مجله</h3>
          <ul>
            <li><a href="/magazine/">همهٔ مقاله‌ها</a></li>
            <?php foreach (mag_categories() as $slug => $cat): ?>
              <li><a href="/magazine/category/<?= at_h($slug) ?>/"><?= at_h($cat['label']) ?></a></li>
            <?php endforeach; ?>
          </ul>
        </nav>

        <nav aria-label="بخش‌های سایت">
          <h3 class="eyebrow">بخش‌ها</h3>
          <ul>
            <li><a href="/#about">درباره من</a></li>
            <li><a href="/#expertise">تخصص‌ها</a></li>
            <li><a href="/#services">خدمات</a></li>
            <li><a href="/#contact">تماس</a></li>
          </ul>
        </nav>

        <div>
          <h3 class="eyebrow">ابزارها</h3>
          <ul>
            <li><a href="/arzyabi/">برآورد قیمت ملک</a></li>
            <li><a href="/ejare/">رهن و اجاره</a></li>
            <li><a href="/developers/">سازندگان و پروژه‌ها</a></li>
          </ul>
          <a class="btn btn-gold m-footer-cta" href="/#contact">درخواست مشاوره</a>
        </div>
      </div>

      <div class="m-footer-bottom">
        <p>© <?= at_fa($year) ?> امیر طهان — تمامی حقوق محفوظ است.</p>
        <span class="m-footer-en" dir="ltr">AMIR TAHAN</span>
      </div>
    </div>
  </footer>

  <script src="/magazine/assets/magazine.js" defer></script>
</body>
</html>
<?php
}
