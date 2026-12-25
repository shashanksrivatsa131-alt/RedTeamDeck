"use client";

import { useState } from "react";
import { BookOpen, Lock } from "lucide-react";
import { MD } from "@/components/md";

/**
 * Writeup panel — the server-locked gate. When solved, the text is fetched
 * on demand from GET /api/ctf/writeup (never serialized into the page payload);
 * when not solved, the panel shows only the locked notice.
 */
export function WriteupPanel({
  kind, slug, solved,
}: {
  kind: "challenge" | "machine";
  slug: string;
  solved: boolean;
}) {
  const [writeup, setWriteup] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const param = kind === "challenge" ? `slug=${encodeURIComponent(slug)}` : `machine=${encodeURIComponent(slug)}`;
      const res = await fetch(`/api/ctf/writeup?${param}`);
      const data: { writeup?: string; locked?: boolean; error?: string } = await res.json();
      if (data.writeup) setWriteup(data.writeup);
      else if (data.locked) setError("Locked — solve it first.");
      else setError(data.error ?? "Could not load the writeup.");
    } catch {
      setError("Network error — try again.");
    }
    setLoading(false);
  }

  return (
    <div className="card p-4">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted mb-2.5">
        <BookOpen size={12} /> Writeup
      </div>
      {solved ? (
        writeup ? (
          <div className="prose-red text-[13.5px]">
            <MD text={writeup} />
          </div>
        ) : (
          <div>
            <p className="text-[12.5px] text-muted leading-relaxed">
              {"You solved it — the author's full method is one click away, straight from the server."}
            </p>
            <button className="btn btn-sm mt-2" onClick={load} disabled={loading}>
              {loading ? "Decrypting…" : "Load writeup"}
            </button>
            {error && <p className="text-[12px] text-accent mt-2">{error}</p>}
          </div>
        )
      ) : (
        <div className="rounded-lg border border-edge bg-surface2 p-3 flex items-start gap-2 text-[12.5px] text-muted leading-relaxed">
          <Lock size={13} className="text-accent shrink-0 mt-0.5" />
          <span>
            Solve the {kind === "challenge" ? "challenge" : "machine"} to unlock the writeup — the server checks before it talks.
          </span>
        </div>
      )}
    </div>
  );
}
