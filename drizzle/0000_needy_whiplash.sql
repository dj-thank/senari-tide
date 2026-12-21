CREATE TABLE `records` (
	`owner` text NOT NULL,
	`course` integer NOT NULL,
	`week` integer NOT NULL,
	`player` text NOT NULL,
	`points` integer NOT NULL,
	`cleared` integer NOT NULL,
	`downs` integer NOT NULL,
	`lamps` integer NOT NULL,
	`rescues` integer NOT NULL,
	`stamp` integer NOT NULL,
	PRIMARY KEY(`owner`, `course`, `week`)
);
--> statement-breakpoint
CREATE INDEX `course_board` ON `records` (`course`,`week`,`points`);--> statement-breakpoint
CREATE INDEX `overall_board` ON `records` (`course`,`points`);--> statement-breakpoint
CREATE TABLE `sailings` (
	`owner` text NOT NULL,
	`course` integer NOT NULL,
	`receipt` text NOT NULL,
	`departed` integer NOT NULL,
	`submitted` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`owner`, `course`)
);
--> statement-breakpoint
CREATE INDEX `sailing_age` ON `sailings` (`departed`);