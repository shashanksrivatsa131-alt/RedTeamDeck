/* eslint-disable */
import prisma from "./lib/prisma-cli";
import { PATHS } from "./content/paths";
import { FND_101 } from "./content/fnd-101";
import { FUNDAMENTALS_REST } from "./content/academy-fundamentals";
import { FND_EXT } from "./content/academy-fnd-ext";
import { WEB_COURSES } from "./content/academy-web";
import { NET_OSINT, WEB_BOUNTY } from "./content/academy-recon-bounty";
import { NET_AD_COURSES } from "./content/academy-net-ad";
import { BIN_COURSES } from "./content/academy-binary";
import { WIRELESS_COURSES } from "./content/academy-wireless";
import { WRL_IOT } from "./content/academy-auto-iot";
import { SOCENG_COURSES } from "./content/academy-soceng";
import { CLOUD_COURSES } from "./content/academy-cloud";
import { CLD_AUTO } from "./content/academy-auto-iot";
import { PURPLE_COURSES } from "./content/academy-purple";
import { DEF_COURSES } from "./content/academy-defensive";
import { DEF_COURSES_B } from "./content/academy-defensive2";
import { GOV_COURSES } from "./content/academy-gov";
import { GOV_COURSES_B } from "./content/academy-gov2";
import { ADV_RED_COURSES } from "./content/academy-adv-red";
import { ADV_SEC_COURSES } from "./content/academy-adv-sec";
import { MOB_COURSES } from "./content/academy-mobile";
import { AI_RED_COURSES_A } from "./content/academy-ai-red";
import { AI_RED_COURSES_B } from "./content/academy-ai-red2";
import { AI_RED_COURSES_C } from "./content/academy-ai-red3";
import { WORKBENCHES } from "./content/workbenches";
import { WORKBENCH_EXTRA } from "./content/workbenches-extra";
import { CTF_CHALLENGES } from "./content/ctf";
import { CTF_EXTRA } from "./content/ctf-extra";
import { CTF_MACHINES } from "./content/machines";
import { CTF_MACHINES_EXTRA } from "./content/machines-extra";
import { BOUNTY_PROGRAMS } from "./content/bounty";
import { BOUNTY_VAULTPAY } from "./content/bounty-vaultpay";
import { GAUNTLET } from "./content/gauntlet";
import { INTEL_CASES } from "./content/intel";
import { INTEL_EXTRA } from "./content/intel-extra";
import { VAPT_PHASES } from "./content/vapt";
import { BOUNTY_PLAYBOOK } from "./content/bounty-playbook";
import { LAB_MODULES } from "./content/labs";
import { OPERATOR, RIVALS } from "./content/users";
import { EXAM_RED101 } from "./content/exam-red101";
import { EXAM_RED201 } from "./content/exam-red201";
import { EXAM_RED301 } from "./content/exam-red301";
import { EXAM_RED401 } from "./content/exam-red401";
import { EXAM_RED501 } from "./content/exam-red501";
import { EXAM_DEF601 } from "./content/exam-def601";
import { EXAM_GOV701 } from "./content/exam-gov701";
import { EXAM_MOB801 } from "./content/exam-mob801";
import { EXAM_AOC900 } from "./content/exam-aoc900";
import type { CourseSeed } from "./content/types";
import { ACHIEVEMENTS } from "../src/lib/achievements";

