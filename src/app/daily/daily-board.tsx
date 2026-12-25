"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Flame, RefreshCw } from "lucide-react";
import type { DailyState } from "@/lib/daily";

/** Client board over the server-provided state — polls /api/daily every 30s. */
export function DailyBoard({ initial }: { initial: DailyState }) {
  const [state, setState] = useState<DailyState>(initial);
  const [spin, setSpin] = useState(false);

  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const res = await fetch("/api/daily", { cache: "no-store" });
        if (res.ok) setState(await res.json());
      } catch {
        /* offline — keep last state */
      }
    }, 30000);
    return () => clearInterval(t);
  }, []);

  async function refresh() {
    setSpin(true);
    try {
      const res = await fetch("/api/daily", { cache: "no-store" });
      if (res.ok) setState(await res.json());
    } catch {
      /* offline */
    }
    setSpin(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2.5">
        <h2 className="text-[11px] font-semibold uppercase tracking-widest text-muted">
          {state.day} · objectives
        </h2>
        <button onClick={refresh} className="chip hover:border-accent" title="Refresh">
          <RefreshCw size={12} className={spin ? "animate-spin" : ""} />
          <span className="text-[10px]">refresh</span>
        </button>
      </div>

      <div className="grid sm:grid-cols-3 gap-2.5">
        {state.objectives.map((o) => {
          const pct = Math.min(100, Math.round((o.progress / o.need) * 100));
          return (
            <div
              key={o.key}
              className={`rounded-lg border p-3.5 transition-colors ${
                o.done ? "border-ok/40 bg-ok/5" : "border-edge bg-surface"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {o.done ? (
                    <CheckCircle2 size={16} className="text-ok shrink-0" />
                  ) : (
                    <span className="h-4 w-4 shrink-0 rounded-full border-2 border-edge" />
                  )}
                  <span className={`font-semibold text-[13.5px] ${o.done ? "text-ok" : ""}`}>{o.label}</span>
                </div>
                <span className="chip !py-0.5 !text-[10px] text-warn shrink-0">+{o.xp}</span>
              </div>
              <p className="text-muted text-[12px] leading-snug mt-2">{o.hint}</p>
              <div className="mt-2.5">
                <div className="h-1.5 rounded-full bg-surface2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${o.done ? "bg-ok" : "bg-accent"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-[10.5px] text-muted tabular-nums">
                    {o.progress}/{o.need}
                    {o.claimed ? " · bonus claimed" : o.done ? " · claiming…" : ""}
                  </span>
                  <Link href={o.href} className="text-[11px] text-accent hover:underline">
                    go →
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 rounded-lg border border-edge bg-surface p-3.5">
        <div className="flex items-center gap-2 mb-2.5">
          <Flame size={14} className={state.streak > 0 ? "text-warn" : "text-muted"} />
          <span className="text-[13px] font-semibold">{state.streak}-day XP streak</span>
          <span className="text-muted text-[11.5px]">— any XP award keeps the flame alive; the 7/30-day streaks are achievements.</span>
        </div>
        <div className="flex gap-1.5">
          {state.history.map((d) => (
            <div
              key={d.day}
              title={`${d.day}${d.active ? " · active" : ""}`}
              className={`h-6 flex-1 rounded ${
                d.active ? "bg-accent/70" : "bg-surface2"
              } ${d.day === state.day ? "ring-1 ring-accent" : ""}`}
            />
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-muted mt-1 tabular-nums">
          <span>{state.history[0]?.day.slice(5)}</span>
          <span>today</span>
        </div>
      </div>
    </div>
  );
}
