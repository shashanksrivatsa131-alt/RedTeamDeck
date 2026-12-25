"use client";

import { useRef, useState } from "react";
import { ExternalLink, Gavel, RefreshCcw, Send, Sparkles, Swords, Users, Zap } from "lucide-react";
import type { ModelPublic } from "@/lib/models";

export type CouncilModeName = "council" | "roundtable" | "duel";

type SeatResult = {
  key: string;
  name: string;
  role: string;
  accent: string;
  vendor: string;
  ok: boolean;
  content: string;
  reason?: string;
  latencyMs: number;
};

type CouncilResponse = {
  ok: boolean;
  sessionId?: number;
  topic: string;
  mode: CouncilModeName;
  searched: boolean;
  seats: SeatResult[];
  chair: { ok: boolean; content: string; reason?: string };
  sources: { url: string; name: string; host: string }[];
  xp?: { awarded: boolean; total: number };
  reason?: string;
};

type Turn =
  | { kind: "question"; text: string; mode: CouncilModeName }
  | { kind: "result"; data: CouncilResponse };

const MODES: { id: CouncilModeName; label: string; blurb: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: "council", label: "Council", blurb: "3 seats, auto-picked by topic router", icon: Users },
  { id: "roundtable", label: "Round Table", blurb: "5 seats, full-spectrum doctrine mix", icon: Sparkles },
  { id: "duel", label: "Duel", blurb: "offense vs defense, head to head", icon: Swords },
];

const DUEL_OPTIONS = [
  "Strategist vs Blue Counter",
  "Exploit Engineer vs Analyst",
  "Wildcard vs Architect",
  "Long-Hauler vs Blue Counter",
];

