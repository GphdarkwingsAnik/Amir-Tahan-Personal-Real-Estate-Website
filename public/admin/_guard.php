<?php
/**
 * بوت‌استرپ مشترک پنل ادمین: تنظیم نشست، CSRF، فلش‌پیام و کمک‌کننده‌ها.
 * هر صفحهٔ پنل ابتدا این فایل را include می‌کند.
 */
declare(strict_types=1);

define('AT_API', true);
require __DIR__ . '/../api/lib.php';

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_name('at_admin');
    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => $secure,
    ]);
    session_start();
}

header('X-Robots-Tag: noindex, nofollow');
header('X-Frame-Options: DENY');
header('Referrer-Policy: same-origin');
header('Cache-Control: no-store');

function admin_logged_in(): bool
{
    return !empty($_SESSION['at_admin']);
}

function admin_login_ok(): void
{
    session_regenerate_id(true);
    $_SESSION['at_admin'] = true;
    $_SESSION['at_admin_user'] = at_config()['admin_user'];
}

function admin_logout(): void
{
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'],
            $params['domain'],
            $params['secure'],
            $params['httponly']
        );
    }
    session_destroy();
}

function admin_csrf(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
    }
    return (string) $_SESSION['csrf'];
}

function admin_csrf_ok(): bool
{
    return isset($_POST['csrf'])
        && is_string($_POST['csrf'])
        && hash_equals(admin_csrf(), $_POST['csrf']);
}

function admin_redirect(string $path): void
{
    header('Location: ' . $path);
    exit;
}

function admin_flash(string $message, string $type = 'ok'): void
{
    $_SESSION['flash'][] = ['m' => $message, 't' => $type];
}

function admin_flashes(): array
{
    $list = isset($_SESSION['flash']) && is_array($_SESSION['flash']) ? $_SESSION['flash'] : [];
    unset($_SESSION['flash']);
    return $list;
}

function admin_scalar(PDO $db, string $sql, array $params = [])
{
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    return $stmt->fetchColumn();
}

/* ------------------------- محدودیت تلاش ورود ------------------------- */

function admin_attempts_recent(PDO $db, string $ip): int
{
    $count = admin_scalar(
        $db,
        'SELECT COUNT(*) FROM login_attempts WHERE ip = ? AND ok = 0 AND ts > ?',
        [$ip, time() - 900]
    );
    return (int) $count;
}

function admin_record_attempt(PDO $db, string $ip, bool $ok): void
{
    try {
        $db->prepare('INSERT INTO login_attempts (ts, ip, ok) VALUES (?, ?, ?)')
            ->execute([time(), $ip, $ok ? 1 : 0]);
    } catch (Throwable $ignored) {
        /* ثبت تلاش اختیاری است */
    }
}

/* ------------------------------ برچسب‌ها ------------------------------ */

function admin_event_label(string $name): string
{
    static $map = [
        'pageview' => 'بازدید صفحه',
        'cta_valuation' => 'کلیک «برآورد قیمت»',
        'cta_rental' => 'کلیک «رهن و اجاره»',
        'cta_developers' => 'کلیک «سازندگان»',
        'developer_filter' => 'جستجو/فیلتر سازندگان',
        'developer_profile_open' => 'بازدید پروفایل سازنده',
        'project_open' => 'بازدید پروژه',
        'whatsapp_click' => 'کلیک واتساپ',
        'call_click' => 'کلیک تماس تلفنی',
        'instagram_click' => 'کلیک اینستاگرام',
        'telegram_click' => 'کلیک تلگرام',
        'maps_click' => 'کلیک لوکیشن',
        'copy_link' => 'کپی لینک ابزار',
        'copy_summary' => 'کپی خلاصهٔ برآورد',
        'recalculate' => 'محاسبهٔ دوباره',
        'wizard_step' => 'ورود به مرحلهٔ ارزیابی',
        'hood_select' => 'انتخاب محله روی نقشه',
        'lead_submit' => 'ثبت سرنخ (شماره تماس)',
        'request_submit' => 'ثبت درخواست مشاوره',
    ];
    return isset($map[$name]) ? $map[$name] : $name;
}

function admin_page_label(string $page): string
{
    $page = $page === '' ? '/' : $page;
    if ($page === '/') {
        return 'صفحهٔ اصلی';
    }
    if (strpos($page, '/arzyabi') === 0) {
        return 'ابزار برآورد قیمت';
    }
    if (strpos($page, '/ejare') === 0) {
        return 'ابزار رهن و اجاره';
    }
    if (strpos($page, '/developers') === 0) {
        return 'بخش سازندگان';
    }
    if (strpos($page, '/projects') === 0) {
        return 'صفحهٔ پروژه';
    }
    return $page;
}

function admin_placement_label(string $placement): string
{
    static $map = [
        'header' => 'هدر',
        'footer' => 'فوتر',
        'hero' => 'بخش اصلی',
        'floating' => 'دکمهٔ شناور',
        'aside' => 'ستون کناری',
        'result' => 'صفحهٔ نتیجه',
        'teaser' => 'معرفی ابزار',
        'developers-cta' => 'بخش سازندگان',
        'contact-whatsapp' => 'دکمهٔ واتساپ',
        'contact-phone' => 'دکمهٔ تماس',
        'contact-section' => 'لینک صفحهٔ تماس',
        'profile-head' => 'سربرگ پروفایل سازنده',
        'project-head' => 'سربرگ پروژه',
        'card' => 'کارت',
        'card-link' => 'لینک کارت',
        'page' => 'خود صفحه',
        'contact' => 'بخش تماس',
        'map' => 'نقشه',
        'wizard' => 'فرم ارزیابی',
    ];
    return isset($map[$placement]) ? $map[$placement] : $placement;
}
