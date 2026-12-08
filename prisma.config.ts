import "dotenv/config";
import { defineConfig } from "prisma/config";

/**
 * Prisma 7 configuration.
 * The connection URL lives here (not in schema.prisma) and is read from .env / .env.local.
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Not using env() here: it throws when DATABASE_URL is missing, which would break
    // `prisma generate` (run on npm install) before .env exists. Migrate/seed still need it set.
    url: process.env.DATABASE_URL ?? "",
  },
});