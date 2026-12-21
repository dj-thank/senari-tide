CREATE TABLE `duo_results` (
	`voyage` text PRIMARY KEY NOT NULL,
	`crew` text NOT NULL,
	`first` text NOT NULL,
	`second` text NOT NULL,
	`bot` integer NOT NULL,
	`total` integer NOT NULL,
	`stamp` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `duo_class` ON `duo_results` (`bot`,`total`);--> statement-breakpoint
CREATE INDEX `duo_crew` ON `duo_results` (`crew`,`bot`);--> statement-breakpoint
CREATE TABLE `duo_rooms` (
	`code` text PRIMARY KEY NOT NULL,
	`version` integer NOT NULL,
	`match` integer NOT NULL,
	`expires` integer NOT NULL,
	`body` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `duo_waiting` ON `duo_rooms` (`match`,`expires`);--> statement-breakpoint
CREATE INDEX `duo_expiry` ON `duo_rooms` (`expires`);