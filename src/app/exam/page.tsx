import Link from "next/link";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { Award, Clock, FileCheck2, ListChecks, Zap, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = { title: "Exam Center — Certifications" };

export default async function ExamCenterPage() {
  const user = await getCurrentUser();

  const [exams, questionCounts, attempts] = await Promise.all([
    prisma.exam.findMany({ orderBy: { order: "asc" } }),
    prisma.examQuestion.groupBy({ by: ["examSlug"], _count: { _all: true } }),
    user ? prisma.examAttempt.findMany({ where: { userId: user.id } }) : Promise.resolve([]),
  ]);
  const qCount = new Map(questionCounts.map((g) => [g.examSlug, g._count._all]));

  const totalQuestions = [...qCount.values()].reduce((s, n) => s + n, 0);
  const passedCerts = new Set(attempts.filter((a) => a.passed).map((a) => a.examSlug));
  const liveAttempts = attempts.filter((a) => !a.submittedAt && a.endsAt > new Date()).length;

  return (
    <div>
      <PageHeader
        eyebrow="Certification"
        title="Exam Center"
        chips={
          <>
            <span className="chip">{exams.length} certifications</span>
            <span className="chip">{totalQuestions} questions</span>
            <span className="chip">hands-on scenarios</span>
          </>
        }
        desc="Sit the range's certifications when you are ready: timed, server-graded, and covering every path on the platform — from fundamentals through red team, defensive operations, security leadership and the master capstone. Multiple-choice theory plus scenario-based hands-on technical questions. The full answer key with explanations is revealed after you submit."
      />

      {liveAttempts > 0 && (
        <div className="card p-3.5 mb-4 border-warn/40 flex items-center gap-2 text-[13px]">
          <Clock size={15} className="text-warn" />
          <span>
            You have <strong>{liveAttempts}</strong> live attempt{liveAttempts > 1 ? "s" : ""} still running — the clock keeps ticking.
          </span>
          <Link href="/dashboard" className="text-accent hover:underline ml-auto text-[12px]">Open attempts →</Link>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-3">
        {exams.map((exam) => {
          const myAttempts = attempts.filter((a) => a.examSlug === exam.slug);
          const best = myAttempts.reduce((b, a) => (a.maxScore > 0 && a.score / a.maxScore > b ? a.score / a.maxScore : b), 0);
          const passed = passedCerts.has(exam.slug);
          return (
            <Link key={exam.slug} href={`/exam/${exam.slug}`} className="card p-5 group hover:border-accent/50 transition-colors">
              <div className="flex items-center gap-2.5 mb-2">
                <span className={`h-9 w-9 grid place-items-center rounded-lg ${passed ? "bg-ok/15 text-ok" : "bg-accentsoft text-accent"}`}>
                  <Award size={18} />
                </span>
                <div className="min-w-0">
                  <div className="font-bold group-hover:text-accent transition-colors">{exam.name}</div>
                  <div className="text-[11.5px] text-muted truncate">{exam.cert}</div>
                </div>
                <span className="chip ml-auto !text-[9px] uppercase">{exam.level}</span>
              </div>
              <p className="text-[12.5px] text-muted leading-relaxed line-clamp-3">{exam.brief}</p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="chip !text-[10px]"><ListChecks size={10} /> {qCount.get(exam.slug) ?? 0} questions</span>
                <span className="chip !text-[10px]"><Clock size={10} /> {exam.durationMin} min</span>
                <span className="chip !text-[10px]">pass ≥ {exam.passPct}%</span>
                <span className="chip !text-[10px]"><Zap size={10} /> {exam.xp} XP</span>
                {passed && <span className="chip !text-[10px] text-ok border-ok/40"><FileCheck2 size={10} /> certified</span>}
                {myAttempts.length > 0 && (
                  <span className="chip !text-[10px]">
                    {myAttempts.length} attempt{myAttempts.length > 1 ? "s" : ""}{best > 0 ? ` · best ${Math.round(best * 100)}%` : ""}
                  </span>
                )}
                <ArrowRight size={13} className="text-muted ml-auto group-hover:text-accent transition-colors" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="card p-5 mt-4">
        <div className="font-bold text-[14px] mb-2">How certification works</div>
        <ul className="text-[12.5px] text-muted leading-relaxed space-y-1.5 list-disc pl-5">
          <li>Each exam mixes theory (single and multi-select questions) with scenario-based hands-on questions — you read logs, code and captures, then type or pick the answer a working operator would produce.</li>
          <li>The clock is real: attempts auto-submit at time-up. Answers autosave as you work.</li>
          <li>Everything is graded server-side — no answer key ever reaches your browser before submission.</li>
          <li>After submitting, the full answer key is revealed: your answer, the correct answer, and the reasoning — permanently attached to your attempt for review.</li>
          <li>Pass once and the certification is yours, plus its XP award (idempotent — retakes never double-award).</li>
        </ul>
      </div>
    </div>
  );
}
