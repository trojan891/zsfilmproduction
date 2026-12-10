<?php
/**
 * Admin Reviews & Testimonials CRUD Endpoint
 */

declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

$admin = require_admin();
$pdo = get_pdo();
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($method === 'GET') {
    $rows = $pdo->query('SELECT * FROM reviews ORDER BY order_index ASC, id DESC')->fetchAll();
    $items = array_map(static fn($r) => [
        'id' => (string)$r['id'],
        'author' => (string)$r['author'],
        'date' => (string)$r['date_label'],
        'summary' => (string)$r['summary'],
        'rating' => (int)$r['rating'],
        'isPublished' => (bool)$r['is_published'],
        'orderIndex' => (int)$r['order_index'],
    ], $rows);
    json_response(['items' => $items]);
}

verify_csrf();

if ($method === 'POST') {
    $b = read_json_body();
    $author = trim((string)($b['author'] ?? ''));
    $summary = trim((string)($b['summary'] ?? ''));
    if ($author === '' || $summary === '') {
        json_error('Author and summary are required.', 400);
    }
    $rating = max(1, min(5, (int)($b['rating'] ?? 5)));
    $stmt = $pdo->prepare(
        'INSERT INTO reviews (author, date_label, summary, rating, is_published, order_index)
         VALUES (?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        substr($author, 0, 120),
        substr((string)($b['date'] ?? '2025'), 0, 64),
        $summary,
        $rating,
        !isset($b['isPublished']) || !empty($b['isPublished']) ? 1 : 0,
        (int)($b['orderIndex'] ?? 1),
    ]);
    $id = (string)$pdo->lastInsertId();
    log_admin_activity($pdo, 'Added review summary', $author, $admin['email']);
    json_response(['id' => $id], 201);
}

if ($method === 'PUT') {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing review ID.', 400);
    }
    $b = read_json_body();
    $rating = max(1, min(5, (int)($b['rating'] ?? 5)));
    $stmt = $pdo->prepare(
        'UPDATE reviews SET author = ?, date_label = ?, summary = ?, rating = ?, is_published = ?, order_index = ? WHERE id = ?'
    );
    $stmt->execute([
        substr(trim((string)($b['author'] ?? '')), 0, 120),
        substr((string)($b['date'] ?? '2025'), 0, 64),
        (string)($b['summary'] ?? ''),
        $rating,
        !isset($b['isPublished']) || !empty($b['isPublished']) ? 1 : 0,
        (int)($b['orderIndex'] ?? 1),
        $id,
    ]);
    json_response(['id' => (string)$id, 'ok' => true]);
}

if ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing review ID.', 400);
    }
    $pdo->prepare('DELETE FROM reviews WHERE id = ?')->execute([$id]);
    json_response(['ok' => true]);
}

json_error('Method not allowed.', 405);
