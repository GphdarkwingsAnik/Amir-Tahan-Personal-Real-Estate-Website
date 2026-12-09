<?php
/**
 * فهرست کامل سرنخ‌های برآورد با جست‌وجو و صفحه‌بندی.
 */
declare(strict_types=1);

require __DIR__ . '/_guard.php';
require __DIR__ . '/_layout.php';

if (!admin_logged_in()) {
    admin_redirect('/admin/');
}

$db = null;
try {
    $db = at_db();
} catch (Throwable $error) {
    $db = null;
}

$search = at_clean_text($_GET['q'] ?? '', 60);
$page = isset($_GET['page']) ? max(1, (int) $_GET['page']) : 1;
$perPage = 50;

$rows = [];
$total = 0;

if ($db) {
    $where = '';
    $params = [];
    if ($search !== '') {
        $where = ' WHERE phone LIKE ? OR area LIKE ? OR neighborhood LIKE ? OR summary LIKE ?';
        $like = '%' . $search . '%';
        $params = [$like, $like, $like, $like];
    }
    $total = (int) admin_scalar($db, 'SELECT COUNT(*) FROM leads' . $where, $params);
    $pages = max(1, (int) ceil($total / $perPage));
    $page = min($page, $pages);
    $stmt = $db->prepare('SELECT * FROM leads' . $where . ' ORDER BY id DESC LIMIT ? OFFSET ?');
    $index = 1;
    foreach ($params as $param) {
        $stmt->bindValue($index++, $param, PDO::PARAM_STR);
    }
    $stmt->bindValue($index++, $perPage, PDO::PARAM_INT);
    $stmt->bindValue($index, ($page - 1) * $perPage, PDO::PARAM_INT);
    $stmt->execute();
    $rows = $stmt->fetchAll();
} else {
    $pages = 1;
}

$exportUrl = '/admin/export.php' . ($search !== '' ? '?q=' . urlencode($search) : '');

admin_head('سرنخ‌ها', true, 'leads');
?>
<div class="page-head">
  <div>
    <h1>سرنخ‌ها</h1>
    <p><?= at_fa(number_format($total)) ?> سرنخ ثبت‌شده<?= $search !== '' ? ' برای «' . at_h($search) . '»' : '' ?></p>
  </div>
  <div class="actions">
    <a class="btn btn-gold" href="<?= at_h($exportUrl) ?>">خروجی CSV</a>
    <a class="btn" href="/admin/">بازگشت به داشبورد</a>
  </div>
</div>

<div class="card">
  <form method="get" action="/admin/leads.php" class="actions" style="margin-bottom:14px">
    <input type="search" name="q" value="<?= at_h($search) ?>" placeholder="جست‌وجو در شماره، محله یا خلاصه" style="max-width:340px">
    <button class="btn" type="submit">جست‌وجو</button>
    <?php if ($search !== ''): ?>
      <a class="btn" href="/admin/leads.php">پاک کردن</a>
    <?php endif; ?>
  </form>

  <?php if (!$db): ?>
    <p class="empty">پایگاه‌داده در دسترس نیست؛ دسترسی پوشهٔ api/data را بررسی کنید.</p>
  <?php elseif (!$rows): ?>
    <p class="empty">سرنخی پیدا نشد.</p>
  <?php else: ?>
    <div class="table-scroll">
      <table class="data">
        <thead>
          <tr>
            <th>#</th>
            <th>زمان (تهران)</th>
            <th>شماره تماس</th>
            <th>محدوده / محله</th>
            <th>برآورد / ودیعه (تومان)</th>
            <th>خلاصه</th>
            <th>IP</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($rows as $lead): ?>
            <tr>
              <td><?= at_fa($lead['id']) ?></td>
              <td><?= at_fa(at_tehran((string) $lead['ts'])) ?></td>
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
              <td class="mono small"><?= at_h($lead['ip']) ?></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>

    <?php if ($pages > 1): ?>
      <div class="actions" style="margin-top:14px">
        <?php if ($page > 1): ?>
          <a class="btn" href="/admin/leads.php?<?= at_h(http_build_query(['q' => $search, 'page' => $page - 1])) ?>">جدیدتر</a>
        <?php endif; ?>
        <span class="small">صفحهٔ <?= at_fa($page) ?> از <?= at_fa($pages) ?></span>
        <?php if ($page < $pages): ?>
          <a class="btn" href="/admin/leads.php?<?= at_h(http_build_query(['q' => $search, 'page' => $page + 1])) ?>">قدیمی‌تر</a>
        <?php endif; ?>
      </div>
    <?php endif; ?>
  <?php endif; ?>
</div>
<?php admin_foot(); ?>
