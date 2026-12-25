"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Droplet, Flag, Lightbulb, Trophy, Zap } from "lucide-react";
import { MD } from "@/components/md";
import { WriteupPanel } from "@/components/ctf/writeup-panel";

export type PublicStage = { stage: number; name: string; prompt: string; hint: string };

type MachineResult = {
  correct: boolean;
  isBlood?: boolean;
  xpAwarded?: number;
  bloodBonus?: number;
  alreadySolved?: boolean;
  rooted?: boolean;
  total?: number;
  error?: string;
};

const SHAKE_CSS = `@keyframes ctfShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}.ctf-shake{animation:ctfShake .35s ease}`;

export function MachineClient({
  slug, name, points, stages, solvedStages,
}: {
  slug: string;
  name: string;
  points: number;
  stages: PublicStage[];
  solvedStages: number[];
}) {
  const router = useRouter();
  const [solved, setSolved] = useState<number[]>(solvedStages);
  const rooted = solved.length >= stages.length;
  const stageXp = Math.round(points / 3);

  function handleSolved(idx: number) {
    setSolved((s) => (s.includes(idx) ? s : [...s, idx]));
    router.refresh(); // server re-renders with the new MachineStageSolve rows
  }

  return (
    <div className="space-y-3">
      <style>{SHAKE_CSS}</style>

      {rooted && (
        <div className="card p-4 border-ok/40 bg-ok/5 fade-in">
          <div className="flex items-center gap-2 flex-wrap font-bold text-ok text-[14px]">
            <Trophy size={16} /> {name} rooted — all three flags captured
          </div>
          <p className="text-[12.5px] text-muted mt-1.5 leading-relaxed">
            Machine writeup unlocked below, straight from the server.
          </p>
        </div>
      )}

      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted">
        <Flag size={12} className="text-accent" /> Attack chain — 3 stages, {stageXp} XP each
      </div>

      {stages.map((s, idx) => (
        <StageCard
          key={idx}
          slug={slug}
          idx={idx}
          stage={s}
          stageXp={stageXp}
          solved={solved.includes(idx)}
          onSolved={handleSolved}
        />
      ))}

      <WriteupPanel kind="machine" slug={slug} solved={rooted} />
    </div>
  );
}

function StageCard({
  slug, idx, stage, stageXp, solved, onSolved,
}: {
  slug: string;
  idx: number;
  stage: PublicStage;
  stageXp: number;
  solved: boolean;
  onSolved: (idx: number) => void;
}) {
  const [flag, setFlag] = useState("");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<MachineResult | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [hintOpen, setHintOpen] = useState(false);

  async function submit() {
    if (!flag.trim() || checking || solved) return;
    setChecking(true);
    setResult(null);
    try {
      const res = await fetch("/api/ctf/machine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, stage: idx, flag }),
      });
      const data: MachineResult = await res.json();
      setResult(data);
      if (data.correct) onSolved(idx);
      else setShakeKey((k) => k + 1);
    } catch {
      setResult({ correct: false, error: "Network error — try again." });
    }
    setChecking(false);
  }

  return (
    <div className={`card p-4 ${solved ? "border-ok/40" : ""}`}>
      <div className="flex items-center gap-2.5 flex-wrap">
        <span className={`chip font-mono !px-1.5 ${solved ? "text-ok border-ok/40" : ""}`}>
          {solved ? <CheckCircle2 size={12} /> : `S${stage.stage}`}
        </span>
        <span className="font-bold">{stage.name}</span>
        <span className="chip ml-auto">
          <Flag size={10} className="text-accent" /> {stageXp} XP
        </span>
      </div>

      <div className="prose-red text-[13.5px] mt-2">
        <MD text={stage.prompt} />
      </div>

      <div className="mt-2.5 rounded-lg border border-warn/25 bg-warn/5 p-2.5">
        <button className="flex items-center gap-1.5 text-[11.5px] font-bold text-warn" onClick={() => setHintOpen((o) => !o)}>
          <Lightbulb size={12} /> {hintOpen ? "Hide stage hint" : "Stage hint"}
        </button>
        {hintOpen && <p className="text-[12.5px] text-muted mt-1.5 leading-relaxed">{stage.hint}</p>}
      </div>

      <div className="flex gap-2 mt-3">
        <input
          className="input"
          style={{ fontFamily: "var(--mono)" }}
          value={flag}
          onChange={(e) => setFlag(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder={solved ? "stage flag captured" : "flag{…}"}
          disabled={solved}
        />
        <button className="btn btn-primary shrink-0" onClick={submit} disabled={solved || checking}>
          {checking ? "Checking…" : solved ? <CheckCircle2 size={15} /> : "Submit"}
        </button>
      </div>

      {result?.error && (
        <div className="mt-3 rounded-lg border border-edge bg-surface2 p-3 text-[13px] text-muted fade-in">
          {result.error}
        </div>
      )}

      {result && !result.error && result.correct && (
        <div
          className={`mt-3 rounded-lg border p-3 fade-in ${result.isBlood ? "border-accent/50 bg-accentsoft glow-red" : "border-ok/40 bg-ok/5"}`}
        >
          <div className="flex items-center gap-2 flex-wrap font-bold text-[13.5px] text-ok">
            <CheckCircle2 size={15} /> {stage.name} flag accepted
            {result.xpAwarded ? (
              <span className="chip text-warn border-warn/40">
                <Zap size={11} /> +{result.xpAwarded} XP
              </span>
            ) : null}
            {result.alreadySolved && <span className="chip">already solved</span>}
            {result.rooted && <span className="chip text-ok border-ok/40">machine rooted</span>}
          </div>
          {result.isBlood && (
            <div className="flex items-center gap-1.5 mt-1.5 text-[12.5px] font-bold text-accent">
              <Droplet size={13} /> FIRST BLOOD{result.bloodBonus ? ` — +${result.bloodBonus} XP bonus` : ""}
            </div>
          )}
        </div>
      )}

      {result && !result.correct && !result.error && (
        <div
          key={shakeKey}
          className="ctf-shake mt-3 rounded-lg border border-accent/40 bg-accentsoft p-3 text-[13px] font-semibold text-accent fade-in"
        >
          Incorrect flag for this stage — the prompt carries everything you need.
        </div>
      )}
    </div>
  );
}
