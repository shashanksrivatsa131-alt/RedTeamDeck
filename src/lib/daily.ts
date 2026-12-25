import prisma from "@/lib/prisma";
import { awardXp } from "@/lib/xp";
import { streakFromDays } from "@/lib/achievements";

/**
 * Daily Ops — three rotating objectives per UTC day, derived entirely from the
 * XpLedger (no separate progress table: an objective's progress is simply how
 * many matching awards the user earned today). Bonus XP is idempotent per day
 * via ledger key `daily:<day>:<objectiveKey>`.
 *
 * This module contains NO secrets.
 */

export interface DailyObjective {
  key: string;
  label: string;
  hint: string;
  href: string;
  prefix: string; // ledger idemKey prefix this objective counts
  excludePrefix?: string; // keys that must NOT count (e.g. exam:pass: vs exam:)
  need: number;
  xp: number;
}

const OBJECTIVE_POOL: DailyObjective[] = [
  { key: "lessons-2", label: "Clear 2 Academy lessons", hint: "Any two lessons, any course — Guided mode counts too.", href: "/academy", prefix: "lesson:", need: 2, xp: 100 },
  { key: "assessment-1", label: "Pass 1 course assessment", hint: "Score 4/5 or better on any course's five-question assessment.", href: "/academy", prefix: "exam:", excludePrefix: "exam:pass:", need: 1, xp: 120 },
  { key: "workbench-1", label: "Solve 1 workbench task", hint: "Any of the 35 graded tasks across the seven workbenches.", href: "/labs", prefix: "workbench:", need: 1, xp: 120 },
  { key: "ctf-1", label: "Capture 1 CTF flag", hint: "Any jeopardy challenge — the easy tier is a quick win.", href: "/ctf", prefix: "ctf:", need: 1, xp: 140 },
  { key: "machine-1", label: "Clear 1 machine stage", hint: "One stage of any multi-flag machine counts.", href: "/ctf", prefix: "machine:", need: 1, xp: 140 },
  { key: "gauntlet-3", label: "Solve 3 gauntlet checks", hint: "Three rapid checks, no hints — pick your strongest category.", href: "/gauntlet", prefix: "gauntlet:", need: 3, xp: 120 },
  { key: "bounty-1", label: "Land 1 valid bounty report", hint: "Find a planted bug and write it up so triage accepts it.", href: "/bounty", prefix: "bounty:", need: 1, xp: 150 },
  { key: "intel-1", label: "Review 1 breach case", hint: "Read a real-world case file and pass its comprehension quiz.", href: "/intel", prefix: "intel:", need: 1, xp: 110 },
  { key: "vapt-1", label: "Complete 1 VAPT phase", hint: "One phase of the simulated engagement at 70% or better.", href: "/vapt", prefix: "vapt:", need: 1, xp: 130 },
  { key: "cert-1", label: "Pass a certification exam", hint: "Any exam, 70% to pass — the 101s are the shortest route.", href: "/exam", prefix: "exam:pass:", need: 1, xp: 200 },
];

function djb2(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h;
}

export function utcDay(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10);
}

/** Deterministic 3-objective set for a given UTC day (stable across instances). */
export function pickObjectives(day: string): DailyObjective[] {
  const seed = djb2(day);
  const picked: DailyObjective[] = [];
  const used = new Set<number>();
  let i = 0;
  while (picked.length < 3 && i < 64) {
    const idx = (seed + i * 7 + ((seed >>> (i % 13)) % 5)) % OBJECTIVE_POOL.length;
    if (!used.has(idx)) {
      used.add(idx);
      picked.push(OBJECTIVE_POOL[idx]);
    }
    i++;
  }
  return picked;
}

export type DailyObjectiveState = DailyObjective & {
  progress: number;
  done: boolean;
  claimed: boolean;
};

export type DailyState = {
  day: string;
  objectives: DailyObjectiveState[];
  streak: number;
  bonusToday: number;
  history: { day: string; active: boolean }[]; // last 14 days, oldest first
};

function countKey(keys: string[], o: DailyObjective): number {
  return keys.filter((k) => k.startsWith(o.prefix) && (o.excludePrefix ? !k.startsWith(o.excludePrefix) : true)).length;
}

/** Ledger idemKeys are stored as `${userId}:${idemKey}` — strip the user prefix. */
function stripUser(idemKey: string, userId: string): string {
  return idemKey.startsWith(`${userId}:`) ? idemKey.slice(userId.length + 1) : idemKey;
}

export async function getDailyState(userId: string): Promise<DailyState> {
  const day = utcDay();
  const dayStart = new Date(day + "T00:00:00Z");
  const objectives = pickObjectives(day);
  const [todayRows, bonusRows, allRows] = await Promise.all([
    prisma.xpLedger.findMany({ where: { userId, createdAt: { gte: dayStart } }, select: { idemKey: true } }),
    prisma.xpLedger.findMany({ where: { userId, idemKey: { startsWith: `${userId}:daily:${day}:` } }, select: { idemKey: true, amount: true } }),
    prisma.xpLedger.findMany({ where: { userId }, select: { idemKey: true, createdAt: true } }),
  ]);
  const todayKeys = todayRows.map((r) => stripUser(r.idemKey, userId));
  const claimedKeys = new Set(bonusRows.map((r) => stripUser(r.idemKey, userId)));
  const bonusToday = bonusRows.reduce((s, r) => s + r.amount, 0);
  const activeDays = new Set(allRows.map((r) => utcDay(r.createdAt)));
  const history: { day: string; active: boolean }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = utcDay(new Date(Date.now() - i * 86400000));
    history.push({ day: d, active: activeDays.has(d) });
  }
  return {
    day,
    objectives: objectives.map((o) => {
      const progress = Math.min(countKey(todayKeys, o), o.need);
      return { ...o, progress, done: progress >= o.need, claimed: claimedKeys.has(`daily:${day}:${o.key}`) };
    }),
    streak: streakFromDays(activeDays),
    bonusToday,
    history,
  };
}

/**
 * Award any newly-completed objectives for today. Called opportunistically
 * from awardXp after every real award (never for ach:/daily: keys — no recursion).
 */
export async function dailyTick(userId: string): Promise<void> {
  try {
    const state = await getDailyState(userId);
    for (const o of state.objectives) {
      if (o.done && !o.claimed) {
        await awardXp(userId, `daily:${state.day}:${o.key}`, o.xp, `Daily objective: ${o.label}`);
      }
    }
  } catch {
    // never let the daily bonus break the award path
  }
}
