<?php
/**
 * Admin Models CRUD Endpoint
 */

declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

$admin = require_admin();
$pdo = get_pdo();
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($method === 'GET') {
    $rows = $pdo->query('SELECT * FROM models ORDER BY id DESC')->fetchAll();
    $items = array_map(static fn($r) => [
        'id' => (string)$r['id'],
        'name' => (string)$r['name'],
        'slug' => (string)$r['slug'],
        'category' => (string)$r['category'],
        'categories' => json_decode((string)($r['categories_json'] ?: '[]'), true) ?: [$r['category']],
        'experience' => (string)$r['experience'],
        'height' => (string)$r['height'],
        'location' => (string)$r['location'],
        'bio' => (string)$r['bio'],
        'coverImage' => (string)$r['cover_image'],
        'gallery' => json_decode((string)($r['gallery_json'] ?: '[]'), true) ?: [$r['cover_image']],
        'isPublished' => (bool)$r['is_published'],
        'consentConfirmed' => (bool)$r['consent_confirmed'],
        'isDemo' => false,
    ], $rows);
    json_response(['items' => $items]);
}

verify_csrf();

if ($method === 'POST') {
    $b = read_json_body();
    $name = trim((string)($b['name'] ?? ''));
    $cover = trim((string)($b['coverImage'] ?? ''));
    if ($name === '' || $cover === '') {
        json_error('Model name and cover image are required.', 400);
    }
    $cat = (string)($b['category'] ?? 'Women');
    $stmt = $pdo->prepare(
        'INSERT INTO models (name, slug, category, categories_json, experience, height, location, bio, cover_image, gallery_json, is_published, consent_confirmed)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        substr($name, 0, 160),
        slugify_str((string)($b['slug'] ?? $name)),
        $cat,
        json_encode($b['categories'] ?? [$cat]),
        substr((string)($b['experience'] ?? ''), 0, 180),
        substr((string)($b['height'] ?? ''), 0, 48),
        substr((string)($b['location'] ?? 'Kolkata'), 0, 120),
        (string)($b['bio'] ?? ''),
        substr($cover, 0, 512),
        json_encode($b['gallery'] ?? [$cover]),
        !empty($b['isPublished']) ? 1 : 0,
        !empty($b['consentConfirmed']) ? 1 : 0,
    ]);
    $id = (string)$pdo->lastInsertId();
    log_admin_activity($pdo, 'Created model profile', $name, $admin['email']);
    json_response(['id' => $id], 201);
}

if ($method === 'PUT') {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing model ID.', 400);
    }
    $b = read_json_body();
    $fields = [];
    $params = [];
    $map = [
        'name' => 'name',
        'slug' => 'slug',
        'category' => 'category',
        'experience' => 'experience',
        'height' => 'height',
        'location' => 'location',
        'bio' => 'bio',
        'coverImage' => 'cover_image',
    ];
    foreach ($map as $jsonKey => $col) {
        if (array_key_exists($jsonKey, $b)) {
            $fields[] = "$col = ?";
            $params[] = (string)$b[$jsonKey];
        }
    }
    if (array_key_exists('categories', $b)) {
        $fields[] = 'categories_json = ?';
        $params[] = json_encode($b['categories']);
    }
    if (array_key_exists('gallery', $b)) {
        $fields[] = 'gallery_json = ?';
        $params[] = json_encode($b['gallery']);
    }
    if (array_key_exists('isPublished', $b)) {
        $fields[] = 'is_published = ?';
        $params[] = !empty($b['isPublished']) ? 1 : 0;
    }
    if (array_key_exists('consentConfirmed', $b)) {
        $fields[] = 'consent_confirmed = ?';
        $params[] = !empty($b['consentConfirmed']) ? 1 : 0;
    }
    if (empty($fields)) {
        json_error('No valid fields to update.', 400);
    }
    $params[] = $id;
    $pdo->prepare('UPDATE models SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
    log_admin_activity($pdo, 'Updated model profile', "model#$id", $admin['email']);
    json_response(['id' => (string)$id, 'ok' => true]);
}

if ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing model ID.', 400);
    }
    $pdo->prepare('DELETE FROM models WHERE id = ?')->execute([$id]);
    log_admin_activity($pdo, 'Deleted model profile', "model#$id", $admin['email']);
    json_response(['ok' => true]);
}

json_error('Method not allowed.', 405);
