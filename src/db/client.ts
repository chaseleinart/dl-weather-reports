import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalDb = globalThis as typeof globalThis & { archivePool?: Pool };

export function pool() {
  if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL before accessing the archive.");
  return (globalDb.archivePool ??= new Pool({ connectionString: process.env.DATABASE_URL }));
}

export function db() {
  return drizzle(pool());
}
