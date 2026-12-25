import prisma from "@/lib/prisma";
import { awardXp } from "@/lib/xp";

/**
 * Achievements system.
 *
 * The catalog below is the single source of truth — seeded verbatim into the
 * Achievement table and rendered on /achievements. The evaluator derives every
 * stat from the live DB (progress tables + XpLedger) and unlocks anything newly
 * satisfied. Bonus XP is awarded through the ledger with idemKey `ach:<id>`,
 * so unlocks are exactly-once even if evaluation races.
 *
 * This module contains NO secrets (no flags, no answers).
 */

export type Tier = "bronze" | "silver" | "gold" | "platinum";

export interface AchievementSeed {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon key
  category: "progression" | "workbench" | "ctf" | "bounty" | "drills" | "certify" | "intel" | "xp" | "daily";
  tier: Tier;
  xp: number;
  order: number;
}

export const ACHIEVEMENTS: AchievementSeed[] = [
  // ── Academy progression ──
  { id: "first-steps", title: "First Steps", description: "Complete your first Academy lesson.", icon: "BookOpen", category: "progression", tier: "bronze", xp: 50, order: 1 },
  { id: "course-complete", title: "Course Complete", description: "Finish every lesson of one Academy course.", icon: "BookMarked", category: "progression", tier: "bronze", xp: 100, order: 2 },
  { id: "lesson-centurion", title: "Lesson Centurion", description: "Complete 100 Academy lessons.", icon: "Library", category: "progression", tier: "silver", xp: 300, order: 3 },
  { id: "scholar", title: "Scholar of the Range", description: "Complete 200 Academy lessons.", icon: "LibraryBig", category: "progression", tier: "gold", xp: 600, order: 4 },
  { id: "path-master", title: "Path Master", description: "Complete every course in one learning path.", icon: "GraduationCap", category: "progression", tier: "gold", xp: 500, order: 5 },
  // ── Workbenches ──
  { id: "bench-warmer", title: "Bench Warmer", description: "Solve your first workbench task.", icon: "Wrench", category: "workbench", tier: "bronze", xp: 50, order: 10 },
  { id: "full-bench", title: "Full Bench", description: "Solve every task across all seven workbenches.", icon: "Hammer", category: "workbench", tier: "platinum", xp: 900, order: 11 },
  // ── CTF ──
  { id: "flag-planted", title: "Flag Planted", description: "Capture your first CTF flag.", icon: "Flag", category: "ctf", tier: "bronze", xp: 50, order: 20 },
  { id: "first-blood", title: "First Blood", description: "Be the first solver of any CTF challenge or machine stage.", icon: "Droplets", category: "ctf", tier: "silver", xp: 150, order: 21 },
  { id: "arena-sweeper", title: "Arena Sweeper", description: "Solve every challenge in the CTF arena.", icon: "Swords", category: "ctf", tier: "gold", xp: 600, order: 22 },
  { id: "foothold", title: "Foothold", description: "Clear every stage of one CTF machine.", icon: "Server", category: "ctf", tier: "silver", xp: 150, order: 23 },
  { id: "range-overlord", title: "Range Overlord", description: "Fully compromise every machine in the range.", icon: "Crown", category: "ctf", tier: "platinum", xp: 1000, order: 24 },
  // ── Bounty ──
  { id: "paid-researcher", title: "Paid Researcher", description: "Get your first bug bounty report triaged as valid.", icon: "Bug", category: "bounty", tier: "bronze", xp: 75, order: 30 },
  { id: "bounty-machine", title: "Bounty Machine", description: "Collect 10 triaged-valid bounty rewards.", icon: "HandCoins", category: "bounty", tier: "silver", xp: 300, order: 31 },
  // ── Drills ──
  { id: "half-gauntlet", title: "Half Gauntlet", description: "Solve 50 GAUNTLET-100 skill checks.", icon: "Zap", category: "drills", tier: "silver", xp: 300, order: 40 },
  { id: "gauntlet-slayer", title: "Gauntlet Slayer", description: "Solve all 100 GAUNTLET-100 skill checks.", icon: "Flame", category: "drills", tier: "platinum", xp: 1200, order: 41 },
  // ── Certifications ──
  { id: "first-cert", title: "Certified", description: "Pass your first certification exam.", icon: "Award", category: "certify", tier: "silver", xp: 250, order: 50 },
  { id: "cert-collector", title: "Cert Collector", description: "Pass five different certification exams.", icon: "Medal", category: "certify", tier: "gold", xp: 750, order: 51 },
  { id: "all-domain-operator", title: "All-Domain Operator", description: "Pass the AOC-900 All-Domain Operator exam — every domain, one sitting.", icon: "BrainCircuit", category: "certify", tier: "platinum", xp: 2000, order: 52 },
  // ── Intel & VAPT ──
  { id: "case-analyst", title: "Case Analyst", description: "Solve 5 intel-center case quizzes.", icon: "Newspaper", category: "intel", tier: "bronze", xp: 75, order: 60 },
  { id: "case-archivist", title: "Case Archivist", description: "Solve every intel-center case quiz.", icon: "FileSearch", category: "intel", tier: "silver", xp: 300, order: 61 },
  { id: "engagement-pro", title: "Engagement Pro", description: "Pass every phase of the VAPT engagement simulator.", icon: "Briefcase", category: "intel", tier: "gold", xp: 500, order: 62 },
  // ── Model Council (v4) ──
  { id: "council-convener", title: "Council Convener", description: "Convene the Model Council — ten frontier AI personas deliberate on your question.", icon: "Gavel", category: "intel", tier: "bronze", xp: 75, order: 63 },
  { id: "full-quorum", title: "Full Quorum", description: "Run a five-seat round table of the Model Council.", icon: "Users", category: "intel", tier: "silver", xp: 200, order: 64 },
  { id: "model-whisperer", title: "Model Whisperer", description: "Hear answers from all ten frontier model personas across your convenings.", icon: "Cpu", category: "intel", tier: "gold", xp: 600, order: 65 },
  // ── XP depth ──
  { id: "deep-operator", title: "Deep Operator", description: "Earn 10,000 total XP.", icon: "TrendingUp", category: "xp", tier: "silver", xp: 400, order: 70 },
  { id: "red-legend", title: "Red Legend", description: "Earn 25,000 total XP.", icon: "Star", category: "xp", tier: "gold", xp: 1000, order: 71 },
  // ── Daily ops ──
  { id: "daily-regular", title: "Daily Regular", description: "Complete daily objectives on 10 different days.", icon: "CalendarCheck", category: "daily", tier: "silver", xp: 300, order: 80 },
  { id: "daily-devoted", title: "Daily Devoted", description: "Complete daily objectives on 30 different days.", icon: "CalendarDays", category: "daily", tier: "gold", xp: 750, order: 81 },
  { id: "streak-week", title: "On a Roll", description: "Keep a 7-day XP streak alive.", icon: "Flame", category: "daily", tier: "silver", xp: 350, order: 82 },
  { id: "streak-month", title: "Unstoppable", description: "Keep a 30-day XP streak alive.", icon: "Sparkles", category: "daily", tier: "platinum", xp: 1500, order: 83 },
];

