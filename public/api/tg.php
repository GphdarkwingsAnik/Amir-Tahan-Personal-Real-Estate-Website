<?php
/**
 * webhook ربات تلگرام: دستورهای /stats، /today، /leads، /help و /id.
 * ربات فقط به چت مالک (owner_chat_id) پاسخ می‌دهد.
 * اعلان سرنخ‌های جدید از lead.php ارسال می‌شود و به webhook نیاز ندارد.
 */
declare(strict_types=1);

define('AT_API', true);
require __DIR__ . '/lib.php';

header('Content-Type: application/json; charset=utf-8');

function tg_reply(string $chatId, string $text): void
{
    if ($chatId !== '') {
        at_telegram_send($text, $chatId);
    }
}

function tg_finish(): void
{
    http_response_code(200);
    echo '{"ok":true}';
    exit;
}

$raw = file_get_contents('php://input');
if ($raw === false || strlen($raw) > 20000) {
    tg_finish();
}

$config = at_config();
$expected = (string) $config['webhook_secret'];
$secret = isset($_SERVER['HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN'])
    ? (string) $_SERVER['HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN']
    : '';
if ($expected !== '' && !hash_equals($expected, $secret)) {
    http_response_code(403);
    echo '{"ok":false}';
    exit;
}

$update = json_decode($raw, true);
if (!is_array($update) || !isset($update['message']) || !is_array($update['message'])) {
    tg_finish();
}

$message = $update['message'];
$chatId = isset($message['chat']['id']) ? (string) $message['chat']['id'] : '';
$text = isset($message['text']) ? trim((string) $message['text']) : '';
if ($chatId === '' || trim((string) $config['bot_token']) === '') {
    tg_finish();
}

$command = '';
if ($text !== '') {
    $parts = preg_split('/\s+/', $text);
    $first = is_array($parts) && isset($parts[0]) ? $parts[0] : '';
    $first = explode('@', $first);
    $command = strtolower($first[0]);
}

$owner = trim((string) $config['owner_chat_id']);
$siteUrl = rtrim((string) $config['site_url'], '/');

if ($owner === '') {
    tg_reply(
        $chatId,
        "سلام! این ربات آماده است، اما هنوز به پنل متصل نشده.\n\n"
        . "شناسهٔ چت شما:\n<code>" . at_h($chatId) . "</code>\n\n"
        . 'این عدد را در پنل مدیریت → تنظیمات → «شناسهٔ چت مالک» وارد و ذخیره کنید؛ سپس /stats بفرستید.'
    );
    tg_finish();
}

if ($chatId !== $owner) {
    tg_reply($chatId, 'این ربات خصوصی است و به شما دسترسی ندارد.');
    tg_finish();
}

/* --------------------------- داده‌های آماری --------------------------- */

function tg_day_stats(PDO $db, string $day): array
{
    $views = (int) admin_scalar_tg($db, "SELECT COUNT(*) FROM events WHERE name = 'pageview' AND day = ?", [$day]);
    $uniques = (int) admin_scalar_tg($db, "SELECT COUNT(DISTINCT visitor) FROM events WHERE name = 'pageview' AND day = ?", [$day]);
    $leads = (int) admin_scalar_tg($db, 'SELECT COUNT(*) FROM leads WHERE day = ?', [$day]);
    return [$views, $uniques, $leads];
}

function admin_scalar_tg(PDO $db, string $sql, array $params = [])
{
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    return $stmt->fetchColumn();
}

function tg_stats_text(): string
{
    try {
        $db = at_db();
    } catch (Throwable $ignored) {
        return 'پایگاه‌داده در دسترس نیست.';
    }
    $today = at_day();
    $start7 = at_day_minus(6);
    $start30 = at_day_minus(29);

    list($vToday, $uToday, $lToday) = tg_day_stats($db, $today);

    $v7 = (int) admin_scalar_tg($db, "SELECT COUNT(*) FROM events WHERE name = 'pageview' AND day >= ?", [$start7]);
    $u7 = (int) admin_scalar_tg($db, "SELECT COUNT(DISTINCT visitor) FROM events WHERE name = 'pageview' AND day >= ?", [$start7]);
    $l7 = (int) admin_scalar_tg($db, 'SELECT COUNT(*) FROM leads WHERE day >= ?', [$start7]);
    $v30 = (int) admin_scalar_tg($db, "SELECT COUNT(*) FROM events WHERE name = 'pageview' AND day >= ?", [$start30]);
    $u30 = (int) admin_scalar_tg($db, "SELECT COUNT(DISTINCT visitor) FROM events WHERE name = 'pageview' AND day >= ?", [$start30]);
    $l30 = (int) admin_scalar_tg($db, 'SELECT COUNT(*) FROM leads WHERE day >= ?', [$start30]);
    $conv7 = $v7 > 0 ? $l7 / $v7 * 100 : 0;

    return "📊 <b>آمار سایت امیر طهان</b>\n"
        . '🗓 ' . at_fa($today) . " (تهران)\n\n"
        . "☀️ <b>امروز</b>\n"
        . 'بازدید: ' . at_fa(number_format($vToday)) . ' | یکتا: ' . at_fa(number_format($uToday))
        . ' | سرنخ: ' . at_fa(number_format($lToday)) . "\n\n"
        . "🗓 <b>۷ روز اخیر</b>\n"
        . 'بازدید: ' . at_fa(number_format($v7)) . ' | یکتا: ' . at_fa(number_format($u7))
        . ' | سرنخ: ' . at_fa(number_format($l7))
        . ' | تبدیل: ' . at_fa(number_format($conv7, 1)) . "٪\n\n"
        . "🗓 <b>۳۰ روز اخیر</b>\n"
        . 'بازدید: ' . at_fa(number_format($v30)) . ' | یکتا: ' . at_fa(number_format($u30))
        . ' | سرنخ: ' . at_fa(number_format($l30));
}

