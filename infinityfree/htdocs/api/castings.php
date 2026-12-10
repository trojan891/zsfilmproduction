<?php
/**
 * Admin Casting Calls CRUD Endpoint
 */

declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

$admin = require_admin();
$pdo = get_pdo();
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($method === 'GET') {
    $rows = $pdo->query('SELECT * FROM casting_calls ORDER BY id DESC')->fetchAll();
    $items = array_map(static fn($r) => [
        'id' => (string)$r['id'],
        'title' => (string)$r['title'],
        'category' => (string)$r['category'],
        'description' => (string)$r['description'],
        'requirements' => (string)$r['requirements'],
        'location' => (string)$r['location'],
        'deadline' => (string)$r['deadline'],
        'status' => (string)$r['status'],
    ], $rows);
    json_response(['items' => $items]);
}

verify_csrf();

if ($method === 'POST') {
    $b = read_json_body();
    $title = trim((string)($b['title'] ?? ''));
    $desc = trim((string)($b['description'] ?? ''));
    if ($title === '' || $desc === '') {
        json_error('Title and description are required.', 400);
    }
    $status = (($b['status'] ?? 'Open') === 'Closed') ? 'Closed' : 'Open';
    $stmt = $pdo->prepare(
        'INSERT INTO casting_calls (title, category, description, requirements, location, deadline, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        substr($title, 0, 180),
        substr((string)($b['category'] ?? 'Editorial'), 0, 80),
        $desc,
        (string)($b['requirements'] ?? ''),
        substr((string)($b['location'] ?? 'Regent Park, Kolkata'), 0, 160),
        substr((string)($b['deadline'] ?? ''), 0, 80),
        $status,
    ]);
    $id = (string)$pdo->lastInsertId();
    log_admin_activity($pdo, 'Published casting call', $title, $admin['email']);
    json_response(['id' => $id], 201);
}

if ($method === 'PUT') {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing casting ID.', 400);
    }
    $b = read_json_body();
    $fields = [];
    $params = [];
    foreach (['title' => 'title', 'category' => 'category', 'description' => 'description', 'requirements' => 'requirements', 'location' => 'location', 'deadline' => 'deadline'] as $k => $col) {
        if (array_key_exists($k, $b)) {
            $fields[] = "$col = ?";
            $params[] = (string)$b[$k];
        }
    }
    if (array_key_exists('status', $b)) {
        $fields[] = 'status = ?';
        $params[] = ($b['status'] === 'Closed') ? 'Closed' : 'Open';
    }
    if (empty($fields)) {
        json_error('No fields to update.', 400);
    }
    $params[] = $id;
    $pdo->prepare('UPDATE casting_calls SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
    json_response(['id' => (string)$id, 'ok' => true]);
}

if ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing casting ID.', 400);
    }
    $pdo->prepare('DELETE FROM casting_calls WHERE id = ?')->execute([$id]);
    log_admin_activity($pdo, 'Deleted casting call', "casting#$id", $admin['email']);
    json_response(['ok' => true]);
}

json_error('Method not allowed.', 405);
