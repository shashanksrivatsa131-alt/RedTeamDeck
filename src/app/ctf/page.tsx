import Link from "next/link";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CatChip, LevelChip } from "@/components/md";
import { CheckCircle2, Droplet, Flag, Monitor, Server, Terminal, Trophy, Users, Zap } from "lucide-react";

export const metadata: Metadata = { title: "CTF Arena" };
export const dynamic = "force-dynamic";

const CATEGORIES = ["web", "crypto", "forensics", "reversing", "pwn", "osint", "mobile", "cloud", "misc"];

/** Category color accents (mirrors the CatChip palette) for the points-cards. */
const CAT_TEXT: Record<string, string> = {
  web: "text-info",
  crypto: "text-ok",
  forensics: "text-warn",
  reversing: "text-[#b00b69]",
  pwn: "text-accent",
  osint: "text-muted",
  misc: "text-muted",
};
const CAT_BAR: Record<string, string> = {
  web: "bg-info",
  crypto: "bg-ok",
  forensics: "bg-warn",
  reversing: "bg-[#b00b69]",
  pwn: "bg-accent",
  osint: "bg-muted",
  misc: "bg-muted",
};

export default async function CtfArenaPage() {
  const user = await getCurrentUser();
  const [challenges, machines] = await Promise.all([
    prisma.ctfChallenge.findMany({
      orderBy: { order: "asc" },
      select: { slug: true, category: true, title: true, points: true, difficulty: true, solves: true },
    }),
    prisma.ctfMachine.findMany({
      orderBy: { order: "asc" },
      select: { slug: true, name: true, difficulty: true, points: true, os: true, solves: true },
    }),
  ]);

  let solvedSet = new Set<string>();
  let bloodSet = new Set<string>();
  const stageMap = new Map<string, number>();
  let arenaXp = 0;
  if (user) {
    const [cs, ms] = await Promise.all([
      prisma.ctfSolve.findMany({ where: { userId: user.id }, select: { challengeSlug: true, isBlood: true, xpAwarded: true } }),
      prisma.machineStageSolve.findMany({ where: { userId: user.id }, select: { machineSlug: true, stageIdx: true, xpAwarded: true } }),
    ]);
    solvedSet = new Set(cs.map((c) => c.challengeSlug));
    bloodSet = new Set(cs.filter((c) => c.isBlood).map((c) => c.challengeSlug));
    for (const m of ms) stageMap.set(m.machineSlug, (stageMap.get(m.machineSlug) ?? 0) + 1);
    arenaXp = cs.reduce((a, c) => a + c.xpAwarded, 0) + ms.reduce((a, m) => a + m.xpAwarded, 0);
  }

  const totalSolves = challenges.reduce((a, c) => a + c.solves, 0);
  const rootedCount = [...stageMap.values()].filter((n) => n >= 3).length;

  return (
    <div className="space-y-5">
      {/* Hero */}
      <div className="card p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none" style={{ background: "radial-gradient(500px 180px at 15% 0%, var(--accent), transparent)" }} />
        <div className="text-[10px] uppercase tracking-widest text-muted mb-1.5">Live-fire range</div>
        <h1 className="text-2xl font-black tracking-tight flex items-center gap-2.5">
          <Flag size={22} className="text-accent" /> CTF Arena
        </h1>
        <p className="mt-2 text-muted text-[13.5px] max-w-2xl leading-relaxed">
          {challenges.length} challenges across {CATEGORIES.length} categories · {machines.length} multi-stage machines ·{" "}
          {totalSolves} total solves. Every flag is synthetic and solvable in-browser from the statement alone —
          graded server-side, with a first-blood bonus on anything nobody has touched yet.
        </p>
      </div>

      {/* Operator stats */}
      {user && (
        <div className="card p-4 flex items-center gap-2.5 flex-wrap">
          <Trophy size={15} className="text-warn shrink-0" />
          <span className="font-bold text-[13.5px]">{user.displayName}</span>
          <span className="chip text-ok border-ok/40">
            <CheckCircle2 size={11} /> {solvedSet.size}/{challenges.length} challenges
          </span>
          <span className="chip text-ok border-ok/40">
            <Server size={11} /> {rootedCount}/{machines.length} machines rooted
          </span>
          <span className="chip text-warn border-warn/40">
            <Zap size={11} /> {arenaXp} XP from the arena
          </span>
          <span className="chip text-accent border-accent/40">
            <Droplet size={11} /> {bloodSet.size} first bloods
          </span>
        </div>
      )}

      {/* Jeopardy board */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[15px] font-bold tracking-tight">Jeopardy board</h2>
          {user && <span className="chip">{solvedSet.size}/{challenges.length} solved</span>}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 items-start">
          {CATEGORIES.map((cat) => {
            const list = challenges.filter((c) => c.category === cat);
            return (
              <div key={cat} className="space-y-2">
                <div className="flex items-center justify-between px-0.5">
                  <CatChip cat={cat} />
                  <span className="text-[10.5px] text-muted">{list.length}</span>
                </div>
                {list.map((ch) => {
                  const solved = solvedSet.has(ch.slug);
                  return (
                    <Link
                      key={ch.slug}
                      href={`/ctf/challenge/${ch.slug}`}
                      className={`card p-3.5 group hover:border-accent/50 transition-colors relative overflow-hidden ${solved ? "border-ok/40" : ""}`}
                    >
                      <span className={`absolute top-0 left-0 right-0 h-[2px] ${CAT_BAR[cat]}`} />
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="font-bold text-[13px] leading-snug group-hover:text-accent transition-colors">
                          {ch.title}
                        </span>
                        {solved && <CheckCircle2 size={14} className="text-ok shrink-0" />}
                      </div>
                      <div className={`mt-2 text-[22px] font-black font-mono tabular-nums leading-none ${CAT_TEXT[cat]}`}>
                        {ch.points}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[10.5px] text-muted">
                        <span>{ch.difficulty}</span>
                        <span className="inline-flex items-center gap-1">
                          <Users size={10} /> {ch.solves}
                        </span>
                      </div>
                      {bloodSet.has(ch.slug) && (
                        <span className="chip !text-[10px] text-accent border-accent/40 mt-2">
                          <Droplet size={10} /> blood
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Machines strip */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[15px] font-bold tracking-tight flex items-center gap-1.5">
            <Server size={15} className="text-muted" /> Machines
          </h2>
          {user && <span className="chip">{rootedCount}/{machines.length} rooted</span>}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {machines.map((m) => {
            const done = stageMap.get(m.slug) ?? 0;
            const OsIcon = m.os === "Windows" ? Monitor : Terminal;
            return (
              <Link
                key={m.slug}
                href={`/ctf/machine/${m.slug}`}
                className="card p-4 group hover:border-accent/50 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <OsIcon size={15} className={m.os === "Windows" ? "text-info" : "text-ok"} />
                  <span className="font-bold group-hover:text-accent transition-colors">{m.name}</span>
                  <span className="chip ml-auto">{m.os}</span>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="text-xl font-black font-mono tabular-nums">{m.points}</span>
                  <LevelChip level={m.difficulty} />
                </div>
                <div className="mt-3 flex items-center gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={`h-1.5 flex-1 rounded-full ${i < done ? "bg-ok" : "bg-surface2 border border-edge"}`} />
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between text-[10.5px] text-muted">
                  <span>{done}/3 stages{done >= 3 ? " · rooted" : ""}</span>
                  <span className="inline-flex items-center gap-1">
                    <Users size={10} /> {m.solves}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
