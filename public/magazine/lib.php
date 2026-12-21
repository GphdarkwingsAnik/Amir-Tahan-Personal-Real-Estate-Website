<?php
/**
 * هستهٔ مجلهٔ تخصصی امیر طهان — پایگاه‌داده، پاک‌سازی محتوا، تاریخ شمسی و اسکیما.
 *
 * هم توسط صفحات عمومی /magazine/ و هم پنل ادمین (admin/magazine.php) include می‌شود.
 * ذخیره‌سازی: SQLite در api/data/magazine.sqlite (همان زیرساختی که از قبل روی هاست فعال است).
 */
declare(strict_types=1);

if (!defined('AT_API')) {
    define('AT_API', true);
}
require_once __DIR__ . '/../api/lib.php';

/** تعداد مقاله در هر صفحهٔ فهرست/جستجو. */
const MAG_PER_PAGE = 9;

/** دسته‌های ثابت مجله — تغییر نام یا ترتیب فقط اینجاست. */
function mag_categories(): array
{
    return [
        'property-valuation' => [
            'label' => 'ارزش‌گذاری ملک',
            'desc' => 'چطور قیمت یک ملک را بسنجیم، چه عامل‌هایی دخالت دارند و برآورد اولیه با کارشناسی رسمی چه فرقی دارد.',
        ],
        'buying-selling' => [
            'label' => 'خرید و فروش',
            'desc' => 'راهنمای مرحله‌به‌مرحلهٔ معامله، بررسی اسناد، مبایعه‌نامه و نکاتی که قبل از امضای قرارداد باید بدانید.',
        ],
        'market-analysis' => [
            'label' => 'تحلیل بازار',
            'desc' => 'نگاه تحلیلی به رفتار بازار مسکن، محله‌ها و عامل‌های مؤثر بر عرضه و تقاضا.',
        ],
        'investment' => [
            'label' => 'سرمایه‌گذاری',
            'desc' => 'انتخاب ملک برای سرمایه‌گذاری، مقایسهٔ گزینه‌ها و نکات مدیریت دارایی ملکی.',
        ],
        'real-estate-education' => [
            'label' => 'آموزش املاک',
            'desc' => 'واژه‌ها، قراردادها و فرآیندهای دنیای املاک، به زبان ساده و کاربردی.',
        ],
    ];
}

function mag_category_label(string $slug): string
{
    $cats = mag_categories();
    return $cats[$slug]['label'] ?? '';
}

function mag_valid_category(string $slug): bool
{
    return array_key_exists($slug, mag_categories());
}

/**
 * کانال‌های ارتباطی — آینهٔ src/config/site.ts در سمت سرور.
 * قاعدهٔ پروژه: فقط مقادیر واقعیِ ثبت‌شده در آن فایل اینجا تکرار می‌شوند.
 */
function mag_contact(): array
{
    return [
        'phone' => '09155553230',
        'instagram' => 'https://www.instagram.com/awmir.tahan/',
        'instagram_handle' => 'awmir.tahan',
        'area' => 'قاسم‌آباد، مشهد',
        'maps' => 'https://www.google.com/maps?q=36.366948,59.520666',
        'office' => 'مشهد، بلوار حجاب، بلوار دکتر حسابی شمالی، پلاک 275',
    ];
}

/** آدرس مطلق سایت (همان site_url پنل). */
function mag_base_url(): string
{
    $url = (string) at_config()['site_url'];
    return rtrim($url, '/');
}

function mag_article_url(string $slug): string
{
    return mag_base_url() . '/magazine/' . rawurlencode($slug) . '/';
}

function mag_category_url(string $slug, int $page = 1): string
{
    $url = mag_base_url() . '/magazine/category/' . rawurlencode($slug) . '/';
    if ($page > 1) {
        $url .= '?page=' . $page;
    }
    return $url;
}

/** «الان» به وقت تهران — همهٔ مقایسه‌های زمان‌بندی با همین سنجیده می‌شود. */
function mag_now(): string
{
    try {
        return (new DateTime('now', new DateTimeZone(AT_TZ)))->format('Y-m-d H:i:s');
    } catch (Throwable $ignored) {
        return gmdate('Y-m-d H:i:s');
    }
}

/* -------------------------------------------------------------------------
 * پایگاه‌داده — ساخت خودکار، مهاجرت و درج دانهٔ اولیه
 * ---------------------------------------------------------------------- */

