import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/lib/db/schema";

let cachedDb: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL?.trim();
  return url || null;
}

export function getDb() {
  const url = getDatabaseUrl();
  if (!url) {
    return null;
  }

  if (!cachedDb) {
    const client = postgres(url, { max: 10 });
    cachedDb = drizzle(client, { schema });
  }

  return cachedDb;
}