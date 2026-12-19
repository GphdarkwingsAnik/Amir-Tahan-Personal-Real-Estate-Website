<?php
/**
 * پنل ادمین — ورود و داشبورد آمار.
 */
declare(strict_types=1);

require __DIR__ . '/_guard.php';
require __DIR__ . '/_layout.php';

if (!at_configured()) {
    admin_redirect('/admin/setup.php');
}

$db = null;
try {
    $db = at_db();
} catch (Throwable $error) {
    $db = null;
}

/* ------------------------------ ورود ------------------------------ */

if (!admin_logged_in() && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if (!admin_csrf_ok()) {
        admin_flash('نشست منقضی شده است؛ صفحه را تازه کنید.', 'err');
    } else {
        $ip = at_client_ip();
        $blocked = $db ? admin_attempts_recent($db, $ip) : 0;
        if ($blocked >= 8) {
            admin_flash('تلاش‌های ناموفق بیش از حد مجاز است؛ ۱۵ دقیقه بعد دوباره امتحان کنید.', 'err');
        } else {
            $config = at_config();
            $user = at_clean_text($_POST['user'] ?? '', 60);
            $pass = isset($_POST['pass']) ? (string) $_POST['pass'] : '';
            $ok = hash_equals((string) $config['admin_user'], $user)
                && $config['admin_hash'] !== ''
                && password_verify($pass, (string) $config['admin_hash']);
            if ($db) {
                admin_record_attempt($db, $ip, $ok);
            }
            if ($ok) {
                admin_login_ok();
                admin_redirect('/admin/');
            }
            admin_flash('نام کاربری یا رمز عبور درست نیست.', 'err');
        }
    }
}

if (!admin_logged_in()) {
    admin_head('ورود', false, '', 'auth-wrap');
    ?>
    <div class="auth-card">
      <div class="brand">
        <span class="brand-fa">امیر طهان</span>
        <span class="brand-en">ADMIN</span>
      </div>
      <h1>ورود به پنل مدیریت</h1>
      <p class="sub">آمار بازدید، سرنخ‌ها و تنظیمات ربات</p>
      <form method="post" action="/admin/">
        <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">
        <label class="field">
          <span>نام کاربری</span>
          <input type="text" name="user" autocomplete="username" required autofocus>
        </label>
        <label class="field">
          <span>رمز عبور</span>
          <input type="password" name="pass" autocomplete="current-password" required>
        </label>
        <button class="btn btn-gold" type="submit">ورود</button>
      </form>
      <p class="auth-note">
        این صفحه خصوصی است و در موتورهای جست‌وجو ثبت نمی‌شود. اگر رمز عبور را فراموش کرده‌اید،
        می‌توانید در فایل <span class="mono">api/config.php</span> مقدار <span class="mono">admin_hash</span>
        را پاک کنید تا صفحهٔ راه‌اندازی دوباره فعال شود.
      </p>
    </div>
    <?php
    admin_foot();
    exit;
}

/* ------------------------------ داشبورد ------------------------------ */

admin_head('داشبورد', true, 'dashboard');

if (!$db) {
    echo '<div class="card"><h2>خطا در پایگاه‌داده</h2><p class="empty">پوشهٔ '
        . at_h('api/data') . ' قابل نوشتن نیست. دسترسی ۷۵۵ (یا ۷۷۵) را بررسی کنید.</p></div>';
    admin_foot();
    exit;
}

$today = at_day();
$start7 = at_day_minus(6);
$start30 = at_day_minus(29);

$q = function (string $sql, array $params = []) use ($db): array {
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    return $stmt->fetchAll();
};

