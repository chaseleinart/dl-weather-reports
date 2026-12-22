import { loadEnvConfig } from "@next/env";
import { db, pool } from "../src/db/client";
import { weatherReferences } from "../src/db/schema";
import { reportDate } from "../src/validation";
import { fetchLaWeather } from "../src/weather";

async function main() {
  loadEnvConfig(process.cwd(), true);
  const dates = [...new Set(process.argv.slice(2).map((date) => reportDate.parse(date)))];
  if (!dates.length) throw new Error("Supply one or more report dates as YYYY-MM-DD.");
  try {
    for (const date of dates) {
      const reference = await fetchLaWeather(date);
      await db().insert(weatherReferences).values(reference).onConflictDoUpdate({
        target: weatherReferences.reportDate,
        set: reference,
      });
      console.log(`${date} LA ERA5-Land ${reference.minimumC}–${reference.maximumC} °C`);
    }
  } finally {
    if (process.env.DATABASE_URL) await pool().end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
