import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "./db/client";
import { revisions, sources, weatherReferences } from "./db/schema";
import { pilotInput, reportInput } from "./validation";

export async function importPilot(input: unknown) {
  const pilot = pilotInput.parse(input);
  return db().transaction(async (tx) => {
    const counts = { sources: 0, drafts: 0 };
    for (const source of pilot.sources) {
      const inserted = await tx.insert(sources).values(source).onConflictDoNothing().returning({ id: sources.id });
      counts.sources += inserted.length;
    }
    for (const { sourceId, importKey, report } of pilot.drafts) {
      const inserted = await tx.insert(revisions).values({ sourceId, importKey, ...report })
        .onConflictDoNothing({ target: revisions.importKey }).returning({ id: revisions.id });
      counts.drafts += inserted.length;
    }
    return counts;
  });
}

export async function approveDraft(id: string, input: unknown) {
  const changes = reportInput.parse(input);
  return db().transaction(async (tx) => {
    const [draft] = await tx.select({ sourceId: revisions.sourceId }).from(revisions).where(eq(revisions.id, id));
    if (!draft) return null;

    // Serialize approvals for one source and claim the draft exactly once.
    await tx.select({ id: sources.id }).from(sources).where(eq(sources.id, draft.sourceId)).for("update");
    const [claimed] = await tx.update(revisions).set({ state: "reviewed" })
      .where(and(eq(revisions.id, id), eq(revisions.state, "draft"))).returning({ id: revisions.id });
    if (!claimed) return null;

    await tx.update(revisions).set({ state: "superseded" })
      .where(and(eq(revisions.sourceId, draft.sourceId), eq(revisions.state, "published")));
    await tx.update(sources).set({ disposition: "report" }).where(eq(sources.id, draft.sourceId));
    const [published] = await tx.insert(revisions).values({
      ...changes, sourceId: draft.sourceId, basedOnId: id, state: "published", reviewedAt: new Date(),
    }).returning({ reportDate: revisions.reportDate });
    return published;
  });
}

function entries() {
  return db().select({ report: revisions, source: sources })
    .from(revisions).innerJoin(sources, eq(revisions.sourceId, sources.id));
}

export function publishedDates() {
  return db().selectDistinct({ date: revisions.reportDate }).from(revisions)
    .where(eq(revisions.state, "published")).orderBy(desc(revisions.reportDate));
}

export function publishedReports(date: string) {
  return entries().where(and(eq(revisions.state, "published"), eq(revisions.reportDate, date)))
    .orderBy(revisions.sourceId);
}

export function reviewQueue() {
  return entries().where(eq(revisions.state, "draft")).orderBy(revisions.reportDate, revisions.sourceId);
}

export async function getDraft(id: string) {
  const [item] = await entries().where(and(eq(revisions.state, "draft"), eq(revisions.id, id)));
  return item;
}

export async function referenceForDates(dates: string[]) {
  if (!dates.length) return [];
  return db().select().from(weatherReferences).where(inArray(weatherReferences.reportDate, dates));
}