// ───────────────────────── evaluator ─────────────────────────

type Stats = {
  lessons: number;
  coursesFully: number;
  pathsFully: number;
  workbench: number;
  workbenchTotal: number;
  ctf: number;
  ctfTotal: number;
  blood: number;
  machinesFull: number;
  machinesTotal: number;
  gauntlet: number;
  gauntletTotal: number;
  bountyValid: number;
  certsPassed: number;
  aocPassed: boolean;
  intelQuizzes: number;
  intelTotal: number;
  vaptPassed: number;
  vaptTotal: number;
  xp: number;
  dailyDays: number;
  streakDays: number;
  councilSessions: number;
  councilModels: number;
  councilRoundtable: boolean;
};

function utcDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Current XP streak: consecutive UTC days (ending today or yesterday) with >= 1 ledger row. */
export function streakFromDays(daySet: Set<string>): number {
  const today = utcDay(new Date());
  const yesterday = utcDay(new Date(Date.now() - 86400000));
  let cursor = daySet.has(today) ? today : daySet.has(yesterday) ? yesterday : null;
  if (!cursor) return 0;
  let streak = 0;
  while (daySet.has(cursor)) {
    streak++;
    cursor = utcDay(new Date(new Date(cursor + "T00:00:00Z").getTime() - 86400000));
  }
  return streak;
}

