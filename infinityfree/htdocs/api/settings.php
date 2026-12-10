<?php
/**
 * Website & Contact Settings Endpoint (Single Source of Truth)
 */

declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

$admin = require_admin();
$pdo = get_pdo();
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($method === 'PUT' || $method === 'POST') {
    verify_csrf();
    $b = read_json_body();

    $wsStmt = $pdo->prepare(
        'UPDATE website_settings
         SET brand_name = ?, display_logo = ?, industry = ?, location_short = ?,
             rating_score = ?, rating_count = ?, hero_headline = ?, hero_subtext = ?,
             enable_optional_services = ?
         WHERE id = 1'
    );
    $wsStmt->execute([
        substr(trim((string)($b['brandName'] ?? 'ZSFilm Production')), 0, 120),
        substr(trim((string)($b['displayLogo'] ?? 'ZSFILM')), 0, 64),
        substr(trim((string)($b['seoTitle'] ?? 'ZSFilm Production — Modelling Agency & Portfolio Studio, Kolkata')), 0, 160),
        substr(trim((string)($b['seoDescription'] ?? 'Regent Park, Kolkata, West Bengal, India')), 0, 160),
        '4.8',
        200,
        substr(trim((string)($b['heroKicker'] ?? 'KOLKATA · MODELLING AGENCY & PORTFOLIO STUDIO')), 0, 200),
        (string)($b['heroTagline'] ?? ''),
        !empty($b['enableOptionalServices']) ? 1 : 0,
    ]);

    $csStmt = $pdo->prepare(
        'UPDATE contact_settings
         SET phone_number = ?, whatsapp_number = ?, whatsapp_message = ?, email = ?,
             address = ?, working_hours = ?, working_hours_note = ?,
             instagram_url = ?, facebook_url = ?, youtube_url = ?, google_maps_url = ?,
             show_floating_contact_widget = ?
         WHERE id = 1'
    );
    $csStmt->execute([
        substr(trim((string)($b['phoneNumber'] ?? '+91 8910459607')), 0, 48),
        substr(trim((string)($b['whatsappNumber'] ?? '+91 8910459607')), 0, 48),
        (string)($b['whatsappMessage'] ?? ''),
        substr(trim((string)($b['email'] ?? 'zsfilmproduction@gmail.com')), 0, 190),
        substr(trim((string)($b['address'] ?? '')), 0, 255),
        substr(trim((string)($b['workingHours'] ?? '')), 0, 160),
        substr(trim((string)($b['workingHoursNote'] ?? '')), 0, 160),
        substr(trim((string)($b['instagramUrl'] ?? '')), 0, 255),
        substr(trim((string)($b['facebookUrl'] ?? '')), 0, 255),
        substr(trim((string)($b['youtubeUrl'] ?? '')), 0, 255),
        substr(trim((string)($b['googleMapsUrl'] ?? '')), 0, 512),
        !isset($b['showFloatingContactWidget']) || !empty($b['showFloatingContactWidget']) ? 1 : 0,
    ]);

    log_admin_activity($pdo, 'Updated website & contact settings', 'Global Settings', $admin['email']);
    json_response(['ok' => true]);
}

json_error('Method not allowed.', 405);
