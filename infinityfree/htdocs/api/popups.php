<?php
/**
 * Promotional Offers & Popups Endpoint
 * - Public POST ?action=track increments impression / click / dismiss safely.
 * - Admin GET/POST/PUT/DELETE manages campaigns & IST schedules.
 */

declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

$pdo = get_pdo();
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$action = (string)($_GET['action'] ?? '');

// Public analytics tracking endpoint
if ($action === 'track' && $method === 'POST') {
    $b = read_json_body();
    $id = (int)($b['id'] ?? 0);
    $event = (string)($b['event'] ?? '');
    if ($id <= 0 || !in_array($event, ['impression', 'click', 'dismiss'], true)) {
        json_error('Invalid popup analytics payload.', 400);
    }

    $col = $event === 'impression' ? 'impressions' : ($event === 'click' ? 'cta_clicks' : 'dismissals');
    $stmt = $pdo->prepare(
        "INSERT INTO popup_analytics (popup_id, $col) VALUES (?, 1)
         ON DUPLICATE KEY UPDATE $col = $col + 1"
    );
    $stmt->execute([$id]);
    json_response(['ok' => true]);
}

$admin = require_admin();

if ($method === 'GET') {
    $rows = $pdo->query(
        'SELECT p.*, COALESCE(a.impressions, 0) AS impressions, COALESCE(a.cta_clicks, 0) AS cta_clicks, COALESCE(a.dismissals, 0) AS dismissals
         FROM offers_popups p
         LEFT JOIN popup_analytics a ON a.popup_id = p.id
         ORDER BY p.priority ASC, p.id DESC'
    )->fetchAll();
    $items = array_map(static fn($r) => [
        'id' => (string)$r['id'],
        'name' => (string)$r['name'],
        'templateId' => (string)$r['template_id'],
        'status' => (string)$r['status'],
        'enabled' => (bool)$r['enabled'],
        'badge' => (string)$r['badge'],
        'title' => (string)$r['title'],
        'subtitle' => (string)$r['subtitle'],
        'description' => (string)$r['description'],
        'discountLabel' => (string)$r['discount_label'],
        'promoCode' => (string)$r['promo_code'],
        'ctaLabel' => (string)$r['cta_label'],
        'ctaUrl' => (string)$r['cta_url'],
        'secondaryCtaLabel' => (string)$r['secondary_cta_label'],
        'secondaryCtaUrl' => (string)$r['secondary_cta_url'],
        'imageUrl' => (string)$r['image_url'],
        'showCountdown' => (bool)$r['show_countdown'],
        'startAtIst' => (string)$r['start_at_ist'],
        'endAtIst' => (string)$r['end_at_ist'],
        'timezone' => 'Asia/Kolkata',
        'triggerType' => (string)$r['trigger_type'],
        'delaySeconds' => (int)$r['delay_seconds'],
        'scrollPercent' => (int)$r['scroll_percent'],
        'frequency' => (string)$r['frequency'],
        'targetPages' => json_decode((string)($r['target_pages_json'] ?: '["all"]'), true) ?: ['all'],
        'deviceTarget' => (string)$r['device_target'],
        'priority' => (int)$r['priority'],
        'dimension' => (string)$r['dimension'],
        'animation' => (string)$r['animation'],
        'overlayOpacity' => (int)$r['overlay_opacity'],
        'closeOnOverlay' => (bool)$r['close_on_overlay'],
        'closeOnEsc' => (bool)$r['close_on_esc'],
        'impressions' => (int)$r['impressions'],
        'ctaClicks' => (int)$r['cta_clicks'],
        'dismissals' => (int)$r['dismissals'],
    ], $rows);
    json_response(['items' => $items]);
}

verify_csrf();

function validate_popup_schedule_ist(string $start, string $end): void
{
    if ($start !== '' && $end !== '') {
        $tz = new DateTimeZone('Asia/Kolkata');
        $s = DateTimeImmutable::createFromFormat('Y-m-d\TH:i', $start, $tz);
        $e = DateTimeImmutable::createFromFormat('Y-m-d\TH:i', $end, $tz);
        if ($s && $e && $e <= $s) {
            json_error('End date & time (IST) must be later than Start date & time.', 400);
        }
    }
}

