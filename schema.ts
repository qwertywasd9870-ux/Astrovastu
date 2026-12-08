import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  service: text("service").notNull(),
  mode: text("mode").notNull(), // "online" | "offline"
  preferredDate: text("preferred_date"),
  preferredSlot: text("preferred_slot"),
  message: text("message"),
  status: text("status").notNull().default("new"),
  amountInr: integer("amount_inr"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