$viewsToday = (int) admin_scalar($db, "SELECT COUNT(*) FROM events WHERE name = 'pageview' AND day = ?", [$today]);
$uniquesToday = (int) admin_scalar($db, "SELECT COUNT(DISTINCT visitor) FROM events WHERE name = 'pageview' AND day = ?", [$today]);
$leadsToday = (int) admin_scalar($db, 'SELECT COUNT(*) FROM leads WHERE day = ?', [$today]);
$views7 = (int) admin_scalar($db, "SELECT COUNT(*) FROM events WHERE name = 'pageview' AND day >= ?", [$start7]);
$uniques7 = (int) admin_scalar($db, "SELECT COUNT(DISTINCT visitor) FROM events WHERE name = 'pageview' AND day >= ?", [$start7]);
$leads7 = (int) admin_scalar($db, 'SELECT COUNT(*) FROM leads WHERE day >= ?', [$start7]);
$views30 = (int) admin_scalar($db, "SELECT COUNT(*) FROM events WHERE name = 'pageview' AND day >= ?", [$start30]);
$leads30 = (int) admin_scalar($db, 'SELECT COUNT(*) FROM leads WHERE day >= ?', [$start30]);
$leads7Rental = (int) admin_scalar($db, "SELECT COUNT(*) FROM leads WHERE day >= ? AND tool = 'rental'", [$start7]);
$conversion7 = $views7 > 0 ? $leads7 / $views7 * 100 : 0;

/* سری ۳۰ روزه */
$days = [];
for ($i = 29; $i >= 0; $i--) {
    $days[] = at_day_minus($i);
}

$viewsByDay = [];
foreach ($q("SELECT day, COUNT(*) AS c FROM events WHERE name = 'pageview' AND day >= ? GROUP BY day", [$start30]) as $row) {
    $viewsByDay[$row['day']] = (int) $row['c'];
}
$uniqByDay = [];
foreach ($q("SELECT day, COUNT(DISTINCT visitor) AS c FROM events WHERE name = 'pageview' AND day >= ? GROUP BY day", [$start30]) as $row) {
    $uniqByDay[$row['day']] = (int) $row['c'];
}
$seriesLabels = [];
$seriesViews = [];
$seriesUniques = [];
foreach ($days as $day) {
    $seriesLabels[] = at_fa(substr($day, 5));
    $seriesViews[] = isset($viewsByDay[$day]) ? $viewsByDay[$day] : 0;
    $seriesUniques[] = isset($uniqByDay[$day]) ? $uniqByDay[$day] : 0;
}

/* رویدادها و قیف ۷ روز */
$eventRows = $q(
    "SELECT name, COUNT(*) AS c FROM events WHERE name <> 'pageview' AND day >= ? GROUP BY name ORDER BY c DESC",
    [$start7]
);
$eventItems = [];
foreach ($eventRows as $row) {
    $eventItems[] = [admin_event_label((string) $row['name']), (int) $row['c']];
}

$toolViews7 = (int) admin_scalar(
    $db,
    "SELECT COUNT(DISTINCT visitor) FROM events WHERE name = 'pageview' AND (page LIKE '/arzyabi%' OR page LIKE '/ejare%') AND day >= ?",
    [$start7]
);
$step3Visitors = (int) admin_scalar(
    $db,
    "SELECT COUNT(DISTINCT visitor) FROM events WHERE name = 'wizard_step' AND meta LIKE '%\"step\":3%' AND day >= ?",
    [$start7]
);
$step5Visitors = (int) admin_scalar(
    $db,
    "SELECT COUNT(DISTINCT visitor) FROM events WHERE name = 'wizard_step' AND meta LIKE '%\"step\":5%' AND day >= ?",
    [$start7]
);
$leadVisitors7 = (int) admin_scalar(
    $db,
    "SELECT COUNT(DISTINCT visitor) FROM events WHERE name = 'lead_submit' AND day >= ?",
    [$start7]
);
$funnelRows = [
    ['ورود به ابزارها (برآورد / رهن)', $toolViews7],
    ['تکمیل مشخصات بنا (مرحله ۳)', $step3Visitors],
    ['بازبینی نهایی (مرحله ۵)', $step5Visitors],
    ['ثبت شماره و دریافت نتیجه', $leadVisitors7],
];

/* صفحات پربازدید */
$pageRows = $q(
    "SELECT page, COUNT(*) AS c FROM events WHERE name = 'pageview' AND day >= ? GROUP BY page ORDER BY c DESC LIMIT 6",
    [$start7]
);
$pageItems = [];
foreach ($pageRows as $row) {
    $pageItems[] = [admin_page_label((string) $row['page']), (int) $row['c']];
}

