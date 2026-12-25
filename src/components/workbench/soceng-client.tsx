"use client";

import { useState } from "react";
import {
  CheckCircle2, ChevronDown, Lightbulb, Trophy, Zap, Send, Mail, User,
  Gauge, ShieldAlert, ListChecks,
} from "lucide-react";

// ───────────────────────── types ─────────────────────────

type WorkbenchTask = {
  id: string;
  idx: number;
  title: string;
  brief: string;
  xp: number;
  setup: {
    scenario?: string;
    persona?: string;
    fields?: string[];
    linkChoices?: { text?: string; url?: string };
  };
  solved: boolean;
  hints: string[];
};

type Draft = { fromName: string; subject: string; body: string; linkText: string; linkUrl: string };

type SocengResult = {
  psych: number;
  spam: number;
  psychHits: string[];
  spamHits: string[];
  minPsych: number;
  maxSpam: number;
  solved: boolean;
  verdict: string;
  xpAwarded?: number;
  already?: boolean;
};

type Session = {
  draft: Draft;
  busy: boolean;
  error: string | null;
  result: SocengResult | null;
};

const EMPTY_DRAFT: Draft = { fromName: "", subject: "", body: "", linkText: "", linkUrl: "" };
const EMPTY_SESSION: Session = { draft: EMPTY_DRAFT, busy: false, error: null, result: null };

async function api<T>(taskId: string, action: string, payload: Record<string, unknown> = {}): Promise<T & { error?: string }> {
  try {
    const res = await fetch("/api/workbench/soceng", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, action, ...payload }),
    });
    return (await res.json()) as T & { error?: string };
  } catch {
    return { error: "Network error — try again." } as T & { error?: string };
  }
}

// Horizontal score bar with fixed fill color (psych = green, spam = red).
function ScoreBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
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
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

// ───────────────────────── component ─────────────────────────

