"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2, ChevronDown, ChevronUp, Lightbulb, Repeat, Send, Trophy, Zap,
} from "lucide-react";

import type { WorkbenchTaskPublic } from "./clients-props";

type ForwardResponse = {
  response?: string;
  error?: string;
  solvedInfo?: { solved?: boolean; xpAwarded?: number; already?: boolean };
};

/** Insert a header line after the last request header (before the blank line / body). */
function insertHeader(raw: string, header: string): string {
  const i = raw.indexOf("\n\n");
  if (i === -1) return `${raw.replace(/\n+$/, "")}\n${header}\n`;
  return `${raw.slice(0, i + 1)}${header}\n${raw.slice(i + 1)}`;
}

function statusTone(code: number): string {
  if (code >= 200 && code < 300) return "text-ok";
  if (code >= 300 && code < 400) return "text-info";
  if (code >= 400 && code < 500) return "text-warn";
  if (code >= 500) return "text-accent";
  return "text-muted";
}

const TAMPERS: { label: string; apply: (raw: string) => string }[] = [
  { label: "Change order ID to 1042", apply: (r) => r.replace(/orders\/\d+/g, "orders/1042") },
  { label: "Add X-Debug-Mode: 1", apply: (r) => insertHeader(r, "X-Debug-Mode: 1") },
  { label: "Ask for XML", apply: (r) => r.replace(/^Accept:[^\n]*$/im, "Accept: application/xml") },
  { label: "SQLi password", apply: (r) => r.replace(/("password"\s*:\s*")([^"]*)(")/, "$1' OR 1=1--$3") },
];

export function RepeaterClient({ tasks }: { tasks: WorkbenchTaskPublic[] }) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(tasks[0]?.id ?? null);
  const [raw, setRaw] = useState<string>(String(tasks[0]?.setup?.request ?? ""));
  const [forwarding, setForwarding] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [solve, setSolve] = useState<{ xpAwarded: number; already: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [extraSolved, setExtraSolved] = useState<string[]>([]);

  const current = tasks.find((t) => t.id === selectedId) ?? null;
  const solvedIds = useMemo(() => {
    const s = new Set(tasks.filter((t) => t.solved).map((t) => t.id));
    extraSolved.forEach((id) => s.add(id));
    return s;
  }, [tasks, extraSolved]);

  function selectTask(id: string) {
    const t = tasks.find((x) => x.id === id);
    if (!t || t.id === current?.id) return;
    setSelectedId(id);
    setRaw(String(t.setup?.request ?? ""));
    setResponse(null);
    setSolve(null);
    setError(null);
  }

  async function forward() {
    if (!current || forwarding) return;
    setForwarding(true);
    setError(null);
    setSolve(null);
    try {
      const res = await fetch("/api/workbench/repeater", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId: current.id, action: "forward", raw }),
      });
      const data = (await res.json()) as ForwardResponse;
      if (typeof data.error === "string") {
        setError(data.error);
        setResponse(null);
      } else {
        setResponse(typeof data.response === "string" ? data.response : "");
        const info = data.solvedInfo;
        if (info?.solved) {
          setSolve({ xpAwarded: Number(info.xpAwarded ?? 0), already: Boolean(info.already) });
          setExtraSolved((ids) => (ids.includes(current.id) ? ids : [...ids, current.id]));
          router.refresh();
        }
      }
    } catch {
      setError("Network error — try again.");
    }
    setForwarding(false);
  }

  if (!current) {
    return <div className="card p-6 text-[13px] text-muted">No repeater tasks available yet.</div>;
  }

  const lines = response !== null ? response.split("\n") : [];
  const statusLine = lines[0] ?? "";
  const responseRest = lines.slice(1).join("\n");
  const statusMatch = statusLine.match(/^HTTP\/[\d.]+\s+(\d{3})\b/);
  const statusCode = statusMatch ? Number(statusMatch[1]) : 0;

  return (
    <div className="grid gap-3 lg:grid-cols-[240px_minmax(0,1fr)] items-start">
      {/* ── left: task selector rail + hints ── */}
      <aside className="space-y-3 min-w-0">
        <div className="card p-2.5">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2 px-1.5">
            <Repeat size={12} /> Tasks · {solvedIds.size}/{tasks.length} cleared
          </div>
          <div className="space-y-1">
            {tasks.map((t) => {
              const active = t.id === current.id;
              const solved = solvedIds.has(t.id);
              return (
                <button
                  key={t.id}
                  onClick={() => selectTask(t.id)}
                  className={`w-full text-left rounded-md px-2 py-1.5 flex items-center gap-2 border transition-colors ${
                    active ? "bg-accentsoft border-accent/30" : "border-transparent hover:bg-surface2"
                  }`}
                >
                  <span className="chip font-mono !px-1.5 !text-[10px] shrink-0">{t.id}</span>
                  <span className={`text-[12.5px] font-semibold truncate ${active ? "text-accent" : ""}`}>{t.title}</span>
                  {solved && <CheckCircle2 size={14} className="text-ok shrink-0 ml-auto" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* hints accordion for the selected task */}
        <div className="card p-4">
          <button className="flex items-center gap-1.5 w-full text-left" onClick={() => setHintsOpen((o) => !o)}>
            {hintsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted">
              <Lightbulb size={12} /> Hints · {current.id}
            </span>
            <span className="chip !text-[10px] ml-auto">{current.hints.length}</span>
          </button>
          {hintsOpen && (
            current.hints.length > 0 ? (
              <ul className="mt-2.5 space-y-1.5">
                {current.hints.map((h, i) => (
                  <li key={i} className="text-[13px] rounded-md border border-warn/25 bg-warn/5 px-3 py-2 leading-relaxed">
                    <span className="font-bold text-warn mr-1.5">{i + 1}.</span>{h}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[12px] text-muted mt-2">No hints for this task.</p>
            )
          )}
        </div>
      </aside>

      {/* ── main: mission + request / response ── */}
      <div className="min-w-0 space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="chip font-mono !px-1.5">{current.id}</span>
          <h2 className="text-lg font-black tracking-tight">{current.title}</h2>
          {solvedIds.has(current.id) && <span className="chip !text-ok !border-ok/40">cleared</span>}
          <span className="ml-auto flex gap-1.5">
            <span className="chip">{current.xp} XP</span>
          </span>
        </div>

        {/* mission card */}
        <div className="card p-4">
          <div className="text-[10px] uppercase tracking-widest text-muted mb-2">Mission</div>
          <p className="text-[13.5px] leading-relaxed">{current.brief}</p>
        </div>

        <div className="grid gap-3 xl:grid-cols-2">
          {/* request editor */}
          <div className="card p-4 min-w-0">
            <div className="text-[10px] uppercase tracking-widest text-muted mb-2.5">Request</div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {TAMPERS.map((t) => (
                <button key={t.label} className="btn btn-sm" onClick={() => setRaw((r) => t.apply(r))}>
                  {t.label}
                </button>
              ))}
            </div>
            <textarea
              className="textarea"
              style={{ fontFamily: "var(--mono)", minHeight: "260px" }}
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              spellCheck={false}
            />
            <div className="mt-3 flex items-center gap-2 flex-wrap">
              <button className="btn btn-primary" onClick={forward} disabled={forwarding}>
                <Send size={14} />
                {forwarding ? "Forwarding…" : "Forward"}
              </button>
              {error && <span className="text-[12px] text-accent font-semibold">{error}</span>}
            </div>
          </div>

          {/* response pane */}
          <div className="card p-4 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="text-[10px] uppercase tracking-widest text-muted">Response</div>
              {response !== null && (
                <span className={`font-mono text-[12px] font-bold ${statusTone(statusCode)}`}>{statusLine}</span>
              )}
            </div>
            {response !== null ? (
              <div className="code-block fade-in" style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", minHeight: 260 }}>
                {responseRest}
              </div>
            ) : (
              <div
                className="rounded-lg border border-edge bg-surface2 p-3.5 text-[12.5px] text-muted"
                style={{ minHeight: 260 }}
              >
                No response yet — edit the request and hit Forward.
              </div>
            )}
            {solve && (
              <div className="mt-3 rounded-lg border border-ok/40 bg-ok/5 p-3 flex items-center gap-2 flex-wrap font-bold text-[13px] text-ok fade-in">
                <Trophy size={15} /> TASK COMPLETE
                <span className="chip !text-warn !border-warn/40">
                  <Zap size={11} />
                  {solve.xpAwarded > 0 ? `+${solve.xpAwarded} XP` : "already cleared"}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