function mag_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $dir = __DIR__ . '/../api/data';
    if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
        throw new RuntimeException('storage');
    }
    $guard = $dir . '/.htaccess';
    if (!is_file($guard)) {
        @file_put_contents(
            $guard,
            "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n"
            . "<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n"
        );
    }
    $pdo = new PDO('sqlite:' . $dir . '/magazine.sqlite', null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $pdo->exec('PRAGMA busy_timeout = 5000');
    try {
        $pdo->exec('PRAGMA journal_mode = WAL');
    } catch (Throwable $ignored) {
        /* برخی هاست‌های اشتراکی WAL را پشتیبانی نمی‌کنند */
    }

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS articles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            slug TEXT NOT NULL UNIQUE,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            excerpt TEXT NOT NULL DEFAULT "",
            body TEXT NOT NULL DEFAULT "",
            cover TEXT NOT NULL DEFAULT "",
            cover_alt TEXT NOT NULL DEFAULT "",
            sources TEXT NOT NULL DEFAULT "",
            status TEXT NOT NULL DEFAULT "draft",
            featured INTEGER NOT NULL DEFAULT 0,
            publish_at TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            seo_title TEXT NOT NULL DEFAULT "",
            meta_description TEXT NOT NULL DEFAULT "",
            focus_keyword TEXT NOT NULL DEFAULT "",
            canonical_url TEXT NOT NULL DEFAULT "",
            og_image TEXT NOT NULL DEFAULT "",
            noindex INTEGER NOT NULL DEFAULT 0
        )'
    );
    $pdo->exec('CREATE INDEX IF NOT EXISTS idx_articles_status ON articles (status, publish_at)');
    $pdo->exec('CREATE INDEX IF NOT EXISTS idx_articles_category ON articles (category, status)');

    mag_seed_if_empty($pdo);
    return $pdo;
}

/** اولین بار که دیتابیس ساخته می‌شود، مقاله‌های اولیه از seed.php درج می‌شوند. */
function mag_seed_if_empty(PDO $pdo): void
{
    $count = (int) $pdo->query('SELECT COUNT(*) AS c FROM articles')->fetch()['c'];
    if ($count > 0) {
        return;
    }
    $seed = require __DIR__ . '/seed.php';
    if (!is_array($seed) || !$seed) {
        return;
    }
    $stmt = $pdo->prepare(
        'INSERT INTO articles (
            slug, title, category, excerpt, body, cover, cover_alt, sources,
            status, featured, publish_at, created_at, updated_at,
            seo_title, meta_description, focus_keyword, canonical_url, og_image, noindex
        ) VALUES (
            :slug, :title, :category, :excerpt, :body, :cover, :cover_alt, :sources,
            :status, :featured, :publish_at, :created_at, :updated_at,
            :seo_title, :meta_description, :focus_keyword, :canonical_url, :og_image, :noindex
        )'
    );
    foreach ($seed as $article) {
        $stmt->execute([
            ':slug' => (string) $article['slug'],
            ':title' => (string) $article['title'],
            ':category' => (string) $article['category'],
            ':excerpt' => (string) ($article['excerpt'] ?? ''),
            ':body' => (string) ($article['body'] ?? ''),
            ':cover' => (string) ($article['cover'] ?? ''),
            ':cover_alt' => (string) ($article['cover_alt'] ?? ''),
            ':sources' => (string) ($article['sources'] ?? ''),
            ':status' => (string) ($article['status'] ?? 'published'),
            ':featured' => !empty($article['featured']) ? 1 : 0,
            ':publish_at' => $article['publish_at'] ?? null,
            ':created_at' => (string) ($article['created_at'] ?? mag_now()),
            ':updated_at' => (string) ($article['updated_at'] ?? ($article['created_at'] ?? mag_now())),
            ':seo_title' => (string) ($article['seo_title'] ?? ''),
            ':meta_description' => (string) ($article['meta_description'] ?? ''),
            ':focus_keyword' => (string) ($article['focus_keyword'] ?? ''),
            ':canonical_url' => (string) ($article['canonical_url'] ?? ''),
            ':og_image' => (string) ($article['og_image'] ?? ''),
            ':noindex' => !empty($article['noindex']) ? 1 : 0,
        ]);
    }
}

/* -------------------------------------------------------------------------
 * پرس‌وجوهای نمایش — فقط مقاله‌های منتشرشدهٔ زمان‌دارشده
 * ---------------------------------------------------------------------- */

/** بخش SQL مشترک «در معرض دید»: منتشرشده و زمان انتشار رسیده باشد. */
function mag_visible_sql(): string
{
    return "status = 'published' AND (publish_at IS NULL OR publish_at <= :now)";
}

