import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  text,
  time,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/** Better Auth core tables (names match Better Auth drizzle adapter defaults). */
export const baUser = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
});

export const baSession = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => baUser.id, { onDelete: "cascade" }),
});

export const baAccount = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => baUser.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", {
    withTimezone: true,
  }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
    withTimezone: true,
  }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
});

export const baVerification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

/** App tables — aligned with scripts/001_create_users_and_readings.sql (sans auth.users FK). */
export const profiles = pgTable("profiles", {
  id: text("id")
    .primaryKey()
    .references(() => baUser.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  accountType: text("account_type").notNull().default("guest"),
  birthName: text("birth_name"),
  birthDate: date("birth_date"),
  birthTime: time("birth_time"),
  birthPlace: text("birth_place"),
  birthCountry: text("birth_country"),
  gender: text("gender"),
  membershipPurchasedAt: timestamp("membership_purchased_at", {
    withTimezone: true,
  }),
  stripeCustomerId: text("stripe_customer_id"),
  stripePaymentId: text("stripe_payment_id"),
  readingsThisYear: integer("readings_this_year").default(0),
  lastReadingDate: date("last_reading_date"),
  yearStarted: integer("year_started"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  privacyConsentAt: timestamp("privacy_consent_at", { withTimezone: true }),
  dataRetentionConsent: boolean("data_retention_consent").default(false),
});

export const readings = pgTable("readings", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  spreadType: text("spread_type").notNull(),
  spreadName: text("spread_name").notNull(),
  cards: jsonb("cards").notNull(),
  aiInterpretation: text("ai_interpretation"),
  question: text("question"),
  userNotes: text("user_notes"),
  astrologicalContext: jsonb("astrological_context"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  isFavorited: boolean("is_favorited").default(false),
});

export const betterAuthSchema = {
  user: baUser,
  session: baSession,
  account: baAccount,
  verification: baVerification,
};