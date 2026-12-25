"use client";

import { useState } from "react";
import {
  CheckCircle2, ChevronDown, Lightbulb, Trophy, Zap, Play, Radar, Target,
  X, Plus, Braces, Table2, Search, FileCode2,
} from "lucide-react";

// ───────────────────────── types ─────────────────────────

type WorkbenchTask = {
  id: string;
  idx: number;
  title: string;
  brief: string;
  xp: number;
  setup: {
    mode?: string;
    table?: string;
    events?: KEvent[];
    fields?: string[];
    hintNote?: string;
  };
  solved: boolean;
  hints: string[];
};

type KEvent = { id: number; [k: string]: unknown };

type Condition = { field: string; op: "contains" | "equals" | "startswith"; value: string };

type PurpleResult = {
  matched: number[];
  hitAllTargets: boolean;
  falsePositives: number[];
  solved: boolean;
  feedback: string;
  xpAwarded?: number;
  already?: boolean;
};

type Session = {
  logsource: string;
  conditions: Condition[];
  query: string;
  busy: boolean;
  error: string | null;
  result: PurpleResult | null;
};

const OPS: Condition["op"][] = ["contains", "equals", "startswith"];

async function api<T>(taskId: string, action: string, payload: Record<string, unknown> = {}): Promise<T & { error?: string }> {
  try {
    const res = await fetch("/api/workbench/purple", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, action, ...payload }),
    });
    return (await res.json()) as T & { error?: string };
  } catch {
    return { error: "Network error — try again." } as T & { error?: string };
  }
}

function makeSession(t: WorkbenchTask): Session {
  const fields = t.setup.fields ?? [];
  return {
    logsource: "",
    conditions: [{ field: fields[0] ?? "", op: "contains", value: "" }],
    query: "",
    busy: false,
    error: null,
    result: null,
  };
}

function eventColumns(events: KEvent[]): string[] {
  const seen: string[] = [];
  for (const e of events) {
    for (const k of Object.keys(e)) {
      if (!seen.includes(k)) seen.push(k);
    }
  }
  return ["id", ...seen.filter((k) => k !== "id")];
}

// Cosmetic Sigma YAML preview for the builder state (never sent anywhere).
function sigmaYaml(title: string, logsource: string, conditions: Condition[]): string {
  const lines: string[] = [
    `title: ${title || "detection rule"}`,
    "status: experimental",
    "description: training rule built in the purple telemetry studio (synthetic data)",
    "logsource:",
    `  category: ${logsource || "any"}`,
    "detection:",
    "  selection:",
  ];
  for (const c of conditions) {
    lines.push(`    ${c.field}|${c.op}: '${c.value.replace(/'/g, "''")}'`);
  }
  lines.push("  condition: selection");
  return lines.join("\n");
}

// ───────────────────────── component ─────────────────────────

