<?php
/**
 * مدیریت مجله — CMS مقاله‌های /magazine/
 *
 * ذخیره در api/data/magazine.sqlite (همان فایلی که صفحات عمومی مجله می‌خوانند).
 * الگوی کاری پنل: POST با CSRF → اعتبارسنجی → ذخیره → پیام → ریدایرکت (PRG).
 * امکانات: ایجاد/ویرایش/حذف با تأیید، پیش‌نویس، انتشار، زمان‌بندی، مقالهٔ ویژه،
 * پیش‌نمایش، فیلدهای SEO اختصاصی و ویرایشگر متن غنی فارسی.
 */
declare(strict_types=1);

require __DIR__ . '/_guard.php';
require __DIR__ . '/_layout.php';
require __DIR__ . '/../magazine/lib.php';

if (!admin_logged_in()) {
    admin_redirect('/admin/');
}

/* ------------------------------ ابزارهای فرم ------------------------------ */

function mag_field(string $name, string $label, string $value, string $type = 'text', string $dir = '', string $hint = ''): void
{
    $dirAttr = $dir !== '' ? ' dir="' . at_h($dir) . '"' : '';
    ?>
    <label class="field">
      <span><?= at_h($label) ?><?= $hint !== '' ? ' — <span class="small">' . at_h($hint) . '</span>' : '' ?></span>
      <input type="<?= at_h($type) ?>" name="<?= at_h($name) ?>" value="<?= at_h($value) ?>"<?= $dirAttr ?>>
    </label>
    <?php
}

function mag_textarea(string $name, string $label, string $value, int $rows = 4, string $hint = ''): void
{
    ?>
    <label class="field">
      <span><?= at_h($label) ?><?= $hint !== '' ? ' — <span class="small">' . at_h($hint) . '</span>' : '' ?></span>
      <textarea name="<?= at_h($name) ?>" rows="<?= (int) $rows ?>"><?= at_h($value) ?></textarea>
    </label>
    <?php
}

function mag_check(string $name, string $label, bool $checked): void
{
    ?>
    <label class="check">
      <input type="checkbox" name="<?= at_h($name) ?>" value="1"<?= $checked ? ' checked' : '' ?>>
      <span><?= at_h($label) ?></span>
    </label>
    <?php
}

/** برچسب وضعیت نمایشی: پیش‌نویس / زمان‌دار / منتشرشده. */
function mag_status_badge(array $row): string
{
    if (($row['status'] ?? '') !== 'published') {
        return '<span class="badge">پیش‌نویس</span>';
    }
    $publishAt = (string) ($row['publish_at'] ?? '');
    if ($publishAt !== '' && $publishAt > mag_now()) {
        return '<span class="badge">زمان‌دار: ' . at_h(mag_fa_date($publishAt)) . '</span>';
    }
    return '<span class="badge">منتشرشده</span>';
}

/** اسلگ قابل قبول: حروف و ارقام، خط تیره و زیرخط؛ فاصله به خط تیره تبدیل می‌شود. */
function mag_normalize_slug(string $value): string
{
    $value = trim($value);
    $value = preg_replace('/\s+/u', '-', $value) ?? $value;
    $value = preg_replace('/[^\p{L}\p{N}\-_]+/u', '', $value) ?? $value;
    $value = preg_replace('/-{2,}/', '-', $value) ?? $value;
    return trim($value, '-');
}

/** مقدار ورودی datetime-local به فرمت ذخیره؛ خالی = null. */
function mag_read_datetime(string $value): ?string
{
    $value = trim($value);
    if ($value === '') {
        return null;
    }
    $value = str_replace('T', ' ', $value);
    if (preg_match('/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})/', $value, $m) === 1) {
        return $m[1] . ' ' . $m[2] . ':00';
    }
    if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) === 1) {
        return $value . ' 00:00:00';
    }
    return null;
}

/* -------------------------------- خواندن --------------------------------- */

$statusFilter = (string) ($_GET['status'] ?? '');
if (!in_array($statusFilter, ['draft', 'published', 'scheduled'], true)) {
    $statusFilter = '';
}
$categoryFilter = (string) ($_GET['category'] ?? '');
if (!mag_valid_category($categoryFilter)) {
    $categoryFilter = '';
}

