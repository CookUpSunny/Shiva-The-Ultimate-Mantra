import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Apple IAP validated transactions — source of truth for subscription state.
// Keyed by Apple's originalTransactionId (stable across renewals).
export const iapTransactions = pgTable("iap_transactions", {
  originalTransactionId: text("original_transaction_id").primaryKey(),
  productId: text("product_id").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  jwsRepresentation: text("jws_representation"),
  validatedAt: timestamp("validated_at")
    .notNull()
    .default(sql`now()`),
  createdAt: timestamp("created_at")
    .notNull()
    .default(sql`now()`),
});

export type IAPTransaction = typeof iapTransactions.$inferSelect;
export type InsertIAPTransaction = typeof iapTransactions.$inferInsert;
