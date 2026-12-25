import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

/**
 * Training Labs catalog helpers (server-only).
 * Every practical module on the platform is registered in the LabModule table
 * with learning metadata (skills + related Academy courses). These helpers feed
 * the /labs hub, the workbench learning panels and the course -> lab cross-links.
 */

export type LabCourseRef = { slug: string; code: string; title: string; href?: string };

export type LabPublic = {
  slug: string;
  moduleType: string;
  group: string;
  name: string;
  brief: string;
  icon: string;
  difficulty: string;
  skills: string[];
  relatedCourses: LabCourseRef[];
  href: string;
  order: number;
};

export type LabStats = {
  countLabel: string; // e.g. "4 tasks" | "24 challenges" | "20 questions"
  xpLabel?: string; // e.g. "440 XP"
  progress?: { done: number; total: number; label: string }; // user progress if signed in
  passed?: boolean; // exam labs: certification earned
};

export type LabWithStats = LabPublic & { stats: LabStats };

function parseLab(row: {
  slug: string; moduleType: string; group: string; name: string; brief: string;
  icon: string; difficulty: string; skills: string; relatedCourses: string;
  href: string; order: number;
}): LabPublic {
  return {
    slug: row.slug, moduleType: row.moduleType, group: row.group, name: row.name,
    brief: row.brief, icon: row.icon, difficulty: row.difficulty,
    skills: JSON.parse(row.skills) as string[],
    relatedCourses: JSON.parse(row.relatedCourses) as LabCourseRef[],
    href: row.href, order: row.order,
  };
}

/** slug -> /academy/<pathSlug>/<courseSlug> URL map, resolved from the live DB. */
async function courseUrlMap(): Promise<Map<string, string>> {
  const rows = await prisma.course.findMany({ select: { slug: true, path: { select: { slug: true } } } });
  return new Map(rows.map((r) => [r.slug, `/academy/${r.path.slug}/${r.slug}`]));
}

/** All registered training labs, ordered — related course refs resolved to real URLs. */
export async function getAllLabs(): Promise<LabPublic[]> {
  const [rows, urls] = await Promise.all([
    prisma.labModule.findMany({ orderBy: { order: "asc" } }),
    courseUrlMap(),
  ]);
  return rows.map((row) => {
    const lab = parseLab(row);
    lab.relatedCourses = lab.relatedCourses.map((c) => ({ ...c, href: urls.get(c.slug) }));
    return lab;
  });
}

/** Labs that reference a given Academy course in their learn-first links. */
export async function getLabsForCourse(courseSlug: string): Promise<LabPublic[]> {
  const all = await getAllLabs();
  return all.filter((l) => l.relatedCourses.some((c) => c.slug === courseSlug));
}

/** One lab by slug (workbench learning panel). */
export async function getLab(slug: string): Promise<LabPublic | null> {
  const [row, urls] = await Promise.all([
    prisma.labModule.findUnique({ where: { slug } }),
    courseUrlMap(),
  ]);
  if (!row) return null;
  const lab = parseLab(row);
  lab.relatedCourses = lab.relatedCourses.map((c) => ({ ...c, href: urls.get(c.slug) }));
  return lab;
}

/**
 * Full catalog enriched with live counts from the real content tables plus the
 * signed-in user's progress. Used by the /labs hub.
 */