function mag_latest(int $limit, ?string $category = null): array
{
    $pdo = mag_db();
    $sql = 'SELECT * FROM articles WHERE ' . mag_visible_sql();
    if ($category !== null) {
        $sql .= ' AND category = :category';
    }
    $sql .= ' ORDER BY COALESCE(publish_at, created_at) DESC, id DESC LIMIT :limit';
    $stmt = $pdo->prepare($sql);
    $stmt->bindValue(':now', mag_now());
    if ($category !== null) {
        $stmt->bindValue(':category', $category);
    }
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->execute();
    return $stmt->fetchAll();
}

/** مقالهٔ ویژهٔ (آخرین منتشرشدهٔ) علامت‌خورده؛ اگر نبود، آخرین مقاله. */
function mag_featured(): ?array
{
    $pdo = mag_db();
    $stmt = $pdo->prepare(
        'SELECT * FROM articles WHERE ' . mag_visible_sql() . ' AND featured = 1
         ORDER BY COALESCE(publish_at, created_at) DESC LIMIT 1'
    );
    $stmt->bindValue(':now', mag_now());
    $stmt->execute();
    $row = $stmt->fetch();
    if ($row) {
        return $row;
    }
    $latest = mag_latest(1);
    return $latest ? $latest[0] : null;
}

function mag_count(?string $category = null, ?string $search = null): int
{
    $pdo = mag_db();
    $sql = 'SELECT COUNT(*) AS c FROM articles WHERE ' . mag_visible_sql();
    if ($category !== null) {
        $sql .= ' AND category = :category';
    }
    if ($search !== null && $search !== '') {
        $sql .= ' AND (title LIKE :q OR excerpt LIKE :q OR body LIKE :q)';
    }
    $stmt = $pdo->prepare($sql);
    $stmt->bindValue(':now', mag_now());
    if ($category !== null) {
        $stmt->bindValue(':category', $category);
    }
    if ($search !== null && $search !== '') {
        $stmt->bindValue(':q', '%' . $search . '%');
    }
    $stmt->execute();
    return (int) $stmt->fetch()['c'];
}

