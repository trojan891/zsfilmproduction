<?php
/**
 * Public Studio Bundle Endpoint (Read-Only, Zero Private PII)
 * Returns published website settings, contact settings, CMS config, models,
 * portfolio frames, open castings, services, reviews, and enabled popups.
 */

declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

$pdo = get_pdo();

// 1. Settings + Contact Settings
$ws = $pdo->query('SELECT * FROM website_settings WHERE id = 1 LIMIT 1')->fetch() ?: [];
$cs = $pdo->query('SELECT * FROM contact_settings WHERE id = 1 LIMIT 1')->fetch() ?: [];

$settings = [
    'brandName' => $ws['brand_name'] ?? 'ZSFilm Production',
    'displayLogo' => $ws['display_logo'] ?? 'ZSFILM',
    'heroKicker' => $ws['hero_headline'] ?? 'KOLKATA · MODELLING AGENCY & PORTFOLIO STUDIO',
    'heroTagline' => $ws['hero_subtext'] ?? '',
    'seoTitle' => $ws['industry'] ?? 'ZSFilm Production — Modelling Agency & Portfolio Studio, Kolkata',
    'seoDescription' => $ws['location_short'] ?? 'Regent Park, Kolkata modelling agency and portfolio studio.',
    'reviewsListingUrl' => '',
    'enableOptionalServices' => (bool)($ws['enable_optional_services'] ?? false),
    'phoneNumber' => $cs['phone_number'] ?? '+91 8910459607',
    'whatsappNumber' => $cs['whatsapp_number'] ?? '+91 8910459607',
    'whatsappMessage' => $cs['whatsapp_message'] ?? 'Hello ZSFilm Production! I am interested in your modelling and portfolio services. Please share more details.',
    'email' => $cs['email'] ?? 'zsfilmproduction@gmail.com',
    'address' => $cs['address'] ?? '82, Regent Place, Regent Park, Kolkata – 700040, West Bengal',
    'workingHours' => $cs['working_hours'] ?? 'Monday – Sunday, 10:00 AM – 8:00 PM',
    'instagramUrl' => $cs['instagram_url'] ?? '',
    'facebookUrl' => $cs['facebook_url'] ?? '',
    'youtubeUrl' => $cs['youtube_url'] ?? '',
    'googleMapsUrl' => $cs['google_maps_url'] ?? 'https://www.google.com/maps/search/?api=1&query=82+Regent+Place+Regent+Park+Kolkata+700040',
    'showFloatingContactWidget' => isset($cs['show_floating_contact_widget']) ? (bool)$cs['show_floating_contact_widget'] : true,
];

// 2. Published CMS Payload
$cmsRow = $pdo->query("SELECT payload_json FROM website_content WHERE slot = 'published' LIMIT 1")->fetch();
$cms = $cmsRow ? json_decode((string)$cmsRow['payload_json'], true) : null;

// 3. Published Models
$modelRows = $pdo->query('SELECT * FROM models WHERE is_published = 1 ORDER BY id DESC')->fetchAll();
$models = array_map(static fn($r) => [
    'id' => (string)$r['id'],
    'name' => (string)$r['name'],
    'slug' => (string)$r['slug'],
    'category' => (string)$r['category'],
    'categories' => json_decode((string)($r['categories_json'] ?: '[]'), true) ?: [$r['category']],
    'experience' => (string)$r['experience'],
    'height' => (string)$r['height'],
    'location' => (string)$r['location'],
    'bio' => (string)$r['bio'],
    'coverImage' => (string)$r['cover_image'],
    'gallery' => json_decode((string)($r['gallery_json'] ?: '[]'), true) ?: [$r['cover_image']],
    'isPublished' => true,
    'consentConfirmed' => (bool)$r['consent_confirmed'],
    'isDemo' => false,
], $modelRows);

// 4. Published Portfolio
$portRows = $pdo->query('SELECT * FROM portfolio_images WHERE is_published = 1 ORDER BY order_index ASC, id DESC')->fetchAll();
$portfolio = array_map(static fn($r) => [
    'id' => (string)$r['id'],
    'title' => (string)$r['title'],
    'category' => (string)$r['category'],
    'imageUrl' => (string)$r['image_url'],
    'caption' => (string)$r['caption'],
    'credits' => (string)$r['credits'],
    'isPublished' => true,
    'orderIndex' => (int)$r['order_index'],
    'isDemo' => false,
], $portRows);

