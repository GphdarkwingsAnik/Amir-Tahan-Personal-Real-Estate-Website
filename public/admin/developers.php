<?php
/**
 * مدیریت سازندگان و پروژه‌ها — دادهٔ زندهٔ بخش سازندگان سایت.
 *
 * ذخیره در api/data/developers.json (همان فایلی که /api/developers.php می‌خواند).
 * الگوی کاری پنل: POST با CSRF → اعتبارسنجی → ذخیره → پیام → ریدایرکت (PRG).
 * تا زمانی که فایل داده ساخته نشود، سایت از دادهٔ بستهبندی‌شدهٔ خود استفاده می‌کند.
 */
declare(strict_types=1);

require __DIR__ . '/_guard.php';
require __DIR__ . '/_layout.php';

if (!admin_logged_in()) {
    admin_redirect('/admin/');
}

/* ------------------------------ ابزارهای داده ------------------------------ */

/** برچسب فارسی وضعیت‌ها — با PROJECT_STATUS_LABELS در types.ts یکی است. */
function dev_status_labels(): array
{
    return [
        'completed' => 'تکمیل‌شده',
        'under-construction' => 'در حال اجرا',
        'pre-sale' => 'پیش‌فروش',
    ];
}

function dev_store_file(): string
{
    return __DIR__ . '/../api/data/developers.json';
}

/**
 * خواندن فهرست سازندگان.
 *
 * @return array<int, array<string, mixed>>|null خالی وقتی فایل نیست، null وقتی خراب است
 */
function dev_store_read(): ?array
{
    $path = dev_store_file();
    if (!is_file($path)) {
        return [];
    }
    $raw = @file_get_contents($path);
    if ($raw === false) {
        return null;
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        return null;
    }
    $clean = [];
    foreach ($data as $item) {
        if (is_array($item)) {
            $clean[] = $item;
        }
    }
    return $clean;
}

/** نوشتن اتمیک (فایل موقت + rename) تا خوانندهٔ همزمان نیمه‌کاره نبیند. */
function dev_store_write(array $list): bool
{
    $dir = __DIR__ . '/../api/data';
    if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
        return false;
    }
    $guard = $dir . '/.htaccess';
    if (!is_file($guard)) {
        @file_put_contents(
            $guard,
            "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n"
            . "<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n"
        );
    }
    $json = json_encode(
        array_values($list),
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT
    );
    if ($json === false) {
        return false;
    }
    $target = $dir . '/developers.json';
    $tmp = $target . '.' . getmypid() . '.tmp';
    if (@file_put_contents($tmp, $json, LOCK_EX) === false) {
        return false;
    }
    if (!@rename($tmp, $target)) {
        @unlink($tmp);
        return false;
    }
    return true;
}

/* ------------------------------ پاک‌سازی ورودی ------------------------------ */

function dev_str($value, int $max): string
{
    return at_clean_text($value, $max);
}

/** متن چندخطی (توضیحات) — خط جدید حفظ می‌شود، کاراکترهای کنترلی حذف. */
function dev_multiline($value, int $maxLen): string
{
    $text = is_scalar($value) ? (string) $value : '';
    $text = str_replace(["\r\n", "\r"], "\n", $text);
    $cleaned = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/u', '', $text);
    $text = is_string($cleaned) ? $cleaned : '';
    if (function_exists('mb_substr')) {
        return trim(mb_substr($text, 0, $maxLen));
    }
    return trim(substr($text, 0, $maxLen));
}

/** خطوط یک textarea (هر خط یک نشانی تصویر یا یک تخصص). */
function dev_lines($value, int $maxItems = 40): array
{
    $lines = [];
    foreach (explode("\n", dev_multiline($value, 8000)) as $line) {
        $line = trim($line);
        if ($line === '') {
            continue;
        }
        $lines[] = $line;
        if (count($lines) >= $maxItems) {
            break;
        }
    }
    return $lines;
}

/** عدد صحیح با ارقام فارسی/لاتین؛ خالی یا خارج از محدوده → null. */
function dev_int($value, int $min, int $max): ?int
{
    $text = strtr(is_scalar($value) ? (string) $value : '', [
        '۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4',
        '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9',
    ]);
    $digits = preg_replace('/\D+/', '', $text);
    if (!is_string($digits) || $digits === '') {
        return null;
    }
    $number = (int) $digits;
    if ($number < $min || $number > $max) {
        return null;
    }
    return $number;
}

/** عدد اعشاری (مختصات نقشه)؛ خالی یا غیرعدد → null. */
function dev_float($value, float $min, float $max): ?float
{
    $text = strtr(is_scalar($value) ? (string) $value : '', [
        '۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4',
        '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9', '٫' => '.',
    ]);
    $text = trim($text);
    if ($text === '' || !is_numeric($text)) {
        return null;
    }
    $number = (float) $text;
    if ($number < $min || $number > $max) {
        return null;
    }
    return $number;
}

/* ------------------------------ فرم سازنده ------------------------------ */

