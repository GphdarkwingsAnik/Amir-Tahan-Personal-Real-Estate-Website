<?php
/**
 * کتابخانهٔ مشترک بک‌اند: تنظیمات، پایگاه‌دادهٔ SQLite، ابزارهای آماری و تلگرام.
 * فقط توسط endpointهای داخل همین پوشه include می‌شود؛ دسترسی مستقیم مرورگر مسدود است.
 */
declare(strict_types=1);

if (!defined('AT_API')) {
    http_response_code(403);
    echo 'Forbidden';
    exit;
}

const AT_TZ = 'Asia/Tehran';

/** نام رویدادهای مجاز — هر نام دیگری در track.php رد می‌شود. */
function at_event_names(): array
{
    return [
        'cta_valuation',
        'cta_rental',
        'cta_developers',
        'developer_filter',
        'developer_profile_open',
        'project_open',
        'whatsapp_click',
        'call_click',
        'instagram_click',
        'telegram_click',
        'maps_click',
        'copy_link',
        'copy_summary',
        'recalculate',
        'wizard_step',
        'hood_select',
        'lead_submit',
        'request_submit',
        'magazine_click',
        'magazine_article_open',
    ];
}

/* -------------------------------------------------------------------------
 * تنظیمات
 * ---------------------------------------------------------------------- */

function at_config_path(): string
{
    return __DIR__ . '/config.php';
}

function at_config(bool $reload = false): array
{
    static $config = null;
    if (!$reload && is_array($config)) {
        return $config;
    }
    $defaults = [
        'site_url' => 'https://tahanam.info',
        'admin_user' => 'admin',
        'admin_hash' => '',
        'app_secret' => '',
        'webhook_secret' => '',
        'bot_token' => '',
        'owner_chat_id' => '',
        'mail_to' => '',
    ];
    $loaded = [];
    if (is_file(at_config_path())) {
        $value = require at_config_path();
        if (is_array($value)) {
            $loaded = $value;
        }
    }
    $config = array_merge($defaults, $loaded);
    return $config;
}

function at_configured(): bool
{
    $config = at_config();
    return $config['admin_hash'] !== '' && $config['app_secret'] !== '';
}

function at_config_save(array $values): bool
{
    $config = array_merge(at_config(), $values);
    $export = "<?php\n"
        . "// ساخته‌شده توسط پنل مدیریت — این فایل را در گیت قرار ندهید.\n"
        . 'return ' . var_export($config, true) . ";\n";
    $tmp = at_config_path() . '.tmp';
    if (@file_put_contents($tmp, $export) === false) {
        return false;
    }
    @chmod($tmp, 0640);
    if (!@rename($tmp, at_config_path())) {
        return false;
    }
    at_config(true);
    return true;
}

/* -------------------------------------------------------------------------
 * پایگاه‌داده (SQLite)
 * ---------------------------------------------------------------------- */

