<?php
/**
 * دسته‌بندی مجله — /magazine/category/{slug}/
 */
declare(strict_types=1);

require __DIR__ . '/lib.php';
require __DIR__ . '/_layout.php';

$slug = at_clean_text((string) ($_GET['slug'] ?? ''), 60);
$categories = mag_categories();

if ($slug === '' || !mag_valid_category($slug)) {
    http_response_code(404);
    mag_page_head([
        'title' => 'دسته‌ای پیدا نشد | مجله امیر طهان',
        'description' => 'این دسته‌بندی در مجلهٔ امیر طهان وجود ندارد.',
        'canonical' => mag_base_url() . '/magazine/',
        'robots' => 'noindex, follow',
        'active' => 'magazine',
    ]);
    ?>
    <main id="main" class="m-section" style="padding-top:calc(var(--header-h) + 60px)">
      <div class="shell">
        <div class="m-empty">
          <strong>دسته‌بندی موردنظر پیدا نشد.</strong>
          <p><a class="btn btn-gold" href="/magazine/" style="margin-top:10px">بازگشت به مجله</a></p>
        </div>
      </div>
    </main>
    <?php
    mag_page_foot();
    exit;
}

$cat = $categories[$slug];
$page = max(1, (int) ($_GET['page'] ?? 1));
$total = mag_count($slug);
$totalPages = max(1, (int) ceil($total / MAG_PER_PAGE));

if ($page > $totalPages) {
    http_response_code(404);
    mag_page_head([
        'title' => 'صفحه پیدا نشد | مجله امیر طهان',
        'description' => 'صفحهٔ درخواستی در این دسته‌بندی وجود ندارد.',
        'canonical' => mag_category_url($slug),
        'robots' => 'noindex, follow',
        'active' => 'magazine',
    ]);
    ?>
    <main id="main" class="m-section" style="padding-top:calc(var(--header-h) + 60px)">
      <div class="shell">
        <div class="m-empty">
          <strong>صفحه‌ای با این آدرس پیدا نشد.</strong>
          <p><a class="btn btn-gold" href="/magazine/category/<?= at_h($slug) ?>/" style="margin-top:10px">بازگشت به دسته</a></p>
        </div>
      </div>
    </main>
    <?php
    mag_page_foot();
    exit;
}

$articles = mag_page($page, $slug);
$canonical = mag_category_url($slug, $page);

mag_page_head([
    'title' => ($page > 1 ? 'صفحهٔ ' . at_fa($page) . ' — ' : '') . $cat['label'] . ' | مجله امیر طهان',
    'description' => $cat['desc'],
    'canonical' => $canonical,
    'robots' => ($page > 1 ? 'noindex, follow' : 'index, follow') . ', max-image-preview:large',
    'og_title' => $cat['label'] . ' | مجله امیر طهان',
    'og_description' => $cat['desc'],
    'active' => 'magazine',
    'jsonld' => [
        mag_jsonld_publisher(),
        [
            '@type' => 'CollectionPage',
            '@id' => $canonical . '#page',
            'name' => $cat['label'],
            'url' => $canonical,
            'inLanguage' => 'fa-IR',
            'description' => $cat['desc'],
            'isPartOf' => ['@id' => mag_base_url() . '/#website'],
        ],
        mag_breadcrumb_jsonld([
            ['name' => 'خانه', 'url' => mag_base_url() . '/'],
            ['name' => 'مجله', 'url' => mag_base_url() . '/magazine/'],
            ['name' => $cat['label'], 'url' => mag_category_url($slug)],
        ]),
    ],
]);
?>

<main id="main">
  <section class="m-hero" style="padding-top:calc(var(--header-h) + 44px);padding-bottom:44px">
    <div class="shell">
      <nav aria-label="مسیر صفحه" style="margin-bottom:22px">
        <ol class="m-breadcrumb">
          <li><a href="/">خانه</a></li>
          <li><a href="/magazine/">مجله</a></li>
          <li aria-current="page"><?= at_h($cat['label']) ?></li>
        </ol>
      </nav>
      <span class="eyebrow">CATEGORY</span>
      <h1><?= at_h($cat['label']) ?></h1>
      <p class="m-hero-sub"><?= at_h($cat['desc']) ?></p>
      <p class="m-hero-sub" style="margin-top:12px;color:var(--mist-500)"><?= at_fa($total) ?> مقاله در این دسته</p>
    </div>
  </section>

  <section class="m-section">
    <div class="shell">
      <?php if (!$articles): ?>
        <div class="m-empty">
          <strong>هنوز مقاله‌ای در این دسته منتشر نشده است.</strong>
          <p><a class="btn btn-ghost" href="/magazine/" style="margin-top:10px">مشاهدهٔ همهٔ مقاله‌ها</a></p>
        </div>
      <?php else: ?>
        <div class="m-card-grid">
          <?php foreach ($articles as $article) mag_card($article); ?>
        </div>
        <?php mag_pagination($page, $totalPages, fn (int $p): string => '/magazine/category/' . rawurlencode($slug) . '/' . ($p > 1 ? '?page=' . $p : '')); ?>
      <?php endif; ?>
    </div>
  </section>

  <section class="m-section">
    <div class="shell">
      <div class="m-cta-box">
        <span class="eyebrow">CONSULTATION</span>
        <h2>دربارهٔ ملک خود مشاوره بگیرید</h2>
        <p>اگر در این موضوع سؤالی دارید، می‌توانید مستقیماً با امیر طهان در ارتباط باشید.</p>
        <div class="m-cta-actions">
          <a class="btn btn-gold" href="/#contact">درخواست مشاوره</a>
          <a class="btn btn-ghost" href="/magazine/">همهٔ مقاله‌ها</a>
        </div>
      </div>
    </div>
  </section>
</main>

<?php mag_page_foot(); ?>
