"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Binary as BinaryIcon, CheckCircle2, Copy, Lightbulb, ListChecks, RefreshCw, Zap,
} from "lucide-react";
import type { WorkbenchTaskPublic } from "./clients-props";

type SubmitResult = { correct: boolean; solved?: boolean; xpAwarded?: number } | { error: string } | null;

function setupRows(setup: any): { label: string; value: string; mono?: boolean }[] {
  const rows: { label: string; value: string; mono?: boolean }[] = [];
  if (setup?.tool) rows.push({ label: "Tool", value: String(setup.tool) });
  if (typeof setup?.length === "number") rows.push({ label: "Pattern length", value: `${setup.length} bytes` });
  if (setup?.eip) rows.push({ label: "Bytes at EIP", value: String(setup.eip), mono: true });
  if (setup?.echo) rows.push({ label: "Echoed run", value: String(setup.echo), mono: true });
  if (typeof setup?.buffer === "number") rows.push({ label: "Buffer", value: `${setup.buffer} B` });
  if (typeof setup?.canary === "number") rows.push({ label: "Stack canary", value: `${setup.canary} B` });
  if (typeof setup?.savedRbp === "number") rows.push({ label: "Saved RBP", value: `${setup.savedRbp} B` });
  if (setup?.address) rows.push({ label: "Target address", value: String(setup.address), mono: true });
  return rows;
}

const TOOL_LABEL: Record<string, string> = {
  cyclic: "Cyclic pattern — generate, send it, read the offset back from EIP.",
  badchars: "Bad characters — send the full run, diff what the echo returns.",
  stackmath: "Stack math — add every structure between the buffer and RIP.",
  endian: "Byte order — pack the address little-endian, byte pair rightmost first.",
};

