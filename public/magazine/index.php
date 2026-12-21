<?php
/**
 * هاب مجله — /magazine/
 * جستجو (?q=)، صفحه‌بندی استاندارد (?page=)، مقالهٔ ویژه، آخرین‌ها، دسته‌ها و بخش نویسنده.
 */
declare(strict_types=1);

require __DIR__ . '/lib.php';
require __DIR__ . '/_layout.php';

$page = max(1, (int) ($_GET['page'] ?? 1));
$rawQuery = trim((string) ($_GET['q'] ?? ''));
/* جستجو: حداکثر ۸۰ نویسه، بدون کاراکترهای کنترلی */
$search = $rawQuery !== '' ? at_clean_text($rawQuery, 80) : null;

try {
    $total = mag_count(null, $search);
} catch (Throwable $error) {
    http_response_code(503);
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8">'
        . '<title>مجله در دسترس نیست</title>'
        . '<p style="font-family:sans-serif;text-align:center;padding:60px">مجله موقتاً در دسترس نیست؛ لطفاً چند لحظه دیگر دوباره تلاش کنید.</p></html>';
    exit;
}

$totalPages = max(1, (int) ceil($total / MAG_PER_PAGE));
if ($page > $totalPages) {
    http_response_code(404);
    $notFound = true;
} else {
    $notFound = false;
}

$isSearch = $search !== null && $search !== '';
$isFirstPage = $page === 1;

$featured = ($isFirstPage && !$isSearch) ? mag_featured() : null;
$articles = $notFound ? [] : mag_page($page, null, $search);
$counts = ($isFirstPage && !$isSearch) ? mag_category_counts() : null;

$canonical = mag_base_url() . '/magazine/' . ($page > 1 ? '?page=' . $page : '');
if ($isSearch) {
    $canonical = mag_base_url() . '/magazine/'
        . ($page > 1 ? '?page=' . $page . '&q=' . rawurlencode($search) : '?q=' . rawurlencode($search));
}

if ($notFound) {
    mag_page_head([
        'title' => 'صفحه پیدا نشد | مجله امیر طهان',
        'description' => 'صفحهٔ درخواستی در مجلهٔ امیر طهان وجود ندارد.',
        'canonical' => mag_base_url() . '/magazine/',
        'robots' => 'noindex, follow',
        'active' => 'magazine',
    ]);
    ?>
    <main id="main" class="m-section" style="padding-top:calc(var(--header-h) + 60px)">
      <div class="shell">
        <div class="m-empty">
          <strong>صفحه‌ای با این آدرس پیدا نشد.</strong>
          <p>شاید مقاله حذف یا آدرس تغییر کرده باشد.</p>
          <p><a class="btn btn-gold" href="/magazine/" style="margin-top:10px">بازگشت به مجله</a></p>
        </div>
      </div>
    </main>
    <?php
    mag_page_foot();
    exit;
}

$title = $isSearch
    ? 'جستجو: ' . $search . ' | مجله امیر طهان'
    : 'مجله تخصصی امیر طهان | مشاوره، تحلیل و آموزش ملک';
$description = 'مجلهٔ تخصصی امیر طهان؛ مقاله‌های کاربردی دربارهٔ برآورد قیمت ملک، خرید و فروش، '
    . 'تحلیل بازار مسکن، سرمایه‌گذاری ملکی و آموزش قراردادها، با تمرکز بر بازار مشهد و قاسم‌آباد.';

mag_page_head([
    'title' => $title,
    'description' => $isSearch ? 'نتایج جستجو در مجلهٔ تخصصی امیر طهان.' : $description,
    'canonical' => $canonical,
    'robots' => ($isSearch ? 'noindex, follow' : 'index, follow') . ', max-image-preview:large',
    'og_type' => 'website',
    'og_title' => 'مجله تخصصی امیر طهان',
    'og_description' => $description,
    'active' => 'magazine',
    'jsonld' => [
        mag_jsonld_publisher(),
        [
            '@type' => 'CollectionPage',
            '@id' => mag_base_url() . '/magazine/#page',
            'name' => 'مجله تخصصی امیر طهان',
            'url' => mag_base_url() . '/magazine/',
            'inLanguage' => 'fa-IR',
            'description' => $description,
            'isPartOf' => ['@id' => mag_base_url() . '/#website'],
        ],
        mag_breadcrumb_jsonld([
            ['name' => 'خانه', 'url' => mag_base_url() . '/'],
            ['name' => 'مجله', 'url' => mag_base_url() . '/magazine/'],
        ]),
    ],
]);
?>

