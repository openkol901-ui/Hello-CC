CREATE TABLE `voices` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`reference_audio_path` text NOT NULL,
	`reference_text` text NOT NULL,
	`created_at` integer NOT NULL
);