$wantEdit = isset($_GET['edit']);
$editId = $wantEdit ? max(0, (int) $_GET['edit']) : 0;

$storeError = false;
$articles = [];
try {
    $articles = mag_db()->query(
        'SELECT * FROM articles ORDER BY COALESCE(publish_at, created_at) DESC, id DESC'
    )->fetchAll();
} catch (Throwable $error) {
    $storeError = true;
}

function mag_find(array $list, int $id): ?array
{
    foreach ($list as $row) {
        if ((int) $row['id'] === $id) {
            return $row;
        }
    }
    return null;
}

/* ------------------------------ پردازش POST ------------------------------ */

$error = '';
$submitted = null;

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if (!admin_csrf_ok()) {
        admin_flash('نشست منقضی شده است؛ دوباره تلاش کنید.', 'err');
        admin_redirect('/admin/magazine.php');
    }
    if ($storeError) {
        admin_flash('دیتابیس مجله در دسترس نیست؛ دسترسی پوشهٔ api/data را بررسی کنید.', 'err');
        admin_redirect('/admin/magazine.php');
    }

    $action = (string) ($_POST['action'] ?? '');

    if ($action === 'art_save') {
        $id = max(0, (int) ($_POST['id'] ?? 0));
        $title = at_clean_text((string) ($_POST['title'] ?? ''), 180);
        $slug = mag_normalize_slug((string) ($_POST['slug'] ?? ''));
        $category = (string) ($_POST['category'] ?? '');
        $excerpt = at_clean_text((string) ($_POST['excerpt'] ?? ''), 400);
        $cover = at_clean_text((string) ($_POST['cover'] ?? ''), 400);
        $coverAlt = at_clean_text((string) ($_POST['cover_alt'] ?? ''), 200);
        $sources = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/u', '', (string) ($_POST['sources'] ?? '')) ?? '');
        if (function_exists('mb_substr')) {
            $sources = mb_substr($sources, 0, 2000);
        } else {
            $sources = substr($sources, 0, 2000);
        }
        $body = mag_sanitize_html((string) ($_POST['body'] ?? ''));
        $status = (string) ($_POST['status'] ?? 'draft') === 'published' ? 'published' : 'draft';
        $publishAt = mag_read_datetime((string) ($_POST['publish_at'] ?? ''));
        $featured = isset($_POST['featured']);
        $noindex = isset($_POST['noindex']);
        $seoTitle = at_clean_text((string) ($_POST['seo_title'] ?? ''), 180);
        $metaDescription = at_clean_text((string) ($_POST['meta_description'] ?? ''), 320);
        $focusKeyword = at_clean_text((string) ($_POST['focus_keyword'] ?? ''), 120);
        $canonicalUrl = at_clean_text((string) ($_POST['canonical_url'] ?? ''), 400);
        $ogImage = at_clean_text((string) ($_POST['og_image'] ?? ''), 400);

        /* اعتبارسنجی سمت سرور — حساس‌ترین عملیات */
        $errors = [];
        if ($title === '') {
            $errors[] = 'عنوان مقاله الزامی است.';
        }
        if ($slug === '') {
            $errors[] = 'اسلگ الزامی است (حروف لاتین، فارسی، عدد و خط تیره).';
        }
        if (!mag_valid_category($category)) {
            $errors[] = 'دسته‌بندی را انتخاب کنید.';
        }
        if ($publishAt !== null && preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/', $publishAt) !== 1) {
            $errors[] = 'تاریخ انتشار معتبر نیست.';
        }
        if ($cover !== '' && mag_safe_url($cover) === null) {
            $errors[] = 'نشانی تصویر شاخص باید http(s) یا مسیر داخلی باشد (مثل /magazine/covers/x.jpg).';
        }
        if ($ogImage !== '' && mag_safe_url($ogImage) === null) {
            $errors[] = 'نشانی تصویر اجتماعی معتبر نیست.';
        }
        if ($canonicalUrl !== '' && mag_safe_url($canonicalUrl) === null) {
            $errors[] = 'نشانی canonical معتبر نیست.';
        }
        foreach ($articles as $row) {
            if ((int) $row['id'] !== $id && (string) $row['slug'] === $slug) {
                $errors[] = 'این اسلگ قبلاً برای مقالهٔ دیگری ثبت شده است.';
                break;
            }
        }

        if ($errors) {
            $error = implode(' ', $errors);
            $submitted = [
                'title' => $title, 'slug' => $slug, 'category' => $category, 'excerpt' => $excerpt,
                'cover' => $cover, 'cover_alt' => $coverAlt, 'sources' => $sources, 'body' => mag_sanitize_html((string) ($_POST['body'] ?? '')),
                'status' => $status, 'publish_at' => (string) ($_POST['publish_at'] ?? ''), 'featured' => $featured,
                'noindex' => $noindex, 'seo_title' => $seoTitle, 'meta_description' => $metaDescription,
                'focus_keyword' => $focusKeyword, 'canonical_url' => $canonicalUrl, 'og_image' => $ogImage,
            ];
        } else {
            $existing = $id > 0 ? mag_find($articles, $id) : null;
            if ($id > 0 && $existing === null) {
                admin_flash('آن مقاله پیدا نشد.', 'err');
                admin_redirect('/admin/magazine.php');
            }
            /* انتشار بدون تاریخ، زمان حال را می‌گیرد؛ تاریخ گذشته/خالی حفظ می‌شود */
            if ($publishAt === null && $status === 'published') {
                $publishAt = (string) ($existing['publish_at'] ?? '') !== ''
                    ? (string) $existing['publish_at']
                    : mag_now();
            }
            if ($status === 'draft' && $publishAt === null && $existing !== null) {
                $publishAt = ($existing['publish_at'] !== null && (string) $existing['publish_at'] !== '')
                    ? (string) $existing['publish_at']
                    : null;
            }
            $now = mag_now();

            try {
                if ($existing !== null) {
                    $stmt = mag_db()->prepare(
                        'UPDATE articles SET slug=:slug, title=:title, category=:category, excerpt=:excerpt,
                            body=:body, cover=:cover, cover_alt=:cover_alt, sources=:sources,
                            status=:status, featured=:featured, publish_at=:publish_at, updated_at=:updated_at,
                            seo_title=:seo_title, meta_description=:meta_description, focus_keyword=:focus_keyword,
                            canonical_url=:canonical_url, og_image=:og_image, noindex=:noindex
                         WHERE id=:id'
                    );
                    $stmt->bindValue(':id', $id, PDO::PARAM_INT);
                } else {
                    $stmt = mag_db()->prepare(
                        'INSERT INTO articles (slug, title, category, excerpt, body, cover, cover_alt, sources,
                            status, featured, publish_at, created_at, updated_at,
                            seo_title, meta_description, focus_keyword, canonical_url, og_image, noindex)
                         VALUES (:slug, :title, :category, :excerpt, :body, :cover, :cover_alt, :sources,
                            :status, :featured, :publish_at, :created_at, :updated_at,
                            :seo_title, :meta_description, :focus_keyword, :canonical_url, :og_image, :noindex)'
                    );
                    $stmt->bindValue(':created_at', $now);
                }
                $stmt->bindValue(':slug', $slug);
                $stmt->bindValue(':title', $title);
                $stmt->bindValue(':category', $category);
                $stmt->bindValue(':excerpt', $excerpt);
                $stmt->bindValue(':body', $body);
                $stmt->bindValue(':cover', $cover);
                $stmt->bindValue(':cover_alt', $coverAlt);
                $stmt->bindValue(':sources', $sources);
                $stmt->bindValue(':status', $status);
                $stmt->bindValue(':featured', $featured ? 1 : 0, PDO::PARAM_INT);
                $stmt->bindValue(':publish_at', $publishAt);
                $stmt->bindValue(':updated_at', $now);
                $stmt->bindValue(':seo_title', $seoTitle);
                $stmt->bindValue(':meta_description', $metaDescription);
                $stmt->bindValue(':focus_keyword', $focusKeyword);
                $stmt->bindValue(':canonical_url', $canonicalUrl);
                $stmt->bindValue(':og_image', $ogImage);
                $stmt->bindValue(':noindex', $noindex ? 1 : 0, PDO::PARAM_INT);
                $stmt->execute();

                if ($id === 0) {
                    $id = (int) mag_db()->lastInsertId();
                }
                admin_flash($status === 'published' ? 'مقاله ذخیره و منتشر شد.' : 'پیش‌نویس ذخیره شد.');
                admin_redirect('/admin/magazine.php?edit=' . $id);
            } catch (Throwable $saveError) {
                admin_flash('ذخیره ممکن نشد؛ دسترسی پوشهٔ api/data را بررسی کنید.', 'err');
                admin_redirect('/admin/magazine.php' . ($id > 0 ? '?edit=' . $id : ''));
            }
        }
    }

    if ($action === 'art_delete') {
        $id = max(0, (int) ($_POST['id'] ?? 0));
        $row = mag_find($articles, $id);
        if ($row === null) {
            admin_flash('آن مقاله پیدا نشد.', 'err');
        } else {
            try {
                $stmt = mag_db()->prepare('DELETE FROM articles WHERE id = :id');
                $stmt->bindValue(':id', $id, PDO::PARAM_INT);
                $stmt->execute();
                admin_flash('مقاله حذف شد.');
            } catch (Throwable $deleteError) {
                admin_flash('حذف ممکن نشد؛ دسترسی پوشهٔ api/data را بررسی کنید.', 'err');
            }
        }
        admin_redirect('/admin/magazine.php');
    }

    if ($action === 'art_toggle') {
        $id = max(0, (int) ($_POST['id'] ?? 0));
        $row = mag_find($articles, $id);
        if ($row === null) {
            admin_flash('آن مقاله پیدا نشد.', 'err');
        } else {
            try {
                $newStatus = ($row['status'] ?? '') === 'published' ? 'draft' : 'published';
                $publishAt = $row['publish_at'];
                if ($newStatus === 'published' && ($publishAt === null || $publishAt === '')) {
                    $publishAt = mag_now();
                }
                $stmt = mag_db()->prepare(
                    'UPDATE articles SET status = :status, publish_at = :publish_at, updated_at = :updated_at WHERE id = :id'
                );
                $stmt->bindValue(':status', $newStatus);
                $stmt->bindValue(':publish_at', $publishAt);
                $stmt->bindValue(':updated_at', mag_now());
                $stmt->bindValue(':id', $id, PDO::PARAM_INT);
                $stmt->execute();
                admin_flash($newStatus === 'published' ? 'مقاله منتشر شد.' : 'وضعیت به پیش‌نویس تغییر کرد.');
            } catch (Throwable $toggleError) {
                admin_flash('تغییر وضعیت ممکن نشد.', 'err');
            }
        }
        admin_redirect('/admin/magazine.php');
    }
}