/* منابع ورودی (بر اساس host) */
$referrerRows = $q(
    "SELECT referrer, COUNT(*) AS c FROM events WHERE name = 'pageview' AND day >= ? AND referrer <> '' GROUP BY referrer",
    [$start7]
);
$referrerByHost = [];
$referred7 = 0;
foreach ($referrerRows as $row) {
    $host = (string) $row['referrer'];
    $slash = strpos($host, '/');
    if ($slash !== false) {
        $host = substr($host, 0, $slash);
    }
    if ($host === '') {
        $host = 'نامشخص';
    }
    $referrerByHost[$host] = (isset($referrerByHost[$host]) ? $referrerByHost[$host] : 0) + (int) $row['c'];
    $referred7 += (int) $row['c'];
}
arsort($referrerByHost);
$referrerItems = [['ورود مستقیم', max(0, $views7 - $referred7)]];
$count = 0;
foreach ($referrerByHost as $host => $value) {
    if ($count >= 7) {
        break;
    }
    $referrerItems[] = [$host, (int) $value];
    $count++;
}

/* دستگاه و مرورگر */
$deviceItems = [];
foreach ($q("SELECT device, COUNT(*) AS c FROM events WHERE name = 'pageview' AND day >= ? GROUP BY device ORDER BY c DESC", [$start7]) as $row) {
    $label = $row['device'] === 'mobile' ? 'موبایل' : ($row['device'] === 'tablet' ? 'تبلت' : 'رایانه');
    $deviceItems[] = [$label, (int) $row['c']];
}
$browserItems = [];
foreach ($q("SELECT browser, COUNT(*) AS c FROM events WHERE name = 'pageview' AND day >= ? GROUP BY browser ORDER BY c DESC LIMIT 6", [$start7]) as $row) {
    $browserItems[] = [(string) $row['browser'], (int) $row['c']];
}

/* ساعات پربازدید ۷ روز */
$hourCounts = array_fill(0, 24, 0);
foreach ($q(
    "SELECT CAST(strftime('%H', datetime(ts, '+3 hours', '+30 minutes')) AS INTEGER) AS h, COUNT(*) AS c
     FROM events WHERE name = 'pageview' AND day >= ? GROUP BY h",
    [$start7]
) as $row) {
    $hour = (int) $row['h'];
    if ($hour >= 0 && $hour < 24) {
        $hourCounts[$hour] = (int) $row['c'];
    }
}
$hourLabels = [];
foreach (range(0, 23) as $hour) {
    $hourLabels[] = at_fa(str_pad((string) $hour, 2, '0', STR_PAD_LEFT));
}

/* آخرین سرنخ‌ها */
$recentLeads = $q('SELECT * FROM leads ORDER BY id DESC LIMIT 6');

?>

<div class="page-head">
  <div>
    <h1>داشبورد</h1>
    <p>آمار امروز به وقت تهران — <?= at_fa($today) ?></p>
  </div>
  <div class="actions">
    <a class="btn" href="/admin/leads.php">همهٔ سرنخ‌ها</a>
    <a class="btn" href="/admin/settings.php">تنظیمات ربات</a>
  </div>
</div>

<div class="grid kpis">
  <div class="kpi">
    <div class="label">بازدید امروز</div>
    <div class="num"><?= at_fa(number_format($viewsToday)) ?></div>
    <div class="sub">۷ روز: <?= at_fa(number_format($views7)) ?> | ۳۰ روز: <?= at_fa(number_format($views30)) ?></div>
  </div>
  <div class="kpi">
    <div class="label">بازدیدکنندهٔ یکتای امروز</div>
    <div class="num"><?= at_fa(number_format($uniquesToday)) ?></div>
    <div class="sub">۷ روز: <?= at_fa(number_format($uniques7)) ?></div>
  </div>
  <div class="kpi">
    <div class="label">سرنخ امروز</div>
    <div class="num"><?= at_fa(number_format($leadsToday)) ?></div>
    <div class="sub">۷ روز: <?= at_fa(number_format($leads7)) ?> | ۳۰ روز: <?= at_fa(number_format($leads30)) ?> | رهن و اجارهٔ ۷ روز: <?= at_fa(number_format($leads7Rental)) ?></div>
  </div>
  <div class="kpi">
    <div class="label">نرخ تبدیل (۷ روز)</div>
    <div class="num"><?= at_fa(number_format($conversion7, 1)) ?>٪</div>
    <div class="sub">سرنخ به‌ازای هر بازدید صفحه</div>
  </div>
</div>

