import "dotenv/config";
import path from "node:path";
import { defineConfig } from "prisma/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const dbUrl =
  process.env.DATABASE_URL ||
  `file:${path.join(process.cwd(), "prisma", "dev.db")}`;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: dbUrl },
  // adapter: required at runtime for `prisma migrate dev` under the new generator
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  adapter: (async () => new PrismaBetterSqlite3({ url: dbUrl })) as any,
} as Parameters<typeof defineConfig>[0]);
