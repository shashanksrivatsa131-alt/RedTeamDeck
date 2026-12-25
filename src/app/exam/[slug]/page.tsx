import Link from "next/link";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { ExamStartButton } from "@/components/exam/start-button";
import { Award, Clock, FileCheck2, ListChecks, Zap, ArrowLeft, Eye, BookOpen } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ExamDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getCurrentUser();

  const exam = await prisma.exam.findUnique({ where: { slug } });
  if (!exam) notFound();

  const [questions, attempts] = await Promise.all([
    prisma.examQuestion.findMany({ where: { examSlug: slug }, orderBy: { idx: "asc" } }),
    user ? prisma.examAttempt.findMany({ where: { userId: user.id, examSlug: slug }, orderBy: { startedAt: "desc" } }) : Promise.resolve([]),
  ]);

  // public payload only — `answer` column is never selected into anything rendered
  const domains = [...new Set(questions.map((q) => q.domain))];
  const scenCount = questions.filter((q) => q.type === "scenario").length;
  const maxScore = questions.reduce((s, q) => s + q.points, 0);
  const bestPct = attempts
    .filter((a) => a.submittedAt && a.maxScore > 0)
    .reduce((b, a) => Math.max(b, Math.round((a.score / a.maxScore) * 1000) / 10), 0);
  const passed = attempts.some((a) => a.passed);
  const live = attempts.find((a) => !a.submittedAt && a.endsAt > new Date());
  const expiredLive = attempts.find((a) => !a.submittedAt && a.endsAt <= new Date());

  return (
    <div>
      <Link href="/exam" className="text-[12px] text-muted hover:text-accent inline-flex items-center gap-1 mb-3">
        <ArrowLeft size={13} /> Exam Center
      </Link>

      <PageHeader
        eyebrow={exam.level === "insane" ? "Capstone certification" : "Certification"}
        title={exam.name}
        chips={
          <>
            <span className="chip"><Award size={10} /> {exam.cert}</span>
            <span className="chip">{exam.level}</span>
          </>
        }
        desc={exam.brief}
        actions={<ExamStartButton examSlug={exam.slug} hasLiveAttempt={!!live} />}
      />

      {live && (
        <div className="card p-3.5 mb-4 border-warn/40 flex items-center gap-2 text-[13px]">
          <Clock size={15} className="text-warn" />
          <span>Live attempt #{live.id} is running — started {new Date(live.startedAt).toLocaleTimeString()}, ends {new Date(live.endsAt).toLocaleTimeString()}.</span>
          <Link href={`/exam/${exam.slug}/session?attempt=${live.id}`} className="btn btn-sm btn-primary ml-auto">Resume →</Link>
        </div>
      )}
      {expiredLive && (
        <div className="card p-3.5 mb-4 border-accent/40 flex items-center gap-2 text-[13px]">
          <Clock size={15} className="text-accent" />
          <span>Attempt #{expiredLive.id} ran out of time — submit it to see the answer key.</span>
          <Link href={`/exam/${exam.slug}/session?attempt=${expiredLive.id}`} className="btn btn-sm ml-auto">Open attempt →</Link>
        </div>
      )}

      {/* syllabus + rules */}
      <div className="grid lg:grid-cols-3 gap-3 mb-4">
        <div className="card p-5 lg:col-span-2">
          <div className="font-bold text-[14px] mb-3 flex items-center gap-2"><BookOpen size={15} /> Syllabus covered</div>
          <div className="flex flex-wrap gap-1.5">
            {domains.map((d) => (
              <span key={d} className="chip">{d}</span>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            {[
              { label: "Questions", value: questions.length },
              { label: "Hands-on scenarios", value: scenCount },
              { label: "Total points", value: maxScore },
              { label: "Duration", value: `${exam.durationMin}m` },
            ].map((s) => (
              <div key={s.label} className="rounded-lg border border-edge bg-surface2 p-3">
                <div className="text-lg font-bold tabular-nums">{s.value}</div>
                <div className="text-[10px] text-muted mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 text-[12.5px] text-muted leading-relaxed">
            <strong className="text-foreground">Format.</strong> {questions.length - scenCount} theory questions
            (single- and multi-select) plus {scenCount} scenario-based hands-on questions: you are handed real-looking
            logs, code, captures and tool output, and asked to produce the answer an operator would — craft the payload,
            name the technique, compute the value. The grader compares server-side; the answer key and explanations are
            revealed only after you submit.
          </div>
        </div>
        <div className="card p-5">
          <div className="font-bold text-[14px] mb-3 flex items-center gap-2"><ListChecks size={15} /> Rules of the desk</div>
          <ul className="text-[12.5px] text-muted leading-relaxed space-y-2 list-disc pl-5">
            <li><strong className="text-foreground">{exam.passPct}%</strong> of {maxScore} points to pass and earn the certification.</li>
            <li>The timer is live — {exam.durationMin} minutes from Begin; the attempt auto-submits at zero.</li>
            <li>Answers autosave; you can move between questions freely.</li>
            <li>Unanswered questions score zero. Grading is final per attempt.</li>
            <li><Zap size={11} className="inline" /> First pass awards {exam.xp} XP — idempotent; retakes never double-award.</li>
          </ul>
          {passed && (
            <div className="mt-4 rounded-lg border border-ok/40 bg-ok/10 p-3 text-[12.5px] text-ok flex items-center gap-2">
              <FileCheck2 size={14} /> Certification achieved — {exam.cert}
            </div>
          )}
          {!passed && attempts.length > 0 && bestPct > 0 && (
            <div className="mt-4 rounded-lg border border-warn/40 bg-warn/10 p-3 text-[12.5px] text-warn">
              Best score so far: {bestPct}% — pass at {exam.passPct}%.
            </div>
          )}
        </div>
      </div>

      {/* attempt history */}
      <div className="card p-5">
        <div className="font-bold text-[14px] mb-3">Your attempts</div>
        {attempts.length === 0 && <p className="text-[12.5px] text-muted">No attempts yet — the desk is yours.</p>}
        {attempts.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="text-left text-muted text-[10px] uppercase tracking-widest border-b border-edge">
                  <th className="py-2 pr-3">Attempt</th>
                  <th className="py-2 pr-3">Started</th>
                  <th className="py-2 pr-3">Score</th>
                  <th className="py-2 pr-3">Result</th>
                  <th className="py-2 pr-3">XP</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a.id} className="border-b border-edge/60">
                    <td className="py-2 pr-3 tabular-nums">#{a.id}</td>
                    <td className="py-2 pr-3 text-muted">{new Date(a.startedAt).toLocaleString()}</td>
                    <td className="py-2 pr-3 tabular-nums">
                      {a.submittedAt ? `${a.score}/${a.maxScore} (${a.maxScore ? Math.round((a.score / a.maxScore) * 1000) / 10 : 0}%)` : "—"}
                    </td>
                    <td className="py-2 pr-3">
                      {!a.submittedAt ? (
                        a.endsAt > new Date() ? <span className="chip text-warn border-warn/40">live</span> : <span className="chip text-accent border-accent/40">expired</span>
                      ) : a.passed ? (
                        <span className="chip text-ok border-ok/40">PASSED</span>
                      ) : (
                        <span className="chip">below pass mark</span>
                      )}
                    </td>
                    <td className="py-2 pr-3 tabular-nums">{a.xpAwarded > 0 ? `+${a.xpAwarded}` : "—"}</td>
                    <td className="py-2">
                      {a.submittedAt ? (
                        <Link href={`/exam/${exam.slug}/review?attempt=${a.id}`} className="text-accent hover:underline inline-flex items-center gap-1 text-[12px]">
                          <Eye size={12} /> answer key
                        </Link>
                      ) : (
                        <Link href={`/exam/${exam.slug}/session?attempt=${a.id}`} className="text-accent hover:underline text-[12px]">
                          open →
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
