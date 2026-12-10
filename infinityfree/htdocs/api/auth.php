<?php
/**
 * Admin Authentication, Password Update & Activity Logs Endpoint
 */

declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

$pdo = get_pdo();
$action = (string)($_GET['action'] ?? 'me');
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($action === 'me') {
    $count = (int)$pdo->query('SELECT COUNT(*) FROM admins')->fetchColumn();
    $authenticated = !empty($_SESSION['admin_id']) && !empty($_SESSION['admin_email']);
    json_response([
        'authenticated' => $authenticated,
        'needsInstall' => $count === 0,
        'admin' => $authenticated ? [
            'id' => (int)$_SESSION['admin_id'],
            'email' => (string)$_SESSION['admin_email'],
        ] : null,
    ]);
}

if ($action === 'login' && $method === 'POST') {
    $body = read_json_body();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');

    if ($email === '' || $password === '') {
        json_error('Email and password are required.', 400);
    }

    $stmt = $pdo->prepare('SELECT * FROM admins WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $admin = $stmt->fetch();

    if (!$admin) {
        json_error('Invalid email or password.', 401);
    }

    // Brute-force lockout check (5 failed attempts -> 15 min cooldown)
    if (!empty($admin['locked_until']) && strtotime((string)$admin['locked_until']) > time()) {
        json_error('Too many failed sign-in attempts. Please wait 15 minutes and try again.', 429);
    }

    if (!password_verify($password, (string)$admin['password_hash'])) {
        $attempts = (int)$admin['failed_attempts'] + 1;
        $lockedUntil = $attempts >= 5 ? date('Y-m-d H:i:s', time() + 900) : null;
        $upd = $pdo->prepare('UPDATE admins SET failed_attempts = ?, locked_until = ? WHERE id = ?');
        $upd->execute([$attempts, $lockedUntil, (int)$admin['id']]);
        json_error('Invalid email or password.', 401);
    }

    $upd = $pdo->prepare('UPDATE admins SET failed_attempts = 0, locked_until = NULL, last_login_at = NOW() WHERE id = ?');
    $upd->execute([(int)$admin['id']]);

    session_regenerate_id(true);
    $_SESSION['admin_id'] = (int)$admin['id'];
    $_SESSION['admin_email'] = (string)$admin['email'];
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

    log_admin_activity($pdo, 'Admin login', 'Dashboard session', (string)$admin['email']);
    json_response([
        'ok' => true,
        'admin' => ['id' => (int)$admin['id'], 'email' => (string)$admin['email']],
    ]);
}

if ($action === 'logout' && $method === 'POST') {
    $email = (string)($_SESSION['admin_email'] ?? '');
    if ($email !== '') {
        log_admin_activity($pdo, 'Admin logout', 'Dashboard session', $email);
    }
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
    json_response(['ok' => true]);
}

if ($action === 'change_password' && $method === 'POST') {
    $admin = require_admin();
    verify_csrf();
    $body = read_json_body();
    $current = (string)($body['currentPassword'] ?? '');
    $next = (string)($body['newPassword'] ?? '');

    if (strlen($next) < 10) {
        json_error('New password must be at least 10 characters.', 400);
    }

    $stmt = $pdo->prepare('SELECT password_hash FROM admins WHERE id = ? LIMIT 1');
    $stmt->execute([$admin['id']]);
    $row = $stmt->fetch();
    if (!$row || !password_verify($current, (string)$row['password_hash'])) {
        json_error('Current password is incorrect.', 400);
    }

    $hash = password_hash($next, PASSWORD_DEFAULT);
    $upd = $pdo->prepare('UPDATE admins SET password_hash = ? WHERE id = ?');
    $upd->execute([$hash, $admin['id']]);

    log_admin_activity($pdo, 'Admin password changed', $admin['email'], $admin['email']);
    json_response(['ok' => true]);
}

if ($action === 'logs' && $method === 'GET') {
    require_admin();
    $rows = $pdo->query('SELECT id, action, target, actor_email, created_at FROM admin_activity_logs ORDER BY id DESC LIMIT 40')->fetchAll();
    $items = array_map(static fn($r) => [
        'id' => (string)$r['id'],
        'action' => (string)$r['action'],
        'target' => (string)$r['target'],
        'actorEmail' => (string)$r['actor_email'],
        'createdAt' => (string)$r['created_at'],
    ], $rows);
    json_response(['items' => $items]);
}

json_error('Unsupported auth action.', 400);