function dev_read_developer(): array
{
    $name = dev_str($_POST['name'] ?? '', 120);
    $slug = dev_str($_POST['slug'] ?? '', 120);
    if ($slug === '') {
        $slug = $name;
    }
    return [
        'name' => $name,
        'slug' => $slug,
        'city' => dev_str($_POST['city'] ?? '', 80),
        'address' => dev_str($_POST['address'] ?? '', 200),
        'foundedYear' => dev_int($_POST['foundedYear'] ?? '', 1000, 2100),
        'logo' => dev_str($_POST['logo'] ?? '', 400),
        'coverImage' => dev_str($_POST['coverImage'] ?? '', 400),
        'shortDescription' => dev_multiline($_POST['shortDescription'] ?? '', 500),
        'description' => dev_multiline($_POST['description'] ?? '', 4000),
        'specialties' => dev_lines($_POST['specialties'] ?? '', 30),
        'gallery' => dev_lines($_POST['gallery'] ?? '', 30),
        'phone' => dev_str($_POST['phone'] ?? '', 40),
        'phone2' => dev_str($_POST['phone2'] ?? '', 40),
        'telegram' => dev_str($_POST['telegram'] ?? '', 80),
        'instagram' => dev_str($_POST['instagram'] ?? '', 80),
        'website' => dev_str($_POST['website'] ?? '', 200),
        'sourceLabel' => dev_str($_POST['sourceLabel'] ?? '', 120),
        'sourceUrl' => dev_str($_POST['sourceUrl'] ?? '', 400),
        'featured' => isset($_POST['featured']),
        'isSample' => isset($_POST['isSample']),
    ];
}

function dev_validate_developer(array $values, array $list, int $editId): array
{
    $errors = [];
    if ($values['name'] === '') {
        $errors[] = 'نام سازنده الزامی است.';
    }
    if ($values['slug'] === '') {
        $errors[] = 'برای نشانی صفحه، نام یا اسلگ لازم است.';
    }
    foreach ($list as $record) {
        $id = (int) ($record['id'] ?? 0);
        if ($id !== $editId && (string) ($record['slug'] ?? '') === $values['slug']) {
            $errors[] = 'این اسلگ برای سازندهٔ دیگری ثبت شده است؛ اسلگ یکتا باشد.';
            break;
        }
    }
    return $errors;
}

/** ساخت رکورد ذخیره‌شده از مقادیر فرم (فیلدهای خالی حذف می‌شوند). */
function dev_developer_record(array $values, int $id, array $projects): array
{
    $record = [
        'id' => $id,
        'name' => $values['name'],
        'slug' => $values['slug'],
        'city' => $values['city'],
        'address' => $values['address'],
        'description' => $values['description'],
        'shortDescription' => $values['shortDescription'],
        'specialties' => $values['specialties'],
        'gallery' => $values['gallery'],
        'featured' => $values['featured'],
        'isSample' => $values['isSample'],
        'projects' => $projects,
    ];
    if ($values['foundedYear'] !== null) {
        $record['foundedYear'] = $values['foundedYear'];
    }
    if ($values['logo'] !== '') {
        $record['logo'] = $values['logo'];
    }
    if ($values['coverImage'] !== '') {
        $record['coverImage'] = $values['coverImage'];
    }
    $contact = [];
    foreach (['phone', 'phone2', 'telegram', 'instagram', 'website'] as $key) {
        if ($values[$key] !== '') {
            $contact[$key] = $values[$key];
        }
    }
    if ($contact) {
        $record['contactInfo'] = $contact;
    }
    if ($values['sourceLabel'] !== '' && $values['sourceUrl'] !== '') {
        $record['source'] = ['label' => $values['sourceLabel'], 'url' => $values['sourceUrl']];
    }
    return $record;
}

function dev_index_of(array $list, int $id): ?int
{
    foreach ($list as $index => $record) {
        if ((int) ($record['id'] ?? 0) === $id) {
            return $index;
        }
    }
    return null;
}

function dev_next_id(array $records): int
{
    $max = 0;
    foreach ($records as $record) {
        $id = (int) ($record['id'] ?? 0);
        if ($id > $max) {
            $max = $id;
        }
    }
    return $max + 1;
}

/** شناسهٔ یکتای پروژه در سراسر فهرست (در نشانی /projects/<slug> هم یکتا لازم است). */
function dev_next_project_id(array $list): int
{
    $max = 0;
    foreach ($list as $record) {
        $projects = is_array($record['projects'] ?? null) ? $record['projects'] : [];
        foreach ($projects as $project) {
            $id = (int) ($project['id'] ?? 0);
            if ($id > $max) {
                $max = $id;
            }
        }
    }
    return $max + 1;
}

/** درج یا به‌روزرسانی سازنده؛ شناسهٔ نهایی را برمی‌گرداند. */
function dev_upsert_developer(array &$list, array $values, int $editId): int
{
    $index = $editId > 0 ? dev_index_of($list, $editId) : null;
    if ($index !== null) {
        $old = $list[$index];
        $id = (int) $old['id'];
        $projects = is_array($old['projects'] ?? null) ? $old['projects'] : [];
        $list[$index] = dev_developer_record($values, $id, $projects);
        return $id;
    }
    $id = dev_next_id($list);
    $list[] = dev_developer_record($values, $id, []);
    return $id;
}