function at_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $dir = __DIR__ . '/data';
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
    $pdo = new PDO('sqlite:' . $dir . '/analytics.sqlite', null, null, [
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
        'CREATE TABLE IF NOT EXISTS events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ts TEXT NOT NULL,
            day TEXT NOT NULL,
            name TEXT NOT NULL,
            page TEXT NOT NULL DEFAULT "",
            referrer TEXT NOT NULL DEFAULT "",
            visitor TEXT NOT NULL DEFAULT "",
            device TEXT NOT NULL DEFAULT "",
            browser TEXT NOT NULL DEFAULT "",
            meta TEXT NOT NULL DEFAULT ""
        )'
    );
    $pdo->exec('CREATE INDEX IF NOT EXISTS idx_events_day ON events (day)');
    $pdo->exec('CREATE INDEX IF NOT EXISTS idx_events_name_day ON events (name, day)');
    $pdo->exec('CREATE INDEX IF NOT EXISTS idx_events_visitor_day ON events (visitor, day)');

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS leads (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ts TEXT NOT NULL,
            day TEXT NOT NULL,
            phone TEXT NOT NULL,
            area TEXT NOT NULL DEFAULT "",
            neighborhood TEXT NOT NULL DEFAULT "",
            estimate INTEGER NOT NULL DEFAULT 0,
            summary TEXT NOT NULL DEFAULT "",
            ip TEXT NOT NULL DEFAULT "",
            ua TEXT NOT NULL DEFAULT ""
        )'
    );
    $pdo->exec('CREATE INDEX IF NOT EXISTS idx_leads_day ON leads (day)');

    /* ستون tool (rental | valuation) — تفکیک سرنخ‌های «رهن و اجاره» از «قیمت ملک».
     * در اولین درخواست پس از ارتقا اضافه می‌شود و ردیف‌های قدیمی از روی رویداد
     * lead_submit همان لحظه (meta.tool یا صفحهٔ /ejare/) بازطبقه‌بندی می‌شوند. */
    $hasTool = false;
    foreach ($pdo->query('PRAGMA table_info(leads)') as $column) {
        if (($column['name'] ?? '') === 'tool') {
            $hasTool = true;
            break;
        }
    }
    if (!$hasTool) {
        $pdo->exec("ALTER TABLE leads ADD COLUMN tool TEXT NOT NULL DEFAULT 'valuation'");
        $pdo->exec('CREATE INDEX IF NOT EXISTS idx_leads_tool_day ON leads (tool, day)');
        $pdo->exec(
            "UPDATE leads SET tool = 'rental'
             WHERE tool = 'valuation'
               AND EXISTS (
                   SELECT 1 FROM events e
                   WHERE e.name = 'lead_submit'
                     AND e.ts = leads.ts
                     AND (e.meta LIKE '%\"tool\":\"rental\"%' OR e.page = '/ejare/')
               )"
        );
    }

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS login_attempts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ts INTEGER NOT NULL,
            ip TEXT NOT NULL,
            ok INTEGER NOT NULL DEFAULT 0
        )'
    );
    $pdo->exec('CREATE INDEX IF NOT EXISTS idx_attempts_ts ON login_attempts (ts)');

    return $pdo;
}

/* -------------------------------------------------------------------------
 * زمان و متن
 * ---------------------------------------------------------------------- */

function at_now_utc(): string
{
    return gmdate('Y-m-d H:i:s');
}

/** تاریخ امروز به وقت تهران (مبنای گزارش‌ها). */
function at_day(): string
{
    return (new DateTimeImmutable('now', new DateTimeZone(AT_TZ)))->format('Y-m-d');
}

function at_day_minus(int $days): string
{
    $date = new DateTimeImmutable('now', new DateTimeZone(AT_TZ));
    return $date->modify('-' . $days . ' days')->format('Y-m-d');
}

/** تبدیل زمان UTC ذخیره‌شده به رشتهٔ خوانا به وقت تهران. */
function at_tehran(string $utc): string
{
    try {
        $date = new DateTimeImmutable($utc, new DateTimeZone('UTC'));
        return $date->setTimezone(new DateTimeZone(AT_TZ))->format('Y-m-d H:i');
    } catch (Throwable $ignored) {
        return $utc;
    }
}

function at_clean_text($value, int $max): string
{
    $text = is_scalar($value) ? (string) $value : '';
    $text = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $text);
    if (!is_string($text)) {
        $text = preg_replace('/[\x00-\x1F\x7F]+/', ' ', (string) $value);
        $text = is_string($text) ? $text : '';
    }
    $text = trim($text);
    if (function_exists('mb_substr')) {
        return mb_substr($text, 0, $max);
    }
    return substr($text, 0, $max);
}

