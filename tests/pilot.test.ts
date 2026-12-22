import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import { approveDraft, importPilot, publishedReports, reviewQueue } from "../src/archive";
import { pool } from "../src/db/client";
import { dailyComparison, fetchLaWeather } from "../src/weather";

const evidence = {
  reportDate: "1901-03-02",
  conditions: "Overcast",
  temperatureF: 58,
  temperatureKind: "current",
  summary: "Synthetic pilot notes.",
  evidence: "Synthetic evidence.",
  evidenceUrl: null,
} as const;

after(async () => {
  if (process.env.DATABASE_URL) await pool().end();
});

test("import deduplicates sources and leaves drafts private until review", async () => {
  const sourceId = `test:${randomUUID()}`;
  const source = {
    id: sourceId,
    kind: "recovered",
    title: "Synthetic source",
    checksum: randomUUID().replaceAll("-", "").repeat(2),
    candidateDate: evidence.reportDate,
    disposition: "candidate",
    notes: "Fixture only",
    mediaHandling: "Synthetic media",
  };
  const input = {
    sources: [source, { ...source, id: `${sourceId}:alias` }],
    drafts: [{ sourceId, importKey: sourceId, report: evidence }],
  };

  assert.deepEqual(await importPilot(input), { sources: 1, drafts: 1 });
  assert.deepEqual(await importPilot(input), { sources: 0, drafts: 0 });
  assert.ok(!(await publishedReports(evidence.reportDate)).some(({ source }) => source.id === sourceId));

  const item = (await reviewQueue()).find(({ source }) => source.id === sourceId);
  assert.ok(item);
  const revised = { ...evidence, summary: "Editor-approved correction." };
  const outcomes = await Promise.all([approveDraft(item.report.id, revised), approveDraft(item.report.id, revised)]);
  assert.equal(outcomes.filter(Boolean).length, 1);
  assert.equal(outcomes.find(Boolean)?.reportDate, evidence.reportDate);
  assert.deepEqual(await importPilot(input), { sources: 0, drafts: 0 });

  const entry = (await publishedReports(evidence.reportDate)).find(({ source }) => source.id === sourceId);
  assert.equal(entry?.report.summary, revised.summary);
  assert.equal(entry.report.basedOnId, item.report.id);
  assert.equal(entry.source.disposition, "report");
});

test("only an explicit high or low yields a comparison with the daily range", () => {
  const reference = { minimumC: 10, maximumC: 20 };
  assert.equal(dailyComparison(evidence, reference), null);
  assert.equal(dailyComparison({ temperatureF: 80, temperatureKind: "unclear" }, reference), null);
  assert.deepEqual(dailyComparison({ temperatureF: 80, temperatureKind: "high" }, reference), {
    deltaF: 12,
    largeDifference: true,
    metric: "high",
  });
  assert.deepEqual(dailyComparison({ temperatureF: 47, temperatureKind: "low" }, reference), {
    deltaF: -3,
    largeDifference: false,
    metric: "low",
  });
});

test("weather ingestion checks the requested LA date and provider units", async () => {
  const response = {
    latitude: 34.1,
    longitude: -118.2,
    timezone: "America/Los_Angeles",
    daily_units: { temperature_2m_min: "°C", temperature_2m_max: "°C" },
    daily: { time: ["2020-05-11"], temperature_2m_min: [13], temperature_2m_max: [22] },
  };
  const stub: typeof fetch = async (request) => {
    const url = new URL(String(request));
    assert.equal(url.searchParams.get("models"), "era5_land");
    assert.equal(url.searchParams.get("timezone"), "America/Los_Angeles");
    return Response.json(response);
  };
  assert.equal((await fetchLaWeather("2020-05-11", stub)).maximumC, 22);
  await assert.rejects(fetchLaWeather("2020-05-12", stub), /Invalid LA weather/);
  await assert.rejects(fetchLaWeather("2020-05-11", async () => new Response(null, { status: 429 })), /429/);
});
