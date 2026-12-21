<?php
/**
 * قالب مشترک صفحه‌های پنل ادمین.
 */
declare(strict_types=1);

if (!function_exists('admin_logged_in')) {
    http_response_code(403);
    exit;
}

function admin_head(string $title, bool $nav = true, string $active = '', string $mainClass = 'wrap'): void
{
    ?>
<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title><?= at_h($title) ?> — پنل امیر طهان</title>
  <link rel="stylesheet" href="/admin/assets/admin.css">
</head>
<body>
<?php if ($nav && admin_logged_in()): ?>
  <header class="site-header">
    <div class="wrap">
      <a class="brand" href="/admin/">
        <span class="brand-fa">پنل مدیریت</span>
        <span class="brand-en">AMIR TAHAN</span>
      </a>
      <nav class="nav" aria-label="منوی پنل">
        <a href="/admin/" class="<?= $active === 'dashboard' ? 'active' : '' ?>">داشبورد</a>
        <a href="/admin/leads.php" class="<?= $active === 'leads' ? 'active' : '' ?>">سرنخ‌ها</a>
        <a href="/admin/developers.php" class="<?= $active === 'developers' ? 'active' : '' ?>">سازندگان</a>
        <a href="/admin/magazine.php" class="<?= $active === 'magazine' ? 'active' : '' ?>">مجله</a>
        <a href="/admin/settings.php" class="<?= $active === 'settings' ? 'active' : '' ?>">تنظیمات</a>
        <form class="inline-form" method="post" action="/admin/logout.php">
          <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">
          <button type="submit">خروج</button>
        </form>
      </nav>
    </div>
  </header>
<?php endif; ?>
<main class="<?= at_h($mainClass) ?>">
<?php
    $flashes = admin_flashes();
    if ($flashes) {
        echo '<div class="flashes">';
        foreach ($flashes as $flash) {
            $type = isset($flash['t']) && $flash['t'] === 'err' ? ' err' : '';
            echo '<div class="flash' . $type . '">' . at_h($flash['m'] ?? '') . '</div>';
        }
        echo '</div>';
    }
}

function admin_foot(): void
{
    ?>
  <p class="footer-note">پنل خصوصی امیر طهان — دسترسی بدون اجازه مسدود است.</p>
</main>
</body>
</html>
<?php
}

/* ---------------------------- نمودار ستونی ---------------------------- */

/**
 * @param string[] $labels برچسب محور افقی
 * @param int[]    $views  بازدید هر روز
 * @param int[]    $uniques بازدیدکنندهٔ یکتای هر روز
 */
