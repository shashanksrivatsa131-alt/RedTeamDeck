import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { ExamClient, type PublicExamQuestion } from "@/components/exam/exam-client";

export const dynamic = "force-dynamic";

export const metadata = { title: "Exam session" };

export default async function ExamSessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ attempt?: string }>;
}) {
  const { slug } = await params;
  const { attempt: attemptParam } = await searchParams;
  const user = await getCurrentUser();

  const exam = await prisma.exam.findUnique({ where: { slug } });
  if (!exam) notFound();

  let attempt = attemptParam
    ? await prisma.examAttempt.findUnique({ where: { id: Number(attemptParam) } })
    : await prisma.examAttempt.findFirst({
        where: { userId: user.id, examSlug: slug, submittedAt: null },
        orderBy: { startedAt: "desc" },
      });

  if (!attempt || attempt.userId !== user.id) redirect(`/exam/${slug}`);
  if (attempt.submittedAt) redirect(`/exam/${slug}/review?attempt=${attempt.id}`);

  // questions: PUBLIC payload only — the `answer` column is never selected
  const [questions, responses] = await Promise.all([
    prisma.examQuestion.findMany({
      where: { examSlug: slug },
      orderBy: { idx: "asc" },
      select: { idx: true, type: true, domain: true, points: true, prompt: true, options: true, scenario: true, practical: true },
    }),
    prisma.examResponse.findMany({ where: { attemptId: attempt.id } }),
  ]);

  const publicQs: PublicExamQuestion[] = questions.map((q) => ({
    idx: q.idx,
    type: q.type as PublicExamQuestion["type"],
    domain: q.domain,
    points: q.points,
    prompt: q.prompt,
    options: q.options ? (JSON.parse(q.options) as string[]) : null,
    scenario: q.scenario ? JSON.parse(q.scenario) : null,
    practical: q.practical ? JSON.parse(q.practical) : null,
  }));

  const saved: Record<number, number | number[] | string> = {};
  for (const r of responses) {
    try {
      saved[r.idx] = JSON.parse(r.value);
    } catch {
      /* ignore malformed */
    }
  }

  return (
    <ExamClient
      attemptId={attempt.id}
      examSlug={exam.slug}
      examName={exam.name}
      cert={exam.cert}
      passPct={exam.passPct}
      endsAt={attempt.endsAt.toISOString()}
      questions={publicQs}
      saved={saved}
    />
  );
}
