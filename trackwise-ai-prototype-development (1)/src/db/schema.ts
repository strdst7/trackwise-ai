import {
  pgTable,
  serial,
  varchar,
  integer,
  real,
  text,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const assets = pgTable("assets", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 64 }).notNull().unique(),
  type: varchar("type", { length: 80 }).notNull(),
  location: varchar("location", { length: 80 }).notNull(),
  status: varchar("status", { length: 40 }).notNull().default("Available"),
  rfidTag: varchar("rfid_tag", { length: 64 }).notNull(),
  batteryPct: integer("battery_pct").notNull().default(96),
  lastScanSource: varchar("last_scan_source", { length: 48 })
    .notNull()
    .default("RFID Gate"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const inventory = pgTable("inventory", {
  id: serial("id").primaryKey(),
  sku: varchar("sku", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  category: varchar("category", { length: 64 }).notNull().default("PPE"),
  quantity: integer("quantity").notNull(),
  parLevel: integer("par_level").notNull().default(100),
  hourlyBurnRate: real("hourly_burn_rate").notNull().default(4.5),
  location: varchar("location", { length: 80 }).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const recommendations = pgTable("recommendations", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  confidence: integer("confidence").notNull(),
  priority: varchar("priority", { length: 32 }).notNull().default("HIGH"),
  sourceLocation: varchar("source_location", { length: 80 }).notNull(),
  targetLocation: varchar("target_location", { length: 80 }).notNull(),
  assetType: varchar("asset_type", { length: 80 }).notNull(),
  quantity: integer("quantity").notNull().default(1),
  status: varchar("status", { length: 32 }).notNull().default("Active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  status: varchar("status", { length: 32 }).notNull().default("Created"),
  assignedTo: varchar("assigned_to", { length: 120 })
    .notNull()
    .default("Unassigned"),
  priority: varchar("priority", { length: 32 }).notNull().default("HIGH"),
  sourceLocation: varchar("source_location", { length: 80 })
    .notNull()
    .default("Ward C"),
  targetLocation: varchar("target_location", { length: 80 })
    .notNull()
    .default("Ward B"),
  assetType: varchar("asset_type", { length: 80 })
    .notNull()
    .default("Wheelchair"),
  quantity: integer("quantity").notNull().default(4),
  recommendationId: integer("recommendation_id"),
  verificationMethod: varchar("verification_method", { length: 64 })
    .notNull()
    .default("Ultra5G RFID Gate"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const riskAssessments = pgTable("risk_assessments", {
  id: serial("id").primaryKey(),
  location: varchar("location", { length: 80 }).notNull().unique(),
  assetType: varchar("asset_type", { length: 80 })
    .notNull()
    .default("Wheelchair"),
  availableCount: integer("available_count").notNull().default(8),
  expectedDemand: integer("expected_demand").notNull().default(7),
  predictedShortage: integer("predicted_shortage").notNull().default(0),
  score: integer("score").notNull(),
  confidence: integer("confidence").notNull().default(93),
  prediction: text("prediction").notNull(),
  surgeActive: boolean("surge_active").notNull().default(false),
  mitigated: boolean("mitigated").notNull().default(false),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const telemetryEvents = pgTable("telemetry_events", {
  id: serial("id").primaryKey(),
  channel: varchar("channel", { length: 48 }).notNull(),
  location: varchar("location", { length: 80 }).notNull(),
  assetCode: varchar("asset_code", { length: 64 }).notNull(),
  latencyMs: real("latency_ms").notNull().default(4.6),
  message: text("message").notNull(),
  severity: varchar("severity", { length: 24 }).notNull().default("info"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type AssetRow = typeof assets.$inferSelect;
export type NewAssetRow = typeof assets.$inferInsert;
export type InventoryRow = typeof inventory.$inferSelect;
export type RecommendationRow = typeof recommendations.$inferSelect;
export type TaskRow = typeof tasks.$inferSelect;
export type RiskAssessmentRow = typeof riskAssessments.$inferSelect;
export type TelemetryEventRow = typeof telemetryEvents.$inferSelect;