/* ------------------------------ فرم پروژه ------------------------------ */

function dev_read_project(): array
{
    $name = dev_str($_POST['p_name'] ?? '', 160);
    $slug = dev_str($_POST['p_slug'] ?? '', 160);
    if ($slug === '') {
        $slug = $name;
    }
    $status = (string) ($_POST['p_status'] ?? '');
    if (!array_key_exists($status, dev_status_labels())) {
        $status = 'under-construction';
    }
    return [
        'name' => $name,
        'slug' => $slug,
        'status' => $status,
        'city' => dev_str($_POST['p_city'] ?? '', 80),
        'location' => dev_str($_POST['p_location'] ?? '', 120),
        'address' => dev_str($_POST['p_address'] ?? '', 240),
        'description' => dev_multiline($_POST['p_description'] ?? '', 4000),
        'coverImage' => dev_str($_POST['p_coverImage'] ?? '', 400),
        'coverNote' => dev_str($_POST['p_coverNote'] ?? '', 200),
        'sourceUrl' => dev_str($_POST['p_sourceUrl'] ?? '', 400),
        'buildingType' => dev_str($_POST['p_buildingType'] ?? '', 80),
        'floors' => dev_str($_POST['p_floors'] ?? '', 40),
        'units' => dev_str($_POST['p_units'] ?? '', 40),
        'area' => dev_str($_POST['p_area'] ?? '', 60),
        'startDate' => dev_str($_POST['p_startDate'] ?? '', 60),
        'estimatedCompletionDate' => dev_str($_POST['p_estimatedCompletionDate'] ?? '', 60),
        'completionDate' => dev_str($_POST['p_completionDate'] ?? '', 60),
        'mapX' => dev_float($_POST['p_mapX'] ?? '', 0, 100),
        'mapY' => dev_float($_POST['p_mapY'] ?? '', 0, 100),
        'gallery' => dev_lines($_POST['p_gallery'] ?? '', 30),
        'isSample' => isset($_POST['p_isSample']),
    ];
}

function dev_validate_project(array $values, array $allDevelopers, int $projectId): array
{
    $errors = [];
    if ($values['name'] === '') {
        $errors[] = 'نام پروژه الزامی است.';
    }
    if ($values['slug'] === '') {
        $errors[] = 'برای نشانی صفحه، نام یا اسلگ پروژه لازم است.';
    }
    foreach ($allDevelopers as $record) {
        $projects = is_array($record['projects'] ?? null) ? $record['projects'] : [];
        foreach ($projects as $project) {
            $id = (int) ($project['id'] ?? 0);
            if ($id !== $projectId && (string) ($project['slug'] ?? '') === $values['slug']) {
                $errors[] = 'این اسلگ برای پروژهٔ دیگری ثبت شده است؛ اسلگ یکتا باشد.';
                break 2;
            }
        }
    }
    if (($values['mapX'] === null) !== ($values['mapY'] === null)) {
        $errors[] = 'مختصات نقشه باید هر دو پر یا هر دو خالی باشد (عدد بین ۰ تا ۱۰۰).';
    }
    return $errors;
}

function dev_project_record(array $values, int $id, int $developerId): array
{
    $record = [
        'id' => $id,
        'developerId' => $developerId,
        'name' => $values['name'],
        'slug' => $values['slug'],
        'city' => $values['city'],
        'address' => $values['address'],
        'description' => $values['description'],
        'status' => $values['status'],
        'gallery' => $values['gallery'],
        'isSample' => $values['isSample'],
    ];
    $optional = [
        'location', 'coverImage', 'coverNote', 'sourceUrl', 'buildingType', 'floors', 'units',
        'area', 'startDate', 'estimatedCompletionDate', 'completionDate',
    ];
    foreach ($optional as $key) {
        if ($values[$key] !== '') {
            $record[$key] = $values[$key];
        }
    }
    if ($values['mapX'] !== null && $values['mapY'] !== null) {
        $record['mapPoint'] = ['x' => $values['mapX'], 'y' => $values['mapY']];
    }
    return $record;
}

/* ------------------------------ تبدیل رکورد ↔ فرم ------------------------------ */

function dev_blank_developer(): array
{
    return [
        'name' => '', 'slug' => '', 'city' => '', 'address' => '', 'foundedYear' => '',
        'logo' => '', 'coverImage' => '', 'shortDescription' => '', 'description' => '',
        'specialties' => '', 'gallery' => '', 'phone' => '', 'phone2' => '',
        'telegram' => '', 'instagram' => '', 'website' => '', 'sourceLabel' => '',
        'sourceUrl' => '', 'featured' => false, 'isSample' => false,
    ];
}

