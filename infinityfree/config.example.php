<?php
/**
 * ZSFilm Production — InfinityFree Backend Configuration Template
 *
 * IMPORTANT DEPLOYMENT INSTRUCTIONS:
 * 1. Copy this file to: htdocs/api/config.php  (OR place one level outside htdocs if supported).
 * 2. Fill in your InfinityFree MySQL credentials from Control Panel -> MySQL Databases.
 * 3. NEVER commit real database passwords to public Git repositories.
 * 4. Direct HTTP access to config.php is blocked by .htaccess AND this script returns 403 if accessed directly.
 */

if (basename(__FILE__) === basename($_SERVER['SCRIPT_FILENAME'] ?? '')) {
    http_response_code(403);
    exit('Forbidden');
}

return [
    'db_host' => 'sqlXXX.infinityfree.com',   // Replace with InfinityFree MySQL Hostname
    'db_port' => 3306,
    'db_name' => 'if0_XXXXXXXX_zsfilm',        // Replace with InfinityFree MySQL Database Name
    'db_user' => 'if0_XXXXXXXX',               // Replace with InfinityFree MySQL Username
    'db_pass' => 'REPLACE_WITH_MYSQL_PASSWORD',// Replace with InfinityFree MySQL Password

    // Studio Timezone (Indian Standard Time — required for Offer & Popup scheduling)
    'timezone' => 'Asia/Kolkata',

    // Session & Security Settings
    'session_name' => 'ZSFILM_ADMIN_SID',
    'session_lifetime' => 14400, // 4 hours
    'secure_cookies' => true,    // Set to false ONLY if testing locally over plain http://

    // Upload Limits
    'max_upload_bytes' => 5 * 1024 * 1024, // 5 MB max per image
    'allowed_origin' => '',                // Leave empty for same-origin InfinityFree deployment
];
