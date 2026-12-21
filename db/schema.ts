import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Start receipts are short-lived. No nickname, platform identity, or raw browser key.
export const sailings = sqliteTable("sailings", {
  owner: text("owner").notNull(),
  course: integer("course").notNull(),
  receipt: text("receipt").notNull(),
  departed: integer("departed").notNull(),
  submitted: integer("submitted").notNull().default(0),
}, t => [primaryKey({columns:[t.owner,t.course]}),index("sailing_age").on(t.departed)]);

// One personal best per course per week. All-time standings are computed from those bests.
export const records = sqliteTable("records", {
  owner: text("owner").notNull(),
  course: integer("course").notNull(),
  week: integer("week").notNull(),
  player: text("player").notNull(),
  points: integer("points").notNull(),
  cleared: integer("cleared").notNull(),
  downs: integer("downs").notNull(),
  lamps: integer("lamps").notNull(),
  rescues: integer("rescues").notNull(),
  stamp: integer("stamp").notNull(),
}, t => [
  primaryKey({columns: [t.owner, t.course, t.week]}),
  index("course_board").on(t.course,t.week,t.points),
  index("overall_board").on(t.course,t.points)
]);

// Cooperative voyages never open a solo receipt. The version is a compare-and-swap guard.
export const duoRooms = sqliteTable("duo_rooms", {
  code:text("code").primaryKey(), version:integer("version").notNull(),
  match:integer("match").notNull(), expires:integer("expires").notNull(),
  body:text("body").notNull()
}, t=>[index("duo_waiting").on(t.match,t.expires),index("duo_expiry").on(t.expires)]);
export const duoResults = sqliteTable("duo_results", {
  voyage:text("voyage").primaryKey(), crew:text("crew").notNull(),
  first:text("first").notNull(), second:text("second").notNull(),
  bot:integer("bot").notNull(), total:integer("total").notNull(), stamp:integer("stamp").notNull()
}, t=>[index("duo_class").on(t.bot,t.total), index("duo_crew").on(t.crew,t.bot)]);

// A confirmed first-line finish creates an unclaimed connection for that
// browser. The next journey keeps its receipt across checkpoint restores.
// Do not share these receipts or the internal owner key with other players.
export const rescueRuns = sqliteTable("rescue_runs", {
  receipt: text("receipt").primaryKey(),
  owner: text("owner").notNull(), course: integer("course").notNull(),
  issued: integer("issued").notNull(), started: integer("started").notNull(),
  firstPoints: integer("first_points").notNull().default(0),
  finished: integer("finished").notNull().default(0),
  result: integer("result").notNull().default(-1)
}, t=>[index("rescue_browser").on(t.owner),index("rescue_age").on(t.issued)]);

// Each finish line keeps a separate board. The split is stored with its
// total rather than recomputing it from independent personal bests.
export const crossingBests = sqliteTable("crossing_bests", {
  owner: text("owner").notNull(), lastWork: integer("last_work").notNull(),
  week: integer("week").notNull(), points: integer("points").notNull(),
  splits: text("splits").notNull(), stamp: integer("stamp").notNull(),
}, t=>[primaryKey({columns:[t.owner,t.lastWork,t.week]}),
    index("crossing_board").on(t.lastWork,t.week,t.points)]);