function dev_developer_to_form(array $record): array
{
    $form = dev_blank_developer();
    $form['name'] = (string) ($record['name'] ?? '');
    $form['slug'] = (string) ($record['slug'] ?? '');
    $form['city'] = (string) ($record['city'] ?? '');
    $form['address'] = (string) ($record['address'] ?? '');
    $form['foundedYear'] = isset($record['foundedYear']) ? (string) $record['foundedYear'] : '';
    $form['logo'] = (string) ($record['logo'] ?? '');
    $form['coverImage'] = (string) ($record['coverImage'] ?? '');
    $form['shortDescription'] = (string) ($record['shortDescription'] ?? '');
    $form['description'] = (string) ($record['description'] ?? '');
    $form['featured'] = !empty($record['featured']);
    $form['isSample'] = !empty($record['isSample']);

    $stringList = static function ($value): array {
        if (!is_array($value)) {
            return [];
        }
        $out = [];
        foreach ($value as $item) {
            if (is_string($item) && trim($item) !== '') {
                $out[] = $item;
            }
        }
        return $out;
    };
    $form['specialties'] = implode("\n", $stringList($record['specialties'] ?? []));
    $form['gallery'] = implode("\n", $stringList($record['gallery'] ?? []));

    $contact = is_array($record['contactInfo'] ?? null) ? $record['contactInfo'] : [];
    foreach (['phone', 'phone2', 'telegram', 'instagram', 'website'] as $key) {
        $form[$key] = (string) ($contact[$key] ?? '');
    }
    $source = is_array($record['source'] ?? null) ? $record['source'] : [];
    $form['sourceLabel'] = (string) ($source['label'] ?? '');
    $form['sourceUrl'] = (string) ($source['url'] ?? '');
    return $form;
}

function dev_blank_project(): array
{
    return [
        'name' => '', 'slug' => '', 'status' => 'under-construction', 'city' => '',
        'location' => '', 'address' => '', 'description' => '', 'coverImage' => '',
        'coverNote' => '', 'sourceUrl' => '', 'buildingType' => '', 'floors' => '', 'units' => '',
        'area' => '', 'startDate' => '', 'estimatedCompletionDate' => '',
        'completionDate' => '', 'mapX' => '', 'mapY' => '', 'gallery' => '',
        'isSample' => false,
    ];
}

function dev_project_to_form(array $record): array
{
    $form = dev_blank_project();
    $form['name'] = (string) ($record['name'] ?? '');
    $form['slug'] = (string) ($record['slug'] ?? '');
    $status = (string) ($record['status'] ?? '');
    $form['status'] = array_key_exists($status, dev_status_labels()) ? $status : 'under-construction';
    $form['city'] = (string) ($record['city'] ?? '');
    $form['location'] = (string) ($record['location'] ?? '');
    $form['address'] = (string) ($record['address'] ?? '');
    $form['description'] = (string) ($record['description'] ?? '');
    $form['coverImage'] = (string) ($record['coverImage'] ?? '');
    $form['coverNote'] = (string) ($record['coverNote'] ?? '');
    $form['sourceUrl'] = (string) ($record['sourceUrl'] ?? '');
    $form['buildingType'] = (string) ($record['buildingType'] ?? '');
    $form['floors'] = (string) ($record['floors'] ?? '');
    $form['units'] = (string) ($record['units'] ?? '');
    $form['area'] = (string) ($record['area'] ?? '');
    $form['startDate'] = (string) ($record['startDate'] ?? '');
    $form['estimatedCompletionDate'] = (string) ($record['estimatedCompletionDate'] ?? '');
    $form['completionDate'] = (string) ($record['completionDate'] ?? '');
    $form['isSample'] = !empty($record['isSample']);

    $map = is_array($record['mapPoint'] ?? null) ? $record['mapPoint'] : [];
    if (isset($map['x']) && is_numeric($map['x'])) {
        $form['mapX'] = (string) (0 + (float) $map['x']);
    }
    if (isset($map['y']) && is_numeric($map['y'])) {
        $form['mapY'] = (string) (0 + (float) $map['y']);
    }

    $gallery = $record['gallery'] ?? [];
    if (is_array($gallery)) {
        $lines = [];
        foreach ($gallery as $item) {
            if (is_string($item) && trim($item) !== '') {
                $lines[] = $item;
            }
        }
        $form['gallery'] = implode("\n", $lines);
    }
    return $form;
}

/* ------------------------------ کمک‌نمایش فرم ------------------------------ */

function dev_field(string $name, string $label, string $value, string $type = 'text', string $dir = ''): void
{
    $dirAttr = $dir !== '' ? ' dir="' . at_h($dir) . '"' : '';
    ?>
    <label class="field">
      <span><?= at_h($label) ?></span>
      <input type="<?= at_h($type) ?>" name="<?= at_h($name) ?>" value="<?= at_h($value) ?>"<?= $dirAttr ?>>
    </label>
    <?php
}

function dev_textarea(string $name, string $label, string $value, int $rows = 4, string $hint = ''): void
{
    ?>
    <label class="field">
      <span><?= at_h($label) ?><?= $hint !== '' ? ' — <span class="small">' . at_h($hint) . '</span>' : '' ?></span>
      <textarea name="<?= at_h($name) ?>" rows="<?= (int) $rows ?>"><?= at_h($value) ?></textarea>
    </label>
    <?php
}

