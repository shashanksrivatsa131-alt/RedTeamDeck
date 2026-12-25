"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Droplet, Flag, Zap } from "lucide-react";

type VerifyResult = {
  correct: boolean;
  isBlood?: boolean;
  xpAwarded?: number;
  bloodBonus?: number;
  alreadySolved?: boolean;
  total?: number;
  error?: string;
};

const SHAKE_CSS = `@keyframes ctfShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}.ctf-shake{animation:ctfShake .35s ease}`;

export function FlagSubmit({
  slug, points, solved,
}: {
  slug: string;
  points: number;
  solved: boolean;
}) {
  const router = useRouter();
  const [flag, setFlag] = useState("");
  const [checking, setChecking] = useState(false);
  const [done, setDone] = useState(solved);
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [result]);

  async function submit() {
    if (!flag.trim() || checking || done) return;
    setChecking(true);
    setResult(null);
    try {
      const res = await fetch("/api/ctf/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, flag }),
      });
      const data: VerifyResult = await res.json();
      setResult(data);
      if (data.correct) {
        setDone(true);
        router.refresh(); // server re-renders: solve chip + writeup unlock
      } else {
        setShakeKey((k) => k + 1);
      }
    } catch {
      setResult({ correct: false, error: "Network error — try again." });
    }
    setChecking(false);
  }

  return (
    <div className="card p-4">
      <style>{SHAKE_CSS}</style>
      <div className="flex items-center justify-between mb-2.5">
        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted">
          <Flag size={12} className="text-accent" /> Flag submit
        </span>
        <span className="chip !text-[10px]">{points} pts</span>
      </div>
      <div className="flex gap-2">
        <input
          className="input"
          style={{ fontFamily: "var(--mono)" }}
          value={flag}
          onChange={(e) => setFlag(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder={done ? "flag captured" : "flag{…}"}
          disabled={done}
        />
        <button className="btn btn-primary shrink-0" onClick={submit} disabled={done || checking}>
          {checking ? "Checking…" : done ? <CheckCircle2 size={15} /> : "Submit"}
        </button>
      </div>

      {result?.error && (
        <div ref={resultRef} className="mt-3 rounded-lg border border-edge bg-surface2 p-3 text-[13px] text-muted fade-in">
          {result.error}
        </div>
      )}

      {result && !result.error && result.correct && (
        <div
          ref={resultRef}
          className={`mt-3 rounded-lg border p-3 fade-in ${result.isBlood ? "border-accent/50 bg-accentsoft glow-red" : "border-ok/40 bg-ok/5"}`}
        >
          <div className="flex items-center gap-2 flex-wrap font-bold text-[13.5px] text-ok">
            <CheckCircle2 size={15} /> Flag accepted
            {result.xpAwarded ? (
              <span className="chip text-warn border-warn/40">
                <Zap size={11} /> +{result.xpAwarded} XP
              </span>
            ) : null}
            {result.alreadySolved && <span className="chip">already solved</span>}
          </div>
          {result.isBlood && (
            <div className="flex items-center gap-1.5 mt-1.5 text-[12.5px] font-bold text-accent">
              <Droplet size={13} /> FIRST BLOOD{result.bloodBonus ? ` — +${result.bloodBonus} XP bonus` : ""}
            </div>
          )}
          <p className="text-[12.5px] text-muted mt-1.5 leading-relaxed">
            Writeup unlocked below — take the method with you.
          </p>
        </div>
      )}

      {result && !result.correct && !result.error && (
        <div
          key={shakeKey}
          ref={resultRef}
          className="ctf-shake mt-3 rounded-lg border border-accent/40 bg-accentsoft p-3 text-[13px] font-semibold text-accent fade-in"
        >
          Incorrect flag — re-read the statement and the artifacts.
        </div>
      )}

      {done && !result && (
        <div className="mt-3 rounded-lg border border-ok/40 bg-ok/5 p-3 flex items-center gap-2 text-ok font-bold text-[13px]">
          <CheckCircle2 size={15} /> Challenge solved — writeup unlocked.
        </div>
      )}
    </div>
  );
}
