ALTER TABLE `activities` ADD `activity_type` text DEFAULT 'focus' NOT NULL;--> statement-breakpoint
ALTER TABLE `activities` ADD `offset_ratio` real DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `focus_sessions` ADD `activity_type` text DEFAULT 'focus' NOT NULL;--> statement-breakpoint
ALTER TABLE `focus_sessions` ADD `offset_ratio` real DEFAULT 1 NOT NULL;