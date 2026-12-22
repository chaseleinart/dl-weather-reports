CREATE TYPE "public"."source_disposition" AS ENUM('candidate', 'report', 'interlude', 'ambiguous', 'excluded');--> statement-breakpoint
CREATE TYPE "public"."revision_state" AS ENUM('draft', 'reviewed', 'published', 'superseded');--> statement-breakpoint
CREATE TYPE "public"."source_kind" AS ENUM('recovered', 'youtube');--> statement-breakpoint
CREATE TYPE "public"."temperature_kind" AS ENUM('current', 'high', 'low', 'unclear');--> statement-breakpoint
CREATE TABLE "report_revisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sourceId" text NOT NULL,
	"importKey" text,
	"basedOnId" uuid,
	"state" "revision_state" DEFAULT 'draft' NOT NULL,
	"reportDate" date NOT NULL,
	"conditions" text NOT NULL,
	"temperatureF" double precision,
	"temperatureKind" "temperature_kind",
	"summary" text NOT NULL,
	"evidence" text NOT NULL,
	"evidenceUrl" text,
	"reviewedAt" timestamp with time zone,
	CONSTRAINT "report_revisions_importKey_unique" UNIQUE("importKey")
);
--> statement-breakpoint
CREATE TABLE "source_assets" (
	"id" text PRIMARY KEY NOT NULL,
	"kind" "source_kind" NOT NULL,
	"title" text NOT NULL,
	"sourceUrl" text,
	"checksum" text,
	"uploadDate" date,
	"candidateDate" date,
	"disposition" "source_disposition" NOT NULL,
	"mediaHandling" text NOT NULL,
	"notes" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "weather_reference" (
	"reportDate" date PRIMARY KEY NOT NULL,
	"dataset" text NOT NULL,
	"timezone" text NOT NULL,
	"requestedLatitude" double precision NOT NULL,
	"requestedLongitude" double precision NOT NULL,
	"gridLatitude" double precision NOT NULL,
	"gridLongitude" double precision NOT NULL,
	"minimumC" double precision NOT NULL,
	"maximumC" double precision NOT NULL,
	"fetchedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "report_revisions" ADD CONSTRAINT "report_revisions_sourceId_source_assets_id_fk" FOREIGN KEY ("sourceId") REFERENCES "public"."source_assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "archive_date_lookup" ON "report_revisions" USING btree ("reportDate","state");--> statement-breakpoint
CREATE UNIQUE INDEX "one_published_revision_per_source" ON "report_revisions" USING btree ("sourceId") WHERE "report_revisions"."state" = 'published';--> statement-breakpoint
CREATE UNIQUE INDEX "source_checksum_unique" ON "source_assets" USING btree ("checksum");