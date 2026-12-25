import Link from "next/link";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { ReviewView } from "@/components/exam/review-view";
import { gradeAttempt } from "@/lib/exam";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = { title: "Exam review — answer key" };

export default async function ExamReviewPage({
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

  const attempt = attemptParam
    ? await prisma.examAttempt.findUnique({ where: { id: Number(attemptParam) } })
    : await prisma.examAttempt.findFirst({
        where: { userId: user.id, examSlug: slug, submittedAt: { not: null } },
        orderBy: { startedAt: "desc" },
      });

  if (!attempt || attempt.userId !== user.id) redirect(`/exam/${slug}`);
  if (!attempt.submittedAt) redirect(`/exam/${slug}/session?attempt=${attempt.id}`);

  // Re-render the stored review (already graded & persisted at submit) — no re-award, no re-persist.
  const review = await gradeAttempt(attempt.id, { persist: false, awardXpIfPass: false });
  if (!review) notFound();

  return (
    <div>
      <Link href={`/exam/${slug}`} className="text-[12px] text-muted hover:text-accent inline-flex items-center gap-1 mb-3">
        <ArrowLeft size={13} /> {exam.name}
      </Link>
      <ReviewView review={review} back={{ href: `/exam/${slug}`, label: "Exam details" }} />
    </div>
  );
}
