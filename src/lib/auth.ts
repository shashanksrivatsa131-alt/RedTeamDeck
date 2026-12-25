import prisma from "@/lib/prisma";
import type { User } from "@prisma/client";

/**
 * Login-free operation.
 *
 * The range runs as a single shared operator profile — there is no login,
 * registration or session machinery anywhere on the platform. Every visitor
 * IS the operator: progress, XP, notes and exam attempts all attach to the
 * default account, auto-provisioned on first use (and normally created by
 * the seed). This keeps every server-graded surface (XP ledger, attempts,
 * notes, leaderboard vs. synthetic rivals) fully functional with zero auth.
 */

const DEFAULT_USERNAME = "operator";
const DEFAULT_DISPLAY = "operator";

/** The one and only range operator. Never null — auto-provisions on first call. */
export async function getCurrentUser(): Promise<User> {
  const existing = await prisma.user.findUnique({ where: { username: DEFAULT_USERNAME } });
  if (existing) return existing;
  return prisma.user.upsert({
    where: { username: DEFAULT_USERNAME },
    create: {
      username: DEFAULT_USERNAME,
      passwordHash: "!", // login-free: no password is ever checked
      displayName: DEFAULT_DISPLAY,
      role: "student",
      xp: 0,
    },
    update: {},
  });
}
