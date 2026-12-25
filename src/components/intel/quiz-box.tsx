"use client";

import { useState } from "react";
import { CheckCircle2, ShieldCheck, XCircle, Zap } from "lucide-react";

/**
 * Server-graded comprehension quiz for an intel case file.
 * The correct answer never ships to the browser — only the graded verdict,
 * and the explanation once the case has been solved.
 */
export function IntelQuizBox({
  caseSlug, question, options, xp, alreadySolved,
}: {
  caseSlug: string;
  question: string;
  options: string[];
  xp: number;
  alreadySolved: boolean;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<{ correct: boolean; explain: string; xpAwarded: number; alreadySolved: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (picked === null) return;
    setBusy(true);
    try {
      const res = await fetch("/api/intel/quiz", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ caseSlug, option: picked }),
      });
      const data = await res.json();
      setResult({ correct: Boolean(data.correct), explain: data.explain ?? "", xpAwarded: data.xpAwarded ?? 0, alreadySolved: Boolean(data.alreadySolved) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 flex-wrap mb-2.5">
        <ShieldCheck size={15} className="text-accent" />
        <span className="font-bold text-[14px]">Case comprehension check</span>
        <span className="chip !py-0 !text-[9.5px]"><Zap size={10} className="inline" /> {xp} XP</span>
        {alreadySolved && <span className="chip !py-0 !text-[9.5px] text-ok border-ok/40"><CheckCircle2 size={10} className="inline" /> solved</span>}
      </div>
      <p className="text-[13.5px] font-semibold leading-relaxed mb-3">{question}</p>

      <div className="space-y-2">
        {options.map((opt, i) => {
          const isPicked = picked === i;
          const showRight = result?.correct === true && isPicked;
          const showWrong = result && result.correct === false && isPicked;
          return (
            <button
              key={i}
              disabled={Boolean(result)}
              onClick={() => setPicked(i)}
              className={`w-full text-left rounded-lg border px-3 py-2.5 text-[13px] leading-relaxed transition-colors ${
                showRight
                  ? "border-ok/60 bg-ok/10"
                  : showWrong
                  ? "border-danger/60 bg-danger/10"
                  : isPicked
                  ? "border-accent/60 bg-accentsoft"
                  : "border-edge bg-surface2 hover:border-accent/40"
              } ${result || alreadySolved ? "cursor-default" : ""}`}
            >
              <span className="font-mono text-[11px] text-muted mr-1.5">{String.fromCharCode(65 + i)}</span>
              {opt}
              {showRight && <CheckCircle2 size={13} className="inline ml-1.5 text-ok" />}
              {showWrong && <XCircle size={13} className="inline ml-1.5 text-danger" />}
            </button>
          );
        })}
      </div>

      {!result && (
        <button onClick={submit} disabled={picked === null || busy} className="btn-primary mt-3 disabled:opacity-50">
          {busy ? "Grading…" : alreadySolved ? "Re-read the explanation" : "Submit answer"}
        </button>
      )}

      {result && (
        <div className={`mt-3 rounded-lg p-3 border ${result.correct ? "border-ok/40 bg-ok/10" : "border-danger/40 bg-danger/10"}`}>
          <div className="text-[13px] font-bold mb-1">
            {result.correct
              ? result.alreadySolved
                ? "Already solved — here is the explanation again:"
                : `Correct — +${result.xpAwarded} XP. The root cause:`
              : "Not quite — re-read the attack path and try again."}
          </div>
          {result.correct && <p className="text-[13px] leading-relaxed">{result.explain}</p>}
        </div>
      )}
      {alreadySolved && !result && (
        <p className="text-[12.5px] text-muted mt-2.5">You already reviewed this case — pick any answer to re-read the explanation.</p>
      )}
    </div>
  );
}