/* ------------------------------ وضعیت نمایش ------------------------------ */

$row = null;
if ($wantEdit && $editId > 0) {
    $row = mag_find($articles, $editId);
    if ($row === null && !$storeError) {
        admin_flash('آن مقاله پیدا نشد؛ شاید قبلاً حذف شده باشد.', 'err');
        admin_redirect('/admin/magazine.php');
    }
}
/* خطای اعتبارسنجی بدون ریدایرکت برمی‌گردد؛ در آن حالت شناسه از POST خوانده می‌شود. */
$formId = $row !== null ? (int) $row['id'] : 0;
if ($submitted !== null) {
    $formId = max(0, (int) ($_POST['id'] ?? 0));
}
$showForm = $wantEdit || $submitted !== null;
$form = $row;
if ($form === null && $submitted !== null) {
    $form = $submitted;
}

$categories = mag_categories();

admin_head('مجله', true, 'magazine');
?>
<link rel="stylesheet" href="/admin/assets/magazine-editor.css">

<?php if ($storeError): ?>
  <p class="flash err">
    دیتابیس مجله (api/data/magazine.sqlite) در دسترس نیست؛ تا زمان رفع مشکل، ذخیره ممکن نیست
    و صفحات مجله از دانهٔ اولیهٔ داخل کد استفاده می‌کنند.
  </p>
