<?php
/**
 * خروجی CSV سرنخ‌ها (فقط برای مدیر واردشده).
 */
declare(strict_types=1);

require __DIR__ . '/_guard.php';

if (!admin_logged_in()) {
    admin_redirect('/admin/');
}

$search = at_clean_text($_GET['q'] ?? '', 60);
$tool = in_array($_GET['tool'] ?? '', ['rental', 'valuation'], true) ? (string) $_GET['tool'] : '';
$toolLabels = ['rental' => 'رهن و اجاره', 'valuation' => 'قیمت ملک'];

try {
    $db = at_db();
} catch (Throwable $error) {
    http_response_code(500);
    echo 'storage';
    exit;
}

$where = '';
$params = [];
$conditions = [];
if ($search !== '') {
    $conditions[] = '(phone LIKE ? OR area LIKE ? OR neighborhood LIKE ? OR summary LIKE ?)';
    $like = '%' . $search . '%';
    array_push($params, $like, $like, $like, $like);
}
if ($tool !== '') {
    $conditions[] = 'tool = ?';
    $params[] = $tool;
}
if ($conditions) {
    $where = ' WHERE ' . implode(' AND ', $conditions);
}

$stmt = $db->prepare('SELECT * FROM leads' . $where . ' ORDER BY id DESC');
$stmt->execute($params);

header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="leads-' . at_day() . '.csv"');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

echo "\xEF\xBB\xBF";
$out = fopen('php://output', 'w');
if ($out === false) {
    exit;
}

fputcsv($out, [
    'شناسه',
    'زمان (UTC)',
    'زمان (تهران)',
    'نوع',
    'شماره تماس',
    'محدوده',
    'محله',
    'برآورد (تومان)',
    'خلاصه',
    'IP',
], ',', '"', '');

while ($row = $stmt->fetch()) {
    fputcsv($out, [
        $row['id'],
        $row['ts'],
        at_tehran((string) $row['ts']),
        $toolLabels[(string) ($row['tool'] ?? 'valuation')] ?? 'قیمت ملک',
        $row['phone'],
        $row['area'],
        $row['neighborhood'],
        $row['estimate'] > 0 ? (string) $row['estimate'] : '',
        $row['summary'],
        $row['ip'],
    ], ',', '"', '');
}

fclose($out);
