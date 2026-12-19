<?php
/**
 * ثبت سرنخ برآوردگر قیمت (شماره تماس مشتری + خلاصهٔ برآورد).
 *
 * ۱) افزودن ردیف به فایل ماهانهٔ CSV در پوشهٔ leads (پشتیبان انسانی)
 * ۲) ثبت در پایگاه‌دادهٔ SQLite برای پنل ادمین و ربات تلگرام
 * ۳) ارسال اعلان فوری تلگرام (در صورت تنظیم توکن و chat id)
 * ۴) ارسال ایمیل (در صورت پر بودن MAIL_TO در config.php)
 */
declare(strict_types=1);

define('AT_API', true);
require __DIR__ . '/lib.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    at_json(405, ['ok' => false, 'error' => 'method']);
}

$raw = file_get_contents('php://input');
if ($raw === false || strlen($raw) > 20000) {
    at_json(413, ['ok' => false, 'error' => 'payload']);
}

$data = json_decode($raw, true);
if (!is_array($data)) {
    at_json(400, ['ok' => false, 'error' => 'json']);
}

// هانی‌پات؛ ربات‌ها این فیلد مخفی را پر می‌کنند
if (!empty($data['website'])) {
    at_json(200, ['ok' => true]);
}

$phone = preg_replace('/\D+/', '', (string) ($data['phone'] ?? ''));
$phone = is_string($phone) ? $phone : '';
if (strpos($phone, '0098') === 0) {
    $phone = substr($phone, 4);
} elseif (strpos($phone, '98') === 0 && strlen($phone) >= 12) {
    $phone = substr($phone, 2);
}
if (strlen($phone) === 10 && $phone[0] === '9') {
    $phone = '0' . $phone;
}
if (!preg_match('/^09\d{9}$/', $phone)) {
    at_json(422, ['ok' => false, 'error' => 'phone']);
}

$field = static function (string $key, int $max = 120) use ($data): string {
    return at_clean_text($data[$key] ?? '', $max);
};

$area = $field('area', 80);
$neighborhood = $field('neighborhood', 80);
$estimate = isset($data['estimate']) && is_numeric($data['estimate']) ? (float) $data['estimate'] : 0;
$summary = isset($data['summary'])
    ? at_clean_text(preg_replace('/[\r\n]+/', ' | ', (string) $data['summary']), 4000)
    : '';

$isRental = isset($data['tool']) && (string) $data['tool'] === 'rental';
$toolLabel = $isRental ? 'رهن و اجاره' : 'برآورد قیمت';

/* ------------------------- ۱) فایل CSV ماهانه ------------------------- */

$dir = __DIR__ . '/leads';
if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
    at_json(500, ['ok' => false, 'error' => 'storage']);
}

$guard = $dir . '/.htaccess';
if (!file_exists($guard)) {
    @file_put_contents(
        $guard,
        "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n"
        . "<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n"
    );
}

$file = $dir . '/leads-' . gmdate('Y-m') . '.csv';
$isNew = !file_exists($file);

$handle = @fopen($file, 'ab');
if ($handle === false) {
    at_json(500, ['ok' => false, 'error' => 'storage']);
}

try {
    if (!flock($handle, LOCK_EX)) {
        at_json(500, ['ok' => false, 'error' => 'lock']);
    }

    if ($isNew) {
        fwrite($handle, "\xEF\xBB\xBF");
        fputcsv($handle, [
            'زمان (UTC)',
            'شماره تماس',
            'محدوده',
            'محله',
            'برآورد (تومان)',
            'خلاصه',
            'IP',
        ], ',', '"', '');
    }

    $row = [
        gmdate('Y-m-d H:i:s'),
        $phone,
        $area,
        $neighborhood,
        $estimate > 0 ? (string) (int) round($estimate) : '',
        $summary,
        at_client_ip(),
    ];

    fputcsv($handle, $row, ',', '"', '');
    fflush($handle);
    flock($handle, LOCK_UN);
} finally {
    fclose($handle);
}

/* ------------------- ۲) SQLite — سرنخ و رویداد ثبت‌شد ------------------- */

$estimateInt = $estimate > 0 ? (int) round($estimate) : 0;

try {
    $db = at_db();
    $day = at_day();
    $ts = at_now_utc();

    $db->prepare(
        'INSERT INTO leads (ts, day, phone, area, neighborhood, estimate, summary, tool, ip, ua)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )->execute([
        $ts,
        $day,
        $phone,
        $area,
        $neighborhood,
        $estimateInt,
        $summary,
        $isRental ? 'rental' : 'valuation',
        at_client_ip(),
        at_ua(),
    ]);

    $meta = (string) json_encode(
        array_filter([
            'area' => $area,
            'hood' => $neighborhood,
            'step' => 5,
            'tool' => $isRental ? 'rental' : 'valuation',
        ], static function ($value): bool {
            return $value !== '';
        }),
        JSON_UNESCAPED_UNICODE
    );

    $db->prepare(
        'INSERT INTO events (ts, day, name, page, referrer, visitor, device, browser, meta)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )->execute([
        $ts,
        $day,
        'lead_submit',
        $isRental ? '/ejare/' : '/arzyabi/',
        '',
        at_visitor_hash($day),
        at_device(at_ua()),
        at_browser(at_ua()),
        $meta,
    ]);
} catch (Throwable $ignored) {
    /* ذخیره‌سازی اصلی (CSV) انجام شده است؛ پنل هم در صورت خطا فقط این سرنخ را از دست می‌دهد */
}

/* ---------------------------- ۳) اعلان تلگرام ---------------------------- */

$lines = [
    $isRental ? '🔔 <b>سرنخ جدید رهن و اجاره</b>' : '🔔 <b>سرنخ جدید برآورد قیمت</b>',
    '',
    '📞 <a href="tel:' . at_h($phone) . '">' . at_h($phone) . '</a>',
];
if ($area !== '' || $neighborhood !== '') {
    $location = $area !== '' && $neighborhood !== '' ? $area . '، ' . $neighborhood : $area . $neighborhood;
    $lines[] = '📍 ' . at_h($location);
}
if ($estimate > 0) {
    $lines[] = ($isRental ? '💰 ودیعهٔ پیشنهادی: ' : '💰 برآورد: ') . at_fa(number_format($estimateInt)) . ' تومان';
}
if ($summary !== '') {
    $lines[] = '';
    $lines[] = at_h($summary);
}
$lines[] = '🕒 ' . at_fa(at_tehran(at_now_utc())) . ' (تهران)';

try {
    at_telegram_send(implode("\n", $lines));
} catch (Throwable $ignored) {
    /* اعلان اختیاری است */
}

/* ------------------------------ ۴) ایمیل ------------------------------ */

$config = at_config();
if (trim((string) $config['mail_to']) !== '') {
    $message = "سرنخ جدید {$toolLabel}\n\n"
        . 'شماره تماس: ' . $phone . "\n"
        . 'محدوده: ' . $area . "\n"
        . 'محله: ' . $neighborhood . "\n"
        . ($isRental ? 'ودیعهٔ پیشنهادی: ' : 'برآورد: ') . $row[4] . "\n\n"
        . $summary;
    @mail(
        (string) $config['mail_to'],
        "سرنخ جدید {$toolLabel} — " . $phone,
        $message,
        "Content-Type: text/plain; charset=UTF-8\r\nFrom: noreply@tahanam.info"
    );
}

at_json(200, ['ok' => true]);