export async function gatherStats(userId: string): Promise<Stats> {
  const day = (d: Date) => utcDay(d);
  const [
    user,
    completedRows,
    allLessons,
    courseLessonCounts,
    pathCourses,
    wbTotal,
    wbSolved,
    ctfTotal,
    ctfSolved,
    machines,
    stageSolves,
    gauntletTotal,
    gauntletSolved,
    validReports,
    certAttempts,
    intelTotal,
    intelSolved,
    vaptTotal,
    vaptPassed,
    ledger,
    councilSessions,
    councilMsgs,
  ] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { xp: true } }),
    prisma.lessonProgress.findMany({ where: { userId, completed: true }, select: { lessonId: true } }),
    prisma.lesson.findMany({ select: { id: true, courseId: true, course: { select: { pathId: true } } } }),
    prisma.lesson.groupBy({ by: ["courseId"], _count: { _all: true } }),
    prisma.course.findMany({ select: { id: true, pathId: true } }),
    prisma.workbenchTask.count(),
    prisma.workbenchSolve.count({ where: { userId } }),
    prisma.ctfChallenge.count(),
    prisma.ctfSolve.findMany({ where: { userId }, select: { isBlood: true } }),
    prisma.ctfMachine.findMany({ select: { slug: true, stages: true } }),
    prisma.machineStageSolve.findMany({ where: { userId }, select: { machineSlug: true, isBlood: true } }),
    prisma.gauntletItem.count(),
    prisma.gauntletSolve.count({ where: { userId } }),
    prisma.bountyReport.count({ where: { userId, status: "triaged-valid" } }),
    prisma.examAttempt.findMany({ where: { userId, passed: true }, select: { examSlug: true } }),
    prisma.intelQuiz.count(),
    prisma.intelQuizSolve.count({ where: { userId } }),
    prisma.vaptPhase.count(),
    prisma.vaptProgress.count({ where: { userId, passed: true } }),
    prisma.xpLedger.findMany({ where: { userId }, select: { idemKey: true, createdAt: true } }),
    prisma.councilSession.count({ where: { userId } }),
    prisma.councilMessage.findMany({ where: { session: { userId } }, select: { modelKey: true } }),
  ]);

  // courses fully completed (join in JS — LessonProgress.lessonId is a plain string FK)
  const lessonById = new Map(allLessons.map((l) => [l.id, l]));
  const doneByCourse = new Map<number, number>();
  for (const r of completedRows) {
    const l = lessonById.get(r.lessonId);
    if (l) doneByCourse.set(l.courseId, (doneByCourse.get(l.courseId) ?? 0) + 1);
  }
  const totalByCourse = new Map(courseLessonCounts.map((g) => [g.courseId, g._count._all]));
  const fullyDoneCourses = new Set<number>();
  for (const [courseId, done] of doneByCourse) {
    if (done >= (totalByCourse.get(courseId) ?? Infinity)) fullyDoneCourses.add(courseId);
  }
  // paths fully completed
  const coursesByPath = new Map<number, number[]>();
  for (const c of pathCourses) coursesByPath.set(c.pathId, [...(coursesByPath.get(c.pathId) ?? []), c.id]);
  let pathsFully = 0;
  for (const ids of coursesByPath.values()) if (ids.every((id) => fullyDoneCourses.has(id))) pathsFully++;

  // machines fully completed
  const stagesByMachine = machines.map((m) => ({ slug: m.slug, count: JSON.parse(m.stages as string).length }));
  const stageDone = new Map<string, number>();
  for (const s of stageSolves) stageDone.set(s.machineSlug, (stageDone.get(s.machineSlug) ?? 0) + 1);
  const machinesFull = stagesByMachine.filter((m) => (stageDone.get(m.slug) ?? 0) >= m.count).length;

  const activeDays = new Set(ledger.map((r) => day(r.createdAt)));
  // ledger idemKeys are stored as `${userId}:${idemKey}` — strip the user prefix
  const dailyDays = new Set(
    ledger
      .map((r) => (r.idemKey.startsWith(`${userId}:`) ? r.idemKey.slice(userId.length + 1) : r.idemKey))
      .filter((k) => k.startsWith("daily:"))
      .map((k) => k.split(":")[1])
  );

  return {
    lessons: completedRows.length,
    coursesFully: fullyDoneCourses.size,
    pathsFully,
    workbench: wbSolved,
    workbenchTotal: wbTotal,
    ctf: ctfSolved.length,
    ctfTotal,
    blood: [...ctfSolved, ...stageSolves].filter((s) => s.isBlood).length,
    machinesFull,
    machinesTotal: machines.length,
    gauntlet: gauntletSolved,
    gauntletTotal,
    bountyValid: validReports,
    certsPassed: new Set(certAttempts.map((a) => a.examSlug)).size,
    aocPassed: certAttempts.some((a) => a.examSlug === "aoc-900"),
    intelQuizzes: intelSolved,
    intelTotal,
    vaptPassed,
    vaptTotal: vaptTotal,
    xp: user?.xp ?? 0,
    dailyDays: dailyDays.size,
    streakDays: streakFromDays(activeDays),
    councilSessions,
    councilModels: new Set(councilMsgs.map((m) => m.modelKey).filter((k) => k && k !== "chair")).size,
    councilRoundtable: await prisma.councilSession.count({ where: { userId, mode: "roundtable" } }).then((c) => c > 0),
  };
}

