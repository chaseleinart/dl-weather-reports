import { readFile } from "node:fs/promises";
import { loadEnvConfig } from "@next/env";
import { importPilot } from "../src/archive";
import { pool } from "../src/db/client";

async function main() {
  const manifest = process.argv[2] ?? "data/pilot.json";
  loadEnvConfig(process.cwd(), true);
  const input: unknown = JSON.parse(await readFile(manifest, "utf8"));
  try {
    console.log(await importPilot(input));
  } finally {
    if (process.env.DATABASE_URL) await pool().end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
