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
$tool = in_array($_GET['tool'] ?? '', ['rental', 'valuation'], true) ? (string) $_GET['tool'] : '';
$toolLabels = ['rental' => 'رهن و اجاره', 'valuation' => 'قیمت ملک'];
$page = isset($_GET['page']) ? max(1, (int) $_GET['page']) : 1;
$perPage = 50;

$rows = [];
$total = 0;
$toolCounts = ['rental' => 0, 'valuation' => 0];
$allCount = 0;

if ($db) {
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
    foreach ($db->query('SELECT tool, COUNT(*) AS c FROM leads GROUP BY tool') as $group) {
        $key = (string) $group['tool'];
        $allCount += (int) $group['c'];
        if (isset($toolCounts[$key])) {
            $toolCounts[$key] = (int) $group['c'];
        }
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

$exportQuery = http_build_query(array_filter(['q' => $search, 'tool' => $tool]));
$exportUrl = '/admin/export.php' . ($exportQuery !== '' ? '?' . $exportQuery : '');
$pageUrl = static function (int $target) use ($search, $tool): string {
    return '/admin/leads.php?' . http_build_query(array_filter(['q' => $search, 'tool' => $tool, 'page' => $target]));
};

admin_head('سرنخ‌ها', true, 'leads');
?>
<div class="page-head">
  <div>
    <h1>سرنخ‌ها</h1>
    <p>
      <?= at_fa(number_format($total)) ?> سرنخ ثبت‌شده<?= $search !== '' ? ' برای «' . at_h($search) . '»' : '' ?><?= $tool !== '' ? ' — نوع: ' . at_h($toolLabels[$tool]) : '' ?>
    </p>
  </div>
  <div class="actions">
    <a class="btn btn-gold" href="<?= at_h($exportUrl) ?>">خروجی CSV</a>
    <a class="btn" href="/admin/">بازگشت به داشبورد</a>
  </div>
</div>

<div class="card">
  <div class="actions" style="margin-bottom:14px">
    <a class="btn<?= $tool === '' ? ' btn-gold' : '' ?>" href="/admin/leads.php">همه (<?= at_fa(number_format($allCount)) ?>)</a>
    <a class="btn<?= $tool === 'rental' ? ' btn-gold' : '' ?>" href="/admin/leads.php?tool=rental">رهن و اجاره (<?= at_fa(number_format($toolCounts['rental'])) ?>)</a>
    <a class="btn<?= $tool === 'valuation' ? ' btn-gold' : '' ?>" href="/admin/leads.php?tool=valuation">قیمت ملک (<?= at_fa(number_format($toolCounts['valuation'])) ?>)</a>
  </div>
  <form method="get" action="/admin/leads.php" class="actions" style="margin-bottom:14px">
    <?php if ($tool !== ''): ?>
      <input type="hidden" name="tool" value="<?= at_h($tool) ?>">
    <?php endif; ?>
    <input type="search" name="q" value="<?= at_h($search) ?>" placeholder="جست‌وجو در شماره، محله یا خلاصه" style="max-width:340px">
    <button class="btn" type="submit">جست‌وجو</button>
    <?php if ($search !== ''): ?>
      <a class="btn" href="<?= at_h($pageUrl(1)) ?>">پاک کردن</a>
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
            <th>نوع</th>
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
              <td><span class="badge"><?= at_h($toolLabels[(string) ($lead['tool'] ?? 'valuation')] ?? 'قیمت ملک') ?></span></td>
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
          <a class="btn" href="<?= at_h($pageUrl($page - 1)) ?>">جدیدتر</a>
        <?php endif; ?>
        <span class="small">صفحهٔ <?= at_fa($page) ?> از <?= at_fa($pages) ?></span>
        <?php if ($page < $pages): ?>
          <a class="btn" href="<?= at_h($pageUrl($page + 1)) ?>">قدیمی‌تر</a>
        <?php endif; ?>
      </div>
    <?php endif; ?>
  <?php endif; ?>
</div>
<?php admin_foot(); ?>