function satisfiedIds(s: Stats): string[] {
  const out: string[] = [];
  const add = (cond: boolean, id: string) => cond && out.push(id);
  add(s.lessons >= 1, "first-steps");
  add(s.coursesFully >= 1, "course-complete");
  add(s.lessons >= 100, "lesson-centurion");
  add(s.lessons >= 200, "scholar");
  add(s.pathsFully >= 1, "path-master");
  add(s.workbench >= 1, "bench-warmer");
  add(s.workbenchTotal > 0 && s.workbench >= s.workbenchTotal, "full-bench");
  add(s.ctf >= 1, "flag-planted");
  add(s.blood >= 1, "first-blood");
  add(s.ctfTotal > 0 && s.ctf >= s.ctfTotal, "arena-sweeper");
  add(s.machinesFull >= 1, "foothold");
  add(s.machinesTotal > 0 && s.machinesFull >= s.machinesTotal, "range-overlord");
  add(s.bountyValid >= 1, "paid-researcher");
  add(s.bountyValid >= 10, "bounty-machine");
  add(s.gauntlet >= 50, "half-gauntlet");
  add(s.gauntletTotal > 0 && s.gauntlet >= s.gauntletTotal, "gauntlet-slayer");
  add(s.certsPassed >= 1, "first-cert");
  add(s.certsPassed >= 5, "cert-collector");
  add(s.aocPassed, "all-domain-operator");
  add(s.intelQuizzes >= 5, "case-analyst");
  add(s.intelTotal > 0 && s.intelQuizzes >= s.intelTotal, "case-archivist");
  add(s.vaptTotal > 0 && s.vaptPassed >= s.vaptTotal, "engagement-pro");
  add(s.councilSessions >= 1, "council-convener");
  add(s.councilRoundtable, "full-quorum");
  add(s.councilModels >= 10, "model-whisperer");
  add(s.xp >= 10000, "deep-operator");
  add(s.xp >= 25000, "red-legend");
  add(s.dailyDays >= 10, "daily-regular");
  add(s.dailyDays >= 30, "daily-devoted");
  add(s.streakDays >= 7, "streak-week");
  add(s.streakDays >= 30, "streak-month");
  return out;
}

/**
 * Evaluate + unlock. Called opportunistically from awardXp after every real
 * award (never for ach:/daily: bonus keys themselves — no recursion).
 * Returns the ids unlocked in THIS evaluation (new unlocks only).
 */
export async function evaluateAchievements(userId: string): Promise<string[]> {
  try {
    const [stats, unlockedRows] = await Promise.all([
      gatherStats(userId),
      prisma.userAchievement.findMany({ where: { userId }, select: { achievementId: true } }),
    ]);
    const already = new Set(unlockedRows.map((r) => r.achievementId));
    const newly = satisfiedIds(stats).filter((id) => !already.has(id));
    for (const id of newly) {
      const ach = ACHIEVEMENTS.find((a) => a.id === id);
      if (!ach) continue;
      try {
        await prisma.userAchievement.create({ data: { userId, achievementId: id } });
      } catch {
        continue; // unique race — someone else's evaluate got there first
      }
      await awardXp(userId, `ach:${id}`, ach.xp, `Achievement unlocked: ${ach.title}`);
    }
    return newly;
  } catch {
    return []; // never let gamification break the award path
  }
}
