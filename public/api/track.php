<?php
/**
 * دریافت رویدادهای آنالیز از سایت (pageview و کلیک دکمه‌ها).
 * بدون کوکی؛ بازدیدکننده با هش روزانهٔ IP + User-Agent شناخته می‌شود.
 */
declare(strict_types=1);

define('AT_API', true);
require __DIR__ . '/lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    at_json(405, ['ok' => false, 'error' => 'method']);
}

$ua = at_ua();
if (at_is_bot($ua)) {
    at_json(200, ['ok' => true, 'skip' => true]);
}

$raw = file_get_contents('php://input');
if ($raw === false || strlen($raw) > 4096) {
    at_json(413, ['ok' => false, 'error' => 'payload']);
}

$data = json_decode($raw, true);
if (!is_array($data)) {
    at_json(400, ['ok' => false, 'error' => 'json']);
}

$type = isset($data['t']) ? (string) $data['t'] : '';
$page = at_page_path($data['p'] ?? '/');
$referrer = '';

$meta = '';
if ($type === 'event') {
    $name = isset($data['e']) ? (string) $data['e'] : '';
    if (!in_array($name, at_event_names(), true)) {
        at_json(422, ['ok' => false, 'error' => 'event']);
    }
    $allowedMeta = ['step', 'placement', 'hood', 'area', 'source', 'method', 'tool'];
    $clean = [];
    if (isset($data['m']) && is_array($data['m'])) {
        foreach ($allowedMeta as $key) {
            if (!array_key_exists($key, $data['m'])) {
                continue;
            }
            $value = $data['m'][$key];
            if (is_bool($value)) {
                $value = $value ? 1 : 0;
            }
            if (!is_scalar($value)) {
                continue;
            }
            $clean[$key] = at_clean_text($value, 80);
        }
    }
    if ($clean) {
        $meta = (string) json_encode($clean, JSON_UNESCAPED_UNICODE);
    }
} elseif ($type === 'view') {
    $name = 'pageview';
    $referrer = at_referrer($data['r'] ?? '');
    $query = at_clean_text($data['q'] ?? '', 240);
    $utm = [];
    if ($query !== '') {
        parse_str(ltrim($query, '?'), $params);
        foreach (['utm_source', 'utm_medium', 'utm_campaign'] as $key) {
            if (isset($params[$key]) && is_scalar($params[$key])) {
                $utm[str_replace('utm_', '', $key)] = at_clean_text($params[$key], 60);
            }
        }
    }
    if ($utm) {
        $meta = (string) json_encode($utm, JSON_UNESCAPED_UNICODE);
    }
} else {
    at_json(422, ['ok' => false, 'error' => 'type']);
}

try {
    $db = at_db();
    $day = at_day();
    $visitor = at_visitor_hash($day);
    $now = time();
    $ts = gmdate('Y-m-d H:i:s', $now);

    $limit = $db->prepare('SELECT COUNT(*) FROM events WHERE visitor = ? AND ts > ?');
    $limit->execute([$visitor, gmdate('Y-m-d H:i:s', $now - 60)]);
    if ((int) $limit->fetchColumn() >= 80) {
        at_json(429, ['ok' => false, 'error' => 'rate']);
    }

    $db->prepare(
        'INSERT INTO events (ts, day, name, page, referrer, visitor, device, browser, meta)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )->execute([
        $ts,
        $day,
        $name,
        $page,
        $referrer,
        $visitor,
        at_device($ua),
        at_browser($ua),
        $meta,
    ]);
} catch (Throwable $error) {
    at_json(500, ['ok' => false, 'error' => 'storage']);
}

at_prune();
at_json(200, ['ok' => true]);