/** pathSlug -> courses (seed contract: 72 courses total, 4 lessons each — 60 core + 6 mobile + 6 AI red team) */
const COURSES_BY_PATH: Record<string, CourseSeed[]> = {
  fundamentals: [FND_101, ...FUNDAMENTALS_REST, ...FND_EXT, ...ADV_RED_COURSES.filter((c) => c.slug === "FND-109")],
  "web-exploitation": [...WEB_COURSES, ...WEB_BOUNTY, ...ADV_RED_COURSES.filter((c) => c.slug === "WEB-407")],
  "network-and-ad": [...NET_AD_COURSES, ...NET_OSINT, ...ADV_RED_COURSES.filter((c) => c.slug === "NET-306")],
  "binary-and-re": [...BIN_COURSES, ...ADV_RED_COURSES.filter((c) => c.slug === "BIN-305")],
  "wireless-and-physical": [...WIRELESS_COURSES, ...WRL_IOT, ...ADV_RED_COURSES.filter((c) => c.slug === "WRL-205")],
  "social-engineering": [...SOCENG_COURSES, ...ADV_SEC_COURSES.filter((c) => c.slug === "SOC-104")],
  "cloud-and-container": [...CLOUD_COURSES, ...CLD_AUTO, ...ADV_SEC_COURSES.filter((c) => c.slug === "CLD-406")],
  "purple-ops": [...PURPLE_COURSES, ...ADV_SEC_COURSES.filter((c) => c.slug === "PUR-505")],
  "defensive-ops": [...DEF_COURSES, ...DEF_COURSES_B, ...ADV_SEC_COURSES.filter((c) => c.slug === "DEF-507")],
  "security-leadership": [...GOV_COURSES, ...GOV_COURSES_B, ...ADV_SEC_COURSES.filter((c) => c.slug === "GOV-606")],
  "mobile-exploitation": [...MOB_COURSES],
  "ai-and-llm-red-team": [...AI_RED_COURSES_A, ...AI_RED_COURSES_B, ...AI_RED_COURSES_C],
};

