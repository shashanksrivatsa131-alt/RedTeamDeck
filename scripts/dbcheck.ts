import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
  const [paths, courses, lessons, assess, wbTasks, ctf, machines, programs, bugs, gauntlet, exams, examQs, workbenches, users] = await Promise.all([
    prisma.path.count(), prisma.course.count(), prisma.lesson.count(), prisma.assessment.count(),
    prisma.workbenchTask.count(), prisma.ctfChallenge.count(), prisma.ctfMachine.count(),
    prisma.bountyProgram.count(), prisma.bountyBug.count(), prisma.gauntletItem.count(),
    prisma.exam.count(), prisma.examQuestion.count(), prisma.workbench.count(), prisma.user.count(),
  ]);
  console.log(JSON.stringify({ paths, courses, lessons, assess, wbTasks, workbenches, ctf, machines, programs, bugs, gauntlet, exams, examQs, users }, null, 1));
  const wbBySlug: Record<string, number> = {};
  for (const t of await prisma.workbenchTask.findMany({ select: { workbenchSlug: true } })) {
    wbBySlug[t.workbenchSlug] = (wbBySlug[t.workbenchSlug] || 0) + 1;
  }
  console.log("workbench tasks by slug:", JSON.stringify(wbBySlug));
  const examsList = await prisma.exam.findMany({ select: { slug: true, name: true, cert: true, level: true }, orderBy: { order: "asc" } });
  console.log("exams:", JSON.stringify(examsList));
  const pathsList = await prisma.path.findMany({ select: { slug: true, name: true }, orderBy: { order: "asc" } });
  console.log("paths:", JSON.stringify(pathsList));
}
main().catch(e => { console.error(e); process.exit(1); });
