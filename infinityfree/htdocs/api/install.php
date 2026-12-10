<?php
/**
 * One-time First Administrator Account Installer.
 * Automatically refuses execution once any administrator row exists in `admins`.
 */

declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    json_error('Method not allowed.', 405);
}

$pdo = get_pdo();
$count = (int)$pdo->query('SELECT COUNT(*) FROM admins')->fetchColumn();
if ($count > 0) {
    json_error('Initial administrator setup is already completed and locked.', 403);
}

$body = read_json_body();
$email = strtolower(trim((string)($body['email'] ?? '')));
$password = (string)($body['password'] ?? '');

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_error('Please enter a valid administrator email address.', 400);
}
if (strlen($password) < 10) {
    json_error('Password must be at least 10 characters long.', 400);
}

$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $pdo->prepare('INSERT INTO admins (email, password_hash, role) VALUES (?, ?, "super_admin")');
$stmt->execute([$email, $hash]);

log_admin_activity($pdo, 'First admin account installed', $email, $email);
json_response(['ok' => true, 'email' => $email], 201);