<main id="main">
  <section class="m-hero">
    <div class="shell">
      <span class="eyebrow">MAGAZINE · مجله تخصصی</span>
      <h1>مجلهٔ تخصصی امیر طهان؛ دانستنی‌های ملک قبل از معامله</h1>
      <p class="m-hero-sub">
        مقاله‌های کاربردی دربارهٔ برآورد قیمت، خرید و فروش، تحلیل بازار، سرمایه‌گذاری و
        قراردادها — نوشته‌شده برای تصمیم‌گیری آگاهانه، نه شایعه‌های بازار.
      </p>

      <form class="m-search" method="get" action="/magazine/" role="search">
        <label class="sr-only" for="mag-q" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">جستجو در مجله</label>
        <input id="mag-q" type="search" name="q" value="<?= at_h($search ?? '') ?>"
               placeholder="جستجو در مقاله‌ها… مثلاً: سند، رهن، برآورد قیمت" maxlength="80" />
        <button class="btn btn-gold" type="submit">جستجو</button>
      </form>
    </div>
  </section>

  <?php if ($isSearch): ?>
  <section class="m-section">
    <div class="shell">
      <div class="m-section-head">
        <div>
          <span class="eyebrow">SEARCH</span>
          <h2>نتایج جستجو برای «<?= at_h($search) ?>»</h2>
          <p><?= at_fa($total) ?> مقاله پیدا شد.</p>
        </div>
        <a class="m-link-more" href="/magazine/">همهٔ مقاله‌ها
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>
        </a>
      </div>

      <?php if (!$articles): ?>
        <div class="m-empty">
          <strong>مقاله‌ای با این عبارت پیدا نشد.</strong>
          <p>عبارت کوتاه‌تری امتحان کنید یا از دسته‌بندی‌ها شروع کنید.</p>
          <p><a class="btn btn-ghost" href="/magazine/" style="margin-top:10px">بازگشت به مجله</a></p>
        </div>
      <?php else: ?>
        <div class="m-card-grid">
          <?php foreach ($articles as $article) mag_card($article); ?>
        </div>
        <?php mag_pagination($page, $totalPages, function (int $p) use ($search): string {
            $url = '/magazine/?page=' . $p;
            if ($search !== null) {
                $url .= '&q=' . rawurlencode($search);
            }
            return $url;
        }); ?>
      <?php endif; ?>
    </div>
  </section>

  <?php else: ?>

  <?php if ($featured): ?>
  <section class="m-section" style="padding-top:44px">
    <div class="shell">
      <div class="m-section-head">
        <div>
          <span class="eyebrow">FEATURED</span>
          <h2>مقالهٔ ویژه</h2>
        </div>
      </div>

      <article class="m-featured">
        <a class="m-featured-media" href="/magazine/<?= rawurlencode((string) $featured['slug']) ?>/" tabindex="-1" aria-hidden="true">
          <?php if ((string) $featured['cover'] !== ''): ?>
            <img src="<?= at_h((string) $featured['cover']) ?>"
                 alt="<?= at_h(trim((string) $featured['cover_alt']) !== '' ? (string) $featured['cover_alt'] : 'تصویر شاخص مقالهٔ ' . $featured['title']) ?>"
                 width="800" height="500" />
          <?php endif; ?>
          <span class="m-badge">ویژه</span>
        </a>
        <div class="m-featured-body">
          <a class="m-cat" href="/magazine/category/<?= at_h((string) $featured['category']) ?>/">
            <?= at_h(mag_category_label((string) $featured['category'])) ?>
          </a>
          <h3><a href="/magazine/<?= rawurlencode((string) $featured['slug']) ?>/"><?= at_h((string) $featured['title']) ?></a></h3>
          <p class="m-excerpt"><?= at_h(mag_excerpt($featured, 240)) ?></p>
          <?php mag_meta_line($featured); ?>
          <a class="btn btn-gold m-read-cta" href="/magazine/<?= rawurlencode((string) $featured['slug']) ?>/">مطالعهٔ مقاله</a>
        </div>
      </article>
    </div>
  </section>
  <?php endif; ?>

  <section class="m-section">
    <div class="shell">
      <div class="m-section-head">
        <div>
          <span class="eyebrow">LATEST</span>
          <h2>آخرین مقاله‌ها</h2>
          <p>تازه‌ترین نوشته‌های مجله، به‌ترتیب تاریخ انتشار.</p>
        </div>
        <a class="m-link-more" href="/magazine/">مشاهدهٔ همه
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>
        </a>
      </div>

      <?php if (!$articles): ?>
        <div class="m-empty">
          <strong>هنوز مقاله‌ای منتشر نشده است.</strong>
          <p>به‌زودی نخستین شمارهٔ مجله اینجا قرار می‌گیرد.</p>
        </div>
      <?php else: ?>
        <div class="m-card-grid">
          <?php foreach ($articles as $article) mag_card($article); ?>
        </div>
        <?php mag_pagination($page, $totalPages, fn (int $p): string => '/magazine/?page=' . $p); ?>
      <?php endif; ?>
    </div>
  </section>

  <?php if ($counts !== null): ?>
  <section class="m-section">
    <div class="shell">
      <div class="m-section-head">
        <div>
          <span class="eyebrow">CATEGORIES</span>
          <h2>دسته‌بندی‌های مجله</h2>
          <p>هر موضوع را در دستهٔ خودش دنبال کنید.</p>
        </div>
      </div>

      <div class="m-cat-grid">
        <?php foreach (mag_categories() as $slug => $cat): ?>
          <a class="m-cat-card" href="/magazine/category/<?= at_h($slug) ?>/">
            <span class="m-cat-count" dir="ltr"><?= at_fa($counts[$slug]) ?> ARTICLES</span>
            <h3><?= at_h($cat['label']) ?></h3>
            <p><?= at_h($cat['desc']) ?></p>
          </a>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <section class="m-section">
    <div class="shell">
      <div class="m-author-band">
        <img class="m-author-photo" src="/magazine/assets/portrait.webp"
             alt="پرتره امیر طهان، مشاور املاک و سرمایه‌گذاری" width="400" height="400" />
        <div>
          <span class="eyebrow">AUTHOR</span>
          <h2>امیر طهان؛ مشاور املاک و سرمایه گذاری</h2>
          <p>
            مشاور املاک و سرمایه‌گذاری با ۷ سال تجربه در حوزهٔ املاک و تمرکز بر مشاورهٔ تخصصی در
            قاسم‌آباد مشهد. مقاله‌های این مجله از دل همان تجربهٔ میدانی بیرون آمده‌اند:
            بدون آمار ساختگی، بدون وعدهٔ قیمتی، و با تفکیک شفاف میان مشاوره، برآورد اولیه و
            کارشناسی رسمی.
          </p>
          <ul class="m-author-facts">
            <li>۷ سال تجربه در املاک و سرمایه‌گذاری</li>
            <li>تمرکز بر بازار مشهد و قاسم‌آباد</li>
            <li>خرید، فروش، قراردادهای اجاره و مبایعه‌نامه</li>
          </ul>
          <a class="btn btn-navy" href="/#about">دربارهٔ امیر طهان</a>
        </div>
      </div>
    </div>
  </section>

  <section class="m-section">
    <div class="shell">
      <div class="m-cta-box">
        <span class="eyebrow">CONSULTATION</span>
        <h2>دربارهٔ ملک خود مشاوره بگیرید</h2>
        <p>
          اگر سؤالی دربارهٔ قیمت، شرایط خرید و فروش یا قرارداد اجارهٔ ملک خود دارید،
          می‌توانید مستقیماً با امیر طهان در ارتباط باشید.
        </p>
        <div class="m-cta-actions">
          <a class="btn btn-gold" href="/#contact">درخواست مشاوره</a>
          <a class="btn btn-ghost" href="/arzyabi/">برآورد قیمت ملک</a>
        </div>
      </div>
    </div>
  </section>
  <?php endif; ?>

  <?php endif; ?>
</main>

<?php mag_page_foot(); ?>
