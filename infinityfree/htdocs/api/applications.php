<?php
/**
 * Model Applications Endpoint
 * - Public POST saves private application + optional validated photos inside htdocs/uploads/private/
 * - Admin GET/PUT lists and updates application review status.
 * - Admin GET ?action=file&name=... streams private applicant photo safely.
 */

declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

$pdo = get_pdo();
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$action = (string)($_GET['action'] ?? '');
$privateDir = dirname(__DIR__) . '/uploads/private';

// Public application submission
if ($method === 'POST') {
    $rawPayload = (string)($_POST['payload'] ?? '');
    $b = $rawPayload !== '' ? json_decode($rawPayload, true) : read_json_body();
    if (!is_array($b)) {
        json_error('Invalid application payload.', 400);
    }

    $fullName = trim((string)($b['fullName'] ?? ''));
    $email = trim((string)($b['email'] ?? ''));
    $phone = trim((string)($b['phone'] ?? ''));
    $age = (int)($b['age'] ?? 0);

    if ($fullName === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $phone === '' || $age < 4 || $age > 90) {
        json_error('Please provide valid name, age, phone, and email.', 400);
    }
    if (empty($b['privacyConsent'])) {
        json_error('Privacy consent is required.', 400);
    }

    $headshotFile = '';
    $fullLengthFile = '';
    $existingPortfolioFile = '';
    $maxBytes = (int)($config['max_upload_bytes'] ?? 5242880);

    if (!empty($_FILES['headshot']) && ($_FILES['headshot']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK) {
        $saved = save_validated_image($_FILES['headshot'], $privateDir, '', $maxBytes);
        $headshotFile = $saved['filename'];
    }
    if (!empty($_FILES['fullLength']) && ($_FILES['fullLength']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK) {
        $saved = save_validated_image($_FILES['fullLength'], $privateDir, '', $maxBytes);
        $fullLengthFile = $saved['filename'];
    }
    if (!empty($_FILES['existingPortfolio']) && ($_FILES['existingPortfolio']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK) {
        $saved = save_validated_image($_FILES['existingPortfolio'], $privateDir, '', $maxBytes);
        $existingPortfolioFile = $saved['filename'];
    }

    $stmt = $pdo->prepare(
        'INSERT INTO model_applications (
            full_name, age, gender, height, city, phone, email, instagram_handle,
            experience_level, categories_json, bio, headshot_file, full_length_file,
            existing_portfolio_file, is_under_18, guardian_name, guardian_phone,
            guardian_relationship, guardian_consent_confirmed, privacy_consent, status
         ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, "Pending")'
    );
    $stmt->execute([
        substr($fullName, 0, 160),
        $age,
        substr((string)($b['gender'] ?? ''), 0, 48),
        substr((string)($b['height'] ?? ''), 0, 48),
        substr((string)($b['city'] ?? ''), 0, 120),
        substr($phone, 0, 48),
        substr($email, 0, 190),
        substr((string)($b['portfolioLink'] ?? $b['instagramHandle'] ?? ''), 0, 120),
        substr((string)($b['experienceLevel'] ?? 'Aspiring / New Face'), 0, 64),
        json_encode($b['categories'] ?? []),
        (string)($b['introduction'] ?? $b['bio'] ?? ''),
        $headshotFile ?: substr((string)($b['headshotName'] ?? ''), 0, 255),
        $fullLengthFile ?: substr((string)($b['fullLengthName'] ?? ''), 0, 255),
        $existingPortfolioFile ?: substr((string)($b['existingPortfolioName'] ?? ''), 0, 255),
        !empty($b['isUnder18']) ? 1 : 0,
        substr((string)($b['guardianName'] ?? ''), 0, 160),
        substr((string)($b['guardianContact'] ?? $b['guardianPhone'] ?? ''), 0, 48),
        substr((string)($b['guardianRelationship'] ?? ''), 0, 80),
        !empty($b['guardianConsent']) || !empty($b['guardianConsentConfirmed']) ? 1 : 0,
        1,
    ]);

    json_response(['id' => (string)$pdo->lastInsertId()], 201);
}

// All read/update/file actions below require authenticated admin session
$admin = require_admin();

if ($action === 'file' && $method === 'GET') {
    $safeName = basename((string)($_GET['name'] ?? ''));
    $fullPath = $privateDir . '/' . $safeName;
    if ($safeName === '' || !is_file($fullPath)) {
        http_response_code(404);
        exit('Not found');
    }
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = (string)$finfo->file($fullPath);
    header('Content-Type: ' . $mime);
    header('X-Content-Type-Options: nosniff');
    readfile($fullPath);
    exit;
}

if ($method === 'GET') {
    $rows = $pdo->query('SELECT * FROM model_applications ORDER BY id DESC')->fetchAll();
    $items = array_map(static fn($r) => [
        'id' => (string)$r['id'],
        'fullName' => (string)$r['full_name'],
        'age' => (int)$r['age'],
        'city' => (string)$r['city'],
        'phone' => (string)$r['phone'],
        'email' => (string)$r['email'],
        'portfolioLink' => (string)$r['instagram_handle'],
        'experienceLevel' => (string)$r['experience_level'],
        'categories' => json_decode((string)($r['categories_json'] ?: '[]'), true) ?: [],
        'introduction' => (string)$r['bio'],
        'headshotName' => (string)$r['headshot_file'],
        'headshotPreview' => !empty($r['headshot_file']) && is_file($privateDir . '/' . basename((string)$r['headshot_file']))
            ? './api/applications.php?action=file&name=' . rawurlencode(basename((string)$r['headshot_file']))
            : '',
        'fullLengthName' => (string)$r['full_length_file'],
        'fullLengthPreview' => !empty($r['full_length_file']) && is_file($privateDir . '/' . basename((string)$r['full_length_file']))
            ? './api/applications.php?action=file&name=' . rawurlencode(basename((string)$r['full_length_file']))
            : '',
        'existingPortfolioName' => (string)$r['existing_portfolio_file'],
        'isUnder18' => (bool)$r['is_under_18'],
        'guardianName' => (string)$r['guardian_name'],
        'guardianContact' => (string)$r['guardian_phone'],
        'guardianConsent' => (bool)$r['guardian_consent_confirmed'],
        'privacyConsent' => (bool)$r['privacy_consent'],
        'photoPermissionConsent' => true,
        'status' => (string)$r['status'],
        'createdAt' => (string)$r['created_at'],
    ], $rows);
    json_response(['items' => $items]);
}

if ($method === 'PUT') {
    verify_csrf();
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) {
        json_error('Missing application ID.', 400);
    }
    $b = read_json_body();
    $status = (string)($b['status'] ?? '');
    if (!in_array($status, ['Pending', 'Under Review', 'Shortlisted', 'Rejected'], true)) {
        json_error('Invalid status value.', 400);
    }
    $pdo->prepare('UPDATE model_applications SET status = ? WHERE id = ?')->execute([$status, $id]);
    log_admin_activity($pdo, 'Updated application status', "app#$id -> $status", $admin['email']);
    json_response(['ok' => true]);
}

json_error('Method not allowed.', 405);
