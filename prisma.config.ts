import { defineConfig } from "prisma/config";

/**
 * Prisma CLI configuration (replaces the deprecated `package.json#prisma` block).
 * - schema path (same as the default)
 * - seed command for `npx prisma db seed`
 * The datasource URL itself stays in schema.prisma (`file:./development.db`,
 * resolved relative to the schema directory).
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
});
