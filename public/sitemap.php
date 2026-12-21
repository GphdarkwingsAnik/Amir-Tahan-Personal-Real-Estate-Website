<?php
/**
 * سایت‌مپ پویا — /sitemap.xml
 *
 * URLهای ثابت سایت از فایل استاتیک sitemap.xml خوانده می‌شوند (حفظ همان
 * خروجی قبلی) و مقاله‌ها و دسته‌های مجله با lastmod واقعی اضافه می‌شوند.
 * اگر دیتابیس مجله در دسترس نباشد، فقط بخش ثابت خروج داده می‌شود.
 */
declare(strict_types=1);

define('AT_API', true);
require __DIR__ . '/magazine/lib.php';

header('Content-Type: application/xml; charset=utf-8');
header('X-Content-Type-Options: nosniff');

$base = @file_get_contents(__DIR__ . '/sitemap.xml');
if ($base === false || strpos($base, '</urlset>') === false) {
    http_response_code(500);
    echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n"
        . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>';
    exit;
}

$entries = [];

/** @param string $lastmod */
$add = function (string $loc, string $lastmod, string $changefreq, string $priority) use (&$entries): void {
    $entries[] = '  <url>' . "\n"
        . '    <loc>' . htmlspecialchars($loc, ENT_XML1 | ENT_QUOTES, 'UTF-8') . '</loc>' . "\n"
        . '    <lastmod>' . htmlspecialchars($lastmod, ENT_XML1 | ENT_QUOTES, 'UTF-8') . '</lastmod>' . "\n"
        . '    <changefreq>' . $changefreq . '</changefreq>' . "\n"
        . '    <priority>' . $priority . '</priority>' . "\n"
        . '  </url>';
};

try {
    $articles = mag_sitemap_articles();
    $byDate = [];
    foreach ($articles as $article) {
        $byDate[] = substr($article['updated_at'], 0, 10);
    }
    $hubLastmod = $byDate ? max($byDate) : date('Y-m-d');
    $add(mag_base_url() . '/magazine/', $hubLastmod, 'weekly', '0.8');

    $counts = mag_category_counts();
    foreach (mag_categories() as $slug => $cat) {
        if (($counts[$slug] ?? 0) === 0) {
            continue;
        }
        /* تاریخ دسته = آخرین به‌روزرسانی مقاله‌های همان دسته */
        $catDates = [];
        foreach ($articles as $article) {
            if ((string) $article['category'] === $slug) {
                $catDates[] = substr($article['updated_at'], 0, 10);
            }
        }
        $catLastmod = $catDates ? max($catDates) : $hubLastmod;
        $add(mag_category_url($slug), $catLastmod, 'weekly', '0.6');
    }

    foreach ($articles as $article) {
        $add(
            mag_article_url($article['slug']),
            substr($article['updated_at'], 0, 10),
            'monthly',
            '0.6'
        );
    }
} catch (Throwable $error) {
    /* دیتابیس در دسترس نیست — فقط بخش ثابت سایت‌مپ خروج داده می‌شود */
    $entries = [];
}

$block = $entries ? implode("\n", $entries) . "\n" : '';
echo str_replace('</urlset>', $block . '</urlset>', $base);
