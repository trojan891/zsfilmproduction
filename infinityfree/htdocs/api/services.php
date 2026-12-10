<?php
/**
 * Admin Services CRUD Endpoint
 */

declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

$admin = require_admin();
$pdo = get_pdo();
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($method === 'GET') {
    $rows = $pdo->query('SELECT * FROM services ORDER BY order_index ASC, id ASC')->fetchAll();
    $items = array_map(static fn($r) => [
        'id' => (string)$r['id'],
        'index' => (string)$r['service_index'],
        'title' => (string)$r['title'],
        'shortDescription' => (string)$r['short_description'],
        'details' => (string)$r['details'],
        'deliverables' => json_decode((string)($r['deliverables_json'] ?: '[]'), true) ?: [],
        'imageUrl' => (string)$r['image_url'],
        'isOptional' => (bool)$r['is_optional'],
        'isPublished' => (bool)$r['is_published'],
        'orderIndex' => (int)$r['order_index'],
    ], $rows);
    json_response(['items' => $items]);
}

verify_csrf();

if ($method === 'POST') {
    $b = read_json_body();
    $title = trim((string)($b['title'] ?? ''));
    if ($title === '') {
        json_error('Service title is required.', 400);
    }
    $stmt = $pdo->prepare(
        'INSERT INTO services (service_index, title, short_description, details, deliverables_json, image_url, is_optional, is_published, order_index)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        substr((string)($b['index'] ?? '01'), 0, 16),
        substr($title, 0, 180),
        (string)($b['shortDescription'] ?? ''),
        (string)($b['details'] ?? ''),
        json_encode($b['deliverables'] ?? []),
        substr((string)($b['imageUrl'] ?? ''), 0, 512),
        !empty($b['isOptional']) ? 1 : 0,
        !isset($b['isPublished']) || !empty($b['isPublished']) ? 1 : 0,
        (int)($b['orderIndex'] ?? 1),
    ]);
    $id = (string)$pdo->lastInsertId();
    log_admin_activity($pdo, 'Created service', $title, $admin['email']);
    json_response(['id' => $id], 201);
}

if ($method === 'PUT') {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing service ID.', 400);
    }
    $b = read_json_body();
    $stmt = $pdo->prepare(
        'UPDATE services
         SET service_index = ?, title = ?, short_description = ?, details = ?, deliverables_json = ?, image_url = ?, is_optional = ?, is_published = ?, order_index = ?
         WHERE id = ?'
    );
    $stmt->execute([
        substr((string)($b['index'] ?? '01'), 0, 16),
        substr(trim((string)($b['title'] ?? '')), 0, 180),
        (string)($b['shortDescription'] ?? ''),
        (string)($b['details'] ?? ''),
        json_encode($b['deliverables'] ?? []),
        substr((string)($b['imageUrl'] ?? ''), 0, 512),
        !empty($b['isOptional']) ? 1 : 0,
        !isset($b['isPublished']) || !empty($b['isPublished']) ? 1 : 0,
        (int)($b['orderIndex'] ?? 1),
        $id,
    ]);
    log_admin_activity($pdo, 'Updated service', "service#$id", $admin['email']);
    json_response(['id' => (string)$id, 'ok' => true]);
}

if ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing service ID.', 400);
    }
    $pdo->prepare('DELETE FROM services WHERE id = ?')->execute([$id]);
    log_admin_activity($pdo, 'Deleted service', "service#$id", $admin['email']);
    json_response(['ok' => true]);
}

json_error('Method not allowed.', 405);
