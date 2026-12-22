import { sql } from "drizzle-orm";
import {
  date, doublePrecision, index, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";

export const sourceKind = pgEnum("source_kind", ["recovered", "youtube"]);
export const disposition = pgEnum("source_disposition", ["candidate", "report", "interlude", "ambiguous", "excluded"]);
export const revisionState = pgEnum("revision_state", ["draft", "reviewed", "published", "superseded"]);
export const temperatureKind = pgEnum("temperature_kind", ["current", "high", "low", "unclear"]);

export const sources = pgTable("source_assets", {
  id: text().primaryKey(),
  kind: sourceKind().notNull(),
  title: text().notNull(),
  sourceUrl: text(),
  checksum: text(),
  uploadDate: date(),
  candidateDate: date(),
  disposition: disposition().notNull(),
  mediaHandling: text().notNull(),
  notes: text().notNull(),
}, (table) => [uniqueIndex("source_checksum_unique").on(table.checksum)]);

export const revisions = pgTable("report_revisions", {
  id: uuid().defaultRandom().primaryKey(),
  sourceId: text().notNull().references(() => sources.id),
  importKey: text().unique(),
  basedOnId: uuid(),
  state: revisionState().notNull().default("draft"),
  reportDate: date().notNull(),
  conditions: text().notNull(),
  temperatureF: doublePrecision(),
  temperatureKind: temperatureKind(),
  summary: text().notNull(),
  evidence: text().notNull(),
  evidenceUrl: text(),
  reviewedAt: timestamp({ withTimezone: true }),
}, (table) => [
  index("archive_date_lookup").on(table.reportDate, table.state),
  uniqueIndex("one_published_revision_per_source")
    .on(table.sourceId)
    .where(sql`${table.state} = 'published'`),
]);

export const weatherReferences = pgTable("weather_reference", {
  reportDate: date().primaryKey(),
  dataset: text().notNull(),
  timezone: text().notNull(),
  requestedLatitude: doublePrecision().notNull(),
  requestedLongitude: doublePrecision().notNull(),
  gridLatitude: doublePrecision().notNull(),
  gridLongitude: doublePrecision().notNull(),
  minimumC: doublePrecision().notNull(),
  maximumC: doublePrecision().notNull(),
  fetchedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
});