// 5. Open Castings
$castRows = $pdo->query("SELECT * FROM casting_calls WHERE status = 'Open' ORDER BY id DESC")->fetchAll();
$castings = array_map(static fn($r) => [
    'id' => (string)$r['id'],
    'title' => (string)$r['title'],
    'category' => (string)$r['category'],
    'description' => (string)$r['description'],
    'requirements' => (string)$r['requirements'],
    'location' => (string)$r['location'],
    'deadline' => (string)$r['deadline'],
    'status' => (string)$r['status'],
], $castRows);

// 6. Published Services
$srvRows = $pdo->query('SELECT * FROM services WHERE is_published = 1 ORDER BY order_index ASC, id ASC')->fetchAll();
$services = array_map(static fn($r) => [
    'id' => (string)$r['id'],
    'index' => (string)$r['service_index'],
    'title' => (string)$r['title'],
    'shortDescription' => (string)$r['short_description'],
    'details' => (string)$r['details'],
    'deliverables' => json_decode((string)($r['deliverables_json'] ?: '[]'), true) ?: [],
    'imageUrl' => (string)$r['image_url'],
    'isOptional' => (bool)$r['is_optional'],
    'isPublished' => true,
    'orderIndex' => (int)$r['order_index'],
], $srvRows);

// 7. Published Reviews
$revRows = $pdo->query('SELECT * FROM reviews WHERE is_published = 1 ORDER BY order_index ASC, id DESC')->fetchAll();
$reviews = array_map(static fn($r) => [
    'id' => (string)$r['id'],
    'author' => (string)$r['author'],
    'date' => (string)$r['date_label'],
    'summary' => (string)$r['summary'],
    'rating' => (int)$r['rating'],
    'isPublished' => true,
    'orderIndex' => (int)$r['order_index'],
], $revRows);

// 8. Enabled Popups (joined with analytics)
$popRows = $pdo->query(
    "SELECT p.*, COALESCE(a.impressions, 0) AS impressions, COALESCE(a.cta_clicks, 0) AS cta_clicks, COALESCE(a.dismissals, 0) AS dismissals
     FROM offers_popups p
     LEFT JOIN popup_analytics a ON a.popup_id = p.id
     WHERE p.enabled = 1 AND p.status IN ('Active', 'Scheduled')
     ORDER BY p.priority ASC, p.id DESC"
)->fetchAll();

$popups = array_map(static fn($r) => [
    'id' => (string)$r['id'],
    'name' => (string)$r['name'],
    'templateId' => (string)$r['template_id'],
    'status' => (string)$r['status'],
    'enabled' => (bool)$r['enabled'],
    'badge' => (string)$r['badge'],
    'title' => (string)$r['title'],
    'subtitle' => (string)$r['subtitle'],
    'description' => (string)$r['description'],
    'discountLabel' => (string)$r['discount_label'],
    'promoCode' => (string)$r['promo_code'],
    'ctaLabel' => (string)$r['cta_label'],
    'ctaUrl' => (string)$r['cta_url'],
    'secondaryCtaLabel' => (string)$r['secondary_cta_label'],
    'secondaryCtaUrl' => (string)$r['secondary_cta_url'],
    'imageUrl' => (string)$r['image_url'],
    'showCountdown' => (bool)$r['show_countdown'],
    'startAtIst' => (string)$r['start_at_ist'],
    'endAtIst' => (string)$r['end_at_ist'],
    'timezone' => 'Asia/Kolkata',
    'triggerType' => (string)$r['trigger_type'],
    'delaySeconds' => (int)$r['delay_seconds'],
    'scrollPercent' => (int)$r['scroll_percent'],
    'frequency' => (string)$r['frequency'],
    'targetPages' => json_decode((string)($r['target_pages_json'] ?: '["all"]'), true) ?: ['all'],
    'deviceTarget' => (string)$r['device_target'],
    'priority' => (int)$r['priority'],
    'dimension' => (string)$r['dimension'],
    'animation' => (string)$r['animation'],
    'overlayOpacity' => (int)$r['overlay_opacity'],
    'closeOnOverlay' => (bool)$r['close_on_overlay'],
    'closeOnEsc' => (bool)$r['close_on_esc'],
    'impressions' => (int)$r['impressions'],
    'ctaClicks' => (int)$r['cta_clicks'],
    'dismissals' => (int)$r['dismissals'],
], $popRows);

json_response([
    'settings' => $settings,
    'cms' => $cms,
    'models' => $models,
    'portfolio' => $portfolio,
    'castings' => $castings,
    'services' => $services,
    'reviews' => $reviews,
    'popups' => $popups,
]);
