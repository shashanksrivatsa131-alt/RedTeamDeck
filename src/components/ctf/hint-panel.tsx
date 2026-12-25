"use client";

import { useState } from "react";
import { Lightbulb } from "lucide-react";

/**
 * Hint accordion — reveals one hint at a time via POST /api/ctf/hint {slug, n}.
 * Hints are public content; the reveal order is tracked client-side.
 */
export function HintPanel({ slug, total }: { slug: string; total: number }) {
  const [hints, setHints] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function revealNext() {
    if (busy || hints.length >= total) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/ctf/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, n: hints.length }),
      });
      const data: { hint?: string; error?: string } = await res.json();
      if (data.hint) {
        setHints((h) => [...h, data.hint as string]);
      } else {
        setError(data.error ?? "No more hints.");
      }
    } catch {
      setError("Network error — try again.");
    }
    setBusy(false);
  }

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted">
          <Lightbulb size={12} className="text-warn" /> Hint drawer
        </span>
        <span className="chip !text-[10px]">
          {hints.length}/{total} unlocked
        </span>
      </div>
      {hints.length > 0 && (
        <ul className="mt-2.5 space-y-1.5">
          {hints.map((h, i) => (
            <li key={i} className="text-[13px] rounded-md border border-warn/25 bg-warn/5 px-3 py-2 leading-relaxed">
              <span className="font-bold text-warn mr-1.5">{i + 1}.</span>
              {h}
            </li>
          ))}
        </ul>
      )}
      {total === 0 ? (
        <p className="text-[12px] text-muted mt-2">No hints for this one — it is all in the statement.</p>
      ) : hints.length >= total ? (
        <p className="text-[12px] text-muted mt-2">All hints unlocked.</p>
      ) : (
        <button className="btn btn-sm mt-2.5" onClick={revealNext} disabled={busy}>
          {busy ? "Unlocking…" : `Unlock hint ${hints.length + 1}`}
        </button>
      )}
      {error && <p className="text-[12px] text-accent mt-2">{error}</p>}
    </div>
  );
}