<div class="grid two-col" style="margin-top:14px">
  <div class="card">
    <h2>بازدید ۳۰ روز اخیر <span class="hint">ستون: بازدید — خط: یکتا</span></h2>
    <?= admin_chart($seriesLabels, $seriesViews, $seriesUniques) ?>
    <div class="legend">
      <span><span class="dot" style="background:#e9c52e"></span>بازدید صفحه</span>
      <span><span class="dot" style="background:#2f9e6d"></span>بازدیدکنندهٔ یکتا</span>
    </div>
  </div>

  <div class="card">
    <h2>قیف ارزیابی قیمت <span class="hint">۷ روز — بازدیدکنندهٔ یکتا</span></h2>
    <?= admin_funnel($funnelRows) ?>
    <p class="small" style="margin-top:12px">
      برای دیدن نرخ تبدیل بهینه، مرحلهٔ ۵ و ثبت سرنخ باید نزدیک به هم باشند؛ فاصلهٔ زیاد نشانهٔ
      رهاکردن فرم یا خطای اعتبارسنجی است.
    </p>
  </div>
</div>

<div class="grid two-col" style="margin-top:14px">
  <div class="card">
    <h2>کلیک دکمه‌ها <span class="hint">۷ روز</span></h2>
    <?= admin_bar_list($eventItems) ?>
  </div>
  <div class="card">
    <h2>صفحه‌های پربازدید <span class="hint">۷ روز</span></h2>
    <?= admin_bar_list($pageItems, true) ?>
  </div>
</div>

<div class="grid two-col" style="margin-top:14px">
  <div class="card">
    <h2>منابع ورودی <span class="hint">۷ روز — بدون پارامتر آدرس</span></h2>
    <?= admin_bar_list($referrerItems, true) ?>
  </div>
  <div class="card">
    <h2>دستگاه و مرورگر <span class="hint">۷ روز</span></h2>
    <h3 class="small" style="margin:0 0 8px">دستگاه</h3>
    <?= admin_bar_list($deviceItems) ?>
    <div class="hr"></div>
    <h3 class="small" style="margin:0 0 8px">مرورگر</h3>
    <?= admin_bar_list($browserItems, true) ?>
  </div>
</div>

<div class="card" style="margin-top:14px">
  <h2>ساعات پربازدید <span class="hint">۷ روز — به وقت تهران</span></h2>
  <?= admin_chart($hourLabels, $hourCounts, array_fill(0, 24, 0)) ?>
</div>

<div class="card" style="margin-top:14px">
  <h2>آخرین سرنخ‌ها</h2>
  <?php if (!$recentLeads): ?>
    <p class="empty">هنوز سرنخی ثبت نشده است.</p>
  <?php else: ?>
    <div class="table-scroll">
      <table class="data">
        <thead>
          <tr>
            <th>زمان (تهران)</th>
            <th>نوع</th>
            <th>شماره تماس</th>
            <th>محدوده / محله</th>
            <th>برآورد / ودیعه (تومان)</th>
            <th>خلاصه</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($recentLeads as $lead): ?>
            <tr>
              <td><?= at_fa(at_tehran((string) $lead['ts'])) ?></td>
              <td><span class="badge"><?= (isset($lead['tool']) && $lead['tool'] === 'rental') ? 'رهن و اجاره' : 'قیمت ملک' ?></span></td>
              <td><a class="phone" href="tel:<?= at_h($lead['phone']) ?>"><?= at_h($lead['phone']) ?></a></td>
              <td><?= at_h($lead['area'] !== '' && $lead['neighborhood'] !== '' ? $lead['area'] . '، ' . $lead['neighborhood'] : $lead['area'] . $lead['neighborhood']) ?></td>
              <td><?= $lead['estimate'] > 0 ? at_num($lead['estimate']) : '—' ?></td>
              <td>
                <?php if ($lead['summary'] !== ''): ?>
                  <details>
                    <summary>نمایش</summary>
                    <div class="summary-body"><?= at_h($lead['summary']) ?></div>
                  </details>
                <?php else: ?>
                  —
                <?php endif; ?>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
    <div class="actions" style="margin-top:12px">
      <a class="btn" href="/admin/leads.php">مشاهدهٔ کامل و خروجی CSV</a>
    </div>
  <?php endif; ?>
</div>

<?php admin_foot(); ?>
