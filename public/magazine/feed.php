<?php
/**
 * فید RSS مجله — /magazine/feed.xml
 *
 * خروجی RSS 2.0 از مقاله‌های منتشرشده؛ برای خوانندگان و ابزارهای خبرخوان
 * و کمک به کشف سریع‌تر محتوای تازه توسط موتورهای جستجو.
 */
declare(strict_types=1);

require __DIR__ . '/lib.php';

header('Content-Type: application/rss+xml; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=1800');

$xmlEscape = static fn (string $value): string => htmlspecialchars($value, ENT_XML1 | ENT_QUOTES, 'UTF-8');

try {
    $articles = mag_latest(30);
} catch (Throwable $error) {
    $articles = [];
}

$base = mag_base_url();
$channelLink = $base . '/magazine/';

$items = '';
$lastBuild = date('r');
foreach ($articles as $article) {
    $url = mag_article_url((string) $article['slug']);
    $pub = !empty($article['publish_at'])
        ? strtotime((string) $article['publish_at'])
        : strtotime((string) $article['created_at']);
    if ($pub !== false) {
        $lastBuild = date('r', $pub);
    }
    $title = $xmlEscape((string) $article['title']);
    $desc = $xmlEscape(mag_excerpt($article, 240));
    $category = $xmlEscape(mag_category_label((string) $article['category']));
    $pubDate = $pub !== false ? date('r', $pub) : date('r');
    $guid = $xmlEscape($url);

    $items .= '    <item>' . "\n"
        . '      <title>' . $title . '</title>' . "\n"
        . '      <link>' . $guid . '</link>' . "\n"
        . '      <guid isPermaLink="true">' . $guid . '</guid>' . "\n"
        . '      <pubDate>' . $pubDate . '</pubDate>' . "\n"
        . '      <description>' . $desc . '</description>' . "\n"
        . ($category !== '' ? '      <category>' . $category . '</category>' . "\n" : '')
        . '    </item>' . "\n";
}

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n"
    . '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">' . "\n"
    . '  <channel>' . "\n"
    . '    <title>' . $xmlEscape('مجله تخصصی امیر طهان') . '</title>' . "\n"
    . '    <link>' . $xmlEscape($channelLink) . '</link>' . "\n"
    . '    <atom:link href="' . $xmlEscape($base . '/magazine/feed.xml') . '" rel="self" type="application/rss+xml"/>' . "\n"
    . '    <description>' . $xmlEscape('مقالات تخصصی دربارهٔ برآورد قیمت، خرید و فروش، تحلیل بازار، سرمایه‌گذاری و قراردادهای ملکی.') . '</description>' . "\n"
    . '    <language>fa</language>' . "\n"
    . '    <lastBuildDate>' . $lastBuild . '</lastBuildDate>' . "\n"
    . $items
    . '  </channel>' . "\n"
    . '</rss>' . "\n";
