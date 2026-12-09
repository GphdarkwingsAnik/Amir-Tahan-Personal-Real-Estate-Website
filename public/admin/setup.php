<?php
/**
 * راه‌اندازی اولیهٔ پنل: ساخت config.php، تعیین ورود مدیر و اتصال ربات تلگرام.
 */
declare(strict_types=1);

require __DIR__ . '/_guard.php';
require __DIR__ . '/_layout.php';

if (at_configured()) {
    admin_redirect('/admin/');
}

$drivers = PDO::getAvailableDrivers();
$hasSqlite = in_array('sqlite', $drivers, true);
$configDir = dirname(at_config_path());
$configWritable = is_writable($configDir);
$dataDir = __DIR__ . '/../api/data';
$dataWritable = is_dir($dataDir) ? is_writable($dataDir) : is_writable(dirname($dataDir));

$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$host = isset($_SERVER['HTTP_HOST']) ? (string) $_SERVER['HTTP_HOST'] : 'tahanam.info';
$defaultSiteUrl = $scheme . '://' . $host;

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if (!admin_csrf_ok()) {
        admin_flash('نشست منقضی شده است؛ صفحه را تازه کنید.', 'err');
    } elseif (!$hasSqlite) {
        admin_flash('افزونهٔ PDO SQLite روی این هاست فعال نیست؛ تا فعال‌سازی، پنل کار نمی‌کند.', 'err');
    } else {
        $user = at_clean_text($_POST['user'] ?? '', 40);
        $pass = isset($_POST['pass']) ? (string) $_POST['pass'] : '';
        $pass2 = isset($_POST['pass2']) ? (string) $_POST['pass2'] : '';

        if (strlen($user) < 3) {
            admin_flash('نام کاربری باید حداقل ۳ نویسه باشد.', 'err');
        } elseif (strlen($pass) < 8) {
            admin_flash('رمز عبور باید حداقل ۸ نویسه باشد.', 'err');
        } elseif ($pass !== $pass2) {
            admin_flash('رمز عبور و تکرار آن یکسان نیستند.', 'err');
        } else {
            $saved = at_config_save([
                'site_url' => rtrim(at_clean_text($_POST['site_url'] ?? $defaultSiteUrl, 200), '/'),
                'admin_user' => $user,
                'admin_hash' => password_hash($pass, PASSWORD_DEFAULT),
                'app_secret' => bin2hex(random_bytes(32)),
                'webhook_secret' => bin2hex(random_bytes(24)),
                'bot_token' => at_clean_text($_POST['bot_token'] ?? '', 200),
                'owner_chat_id' => at_clean_text($_POST['owner_chat_id'] ?? '', 40),
            ]);
            if (!$saved) {
                admin_flash('ساخت config.php ممکن نشد؛ دسترسی نوشتن پوشهٔ api را بررسی کنید.', 'err');
            } else {
                admin_flash('پنل ساخته شد. حالا با همین نام کاربری و رمز وارد شوید.');
                admin_redirect('/admin/');
            }
        }
    }
}

admin_head('راه‌اندازی اولیه', false, '', 'auth-wrap');
?>
<div class="auth-card" style="max-width:520px">
  <div class="brand">
    <span class="brand-fa">امیر طهان</span>
    <span class="brand-en">SETUP</span>
  </div>
  <h1>راه‌اندازی پنل مدیریت</h1>
  <p class="sub">این صفحه فقط یک‌بار و تا وقتی config.php ساخته نشده باز می‌شود.</p>

  <?php if (!$hasSqlite): ?>
    <div class="flash err" style="margin-bottom:16px">
      افزونهٔ PDO SQLite روی این هاست فعال نیست. از پشتیبانی هاست بخواهید
      <span class="mono">pdo_sqlite</span> را فعال کند؛ بدون آن پنل و ربات کار نمی‌کنند.
    </div>
  <?php endif; ?>

  <form method="post" action="/admin/setup.php">
    <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">

    <label class="field">
      <span>نام کاربری مدیر</span>
      <input type="text" name="user" value="admin" autocomplete="username" required>
    </label>
    <label class="field">
      <span>رمز عبور (حداقل ۸ نویسه)</span>
      <input type="password" name="pass" autocomplete="new-password" required>
    </label>
    <label class="field">
      <span>تکرار رمز عبور</span>
      <input type="password" name="pass2" autocomplete="new-password" required>
    </label>
    <label class="field">
      <span>نشانی عمومی سایت</span>
      <input type="url" name="site_url" value="<?= at_h($defaultSiteUrl) ?>" dir="ltr" required>
    </label>

    <div class="hr"></div>
    <p class="small" style="margin-bottom:10px">
      اتصال ربات تلگرام اختیاری است؛ می‌توانید بعداً در بخش «تنظیمات» انجام دهید.
    </p>
    <label class="field">
      <span>توکن ربات تلگرام (اختیاری)</span>
      <input type="text" name="bot_token" dir="ltr" placeholder="123456:ABC..." autocomplete="off">
    </label>
    <label class="field">
      <span>شناسهٔ چت مالک (اختیاری)</span>
      <input type="text" name="owner_chat_id" dir="ltr" placeholder="مثلاً 123456789" autocomplete="off">
    </label>

    <button class="btn btn-gold" type="submit" <?= $hasSqlite ? '' : 'disabled' ?>>ذخیره و ساخت پنل</button>
  </form>

  <div class="auth-note">
    بررسی محیط: PHP <?= at_h(PHP_VERSION) ?> ·
    PDO: <?= at_h($drivers ? implode(', ', $drivers) : '—') ?> ·
    نوشتن config: <?= $configWritable ? 'مجاز' : 'غیرمجاز' ?> ·
    نوشتن پوشهٔ داده: <?= $dataWritable ? 'مجاز' : 'غیرمجاز' ?>
    <br>
    توکن ربات را از <span class="mono" dir="ltr">@BotFather</span> بگیرید. پس از ساخت پنل،
    در «تنظیمات» دکمهٔ «فعال‌سازی webhook» را بزنید تا دستورها و اعلان‌ها کار کنند.
  </div>
</div>
<?php
admin_foot();