function dev_check(string $name, string $label, bool $checked): void
{
    ?>
    <label class="check">
      <input type="checkbox" name="<?= at_h($name) ?>" value="1"<?= $checked ? ' checked' : '' ?>>
      <span><?= at_h($label) ?></span>
    </label>
    <?php
}

/* ------------------------------ پردازش POST ------------------------------ */

$storeBroken = false;
$list = dev_store_read();
if ($list === null) {
    $storeBroken = true;
    $list = [];
}

$wantEdit = isset($_GET['edit']);
$editId = $wantEdit ? max(0, (int) $_GET['edit']) : 0;
$projectId = isset($_GET['project']) ? max(0, (int) $_GET['project']) : 0;

$devError = '';
$projError = '';
$devSubmitted = null;
$projSubmitted = null;

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if (!admin_csrf_ok()) {
        admin_flash('نشست منقضی شده است؛ دوباره تلاش کنید.', 'err');
        admin_redirect('/admin/developers.php');
    }
    if ($storeBroken) {
        admin_flash('فایل developers.json خراب است؛ اول آن را اصلاح یا حذف کنید.', 'err');
        admin_redirect('/admin/developers.php');
    }

    $action = isset($_POST['action']) ? (string) $_POST['action'] : '';

    if ($action === 'dev_save') {
        $editId = isset($_POST['id']) ? max(0, (int) $_POST['id']) : 0;
        $values = dev_read_developer();
        $errors = dev_validate_developer($values, $list, $editId);
        if ($errors) {
            $devError = implode(' ', $errors);
            $devSubmitted = $values;
        } else {
            $savedId = dev_upsert_developer($list, $values, $editId);
            if (dev_store_write($list)) {
                admin_flash('سازنده ذخیره شد.');
                admin_redirect('/admin/developers.php?edit=' . $savedId);
            }
            admin_flash('ذخیره ممکن نشد؛ دسترسی پوشهٔ api/data را بررسی کنید.', 'err');
            admin_redirect('/admin/developers.php' . ($savedId > 0 ? '?edit=' . $savedId : ''));
        }
    }

    if ($action === 'dev_delete') {
        $id = isset($_POST['id']) ? (int) $_POST['id'] : 0;
        $index = dev_index_of($list, $id);
        if ($index === null) {
            admin_flash('آن سازنده پیدا نشد.', 'err');
        } else {
            unset($list[$index]);
            if (dev_store_write($list)) {
                admin_flash('سازنده و پروژه‌هایش حذف شد.');
            } else {
                admin_flash('حذف ممکن نشد؛ دسترسی پوشهٔ api/data را بررسی کنید.', 'err');
            }
        }
        admin_redirect('/admin/developers.php');
    }

    if ($action === 'proj_save') {
        $editId = isset($_POST['developer_id']) ? max(0, (int) $_POST['developer_id']) : 0;
        $projectId = isset($_POST['project_id']) ? max(0, (int) $_POST['project_id']) : 0;
        $devIndex = dev_index_of($list, $editId);
        if ($devIndex === null) {
            admin_flash('سازنده پیدا نشد؛ اول سازنده را ذخیره کنید.', 'err');
            admin_redirect('/admin/developers.php');
        }
        $values = dev_read_project();
        $errors = dev_validate_project($values, $list, $projectId);
        if ($errors) {
            $projError = implode(' ', $errors);
            $projSubmitted = $values;
        } else {
            $projects = is_array($list[$devIndex]['projects'] ?? null) ? $list[$devIndex]['projects'] : [];
            $found = null;
            foreach ($projects as $position => $project) {
                if ((int) ($project['id'] ?? 0) === $projectId) {
                    $found = $position;
                    break;
                }
            }
            if ($found !== null) {
                $projectId = (int) $projects[$found]['id'];
                $projects[$found] = dev_project_record($values, $projectId, $editId);
            } else {
                $projectId = dev_next_project_id($list);
                $projects[] = dev_project_record($values, $projectId, $editId);
            }
            $list[$devIndex]['projects'] = $projects;
            if (dev_store_write($list)) {
                admin_flash('پروژه ذخیره شد.');
                admin_redirect('/admin/developers.php?edit=' . $editId . '#projects');
            }
            admin_flash('ذخیره ممکن نشد؛ دسترسی پوشهٔ api/data را بررسی کنید.', 'err');
            admin_redirect('/admin/developers.php?edit=' . $editId);
        }
    }

    if ($action === 'proj_delete') {
        $editId = isset($_POST['developer_id']) ? max(0, (int) $_POST['developer_id']) : 0;
        $projectId = isset($_POST['project_id']) ? max(0, (int) $_POST['project_id']) : 0;
        $devIndex = dev_index_of($list, $editId);
        if ($devIndex === null) {
            admin_flash('سازنده پیدا نشد.', 'err');
            admin_redirect('/admin/developers.php');
        }
        $projects = is_array($list[$devIndex]['projects'] ?? null) ? $list[$devIndex]['projects'] : [];
        $kept = [];
        foreach ($projects as $project) {
            if ((int) ($project['id'] ?? 0) !== $projectId) {
                $kept[] = $project;
            }
        }
        $list[$devIndex]['projects'] = $kept;
        if (dev_store_write($list)) {
            admin_flash('پروژه حذف شد.');
        } else {
            admin_flash('حذف ممکن نشد؛ دسترسی پوشهٔ api/data را بررسی کنید.', 'err');
        }
        admin_redirect('/admin/developers.php?edit=' . $editId);
    }
}