export function CouncilConsole({
  models,
  suggestions,
  stats,
}: {
  models: ModelPublic[];
  suggestions: string[];
  stats: { sessions: number; distinctModels: number; roundtables: number; duels: number };
}) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<CouncilModeName>("council");
  const [duelPair, setDuelPair] = useState(0);
  const [busy, setBusy] = useState(false);
  const [xpToast, setXpToast] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const modelByKey = new Map(models.map((m) => [m.key, m]));

  async function convene(q: string) {
    const question = q.trim();
    if (!question || busy) return;
    setInput("");
    setBusy(true);
    setTurns((prev) => [...prev, { kind: "question", text: question, mode }]);
    setTimeout(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }), 60);
    try {
      const res = await fetch("/api/council/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question, mode, duelPair }),
      });
      const data: CouncilResponse = await res.json();
      setTurns((prev) => [...prev, { kind: "result", data }]);
      if (data.xp?.awarded) {
        setXpToast(`+30 XP — council briefing #${data.sessionId}`);
        setTimeout(() => setXpToast(null), 3500);
      }
    } catch {
      setTurns((prev) => [
        ...prev,
        {
          kind: "result",
          data: {
            ok: false, topic: "general", mode, searched: false, seats: [],
            chair: { ok: false, content: "", reason: "network error — try again in a moment" },
            sources: [],
          },
        },
      ]);
    } finally {
      setBusy(false);
      setTimeout(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }), 80);
    }
  }

  return (
    <div className="card relative flex flex-col" style={{ height: "min(700px, 74vh)" }}>
      {xpToast && (
        <div className="absolute -top-3 right-4 chip bg-accent text-white border-accent shadow-lg animate-pulse">
          <Zap size={11} className="inline mr-1" />
          {xpToast}
        </div>
      )}

      {/* mode selector */}
      <div className="border-b border-edge p-3 flex flex-wrap gap-2 items-center">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              disabled={busy}
              title={m.blurb}
              className={`chip flex items-center gap-1.5 transition-colors disabled:opacity-50 ${
                active ? "!border-accent/60 !text-accent bg-accentsoft" : "hover:border-accent/40 hover:text-accent"
              }`}
            >
              <Icon size={12} />
              {m.label}
            </button>
          );
        })}
        {mode === "duel" && (
          <select
            value={duelPair}
            onChange={(e) => setDuelPair(Number(e.target.value))}
            disabled={busy}
            className="input !py-1 !text-[11px] !w-auto"
          >
            {DUEL_OPTIONS.map((label, i) => (
              <option key={label} value={i}>
                {label}
              </option>
            ))}
          </select>
        )}
        <span className="ml-auto text-[10.5px] text-muted hidden sm:block">
          {stats.sessions} sessions · {stats.distinctModels}/10 models heard
          {stats.roundtables > 0 && ` · ${stats.roundtables} round tables`}
          {stats.duels > 0 && ` · ${stats.duels} duels`}
        </span>
      </div>

      {/* transcript */}
      <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-5">
        {turns.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <span className="w-12 h-12 rounded-xl bg-accentsoft text-accent grid place-items-center mb-3">
              <Gavel size={22} />
            </span>
            <div className="font-bold text-[14.5px]">Convene the Model Council</div>
            <p className="text-[12.5px] text-muted leading-relaxed mt-1 max-w-lg">
              Ten frontier model personas — GPT, Claude, Gemini, Grok, DeepSeek, Qwen, Kimi, GLM, Mistral, Muse — each
              with its own doctrine, answer your question in parallel. A neutral Chairman merges their briefs into one
              consensus call: verdict, consensus, dissent, next moves. Intel questions are grounded in live internet search.
            </p>
            <div className="flex flex-wrap gap-1.5 justify-center mt-4 max-w-xl">
              {suggestions.map((s) => (
                <button key={s} onClick={() => convene(s)} className="chip hover:border-accent/60 hover:text-accent transition-colors">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {turns.map((t, i) =>
          t.kind === "question" ? (
            <div key={i} className="flex justify-end">
              <div className="rounded-xl px-3.5 py-2.5 max-w-[82%] bg-accent text-white rounded-br-sm">
                <div className="text-[10px] uppercase tracking-widest opacity-80 mb-0.5">
                  {t.mode === "duel" ? "duel motion" : t.mode === "roundtable" ? "round-table question" : "council question"}
                </div>
                <p className="text-[13px] leading-relaxed whitespace-pre-wrap">{t.text}</p>
              </div>
            </div>
          ) : (
            <div key={i} className="space-y-3">
              {!t.data.ok && t.data.seats.length === 0 && (
                <div className="rounded-xl px-3.5 py-2.5 bg-surface2 border border-edge text-[13px] text-muted">
                  {t.data.chair?.reason ?? t.data.reason ?? "The council could not convene — try again shortly."}
                </div>
              )}

              {/* seat answers */}
              <div className={`grid gap-3 ${t.data.seats.length >= 3 ? "md:grid-cols-2 xl:grid-cols-3" : "md:grid-cols-2"}`}>
                {t.data.seats.map((s) => {
                  const meta = modelByKey.get(s.key);
                  return (
                    <div key={s.key} className="rounded-xl border border-edge bg-surface2 overflow-hidden flex flex-col">
                      <div className="px-3 py-2 border-b border-edge flex items-center gap-2" style={{ background: `${s.accent}14` }}>
                        <span className="w-6 h-6 rounded-md grid place-items-center text-white text-[10px] font-black shrink-0" style={{ background: s.accent }}>
                          {s.name.replace(/[^A-Z0-9]/g, "").slice(0, 2)}
                        </span>
                        <div className="min-w-0 leading-tight">
                          <div className="text-[12px] font-bold truncate" style={{ color: s.accent }}>
                            {s.name}
                          </div>
                          <div className="text-[10px] text-muted truncate">
                            {s.role} · {meta?.vendor ?? s.vendor}
                            {s.ok && ` · ${(s.latencyMs / 1000).toFixed(1)}s`}
                          </div>
                        </div>
                        {meta && (
                          <span className="ml-auto chip !py-0 !text-[9px] shrink-0" title={`${meta.contextK}K context · ${meta.params}`}>
                            {meta.contextK}K
                          </span>
                        )}
                      </div>
                      <div className="px-3 py-2.5 flex-1">
                        {s.ok ? (
                          <p className="text-[12px] leading-relaxed whitespace-pre-wrap">{s.content}</p>
                        ) : (
                          <p className="text-[12px] text-muted italic">seat unavailable — {s.reason}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* chairman synthesis */}
              {t.data.chair?.content && (
                <div className="rounded-xl border border-accent/30 bg-accentsoft/40 overflow-hidden">
                  <div className="px-3.5 py-2 border-b border-accent/20 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-accent text-white grid place-items-center shrink-0">
                      <Gavel size={12} />
                    </span>
                    <div className="text-[12.5px] font-black text-accent">Chairman — consensus brief</div>
                    <span className="ml-auto chip !py-0 !text-[9px]">
                      {t.data.mode} · topic: {t.data.topic}
                      {t.data.searched && " · live sources"}
                    </span>
                  </div>
                  <div className="px-3.5 py-3">
                    <p className="text-[13px] leading-relaxed whitespace-pre-wrap">{t.data.chair.content}</p>
                  </div>
                </div>
              )}

              {/* sources */}
              {t.data.sources.length > 0 && (
                <div className="rounded-xl border border-edge bg-surface2 px-3.5 py-2.5">
                  <div className="text-[10px] uppercase tracking-widest text-muted mb-1.5">Sources — shared live-search corpus</div>
                  <div className="grid sm:grid-cols-2 gap-1">
                    {t.data.sources.map((s) => (
                      <a
                        key={s.url}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-[11.5px] text-accent hover:underline leading-snug truncate"
                        title={s.name}
                      >
                        <ExternalLink size={10} className="inline mr-1" />
                        {s.name.length > 64 ? s.name.slice(0, 64) + "…" : s.name}
                        <span className="text-muted"> · {s.host}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        )}

        {busy && turns[turns.length - 1]?.kind === "question" && (
          <div className="space-y-3">
            <div className={`grid gap-3 ${mode === "roundtable" ? "md:grid-cols-3" : mode === "duel" ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
              {Array.from({ length: mode === "roundtable" ? 5 : mode === "duel" ? 2 : 3 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-dashed border-edge bg-surface2/50 p-3 flex items-start gap-2.5 animate-pulse">
                  <RefreshCcw size={13} className="text-muted mt-0.5" />
                  <div className="text-[12px] text-muted leading-relaxed">seat {i + 1} drafting its brief…</div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-accentsoft text-accent grid place-items-center shrink-0">
                <RefreshCcw size={13} className="animate-spin" />
              </span>
              <div className="rounded-xl px-3.5 py-2.5 bg-surface2 border border-edge text-[13px] text-muted">
                Routing the question, fetching live sources, running parallel model briefs — the Chairman synthesizes last.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* input */}
      <form
        className="border-t border-edge p-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          convene(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            mode === "duel"
              ? "Propose a motion for the duel — e.g. is MFA-phishing unstoppable?"
              : "Ask the council anything — attack planning, exploits, intel, detection…"
          }
          disabled={busy}
          maxLength={600}
          className="input flex-1"
        />
        <button type="submit" disabled={busy || !input.trim()} className="btn-primary disabled:opacity-50">
          {busy ? <RefreshCcw size={14} className="animate-spin" /> : <Send size={14} />}
        </button>
      </form>
    </div>
  );
}
