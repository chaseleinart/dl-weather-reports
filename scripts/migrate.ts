import { loadEnvConfig } from "@next/env";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db, pool } from "../src/db/client";

async function main() {
  loadEnvConfig(process.cwd(), true);
  try {
    await migrate(db(), { migrationsFolder: "drizzle" });
    console.log("Archive migrations applied.");
  } finally {
    if (process.env.DATABASE_URL) await pool().end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