async function main() {
  console.log("Seeding RedTeamDeck…");

  // ---- wipe (idempotent re-seed) ----
  const tables = [
    "xpLedger", "examResponse", "examAttempt", "examQuestion", "exam",
    "userAchievement", "achievement",
    "councilMessage", "councilSession",
    "gauntletSolve", "gauntletItem", "bountyReport", "bountyBug", "bountyProgram",
    "machineStageSolve", "ctfSolve", "ctfMachine", "ctfChallenge",
    "workbenchSolve", "workbenchTask", "workbench", "labModule",
    "intelQuizSolve", "intelQuiz", "intelBulletin", "intelCase",
    "vaptProgress", "vaptPhase", "bountyPlaybook",
    "assessmentProgress", "lessonProgress", "note", "assessment", "lesson", "course", "path",
    "user",
  ];
  for (const t of tables) {
    // @ts-expect-error dynamic table deletion
    await prisma[t].deleteMany();
  }

  // ---- users ----
  const operator = await prisma.user.create({
    data: {
      username: OPERATOR.username,
      passwordHash: "!",
      displayName: OPERATOR.displayName,
      role: "student",
      xp: OPERATOR.xp,
    },
  });
  for (const r of RIVALS) {
    await prisma.user.create({
      data: { username: r.username, passwordHash: "!", displayName: r.displayName, xp: r.xp, isSynthetic: true },
    });
  }
  console.log(`users: 1 operator + ${RIVALS.length} synthetic rivals`);

  // ---- academy: paths -> courses -> lessons + assessments ----
  for (const [pIdx, path] of PATHS.entries()) {
    const created = await prisma.path.create({
      data: { slug: path.slug, name: path.name, tagline: path.tagline, description: path.description, icon: path.icon, order: pIdx },
    });
    const courses = COURSES_BY_PATH[path.slug] ?? [];
    for (const [cIdx, course] of courses.entries()) {
      const createdCourse = await prisma.course.create({
        data: {
          slug: course.slug, pathId: created.id, code: course.code, title: course.title,
          level: course.level, summary: course.summary, hours: course.hours, order: cIdx,
        },
      });
      for (const lesson of course.lessons) {
        await prisma.lesson.create({
          data: {
            id: lesson.id, courseId: createdCourse.id, idx: lesson.idx, title: lesson.title,
            brief: lesson.brief, theory: JSON.stringify(lesson.theory),
            task: JSON.stringify(lesson.task), answer: JSON.stringify(lesson.answer),
            hints: JSON.stringify(lesson.hints), guidewalk: JSON.stringify(lesson.guidewalk),
            xp: lesson.xp, minutes: lesson.minutes,
          },
        });
      }
      const a = course.assessment;
      await prisma.assessment.create({
        data: {
          courseId: createdCourse.id, title: a.title,
          questions: JSON.stringify(a.questions), answers: JSON.stringify(a.answers),
          passScore: a.passScore, xp: a.xp,
        },
      });
    }
  }
  const [pathCount, courseCount, lessonCount, assessmentCount] = await Promise.all([
    prisma.path.count(), prisma.course.count(), prisma.lesson.count(), prisma.assessment.count(),
  ]);
  console.log(`academy: ${pathCount} paths, ${courseCount} courses, ${lessonCount} lessons, ${assessmentCount} assessments`);

  // ---- workbenches (7 benches + extra idx-5 tasks) ----
  for (const [wIdx, wb] of WORKBENCHES.entries()) {
    await prisma.workbench.create({
      data: { slug: wb.slug, name: wb.name, tagline: wb.tagline, icon: wb.icon, order: wIdx },
    });
    const extra = WORKBENCH_EXTRA[wb.slug] ?? [];
    for (const task of [...wb.tasks, ...extra]) {
      await prisma.workbenchTask.create({
        data: {
          id: task.id, workbenchSlug: wb.slug, idx: task.idx, title: task.title, brief: task.brief,
          setup: JSON.stringify(task.setup), check: JSON.stringify(task.check),
          hints: JSON.stringify(task.hints), xp: task.xp,
        },
      });
    }
  }
  console.log(`workbenches: ${await prisma.workbench.count()} benches, ${await prisma.workbenchTask.count()} tasks`);

  // ---- training labs catalog (workbenches + arena + machines + bounty + gauntlet + exams) ----
  for (const lab of LAB_MODULES) {
    await prisma.labModule.create({
      data: {
        slug: lab.slug, moduleType: lab.moduleType, group: lab.group, name: lab.name,
        brief: lab.brief, icon: lab.icon, difficulty: lab.difficulty,
        skills: JSON.stringify(lab.skills), relatedCourses: JSON.stringify(lab.relatedCourses),
        href: lab.href, order: lab.order,
      },
    });
  }
  console.log(`training labs: ${await prisma.labModule.count()} lab modules registered`);

  // ---- CTF (24 core + 6 mobile/cloud/misc extras) ----
  for (const [i, ch] of [...CTF_CHALLENGES, ...CTF_EXTRA].entries()) {
    await prisma.ctfChallenge.create({
      data: {
        slug: ch.slug, category: ch.category, title: ch.title, points: ch.points,
        difficulty: ch.difficulty, statement: ch.statement, artifacts: JSON.stringify(ch.artifacts),
        hints: JSON.stringify(ch.hints), flag: ch.flag, writeup: ch.writeup, author: ch.author,
        solves: 0, order: i,
      },
    });
  }
  // two challenges already solved by rivals — first blood taken there
  const preSolved = await prisma.ctfChallenge.findMany({ orderBy: { order: "asc" }, take: 2 });
  for (const ch of preSolved) {
    const rival = await prisma.user.findFirst({ where: { isSynthetic: true } });
    await prisma.ctfChallenge.update({ where: { slug: ch.slug }, data: { solves: { increment: 3 } } });
    if (rival) {
      await prisma.ctfSolve.create({ data: { userId: rival.id, challengeSlug: ch.slug, isBlood: true } });
    }
  }
  for (const [i, m] of [...CTF_MACHINES, ...CTF_MACHINES_EXTRA].entries()) {
    await prisma.ctfMachine.create({
      data: {
        slug: m.slug, name: m.name, difficulty: m.difficulty, points: m.points, os: m.os,
        brief: m.brief, attackPath: m.attackPath, stages: JSON.stringify(m.stages),
        writeup: m.writeup, solves: 0, order: i,
      },
    });
  }
  console.log(`ctf: ${await prisma.ctfChallenge.count()} challenges, ${await prisma.ctfMachine.count()} machines`);

  // ---- bounty (6 core programs + VaultPay fintech) ----
  for (const [i, program] of [...BOUNTY_PROGRAMS, BOUNTY_VAULTPAY].entries()) {
    await prisma.bountyProgram.create({
      data: {
        slug: program.slug, name: program.name, vendor: program.vendor, brief: program.brief,
        policy: program.policy, scope: JSON.stringify(program.scope), rewards: JSON.stringify(program.rewards),
        order: i,
      },
    });
    for (const bug of program.bugs) {
      await prisma.bountyBug.create({
        data: {
          programSlug: program.slug, key: bug.key, title: bug.title, bugType: bug.bugType,
          endpoint: bug.endpoint, severity: bug.severity, vector: bug.vector,
          description: bug.description, disposition: bug.disposition,
          evidenceHint: bug.evidenceHint, reward: bug.reward,
        },
      });
    }
  }
  console.log(`bounty: ${await prisma.bountyProgram.count()} programs, ${await prisma.bountyBug.count()} planted bugs`);

  // ---- gauntlet ----
  for (const item of GAUNTLET) {
    await prisma.gauntletItem.create({
      data: {
        id: item.id, category: item.category, title: item.title, prompt: item.prompt,
        answer: JSON.stringify(item.answer), points: item.points, difficulty: item.difficulty,
      },
    });
  }
  console.log(`gauntlet: ${await prisma.gauntletItem.count()} checks`);

  // ---- real-world intel center: 12 core + 3 new published breach case files ----
  for (const [i, c] of [...INTEL_CASES, ...INTEL_EXTRA].entries()) {
    await prisma.intelCase.create({
      data: {
        slug: c.slug, title: c.title, company: c.company, year: c.year, sector: c.sector,
        actor: c.actor, motive: c.motive, severity: c.severity, summary: c.summary,
        entryVector: c.entryVector, timeline: JSON.stringify(c.timeline),
        attackPath: JSON.stringify(c.attackPath), impact: c.impact,
        detection: JSON.stringify(c.detection), trainLinks: JSON.stringify(c.trainLinks),
        learnLinks: JSON.stringify(c.learnLinks), sources: JSON.stringify(c.sources),
        tags: JSON.stringify(c.tags), order: i,
      },
    });
    await prisma.intelQuiz.create({
      data: {
        caseSlug: c.slug, question: c.quiz.question, options: JSON.stringify(c.quiz.options),
        answer: c.quiz.answer, explain: c.quiz.explain, xp: 60,
      },
    });
  }
  console.log(`intel center: ${await prisma.intelCase.count()} case files, ${await prisma.intelQuiz.count()} graded quizzes`);

  // ---- VAPT engagement simulator: 6 phases ----
  for (const ph of VAPT_PHASES) {
    await prisma.vaptPhase.create({
      data: {
        id: ph.id, idx: ph.idx, title: ph.title, brief: ph.brief,
        scenario: JSON.stringify(ph.scenario), questions: JSON.stringify(ph.questions),
        answers: JSON.stringify(ph.answers), xp: ph.xp,
      },
    });
  }
  console.log(`vapt simulator: ${await prisma.vaptPhase.count()} engagement phases`);

  // ---- bug bounty playbook: 8 methodology steps ----
  for (const step of BOUNTY_PLAYBOOK) {
    await prisma.bountyPlaybook.create({
      data: {
        slug: step.slug, step: step.step, title: step.title, brief: step.brief,
        body: JSON.stringify(step.body), practiceLinks: JSON.stringify(step.practiceLinks),
        realRefs: JSON.stringify(step.realRefs),
      },
    });
  }
  console.log(`bounty playbook: ${await prisma.bountyPlaybook.count()} methodology steps`);

  // ---- exam center: 9 certifications (7 core + MOB-801 + AOC-900 capstone), 100 questions each ----
  const EXAMS = [EXAM_RED101, EXAM_RED201, EXAM_RED301, EXAM_RED401, EXAM_RED501, EXAM_DEF601, EXAM_GOV701, EXAM_MOB801, EXAM_AOC900];
  for (const [eIdx, exam] of EXAMS.entries()) {
    await prisma.exam.create({
      data: {
        slug: exam.slug, name: exam.name, cert: exam.cert, level: exam.level, brief: exam.brief,
        durationMin: exam.durationMin, passPct: exam.passPct, xp: exam.xp, order: eIdx,
      },
    });
    for (const q of exam.questions) {
      await prisma.examQuestion.create({
        data: {
          examSlug: exam.slug, idx: q.idx, type: q.type, domain: q.domain, points: q.points,
          prompt: q.prompt,
          options: q.options ? JSON.stringify(q.options) : null,
          scenario: q.scenario ? JSON.stringify(q.scenario) : null,
          practical: q.practical ? JSON.stringify(q.practical) : null,
          answer: JSON.stringify(q.answer),
        },
      });
    }
  }
  console.log(`exams: ${await prisma.exam.count()} certifications, ${await prisma.examQuestion.count()} questions`);

  // ---- achievements catalog (28 unlocks, DB-driven) ----
  for (const a of ACHIEVEMENTS) {
    await prisma.achievement.create({
      data: {
        id: a.id, title: a.title, description: a.description, icon: a.icon,
        category: a.category, tier: a.tier, xp: a.xp, order: a.order,
      },
    });
  }
  console.log(`achievements: ${await prisma.achievement.count()} unlocks registered`);

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