if ($method === 'POST' || $method === 'PUT') {
    $b = read_json_body();
    $name = trim((string)($b['name'] ?? ''));
    $title = trim((string)($b['title'] ?? ''));
    if ($name === '' || $title === '') {
        json_error('Popup campaign name and title are required.', 400);
    }
    $startIst = trim((string)($b['startAtIst'] ?? ''));
    $endIst = trim((string)($b['endAtIst'] ?? ''));
    validate_popup_schedule_ist($startIst, $endIst);

    $allowedStatus = ['Draft', 'Scheduled', 'Active', 'Expired', 'Disabled'];
    $status = in_array((string)($b['status'] ?? 'Draft'), $allowedStatus, true) ? (string)$b['status'] : 'Draft';

    $values = [
        substr($name, 0, 180),
        substr((string)($b['templateId'] ?? 'luxury-editorial-split'), 0, 64),
        $status,
        !empty($b['enabled']) ? 1 : 0,
        substr((string)($b['badge'] ?? ''), 0, 120),
        substr($title, 0, 200),
        substr((string)($b['subtitle'] ?? ''), 0, 240),
        (string)($b['description'] ?? ''),
        substr((string)($b['discountLabel'] ?? ''), 0, 120),
        substr((string)($b['promoCode'] ?? ''), 0, 64),
        substr((string)($b['ctaLabel'] ?? 'Book Now'), 0, 80),
        substr((string)($b['ctaUrl'] ?? '/contact'), 0, 512),
        substr((string)($b['secondaryCtaLabel'] ?? ''), 0, 80),
        substr((string)($b['secondaryCtaUrl'] ?? ''), 0, 512),
        substr((string)($b['imageUrl'] ?? ''), 0, 512),
        !empty($b['showCountdown']) ? 1 : 0,
        $startIst,
        $endIst,
        substr((string)($b['triggerType'] ?? 'delay'), 0, 32),
        max(0, (int)($b['delaySeconds'] ?? 5)),
        max(5, min(100, (int)($b['scrollPercent'] ?? 40))),
        substr((string)($b['frequency'] ?? 'once_session'), 0, 32),
        json_encode($b['targetPages'] ?? ['all']),
        in_array((string)($b['deviceTarget'] ?? 'all'), ['all', 'desktop', 'mobile'], true) ? (string)$b['deviceTarget'] : 'all',
        (int)($b['priority'] ?? 10),
        substr((string)($b['dimension'] ?? 'standard'), 0, 32),
        substr((string)($b['animation'] ?? 'fade'), 0, 32),
        max(20, min(95, (int)($b['overlayOpacity'] ?? 75))),
        !isset($b['closeOnOverlay']) || !empty($b['closeOnOverlay']) ? 1 : 0,
        !isset($b['closeOnEsc']) || !empty($b['closeOnEsc']) ? 1 : 0,
    ];

    if ($method === 'POST') {
        $stmt = $pdo->prepare(
            'INSERT INTO offers_popups (
                name, template_id, status, enabled, badge, title, subtitle, description,
                discount_label, promo_code, cta_label, cta_url, secondary_cta_label, secondary_cta_url,
                image_url, show_countdown, start_at_ist, end_at_ist, trigger_type, delay_seconds,
                scroll_percent, frequency, target_pages_json, device_target, priority,
                dimension, animation, overlay_opacity, close_on_overlay, close_on_esc
             ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
        );
        $stmt->execute($values);
        $id = (int)$pdo->lastInsertId();
        $pdo->prepare('INSERT IGNORE INTO popup_analytics (popup_id) VALUES (?)')->execute([$id]);
        log_admin_activity($pdo, 'Created popup campaign', $name, $admin['email']);
        json_response(['id' => (string)$id], 201);
    }

    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing popup ID.', 400);
    }
    $values[] = $id;
    $stmt = $pdo->prepare(
        'UPDATE offers_popups SET
            name=?, template_id=?, status=?, enabled=?, badge=?, title=?, subtitle=?, description=?,
            discount_label=?, promo_code=?, cta_label=?, cta_url=?, secondary_cta_label=?, secondary_cta_url=?,
            image_url=?, show_countdown=?, start_at_ist=?, end_at_ist=?, trigger_type=?, delay_seconds=?,
            scroll_percent=?, frequency=?, target_pages_json=?, device_target=?, priority=?,
            dimension=?, animation=?, overlay_opacity=?, close_on_overlay=?, close_on_esc=?
         WHERE id = ?'
    );
    $stmt->execute($values);
    log_admin_activity($pdo, 'Updated popup campaign', $name, $admin['email']);
    json_response(['id' => (string)$id, 'ok' => true]);
}

if ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing popup ID.', 400);
    }
    $pdo->prepare('DELETE FROM offers_popups WHERE id = ?')->execute([$id]);
    log_admin_activity($pdo, 'Deleted popup campaign', "popup#$id", $admin['email']);
    json_response(['ok' => true]);
}

json_error('Method not allowed.', 405);
