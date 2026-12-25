"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, XCircle, Trophy, Zap } from "lucide-react";

type Q = { q: string; options: string[]; multi?: boolean };
type Result = {
  q: string;
  multi?: boolean;
  your: number | number[];
  correctIdx?: number;
  correctIdxs?: number[];
  correct: boolean;
  why: string;
};

export function AssessmentClient({
  courseId, courseCode, courseSlug, courseTitle, pathSlug, title, questions, passScore, xp, lastAttempt,
}: {
  courseId: number;
  courseCode: string;
  courseSlug: string;
  courseTitle: string;
  pathSlug: string;
  title: string;
  questions: Q[];
  passScore: number;
  xp: number;
  lastAttempt: { score: number; passed: boolean } | null;
}) {
  const router = useRouter();
  const [picks, setPicks] = useState<(number | number[] | null)[]>(questions.map(() => null));
  const [busy, setBusy] = useState(false);
  const [graded, setGraded] = useState<{ score: number; passed: boolean; xpAwarded: number; results: Result[] } | null>(null);

  const allPicked = picks.every((p, i) =>
    questions[i]?.multi ? Array.isArray(p) && p.length > 0 : typeof p === "number"
  );

  function toggleMulti(qi: number, oi: number) {
    setPicks((prev) =>
      prev.map((p, k) => {
        if (k !== qi) return p;
        const cur = Array.isArray(p) ? p : [];
        return cur.includes(oi) ? cur.filter((v) => v !== oi) : [...cur, oi];
      })
    );
  }

  async function submit() {
    if (!allPicked || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/academy/assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, answers: picks }),
      });
      const data = await res.json();
      if (res.ok) {
        setGraded(data);
        router.refresh();
      }
    } catch {}
    setBusy(false);
  }

  return (
    <div>
      <Link href={`/academy/${pathSlug}/${courseSlug}`} className="text-[12px] text-muted hover:text-accent inline-flex items-center gap-1 mb-3">
        <ArrowLeft size={13} /> {courseCode} · {courseTitle}
      </Link>

      <div className="flex items-center gap-3 flex-wrap mb-5">
        <h1 className="text-xl font-black tracking-tight">{title}</h1>
        <span className="chip">{passScore}/5 to pass</span>
        <span className="chip">{xp} XP</span>
        {lastAttempt && (
          <span className={`chip ml-auto ${lastAttempt.passed ? "text-ok border-ok/40" : "text-warn border-warn/40"}`}>
            last: {lastAttempt.score}/5 {lastAttempt.passed ? "· PASSED" : "· retake"}
          </span>
        )}
      </div>

      {graded ? (
        <div className="space-y-3">
          <div className={`card p-5 fade-in ${graded.passed ? "border-ok/40" : "border-accent/40"}`}>
            <div className="flex items-center gap-2 font-bold text-[15px]">
              {graded.passed ? <Trophy size={17} className="text-ok" /> : <XCircle size={17} className="text-accent" />}
              {graded.passed ? "Certified — course complete" : "Below the pass mark"}
              <span className="chip ml-auto">{graded.score}/5</span>
              {graded.xpAwarded > 0 && <span className="chip text-warn border-warn/40"><Zap size={11} /> +{graded.xpAwarded} XP</span>}
            </div>
          </div>
          {graded.results.map((r, i) => (
            <div key={i} className="card p-4">
              <div className="flex items-start gap-2.5">
                {r.correct ? <CheckCircle2 size={16} className="text-ok mt-0.5 shrink-0" /> : <XCircle size={16} className="text-accent mt-0.5 shrink-0" />}
                <div className="min-w-0">
                  <div className="font-semibold text-[13.5px]">{i + 1}. {r.q}</div>
                  <div className="text-[12.5px] mt-1">
                    Your answer:{" "}
                    <span className={r.correct ? "text-ok" : "text-accent font-semibold"}>
                      {r.multi && Array.isArray(r.your)
                        ? r.your.map((v) => questions[i].options[v]).join(" + ") || "—"
                        : typeof r.your === "number"
                          ? questions[i].options[r.your]
                          : "—"}
                    </span>
                    {!r.correct && (
                      <>
                        {" · "}Correct:{" "}
                        <span className="text-ok font-semibold">
                          {r.multi && r.correctIdxs
                            ? r.correctIdxs.map((v) => questions[i].options[v]).join(" + ")
                            : questions[i].options[r.correctIdx ?? -1]}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="text-[12px] text-muted mt-1 leading-relaxed">{r.why}</div>
                </div>
              </div>
            </div>
          ))}
          <div className="flex gap-2">
            <button className="btn" onClick={() => setGraded(null)}>Retake</button>
            <Link href={`/academy/${pathSlug}`} className="btn btn-primary">Back to the path</Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q, i) => (
            <div key={i} className="card p-4">
              <div className="font-semibold text-[13.5px] mb-3">
                {i + 1}. {q.q}
                {q.multi && <span className="chip !py-0 !text-[9.5px] ml-2">select all that apply</span>}
              </div>
              <div className="space-y-1.5">
                {q.options.map((opt, j) => {
                  const active = q.multi
                    ? Array.isArray(picks[i]) && (picks[i] as number[]).includes(j)
                    : picks[i] === j;
                  return (
                    <label
                      key={j}
                      className={`flex items-center gap-2.5 rounded-md border px-3 py-2 text-[13px] cursor-pointer transition-colors ${
                        active ? "border-accent/50 bg-accentsoft" : "border-edge hover:border-edgestrong"
                      }`}
                    >
                      <input
                        type={q.multi ? "checkbox" : "radio"}
                        name={`q${i}`}
                        checked={active}
                        onChange={() =>
                          q.multi
                            ? toggleMulti(i, j)
                            : setPicks((p) => p.map((v, k) => (k === i ? j : v)))
                        }
                      />
                      {opt}
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
          <button className="btn btn-primary" onClick={submit} disabled={!allPicked || busy}>
            {busy ? "Grading…" : "Submit assessment"}
          </button>
        </div>
      )}
    </div>
  );
}
