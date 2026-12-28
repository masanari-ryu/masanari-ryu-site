CREATE TABLE `score_rate_limits` (
	`fingerprint` text PRIMARY KEY NOT NULL,
	`last_post_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `secret_scores` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`score` integer NOT NULL,
	`created_at` text NOT NULL
);