export function SocengClient({ tasks }: { tasks: WorkbenchTask[] }) {
  const [selectedId, setSelectedId] = useState(tasks[0]?.id ?? "");
  const [sessions, setSessions] = useState<Record<string, Session>>({});
  const [solvedIds, setSolvedIds] = useState<string[]>(tasks.filter((t) => t.solved).map((t) => t.id));
  const [hintsOpen, setHintsOpen] = useState(false);

  const task = tasks.find((t) => t.id === selectedId) ?? tasks[0] ?? null;
  const session = task ? (sessions[task.id] ?? EMPTY_SESSION) : EMPTY_SESSION;
  const composerFields = task?.setup.fields ?? [];
  const has = (f: string) => composerFields.includes(f);
  const draft = session.draft;
  const linkChoices = task?.setup.linkChoices;

  function patchSession(taskId: string, patch: Partial<Session>) {
    setSessions((prev) => ({
      ...prev,
      [taskId]: { ...(prev[taskId] ?? EMPTY_SESSION), ...patch },
    }));
  }

  function patchDraft(taskId: string, patch: Partial<Draft>) {
    setSessions((prev) => ({
      ...prev,
      [taskId]: {
        ...(prev[taskId] ?? EMPTY_SESSION),
        draft: { ...(prev[taskId] ?? EMPTY_SESSION).draft, ...patch },
      },
    }));
  }

  function markSolved(taskId: string) {
    setSolvedIds((prev) => (prev.includes(taskId) ? prev : [...prev, taskId]));
  }

  async function sendLure() {
    if (!task || session.busy) return;
    const t = task;
    const fields: Record<string, string> = {};
    for (const f of composerFields) {
      if (f in EMPTY_DRAFT) fields[f] = draft[f as keyof Draft];
    }
    if (!fields.subject?.trim() || !fields.body?.trim()) {
      patchSession(t.id, { error: "Fill the subject and body before sending." });
      return;
    }
    patchSession(t.id, { busy: true, error: null });
    const data = await api<SocengResult>(t.id, "send", { fields });
    if (data.error || typeof data.psych !== "number" || typeof data.spam !== "number") {
      patchSession(t.id, { busy: false, error: data.error ?? "The gateway rejected the send — try again." });
      return;
    }
    patchSession(t.id, { busy: false, result: data });
    if (data.solved) markSolved(t.id);
  }

  if (!task) {
    return (
      <div className="card p-8 text-center">
        <div className="font-semibold mb-1">No lure exercises yet</div>
        <div className="text-[13px] text-muted">The lab has no personas loaded right now.</div>
      </div>
    );
  }

  return (
    <div className="workspace-grid gap-3">
      {/* ───────── LEFT: exercise list + hints ───────── */}
      <aside className="card p-3 min-w-0 self-start">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2.5 px-1">
          <Mail size={12} /> Lure exercises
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

      {/* ───────── RIGHT: lab bench ───────── */}
      <div className="min-w-0 space-y-3">
        {/* Mission card */}
        <div className="card p-4">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="chip font-mono !px-1.5">{task.id}</span>
            <span className="text-[13.5px] font-bold">{task.title}</span>
            {task.setup.scenario && <span className="chip">{task.setup.scenario}</span>}
            {solvedIds.includes(task.id) && <span className="chip !text-ok !border-ok/40"><CheckCircle2 size={11} /> cleared</span>}
          </div>
          <p className="text-[13px] text-muted leading-relaxed">{task.brief}</p>
        </div>

        {/* Persona card */}
        {task.setup.persona && (
          <div className="card p-4">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2">
              <User size={12} /> Target persona
            </div>
            <div className="flex items-start gap-2.5">
              <span className="rounded-md border border-edge bg-surface2 p-2 shrink-0">
                <User size={15} className="text-info" />
              </span>
              <p className="text-[13px] leading-relaxed">{task.setup.persona}</p>
            </div>
          </div>
        )}

        {session.error && (
          <div className="rounded-lg border border-accent/40 bg-accentsoft p-3 text-[13px] text-accent fade-in">{session.error}</div>
        )}

        {/* Lure composer */}
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="text-[10px] uppercase tracking-widest text-muted">Lure composer</div>
            <span className="chip ml-auto">gateway-scored</span>
          </div>

          {linkChoices && (linkChoices.text || linkChoices.url) && (
            <div className="rounded-lg border border-info/30 bg-surface2 p-2.5 mb-3 text-[12px] text-muted leading-relaxed">
              Lab-provided lure assets — link text <span className="font-mono">“{linkChoices.text}”</span>
              {linkChoices.url && <> → <span className="font-mono">{linkChoices.url}</span></>}
            </div>
          )}

          <div className="space-y-3">
            {has("fromName") && (
              <label className="block">
                <span className="text-[12px] text-muted font-semibold">From (display name)</span>
                <input
                  className="input mt-1"
                  placeholder="e.g. Sam Okafor — IT Service Desk"
                  value={draft.fromName}
                  onChange={(e) => patchDraft(task.id, { fromName: e.target.value })}
                />
              </label>
            )}
            {has("subject") && (
              <label className="block">
                <span className="text-[12px] text-muted font-semibold">Subject</span>
                <input
                  className="input mt-1"
                  placeholder="a credible, specific subject line…"
                  value={draft.subject}
                  onChange={(e) => patchDraft(task.id, { subject: e.target.value })}
                />
              </label>
            )}
            {has("body") && (
              <label className="block">
                <span className="text-[12px] text-muted font-semibold">Message body</span>
                <textarea
                  className="textarea mt-1 min-h-[140px]"
                  placeholder="address the persona by name, lean on a plausible pretext…"
                  value={draft.body}
                  onChange={(e) => patchDraft(task.id, { body: e.target.value })}
                />
              </label>
            )}
            {has("linkText") && (
              <label className="block">
                <span className="text-[12px] text-muted font-semibold">Link text</span>
                <input
                  className="input mt-1"
                  placeholder={linkChoices?.text ?? "the visible words of the link…"}
                  value={draft.linkText}
                  onChange={(e) => patchDraft(task.id, { linkText: e.target.value })}
                />
              </label>
            )}
            {has("linkUrl") && (
              <label className="block">
                <span className="text-[12px] text-muted font-semibold">Link URL</span>
                <input
                  className="input mt-1"
                  style={{ fontFamily: "var(--mono)" }}
                  placeholder={linkChoices?.url ?? "https://…"}
                  value={draft.linkUrl}
                  onChange={(e) => patchDraft(task.id, { linkUrl: e.target.value })}
                />
              </label>
            )}
          </div>

          <button className="btn btn-primary mt-3.5" onClick={sendLure} disabled={session.busy}>
            <Send size={13} /> {session.busy ? "Sending…" : "Send lure"}
          </button>
        </div>

        {/* Gateway report */}
        {session.result && (
          <div className="card p-4 fade-in">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted">
                <Gauge size={12} /> Gateway report
              </div>
              <span className={`chip ml-auto ${session.result.solved ? "!text-ok !border-ok/40" : "!text-accent !border-accent/40"}`}>
                {session.result.solved ? "delivered" : "bounced"}
              </span>
            </div>
            <div className="space-y-3.5">
              <ScoreBar label="Persuasion (psych)" value={session.result.psych} max={session.result.minPsych} color="var(--ok)" />
              <ScoreBar label="Spam signals" value={session.result.spam} max={session.result.maxSpam} color="var(--accent)" />
            </div>
            <div className="mt-3.5 space-y-2">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-ok mb-1">
                  <ListChecks size={12} /> Psych levers triggered
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {session.result.psychHits.length > 0 ? (
                    session.result.psychHits.map((h, i) => (
                      <span key={i} className="chip !text-ok !border-ok/40">{h}</span>
                    ))
                  ) : (
                    <span className="chip">none — the lure did not move the target</span>
                  )}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-accent mb-1">
                  <ShieldAlert size={12} /> Spam flags raised
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {session.result.spamHits.length > 0 ? (
                    session.result.spamHits.map((h, i) => (
                      <span key={i} className="chip !text-accent !border-accent/40">{h}</span>
                    ))
                  ) : (
                    <span className="chip !text-ok !border-ok/40">clean — no spam signals</span>
                  )}
                </div>
              </div>
            </div>
            <p className="text-[13px] mt-3 leading-relaxed">{session.result.verdict}</p>
            {session.result.solved && (
              <div className="mt-3 rounded-lg border border-ok/40 bg-ok/5 p-3 flex items-center gap-2 flex-wrap text-ok">
                <span className="flex items-center gap-2 font-bold text-[13px]">
                  <Trophy size={15} /> {session.result.already ? "Lure cleared — previously" : "Lure landed — the target clicked"}
                </span>
                {session.result.xpAwarded ? (
                  <span className="chip !text-warn !border-warn/40"><Zap size={11} /> +{session.result.xpAwarded} XP</span>
                ) : null}
              </div>
            )}
          </div>
        )}

        {/* Craft tips */}
        <div className="card p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2">
            <Lightbulb size={12} /> Craft notes
          </div>
          <ul className="space-y-1.5 text-[12.5px] leading-relaxed">
            <li>
              <span className="text-ok font-semibold">Authority + urgency + personalization raise psych</span>
              <span className="text-muted"> — a plausible sender role, a deadline, and the target’s own name, team or current workload all push the score up.</span>
            </li>
            <li>
              <span className="text-accent font-semibold">Caps, spam words and mismatched links raise spam</span>
              <span className="text-muted"> — SHOUTING subjects, known junk phrases and a link whose text does not match its host push the score toward the gateway budget.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
