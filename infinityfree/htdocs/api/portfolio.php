<?php
/**
 * Admin Portfolio CRUD Endpoint
 */

declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

$admin = require_admin();
$pdo = get_pdo();
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($method === 'GET') {
    $rows = $pdo->query('SELECT * FROM portfolio_images ORDER BY order_index ASC, id DESC')->fetchAll();
    $items = array_map(static fn($r) => [
        'id' => (string)$r['id'],
        'title' => (string)$r['title'],
        'category' => (string)$r['category'],
        'imageUrl' => (string)$r['image_url'],
        'caption' => (string)$r['caption'],
        'credits' => (string)$r['credits'],
        'isPublished' => (bool)$r['is_published'],
        'orderIndex' => (int)$r['order_index'],
        'isDemo' => false,
    ], $rows);
    json_response(['items' => $items]);
}

verify_csrf();

if ($method === 'POST') {
    $b = read_json_body();
    $title = trim((string)($b['title'] ?? ''));
    $imageUrl = trim((string)($b['imageUrl'] ?? ''));
    if ($title === '' || $imageUrl === '') {
        json_error('Title and image URL are required.', 400);
    }
    $stmt = $pdo->prepare(
        'INSERT INTO portfolio_images (title, category, image_url, caption, credits, is_published, order_index)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        substr($title, 0, 180),
        substr((string)($b['category'] ?? 'Editorial'), 0, 48),
        substr($imageUrl, 0, 512),
        (string)($b['caption'] ?? ''),
        substr((string)($b['credits'] ?? 'ZSFilm Production Studio'), 0, 200),
        !empty($b['isPublished']) ? 1 : 0,
        (int)($b['orderIndex'] ?? 1),
    ]);
    $id = (string)$pdo->lastInsertId();
    log_admin_activity($pdo, 'Added portfolio frame', $title, $admin['email']);
    json_response(['id' => $id], 201);
}

if ($method === 'PUT') {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing portfolio ID.', 400);
    }
    $b = read_json_body();
    $fields = [];
    $params = [];
    foreach (['title' => 'title', 'category' => 'category', 'imageUrl' => 'image_url', 'caption' => 'caption', 'credits' => 'credits'] as $k => $col) {
        if (array_key_exists($k, $b)) {
            $fields[] = "$col = ?";
            $params[] = (string)$b[$k];
        }
    }
    if (array_key_exists('isPublished', $b)) {
        $fields[] = 'is_published = ?';
        $params[] = !empty($b['isPublished']) ? 1 : 0;
    }
    if (array_key_exists('orderIndex', $b)) {
        $fields[] = 'order_index = ?';
        $params[] = (int)$b['orderIndex'];
    }
    if (empty($fields)) {
        json_error('No fields to update.', 400);
    }
    $params[] = $id;
    $pdo->prepare('UPDATE portfolio_images SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
    json_response(['id' => (string)$id, 'ok' => true]);
}

if ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing portfolio ID.', 400);
    }
    $pdo->prepare('DELETE FROM portfolio_images WHERE id = ?')->execute([$id]);
    log_admin_activity($pdo, 'Deleted portfolio frame', "portfolio#$id", $admin['email']);
    json_response(['ok' => true]);
}

json_error('Method not allowed.', 405);
