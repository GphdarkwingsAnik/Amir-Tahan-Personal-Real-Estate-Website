<?php
/**
 * تنظیمات پنل: ربات تلگرام، webhook، ایمیل سرنخ‌ها و رمز عبور.
 */
declare(strict_types=1);

require __DIR__ . '/_guard.php';
require __DIR__ . '/_layout.php';

if (!admin_logged_in()) {
    admin_redirect('/admin/');
}

$config = at_config();

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if (!admin_csrf_ok()) {
        admin_flash('نشست منقضی شده است؛ دوباره تلاش کنید.', 'err');
        admin_redirect('/admin/settings.php');
    }

    $action = isset($_POST['action']) ? (string) $_POST['action'] : '';

    if ($action === 'save') {
        $saved = at_config_save([
            'site_url' => rtrim(at_clean_text($_POST['site_url'] ?? '', 200), '/'),
            'bot_token' => at_clean_text($_POST['bot_token'] ?? '', 200),
            'owner_chat_id' => at_clean_text($_POST['owner_chat_id'] ?? '', 40),
            'mail_to' => at_clean_text($_POST['mail_to'] ?? '', 120),
        ]);
        admin_flash($saved ? 'تنظیمات ذخیره شد.' : 'ذخیرهٔ تنظیمات ممکن نشد؛ دسترسی config.php را بررسی کنید.', $saved ? 'ok' : 'err');
        admin_redirect('/admin/settings.php');
    }

    if ($action === 'webhook_set') {
        $fresh = at_config();
        if (trim((string) $fresh['bot_token']) === '') {
            admin_flash('اول توکن ربات را ذخیره کنید.', 'err');
        } elseif (trim((string) $fresh['site_url']) === '') {
            admin_flash('نشانی سایت را ذخیره کنید.', 'err');
        } else {
            if (trim((string) $fresh['webhook_secret']) === '') {
                at_config_save(['webhook_secret' => bin2hex(random_bytes(24))]);
                $fresh = at_config();
            }
            $url = rtrim((string) $fresh['site_url'], '/') . '/api/tg.php';
            $result = at_telegram_api('setWebhook', [
                'url' => $url,
                'secret_token' => (string) $fresh['webhook_secret'],
                'allowed_updates' => (string) json_encode(['message']),
            ]);
            if (!empty($result['ok'])) {
                admin_flash('webhook روی ' . $url . ' فعال شد.');
            } else {
                $reason = isset($result['description']) ? (string) $result['description'] : 'خطای نامشخص';
                admin_flash('فعال‌سازی webhook ممکن نشد: ' . $reason, 'err');
            }
        }
        admin_redirect('/admin/settings.php');
    }

    if ($action === 'webhook_del') {
        $result = at_telegram_api('deleteWebhook');
        admin_flash(!empty($result['ok']) ? 'webhook حذف شد.' : 'حذف webhook ممکن نشد.', !empty($result['ok']) ? 'ok' : 'err');
        admin_redirect('/admin/settings.php');
    }

    if ($action === 'detect_chat') {
        $result = at_telegram_api('getUpdates', ['limit' => 20, 'timeout' => 0]);
        if (empty($result['ok'])) {
            $reason = isset($result['description']) ? (string) $result['description'] : 'خطای نامشخص';
            admin_flash('دریافت پیام‌ها ممکن نشد: ' . $reason, 'err');
        } else {
            $found = '';
            $updates = isset($result['result']) && is_array($result['result']) ? $result['result'] : [];
            foreach ($updates as $update) {
                if (isset($update['message']['chat']['id'])) {
                    $found = (string) $update['message']['chat']['id'];
                }
            }
            if ($found === '') {
                admin_flash('پیامی پیدا نشد؛ اول به ربات یک پیام (مثلاً /start) بفرستید. اگر webhook فعال است، ابتدا آن را حذف کنید.', 'err');
            } else {
                at_config_save(['owner_chat_id' => $found]);
                admin_flash('شناسهٔ چت ذخیره شد: ' . $found);
            }
        }
        admin_redirect('/admin/settings.php');
    }

    if ($action === 'password') {
        $current = isset($_POST['current']) ? (string) $_POST['current'] : '';
        $new = isset($_POST['new']) ? (string) $_POST['new'] : '';
        $new2 = isset($_POST['new2']) ? (string) $_POST['new2'] : '';
        if (!password_verify($current, (string) at_config()['admin_hash'])) {
            admin_flash('رمز فعلی درست نیست.', 'err');
        } elseif (strlen($new) < 8) {
            admin_flash('رمز جدید باید حداقل ۸ نویسه باشد.', 'err');
        } elseif ($new !== $new2) {
            admin_flash('رمز جدید و تکرار آن یکسان نیستند.', 'err');
        } else {
            $saved = at_config_save(['admin_hash' => password_hash($new, PASSWORD_DEFAULT)]);
            admin_flash($saved ? 'رمز عبور تغییر کرد.' : 'ذخیرهٔ رمز ممکن نشد.', $saved ? 'ok' : 'err');
        }
        admin_redirect('/admin/settings.php');
    }
}

