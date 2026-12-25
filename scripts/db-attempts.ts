import prisma from "../src/lib/prisma";
async function main() {
  const attempts = await prisma.examAttempt.findMany({ orderBy: { id: "desc" }, take: 5, include: { _count: { select: { responses: true } } } });
  for (const a of attempts) console.log(`#${a.id} ${a.examSlug} submitted=${a.submittedAt ? "YES" : "no"} score=${a.score}/${a.maxScore} responses=${a._count.responses} ends=${a.endsAt.toISOString()}`);
}
main().finally(() => prisma.$disconnect());