/* ------------------------------ وضعیت نمایش ------------------------------ */

$devIndex = $editId > 0 ? dev_index_of($list, $editId) : null;

if ($wantEdit && $editId > 0 && $devIndex === null && $devSubmitted === null) {
    admin_flash('آن سازنده پیدا نشد؛ شاید قبلاً حذف شده باشد.', 'err');
    admin_redirect('/admin/developers.php');
}

$dev = $devSubmitted;
if ($dev === null && $devIndex !== null) {
    $dev = dev_developer_to_form($list[$devIndex]);
}
if ($dev === null && $wantEdit) {
    $dev = dev_blank_developer();
}
$showForm = $dev !== null;
$formId = $devIndex !== null ? $editId : 0;
$showProjects = $formId > 0;

$projects = [];
if ($showProjects && is_array($list[$devIndex]['projects'] ?? null)) {
    $projects = $list[$devIndex]['projects'];
}

$project = $projSubmitted;
if ($project === null && $projectId > 0) {
    foreach ($projects as $candidate) {
        if ((int) ($candidate['id'] ?? 0) === $projectId) {
            $project = dev_project_to_form($candidate);
            break;
        }
    }
}
if ($project === null) {
    $projectId = 0;
    $project = dev_blank_project();
}

admin_head('سازندگان', true, 'developers');
?>

<?php if (!$showForm): ?>

<div class="page-head">
  <div>
    <h1>سازندگان</h1>
    <p><?= at_fa(number_format(count($list))) ?> سازنده ثبت شده — دادهٔ زندهٔ بخش سازندگان سایت</p>
  </div>
  <div class="actions">
    <a class="btn btn-gold" href="/admin/developers.php?edit=0">سازندهٔ جدید</a>
    <a class="btn" href="/">مشاهدهٔ سایت</a>
    <a class="btn" href="/admin/">بازگشت به داشبورد</a>
  </div>
</div>

<div class="card">
  <?php if ($storeBroken): ?>
    <p class="flash err">
      فایل <span class="mono">api/data/developers.json</span> خراب است؛ تا اصلاح یا حذف آن
      ذخیره ممکن نیست و سایت از دادهٔ بستهبندی‌شده استفاده می‌کند.
    </p>
  <?php endif; ?>

  <?php if (!$list): ?>
    <p class="empty">
      هنوز سازنده‌ای ذخیره نشده است. تا زمانی که رکوردی ثبت نکنید، بخش سازندگان سایت از
      دادهٔ بستهبندی‌شدهٔ خود استفاده می‌کند.
    </p>
    <div class="actions">
      <a class="btn btn-gold" href="/admin/developers.php?edit=0">افزودن سازندهٔ جدید</a>
    </div>
  <?php else: ?>
    <div class="table-scroll">
      <table class="data">
        <thead>
          <tr>
            <th>#</th>
            <th>نام سازنده</th>
            <th>اسلگ</th>
            <th>شهر</th>
            <th>پروژه‌ها</th>
            <th>عملیات</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($list as $row): ?>
            <?php
              $rowId = (int) ($row['id'] ?? 0);
              $rowProjects = is_array($row['projects'] ?? null) ? $row['projects'] : [];
              $rowCity = (string) ($row['city'] ?? '');
            ?>
            <tr>
              <td><?= at_fa($rowId) ?></td>
              <td>
                <?= at_h((string) ($row['name'] ?? '')) ?>
                <?php if (!empty($row['featured'])): ?><span class="badge">ویژه</span><?php endif; ?>
                <?php if (!empty($row['isSample'])): ?><span class="badge">نمونه</span><?php endif; ?>
              </td>
              <td class="mono small" dir="auto"><?= at_h((string) ($row['slug'] ?? '')) ?></td>
              <td><?= $rowCity !== '' ? at_h($rowCity) : '—' ?></td>
              <td><?= at_fa(count($rowProjects)) ?></td>
              <td>
                <div class="actions">
                  <a class="btn" href="/admin/developers.php?edit=<?= $rowId ?>">ویرایش</a>
                  <form class="inline-form" method="post" action="/admin/developers.php" onsubmit="return confirm('این سازنده و همهٔ پروژه‌هایش حذف شود؟')">
                    <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">
                    <input type="hidden" name="action" value="dev_delete">
                    <input type="hidden" name="id" value="<?= $rowId ?>">
                    <button class="btn btn-danger" type="submit">حذف</button>
                  </form>
                </div>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
