"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, CheckCircle2, ChevronRight, ClipboardList, FileText, Lock, ShieldCheck, XCircle, Zap,
} from "lucide-react";
import { ProgressBar } from "@/components/ui";

export type VaptQuestionPublic = { id: string; prompt: string; type: "mcq" | "multi" | "order"; options: string[] };
export type VaptPhasePublic = {
  id: string;
  idx: number;
  title: string;
  brief: string;
  scenario: { name: string; body: string }[];
  questions: VaptQuestionPublic[];
  xp: number;
};
export type VaptProgressPublic = { phaseId: string; score: number; maxScore: number; passed: boolean };

type Graded = {
  id: string; correct: boolean; yours: number | number[]; expected: number | number[];
  explain: string; points: number; maxPoints: number;
};
type PhaseResult = {
  phaseId: string; score: number; maxScore: number; pct: number; passed: boolean;
  alreadyPassed: boolean; xpAwarded: number; graded: Graded[];
};

export function VaptClient({
  phases, progress,
}: {
  phases: VaptPhasePublic[];
  progress: VaptProgressPublic[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const phase = phases[activeIdx];
  const [answers, setAnswers] = useState<Record<string, number | number[]>>({});
  const [result, setResult] = useState<PhaseResult | null>(null);
  const [busy, setBusy] = useState(false);

  const progressMap = useMemo(() => new Map(progress.map((p) => [p.phaseId, p])), [progress]);
  const doneCount = phases.filter((p) => progressMap.get(p.id)?.passed).length;

  function selectPhase(i: number) {
    setActiveIdx(i);
    setAnswers({});
    setResult(null);
  }

  function setMcq(qid: string, v: number) {
    setAnswers((a) => ({ ...a, [qid]: v }));
  }
  function toggleMulti(qid: string, v: number) {
    setAnswers((a) => {
      const cur = Array.isArray(a[qid]) ? (a[qid] as number[]) : [];
      const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
      return { ...a, [qid]: next };
    });
  }
  function orderMove(qid: string, v: number) {
    setAnswers((a) => {
      const cur = Array.isArray(a[qid]) ? (a[qid] as number[]) : [];
      const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
      return { ...a, [qid]: next };
    });
  }
  function orderUp(qid: string, i: number) {
    setAnswers((a) => {
      const cur = [...(Array.isArray(a[qid]) ? (a[qid] as number[]) : [])];
      if (i > 0) { [cur[i - 1], cur[i]] = [cur[i], cur[i - 1]]; }
      return { ...a, [qid]: cur };
    });
  }

  async function submitPhase() {
    if (!phase) return;
    setBusy(true);
    try {
      const res = await fetch("/api/vapt/phase", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phaseId: phase.id, answers }),
      });
      const data = await res.json();
      if (res.status === 401) {
        setResult({ phaseId: phase.id, score: 0, maxScore: 100, pct: 0, passed: false, alreadyPassed: false, xpAwarded: 0, graded: [], });
        return;
      }
      setResult(data as PhaseResult);
    } finally {
      setBusy(false);
    }
  }

  const phaseProg = phase ? progressMap.get(phase.id) : undefined;
  const answeredAll = phase ? phase.questions.every((q) => {
    const v = answers[q.id];
    return q.type === "mcq" ? typeof v === "number" : Array.isArray(v) && v.length > 0;
  }) : false;

  return (
    <div>
      {/* Phase rail */}
      <div className="card p-3 mb-4">
        <div className="flex items-center gap-2 flex-wrap mb-2.5">
          <span className="text-[10px] uppercase tracking-widest text-muted">Engagement phases — run them in order</span>
          <span className="ml-auto chip !py-0 !text-[9.5px]">{doneCount}/{phases.length} passed</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {phases.map((p, i) => {
            const passed = progressMap.get(p.id)?.passed;
            const locked = i > 0 && !progressMap.get(phases[i - 1].id)?.passed && i !== activeIdx;
            return (
              <button
                key={p.id}
                onClick={() => selectPhase(i)}
                className={`chip transition-colors ${i === activeIdx ? "border-accent/60 text-accent bg-accentsoft" : "hover:border-accent/40"} ${passed ? "text-ok border-ok/40" : ""}`}
                title={locked ? "Finish the previous phase first (you can still open it)" : p.title}
              >
                {passed ? <CheckCircle2 size={11} /> : locked ? <Lock size={11} /> : <span className="font-mono">{p.idx}</span>}
                {p.title}
              </button>
            );
          })}
        </div>
        <div className="mt-2.5">
          <ProgressBar value={(doneCount / phases.length) * 100} />
        </div>
      </div>

      {/* Final report card */}
      {doneCount === phases.length && (
        <div className="card p-4 mb-4 border-ok/40 bg-ok/5">
          <div className="flex items-center gap-2 flex-wrap">
            <ClipboardList size={16} className="text-ok" />
            <span className="font-bold text-[14px]">Engagement complete — all {phases.length} phases passed</span>
            <Link href="/dashboard" className="ml-auto chip hover:border-accent/60 hover:text-accent transition-colors">
              See your dashboard <ArrowRight size={11} className="inline" />
            </Link>
          </div>
          <p className="text-[12.5px] text-muted mt-1.5 leading-relaxed">
            You ran the full VAPT workflow: scoping, OSINT, scanning, exploitation, post-exploitation and reporting —
            the same methodology professional consultancies use to check a company&apos;s vulnerabilities. Next:
            the <Link href="/exam/red-301" className="text-accent hover:underline">Red Team Operator Exam</Link> or the
            <Link href="/bounty/playbook" className="text-accent hover:underline"> Bug Bounty Playbook</Link>.
          </p>
        </div>
      )}

      {phase && (
        <div className="grid gap-4 lg:grid-cols-5">
          {/* Scenario artifacts */}
          <div className="lg:col-span-2 space-y-3">
            <div className="card p-4">
              <h2 className="flex items-center gap-2 text-[14px] font-black mb-1">
                <FileText size={14} className="text-accent" /> Phase {phase.idx} — {phase.title}
              </h2>
              <p className="text-[12.5px] text-muted leading-relaxed mb-3">{phase.brief}</p>
              <div className="flex gap-1.5 flex-wrap">
                <span className="chip !py-0 !text-[9.5px]">{phase.questions.length} decisions</span>
                <span className="chip !py-0 !text-[9.5px]"><Zap size={10} className="inline" /> {phase.xp} XP</span>
                {phaseProg?.passed && <span className="chip !py-0 !text-[9.5px] text-ok border-ok/40">passed {phaseProg.score}/{phaseProg.maxScore}</span>}
              </div>
            </div>
            {phase.scenario.map((a) => (
              <div key={a.name} className="card p-3.5">
                <div className="text-[10px] uppercase tracking-widest text-muted mb-1.5">{a.name}</div>
                <pre className="code-block whitespace-pre-wrap text-[11.5px] leading-relaxed">{a.body}</pre>
              </div>
            ))}
          </div>

          {/* Questions */}
          <div className="lg:col-span-3 space-y-4">
            {phase.questions.map((q, qi) => {
              const g = result?.graded.find((x) => x.id === q.id);
              return (
                <div key={q.id} className={`card p-4 ${result ? (g?.correct ? "border-ok/40" : "border-danger/40") : ""}`}>
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className="chip !py-0 !text-[9.5px] font-mono">Q{qi + 1}</span>
                    <span className="chip !py-0 !text-[9.5px]">
                      {q.type === "mcq" ? "single choice" : q.type === "multi" ? "select all that apply" : "put in order"}
                    </span>
                    {g && (g.correct
                      ? <span className="chip !py-0 !text-[9.5px] text-ok border-ok/40"><CheckCircle2 size={10} className="inline" /> {g.points}/{g.maxPoints}</span>
                      : <span className="chip !py-0 !text-[9.5px] text-danger border-danger/40"><XCircle size={10} className="inline" /> 0/{g.maxPoints}</span>)}
                  </div>
                  <p className="text-[13.5px] font-semibold leading-relaxed mb-3">{q.prompt}</p>

                  {q.type === "mcq" && (
                    <div className="space-y-2">
                      {q.options.map((opt, oi) => {
                        const sel = answers[q.id] === oi;
                        const right = g && g.correct && sel;
                        const wrong = g && !g.correct && sel;
                        return (
                          <button
                            key={oi}
                            disabled={Boolean(result)}
                            onClick={() => setMcq(q.id, oi)}
                            className={`w-full text-left rounded-lg border px-3 py-2 text-[12.5px] leading-relaxed transition-colors ${
                              right ? "border-ok/60 bg-ok/10" : wrong ? "border-danger/60 bg-danger/10"
                              : sel ? "border-accent/60 bg-accentsoft" : "border-edge bg-surface2 hover:border-accent/40"
                            } ${result ? "cursor-default" : ""}`}
                          >
                            <span className="font-mono text-[11px] text-muted mr-1.5">{String.fromCharCode(65 + oi)}</span>{opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.type === "multi" && (
                    <div className="space-y-2">
                      {q.options.map((opt, oi) => {
                        const sel = Array.isArray(answers[q.id]) && (answers[q.id] as number[]).includes(oi);
                        const expectedRight = g && Array.isArray(g.expected) && (g.expected as number[]).includes(oi);
                        return (
                          <button
                            key={oi}
                            disabled={Boolean(result)}
                            onClick={() => toggleMulti(q.id, oi)}
                            className={`w-full text-left rounded-lg border px-3 py-2 text-[12.5px] leading-relaxed transition-colors ${
                              result
                                ? expectedRight
                                  ? "border-ok/60 bg-ok/10"
                                  : sel ? "border-danger/60 bg-danger/10" : "border-edge bg-surface2"
                                : sel ? "border-accent/60 bg-accentsoft" : "border-edge bg-surface2 hover:border-accent/40"
                            } ${result ? "cursor-default" : ""}`}
                          >
                            <span className="font-mono text-[11px] text-muted mr-1.5">{sel ? "☑" : "☐"}</span>
                            {opt}
                            {result && expectedRight && <CheckCircle2 size={12} className="inline ml-1.5 text-ok" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.type === "order" && (
                    <div className="space-y-2.5">
                      <div className="rounded-lg border border-edge bg-surface2 p-2.5">
                        <div className="text-[10px] uppercase tracking-widest text-muted mb-1.5">Your sequence (top = first)</div>
                        {(Array.isArray(answers[q.id]) ? (answers[q.id] as number[]) : []).length === 0 ? (
                          <div className="text-[12px] text-muted">Click steps below to build the sequence…</div>
                        ) : (
                          <ol className="space-y-1">
                            {(answers[q.id] as number[]).map((oi, pos) => (
                              <li key={oi} className="flex items-center gap-2 text-[12.5px]">
                                <span className="font-mono text-accent">{pos + 1}.</span>
                                <span className="flex-1">{q.options[oi]}</span>
                                {!result && (
                                  <button onClick={() => orderUp(q.id, pos)} disabled={pos === 0} className="chip !py-0 !text-[9px] disabled:opacity-40" title="move up">↑</button>
                                )}
                                {!result && (
                                  <button onClick={() => orderMove(q.id, oi)} className="chip !py-0 !text-[9px]" title="remove">✕</button>
                                )}
                              </li>
                            ))}
                          </ol>
                        )}
                      </div>
                      {!result && (
                        <div className="flex flex-wrap gap-1.5">
                          {q.options.map((opt, oi) => {
                            const inSeq = Array.isArray(answers[q.id]) && (answers[q.id] as number[]).includes(oi);
                            return (
                              <button
                                key={oi}
                                disabled={inSeq}
                                onClick={() => orderMove(q.id, oi)}
                                className="chip hover:border-accent/50 disabled:opacity-40 text-left"
                              >
                                + {opt}
                              </button>
                            );
                          })}
                        </div>
                      )}
                      {result && (
                        <div className="rounded-lg border border-edge bg-surface2 p-2.5">
                          <div className="text-[10px] uppercase tracking-widest text-muted mb-1">Professional sequence</div>
                          <ol className="space-y-1">
                            {(g?.expected as number[] ?? []).map((oi, pos) => (
                              <li key={oi} className="text-[12.5px]"><span className="font-mono text-accent">{pos + 1}.</span> {q.options[oi]}</li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  )}

                  {/* per-question debrief */}
                  {g && (
                    <div className={`mt-3 rounded-lg p-3 border ${g.correct ? "border-ok/40 bg-ok/10" : "border-danger/40 bg-danger/10"}`}>
                      <div className="text-[12px] font-bold mb-0.5">{g.correct ? "Correct — " : "The professional answer — "}</div>
                      <p className="text-[12.5px] leading-relaxed">{g.explain}</p>
                    </div>
                  )}
                </div>
              );
            })}

            {/* submit / result footer */}
            {!result ? (
              <div className="card p-4 flex items-center gap-3 flex-wrap">
                <ShieldCheck size={14} className="text-info" />
                <span className="text-[12px] text-muted">Graded server-side · pass at 70% · XP awarded once</span>
                <button onClick={submitPhase} disabled={!answeredAll || busy} className="btn-primary ml-auto disabled:opacity-50">
                  {busy ? "Grading…" : phaseProg?.passed ? "Re-run phase" : "Submit phase decisions"}
                </button>
              </div>
            ) : (
              <div className={`card p-4 ${result.passed ? "border-ok/50" : "border-warn/50"}`}>
                <div className="flex items-center gap-2 flex-wrap">
                  {result.passed ? <CheckCircle2 size={16} className="text-ok" /> : <XCircle size={16} className="text-warn" />}
                  <span className="font-bold text-[14px]">
                    {result.passed ? `Phase passed — ${result.score}/${result.maxScore} (${result.pct}%)` : `Below the 70% bar — ${result.score}/${result.maxScore} (${result.pct}%)`}
                  </span>
                  {result.xpAwarded > 0 && <span className="chip !py-0 !text-[9.5px] text-ok border-ok/40">+{result.xpAwarded} XP</span>}
                  <div className="ml-auto flex gap-1.5">
                    {result.passed && activeIdx < phases.length - 1 && (
                      <button onClick={() => selectPhase(activeIdx + 1)} className="btn-primary">
                        Next phase <ChevronRight size={13} />
                      </button>
                    )}
                    {!result.passed && (
                      <button onClick={() => { setAnswers({}); setResult(null); }} className="btn-primary">
                        Retry phase
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
