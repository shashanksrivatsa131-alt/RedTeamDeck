"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, ChevronLeft, ChevronRight, Save, AlertTriangle, Zap, FileCheck2 } from "lucide-react";
import { ReviewView, type ReviewData } from "@/components/exam/review-view";
import { PracticalLab, type PracticalPayload } from "@/components/practical-lab";

export type PublicExamQuestion = {
  idx: number;
  type: "mcq" | "multi" | "scenario" | "practical";
  domain: string;
  points: number;
  prompt: string;
  options: string[] | null;
  scenario: { brief: string; artifacts: { name: string; body: string }[]; task: string; format: string } | null;
  practical: PracticalPayload | null;
};

type Value = number | number[] | string;

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function ExamClient({
  attemptId, examSlug, examName, cert, passPct, endsAt, questions, saved,
}: {
  attemptId: number;
  examSlug: string;
  examName: string;
  cert: string;
  passPct: number;
  endsAt: string; // ISO
  questions: PublicExamQuestion[];
  saved: Record<number, Value>; // previously persisted answers
}) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<number, Value>>(saved);
  const [current, setCurrent] = useState(0);
  // SSR-safe timer: compute remaining only after mount (server/client clocks differ → hydration mismatch)
  const [remaining, setRemaining] = useState<number | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [review, setReview] = useState<ReviewData | null>(null);
  const submittedRef = useRef(false);

  const q = questions[current];
  const answeredCount = questions.filter((qq) => answers[qq.idx] !== undefined).length;
  const answered = (idx: number) => answers[idx] !== undefined;

  // countdown + auto-submit on expiry
  useEffect(() => {
    if (review) return;
    const end = new Date(endsAt).getTime();
    const tick = () => setRemaining(Math.max(0, Math.floor((end - Date.now()) / 1000)));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [endsAt, review]);

  useEffect(() => {
    if (remaining === 0 && !submittedRef.current && !review) {
      void doSubmit(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  // persist one answer
  const persist = useCallback(
    async (idx: number, value: Value) => {
      setSaveState("saving");
      try {
        await fetch("/api/exam/answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ attemptId, idx, value }),
        });
        setSaveState("saved");
        setTimeout(() => setSaveState("idle"), 1200);
      } catch {
        setSaveState("idle");
      }
    },
    [attemptId]
  );

  function setAnswer(idx: number, value: Value) {
    setAnswers((a) => ({ ...a, [idx]: value }));
    void persist(idx, value);
  }

  function toggleMulti(idx: number, optIdx: number) {
    const cur = Array.isArray(answers[idx]) ? (answers[idx] as number[]) : [];
    const next = cur.includes(optIdx) ? cur.filter((v) => v !== optIdx) : [...cur, optIdx].sort((a, b) => a - b);
    setAnswer(idx, next);
  }

  async function doSubmit(expired = false) {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setConfirmOpen(false);
    try {
      const res = await fetch("/api/exam/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId }),
      });
      const data = await res.json();
      if (res.ok) {
        setReview({ ...data, questions: (data.questions ?? []).map((dq: { options?: unknown; scenario?: unknown }) => dq) });
        router.refresh();
      } else {
        submittedRef.current = false;
      }
    } catch {
      submittedRef.current = false;
    }
    setSubmitting(false);
    if (expired) {
      // keep the banner honest when time ran out
      setRemaining(0);
    }
  }

  const domainList = useMemo(
    () => [...new Set(questions.map((qq) => qq.domain))],
    [questions]
  );

  // ---------- review mode ----------
  if (review) {
    return (
      <div>
        <div className="mb-4 flex items-center gap-2 text-[12px] text-muted">
          <FileCheck2 size={14} className="text-accent" />
          {examName} — attempt #{attemptId} graded{remaining === 0 && " · time expired"}
        </div>
        <ReviewView review={review} back={{ href: `/exam/${examSlug}`, label: "Exam details" }} />
      </div>
    );
  }

  const dangerZone = remaining !== null && remaining < 300;

  return (
    <div>
      {/* header: exam meta + timer */}
      <div className="card p-4 mb-3 sticky top-14 z-20 backdrop-blur supports-[backdrop-filter]:bg-surface/90">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-[15px]">{examName}</span>
          <span className="chip">{questions.length} questions</span>
          <span className="chip">{passPct}% to pass</span>
          <span className="chip"><Zap size={10} /> {cert}</span>
          <div className="ml-auto flex items-center gap-2">
            <span
              className={`chip tabular-nums font-semibold ${dangerZone ? "text-accent border-accent/50" : ""}`}
              title="Time remaining"
            >
              <Clock size={11} /> {remaining === null ? "--:--" : fmtTime(remaining)}
            </span>
            {saveState !== "idle" && (
              <span className="chip !text-[10px]">{saveState === "saving" ? "saving…" : "saved ✓"}</span>
            )}
          </div>
        </div>
        {/* progress + navigator */}
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1.5 flex-1 rounded-full bg-surface2 border border-edge overflow-hidden">
            <div
              className="h-full rounded-full transition-[width]"
              style={{ width: `${(answeredCount / questions.length) * 100}%`, background: "linear-gradient(90deg, var(--accent), var(--accent-2))" }}
            />
          </div>
          <span className="text-[11px] text-muted tabular-nums">{answeredCount}/{questions.length} answered</span>
          {answeredCount < questions.length && (
            <button
              className="chip !text-[10px] hover:border-accent/60 hover:text-accent transition-colors"
              onClick={() => {
                const i = questions.findIndex((qq) => answers[qq.idx] === undefined);
                if (i !== -1) setCurrent(i);
              }}
              title="Jump to the first unanswered question"
            >
              next unanswered →
            </button>
          )}
        </div>
        <div className={`mt-2 flex flex-wrap gap-1 ${questions.length > 40 ? "max-h-[92px] overflow-y-auto pr-1" : ""}`}>
          {questions.map((qq, i) => (
            <button
              key={qq.idx}
              onClick={() => setCurrent(i)}
              className={`${questions.length > 40 ? "h-5 w-5 text-[9px]" : "h-6 w-6 text-[10px]"} rounded-md border font-semibold tabular-nums transition-colors ${
                i === current
                  ? "border-accent bg-accent text-white"
                  : answered(qq.idx)
                  ? "border-accent/40 bg-accentsoft text-accent"
                  : qq.type === "practical"
                  ? "border-accent/30 border-dashed text-muted hover:border-accent/60"
                  : "border-edge text-muted hover:border-edgestrong"
              }`}
              title={`Question ${qq.idx} — ${qq.domain}${qq.type === "practical" ? " — practical lab" : qq.type === "scenario" ? " — hands-on scenario" : ""}`}
            >
              {qq.idx}
            </button>
          ))}
        </div>
      </div>

      {/* current question */}
      <div className="card p-5" key={q.idx}>
        <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
          <span
            className={`chip !py-0 !text-[9px] uppercase ${
              q.type === "practical" || q.type === "scenario" ? "!text-accent !border-accent/40" : ""
            }`}
          >
            {q.type === "practical"
              ? "practical — complete the task"
              : q.type === "scenario"
              ? "hands-on scenario"
              : q.type === "multi"
              ? "select all that apply"
              : "single choice"}
          </span>
          <span className="chip !py-0 !text-[9px]">{q.domain}</span>
          <span className="chip !py-0 !text-[9px]">{q.points} pts</span>
        </div>

        <div className="font-semibold text-[14.5px] leading-relaxed">{q.prompt}</div>

        {q.scenario && (
          <div className="mt-3 space-y-2.5">
            <p className="text-[13px] text-muted leading-relaxed">{q.scenario.brief}</p>
            {q.scenario.artifacts.map((a) => (
              <div key={a.name}>
                <div className="text-[10px] uppercase tracking-widest text-muted mb-1">{a.name}</div>
                <pre className="code-block">{a.body}</pre>
              </div>
            ))}
            <div className="rounded-lg border border-accent/30 bg-accentsoft p-3 text-[12.5px] leading-relaxed">
              <span className="font-bold text-accent uppercase text-[10px] tracking-widest block mb-0.5">Your task</span>
              {q.scenario.task}
              <div className="text-muted mt-1">Format: {q.scenario.format}</div>
            </div>
          </div>
        )}

        {q.practical && (
          <div className="mt-3 space-y-2.5">
            <p className="text-[13px] text-muted leading-relaxed">{q.practical.brief}</p>
            <div className="rounded-lg border border-accent/30 bg-accentsoft p-3 text-[12.5px] leading-relaxed">
              <span className="font-bold text-accent uppercase text-[10px] tracking-widest block mb-0.5">Your task</span>
              {q.practical.task}
              <div className="text-muted mt-1">Flag format: {q.practical.format}</div>
            </div>
            <PracticalLab env={q.practical.env} />
          </div>
        )}

        {/* answer widgets */}
        <div className="mt-4 space-y-1.5">
          {q.options ? (
            q.type === "multi" ? (
              q.options.map((opt, j) => (
                <label
                  key={j}
                  className={`flex items-center gap-2.5 rounded-md border px-3 py-2 text-[13px] cursor-pointer transition-colors ${
                    Array.isArray(answers[q.idx]) && (answers[q.idx] as number[]).includes(j)
                      ? "border-accent/50 bg-accentsoft"
                      : "border-edge hover:border-edgestrong"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={Array.isArray(answers[q.idx]) && (answers[q.idx] as number[]).includes(j)}
                    onChange={() => toggleMulti(q.idx, j)}
                  />
                  {opt}
                </label>
              ))
            ) : (
              q.options.map((opt, j) => (
                <label
                  key={j}
                  className={`flex items-center gap-2.5 rounded-md border px-3 py-2 text-[13px] cursor-pointer transition-colors ${
                    answers[q.idx] === j ? "border-accent/50 bg-accentsoft" : "border-edge hover:border-edgestrong"
                  }`}
                >
                  <input type="radio" name={`q${q.idx}`} checked={answers[q.idx] === j} onChange={() => setAnswer(q.idx, j)} />
                  {opt}
                </label>
              ))
            )
          ) : (
            <div>
              <input
                className="input font-mono"
                placeholder={
                  q.type === "practical"
                    ? `Paste the flag you captured (${q.practical?.format ?? "rtd{...}"})`
                    : "Type your answer — it is saved when you leave the field"
                }
                defaultValue={typeof saved[q.idx] === "string" ? (saved[q.idx] as string) : ""}
                key={`input-${q.idx}-${attemptId}`}
                onBlur={(e) => {
                  const v = e.target.value;
                  if (v.trim() && v !== (saved[q.idx] ?? "")) setAnswer(q.idx, v);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                }}
              />
              <div className="text-[11px] text-muted mt-1 flex items-center gap-1">
                <Save size={11} />{" "}
                {q.type === "practical"
                  ? "explore the lab console above, capture the flag, submit it here — autosaved on blur / Enter"
                  : "autosaved on blur / Enter — the grader compares it server-side"}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* footer nav + submit */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button className="btn" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>
          <ChevronLeft size={14} /> Prev
        </button>
        <button
          className="btn"
          disabled={current === questions.length - 1}
          onClick={() => setCurrent((c) => c + 1)}
        >
          Next <ChevronRight size={14} />
        </button>
        <span className="text-[11px] text-muted hidden sm:block">
          {domainList.length} domains · {questions.filter((qq) => qq.type === "practical").length} practical labs · answers autosave · graded at submit
        </span>
        <button className="btn btn-primary ml-auto" onClick={() => setConfirmOpen(true)} disabled={submitting}>
          {submitting ? "Grading…" : "Submit exam"}
        </button>
      </div>

      {/* submit confirmation */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={() => setConfirmOpen(false)}>
          <div className="card p-5 max-w-md w-full fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 font-bold mb-2">
              <AlertTriangle size={16} className="text-warn" /> Submit this attempt?
            </div>
            <p className="text-[13px] text-muted leading-relaxed">
              You answered <strong className="text-foreground">{answeredCount}</strong> of {questions.length} questions.
              {answeredCount < questions.length && " Unanswered questions score zero and cannot be changed after submission."}{" "}
              Grading is final — the full answer key is revealed on submission.
            </p>
            <div className="flex gap-2 mt-4">
              <button className="btn" onClick={() => setConfirmOpen(false)}>Keep working</button>
              <button className="btn btn-primary ml-auto" onClick={() => void doSubmit(false)} disabled={submitting}>
                {submitting ? "Grading…" : "Submit for grading"}
              </button>
            </div>
          </div>
        </div>
      )}

      {remaining === 0 && (
        <div className="card p-3 mt-3 border-accent/40 text-[12.5px] text-muted">
          Time expired — the attempt was auto-submitted for grading.
        </div>
      )}    </div>
  );
}
