"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2, ChevronDown, Lightbulb, Trophy, Zap, Play, RotateCcw,
  Lock, Volume2, TrendingUp, Crosshair, EyeOff,
} from "lucide-react";

// ───────────────────────── types ─────────────────────────

type WorkbenchTask = {
  id: string;
  idx: number;
  title: string;
  brief: string;
  xp: number;
  setup: {
    mission?: string;
    story?: string;
    phases?: Phase[];
  };
  solved: boolean;
  hints: string[];
};

type Phase = {
  name: string;
  actions: { id: string; label: string; progress: number; noise: number }[];
};

type PickedAction = { phase: string; id: string; label: string; progress: number; noise: number };

type OpsecVerdict = {
  chosen?: PickedAction[];
  progress: number;
  noise: number;
  needProgress: number;
  maxNoise: number;
  missionDone: boolean;
  quiet: boolean;
  verdict: string;
  solved?: boolean;
  xpAwarded?: number;
  already?: boolean;
};

type Session = {
  picks: PickedAction[];
  verdict: OpsecVerdict | null;
  budget: { needProgress: number; maxNoise: number } | null;
  busy: boolean;
  error: string | null;
};

const EMPTY_SESSION: Session = { picks: [], verdict: null, budget: null, busy: false, error: null };

async function api<T>(taskId: string, action: string, extra: Record<string, unknown> = {}): Promise<T & { error?: string }> {
  try {
    const res = await fetch("/api/workbench/opsec", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, action, ...extra }),
    });
    return (await res.json()) as T & { error?: string };
  } catch {
    return { error: "Network error — try again." } as T & { error?: string };
  }
}

