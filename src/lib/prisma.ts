import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/**
 * Vercel serverless functions run from a read-only bundle. There, the seeded
 * SQLite database (shipped with the deployment via outputFileTracingIncludes)
 * is cloned into the writable /tmp directory once per lambda instance and the
 * client is pointed at the clone — writes (exam attempts, XP, notes) live for
 * the lifetime of that instance.
 *
 * Everywhere else (local dev, `next start`, CI prerender without VERCEL) the
 * default schema-relative resolution is used, which requires no override.
 */
function vercelDatabaseUrl(): string | undefined {
  if (!process.env.VERCEL) return undefined;
  const bundledDb = path.join(process.cwd(), "prisma", "development.db");
  if (!fs.existsSync(bundledDb)) return undefined;
  const tmpDb = path.join("/tmp", "redteamdeck-development.db");
  if (!fs.existsSync(tmpDb)) {
    const staging = `${tmpDb}.${process.pid}.tmp`;
    try {
      fs.copyFileSync(bundledDb, staging);
      fs.renameSync(staging, tmpDb); // atomic swap; losing a race is harmless
    } catch {
      try {
        fs.unlinkSync(staging);
      } catch {
        /* another worker already produced the clone */
      }
    }
  }
  return `file:${tmpDb}`;
}

const datasourceUrl = vercelDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: ["error", "warn"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
