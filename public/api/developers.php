<?php
/**
 * خواندن دادهٔ زندهٔ سازندگان و پروژه‌ها برای سایت (فقط خواندن).
 *
 * منبع: api/data/developers.json که پنل ادمین (admin/developers.php) می‌سازد.
 * تا زمانی که فایل ساخته نشود ۴۰۴ برمی‌گردد و سایت از دادهٔ بستهبندی‌شدهٔ خود
 * استفاده می‌کند؛ فایل خراب (JSON نامعتبر) با ۵۰۰ مشخص می‌شود.
 */
declare(strict_types=1);

define('AT_API', true);
require __DIR__ . '/lib.php';

$path = __DIR__ . '/data/developers.json';
if (!is_file($path)) {
    at_json(404, ['ok' => false, 'error' => 'not-found']);
}

$raw = @file_get_contents($path);
$data = $raw === false ? null : json_decode($raw, true);
if (!is_array($data)) {
    at_json(500, ['ok' => false, 'error' => 'corrupt']);
}

$list = [];
foreach ($data as $item) {
    if (is_array($item)) {
        $list[] = $item;
    }
}

at_json(200, ['ok' => true, 'developers' => $list]);
