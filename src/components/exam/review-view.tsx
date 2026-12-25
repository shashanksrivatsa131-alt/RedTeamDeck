import Link from "next/link";
import { CheckCircle2, XCircle, Trophy, Zap, Award, AlertTriangle, ArrowLeft } from "lucide-react";

/** Review shape — mirrors the POST /api/exam/submit response and the review page payload. */
export type ReviewData = {
  attemptId: number;
  examSlug: string;
  examName: string;
  cert: string;
  passPct: number;
  score: number;
  maxScore: number;
  pct: number;
  passed: boolean;
  xpAwarded: number;
  answered: number;
  total: number;
  questions: {
    idx: number;
    type: string;
    domain: string;
    points: number;
    prompt: string;
    options: string[] | null;
    scenario: { brief: string; artifacts: { name: string; body: string }[]; task: string; format: string } | null;
    practical: { brief: string; task: string; format: string } | null;
    your: string | null;
    correct: boolean;
    awarded: number;
    expected: string;
    explain: string;
  }[];
};

/** Shared exam review: the full answer key revealed — your answer vs the correct
 *  answer with an explanation for every question. Rendered post-submission only. */
export function ReviewView({ review, back }: { review: ReviewData; back?: { href: string; label: string } }) {
  const correctCount = review.questions.filter((q) => q.correct).length;

  return (
    <div className="space-y-3">
      {/* verdict banner */}
      <div className={`card p-5 fade-in ${review.passed ? "border-ok/40" : "border-accent/40"}`}>
        <div className="flex flex-wrap items-center gap-2.5">
          {review.passed ? (
            <>
              <Award size={20} className="text-ok" />
              <span className="font-black text-[16px]">Certified — {review.cert}</span>
            </>
          ) : (
            <>
              <AlertTriangle size={20} className="text-warn" />
              <span className="font-black text-[16px]">Below the {review.passPct}% pass mark</span>
            </>
          )}
          <span className="chip ml-auto tabular-nums">{review.score}/{review.maxScore} pts</span>
          <span className={`chip tabular-nums font-semibold ${review.passed ? "text-ok border-ok/40" : "text-warn border-warn/40"}`}>
            {review.pct}%
          </span>
          {review.xpAwarded > 0 && (
            <span className="chip text-warn border-warn/40"><Zap size={11} /> +{review.xpAwarded} XP</span>
          )}
        </div>
        <div className="mt-2 text-[12.5px] text-muted">
          {correctCount}/{review.total} questions correct · {review.answered} answered ·
          {review.passed
            ? " certification achieved — the answer key below is your study record."
            : " review the answer key below and retake when ready."}
        </div>
      </div>

      {/* per-question answer key */}
      {review.questions.map((q) => (
        <div key={q.idx} className="card p-4">
          <div className="flex items-start gap-2.5">
            {q.correct ? (
              <CheckCircle2 size={16} className="text-ok mt-0.5 shrink-0" />
            ) : (
              <XCircle size={16} className="text-accent mt-0.5 shrink-0" />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span className="chip !py-0 !text-[9px] uppercase">
                  {q.type === "practical" ? "practical lab" : q.type === "scenario" ? "hands-on" : q.type}
                </span>
                <span className="chip !py-0 !text-[9px]">{q.domain}</span>
                <span className={`chip !py-0 !text-[9px] ${q.correct ? "text-ok border-ok/40" : "text-muted"}`}>
                  {q.correct ? `+${q.awarded}` : `${q.awarded}/${q.points}`} pts
                </span>
              </div>
              <div className="font-semibold text-[13.5px]">{q.idx}. {q.prompt}</div>

              {q.scenario && (
                <div className="mt-2 space-y-2">
                  <p className="text-[12.5px] text-muted leading-relaxed">{q.scenario.brief}</p>
                  {q.scenario.artifacts.map((a) => (
                    <div key={a.name}>
                      <div className="text-[10px] uppercase tracking-widest text-muted mb-1">{a.name}</div>
                      <pre className="code-block !text-[11.5px]">{a.body}</pre>
                    </div>
                  ))}
                  <p className="text-[12px] text-muted">
                    <span className="text-foreground font-semibold">Task:</span> {q.scenario.task}
                  </p>
                </div>
              )}

              {q.practical && (
                <div className="mt-2 space-y-2">
                  <p className="text-[12.5px] text-muted leading-relaxed">{q.practical.brief}</p>
                  <p className="text-[12px] text-muted">
                    <span className="text-foreground font-semibold">Task:</span> {q.practical.task}
                  </p>
                  <p className="text-[12px] text-muted">
                    <span className="text-foreground font-semibold">Flag format:</span> {q.practical.format}
                  </p>
                </div>
              )}

              <div className="text-[12.5px] mt-2">
                Your answer:{" "}
                {q.your === null ? (
                  <span className="text-muted italic">not answered</span>
                ) : (
                  <span className={`font-semibold ${q.correct ? "text-ok" : "text-accent"}`}>{q.your}</span>
                )}
              </div>
              {!q.correct && (
                <div className="text-[12.5px] mt-0.5">
                  Correct answer: <span className="text-ok font-semibold">{q.expected}</span>
                </div>
              )}
              <div className="text-[12px] text-muted mt-1.5 leading-relaxed">
                <span className="text-foreground font-semibold">Why:</span> {q.explain}
              </div>
            </div>
          </div>
        </div>
      ))}

      <div className="flex flex-wrap gap-2 pt-1">
        {back && (
          <Link href={back.href} className="btn">
            <ArrowLeft size={14} /> {back.label}
          </Link>
        )}
        <Link href={`/exam/${review.examSlug}`} className="btn btn-primary">
          <Trophy size={14} /> {review.passed ? "Attempt history" : "Retake the exam"}
        </Link>
        <Link href="/exam" className="btn">Exam Center</Link>
      </div>
    </div>
  );
}