<?php endif; ?>

<?php if (!$showForm): ?>

<div class="page-head">
  <div>
    <h1>مجله</h1>
    <p><?= at_fa(count($articles)) ?> مقاله ثبت شده — محتوای بخش «مجله» در سایت</p>
  </div>
  <div class="actions">
    <a class="btn btn-gold" href="/admin/magazine.php?edit=0">مقالهٔ جدید</a>
    <a class="btn" href="/magazine/" target="_blank" rel="noopener">مشاهدهٔ مجله</a>
    <a class="btn" href="/admin/">بازگشت به داشبورد</a>
  </div>
</div>

<div class="card">
  <div class="actions" style="margin-bottom:14px">
    <a class="btn <?= $statusFilter === '' ? 'btn-gold' : '' ?>" href="/admin/magazine.php">همه</a>
    <a class="btn <?= $statusFilter === 'published' ? 'btn-gold' : '' ?>" href="/admin/magazine.php?status=published">منتشرشده</a>
    <a class="btn <?= $statusFilter === 'draft' ? 'btn-gold' : '' ?>" href="/admin/magazine.php?status=draft">پیش‌نویس</a>
    <a class="btn <?= $statusFilter === 'scheduled' ? 'btn-gold' : '' ?>" href="/admin/magazine.php?status=scheduled">زمان‌دار</a>
  </div>

  <?php if (!$articles): ?>
    <p class="empty">
      هنوز مقاله‌ای ثبت نشده است. با «مقالهٔ جدید» اولین مقالهٔ مجله را بنویسید؛
      تا آن زمان، صفحات مجله از دانهٔ اولیهٔ داخل کد استفاده می‌کنند.
    </p>
  <?php else: ?>
    <div class="table-scroll">
      <table class="data">
        <thead>
          <tr>
            <th>#</th>
            <th>عنوان</th>
            <th>دسته</th>
            <th>وضعیت</th>
            <th>تاریخ</th>
            <th>عملیات</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($articles as $item):
              $itemId = (int) $item['id'];
              $itemStatus = (string) ($item['status'] ?? '');
              $itemPublishAt = (string) ($item['publish_at'] ?? '');
              $visible = $itemStatus === 'published'
                  && ($itemPublishAt === '' || $itemPublishAt <= mag_now());
              if ($statusFilter === 'published' && !$visible) continue;
              if ($statusFilter === 'draft' && $itemStatus !== 'draft') continue;
              if ($statusFilter === 'scheduled'
                  && !($itemStatus === 'published' && $itemPublishAt !== '' && $itemPublishAt > mag_now())) continue;
          ?>
            <tr>
              <td><?= at_fa($itemId) ?></td>
              <td>
                <?= at_h((string) $item['title']) ?>
                <?php if (!empty($item['featured'])): ?><span class="badge">ویژه</span><?php endif; ?>
                <?php if (!empty($item['noindex'])): ?><span class="badge">Noindex</span><?php endif; ?>
              </td>
              <td><?= at_h(mag_category_label((string) $item['category'])) ?></td>
              <td><?= mag_status_badge($item) ?></td>
              <td class="small">
                <?= at_h(mag_fa_date($item['publish_at'] ?? $item['created_at'] ?? null)) ?>
              </td>
              <td>
                <div class="actions">
                  <a class="btn" href="/admin/magazine.php?edit=<?= $itemId ?>">ویرایش</a>
                  <?php if ($visible): ?>
                    <a class="btn" href="/magazine/<?= rawurlencode((string) $item['slug']) ?>/" target="_blank" rel="noopener">نمایش</a>
                  <?php elseif ($itemStatus === 'published'): ?>
                    <a class="btn" href="/magazine/<?= rawurlencode((string) $item['slug']) ?>/?preview=1" target="_blank" rel="noopener">پیش‌نمایش</a>
                  <?php endif; ?>
                  <form class="inline-form" method="post" action="/admin/magazine.php">
                    <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">
                    <input type="hidden" name="action" value="art_toggle">
                    <input type="hidden" name="id" value="<?= $itemId ?>">
                    <button class="btn" type="submit"><?= $itemStatus === 'published' ? 'بازگردانی به پیش‌نویس' : 'انتشار' ?></button>
                  </form>
                  <form class="inline-form" method="post" action="/admin/magazine.php"
                        onsubmit="return confirm('این مقاله برای همیشه حذف شود؟ این عملیات قابل بازگشت نیست.')">
                    <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">
                    <input type="hidden" name="action" value="art_delete">
                    <input type="hidden" name="id" value="<?= $itemId ?>">
                    <button class="btn btn-danger" type="submit">حذف</button>
                  </form>
                </div>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
    <p class="hint" style="margin-top:10px">
      نکته: «زمان‌دار» یعنی وضعیت منتشرشده ولی با تاریخ انتشار در آینده؛ صفحه در موعد مقرر به‌صورت خودکار نمایان می‌شود.
    </p>
  <?php endif; ?>