function admin_chart(array $labels, array $views, array $uniques): string
{
    $count = max(count($views), count($labels));
    if ($count === 0) {
        return '<p class="empty">داده‌ای برای نمایش نیست.</p>';
    }

    $w = 720.0;
    $h = 210.0;
    $padL = 36.0;
    $padR = 8.0;
    $padT = 12.0;
    $padB = 26.0;
    $innerW = $w - $padL - $padR;
    $innerH = $h - $padT - $padB;

    $max = 1.0;
    for ($i = 0; $i < $count; $i++) {
        $max = max($max, isset($views[$i]) ? (float) $views[$i] : 0.0, isset($uniques[$i]) ? (float) $uniques[$i] : 0.0);
    }
    $scaleMax = (int) (ceil($max / 4) * 4);
    if ($scaleMax < 4) {
        $scaleMax = 4;
    }

    $slot = $innerW / $count;
    $barW = max(2.0, $slot * 0.6);

    $svg = '<svg class="chart" viewBox="0 0 ' . $w . ' ' . $h . '" role="img" aria-label="نمودار بازدید ۳۰ روز اخیر">';

    for ($g = 0; $g <= 2; $g++) {
        $value = (int) round($scaleMax * $g / 2);
        $y = $padT + $innerH - ($innerH * $g / 2);
        $svg .= '<line x1="' . $padL . '" y1="' . round($y, 1) . '" x2="' . ($w - $padR) . '" y2="' . round($y, 1)
            . '" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 4" />';
        $svg .= '<text x="' . ($padL - 6) . '" y="' . round($y + 3, 1) . '" text-anchor="end">' . at_fa($value) . '</text>';
    }

    $points = [];
    for ($i = 0; $i < $count; $i++) {
        $v = isset($views[$i]) ? (int) $views[$i] : 0;
        $u = isset($uniques[$i]) ? (int) $uniques[$i] : 0;
        $x = $padL + $slot * $i + ($slot - $barW) / 2;
        $barH = $v > 0 ? max(1.5, $innerH * $v / $scaleMax) : 0.0;
        $y = $padT + $innerH - $barH;
        $label = isset($labels[$i]) ? (string) $labels[$i] : '';
        $svg .= '<rect x="' . round($x, 1) . '" y="' . round($y, 1) . '" width="' . round($barW, 1)
            . '" height="' . round($barH, 1) . '" rx="2" fill="#e9c52e" opacity="' . ($v > 0 ? '0.82' : '0') . '">'
            . '<title>' . at_h($label) . ' — ' . at_fa($v) . ' بازدید، ' . at_fa($u) . ' یکتا</title></rect>';

        $cx = $padL + $slot * $i + $slot / 2;
        $cy = $padT + $innerH - ($u > 0 ? max(1.5, $innerH * $u / $scaleMax) : 0.0);
        $points[] = round($cx, 1) . ',' . round($cy, 1);

        if ($i % 5 === 0 || $i === $count - 1) {
            $svg .= '<text x="' . round($cx, 1) . '" y="' . ($h - 8) . '" text-anchor="middle">'
                . at_h($label) . '</text>';
        }
    }

    $svg .= '<polyline points="' . implode(' ', $points)
        . '" fill="none" stroke="#2f9e6d" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />';

    $svg .= '</svg>';
    return $svg;
}

/* ---------------------------- فهرست ستونی ---------------------------- */

/**
 * @param array<int, array{0:string,1:int|float}> $items
 */
function admin_bar_list(array $items, bool $muted = false): string
{
    if (!$items) {
        return '<p class="empty">هنوز داده‌ای ثبت نشده است.</p>';
    }
    $max = 1.0;
    foreach ($items as $item) {
        $max = max($max, (float) $item[1]);
    }
    $html = '<div class="rows">';
    foreach ($items as $item) {
        $label = (string) $item[0];
        $value = (float) $item[1];
        $pct = max(1.5, $value / $max * 100);
        $html .= '<div class="row-item' . ($muted ? ' muted' : '') . '">'
            . '<div class="row-top"><b>' . at_h($label) . '</b><span>' . at_fa(number_format($value)) . '</span></div>'
            . '<div class="track"><span style="width:' . round($pct, 1) . '%"></span></div>'
            . '</div>';
    }
    $html .= '</div>';
    return $html;
}

/**
 * @param array<int, array{0:string,1:int}> $rows
 */
function admin_funnel(array $rows): string
{
    if (!$rows) {
        return '<p class="empty">هنوز داده‌ای ثبت نشده است.</p>';
    }
    $first = max(1, (int) $rows[0][1]);
    $html = '<div class="rows">';
    foreach ($rows as $index => $row) {
        $label = (string) $row[0];
        $value = (int) $row[1];
        $pct = max(1.5, $value / $first * 100);
        $rate = at_fa(number_format($value / $first * 100, 1)) . '٪';
        $html .= '<div class="row-item' . ($index > 0 ? ' muted' : '') . '">'
            . '<div class="row-top"><b>' . at_h($label) . '</b><span>' . at_fa(number_format($value)) . ' — ' . $rate . '</span></div>'
            . '<div class="track"><span style="width:' . round($pct, 1) . '%"></span></div>'
            . '</div>';
    }
    $html .= '</div>';
    return $html;
}