</div>

<?php else: ?>

<div class="page-head">
  <div>
    <h1><?= $formId > 0 ? 'ویرایش سازنده' : 'سازندهٔ جدید' ?></h1>
    <p>
      <?= $formId > 0
          ? at_h($dev['name'] !== '' ? $dev['name'] : 'بدون نام')
          : 'اطلاعات عمومی را فقط از منبع منتشرشده ثبت کنید؛ فیلدهای بدون منبع خالی بماند' ?>
    </p>
  </div>
  <div class="actions">
    <a class="btn" href="/admin/developers.php">بازگشت به فهرست</a>
  </div>
</div>

<?php if ($devError !== ''): ?>
  <p class="flash err"><?= at_h($devError) ?></p>
<?php endif; ?>

<div class="card">
  <h2>اطلاعات سازنده</h2>
  <form method="post" action="/admin/developers.php">
    <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">
    <input type="hidden" name="action" value="dev_save">
    <input type="hidden" name="id" value="<?= $formId ?>">

    <div class="fields-2">
      <?php dev_field('name', 'نام سازنده *', $dev['name']); ?>
      <?php dev_field('slug', 'اسلگ نشانی صفحه (ترجیحاً لاتین)؛ خالی = نام', $dev['slug'], 'text', 'auto'); ?>
      <?php dev_field('city', 'شهر', $dev['city']); ?>
      <?php dev_field('address', 'نشانی', $dev['address']); ?>
      <?php dev_field('foundedYear', 'سال تأسیس (مثلاً ۱۳۷۴)', $dev['foundedYear']); ?>
      <?php dev_field('logo', 'نشانی تصویر لوگو', $dev['logo'], 'text', 'ltr'); ?>
      <?php dev_field('coverImage', 'نشانی تصویر کاور', $dev['coverImage'], 'text', 'ltr'); ?>
      <?php dev_field('phone', 'تلفن ۱', $dev['phone'], 'text', 'ltr'); ?>
      <?php dev_field('phone2', 'تلفن ۲', $dev['phone2'], 'text', 'ltr'); ?>
      <?php dev_field('telegram', 'تلگرام', $dev['telegram'], 'text', 'ltr'); ?>
      <?php dev_field('instagram', 'اینستاگرام', $dev['instagram'], 'text', 'ltr'); ?>
      <?php dev_field('website', 'وب‌سایت', $dev['website'], 'text', 'ltr'); ?>
      <?php dev_field('sourceLabel', 'برچسب منبع (مثلاً 618.ir)', $dev['sourceLabel']); ?>
      <?php dev_field('sourceUrl', 'نشانی منبع', $dev['sourceUrl'], 'text', 'ltr'); ?>
    </div>

    <?php dev_textarea('shortDescription', 'توضیح کوتاه (فهرست سازندگان)', $dev['shortDescription'], 2); ?>
    <?php dev_textarea('description', 'توضیح کامل (صفحهٔ سازنده)', $dev['description'], 6); ?>
    <?php dev_textarea('specialties', 'تخصص‌ها — هر مورد در خط جدا', $dev['specialties'], 3, 'هر خط یک تخصص'); ?>
    <?php dev_textarea('gallery', 'گالری تصاویر — هر نشانی در خط جدا', $dev['gallery'], 3, 'هر خط یک نشانی تصویر'); ?>

    <?php dev_check('featured', 'نمایش در بخش «سازندگان برگزیده» سایت', $dev['featured']); ?>
    <?php dev_check('isSample', 'رکورد نمونه — همیشه با برچسب «نمونه» نمایش داده می‌شود', $dev['isSample']); ?>

    <div class="actions">
      <button class="btn btn-gold" type="submit">ذخیرهٔ سازنده</button>
      <a class="btn" href="/admin/developers.php">انصراف</a>
    </div>
  </form>
</div>

