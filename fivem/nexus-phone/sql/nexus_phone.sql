-- Nexus Phone Database Schema for oxmysql
-- All tables with proper indexing for optimal performance

CREATE TABLE IF NOT EXISTS `nexus_phones` (
    `phone_id` VARCHAR(64) NOT NULL PRIMARY KEY,
    `owner` VARCHAR(64) DEFAULT NULL,
    `phone_number` VARCHAR(32) NOT NULL UNIQUE,
    `model` VARCHAR(32) DEFAULT 'samsung-s25',
    `color` VARCHAR(32) DEFAULT 'default',
    `pin` VARCHAR(10) DEFAULT '1234',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_nexus_phones_owner` (`owner`),
    INDEX `idx_nexus_phones_number` (`phone_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `contacts` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `phone_id` VARCHAR(64) NOT NULL,
    `name` VARCHAR(64) NOT NULL,
    `number` VARCHAR(32) NOT NULL,
    `avatar` TEXT DEFAULT NULL,
    `note` TEXT DEFAULT NULL,
    `favorite` TINYINT(1) DEFAULT 0,
    `blocked` TINYINT(1) DEFAULT 0,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_contacts_phone_id` (`phone_id`),
    INDEX `idx_contacts_number` (`number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `conversations` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `conv_id` VARCHAR(64) NOT NULL UNIQUE,
    `is_group` TINYINT(1) DEFAULT 0,
    `group_name` VARCHAR(64) DEFAULT NULL,
    `group_avatar` TEXT DEFAULT NULL,
    `last_message` TEXT DEFAULT NULL,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_conversations_conv_id` (`conv_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `conversation_members` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `conv_id` VARCHAR(64) NOT NULL,
    `phone_id` VARCHAR(64) DEFAULT NULL,
    `phone_number` VARCHAR(32) NOT NULL,
    `unread_count` INT DEFAULT 0,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_conv_members_phone` (`conv_id`, `phone_id`),
    INDEX `idx_conv_members_num` (`phone_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `messages` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `conv_id` VARCHAR(64) NOT NULL,
    `sender_phone_id` VARCHAR(64) DEFAULT NULL,
    `sender_number` VARCHAR(32) NOT NULL,
    `msg_type` VARCHAR(20) DEFAULT 'text',
    `content` TEXT DEFAULT NULL,
    `media_url` TEXT DEFAULT NULL,
    `reply_to_id` INT DEFAULT NULL,
    `status` VARCHAR(20) DEFAULT 'delivered',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_messages_conv_id` (`conv_id`),
    INDEX `idx_messages_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `message_reactions` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `message_id` INT NOT NULL,
    `phone_id` VARCHAR(64) NOT NULL,
    `emoji` VARCHAR(16) NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_reactions_msg` (`message_id`),
    INDEX `idx_reactions_phone` (`phone_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `calls` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `phone_id` VARCHAR(64) NOT NULL,
    `target_number` VARCHAR(32) NOT NULL,
    `target_name` VARCHAR(64) DEFAULT NULL,
    `call_type` VARCHAR(10) NOT NULL, -- 'incoming', 'outgoing', 'missed'
    `duration` INT DEFAULT 0,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_calls_phone_id` (`phone_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `gallery` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `phone_id` VARCHAR(64) NOT NULL,
    `image_url` TEXT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_gallery_phone_id` (`phone_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notifications` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `phone_id` VARCHAR(64) NOT NULL,
    `app_id` VARCHAR(32) NOT NULL,
    `title` VARCHAR(128) NOT NULL,
    `body` TEXT NOT NULL,
    `read_status` TINYINT(1) DEFAULT 0,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_notifications_phone_id` (`phone_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `settings` (
    `phone_id` VARCHAR(64) NOT NULL PRIMARY KEY,
    `locale` VARCHAR(10) DEFAULT 'hu',
    `frame` VARCHAR(32) DEFAULT 'samsung-s25',
    `dark_mode` TINYINT(1) DEFAULT 1,
    `wallpaper` VARCHAR(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `installed_apps` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `phone_id` VARCHAR(64) NOT NULL,
    `app_id` VARCHAR(32) NOT NULL,
    INDEX `idx_installed_apps_phone` (`phone_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `app_permissions` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `phone_id` VARCHAR(64) NOT NULL,
    `app_id` VARCHAR(32) NOT NULL,
    `permission` VARCHAR(64) NOT NULL,
    `granted` TINYINT(1) DEFAULT 1,
    INDEX `idx_app_permissions_phone` (`phone_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `app_data` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `phone_id` VARCHAR(64) NOT NULL,
    `app_id` VARCHAR(32) NOT NULL,
    `data_key` VARCHAR(64) NOT NULL,
    `data_value` LONGTEXT DEFAULT NULL,
    INDEX `idx_app_data_phone` (`phone_id`, `app_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `blocked_numbers` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `phone_id` VARCHAR(64) NOT NULL,
    `number` VARCHAR(32) NOT NULL,
    INDEX `idx_blocked_phone_id` (`phone_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