export function PurpleClient({ tasks }: { tasks: WorkbenchTask[] }) {
  const [selectedId, setSelectedId] = useState(tasks[0]?.id ?? "");
  const [sessions, setSessions] = useState<Record<string, Session>>({});
  const [solvedIds, setSolvedIds] = useState<string[]>(tasks.filter((t) => t.solved).map((t) => t.id));
  const [hintsOpen, setHintsOpen] = useState(false);

  const task = tasks.find((t) => t.id === selectedId) ?? tasks[0] ?? null;
  const session = task
    ? (sessions[task.id] ?? makeSession(task))
    : { logsource: "", conditions: [] as Condition[], query: "", busy: false, error: null, result: null };
  const mode = task?.setup.mode === "kql" ? "kql" : "sigma";
  const events = task?.setup.events ?? [];
  const fields = task?.setup.fields ?? [];
  const cols = eventColumns(events);
  const matchedIds = session.result?.matched ?? [];

  function patchSession(taskId: string, patch: Partial<Session>) {
    setSessions((prev) => {
      const t = tasks.find((x) => x.id === taskId);
      const base = prev[taskId] ?? (t ? makeSession(t) : null);
      if (!base) return prev;
      return { ...prev, [taskId]: { ...base, ...patch } };
    });
  }

  function markSolved(taskId: string) {
    setSolvedIds((prev) => (prev.includes(taskId) ? prev : [...prev, taskId]));
  }

  async function runSigma() {
    if (!task || session.busy) return;
    const t = task;
    const rule = {
      logsource: session.logsource.trim(),
      conditions: session.conditions.map((c) => ({ field: c.field, op: c.op, value: c.value })),
    };
    patchSession(t.id, { busy: true, error: null });
    const data = await api<PurpleResult>(t.id, "sigma", { rule });
    if (data.error || !Array.isArray(data.matched)) {
      patchSession(t.id, { busy: false, error: data.error ?? "Run failed — try again." });
      return;
    }
    patchSession(t.id, { busy: false, result: data });
    if (data.solved) markSolved(t.id);
  }

  async function runKql() {
    if (!task || session.busy) return;
    const t = task;
    if (!session.query.trim()) {
      patchSession(t.id, { error: "Write a query first." });
      return;
    }
    patchSession(t.id, { busy: true, error: null });
    const data = await api<PurpleResult>(t.id, "kql", { query: session.query });
    if (data.error || !Array.isArray(data.matched)) {
      patchSession(t.id, { busy: false, error: data.error ?? "Run failed — try again." });
      return;
    }
    patchSession(t.id, { busy: false, result: data });
    if (data.solved) markSolved(t.id);
  }

  function updateCondition(i: number, patch: Partial<Condition>) {
    if (!task) return;
    patchSession(task.id, {
      conditions: session.conditions.map((c, j) => (j === i ? { ...c, ...patch } : c)),
    });
  }

  function addCondition() {
    if (!task) return;
    patchSession(task.id, {
      conditions: [...session.conditions, { field: fields[0] ?? "", op: "contains", value: "" }],
    });
  }

  function removeCondition(i: number) {
    if (!task || session.conditions.length <= 1) return;
    patchSession(task.id, { conditions: session.conditions.filter((_, j) => j !== i) });
  }

  if (!task) {
    return (
      <div className="card p-8 text-center">
        <div className="font-semibold mb-1">No detection tasks yet</div>
        <div className="text-[13px] text-muted">The studio has no event sets loaded right now.</div>
      </div>
    );
  }

  return (
    <div className="workspace-grid gap-3">
      {/* ───────── LEFT: task list + hints ───────── */}
      <aside className="card p-3 min-w-0 self-start">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2.5 px-1">
          <Radar size={12} /> Detection tasks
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

      {/* ───────── RIGHT: studio ───────── */}
      <div className="min-w-0 space-y-3">
        {/* Task brief */}
        <div className="card p-4">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="chip font-mono !px-1.5">{task.id}</span>
            <span className="text-[13.5px] font-bold">{task.title}</span>
            <span className="chip">{mode === "kql" ? "KQL" : "Sigma"}</span>
            {task.setup.table && <span className="chip font-mono">{task.setup.table}</span>}
            {solvedIds.includes(task.id) && <span className="chip !text-ok !border-ok/40"><CheckCircle2 size={11} /> cleared</span>}
          </div>
          <p className="text-[13px] text-muted leading-relaxed">{task.brief}</p>
        </div>

        {/* Target legend */}
        <div className="card p-3 flex items-center gap-2">
          <Target size={13} className="text-info shrink-0" />
          <span className="text-[12.5px] text-muted leading-snug">
            Target: your rule must flag the malicious rows — <span className="text-foreground font-semibold">exactly them</span>. Missed rows and false positives both cost the solve.
          </span>
        </div>

        {session.error && (
          <div className="rounded-lg border border-accent/40 bg-accentsoft p-3 text-[13px] text-accent fade-in">{session.error}</div>
        )}

        {/* Rule builder (sigma) */}
        {mode === "sigma" && (
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-2.5">
              <div className="text-[10px] uppercase tracking-widest text-muted">Rule builder</div>
              <span className="chip ml-auto">conditions are AND-ed</span>
            </div>
            <label className="block">
              <span className="text-[12px] text-muted font-semibold">Logsource (optional)</span>
              <input
                className="input mt-1"
                style={{ fontFamily: "var(--mono)" }}
                placeholder="e.g. win:powershell — leave blank to match any source"
                value={session.logsource}
                onChange={(e) => patchSession(task.id, { logsource: e.target.value })}
              />
            </label>
            <div className="mt-3 space-y-2">
              {session.conditions.map((c, i) => (
                <div key={i} className="flex gap-2 items-start flex-wrap">
                  <span className="chip font-mono !px-1.5 shrink-0 mt-1.5">{i === 0 ? "IF" : "AND"}</span>
                  <select
                    className="select w-[160px] shrink-0"
                    value={c.field}
                    onChange={(e) => updateCondition(i, { field: e.target.value })}
                  >
                    {(fields.length ? fields : [c.field]).map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                  <select
                    className="select w-[120px] shrink-0"
                    value={c.op}
                    onChange={(e) => updateCondition(i, { op: e.target.value as Condition["op"] })}
                  >
                    {OPS.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                  <input
                    className="input flex-1 min-w-[180px]"
                    style={{ fontFamily: "var(--mono)" }}
                    placeholder="value to match…"
                    value={c.value}
                    onChange={(e) => updateCondition(i, { value: e.target.value })}
                  />
                  {session.conditions.length > 1 && (
                    <button className="btn btn-sm shrink-0 mt-0.5" onClick={() => removeCondition(i)} title="Remove condition">
                      <X size={13} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button className="btn btn-sm mt-2.5" onClick={addCondition}>
              <Plus size={13} /> Add condition
            </button>
            <div className="mt-4">
              <button className="btn btn-primary" onClick={runSigma} disabled={session.busy}>
                <Play size={13} /> {session.busy ? "Running…" : "Run rule"}
              </button>
            </div>
          </div>
        )}

        {/* KQL console */}
        {mode === "kql" && (
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-2.5">
              <div className="text-[10px] uppercase tracking-widest text-muted">KQL console</div>
              <span className="chip ml-auto font-mono">{task.setup.table ?? "DeviceProcessEvents"}</span>
            </div>
            <textarea
              className="textarea min-h-[110px]"
              style={{ fontFamily: "var(--mono)" }}
              placeholder={'DeviceProcessEvents\n| where FileName == "…"\n| summarize count=count() by FileName\n| where count > 50'}
              value={session.query}
              onChange={(e) => patchSession(task.id, { query: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) runKql();
              }}
            />
            <button className="btn btn-primary mt-2.5" onClick={runKql} disabled={session.busy}>
              <Search size={13} /> {session.busy ? "Running…" : "Run query"}
            </button>
          </div>
        )}

        {/* Event stream */}
        <div className="card p-4 min-w-0 overflow-x-auto">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted">
              <Table2 size={12} /> Event stream
            </div>
            <span className="chip ml-auto">{events.length} rows</span>
            {session.result && (
              <span className={`chip ${matchedIds.length > 0 ? "!text-ok !border-ok/40" : ""}`}>
                {matchedIds.length} matched
              </span>
            )}
          </div>
          <table className="w-full text-[12px] border-collapse">
            <thead>
              <tr className="text-left">
                {cols.map((c) => (
                  <th key={c} className="py-1.5 pr-4 pl-2 font-semibold text-muted border-b border-edge whitespace-nowrap">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {events.map((e) => {
                const hit = matchedIds.includes(e.id);
                return (
                  <tr key={e.id} className={hit ? "bg-ok/5" : ""}>
                    {cols.map((c) => (
                      <td
                        key={c}
                        className={`py-1.5 pr-4 pl-2 align-top font-mono text-[11.5px] whitespace-nowrap max-w-[360px] truncate ${
                          c === "id" && hit ? "text-ok font-semibold" : hit ? "text-foreground" : "text-muted"
                        }`}
                        title={String(e[c] ?? "")}
                      >
                        {String(e[c] ?? "")}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {task.setup.hintNote && (
            <p className="mt-2.5 text-[12px] text-muted leading-relaxed">{task.setup.hintNote}</p>
          )}
        </div>

        {/* Run result */}
        {session.result && (
          <div className="card p-4 fade-in">
            <div className="flex items-center gap-2 mb-2.5">
              <div className="text-[10px] uppercase tracking-widest text-muted">Run result</div>
              <span className="chip ml-auto">{session.result.matched.length}/{events.length} rows matched</span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`chip ${session.result.hitAllTargets ? "!text-ok !border-ok/40" : "!text-accent !border-accent/40"}`}>
                {session.result.hitAllTargets ? "all malicious rows hit" : "missing malicious rows"}
              </span>
              <span className={`chip ${session.result.falsePositives.length === 0 ? "!text-ok !border-ok/40" : "!text-accent !border-accent/40"}`}>
                {session.result.falsePositives.length === 0
                  ? "no false positives"
                  : `${session.result.falsePositives.length} false positive${session.result.falsePositives.length > 1 ? "s" : ""}`}
              </span>
            </div>
            <p className="text-[13px] mt-2.5 leading-relaxed">{session.result.feedback}</p>
            {session.result.falsePositives.length > 0 && (
              <p className="text-[12px] text-muted mt-1.5">
                Flagged benign row ids: <span className="font-mono">{session.result.falsePositives.join(", ")}</span>
              </p>
            )}
            {session.result.solved && (
              <div className="mt-3 rounded-lg border border-ok/40 bg-ok/5 p-3 flex items-center gap-2 flex-wrap text-ok">
                <span className="flex items-center gap-2 font-bold text-[13px]">
                  <Trophy size={15} /> {session.result.already ? "Detection cleared — previously" : "Detection cleared"}
                </span>
                {session.result.xpAwarded ? (
                  <span className="chip !text-warn !border-warn/40"><Zap size={11} /> +{session.result.xpAwarded} XP</span>
                ) : null}
              </div>
            )}
          </div>
        )}

        {/* Sigma YAML preview (cosmetic) */}
        {mode === "sigma" && (
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-2.5">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted">
                <FileCode2 size={12} /> Sigma preview
              </div>
              <span className="chip ml-auto"><Braces size={11} /> cosmetic</span>
            </div>
            <pre className="code-block">{sigmaYaml(task.title, session.logsource.trim(), session.conditions)}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