$botToken = trim((string) $config['bot_token']);
$owner = trim((string) $config['owner_chat_id']);
$botUser = '';
$hookInfo = null;
if ($botToken !== '') {
    $me = at_telegram_api('getMe');
    if (!empty($me['ok']) && isset($me['result']['username'])) {
        $botUser = (string) $me['result']['username'];
    }
    $hook = at_telegram_api('getWebhookInfo');
    if (!empty($hook['ok'])) {
        $hookInfo = isset($hook['result']) && is_array($hook['result']) ? $hook['result'] : [];
    }
}

$webhookUrl = rtrim((string) $config['site_url'], '/') . '/api/tg.php';

admin_head('تنظیمات', true, 'settings');
?>
<div class="page-head">
  <div>
    <h1>تنظیمات</h1>
    <p>ربات تلگرام، اعلان سرنخ‌ها و امنیت پنل</p>
  </div>
</div>

<div class="grid two-col">
  <div class="card">
    <h2>اتصال ربات تلگرام</h2>
    <p class="small" style="margin-top:0">
      توکن را از <span class="mono" dir="ltr">@BotFather</span> بگیرید. ارسال اعلان سرنخ‌ها
      فقط به توکن و شناسهٔ چت نیاز دارد؛ webhook برای دستورهای <span class="mono">/stats</span> و
      <span class="mono">/leads</span> لازم است.
    </p>
    <form method="post" action="/admin/settings.php">
      <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">
      <input type="hidden" name="action" value="save">

      <label class="field">
        <span>توکن ربات</span>
        <input type="text" name="bot_token" value="<?= at_h($botToken) ?>" dir="ltr" autocomplete="off" placeholder="123456789:AA...">
      </label>
      <label class="field">
        <span>شناسهٔ چت مالک (chat id)</span>
        <input type="text" name="owner_chat_id" value="<?= at_h($owner) ?>" dir="ltr" autocomplete="off" placeholder="مثلاً 123456789">
      </label>
      <label class="field">
        <span>ایمیل دریافت سرنخ (اختیاری)</span>
        <input type="text" name="mail_to" value="<?= at_h((string) $config['mail_to']) ?>" dir="ltr" autocomplete="off" placeholder="name@example.com">
      </label>
      <label class="field">
        <span>نشانی عمومی سایت</span>
        <input type="url" name="site_url" value="<?= at_h((string) $config['site_url']) ?>" dir="ltr" required>
      </label>
      <button class="btn btn-gold" type="submit">ذخیرهٔ تنظیمات</button>
    </form>

    <div class="hr"></div>

    <p class="small">
      وضعیت ربات:
      <?php if ($botUser !== ''): ?>
        <span class="badge">فعال</span> <span class="mono" dir="ltr">@<?= at_h($botUser) ?></span>
      <?php elseif ($botToken !== ''): ?>
        <span class="flash err" style="display:inline-block;padding:2px 8px">توکن نامعتبر یا شبکه قطع است</span>
      <?php else: ?>
        توکن تنظیم نشده — ربات غیرفعال است.
      <?php endif; ?>
    </p>
    <p class="small">
      webhook:
      <?php if ($hookInfo !== null && !empty($hookInfo['url'])): ?>
        <span class="badge">فعال</span> <span class="mono" dir="ltr"><?= at_h($hookInfo['url']) ?></span>
        <?php if (!empty($hookInfo['last_error_message'])): ?>
          <br><span style="color:var(--danger)">آخرین خطا: <?= at_h($hookInfo['last_error_message']) ?></span>
        <?php endif; ?>
      <?php else: ?>
        تنظیم نشده — دستورهای ربات پاسخ نمی‌دهند.
      <?php endif; ?>
    </p>
    <p class="small">
      نشانی webhook برای این سایت: <span class="mono" dir="ltr"><?= at_h($webhookUrl) ?></span>
      (نیازمند HTTPS معتبر)
    </p>

    <div class="actions" style="margin-top:10px">
      <form class="inline-form" method="post" action="/admin/settings.php">
        <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">
        <input type="hidden" name="action" value="webhook_set">
        <button class="btn btn-gold" type="submit">فعال‌سازی webhook</button>
      </form>
      <form class="inline-form" method="post" action="/admin/settings.php">
        <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">
        <input type="hidden" name="action" value="webhook_del">
        <button class="btn" type="submit">حذف webhook</button>
      </form>
      <form class="inline-form" method="post" action="/admin/settings.php">
        <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">
        <input type="hidden" name="action" value="detect_chat">
        <button class="btn" type="submit">دریافت شناسهٔ چت</button>
      </form>
    </div>
    <p class="small" style="margin-top:8px">
      برای دریافت شناسه، اول در تلگرام به ربات <span class="mono">/start</span> بفرستید. اگر
      webhook فعال باشد، تلگرام اجازهٔ getUpdates نمی‌دهد؛ ابتدا webhook را حذف، شناسه را
      دریافت و بعد دوباره فعال کنید.
    </p>
  </div>

  <div class="card">
    <h2>تغییر رمز عبور</h2>
    <form method="post" action="/admin/settings.php">
      <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">
      <input type="hidden" name="action" value="password">
      <label class="field">
        <span>رمز فعلی</span>
        <input type="password" name="current" autocomplete="current-password" required>
      </label>
      <label class="field">
        <span>رمز جدید (حداقل ۸ نویسه)</span>
        <input type="password" name="new" autocomplete="new-password" required>
      </label>
      <label class="field">
        <span>تکرار رمز جدید</span>
        <input type="password" name="new2" autocomplete="new-password" required>
      </label>
      <button class="btn" type="submit">تغییر رمز</button>
    </form>

    <div class="hr"></div>
    <h2>راهنمای امنیتی</h2>
    <ul class="small" style="margin:0;padding-inline-start:18px;line-height:2">
      <li>فایل <span class="mono">api/config.php</span> و پوشهٔ <span class="mono">api/data</span>
        نباید از مرورگر قابل دانلود باشند؛ فایل‌های <span class="mono">.htaccess</span> این کار را انجام می‌دهند.</li>
      <li>پس از هر تغییر در تنظیمات، یک‌بار داشبورد و ربات را امتحان کنید.</li>
      <li>برای پشتیبان‌گیری، از <span class="mono">api/data/analytics.sqlite</span> و فایل‌های
        <span class="mono">api/leads/</span> کپی بگیرید.</li>
    </ul>
  </div>
</div>
<?php admin_foot(); ?>
