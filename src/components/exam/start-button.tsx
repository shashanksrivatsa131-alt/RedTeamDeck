"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Play, RotateCcw } from "lucide-react";

export function ExamStartButton({
  examSlug,
  hasLiveAttempt,
}: {
  examSlug: string;
  hasLiveAttempt: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/exam/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: examSlug }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push(`/exam/${examSlug}/session?attempt=${data.attemptId}`);
      } else {
        setError(data?.error ?? "Could not start the exam.");
      }
    } catch {
      setError("Could not start the exam.");
    }
    setBusy(false);
  }

  return (
    <div>
      <button className="btn btn-primary" onClick={start} disabled={busy}>
        {hasLiveAttempt ? <RotateCcw size={14} /> : <Play size={14} />}
        {busy ? "Preparing…" : hasLiveAttempt ? "Resume live attempt" : "Begin exam"}
      </button>
      {error && <div className="text-[11.5px] text-accent mt-1.5">{error}</div>}
    </div>
  );
}
