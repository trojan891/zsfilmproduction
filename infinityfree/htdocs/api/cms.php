<?php
/**
 * Visual Website Editor CMS Endpoint (Draft, Publish, Version History)
 */

declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

$admin = require_admin();
$pdo = get_pdo();
$action = (string)($_GET['action'] ?? 'draft');
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

function sync_cms_metadata_tables(PDO $pdo, array $config): void
{
    if (!empty($config['pages']) && is_array($config['pages'])) {
        $pageStmt = $pdo->prepare(
            'INSERT INTO website_pages (page_key, nav_label, seo_title, seo_description, is_visible)
             VALUES (?, ?, ?, ?, 1)
             ON DUPLICATE KEY UPDATE nav_label = VALUES(nav_label), seo_title = VALUES(seo_title), seo_description = VALUES(seo_description)'
        );
        $secStmt = $pdo->prepare(
            'INSERT INTO website_sections (page_key, section_key, label, sort_order, is_visible, background_token, spacing_token)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE label = VALUES(label), sort_order = VALUES(sort_order), is_visible = VALUES(is_visible), background_token = VALUES(background_token), spacing_token = VALUES(spacing_token)'
        );
        $navLabels = is_array($config['navLabels'] ?? null) ? $config['navLabels'] : [];
        foreach ($config['pages'] as $pageKey => $pageData) {
            if (!is_array($pageData)) {
                continue;
            }
            $nav = (string)($navLabels[$pageKey] ?? ucfirst((string)$pageKey));
            $seoTitle = (string)($pageData['seoTitle'] ?? '');
            $seoDesc = (string)($pageData['seoDescription'] ?? '');
            $pageStmt->execute([(string)$pageKey, $nav, $seoTitle, $seoDesc]);

            if (!empty($pageData['sections']) && is_array($pageData['sections'])) {
                foreach ($pageData['sections'] as $idx => $sec) {
                    if (!is_array($sec) || empty($sec['id'])) {
                        continue;
                    }
                    $secStmt->execute([
                        (string)$pageKey,
                        (string)$sec['id'],
                        (string)($sec['label'] ?? $sec['id']),
                        (int)($sec['order'] ?? $idx),
                        !empty($sec['visible']) ? 1 : 0,
                        (string)($sec['background'] ?? 'default'),
                        (string)($sec['spacing'] ?? 'normal'),
                    ]);
                }
            }
        }
    }
}

if ($action === 'draft' && $method === 'GET') {
    $row = $pdo->query("SELECT payload_json FROM website_content WHERE slot = 'draft' LIMIT 1")->fetch();
    if (!$row) {
        $row = $pdo->query("SELECT payload_json FROM website_content WHERE slot = 'published' LIMIT 1")->fetch();
    }
    $draft = $row ? json_decode((string)$row['payload_json'], true) : null;
    json_response(['draft' => $draft]);
}

if ($action === 'versions' && $method === 'GET') {
    $rows = $pdo->query('SELECT id, label, status, actor_email, payload_json, created_at FROM content_versions ORDER BY id DESC LIMIT 25')->fetchAll();
    $versions = array_map(static fn($r) => [
        'id' => (string)$r['id'],
        'label' => (string)$r['label'],
        'status' => (string)$r['status'],
        'actorEmail' => (string)$r['actor_email'],
        'config' => json_decode((string)$r['payload_json'], true) ?: [],
        'createdAt' => (string)$r['created_at'],
    ], $rows);
    json_response(['versions' => $versions]);
}

if (($action === 'save_draft' || $action === 'publish') && $method === 'POST') {
    verify_csrf();
    $body = read_json_body();
    $config = $body['config'] ?? null;
    if (!is_array($config)) {
        json_error('Invalid CMS configuration payload.', 400);
    }
    $label = trim((string)($body['label'] ?? ''));
    $jsonPayload = json_encode($config, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($jsonPayload === false) {
        json_error('Unable to encode CMS payload.', 400);
    }

    $upsert = $pdo->prepare(
        'INSERT INTO website_content (slot, payload_json, updated_by)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE payload_json = VALUES(payload_json), updated_by = VALUES(updated_by)'
    );
    $upsert->execute(['draft', $jsonPayload, $admin['email']]);

    if ($action === 'publish') {
        $upsert->execute(['published', $jsonPayload, $admin['email']]);
        sync_cms_metadata_tables($pdo, $config);
    }

    $verStatus = $action === 'publish' ? 'published' : 'draft';
    $verLabel = $label !== ''
        ? $label
        : ($action === 'publish' ? 'Published live · ' : 'Draft saved · ') . date('d M Y, h:i A') . ' IST';

    $verStmt = $pdo->prepare(
        'INSERT INTO content_versions (label, status, actor_email, payload_json) VALUES (?, ?, ?, ?)'
    );
    $verStmt->execute([$verLabel, $verStatus, $admin['email'], $jsonPayload]);

    log_admin_activity(
        $pdo,
        $action === 'publish' ? 'Published CMS live' : 'Saved CMS draft',
        $verLabel,
        $admin['email']
    );

    json_response(['ok' => true, 'status' => $verStatus]);
}

json_error('Unsupported CMS action.', 400);
