<?php
/**
 * ZSFilm Production — Shared PHP 8 PDO Bootstrap, Auth, CSRF & Upload Security
 */

declare(strict_types=1);

if (basename(__FILE__) === basename($_SERVER['SCRIPT_FILENAME'] ?? '')) {
    http_response_code(403);
    exit('Forbidden');
}

// Load configuration (supports htdocs/api/config.php or parent directory config.php)
$configPaths = [
    __DIR__ . '/config.php',
    dirname(__DIR__, 2) . '/config.php',
];
$config = null;
foreach ($configPaths as $path) {
    if (is_file($path)) {
        $config = require $path;
        break;
    }
}

if (!is_array($config)) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Server configuration file (api/config.php) not found. Copy config.example.php and configure MySQL credentials.']);
    exit;
}

date_default_timezone_set($config['timezone'] ?? 'Asia/Kolkata');

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

// Hardened PHP session cookie settings
$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

session_name($config['session_name'] ?? 'ZSFILM_ADMIN_SID');
session_set_cookie_params([
    'lifetime' => (int)($config['session_lifetime'] ?? 14400),
    'path' => '/',
    'httponly' => true,
    'secure' => ($config['secure_cookies'] ?? true) && $isHttps,
    'samesite' => 'Lax',
]);
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

function get_pdo(): PDO
{
    static $pdo = null;
    global $config;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
        $config['db_host'],
        (int)($config['db_port'] ?? 3306),
        $config['db_name']
    );
    try {
        $pdo = new PDO($dsn, (string)$config['db_user'], (string)$config['db_pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        $pdo->exec("SET time_zone = '+05:30'");
    } catch (Throwable $e) {
        json_error('Database connection failed. Verify MySQL credentials in api/config.php.', 500);
    }
    return $pdo;
}

function json_response(array $payload, int $status = 200): never
{
    http_response_code($status);
    $payload['csrfToken'] = $_SESSION['csrf_token'] ?? '';
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function json_error(string $message, int $status = 400): never
{
    http_response_code($status);
    echo json_encode([
        'error' => $message,
        'csrfToken' => $_SESSION['csrf_token'] ?? '',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function require_admin(): array
{
    if (empty($_SESSION['admin_id']) || empty($_SESSION['admin_email'])) {
        json_error('Unauthorized administrator session.', 401);
    }
    return [
        'id' => (int)$_SESSION['admin_id'],
        'email' => (string)$_SESSION['admin_email'],
    ];
}

function verify_csrf(): void
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if (in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
        return;
    }
    $header = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $expected = $_SESSION['csrf_token'] ?? '';
    if (!$expected || !$header || !hash_equals($expected, $header)) {
        json_error('Invalid or expired security token (CSRF). Refresh the page and retry.', 403);
    }
}

function log_admin_activity(PDO $pdo, string $action, string $target, string $actorEmail): void
{
    try {
        $ip = substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 64);
        $stmt = $pdo->prepare(
            'INSERT INTO admin_activity_logs (action, target, actor_email, ip_address) VALUES (?, ?, ?, ?)'
        );
        $stmt->execute([substr($action, 0, 160), substr($target, 0, 200), substr($actorEmail, 0, 190), $ip]);
    } catch (Throwable) {
        // Non-fatal logging guard
    }
}

function slugify_str(string $input): string
{
    $slug = strtolower(trim($input));
    $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';
    return trim($slug, '-') ?: 'item';
}

/**
 * Validates and safely saves an uploaded JPG/JPEG/PNG/WebP image using MIME check,
 * getimagesize() verification, randomized safe filename, and optional GD re-encoding.
 */
function save_validated_image(array $file, string $targetDir, string $publicPrefix, int $maxBytes = 5242880): array
{
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        json_error('File upload failed or exceeded server limit.', 400);
    }
    $size = (int)($file['size'] ?? 0);
    if ($size <= 0 || $size > $maxBytes) {
        json_error('Image exceeds maximum allowed size (5 MB).', 400);
    }

    $tmp = (string)($file['tmp_name'] ?? '');
    if (!is_uploaded_file($tmp)) {
        json_error('Invalid uploaded file source.', 400);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = (string)$finfo->file($tmp);
    $allowed = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];
    if (!isset($allowed[$mime])) {
        json_error('Unsupported file format. Only JPG, JPEG, PNG, and WebP images are permitted.', 400);
    }

    $dims = @getimagesize($tmp);
    if (!is_array($dims) || $dims[0] < 1 || $dims[1] < 1) {
        json_error('Uploaded file is not a valid image.', 400);
    }

    if (!is_dir($targetDir) && !@mkdir($targetDir, 0755, true)) {
        json_error('Unable to create uploads directory on server.', 500);
    }

    $ext = $allowed[$mime];
    $safeName = date('Ymd_His') . '_' . bin2hex(random_bytes(8)) . '.' . $ext;
    $destPath = rtrim($targetDir, '/') . '/' . basename($safeName);

    // Re-encode via GD if available to strip embedded scripts/EXIF metadata
    $savedViaGd = false;
    if (function_exists('imagecreatefromjpeg') && $mime === 'image/jpeg') {
        $img = @imagecreatefromjpeg($tmp);
        if ($img) {
            $savedViaGd = @imagejpeg($img, $destPath, 86);
            imagedestroy($img);
        }
    } elseif (function_exists('imagecreatefrompng') && $mime === 'image/png') {
        $img = @imagecreatefrompng($tmp);
        if ($img) {
            imagesavealpha($img, true);
            $savedViaGd = @imagepng($img, $destPath, 7);
            imagedestroy($img);
        }
    } elseif (function_exists('imagecreatefromwebp') && $mime === 'image/webp') {
        $img = @imagecreatefromwebp($tmp);
        if ($img) {
            $savedViaGd = @imagewebp($img, $destPath, 85);
            imagedestroy($img);
        }
    }

    if (!$savedViaGd && !@move_uploaded_file($tmp, $destPath)) {
        json_error('Unable to persist uploaded image to disk.', 500);
    }

    $finalSize = @filesize($destPath) ?: $size;
    return [
        'filename' => $safeName,
        'path' => $destPath,
        'url' => rtrim($publicPrefix, '/') . '/' . $safeName,
        'mimeType' => $mime,
        'sizeBytes' => (int)$finalSize,
        'width' => (int)$dims[0],
        'height' => (int)$dims[1],
    ];
}