<?php if ($showProjects): ?>
<div class="card" id="projects" style="margin-top:14px">
  <h2>پروژه‌ها <span class="hint"><?= at_fa(count($projects)) ?> پروژه ثبت شده</span></h2>

  <?php if (!$projects): ?>
    <p class="empty">هنوز پروژه‌ای برای این سازنده ثبت نشده است.</p>
  <?php else: ?>
    <div class="table-scroll">
      <table class="data">
        <thead>
          <tr>
            <th>#</th>
            <th>نام پروژه</th>
            <th>وضعیت</th>
            <th>محله / شهر</th>
            <th>اسلگ</th>
            <th>عملیات</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($projects as $projectRow): ?>
            <?php
              $rowProjectId = (int) ($projectRow['id'] ?? 0);
              $rowStatus = (string) ($projectRow['status'] ?? '');
              $statusLabels = dev_status_labels();
              $rowPlace = trim((string) ($projectRow['location'] ?? '') . ' ' . (string) ($projectRow['city'] ?? ''));
            ?>
            <tr>
              <td><?= at_fa($rowProjectId) ?></td>
              <td>
                <?= at_h((string) ($projectRow['name'] ?? '')) ?>
                <?php if (!empty($projectRow['isSample'])): ?><span class="badge">نمونه</span><?php endif; ?>
              </td>
              <td><span class="badge"><?= at_h($statusLabels[$rowStatus] ?? 'در حال اجرا') ?></span></td>
              <td><?= $rowPlace !== '' ? at_h($rowPlace) : '—' ?></td>
              <td class="mono small" dir="auto"><?= at_h((string) ($projectRow['slug'] ?? '')) ?></td>
              <td>
                <div class="actions">
                  <a class="btn" href="/admin/developers.php?edit=<?= $formId ?>&project=<?= $rowProjectId ?>">ویرایش</a>
                  <form class="inline-form" method="post" action="/admin/developers.php" onsubmit="return confirm('این پروژه حذف شود؟')">
                    <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">
                    <input type="hidden" name="action" value="proj_delete">
                    <input type="hidden" name="developer_id" value="<?= $formId ?>">
                    <input type="hidden" name="project_id" value="<?= $rowProjectId ?>">
                    <button class="btn btn-danger" type="submit">حذف</button>
                  </form>
                </div>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>

  <div class="hr"></div>

  <h2><?= $projectId > 0 ? 'ویرایش پروژه' : 'افزودن پروژه' ?></h2>
  <?php if ($projError !== ''): ?>
    <p class="flash err"><?= at_h($projError) ?></p>
  <?php endif; ?>

  <form method="post" action="/admin/developers.php">
    <input type="hidden" name="csrf" value="<?= at_h(admin_csrf()) ?>">
    <input type="hidden" name="action" value="proj_save">
    <input type="hidden" name="developer_id" value="<?= $formId ?>">
    <input type="hidden" name="project_id" value="<?= $projectId ?>">

    <div class="fields-2">
      <?php dev_field('p_name', 'نام پروژه *', $project['name']); ?>
      <?php dev_field('p_slug', 'اسلگ (ترجیحاً لاتین)؛ خالی = نام', $project['slug'], 'text', 'auto'); ?>
      <label class="field">
        <span>وضعیت</span>
        <select name="p_status">
          <?php foreach (dev_status_labels() as $statusKey => $statusLabel): ?>
            <option value="<?= at_h($statusKey) ?>"<?= $project['status'] === $statusKey ? ' selected' : '' ?>><?= at_h($statusLabel) ?></option>
          <?php endforeach; ?>
        </select>
      </label>
      <?php dev_field('p_city', 'شهر', $project['city']); ?>
      <?php dev_field('p_location', 'محله', $project['location']); ?>
      <?php dev_field('p_address', 'نشانی', $project['address']); ?>
      <?php dev_field('p_buildingType', 'نوع بنا', $project['buildingType']); ?>
      <?php dev_field('p_floors', 'طبقات', $project['floors']); ?>
      <?php dev_field('p_units', 'واحدها', $project['units']); ?>
      <?php dev_field('p_area', 'زیربنا (متر)', $project['area']); ?>
      <?php dev_field('p_startDate', 'شروع پروژه', $project['startDate']); ?>
      <?php dev_field('p_estimatedCompletionDate', 'پایان تخمینی', $project['estimatedCompletionDate']); ?>
      <?php dev_field('p_completionDate', 'تاریخ تکمیل', $project['completionDate']); ?>
      <?php dev_field('p_coverImage', 'نشانی تصویر کاور', $project['coverImage'], 'text', 'ltr'); ?>
      <?php dev_field('p_coverNote', 'برچسب تصویر (مثلاً تصویر از گالری سازنده)', $project['coverNote']); ?>
      <?php dev_field('p_sourceUrl', 'لینک منبع (پست رسمی سازنده)', $project['sourceUrl'], 'text', 'ltr'); ?>
      <?php dev_field('p_mapX', 'مختصات x نقشه (۰ تا ۱۰۰)', $project['mapX']); ?>
      <?php dev_field('p_mapY', 'مختصات y نقشه (۰ تا ۱۰۰)', $project['mapY']); ?>
    </div>

    <?php dev_textarea('p_description', 'توضیحات پروژه', $project['description'], 5); ?>
    <?php dev_textarea('p_gallery', 'گالری تصاویر — هر نشانی در خط جدا', $project['gallery'], 3, 'هر خط یک نشانی تصویر'); ?>
    <?php dev_check('p_isSample', 'رکورد نمونه — با برچسب «نمونه» نمایش داده می‌شود', $project['isSample']); ?>

    <div class="actions">
      <button class="btn btn-gold" type="submit"><?= $projectId > 0 ? 'ذخیرهٔ تغییرات پروژه' : 'افزودن پروژه' ?></button>
      <?php if ($projectId > 0): ?>
        <a class="btn" href="/admin/developers.php?edit=<?= $formId ?>">انصراف از ویرایش</a>
      <?php endif; ?>
    </div>
  </form>
</div>
<?php endif; ?>

<?php endif; ?>

<?php admin_foot(); ?>
