<?php
/**
 * Central Media Library Endpoint (Upload, List, Rename/Update, Delete)
 */

declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

$admin = require_admin();
$pdo = get_pdo();
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

$uploadDir = dirname(__DIR__) . '/uploads/media';
$publicPrefix = './uploads/media';

if ($method === 'GET') {
    $rows = $pdo->query('SELECT * FROM media_files ORDER BY id DESC')->fetchAll();
    $items = array_map(static fn($r) => [
        'id' => (string)$r['id'],
        'name' => (string)$r['name'],
        'category' => (string)$r['category'],
        'url' => (string)$r['url'],
        'mimeType' => (string)$r['mime_type'],
        'sizeBytes' => (int)$r['size_bytes'],
        'width' => (int)$r['width'],
        'height' => (int)$r['height'],
        'alt' => (string)$r['alt_text'],
        'createdAt' => (string)$r['created_at'],
    ], $rows);
    json_response(['items' => $items]);
}

verify_csrf();

if ($method === 'POST') {
    if (empty($_FILES['file'])) {
        json_error('No image file uploaded.', 400);
    }
    $saved = save_validated_image($_FILES['file'], $uploadDir, $publicPrefix, (int)($config['max_upload_bytes'] ?? 5242880));
    $name = trim((string)($_POST['name'] ?? $saved['filename']));
    $category = trim((string)($_POST['category'] ?? 'Other'));
    $alt = trim((string)($_POST['alt'] ?? $name));

    $stmt = $pdo->prepare(
        'INSERT INTO media_files (name, category, url, storage_path, mime_type, size_bytes, width, height, alt_text)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        substr($name, 0, 200),
        substr($category, 0, 64),
        $saved['url'],
        $saved['filename'],
        $saved['mimeType'],
        $saved['sizeBytes'],
        $saved['width'],
        $saved['height'],
        substr($alt, 0, 255),
    ]);
    $id = (string)$pdo->lastInsertId();
    log_admin_activity($pdo, 'Uploaded media file', $name, $admin['email']);

    json_response([
        'item' => [
            'id' => $id,
            'name' => $name,
            'category' => $category,
            'url' => $saved['url'],
            'mimeType' => $saved['mimeType'],
            'sizeBytes' => $saved['sizeBytes'],
            'width' => $saved['width'],
            'height' => $saved['height'],
            'alt' => $alt,
        ],
    ], 201);
}

if ($method === 'PUT') {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing media file ID.', 400);
    }
    $body = read_json_body();
    $fields = [];
    $params = [];

    if (isset($body['name'])) {
        $fields[] = 'name = ?';
        $params[] = substr(trim((string)$body['name']), 0, 200);
    }
    if (isset($body['category'])) {
        $fields[] = 'category = ?';
        $params[] = substr(trim((string)$body['category']), 0, 64);
    }
    if (isset($body['alt'])) {
        $fields[] = 'alt_text = ?';
        $params[] = substr(trim((string)$body['alt']), 0, 255);
    }
    if (isset($body['url']) && str_starts_with((string)$body['url'], 'data:image/')) {
        // Optional base64 replacement image from admin replace flow
        $parts = explode(',', (string)$body['url'], 2);
        $rawBytes = isset($parts[1]) ? base64_decode($parts[1], true) : false;
        if ($rawBytes !== false && strlen($rawBytes) <= (int)($config['max_upload_bytes'] ?? 5242880)) {
            $tmpFile = tempnam(sys_get_temp_dir(), 'zsf_');
            if ($tmpFile !== false) {
                file_put_contents($tmpFile, $rawBytes);
                $finfo = new finfo(FILEINFO_MIME_TYPE);
                $mime = (string)$finfo->file($tmpFile);
                $map = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
                if (isset($map[$mime])) {
                    if (!is_dir($uploadDir)) {
                        @mkdir($uploadDir, 0755, true);
                    }
                    $newFile = date('Ymd_His') . '_' . bin2hex(random_bytes(8)) . '.' . $map[$mime];
                    if (@rename($tmpFile, $uploadDir . '/' . basename($newFile))) {
                        $fields[] = 'url = ?';
                        $params[] = $publicPrefix . '/' . $newFile;
                        $fields[] = 'storage_path = ?';
                        $params[] = $newFile;
                        $fields[] = 'mime_type = ?';
                        $params[] = $mime;
                        $fields[] = 'size_bytes = ?';
                        $params[] = strlen($rawBytes);
                    }
                }
                @unlink($tmpFile);
            }
        }
    }

    if (empty($fields)) {
        json_error('No valid fields supplied to update.', 400);
    }

    $params[] = $id;
    $stmt = $pdo->prepare('UPDATE media_files SET ' . implode(', ', $fields) . ' WHERE id = ?');
    $stmt->execute($params);
    log_admin_activity($pdo, 'Updated media metadata', "media#$id", $admin['email']);
    json_response(['ok' => true]);
}

if ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing media file ID.', 400);
    }
    $stmt = $pdo->prepare('SELECT storage_path, name FROM media_files WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if ($row && !empty($row['storage_path'])) {
        $safeTarget = $uploadDir . '/' . basename((string)$row['storage_path']);
        if (is_file($safeTarget)) {
            @unlink($safeTarget);
        }
    }
    $del = $pdo->prepare('DELETE FROM media_files WHERE id = ?');
    $del->execute([$id]);
    log_admin_activity($pdo, 'Deleted media file', (string)($row['name'] ?? "media#$id"), $admin['email']);
    json_response(['ok' => true]);
}

json_error('Method not allowed.', 405);
