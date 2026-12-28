import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const counters = sqliteTable("counters", {
  key: text("key").primaryKey(),
  value: integer("value").notNull(),
});

export const bbsPosts = sqliteTable("bbs_posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  createdAt: text("created_at").notNull(),
});

export const bbsRateLimits = sqliteTable("bbs_rate_limits", {
  fingerprint: text("fingerprint").primaryKey(),
  lastPostAt: integer("last_post_at").notNull(),
});

export const conciergeDailyUsage = sqliteTable("concierge_daily_usage", {
  day: text("day").primaryKey(),
  requests: integer("requests").notNull(),
});

export const secretScores = sqliteTable("secret_scores", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  score: integer("score").notNull(),
  createdAt: text("created_at").notNull(),
});

export const scoreRateLimits = sqliteTable("score_rate_limits", {
  fingerprint: text("fingerprint").primaryKey(),
  lastPostAt: integer("last_post_at").notNull(),
});