function at_h($value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

function at_fa($value): string
{
    return strtr((string) $value, [
        '0' => '۰', '1' => '۱', '2' => '۲', '3' => '۳', '4' => '۴',
        '5' => '۵', '6' => '۶', '7' => '۷', '8' => '۸', '9' => '۹',
    ]);
}

function at_num($value): string
{
    return at_fa(number_format((float) $value, 0, '.', '٬'));
}

/* -------------------------------------------------------------------------
 * درخواست و بازدیدکننده
 * ---------------------------------------------------------------------- */

function at_json(int $status, array $body): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function at_client_ip(): string
{
    $ip = isset($_SERVER['REMOTE_ADDR']) ? (string) $_SERVER['REMOTE_ADDR'] : '';
    return substr($ip, 0, 45);
}

function at_ua(): string
{
    return at_clean_text($_SERVER['HTTP_USER_AGENT'] ?? '', 400);
}

function at_is_bot(string $ua): bool
{
    if ($ua === '') {
        return true;
    }
    return preg_match(
        '/bot|crawl|spider|slurp|bingpreview|headless|lighthouse|facebookexternalhit|telegrambot|whatsapp|curl|wget|python-requests|go-http-client|monitoring|uptime/i',
        $ua
    ) === 1;
}

function at_device(string $ua): string
{
    if (preg_match('/ipad|tablet|playbook|silk/i', $ua)) {
        return 'tablet';
    }
    if (preg_match('/mobi|android|iphone|ipod|windows phone/i', $ua)) {
        return 'mobile';
    }
    return 'desktop';
}

function at_browser(string $ua): string
{
    if (preg_match('/edg\//i', $ua)) {
        return 'Edge';
    }
    if (preg_match('/opr\/|opera/i', $ua)) {
        return 'Opera';
    }
    if (preg_match('/chrome|crios/i', $ua)) {
        return 'Chrome';
    }
    if (preg_match('/firefox|fxios/i', $ua)) {
        return 'Firefox';
    }
    if (preg_match('/safari/i', $ua)) {
        return 'Safari';
    }
    return 'سایر';
}

/** هش روزانهٔ بازدیدکننده — بدون کوکی و بدون ذخیرهٔ IP خام. */
function at_visitor_hash(string $day): string
{
    $config = at_config();
    $secret = (string) $config['app_secret'];
    if ($secret === '') {
        $secret = hash('sha256', __DIR__ . '|at-analytics-v1');
    }
    return substr(hash('sha256', $secret . '|' . $day . '|' . at_client_ip() . '|' . at_ua()), 0, 16);
}

/** فقط مسیر امن صفحه را نگه می‌دارد. */
function at_page_path($value): string
{
    $path = at_clean_text($value, 200);
    if ($path === '' || $path[0] !== '/') {
        return '/';
    }
    $path = (string) preg_replace('/[?#].*$/', '', $path);
    return $path === '' ? '/' : $path;
}

/** آدرس ارجاع‌دهنده را به host + path (بدون query) خلاصه می‌کند. */
function at_referrer($value): string
{
    $ref = at_clean_text($value, 300);
    if ($ref === '') {
        return '';
    }
    $parts = parse_url($ref);
    if (!is_array($parts) || empty($parts['host'])) {
        return '';
    }
    $out = $parts['host'] . (isset($parts['path']) ? $parts['path'] : '');
    return at_clean_text($out, 200);
}

function at_prune(): void
{
    if (random_int(1, 20) !== 1) {
        return;
    }
    try {
        $db = at_db();
        $cutoff = gmdate('Y-m-d H:i:s', time() - 86400 * 180);
        $db->prepare('DELETE FROM events WHERE ts < ?')->execute([$cutoff]);
        $db->prepare('DELETE FROM login_attempts WHERE ts < ?')->execute([time() - 86400 * 7]);
    } catch (Throwable $ignored) {
        /* پاک‌سازی اختیاری است */
    }
}

/* -------------------------------------------------------------------------
 * تلگرام
 * ---------------------------------------------------------------------- */

/**
 * فراخوانی Bot API. پاسخ همیشه آرایه است؛ در خطا ok=false.
 */
function at_telegram_api(string $method, array $params = []): array
{
    $config = at_config();
    $token = trim((string) $config['bot_token']);
    if ($token === '') {
        return ['ok' => false, 'description' => 'token'];
    }
    $url = 'https://api.telegram.org/bot' . $token . '/' . $method;
    $body = http_build_query($params, '', '&');

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $body,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 8,
            CURLOPT_CONNECTTIMEOUT => 4,
        ]);
        $raw = curl_exec($ch);
        curl_close($ch);
    } else {
        $context = stream_context_create([
            'http' => [
                'method' => 'POST',
                'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
                'content' => $body,
                'timeout' => 8,
            ],
        ]);
        $raw = @file_get_contents($url, false, $context);
    }

    if (!is_string($raw) || $raw === '') {
        return ['ok' => false, 'description' => 'network'];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : ['ok' => false, 'description' => 'json'];
}

function at_telegram_send(string $text, ?string $chatId = null): bool
{
    $config = at_config();
    $chat = $chatId !== null ? $chatId : (string) $config['owner_chat_id'];
    if (trim($chat) === '' || trim((string) $config['bot_token']) === '') {
        return false;
    }
    $result = at_telegram_api('sendMessage', [
        'chat_id' => $chat,
        'text' => at_clean_text($text, 3900),
        'parse_mode' => 'HTML',
        'disable_web_page_preview' => 'true',
    ]);
    return !empty($result['ok']);
}
