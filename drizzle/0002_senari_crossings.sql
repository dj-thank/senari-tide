CREATE TABLE `crossing_bests` (
	`owner` text NOT NULL,
	`last_work` integer NOT NULL,
	`week` integer NOT NULL,
	`points` integer NOT NULL,
	`splits` text NOT NULL,
	`stamp` integer NOT NULL,
	PRIMARY KEY(`owner`, `last_work`, `week`)
);
--> statement-breakpoint
CREATE INDEX `crossing_board` ON `crossing_bests` (`last_work`,`week`,`points`);--> statement-breakpoint
CREATE TABLE `rescue_runs` (
	`receipt` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`course` integer NOT NULL,
	`issued` integer NOT NULL,
	`started` integer NOT NULL,
	`first_points` integer DEFAULT 0 NOT NULL,
	`finished` integer DEFAULT 0 NOT NULL,
	`result` integer DEFAULT -1 NOT NULL
);
--> statement-breakpoint
CREATE INDEX `rescue_browser` ON `rescue_runs` (`owner`);--> statement-breakpoint
CREATE INDEX `rescue_age` ON `rescue_runs` (`issued`);