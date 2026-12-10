<?php
/**
 * Customer Enquiries Endpoint
 * - Public POST creates a new enquiry.
 * - Admin GET/PUT lists and updates status/read state.
 */

declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

$pdo = get_pdo();
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($method === 'POST') {
    $b = read_json_body();
    $fullName = trim((string)($b['fullName'] ?? ''));
    $phone = trim((string)($b['phone'] ?? ''));
    $email = trim((string)($b['email'] ?? ''));
    $service = trim((string)($b['serviceInterest'] ?? 'General Studio Enquiry'));
    $message = trim((string)($b['message'] ?? ''));

    if ($fullName === '' || $phone === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $message === '') {
        json_error('Please provide valid name, phone, email, and message.', 400);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO customer_enquiries (full_name, phone, email, service_interest, message, status, is_read)
         VALUES (?, ?, ?, ?, ?, "New", 0)'
    );
    $stmt->execute([
        substr($fullName, 0, 160),
        substr($phone, 0, 48),
        substr($email, 0, 190),
        substr($service, 0, 120),
        $message,
    ]);
    json_response(['id' => (string)$pdo->lastInsertId()], 201);
}

$admin = require_admin();

if ($method === 'GET') {
    $rows = $pdo->query('SELECT * FROM customer_enquiries ORDER BY id DESC')->fetchAll();
    $items = array_map(static fn($r) => [
        'id' => (string)$r['id'],
        'fullName' => (string)$r['full_name'],
        'phone' => (string)$r['phone'],
        'email' => (string)$r['email'],
        'serviceInterest' => (string)$r['service_interest'],
        'message' => (string)$r['message'],
        'status' => (string)$r['status'],
        'isRead' => (bool)$r['is_read'],
        'createdAt' => (string)$r['created_at'],
    ], $rows);
    json_response(['items' => $items]);
}

if ($method === 'PUT') {
    verify_csrf();
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing enquiry ID.', 400);
    }
    $b = read_json_body();
    $fields = [];
    $params = [];
    if (isset($b['status']) && in_array((string)$b['status'], ['New', 'In Progress', 'Responded', 'Archived'], true)) {
        $fields[] = 'status = ?';
        $params[] = (string)$b['status'];
    }
    if (array_key_exists('isRead', $b)) {
        $fields[] = 'is_read = ?';
        $params[] = !empty($b['isRead']) ? 1 : 0;
    }
    if (empty($fields)) {
        json_error('No valid fields to update.', 400);
    }
    $params[] = $id;
    $pdo->prepare('UPDATE customer_enquiries SET ' . implode(', ', $fields) . ' WHERE id = ?')->execute($params);
    log_admin_activity($pdo, 'Updated customer enquiry', "enquiry#$id", $admin['email']);
    json_response(['ok' => true]);
}

json_error('Method not allowed.', 405);