</div>

<?php else: ?>

<div class="page-head">
  <div>
    <h1><?= $formId > 0 ? 'ویرایش مقاله' : 'مقالهٔ جدید' ?></h1>
    <p>
      <?= $form !== null && trim((string) ($form['title'] ?? '')) !== ''
          ? at_h((string) $form['title'])
          : 'محتوای اصلی را بنویسید؛ فیلدهای SEO و تصویر شاخص را هم پر کنید' ?>
    </p>
  </div>
  <div class="actions">
    <a class="btn" href="/admin/magazine.php">بازگشت به فهرست</a>
    <?php if ($row !== null && (string) $row['status'] === 'published'): ?>
      <a class="btn" href="/magazine/<?= rawurlencode((string) $row['slug']) ?>/" target="_blank" rel="noopener">نمایش در سایت</a>
    <?php elseif ($row !== null): ?>
      <a class="btn" href="/magazine/<?= rawurlencode((string) $row['slug']) ?>/?preview=1" target="_blank" rel="noopener">پیش‌نمایش</a>
    <?php endif; ?>
  </div>
</div>

<?php if ($error !== ''): ?>
  <p class="flash err"><?= at_h($error) ?></p>
<?php endif; ?>

<form method="post" action="/admin/magazine.php" id="article-form">
  <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">
  <input type="hidden" name="action" value="art_save">
  <input type="hidden" name="id" value="<?= $formId ?>">

  <div class="card">
    <h2>محتوای اصلی</h2>
    <div class="fields-2">
      <?php
        $fTitle = $form['title'] ?? '';
        $fSlug = $form['slug'] ?? '';
        $fCat = $form['category'] ?? '';
      ?>
      <?php mag_field('title', 'عنوان مقاله *', (string) $fTitle); ?>
      <?php mag_field('slug', 'اسلگ نشانی (ترجیحاً لاتین)', (string) $fSlug, 'text', 'auto', 'خالی = از عنوان ساخته می‌شود'); ?>
      <label class="field">
        <span>دسته‌بندی *</span>
        <select name="category">
          <option value="">— انتخاب کنید —</option>
          <?php foreach ($categories as $catSlug => $catMeta): ?>
            <option value="<?= at_h($catSlug) ?>"<?= $fCat === $catSlug ? ' selected' : '' ?>><?= at_h($catMeta['label']) ?></option>
          <?php endforeach; ?>
        </select>
      </label>
      <?php mag_field('excerpt', 'چکیده (زیر عنوان و متا)', (string) ($form['excerpt'] ?? ''), 'text', '', 'حداکثر ۴۰۰ نویسه'); ?>
      <?php mag_field('cover', 'نشانی تصویر شاخص', (string) ($form['cover'] ?? ''), 'text', 'ltr', 'مثل /magazine/covers/x.jpg'); ?>
      <?php mag_field('cover_alt', 'متن جایگزین تصویر (alt)', (string) ($form['cover_alt'] ?? ''), 'text', '', 'الزامی برای دسترس‌پذیری'); ?>
    </div>

    <?php mag_textarea('sources', 'منابع و توضیحات (هر مورد در خط جدا)', (string) ($form['sources'] ?? ''), 3); ?>

    <label class="field">
      <span>متن مقاله — با تیتر H2 و H3، فهرست، لینک، تصویر، نقل‌قول و جدول</span>
      <div id="mag-editor" class="mag-editor" contenteditable="true" dir="rtl"
           role="textbox" aria-multiline="true" aria-label="ویرایشگر متن مقاله"><?= (string) ($form['body'] ?? '') ?></div>
      <input type="hidden" name="body" id="mag-body-input" value="">
    </label>
    <div class="mag-toolbar" id="mag-toolbar" role="toolbar" aria-label="ابزارهای ویرایش">
      <button type="button" data-cmd="bold" title="ضخیم"><b>B</b></button>
      <button type="button" data-cmd="italic" title="کج"><i>I</i></button>
      <button type="button" data-cmd="formatBlock" data-val="h2" title="تیتر ۲">H2</button>
      <button type="button" data-cmd="formatBlock" data-val="h3" title="تیتر ۳">H3</button>
      <button type="button" data-cmd="formatBlock" data-val="p" title="پاراگراف">P</button>
      <button type="button" data-cmd="insertUnorderedList" title="فهرست نقطه‌ای">• لیست</button>
      <button type="button" data-cmd="insertOrderedList" title="فهرست شماره‌دار">۱. لیست</button>
      <button type="button" data-act="link" title="درج لینک">لینک</button>
      <button type="button" data-act="image" title="درج تصویر">تصویر</button>
      <button type="button" data-act="quote" title="نقل‌قول">نقل‌قول</button>
      <button type="button" data-act="table" title="درج جدول">جدول</button>
      <button type="button" data-cmd="removeFormat" title="حذف قالب">پاک‌سازی</button>
    </div>
  </div>

  <div class="card" style="margin-top:14px">
    <h2>انتشار</h2>
    <div class="fields-2">
      <label class="field">
        <span>وضعیت</span>
        <select name="status">
          <option value="draft"<?= ($form['status'] ?? 'draft') === 'draft' ? ' selected' : '' ?>>پیش‌نویس</option>
          <option value="published"<?= ($form['status'] ?? '') === 'published' ? ' selected' : '' ?>>منتشرشده</option>
        </select>
      </label>
      <?php
        $publishAtValue = '';
        if (is_array($form) && !empty($form['publish_at'])) {
            $publishAtValue = str_replace(' ', 'T', substr((string) $form['publish_at'], 0, 16));
        }
        mag_field('publish_at', 'زمان انتشار', $publishAtValue, 'datetime-local', '', 'خالی = هنگام انتشار، زمان حال');
      ?>
    </div>
    <?php mag_check('featured', 'مقالهٔ ویژه (در صدر صفحهٔ مجله نمایش داده شود)', !empty($form['featured'])); ?>

    <div class="actions">
      <button class="btn btn-gold" type="submit"><?= $row !== null ? 'ذخیرهٔ تغییرات' : 'ذخیرهٔ مقاله' ?></button>
      <a class="btn" href="/admin/magazine.php">انصراف</a>
    </div>
  </div>

  <div class="card" style="margin-top:14px">
    <h2>سئو</h2>
    <div class="fields-2">
      <?php mag_field('seo_title', 'SEO Title', (string) ($form['seo_title'] ?? ''), 'text', '', 'خالی = عنوان مقاله'); ?>
      <?php mag_field('focus_keyword', 'کلمهٔ کلیدی اصلی', (string) ($form['focus_keyword'] ?? ''), 'text', ''); ?>
      <?php mag_field('canonical_url', 'Canonical URL', (string) ($form['canonical_url'] ?? ''), 'text', 'ltr', 'خالی = نشانی خودکار مقاله'); ?>
      <?php mag_field('og_image', 'OG Image', (string) ($form['og_image'] ?? ''), 'text', 'ltr', 'خالی = تصویر شاخص یا تصویر برند'); ?>
    </div>
    <?php mag_textarea('meta_description', 'Meta Description', (string) ($form['meta_description'] ?? ''), 2, 'خالی = چکیدهٔ مقاله'); ?>
    <?php mag_check('noindex', 'این مقاله ایندکس نشود (Noindex)', !empty($form['noindex'])); ?>

    <div class="actions">
      <button class="btn btn-gold" type="submit">ذخیره</button>
      <a class="btn" href="/admin/magazine.php">انصراف</a>
    </div>
  </div>
</form>

<script src="/admin/assets/magazine-editor.js" defer></script>

<?php endif; ?>

<?php admin_foot(); ?>