export function BinaryClient({ tasks: initialTasks }: { tasks: WorkbenchTaskPublic[] }) {
  const router = useRouter();
  const [taskId, setTaskId] = useState(
    () => initialTasks.find((t) => !t.solved)?.id ?? initialTasks[0]?.id ?? ""
  );
  const [locallySolved, setLocallySolved] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState<Record<string, number>>({});

  const tasks = initialTasks.map((t) => ({ ...t, solved: t.solved || !!locallySolved[t.id] }));
  const task = tasks.find((t) => t.id === taskId) ?? tasks[0] ?? null;
  const hintsShown = task ? (revealed[task.id] ?? 0) : 0;

  const [length, setLength] = useState(() => (task?.setup?.length ?? 256));
  const [pattern, setPattern] = useState("");
  const [patternLen, setPatternLen] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [answer, setAnswer] = useState("");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<SubmitResult>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [result]);

  // keep the pattern length input in sync with the selected task's setup
  useEffect(() => {
    const l = task?.setup?.length;
    if (typeof l === "number") setLength(l);
  }, [taskId]); // eslint-disable-line react-hooks/exhaustive-deps

  function markSolved(id: string) {
    setLocallySolved((m) => ({ ...m, [id]: true }));
    router.refresh();
  }

  function selectTask(id: string) {
    if (id === taskId || !task) return;
    setTaskId(id);
    setAnswer("");
    setResult(null);
    setPattern("");
    setPatternLen(0);
    setGenError(null);
  }

  async function generatePattern() {
    if (generating || !task) return;
    setGenerating(true);
    setGenError(null);
    setCopied(false);
    try {
      const res = await fetch("/api/workbench/binary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId: task.id, action: "pattern", length: Math.max(8, Math.min(4096, Number(length) || 0)) }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.pattern) {
        setGenError(data?.error ?? "The pattern engine is unreachable — try again.");
      } else {
        setPattern(data.pattern as string);
        setPatternLen((data.pattern as string).length);
      }
    } catch {
      setGenError("Network error — try again.");
    }
    setGenerating(false);
  }

  async function copyPattern() {
    if (!pattern) return;
    try {
      await navigator.clipboard.writeText(pattern);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  async function submitAnswer() {
    if (!task || !answer.trim() || checking || task.solved) return;
    setChecking(true);
    setResult(null);
    try {
      const res = await fetch("/api/workbench/binary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId: task.id, action: "answer", value: answer.trim() }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        setResult({ error: data?.error ?? "Network error — try again." });
      } else if (data.correct) {
        setResult({ correct: true, solved: data.solved, xpAwarded: data.xpAwarded });
        if (data.solved) markSolved(task.id);
      } else {
        setResult({ correct: false });
      }
    } catch {
      setResult({ error: "Network error — try again." });
    }
    setChecking(false);
  }

  function revealHint() {
    if (!task || hintsShown >= task.hints.length) return;
    setRevealed((r) => ({ ...r, [task.id]: hintsShown + 1 }));
  }

  if (!task) {
    return (
      <div className="card p-4 text-muted">No tasks are staged for this workbench yet.</div>
    );
  }

  const rows = setupRows(task.setup);
  const answerError = result && "error" in result ? result.error : null;
  const correctRes = result && "correct" in result && result.correct ? result : null;
  const wrongAnswer = result && "correct" in result && !result.correct;

  return (
    <div className="grid gap-3 lg:grid-cols-[300px_minmax(0,1fr)]">
      {/* LEFT — mission rail, scenario data, hints */}
      <div className="space-y-3 min-w-0">
        <div className="card p-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2.5">
            <ListChecks size={12} /> Missions
          </div>
          <div className="space-y-1.5">
            {tasks.map((t) => {
              const active = t.id === task.id;
              return (
                <button
                  key={t.id}
                  onClick={() => selectTask(t.id)}
                  className={`w-full flex items-center gap-2 rounded-md border px-2.5 py-2 text-left transition-colors ${
                    active ? "border-accent/30 bg-accentsoft" : "border-transparent hover:bg-surface2"
                  }`}
                >
                  {t.solved ? (
                    <CheckCircle2 size={13} className="text-ok shrink-0" />
                  ) : (
                    <span className="chip font-mono !px-1.5 !text-[10px] shrink-0">{t.idx}</span>
                  )}
                  <span
                    className={`text-[12.5px] font-semibold truncate ${
                      active ? "text-foreground" : "text-muted"
                    }`}
                  >
                    {t.title}
                  </span>
                  <span className="ml-auto text-[11px] text-muted shrink-0">{t.xp} XP</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card p-3.5">
          <div className="text-[10px] uppercase tracking-widest text-muted mb-1.5">Scenario data</div>
          {rows.length > 0 ? (
            <dl className="space-y-1.5">
              {rows.map((r) => (
                <div key={r.label} className="flex items-baseline justify-between gap-3 text-[12.5px]">
                  <dt className="text-muted shrink-0">{r.label}</dt>
                  <dd
                    className={`text-right min-w-0 break-all ${r.mono ? "font-mono text-[12px]" : "font-semibold"}`}
                  >
                    {r.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-[12.5px] text-muted">No scenario data for this mission.</p>
          )}
          <div className="mt-2.5 flex gap-1.5 flex-wrap">
            <span className="chip font-mono !text-[10px]">{task.id}</span>
            <span className="chip !text-[10px]">
              <Zap size={11} /> {task.xp} XP
            </span>
            {task.solved && <span className="chip !text-[10px] text-ok border-ok/40">solved</span>}
          </div>
          {task.setup?.tool && TOOL_LABEL[task.setup.tool] && (
            <p className="mt-2 text-[12px] text-muted leading-relaxed">
              {TOOL_LABEL[task.setup.tool]}
            </p>
          )}
        </div>

        <div className="card p-3.5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted">
              <Lightbulb size={12} /> Hints
            </div>
            <span className="chip !text-[10px]">
              {hintsShown}/{task.hints.length}
            </span>
          </div>
          {hintsShown > 0 && (
            <ul className="space-y-1.5 mb-2">
              {task.hints.slice(0, hintsShown).map((h, i) => (
                <li
                  key={i}
                  className="text-[12.5px] rounded-md border border-warn/25 bg-warn/5 px-3 py-2 leading-relaxed"
                >
                  <span className="font-bold text-warn mr-1.5">{i + 1}.</span>
                  {h}
                </li>
              ))}
            </ul>
          )}
          {hintsShown < task.hints.length ? (
            <button className="btn btn-sm" onClick={revealHint}>
              Reveal hint {hintsShown + 1}
            </button>
          ) : (
            <p className="text-[12px] text-muted">
              {task.hints.length ? "All hints revealed." : "No hints for this mission."}
            </p>
          )}
        </div>
      </div>

      {/* RIGHT — pattern tool + answer */}
      <div className="space-y-3 min-w-0">
        <div className="card p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2.5">
            <BinaryIcon size={12} /> Cyclic pattern tool
          </div>
          <div className="flex gap-2 items-stretch">
            <div className="w-40">
              <label className="text-[11px] text-muted block mb-1">Length (bytes)</label>
              <input
                className="input"
                style={{ fontFamily: "var(--mono)" }}
                type="number"
                min={8}
                max={4096}
                value={length}
                onChange={(e) => setLength(Number(e.target.value) || 0)}
                onKeyDown={(e) => e.key === "Enter" && generatePattern()}
                disabled={generating}
              />
            </div>
            <button className="btn btn-primary shrink-0 self-end" onClick={generatePattern} disabled={generating}>
              <RefreshCw size={13} className={generating ? "animate-spin" : ""} />
              {generating ? "Generating…" : "Generate pattern"}
            </button>
          </div>
          {genError && (
            <div className="mt-3 rounded-lg border border-edge bg-surface2 p-3 text-[13px] text-muted fade-in">
              {genError}
            </div>
          )}
          {pattern && (
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="chip !text-[10px]">{patternLen} bytes</span>
                <button className="btn btn-sm" onClick={copyPattern}>
                  <Copy size={12} /> {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <div
                className="code-block max-h-[140px] overflow-y-auto"
                style={{ whiteSpace: "pre-wrap", wordBreak: "break-all" }}
              >
                {pattern}
              </div>
            </div>
          )}
        </div>

        <div className="card p-4">
          <div className="text-[10px] uppercase tracking-widest text-muted mb-2.5">Submit answer</div>
          <div className="flex gap-2">
            <input
              className="input"
              style={{ fontFamily: "var(--mono)" }}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitAnswer()}
              placeholder={task.solved ? "solved" : "offset, byte, size or address…"}
              disabled={task.solved}
            />
            <button
              className="btn btn-primary shrink-0"
              onClick={submitAnswer}
              disabled={task.solved || checking || !answer.trim()}
            >
              {checking ? "Checking…" : task.solved ? <CheckCircle2 size={15} /> : "Submit"}
            </button>
          </div>

          {result && (
            <div
              ref={resultRef}
              className={`mt-3 rounded-lg border p-3 fade-in ${
                answerError
                  ? "border-edge bg-surface2 text-muted"
                  : correctRes
                    ? "border-ok/40 bg-ok/5"
                    : "border-accent/40 bg-accentsoft"
              }`}
            >
              {answerError && <div className="text-[13px]">{answerError}</div>}
              {correctRes ? (
                <div>
                  <div className="flex items-center gap-2 font-bold text-ok">
                    <CheckCircle2 size={15} /> Correct — task cleared
                    {correctRes.solved && typeof correctRes.xpAwarded === "number" && correctRes.xpAwarded > 0 ? (
                      <span className="chip text-warn border-warn/40">
                        <Zap size={11} /> +{correctRes.xpAwarded} XP
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[13px] text-muted mt-1.5 leading-relaxed">
                    That is the expected value for {task.id} — {task.title.toLowerCase()} is done.
                  </p>
                </div>
              ) : wrongAnswer ? (
                <div className="text-[13px] text-accent font-semibold">
                  Not the expected value — re-check the math against the scenario data.
                </div>
              ) : null}
            </div>
          )}
          {task.solved && !result && (
            <div className="mt-3 rounded-lg border border-ok/40 bg-ok/5 p-3 flex items-center gap-2 text-ok font-bold text-[13px]">
              <CheckCircle2 size={15} /> Task complete — pick the next mission from the rail.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
