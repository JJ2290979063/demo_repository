-- =============================================
-- Zhihu Project Database Schema
-- Version: 2.0
-- Description: Optimized database design with proper indexes and constraints
-- =============================================

CREATE DATABASE IF NOT EXISTS `zhihu` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `zhihu`;

-- =============================================
-- Table: user
-- Description: User account information
-- =============================================
CREATE TABLE IF NOT EXISTS `user` (
    `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'User ID',
    `phone_or_email` varchar(255) NOT NULL COMMENT 'Phone number or email',
    `password` varchar(255) NOT NULL COMMENT 'Encrypted password (BCrypt)',
    `nickname` varchar(100) DEFAULT NULL COMMENT 'User nickname',
    `avatar_url` varchar(500) DEFAULT NULL COMMENT 'Avatar URL',
    `status` tinyint(1) DEFAULT '1' COMMENT 'Account status: 1=active, 0=disabled',
    `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT 'Registration time',
    `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update time',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_phone_email` (`phone_or_email`),
    KEY `idx_status` (`status`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='User table';

-- =============================================
-- Table: article
-- Description: Article information (for future expansion)
-- =============================================
CREATE TABLE IF NOT EXISTS `article` (
    `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'Article ID',
    `title` varchar(500) NOT NULL COMMENT 'Article title',
    `content` text COMMENT 'Article content',
    `author_id` bigint(20) NOT NULL COMMENT 'Author user ID',
    `view_count` int(11) DEFAULT '0' COMMENT 'View count',
    `like_count` int(11) DEFAULT '0' COMMENT 'Like count',
    `comment_count` int(11) DEFAULT '0' COMMENT 'Comment count',
    `status` tinyint(1) DEFAULT '1' COMMENT 'Status: 1=published, 0=draft, -1=deleted',
    `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT 'Creation time',
    `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
    PRIMARY KEY (`id`),
    KEY `idx_author_id` (`author_id`),
    KEY `idx_status` (`status`),
    KEY `idx_create_time` (`create_time`),
    CONSTRAINT `fk_article_author` FOREIGN KEY (`author_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Article table';

-- =============================================
-- Table: comment
-- Description: Comment information
-- =============================================
CREATE TABLE IF NOT EXISTS `comment` (
    `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'Comment ID',
    `article_id` bigint(20) NOT NULL COMMENT 'Article ID',
    `user_id` bigint(20) NOT NULL COMMENT 'Commenter user ID',
    `content` text NOT NULL COMMENT 'Comment content',
    `like_count` int(11) DEFAULT '0' COMMENT 'Like count (cached)',
    `parent_comment_id` bigint(20) DEFAULT NULL COMMENT 'Parent comment ID (for replies)',
    `root_comment_id` bigint(20) DEFAULT NULL COMMENT 'Root comment ID (for nested replies)',
    `reply_to_user_id` bigint(20) DEFAULT NULL COMMENT 'Reply target user ID',
    `status` tinyint(1) DEFAULT '1' COMMENT 'Status: 1=normal, 0=hidden, -1=deleted',
    `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT 'Creation time',
    `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
    PRIMARY KEY (`id`),
    KEY `idx_article_id` (`article_id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_parent_comment_id` (`parent_comment_id`),
    KEY `idx_create_time` (`create_time`),
    KEY `idx_status` (`status`),
    CONSTRAINT `fk_comment_article` FOREIGN KEY (`article_id`) REFERENCES `article` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_comment_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_comment_parent` FOREIGN KEY (`parent_comment_id`) REFERENCES `comment` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Comment table';

-- =============================================
-- Table: comment_like
-- Description: Comment like records (prevent duplicate likes)
-- =============================================
CREATE TABLE IF NOT EXISTS `comment_like` (
    `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'Like record ID',
    `comment_id` bigint(20) NOT NULL COMMENT 'Comment ID',
    `user_id` bigint(20) NOT NULL COMMENT 'User ID who liked',
    `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT 'Like time',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_comment_user` (`comment_id`, `user_id`) COMMENT 'Prevent duplicate likes',
    KEY `idx_user_id` (`user_id`),
    KEY `idx_create_time` (`create_time`),
    CONSTRAINT `fk_like_comment` FOREIGN KEY (`comment_id`) REFERENCES `comment` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_like_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Comment like table';

-- =============================================
-- Table: article_like
-- Description: Article like records
-- =============================================
CREATE TABLE IF NOT EXISTS `article_like` (
    `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'Like record ID',
    `article_id` bigint(20) NOT NULL COMMENT 'Article ID',
    `user_id` bigint(20) NOT NULL COMMENT 'User ID who liked',
    `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT 'Like time',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_article_user` (`article_id`, `user_id`) COMMENT 'Prevent duplicate likes',
    KEY `idx_user_id` (`user_id`),
    KEY `idx_create_time` (`create_time`),
    CONSTRAINT `fk_article_like_article` FOREIGN KEY (`article_id`) REFERENCES `article` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_article_like_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Article like table';

-- =============================================
-- Insert sample data for testing
-- =============================================
-- Note: Password is 'password123' encrypted with BCrypt
-- You should run the application first to generate proper BCrypt hashes
INSERT INTO `user` (`phone_or_email`, `password`, `nickname`, `avatar_url`) VALUES
('test@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '测试用户', 'https://api.dicebear.com/7.x/avataaars/svg?seed=1'),
('user@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '普通用户', 'https://api.dicebear.com/7.x/avataaars/svg?seed=2')
ON DUPLICATE KEY UPDATE `phone_or_email`=`phone_or_email`;

-- Sample article
INSERT INTO `article` (`title`, `content`, `author_id`) VALUES
('奥密克戎毒株变异了！这次的新变种比德尔塔克戎更厉害？', 'XE来自于Omicron毒株内部重组...', 1)
ON DUPLICATE KEY UPDATE `title`=`title`;
