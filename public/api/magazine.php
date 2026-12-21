<?php
/**
 * API عمومی مجله — فقط خواندن (برای بخش «از مجله» در صفحهٔ اصلی).
 *
 * GET /api/magazine.php?limit=3   → آخرین مقاله‌های منتشرشده
 * تا زمانی که دیتابیس مجله ساخته نشده باشد، 404 برمی‌گردد تا سایت
 * از دادهٔ پشتیبانِ بستهبندی‌شدهٔ خود استفاده کند.
 */
declare(strict_types=1);

define('AT_API', true);
require __DIR__ . '/../magazine/lib.php';

try {
    $limit = (int) ($_GET['limit'] ?? 3);
} catch (Throwable $ignored) {
    $limit = 3;
}
$limit = max(1, min(12, $limit));

if (!is_file(__DIR__ . '/data/magazine.sqlite')) {
    at_json(404, ['ok' => false, 'error' => 'not-found']);
}

try {
    $rows = mag_latest($limit);
} catch (Throwable $error) {
    at_json(500, ['ok' => false, 'error' => 'unavailable']);
}

$articles = [];
foreach ($rows as $row) {
    $articles[] = [
        'slug' => (string) $row['slug'],
        'title' => (string) $row['title'],
        'category' => (string) $row['category'],
        'categoryLabel' => mag_category_label((string) $row['category']),
        'excerpt' => mag_excerpt($row, 180),
        'cover' => (string) $row['cover'],
        'coverAlt' => (string) $row['cover_alt'],
        'readTime' => mag_read_time((string) $row['body']),
        'publishAt' => (string) ($row['publish_at'] ?? $row['created_at']),
    ];
}

at_json(200, ['ok' => true, 'articles' => $articles]);