export async function getLabCatalog(): Promise<LabWithStats[]> {
  const user = await getCurrentUser();
  const uid = user?.id;

  const [labs, wbTasks, wbSolves, ctf, ctfSolves, machines, stageSolves, programs, bugs, validReports, gauntletSolves, examQs, passedExams, allTaskIds, intelCases, intelSolved, vaptPhases, vaptPassed] =
    await Promise.all([
      getAllLabs(),
      prisma.workbenchTask.findMany({ select: { workbenchSlug: true, xp: true } }),
      uid ? prisma.workbenchSolve.findMany({ where: { userId: uid }, select: { taskId: true } }) : [],
      prisma.ctfChallenge.count(),
      uid ? prisma.ctfSolve.findMany({ where: { userId: uid }, select: { challengeSlug: true } }) : [],
      prisma.ctfMachine.findMany({ select: { slug: true } }),
      uid ? prisma.machineStageSolve.findMany({ where: { userId: uid }, select: { machineSlug: true } }) : [],
      prisma.bountyProgram.count(),
      prisma.bountyBug.count(),
      uid ? prisma.bountyReport.count({ where: { userId: uid, status: "triaged-valid" } }) : 0,
      uid ? prisma.gauntletSolve.count({ where: { userId: uid } }) : 0,
      prisma.examQuestion.findMany({ select: { examSlug: true } }),
      uid ? prisma.examAttempt.findMany({ where: { userId: uid, passed: true }, select: { examSlug: true } }) : [],
      prisma.workbenchTask.findMany({ select: { id: true, workbenchSlug: true } }),
      prisma.intelCase.count(),
      uid ? prisma.intelQuizSolve.count({ where: { userId: uid } }) : 0,
      prisma.vaptPhase.findMany({ select: { id: true } }),
      uid ? prisma.vaptProgress.count({ where: { userId: uid, passed: true } }) : 0,
    ]);

  const solvedTasks = new Set(wbSolves.map((s) => s.taskId));
  const taskStats = new Map<string, { total: number; xp: number; solved: number }>();
  for (const t of wbTasks) {
    const s = taskStats.get(t.workbenchSlug) ?? { total: 0, xp: 0, solved: 0 };
    s.total += 1;
    s.xp += t.xp;
    taskStats.set(t.workbenchSlug, s);
  }
  for (const t of allTaskIds) {
    if (solvedTasks.has(t.id)) {
      const s = taskStats.get(t.workbenchSlug);
      if (s) s.solved += 1;
    }
  }

  const solvedChallenges = new Set(ctfSolves.map((s) => s.challengeSlug));
  const machineSlugSet = new Set(machines.map((m) => m.slug));
  const stagesByMachine = new Map<string, number>();
  for (const s of stageSolves) {
    if (machineSlugSet.has(s.machineSlug)) stagesByMachine.set(s.machineSlug, (stagesByMachine.get(s.machineSlug) ?? 0) + 1);
  }

  const qByExam = new Map<string, number>();
  for (const q of examQs) qByExam.set(q.examSlug, (qByExam.get(q.examSlug) ?? 0) + 1);
  const passedSet = new Set(passedExams.map((e) => e.examSlug));

  const machineStageTotal = machines.length * 3;
  const stagesSolved = stageSolves.length;

  return labs.map((lab): LabWithStats => {
    let stats: LabStats;
    switch (lab.moduleType) {
      case "workbench": {
        const s = taskStats.get(lab.slug) ?? { total: 0, xp: 0, solved: 0 };
        stats = {
          countLabel: `${s.total} tasks`,
          xpLabel: `${s.xp} XP`,
          progress: uid ? { done: s.solved, total: s.total, label: `${s.solved}/${s.total} solved` } : undefined,
        };
        break;
      }
      case "arena": {
        stats = {
          countLabel: `${ctf} challenges`,
          xpLabel: "first blood",
          progress: uid ? { done: solvedChallenges.size, total: ctf, label: `${solvedChallenges.size}/${ctf} solved` } : undefined,
        };
        break;
      }
      case "machines": {
        stats = {
          countLabel: `${machines.length} machines · 3 stages each`,
          xpLabel: `${machineStageTotal} flags`,
          progress: uid ? { done: stagesSolved, total: machineStageTotal, label: `${stagesSolved}/${machineStageTotal} stages` } : undefined,
        };
        break;
      }
      case "bounty": {
        stats = {
          countLabel: `${programs} programs · ${bugs} planted bugs`,
          xpLabel: "triage engine",
          progress: uid ? { done: validReports, total: bugs, label: `${validReports} valid reports` } : undefined,
        };
        break;
      }
      case "gauntlet": {
        stats = {
          countLabel: `100 checks`,
          xpLabel: "10 categories",
          progress: uid ? { done: gauntletSolves, total: 100, label: `${gauntletSolves}/100 cleared` } : undefined,
        };
        break;
      }
      case "exam": {
        const examSlug = lab.slug.replace(/^exam-/, "");
        const qn = qByExam.get(examSlug) ?? 0;
        const passed = passedSet.has(examSlug);
        stats = {
          countLabel: `${qn} questions`,
          progress: uid ? { done: passed ? 1 : 0, total: 1, label: passed ? "certified" : "not certified" } : undefined,
          passed,
        };
        break;
      }
      case "intel": {
        if (lab.slug === "intel-cases") {
          stats = {
            countLabel: `${intelCases} real breach case files`,
            xpLabel: "ATT&CK mapped",
            progress: uid ? { done: intelSolved, total: intelCases, label: `${intelSolved}/${intelCases} reviewed` } : undefined,
          };
        } else {
          stats = { countLabel: "live internet research", xpLabel: "AI agent" };
        }
        break;
      }
      case "engage": {
        stats = {
          countLabel: `${vaptPhases.length} engagement phases`,
          xpLabel: "full VAPT workflow",
          progress: uid ? { done: vaptPassed, total: vaptPhases.length, label: `${vaptPassed}/${vaptPhases.length} phases passed` } : undefined,
        };
        break;
      }
      default:
        stats = { countLabel: "" };
    }
    return { ...lab, stats };
  });
}
