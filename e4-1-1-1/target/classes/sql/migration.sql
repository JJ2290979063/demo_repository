-- =============================================
-- Migration Script: From v1.0 to v2.0
-- Description: Migrate existing data to new schema
-- =============================================

USE `zhihu`;

-- Step 1: Backup existing data (optional, for safety)
-- CREATE TABLE user_backup AS SELECT * FROM user;
-- CREATE TABLE comment_backup AS SELECT * FROM comment;

-- Step 2: Add new columns to user table
ALTER TABLE `user`
ADD COLUMN `nickname` varchar(100) DEFAULT NULL COMMENT 'User nickname' AFTER `password`,
ADD COLUMN `avatar_url` varchar(500) DEFAULT NULL COMMENT 'Avatar URL' AFTER `nickname`,
ADD COLUMN `status` tinyint(1) DEFAULT '1' COMMENT 'Account status' AFTER `avatar_url`,
ADD COLUMN `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update time' AFTER `create_time`;

-- Step 3: Add indexes to user table
ALTER TABLE `user`
ADD KEY `idx_status` (`status`),
ADD KEY `idx_create_time` (`create_time`);

-- Step 4: Create article table
CREATE TABLE IF NOT EXISTS `article` (
    `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'Article ID',
    `title` varchar(500) NOT NULL COMMENT 'Article title',
    `content` text COMMENT 'Article content',
    `author_id` bigint(20) NOT NULL COMMENT 'Author user ID',
    `view_count` int(11) DEFAULT '0' COMMENT 'View count',
    `like_count` int(11) DEFAULT '0' COMMENT 'Like count',
    `comment_count` int(11) DEFAULT '0' COMMENT 'Comment count',
    `status` tinyint(1) DEFAULT '1' COMMENT 'Status',
    `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT 'Creation time',
    `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time',
    PRIMARY KEY (`id`),
    KEY `idx_author_id` (`author_id`),
    KEY `idx_status` (`status`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Article table';

-- Step 5: Insert default article for existing comments
INSERT INTO `article` (`id`, `title`, `content`, `author_id`)
VALUES (1, '奥密克戎变异相关讨论', '关于奥密克戎变异的综合讨论', 1)
ON DUPLICATE KEY UPDATE `title`=`title`;

-- Step 6: Modify comment table structure
ALTER TABLE `comment`
DROP COLUMN `user_name`,
DROP COLUMN `avatar_url`,
DROP COLUMN `reply_to_user_name`,
ADD COLUMN `root_comment_id` bigint(20) DEFAULT NULL COMMENT 'Root comment ID' AFTER `parent_comment_id`,
ADD COLUMN `reply_to_user_id` bigint(20) DEFAULT NULL COMMENT 'Reply target user ID' AFTER `root_comment_id`,
ADD COLUMN `status` tinyint(1) DEFAULT '1' COMMENT 'Status' AFTER `reply_to_user_id`,
ADD COLUMN `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Update time' AFTER `create_time`;

-- Step 7: Add indexes and foreign keys to comment table
ALTER TABLE `comment`
ADD KEY `idx_user_id` (`user_id`),
ADD KEY `idx_parent_comment_id` (`parent_comment_id`),
ADD KEY `idx_status` (`status`);

-- Step 8: Create comment_like table
CREATE TABLE IF NOT EXISTS `comment_like` (
    `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'Like record ID',
    `comment_id` bigint(20) NOT NULL COMMENT 'Comment ID',
    `user_id` bigint(20) NOT NULL COMMENT 'User ID who liked',
    `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT 'Like time',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_comment_user` (`comment_id`, `user_id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Comment like table';

-- Step 9: Create article_like table
CREATE TABLE IF NOT EXISTS `article_like` (
    `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT 'Like record ID',
    `article_id` bigint(20) NOT NULL COMMENT 'Article ID',
    `user_id` bigint(20) NOT NULL COMMENT 'User ID who liked',
    `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT 'Like time',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_article_user` (`article_id`, `user_id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Article like table';

-- Step 10: Update existing user passwords (you need to run this through application)
-- Note: Existing plain text passwords need to be re-encrypted with BCrypt
-- Users will need to reset their passwords or you need to run a migration script

-- Step 11: Update existing comments to set article_id = 1 if not set
UPDATE `comment` SET `article_id` = 1 WHERE `article_id` IS NULL OR `article_id` = 0;

COMMIT;
