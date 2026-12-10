-- ============================================================================
-- ZSFilm Production — InfinityFree MySQL 8 / MariaDB Schema (18 Tables)
-- Import this file via phpMyAdmin in InfinityFree Control Panel.
-- Charset: utf8mb4 / InnoDB
-- ============================================================================

SET NAMES utf8mb4;
SET time_zone = '+05:30';

-- 1. admins
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(190) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('super_admin', 'admin') NOT NULL DEFAULT 'admin',
  `failed_attempts` INT UNSIGNED NOT NULL DEFAULT 0,
  `locked_until` DATETIME NULL DEFAULT NULL,
  `last_login_at` DATETIME NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_admin_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. website_pages
CREATE TABLE IF NOT EXISTS `website_pages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `page_key` VARCHAR(64) NOT NULL,
  `nav_label` VARCHAR(120) NOT NULL,
  `seo_title` VARCHAR(255) NOT NULL DEFAULT '',
  `seo_description` TEXT NULL,
  `is_visible` TINYINT(1) NOT NULL DEFAULT 1,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_page_key` (`page_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. website_sections
CREATE TABLE IF NOT EXISTS `website_sections` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `page_key` VARCHAR(64) NOT NULL,
  `section_key` VARCHAR(96) NOT NULL,
  `label` VARCHAR(160) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_visible` TINYINT(1) NOT NULL DEFAULT 1,
  `background_token` VARCHAR(32) NOT NULL DEFAULT 'default',
  `spacing_token` VARCHAR(32) NOT NULL DEFAULT 'normal',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_page_section` (`page_key`, `section_key`),
  KEY `idx_sections_page_order` (`page_key`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. website_content (stores published & draft full CMS JSON payloads + announcement/nav)
CREATE TABLE IF NOT EXISTS `website_content` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slot` ENUM('published', 'draft') NOT NULL,
  `payload_json` LONGTEXT NOT NULL,
  `updated_by` VARCHAR(190) NOT NULL DEFAULT 'system',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_content_slot` (`slot`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. content_versions (CMS version history & restore snapshots)
CREATE TABLE IF NOT EXISTS `content_versions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `label` VARCHAR(200) NOT NULL,
  `status` ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
  `actor_email` VARCHAR(190) NOT NULL,
  `payload_json` LONGTEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_versions_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. media_files
CREATE TABLE IF NOT EXISTS `media_files` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(200) NOT NULL,
  `category` VARCHAR(64) NOT NULL DEFAULT 'Other',
  `url` VARCHAR(512) NOT NULL,
  `storage_path` VARCHAR(512) NOT NULL DEFAULT '',
  `mime_type` VARCHAR(64) NOT NULL DEFAULT 'image/jpeg',
  `size_bytes` INT UNSIGNED NOT NULL DEFAULT 0,
  `width` INT UNSIGNED NOT NULL DEFAULT 0,
  `height` INT UNSIGNED NOT NULL DEFAULT 0,
  `alt_text` VARCHAR(255) NOT NULL DEFAULT '',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_media_category` (`category`),
  KEY `idx_media_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. models
CREATE TABLE IF NOT EXISTS `models` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(160) NOT NULL,
  `slug` VARCHAR(180) NOT NULL,
  `category` VARCHAR(48) NOT NULL DEFAULT 'Women',
  `categories_json` TEXT NULL,
  `experience` VARCHAR(180) NOT NULL DEFAULT '',
  `height` VARCHAR(48) NOT NULL DEFAULT '',
  `location` VARCHAR(120) NOT NULL DEFAULT 'Kolkata',
  `bio` TEXT NULL,
  `cover_image` VARCHAR(512) NOT NULL,
  `gallery_json` TEXT NULL,
  `is_published` TINYINT(1) NOT NULL DEFAULT 0,
  `consent_confirmed` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_models_published` (`is_published`, `category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. model_applications
CREATE TABLE IF NOT EXISTS `model_applications` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(160) NOT NULL,
  `age` INT UNSIGNED NOT NULL,
  `gender` VARCHAR(48) NOT NULL,
  `height` VARCHAR(48) NOT NULL,
  `city` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(48) NOT NULL,
  `email` VARCHAR(190) NOT NULL,
  `instagram_handle` VARCHAR(120) NOT NULL DEFAULT '',
  `experience_level` VARCHAR(64) NOT NULL DEFAULT 'Aspiring / New Face',
  `categories_json` TEXT NOT NULL,
  `bio` TEXT NOT NULL,
  `headshot_file` VARCHAR(255) NOT NULL DEFAULT '',
  `full_length_file` VARCHAR(255) NOT NULL DEFAULT '',
  `existing_portfolio_file` VARCHAR(255) NOT NULL DEFAULT '',
  `is_under_18` TINYINT(1) NOT NULL DEFAULT 0,
  `guardian_name` VARCHAR(160) NOT NULL DEFAULT '',
  `guardian_phone` VARCHAR(48) NOT NULL DEFAULT '',
  `guardian_relationship` VARCHAR(80) NOT NULL DEFAULT '',
  `guardian_consent_confirmed` TINYINT(1) NOT NULL DEFAULT 0,
  `privacy_consent` TINYINT(1) NOT NULL DEFAULT 1,
  `status` ENUM('Pending', 'Under Review', 'Shortlisted', 'Rejected') NOT NULL DEFAULT 'Pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_apps_status` (`status`),
  KEY `idx_apps_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. services
CREATE TABLE IF NOT EXISTS `services` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `service_index` VARCHAR(16) NOT NULL DEFAULT '01',
  `title` VARCHAR(180) NOT NULL,
  `short_description` TEXT NOT NULL,
  `details` TEXT NOT NULL,
  `deliverables_json` TEXT NOT NULL,
  `image_url` VARCHAR(512) NOT NULL DEFAULT '',
  `is_optional` TINYINT(1) NOT NULL DEFAULT 0,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `order_index` INT NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_services_order` (`is_published`, `order_index`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. portfolio_images
CREATE TABLE IF NOT EXISTS `portfolio_images` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(180) NOT NULL,
  `category` VARCHAR(48) NOT NULL DEFAULT 'Editorial',
  `image_url` VARCHAR(512) NOT NULL,
  `caption` TEXT NULL,
  `credits` VARCHAR(200) NOT NULL DEFAULT 'ZSFilm Production Studio',
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `order_index` INT NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_portfolio_order` (`is_published`, `order_index`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. casting_calls
CREATE TABLE IF NOT EXISTS `casting_calls` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(180) NOT NULL,
  `category` VARCHAR(80) NOT NULL DEFAULT 'Editorial',
  `description` TEXT NOT NULL,
  `requirements` TEXT NULL,
  `location` VARCHAR(160) NOT NULL DEFAULT 'Regent Park, Kolkata',
  `deadline` VARCHAR(80) NOT NULL DEFAULT '',
  `status` ENUM('Open', 'Closed') NOT NULL DEFAULT 'Open',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_castings_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. offers_popups
CREATE TABLE IF NOT EXISTS `offers_popups` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(180) NOT NULL,
  `template_id` VARCHAR(64) NOT NULL DEFAULT 'luxury-editorial-split',
  `status` ENUM('Draft', 'Scheduled', 'Active', 'Expired', 'Disabled') NOT NULL DEFAULT 'Draft',
  `enabled` TINYINT(1) NOT NULL DEFAULT 0,
  `badge` VARCHAR(120) NOT NULL DEFAULT '',
  `title` VARCHAR(200) NOT NULL,
  `subtitle` VARCHAR(240) NOT NULL DEFAULT '',
  `description` TEXT NULL,
  `discount_label` VARCHAR(120) NOT NULL DEFAULT '',
  `promo_code` VARCHAR(64) NOT NULL DEFAULT '',
  `cta_label` VARCHAR(80) NOT NULL DEFAULT 'Book Now',
  `cta_url` VARCHAR(512) NOT NULL DEFAULT '/contact',
  `secondary_cta_label` VARCHAR(80) NOT NULL DEFAULT '',
  `secondary_cta_url` VARCHAR(512) NOT NULL DEFAULT '',
  `image_url` VARCHAR(512) NOT NULL DEFAULT '',
  `show_countdown` TINYINT(1) NOT NULL DEFAULT 0,
  `start_at_ist` VARCHAR(32) NOT NULL DEFAULT '',
  `end_at_ist` VARCHAR(32) NOT NULL DEFAULT '',
  `timezone` VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
  `trigger_type` VARCHAR(32) NOT NULL DEFAULT 'delay',
  `delay_seconds` INT UNSIGNED NOT NULL DEFAULT 5,
  `scroll_percent` INT UNSIGNED NOT NULL DEFAULT 40,
  `frequency` VARCHAR(32) NOT NULL DEFAULT 'once_session',
  `target_pages_json` TEXT NOT NULL,
  `device_target` ENUM('all', 'desktop', 'mobile') NOT NULL DEFAULT 'all',
  `priority` INT NOT NULL DEFAULT 10,
  `dimension` VARCHAR(32) NOT NULL DEFAULT 'standard',
  `animation` VARCHAR(32) NOT NULL DEFAULT 'fade',
  `overlay_opacity` INT UNSIGNED NOT NULL DEFAULT 75,
  `close_on_overlay` TINYINT(1) NOT NULL DEFAULT 1,
  `close_on_esc` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_popups_enabled` (`enabled`, `priority`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. popup_analytics
CREATE TABLE IF NOT EXISTS `popup_analytics` (
  `popup_id` INT UNSIGNED NOT NULL,
  `impressions` INT UNSIGNED NOT NULL DEFAULT 0,
  `cta_clicks` INT UNSIGNED NOT NULL DEFAULT 0,
  `dismissals` INT UNSIGNED NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`popup_id`),
  CONSTRAINT `fk_popup_analytics` FOREIGN KEY (`popup_id`) REFERENCES `offers_popups`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. customer_enquiries
CREATE TABLE IF NOT EXISTS `customer_enquiries` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(48) NOT NULL,
  `email` VARCHAR(190) NOT NULL,
  `service_interest` VARCHAR(120) NOT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('New', 'In Progress', 'Responded', 'Archived') NOT NULL DEFAULT 'New',
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_enquiries_status` (`status`, `is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. reviews
CREATE TABLE IF NOT EXISTS `reviews` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `author` VARCHAR(120) NOT NULL,
  `date_label` VARCHAR(64) NOT NULL DEFAULT '2025',
  `summary` TEXT NOT NULL,
  `rating` TINYINT UNSIGNED NOT NULL DEFAULT 5,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `order_index` INT NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reviews_order` (`is_published`, `order_index`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. website_settings
CREATE TABLE IF NOT EXISTS `website_settings` (
  `id` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `brand_name` VARCHAR(120) NOT NULL DEFAULT 'ZSFilm Production',
  `display_logo` VARCHAR(64) NOT NULL DEFAULT 'ZSFILM',
  `industry` VARCHAR(160) NOT NULL DEFAULT 'Modelling Agency & Portfolio Studio',
  `location_short` VARCHAR(160) NOT NULL DEFAULT 'Regent Park, Kolkata, West Bengal, India',
  `rating_score` VARCHAR(16) NOT NULL DEFAULT '4.8',
  `rating_count` INT UNSIGNED NOT NULL DEFAULT 200,
  `hero_headline` VARCHAR(200) NOT NULL DEFAULT 'ZSFILM PRODUCTION',
  `hero_subtext` TEXT NOT NULL,
  `enable_optional_services` TINYINT(1) NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. contact_settings (Single Source of Truth)
CREATE TABLE IF NOT EXISTS `contact_settings` (
  `id` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `phone_number` VARCHAR(48) NOT NULL DEFAULT '+91 8910459607',
  `whatsapp_number` VARCHAR(48) NOT NULL DEFAULT '+91 8910459607',
  `whatsapp_message` TEXT NOT NULL,
  `email` VARCHAR(190) NOT NULL DEFAULT 'zsfilmproduction@gmail.com',
  `address` VARCHAR(255) NOT NULL DEFAULT '82, Regent Place, Regent Park, Kolkata – 700040, West Bengal',
  `working_hours` VARCHAR(160) NOT NULL DEFAULT 'Monday – Sunday, 10:00 AM – 8:00 PM',
  `working_hours_note` VARCHAR(160) NOT NULL DEFAULT 'Hours subject to studio confirmation',
  `instagram_url` VARCHAR(255) NOT NULL DEFAULT '',
  `facebook_url` VARCHAR(255) NOT NULL DEFAULT '',
  `youtube_url` VARCHAR(255) NOT NULL DEFAULT '',
  `google_maps_url` VARCHAR(512) NOT NULL DEFAULT 'https://www.google.com/maps/search/?api=1&query=82+Regent+Place+Regent+Park+Kolkata+700040',
  `show_floating_contact_widget` TINYINT(1) NOT NULL DEFAULT 1,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 18. admin_activity_logs
CREATE TABLE IF NOT EXISTS `admin_activity_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `action` VARCHAR(160) NOT NULL,
  `target` VARCHAR(200) NOT NULL DEFAULT '',
  `actor_email` VARCHAR(190) NOT NULL,
  `ip_address` VARCHAR(64) NOT NULL DEFAULT '',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_logs_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Seed Default Studio Settings & Contact Settings (Official Preconfigured Data)
-- ============================================================================

INSERT IGNORE INTO `website_settings` (`id`, `brand_name`, `display_logo`, `industry`, `location_short`, `rating_score`, `rating_count`, `hero_headline`, `hero_subtext`, `enable_optional_services`)
VALUES (
  1,
  'ZSFilm Production',
  'ZSFILM',
  'Modelling Agency & Portfolio Studio',
  'Regent Park, Kolkata, West Bengal, India',
  '4.8',
  200,
  'ZSFILM PRODUCTION',
  'Modelling Agency & Portfolio Studio in Regent Park, Kolkata — crafting editorial portfolios and guiding aspiring & professional talent.',
  0
);

INSERT IGNORE INTO `contact_settings` (`id`, `phone_number`, `whatsapp_number`, `whatsapp_message`, `email`, `address`, `working_hours`, `working_hours_note`, `google_maps_url`, `show_floating_contact_widget`)
VALUES (
  1,
  '+91 8910459607',
  '+91 8910459607',
  'Hello ZSFilm Production! I am interested in your modelling and portfolio services. Please share more details.',
  'zsfilmproduction@gmail.com',
  '82, Regent Place, Regent Park, Kolkata – 700040, West Bengal',
  'Monday – Sunday, 10:00 AM – 8:00 PM',
  'Hours subject to studio confirmation',
  'https://www.google.com/maps/search/?api=1&query=82+Regent+Place+Regent+Park+Kolkata+700040',
  1
);

INSERT IGNORE INTO `website_pages` (`page_key`, `nav_label`, `seo_title`, `seo_description`) VALUES
('home', 'Home', 'ZSFilm Production — Modelling Agency & Portfolio Studio, Kolkata', 'Kolkata-based modelling agency and portfolio studio in Regent Park.'),
('about', 'About Us', 'About Us | ZSFilm Production', 'Learn about ZSFilm Production, our studio vision, and career guidance in Kolkata.'),
('models', 'Models', 'Models Directory | ZSFilm Production', 'Explore represented talent and portfolio divisions at ZSFilm Production.'),
('services', 'Services', 'Services | ZSFilm Production', 'Modelling portfolios, talent guidance, editorial shoots, and studio sessions in Kolkata.'),
('portfolio', 'Portfolio', 'Portfolio Gallery | ZSFilm Production', 'Curated monochrome and editorial photography from ZSFilm Production Studio.'),
('casting', 'Casting', 'Casting & Auditions | ZSFilm Production', 'Current studio casting announcements and audition guidance at ZSFilm Production.'),
('contact', 'Contact', 'Contact Us | ZSFilm Production', 'Visit or contact ZSFilm Production in Regent Park, Kolkata.');