function tg_today_text(): string
{
    try {
        $db = at_db();
    } catch (Throwable $ignored) {
        return 'پایگاه‌داده در دسترس نیست.';
    }
    $today = at_day();
    list($views, $uniques, $leads) = tg_day_stats($db, $today);

    $events = [];
    $stmt = $db->prepare(
        "SELECT name, COUNT(*) AS c FROM events WHERE name <> 'pageview' AND day = ? GROUP BY name ORDER BY c DESC LIMIT 6"
    );
    $stmt->execute([$today]);
    foreach ($stmt->fetchAll() as $row) {
        $events[] = '• ' . admin_event_label_tg((string) $row['name']) . ': ' . at_fa(number_format((int) $row['c']));
    }

    return "☀️ <b>آمار امروز — " . at_fa($today) . "</b>\n\n"
        . 'بازدید: ' . at_fa(number_format($views)) . "\n"
        . 'بازدیدکنندهٔ یکتا: ' . at_fa(number_format($uniques)) . "\n"
        . 'سرنخ جدید: ' . at_fa(number_format($leads)) . "\n"
        . ($events ? "\n<b>رویدادهای امروز</b>\n" . implode("\n", $events) : '');
}

function admin_event_label_tg(string $name): string
{
    static $map = [
        'cta_valuation' => 'کلیک «برآورد قیمت»',
        'cta_rental' => 'کلیک «رهن و اجاره»',
        'whatsapp_click' => 'کلیک واتساپ',
        'call_click' => 'کلیک تماس',
        'instagram_click' => 'کلیک اینستاگرام',
        'telegram_click' => 'کلیک تلگرام',
        'maps_click' => 'کلیک لوکیشن',
        'copy_link' => 'کپی لینک ابزار',
        'copy_summary' => 'کپی خلاصهٔ برآورد',
        'recalculate' => 'برآورد دوباره',
        'wizard_step' => 'مرحلهٔ ارزیابی',
        'hood_select' => 'انتخاب محله',
        'lead_submit' => 'ثبت سرنخ',
        'request_submit' => 'درخواست مشاوره',
    ];
    return isset($map[$name]) ? $map[$name] : $name;
}

function tg_leads_text(): string
{
    try {
        $db = at_db();
    } catch (Throwable $ignored) {
        return 'پایگاه‌داده در دسترس نیست.';
    }
    $stmt = $db->query('SELECT * FROM leads ORDER BY id DESC LIMIT 5');
    $rows = $stmt ? $stmt->fetchAll() : [];
    if (!$rows) {
        return 'هنوز سرنخی ثبت نشده است.';
    }

    $parts = ['📞 <b>آخرین سرنخ‌ها</b>'];
    foreach ($rows as $lead) {
        $location = $lead['area'] !== '' && $lead['neighborhood'] !== ''
            ? $lead['area'] . '، ' . $lead['neighborhood']
            : $lead['area'] . $lead['neighborhood'];
        $block = '————————————' . "\n"
            . '📞 <a href="tel:' . at_h($lead['phone']) . '">' . at_h($lead['phone']) . "</a>\n";
        if ($location !== '') {
            $block .= '📍 ' . at_h($location) . "\n";
        }
        if ((int) $lead['estimate'] > 0) {
            $block .= '💰 ' . at_fa(number_format((int) $lead['estimate'])) . " تومان\n";
        }
        $block .= '🕒 ' . at_fa(at_tehran((string) $lead['ts'])) . ' (تهران)';
        $parts[] = $block;
    }
    return implode("\n", $parts);
}

/* ------------------------------ مسیردهی ------------------------------ */

switch ($command) {
    case '/start':
        tg_reply(
            $chatId,
            "سلام 👋\nبه ربات مدیریت سایت امیر طهان خوش آمدید.\n\n"
            . "دستورها:\n"
            . "/stats — آمار کلی امروز، ۷ و ۳۰ روز\n"
            . "/today — آمار امروز و رویدادها\n"
            . "/leads — پنج سرنخ آخر\n"
            . "/id — نمایش شناسهٔ چت شما\n\n"
            . 'پنل: ' . at_h($siteUrl) . '/admin/'
        );
        break;

    case '/stats':
        tg_reply($chatId, tg_stats_text());
        break;

    case '/today':
        tg_reply($chatId, tg_today_text());
        break;

    case '/leads':
        tg_reply($chatId, tg_leads_text());
        break;

    case '/id':
        tg_reply($chatId, 'شناسهٔ چت شما: <code>' . at_h($chatId) . '</code>');
        break;

    case '/help':
    default:
        if ($text !== '') {
            tg_reply(
                $chatId,
                "دستورهای موجود:\n/stats — آمار کلی\n/today — آمار امروز\n/leads — سرنخ‌های آخر\n/id — شناسهٔ چت"
            );
        }
        break;
}

tg_finish();