function mag_page(int $page, ?string $category = null, ?string $search = null): array
{
    $pdo = mag_db();
    $offset = (max(1, $page) - 1) * MAG_PER_PAGE;
    $sql = 'SELECT * FROM articles WHERE ' . mag_visible_sql();
    if ($category !== null) {
        $sql .= ' AND category = :category';
    }
    if ($search !== null && $search !== '') {
        $sql .= ' AND (title LIKE :q OR excerpt LIKE :q OR body LIKE :q)';
    }
    $sql .= ' ORDER BY COALESCE(publish_at, created_at) DESC, id DESC LIMIT :limit OFFSET :offset';
    $stmt = $pdo->prepare($sql);
    $stmt->bindValue(':now', mag_now());
    if ($category !== null) {
        $stmt->bindValue(':category', $category);
    }
    if ($search !== null && $search !== '') {
        $stmt->bindValue(':q', '%' . $search . '%');
    }
    $stmt->bindValue(':limit', MAG_PER_PAGE, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    return $stmt->fetchAll();
}

/** مقاله با اسلگ — برای صفحهٔ مقاله (پیش‌نمایش: بدون شرط انتشار). */
function mag_by_slug(string $slug, bool $preview = false): ?array
{
    $pdo = mag_db();
    $stmt = $pdo->prepare('SELECT * FROM articles WHERE slug = :slug');
    $stmt->bindValue(':slug', $slug);
    $stmt->execute();
    $row = $stmt->fetch();
    if (!$row) {
        return null;
    }
    if ($preview) {
        return $row;
    }
    if ($row['status'] !== 'published') {
        return null;
    }
    $publishAt = $row['publish_at'];
    if ($publishAt !== null && $publishAt > mag_now()) {
        return null;
    }
    return $row;
}

/** مقاله‌های مرتبط: همان دسته، نزدیک‌ترین زمان انتشار، بدون خودِ مقاله. */
function mag_related(array $article, int $limit = 3): array
{
    $pdo = mag_db();
    $stmt = $pdo->prepare(
        'SELECT * FROM articles WHERE ' . mag_visible_sql()
        . ' AND category = :category AND id != :id
         ORDER BY ABS(julianday(COALESCE(publish_at, created_at)) - julianday(:ref)) ASC
         LIMIT :limit'
    );
    $stmt->bindValue(':now', mag_now());
    $stmt->bindValue(':category', $article['category']);
    $stmt->bindValue(':id', (int) $article['id'], PDO::PARAM_INT);
    $stmt->bindValue(':ref', (string) ($article['publish_at'] ?? $article['created_at']));
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->execute();
    $rows = $stmt->fetchAll();
    if (count($rows) < $limit) {
        /* اگر دسته خالی بود، از آخرین مقاله‌ها پر می‌شود */
        foreach (mag_latest($limit + 1) as $extra) {
            if ((int) $extra['id'] === (int) $article['id']) {
                continue;
            }
            $exists = false;
            foreach ($rows as $have) {
                if ((int) $have['id'] === (int) $extra['id']) {
                    $exists = true;
                    break;
                }
            }
            if (!$exists) {
                $rows[] = $extra;
            }
            if (count($rows) >= $limit) {
                break;
            }
        }
    }
    return $rows;
}

/** تعداد مقالهٔ هر دسته (برای نمایش روی کارت‌های دسته‌ها). */
function mag_category_counts(): array
{
    $pdo = mag_db();
    $out = array_fill_keys(array_keys(mag_categories()), 0);
    $stmt = $pdo->prepare(
        'SELECT category, COUNT(*) AS c FROM articles WHERE ' . mag_visible_sql() . ' GROUP BY category'
    );
    $stmt->bindValue(':now', mag_now());
    $stmt->execute();
    foreach ($stmt->fetchAll() as $row) {
        if (array_key_exists($row['category'], $out)) {
            $out[$row['category']] = (int) $row['c'];
        }
    }
    return $out;
}

/* -------------------------------------------------------------------------
 * نمایش: زمان، زمان مطالعه، خواندن متن
 * ---------------------------------------------------------------------- */

/** تبدیل میلادی به شمسی — قاعدهٔ حسابی ۳۳ساله (اعتبارسنجی‌شده با Intl). */
function mag_jdn(int $gy, int $gm, int $gd): int
{
    $a = intdiv(14 - $gm, 12);
    $y = $gy + 4800 - $a;
    $m = $gm + 12 * $a - 3;
    return $gd + intdiv(153 * $m + 2, 5) + 365 * $y
        + intdiv($y, 4) - intdiv($y, 100) + intdiv($y, 400) - 32045;
}

function mag_jalali_leap(int $jy): bool
{
    return in_array($jy % 33, [1, 5, 9, 13, 17, 22, 26, 30], true);
}

/** تعداد سال‌های کبیسه از سال ۱ تا $n. */
function mag_jalali_leaps_until(int $n): int
{
    if ($n <= 0) {
        return 0;
    }
    $blocks = intdiv($n, 33);
    $rem = $n % 33;
    $leaps = $blocks * 8;
    foreach ([1, 5, 9, 13, 17, 22, 26, 30] as $mod) {
        if ($mod <= $rem) {
            $leaps++;
        }
    }
    return $leaps;
}

/** JDN اول فروردین سال $jy شمسی (epoch: ۱ فروردین ۱ = ۱۹۴۸۳۲۰). */
function mag_jalali_new_year_jdn(int $jy): int
{
    return 1948320 + ($jy - 1) * 365 + mag_jalali_leaps_until($jy - 1);
}

/** [سال، ماه، روز] شمسی برای تاریخ میلادی. */
function mag_to_jalali(int $gy, int $gm, int $gd): array
{
    $jdn = mag_jdn($gy, $gm, $gd);
    $jy = max(1, (int) floor(($jdn - 1948320) / 365.2422) + 1);
    while (mag_jalali_new_year_jdn($jy) > $jdn) {
        $jy--;
    }
    while (mag_jalali_new_year_jdn($jy + 1) <= $jdn) {
        $jy++;
    }
    $remaining = $jdn - mag_jalali_new_year_jdn($jy);
    $months = [31, 31, 31, 30, 31, 30, 30, 30, 30, 30, 30];
    $jm = 1;
    while ($jm <= 11 && $remaining >= $months[$jm - 1]) {
        $remaining -= $months[$jm - 1];
        $jm++;
    }
    return [$jy, $jm, $remaining + 1];
}

const MAG_JALALI_MONTHS = [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];

/** «۲۱ آذر ۱۴۰۵» از رشتهٔ 'Y-m-d H:i:s' یا 'Y-m-d'. */
function mag_fa_date(?string $datetime): string
{
    if ($datetime === null || $datetime === '') {
        return '';
    }
    $parts = explode(' ', $datetime);
    $date = $parts[0];
    $bits = explode('-', $date);
    if (count($bits) !== 3) {
        return '';
    }
    [$gy, $gm, $gd] = array_map('intval', $bits);
    [$jy, $jm, $jd] = mag_to_jalali($gy, $gm, $gd);
    return at_fa($jd) . ' ' . MAG_JALALI_MONTHS[$jm - 1] . ' ' . at_fa($jy);
}

/** ساعت «۱۴:۳۰» از رشتهٔ زمان. */
function mag_fa_time(?string $datetime): string
{
    if ($datetime === null || $datetime === '') {
        return '';
    }
    $bits = explode(' ', $datetime);
    if (count($bits) < 2) {
        return '';
    }
    return at_fa(substr($bits[1], 0, 5));
}

/** دقیقهٔ مطالعه از تعداد واژه‌های متن (۲۰۰ واژه در دقیقه). */
function mag_read_time(string $bodyHtml): int
{
    $text = trim(strip_tags($bodyHtml));
    $words = preg_split('/\s+/u', $text, -1, PREG_SPLIT_NO_EMPTY);
    $count = is_array($words) ? count($words) : 0;
    return max(1, (int) ceil($count / 200));
}

/** چکیده: اگر خالی بود، از اولین جمله‌های متن ساخته می‌شود. */
function mag_excerpt(array $article, int $max = 200): string
{
    $excerpt = trim((string) $article['excerpt']);
    if ($excerpt !== '') {
        return $excerpt;
    }
    $text = trim(preg_replace('/\s+/u', ' ', strip_tags((string) $article['body'])));
    if ($text === '') {
        return '';
    }
    if (function_exists('mb_substr')) {
        return mb_substr($text, 0, $max) . (mb_strlen($text) > $max ? '…' : '');
    }
    return substr($text, 0, $max);
}

/* -------------------------------------------------------------------------
 * پاک‌سازی HTML محتوا (allowlist) — در ویرایشگر و seed از همین می‌گذرد
 * ---------------------------------------------------------------------- */

function mag_safe_url(string $url): ?string
{
    $url = trim($url);
    if ($url === '') {
        return null;
    }
    if (preg_match('#^(https?:)?//#i', $url) === 1) {
        return $url;
    }
    if (preg_match('#^(mailto|tel):#i', $url) === 1) {
        return $url;
    }
    if ($url[0] === '/' && ($url[1] ?? '') !== '/') {
        return $url;
    }
    return null;
}

/**
 * پاک‌سازی HTML محتوای مقاله — فقط تگ‌ها و ویژگی‌های مجاز می‌مانند.
 * لینک‌ها و تصاویر ناامن (javascript:, data:) حذف می‌شوند.
 */
function mag_sanitize_html(string $html): string
{
    if (trim($html) === '') {
        return '';
    }
    $allowed = [
        'p' => [], 'h2' => [], 'h3' => [], 'br' => [], 'hr' => [],
        'strong' => [], 'em' => [], 'b' => [], 'i' => [], 'u' => [],
        'ul' => [], 'ol' => ['start'], 'li' => [],
        'a' => ['href', 'title', 'target', 'rel'],
        'img' => ['src', 'alt', 'loading', 'width', 'height'],
        'blockquote' => [], 'cite' => [],
        'table' => [], 'thead' => [], 'tbody' => [], 'tr' => [],
        'th' => ['colspan', 'rowspan', 'scope'], 'td' => ['colspan', 'rowspan'],
        'figure' => [], 'figcaption' => [],
    ];

    $dom = new DOMDocument();
    $prev = libxml_use_internal_errors(true);
    $dom->loadHTML(
        '<?xml encoding="utf-8"?><div id="mag-root">' . $html . '</div>',
        LIBXML_HTML_NODEFDTD | LIBXML_HTML_NOIMPLIED
    );
    libxml_clear_errors();
    libxml_use_internal_errors($prev);

    $root = $dom->getElementById('mag-root');
    if (!$root) {
        return '';
    }

    $clean_node = function (DOMNode $node) use (&$clean_node, $allowed, $dom): void {
        foreach (iterator_to_array($node->childNodes) as $child) {
            if ($child instanceof DOMComment) {
                $node->removeChild($child);
                continue;
            }
            if (!($child instanceof DOMElement)) {
                continue;
            }
            $tag = strtolower($child->tagName);
            if (!array_key_exists($tag, $allowed)) {
                /* تگ غیرمجاز: محتوایش جایگزین خودش می‌شود */
                while ($child->firstChild) {
                    $node->insertBefore($child->firstChild, $child);
                }
                $node->removeChild($child);
                continue;
            }
            /* حذف ویژگی‌های غیرمجاز */
            foreach (iterator_to_array($child->attributes) as $attr) {
                $name = strtolower($attr->name);
                if (!in_array($name, $allowed[$tag], true)) {
                    $child->removeAttribute($attr->name);
                    continue;
                }
                $value = trim($attr->value);
                if (in_array($name, ['href', 'src'], true)) {
                    $safe = mag_safe_url($value);
                    if ($safe === null) {
                        $child->removeAttribute($attr->name);
                    } else {
                        $child->setAttribute($attr->name, $safe);
                    }
                } elseif ($name === 'target') {
                    if (!in_array($value, ['_blank', '_self'], true)) {
                        $child->removeAttribute($attr->name);
                    }
                } elseif ($name === 'loading') {
                    if (!in_array($value, ['lazy', 'eager'], true)) {
                        $child->removeAttribute($attr->name);
                    }
                }
            }
            /* لینک خارجی با امنیت rel */
            if ($tag === 'a') {
                $href = $child->getAttribute('href');
                if ($href !== '' && preg_match('#^https?://#i', $href) === 1
                    && !str_starts_with($href, mag_base_url())) {
                    $child->setAttribute('rel', 'noopener noreferrer nofollow');
                    $child->setAttribute('target', '_blank');
                }
            }
            /* تصویر بدون alt مجاز نیست */
            if ($tag === 'img' && trim($child->getAttribute('alt')) === '') {
                $child->setAttribute('alt', 'تصویر مقاله');
            }
            if ($tag === 'img' && !$child->hasAttribute('loading')) {
                $child->setAttribute('loading', 'lazy');
            }
            $clean_node($child);
        }
    };
    $clean_node($root);

    $out = '';
    foreach ($root->childNodes as $child) {
        $out .= $dom->saveHTML($child);
    }
    return $out;
}

/* -------------------------------------------------------------------------
 * فهرست خودکار عناوین (TOC) — شناسه‌گذاری h2/h3 و استخراج سلسله‌مراتب
 * ---------------------------------------------------------------------- */

/**
 * @return array{html: string, toc: array<int, array{level:int,id:string,text:string}>}
 */
function mag_build_toc(string $bodyHtml): array
{
    if (trim($bodyHtml) === '') {
        return ['html' => '', 'toc' => []];
    }
    $dom = new DOMDocument();
    $prev = libxml_use_internal_errors(true);
    $dom->loadHTML(
        '<?xml encoding="utf-8"?><div id="mag-root">' . $bodyHtml . '</div>',
        LIBXML_HTML_NODEFDTD | LIBXML_HTML_NOIMPLIED
    );
    libxml_clear_errors();
    libxml_use_internal_errors($prev);
    $root = $dom->getElementById('mag-root');
    if (!$root) {
        return ['html' => $bodyHtml, 'toc' => []];
    }

    $toc = [];
    $index = 0;
    $walker = function (DOMNode $node) use (&$walker, &$toc, &$index): void {
        foreach ($node->childNodes as $child) {
            if (!($child instanceof DOMElement)) {
                continue;
            }
            $tag = strtolower($child->tagName);
            if ($tag === 'h2' || $tag === 'h3') {
                $index++;
                $id = 'sec-' . $index;
                $child->setAttribute('id', $id);
                $toc[] = [
                    'level' => $tag === 'h2' ? 2 : 3,
                    'id' => $id,
                    'text' => trim(preg_replace('/\s+/u', ' ', $child->textContent)),
                ];
            }
            $walker($child);
        }
    };
    $walker($root);

    $out = '';
    foreach ($root->childNodes as $child) {
        $out .= $dom->saveHTML($child);
    }
    return ['html' => $out, 'toc' => $toc];
}

/* -------------------------------------------------------------------------
 * دادهٔ خام برای فهرست سایت‌مپ
 * ---------------------------------------------------------------------- */

/** @return array<int, array{slug:string, category:string, updated_at:string}> */
function mag_sitemap_articles(): array
{
    $pdo = mag_db();
    $stmt = $pdo->prepare(
        'SELECT slug, category, updated_at FROM articles WHERE ' . mag_visible_sql() . ' AND noindex = 0
         ORDER BY updated_at DESC'
    );
    $stmt->bindValue(':now', mag_now());
    $stmt->execute();
    return $stmt->fetchAll();
}