// A horizontal score bar — ok fill by default, accent (red) fill when `danger`.
function ScoreBar({ label, value, max, danger }: { label: string; value: number; max: number; danger: boolean }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : value > 0 ? 100 : 0;
  return (
    <div>
      <div className="flex items-center justify-between text-[12px] mb-1">
        <span className="text-muted">{label}</span>
        <span className="font-mono font-semibold" style={{ fontFamily: "var(--mono)" }}>
          {value} / {max}
        </span>
      </div>
      <div className="h-2 rounded-full bg-surface2 border border-edge overflow-hidden">
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${pct}%`, background: danger ? "var(--accent)" : "var(--ok)" }}
        />
      </div>
    </div>
  );
}

// ───────────────────────── component ─────────────────────────

export function OpsecClient({ tasks }: { tasks: WorkbenchTask[] }) {
  const [selectedId, setSelectedId] = useState(tasks[0]?.id ?? "");
  const [sessions, setSessions] = useState<Record<string, Session>>({});
  const [solvedIds, setSolvedIds] = useState<string[]>(tasks.filter((t) => t.solved).map((t) => t.id));
  const [hintsOpen, setHintsOpen] = useState(false);

  const task = tasks.find((t) => t.id === selectedId) ?? tasks[0] ?? null;
  const session = task ? (sessions[task.id] ?? EMPTY_SESSION) : EMPTY_SESSION;
  const phases = task?.setup.phases ?? [];
  const pickedCount = session.picks.length;
  const currentPhaseIdx = pickedCount < phases.length ? pickedCount : -1;
  const totalProgress = session.picks.reduce((s, p) => s + p.progress, 0);
  const totalNoise = session.picks.reduce((s, p) => s + p.noise, 0);

  function patchSession(taskId: string, patch: Partial<Session>) {
    setSessions((prev) => ({
      ...prev,
      [taskId]: { ...(prev[taskId] ?? EMPTY_SESSION), ...patch },
    }));
  }

  function markSolved(taskId: string) {
    setSolvedIds((prev) => (prev.includes(taskId) ? prev : [...prev, taskId]));
  }

  // Sync with the server-held session (picks survive reloads) when a task is first opened.
  useEffect(() => {
    if (!task || sessions[task.id]) return;
    const t = task;
    let cancelled = false;
    api<OpsecVerdict>(t.id, "state").then((data) => {
      if (cancelled) return;
      setSessions((prev) => {
        if (prev[t.id]) return prev;
        if (data.error) {
          return { ...prev, [t.id]: { ...EMPTY_SESSION, error: data.error } };
        }
        return {
          ...prev,
          [t.id]: {
            picks: data.chosen ?? [],
            verdict: null,
            budget: { needProgress: data.needProgress, maxNoise: data.maxNoise },
            busy: false,
            error: null,
          },
        };
      });
    });
    return () => {
      cancelled = true;
    };
  }, [task, sessions]);

  async function pickAction(taskId: string, actionId: string) {
    if (session.busy) return;
    patchSession(taskId, { busy: true, error: null });
    const data = await api<{ phase: number; action: { id: string; label: string; progress: number; noise: number } }>(taskId, "pick", {
      actionId,
    });
    if (data.error || !data.action) {
      patchSession(taskId, { busy: false, error: data.error ?? "That action is not available in the current phase." });
      return;
    }
    const phaseName = phases[pickedCount]?.name ?? `Phase ${pickedCount + 1}`;
    setSessions((prev) => {
      const s = prev[taskId] ?? EMPTY_SESSION;
      return {
        ...prev,
        [taskId]: {
          ...s,
          busy: false,
          error: null,
          picks: [...s.picks, { phase: phaseName, ...data.action }],
        },
      };
    });
  }

  async function evaluate(taskId: string) {
    if (session.busy) return;
    patchSession(taskId, { busy: true, error: null });
    const data = await api<OpsecVerdict>(taskId, "evaluate");
    if (data.error || typeof data.needProgress !== "number") {
      patchSession(taskId, { busy: false, error: data.error ?? "Evaluation failed — try again." });
      return;
    }
    patchSession(taskId, {
      busy: false,
      verdict: data,
      budget: { needProgress: data.needProgress, maxNoise: data.maxNoise },
    });
    if (data.solved) markSolved(taskId);
  }

  async function reset(taskId: string) {
    if (session.busy) return;
    patchSession(taskId, { busy: true, error: null });
    const data = await api<{ ok?: boolean }>(taskId, "reset");
    if (data.error) {
      patchSession(taskId, { busy: false, error: data.error });
      return;
    }
    setSessions((prev) => {
      const s = prev[taskId] ?? EMPTY_SESSION;
      return {
        ...prev,
        [taskId]: { ...s, picks: [], verdict: null, busy: false, error: null },
      };
    });
  }

  if (!task) {
    return (
      <div className="card p-8 text-center">
        <div className="font-semibold mb-1">No OPSEC missions yet</div>
        <div className="text-[13px] text-muted">The simulator has no missions loaded right now.</div>
      </div>
    );
  }

  const missionComplete = pickedCount >= phases.length;

  return (
    <div className="workspace-grid gap-3">
      {/* ───────── LEFT: mission list + hints ───────── */}
      <aside className="card p-3 min-w-0 self-start">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2.5 px-1">
          <EyeOff size={12} /> Missions
        </div>
        <div className="space-y-1">
          {tasks.map((t) => {
            const active = t.id === task.id;
            const solved = solvedIds.includes(t.id);
            return (
              <button
                key={t.id}
                onClick={() => {
                  setSelectedId(t.id);
                  setHintsOpen(false);
                }}
                className={`w-full text-left rounded-lg border px-2.5 py-2 flex items-center gap-2.5 transition-colors ${
                  active ? "border-accent/30 bg-accentsoft" : "border-transparent hover:bg-surface2"
                }`}
              >
                {solved ? (
                  <CheckCircle2 size={14} className="text-ok shrink-0" />
                ) : (
                  <span className="chip font-mono !px-1.5 shrink-0">{String(t.idx).padStart(2, "0")}</span>
                )}
                <span className="text-[13px] font-semibold truncate">{t.title}</span>
                <span className="chip ml-auto shrink-0">{t.xp} XP</span>
              </button>
            );
          })}
        </div>

        {task.hints.length > 0 && (
          <div className="mt-3 rounded-lg border border-warn/25 bg-warn/5 p-2.5">
            <button className="flex items-center gap-1.5 w-full text-left" onClick={() => setHintsOpen((o) => !o)}>
              <ChevronDown size={14} className={`text-warn transition-transform ${hintsOpen ? "" : "-rotate-90"}`} />
              <span className="text-[12px] font-bold text-warn flex items-center gap-1.5">
                <Lightbulb size={12} /> Hints ({task.hints.length})
              </span>
            </button>
            {hintsOpen && (
              <ol className="list-decimal pl-4 mt-2 space-y-1.5 text-[12px] text-muted leading-relaxed">
                {task.hints.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ol>
            )}
          </div>
        )}
      </aside>

      {/* ───────── RIGHT: mission runner ───────── */}
      <div className="min-w-0 space-y-3">
        {/* Mission card */}
        <div className="card p-4">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="chip font-mono !px-1.5">{task.id}</span>
            <span className="text-[13.5px] font-bold">{task.title}</span>
            {task.setup.mission && <span className="chip">{task.setup.mission}</span>}
            {solvedIds.includes(task.id) && <span className="chip !text-ok !border-ok/40"><CheckCircle2 size={11} /> cleared</span>}
          </div>
          <p className="text-[13px] text-muted leading-relaxed">{task.brief}</p>
          {task.setup.story && (
            <div className="mt-3 rounded-lg border border-info/30 bg-surface2 p-3.5">
              <div className="text-[10px] uppercase tracking-widest text-info mb-1.5">Situation</div>
              <p className="text-[13px] leading-relaxed">{task.setup.story}</p>
            </div>
          )}
        </div>

        {session.error && (
          <div className="rounded-lg border border-accent/40 bg-accentsoft p-3 text-[13px] text-accent fade-in">{session.error}</div>
        )}

        {/* Phase-by-phase stepper */}
        {phases.map((phase, i) => {
          const done = i < pickedCount;
          const current = i === currentPhaseIdx;
          const locked = i > pickedCount;
          const chosen = done ? session.picks[i] : null;
          return (
            <div key={`${phase.name}-${i}`} className={`card p-4 ${locked ? "opacity-60" : ""}`}>
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className={`chip font-mono !px-1.5 ${current ? "!text-accent !border-accent/40" : ""}`}>P{i + 1}</span>
                <span className="text-[13px] font-bold">{phase.name}</span>
                <span className="ml-auto flex items-center gap-1.5">
                  {done && <span className="chip !text-ok !border-ok/40"><CheckCircle2 size={11} /> done</span>}
                  {current && <span className="chip !text-accent !border-accent/40">in progress</span>}
                  {locked && (
                    <span className="chip">
                      <Lock size={11} /> locked
                    </span>
                  )}
                </span>
              </div>

              {current && (
                <div className="space-y-1.5">
                  {phase.actions.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => pickAction(task.id, a.id)}
                      disabled={session.busy}
                      className="w-full text-left rounded-lg border border-edge bg-surface2/60 hover:border-accent/40 hover:bg-accentsoft p-3 transition-colors disabled:opacity-50 disabled:cursor-default"
                    >
                      <div className="flex items-start gap-2 flex-wrap">
                        <span className="text-[13px] font-semibold leading-snug flex-1 min-w-[200px]">{a.label}</span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          <span className="chip !text-ok !border-ok/40">
                            <TrendingUp size={10} /> +{a.progress} progress
                          </span>
                          <span className="chip !text-accent !border-accent/40">
                            <Volume2 size={10} /> {a.noise} noise
                          </span>
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {done && chosen && (
                <div className="flex items-center gap-2 rounded-lg border border-ok/30 bg-ok/5 px-3 py-2 flex-wrap">
                  <CheckCircle2 size={13} className="text-ok shrink-0" />
                  <span className="text-[13px] flex-1 min-w-[180px]">{chosen.label}</span>
                  <span className="chip !text-ok !border-ok/40"><TrendingUp size={10} /> +{chosen.progress}</span>
                  <span className="chip !text-accent !border-accent/40"><Volume2 size={10} /> {chosen.noise} noise</span>
                </div>
              )}
            </div>
          );
        })}

        {/* Controls */}
        <div className="card p-4 flex flex-wrap items-center gap-2">
          <button className="btn btn-primary" onClick={() => evaluate(task.id)} disabled={session.busy || !missionComplete}>
            <Play size={13} /> {session.verdict ? "Re-evaluate" : "Evaluate trajectory"}
          </button>
          <button className="btn" onClick={() => reset(task.id)} disabled={session.busy || pickedCount === 0}>
            <RotateCcw size={13} /> Reset
          </button>
          {!missionComplete && (
            <span className="text-[12px] text-muted">
              phase {Math.min(pickedCount + 1, phases.length)} of {phases.length} — complete every phase to evaluate
            </span>
          )}
        </div>

        {/* Trajectory */}
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="text-[10px] uppercase tracking-widest text-muted">Trajectory</div>
            <span className="chip ml-auto">{pickedCount}/{phases.length} phases</span>
          </div>
          {session.picks.length === 0 ? (
            <p className="text-[12px] text-muted">No moves logged — pick an action in the current phase.</p>
          ) : (
            <ol className="space-y-1.5">
              {session.picks.map((p, i) => (
                <li key={`${p.id}-${i}`} className="flex items-center gap-2 rounded-md border border-edge bg-surface2/60 px-2.5 py-1.5 flex-wrap">
                  <span className="chip font-mono !px-1.5 shrink-0">{i + 1}</span>
                  <span className="text-[12px] text-muted shrink-0">{p.phase}</span>
                  <span className="text-[12.5px] font-medium truncate flex-1 min-w-[160px]">{p.label}</span>
                  <span className="chip !text-ok !border-ok/40 shrink-0">+{p.progress}</span>
                  <span className="chip !text-accent !border-accent/40 shrink-0">{p.noise} noise</span>
                </li>
              ))}
            </ol>
          )}
          {session.picks.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap mt-3">
              <span className="chip !text-ok !border-ok/40"><TrendingUp size={11} /> {totalProgress} progress</span>
              <span className="chip !text-accent !border-accent/40"><Volume2 size={11} /> {totalNoise} noise</span>
              {session.budget && <span className="chip"><Crosshair size={11} /> budget {session.budget.maxNoise} noise</span>}
            </div>
          )}
        </div>

        {/* Verdict / debrief */}
        {session.verdict && (
          <div className="card p-4 fade-in">
            <div className="text-[10px] uppercase tracking-widest text-muted mb-3">Debrief</div>
            <div className="space-y-3.5">
              <ScoreBar label="Mission progress" value={session.verdict.progress} max={session.verdict.needProgress} danger={!session.verdict.missionDone} />
              <ScoreBar label="Detection noise" value={session.verdict.noise} max={session.verdict.maxNoise} danger={!session.verdict.quiet} />
            </div>
            <div className="flex items-center gap-1.5 flex-wrap mt-3">
              <span className={`chip ${session.verdict.missionDone ? "!text-ok !border-ok/40" : "!text-accent !border-accent/40"}`}>
                {session.verdict.missionDone ? "objective achieved" : "objective missed"}
              </span>
              <span className={`chip ${session.verdict.quiet ? "!text-ok !border-ok/40" : "!text-accent !border-accent/40"}`}>
                {session.verdict.quiet ? "noise budget respected" : "noise budget blown"}
              </span>
            </div>
            <p className="text-[13px] mt-2.5 leading-relaxed">{session.verdict.verdict}</p>
            {session.verdict.solved && (
              <div className="mt-3 rounded-lg border border-ok/40 bg-ok/5 p-3 flex items-center gap-2 flex-wrap text-ok">
                <span className="flex items-center gap-2 font-bold text-[13px]">
                  <Trophy size={15} /> {session.verdict.already ? "Mission cleared — previously" : "Mission cleared"}
                </span>
                {session.verdict.xpAwarded ? (
                  <span className="chip !text-warn !border-warn/40"><Zap size={11} /> +{session.verdict.xpAwarded} XP</span>
                ) : null}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
