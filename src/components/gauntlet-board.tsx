"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Zap } from "lucide-react";
import { ProgressBar } from "@/components/ui";
import { LevelChip } from "@/components/md";

/** Public gauntlet payload — mirrors the server whitelist. `answer` never appears here. */
export type PublicGauntletItem = {
  id: number;
  category: string;
  title: string;
  prompt: string;
  points: number;
  difficulty: string;
  options?: string[]; // mcq option texts only (public by design)
};

type ApiResponse = { correct?: boolean; xpAwarded?: number; total?: number; error?: string };

const SHAKE_CSS =
  "@keyframes gauntlet-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}.gauntlet-shake{animation:gauntlet-shake 420ms ease}";

export function GauntletBoard({
  items,
  solvedIds,
}: {
  items: PublicGauntletItem[];
  solvedIds: number[];
}) {
  const [solved, setSolved] = useState<Set<number>>(() => new Set(solvedIds));
  const [xpTotal, setXpTotal] = useState<number | null>(null);

  const categories = useMemo(() => {
    const map = new Map<string, PublicGauntletItem[]>();
    for (const it of items) {
      const list = map.get(it.category);
      if (list) list.push(it);
      else map.set(it.category, [it]);
    }
    return [...map.entries()];
  }, [items]);

  const totalPoints = useMemo(() => items.reduce((a, b) => a + b.points, 0), [items]);
  const solvedCount = useMemo(() => items.filter((i) => solved.has(i.id)).length, [items, solved]);
  const earnedPoints = useMemo(
    () => items.filter((i) => solved.has(i.id)).reduce((a, b) => a + b.points, 0),
    [items, solved]
  );

  function handleSolved(item: PublicGauntletItem, total: number | null) {
    setSolved((prev) => {
      if (prev.has(item.id)) return prev;
      const next = new Set(prev);
      next.add(item.id);
      return next;
    });
    if (typeof total === "number") setXpTotal(total);
  }

  return (
    <div className="space-y-6">
      <style>{SHAKE_CSS}</style>

      <section className="card p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{ background: "radial-gradient(600px 200px at 15% 0%, var(--accent), transparent)" }}
        />
        <div className="flex items-center gap-2 mb-1.5">
          <Zap size={14} className="text-accent" />
          <span className="text-[10px] uppercase tracking-widest text-muted">GAUNTLET-100</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight">One hundred rapid skill checks</h1>
        <p className="mt-2 text-muted text-[13.5px] max-w-2xl leading-relaxed">
          Ten categories, ten checks each — recon, web, crypto, shells, AD, networking, OPSEC, binary, cloud and
          purple. Short answers, no hints, no mercy. Every check is graded server-side.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="chip">{solvedCount}/100 solved</span>
          <span className="chip">
            {earnedPoints.toLocaleString()}/{totalPoints.toLocaleString()} points
          </span>
          {xpTotal !== null && <span className="chip !text-accent !border-accent/40">{xpTotal.toLocaleString()} XP bank</span>}
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
          {categories.map(([cat, catItems]) => {
            const done = catItems.filter((i) => solved.has(i.id)).length;
            const pct = Math.round((done / catItems.length) * 100);
            return (
              <div key={cat}>
                <div className="text-[9px] uppercase tracking-wider text-muted mb-1 truncate">
                  {cat.split(" ")[0]} · {done}/{catItems.length}
                </div>
                <ProgressBar value={pct} className="h-1" />
              </div>
            );
          })}
        </div>
      </section>

      {categories.map(([cat, catItems]) => {
        const done = catItems.filter((i) => solved.has(i.id)).length;
        return (
          <section key={cat}>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-[15px] font-bold tracking-tight">{cat}</h2>
              <span className="chip">{done}/{catItems.length} cleared</span>
              <div className="flex-1 min-w-[80px]">
                <ProgressBar value={(done / catItems.length) * 100} className="h-1" />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {catItems.map((item) => (
                <GauntletCard
                  key={item.id}
                  item={item}
                  solved={solved.has(item.id)}
                  onSolved={handleSolved}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function GauntletCard({
  item,
  solved,
  onSolved,
}: {
  item: PublicGauntletItem;
  solved: boolean;
  onSolved: (item: PublicGauntletItem, total: number | null) => void;
}) {
  const [value, setValue] = useState("");
  const [pick, setPick] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(false);

  const isMcq = Array.isArray(item.options);
  const canSubmit = isMcq ? pick !== null : value.trim().length > 0;

  async function submit() {
    if (solved || busy || !canSubmit) return;
    const answerValue = isMcq && pick !== null ? item.options![pick] : value;
    setBusy(true);
    try {
      const res = await fetch("/api/gauntlet/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id, value: answerValue }),
      });
      const data: ApiResponse = await res.json().catch(() => ({}));
      if (res.ok && data.correct) {
        onSolved(item, typeof data.total === "number" ? data.total : null);
      } else {
        setWrong(true);
        setValue("");
        setPick(null);
        window.setTimeout(() => setWrong(false), 480);
      }
    } catch {
      setWrong(true);
      window.setTimeout(() => setWrong(false), 480);
    }
    setBusy(false);
  }

  return (
    <div
      className={`card p-4 transition-colors ${
        solved ? "border-ok/60" : wrong ? "border-accent/60 gauntlet-shake" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="font-bold text-[13.5px] leading-snug">{item.title}</div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="chip !text-[10px]">#{item.id}</span>
          <span className="chip !text-[10px]">{item.points} pts</span>
          <LevelChip level={item.difficulty} />
        </div>
      </div>
      <p className="mt-1.5 text-[13px] text-muted leading-relaxed">{item.prompt}</p>

      {solved ? (
        <div className="mt-3 flex items-center gap-2 text-ok">
          <CheckCircle2 size={14} />
          <span className="text-[11px] font-bold uppercase tracking-wider">Cleared</span>
          <span className="chip !text-[10px] text-ok border-ok/40">+{item.points} XP</span>
        </div>
      ) : (
        <div className="mt-3">
          {isMcq ? (
            <div className="space-y-1.5">
              {item.options!.map((opt, j) => (
                <label
                  key={j}
                  className={`flex items-center gap-2.5 rounded-md border px-3 py-1.5 text-[12.5px] cursor-pointer transition-colors ${
                    pick === j ? "border-accent/50 bg-accentsoft" : "border-edge hover:border-edgestrong"
                  }`}
                >
                  <input
                    type="radio"
                    name={`gauntlet-${item.id}`}
                    checked={pick === j}
                    onChange={() => setPick(j)}
                    disabled={busy}
                  />
                  {opt}
                </label>
              ))}
              <button type="button" className="btn btn-sm mt-2" onClick={submit} disabled={busy || pick === null}>
                {busy ? "Checking…" : "Submit check"}
              </button>
            </div>
          ) : (
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <input
                className="input !py-1.5 !text-[12.5px]"
                style={{ fontFamily: "var(--mono)" }}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="answer"
                disabled={busy}
                autoComplete="off"
                spellCheck={false}
              />
              <button type="submit" className="btn btn-sm shrink-0" disabled={busy || !canSubmit}>
                {busy ? "Checking…" : "Submit"}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
