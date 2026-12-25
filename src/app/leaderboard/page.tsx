import Link from "next/link";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { Crown, Medal, Trophy, GraduationCap, Terminal, Flag, Zap, Bug, User } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = { title: "Leaderboard" };

type CountRow = { userId: string; _count: { _all: number } };

const PODIUM_COLORS = ["#ffd44d", "#c3cad3", "#cd7f32"]; // gold, silver, bronze

export default async function LeaderboardPage() {
  const me = await getCurrentUser();

  // One Promise.all of aggregate queries — per-user earned badges across every surface.
  const [users, lessonsDone, wbSolves, ctfSolves, gauntletSolves, validReports, achCounts] = await Promise.all([
    prisma.user.findMany({ orderBy: [{ xp: "desc" }, { createdAt: "asc" }] }),
    prisma.lessonProgress.groupBy({ by: ["userId"], where: { completed: true }, _count: { _all: true } }),
    prisma.workbenchSolve.groupBy({ by: ["userId"], _count: { _all: true } }),
    prisma.ctfSolve.groupBy({ by: ["userId"], _count: { _all: true } }),
    prisma.gauntletSolve.groupBy({ by: ["userId"], _count: { _all: true } }),
    prisma.bountyReport.groupBy({ by: ["userId"], where: { status: "triaged-valid" }, _count: { _all: true } }),
    prisma.userAchievement.groupBy({ by: ["userId"], _count: { _all: true } }),
  ]);

  const toMap = (rows: CountRow[]) => new Map(rows.map((r) => [r.userId, r._count._all]));
  const lessons = toMap(lessonsDone);
  const workbench = toMap(wbSolves);
  const ctf = toMap(ctfSolves);
  const gauntlet = toMap(gauntletSolves);
  const bounty = toMap(validReports);
  const achievements = toMap(achCounts);

  const badges = (userId: string) => [
    { n: lessons.get(userId) ?? 0, label: "lessons", icon: GraduationCap },
    { n: workbench.get(userId) ?? 0, label: "workbench", icon: Terminal },
    { n: ctf.get(userId) ?? 0, label: "ctf", icon: Flag },
    { n: gauntlet.get(userId) ?? 0, label: "gauntlet", icon: Zap },
    { n: bounty.get(userId) ?? 0, label: "bounty", icon: Bug },
    { n: achievements.get(userId) ?? 0, label: "achievements", icon: Medal },
  ].filter((b) => b.n > 0);

  const podium = users.slice(0, 3);
  const totalXp = users.reduce((a, u) => a + u.xp, 0);

  return (
    <div className="space-y-6">
      <section className="card p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{ background: "radial-gradient(600px 200px at 15% 0%, var(--accent), transparent)" }}
        />
        <div className="flex items-center gap-2 mb-1.5">
          <Trophy size={14} className="text-accent" />
          <span className="text-[10px] uppercase tracking-widest text-muted">Range-wide XP</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Leaderboard</h1>
        <p className="mt-2 text-muted text-[13.5px] max-w-2xl leading-relaxed">
          Every point earned on the range — academy lessons and assessments, workbench tasks, CTF flags and machine
          stages, triaged bounty reports, gauntlet checks. {users.length} operators on the board.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="chip">{users.length} operators</span>
          <span className="chip">{totalXp.toLocaleString()} XP earned on the range</span>
          {me && <span className="chip !text-accent !border-accent/40">you: rank #{users.findIndex((u) => u.id === me.id) + 1}</span>}
        </div>
      </section>

      {podium.length > 0 && (
        <section className="grid sm:grid-cols-3 gap-3 items-end">
          {podium.map((u, i) => {
            const color = PODIUM_COLORS[i] ?? "var(--accent)";
            const isGold = i === 0;
            return (
              <div
                key={u.id}
                className={`card p-5 relative overflow-hidden transition-colors ${isGold ? "sm:order-2" : i === 1 ? "sm:order-1" : "sm:order-3"} ${
                  isGold ? "sm:pb-7" : "sm:pb-4"
                } ${me?.id === u.id ? "border-accent/50" : ""}`}
                style={{ borderColor: `${color}66`, background: `color-mix(in srgb, ${color} 7%, var(--surface))` }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black tabular-nums" style={{ color }}>
                    #{i + 1}
                  </span>
                  {isGold ? (
                    <Crown size={22} style={{ color }} />
                  ) : (
                    <Medal size={20} style={{ color }} />
                  )}
                </div>
                <div className="mt-2 font-bold text-[15px] truncate">{u.displayName}</div>
                <div className="text-[12px] text-muted tabular-nums">{u.xp.toLocaleString()} XP</div>
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {badges(u.id).map((b) => (
                    <span key={b.label} className="chip !text-[10px] !py-0">
                      <b.icon size={10} /> {b.n} {b.label}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      )}

      <section className="card overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-edge text-left text-[10px] uppercase tracking-widest text-muted">
              <th className="px-4 py-2.5 font-semibold w-12">Rank</th>
              <th className="px-4 py-2.5 font-semibold">Operator</th>
              <th className="px-4 py-2.5 font-semibold text-right">XP</th>
              <th className="px-4 py-2.5 font-semibold text-right" title="Achievements unlocked">Ach</th>
              <th className="px-4 py-2.5 font-semibold">Role</th>
              <th className="px-4 py-2.5 font-semibold">Earned badges</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => {
              const mine = me?.id === u.id;
              const rankColor = PODIUM_COLORS[i] ?? undefined;
              return (
                <tr
                  key={u.id}
                  className={`border-b border-edge last:border-0 transition-colors ${
                    mine ? "bg-accentsoft border-l-2 border-l-accent" : "hover:bg-surface2"
                  }`}
                >
                  <td className="px-4 py-2.5 tabular-nums font-bold" style={rankColor ? { color: rankColor } : undefined}>
                    {i + 1}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="flex items-center gap-2 min-w-0">
                      <User size={13} className="text-muted shrink-0" />
                      <span className="font-semibold truncate">{u.displayName}</span>
                      <span className="text-muted text-[11px] font-mono hidden sm:inline shrink-0">@{u.username}</span>
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums font-bold">{u.xp.toLocaleString()}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    <span className={`inline-flex items-center gap-1 ${(achievements.get(u.id) ?? 0) > 0 ? "text-accent" : "text-muted"}`}>
                      <Medal size={11} /> {achievements.get(u.id) ?? 0}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    {mine ? (
                      <span className="chip !text-accent !border-accent/40">you</span>
                    ) : u.isSynthetic ? (
                      <span className="chip">rival</span>
                    ) : (
                      <span className="chip">{u.role}</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="flex flex-wrap gap-1">
                      {badges(u.id).length === 0 && <span className="text-muted text-[12px]">—</span>}
                      {badges(u.id).map((b) => (
                        <span key={b.label} className="chip !text-[10px] !py-0">
                          <b.icon size={10} /> {b.n} {b.label}
                        </span>
                      ))}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <p className="text-[12px] text-muted leading-relaxed">
        Rivals are synthetic operators seeded with the range — they don&rsquo;t log in, they just set the pace. Climb
        by clearing{" "}
        <Link href="/academy" className="text-accent hover:underline">
          academy lessons
        </Link>
        ,{" "}
        <Link href="/gauntlet" className="text-accent hover:underline">
          gauntlet checks
        </Link>{" "}
        and everything in between.
      </p>
    </div>
  );
}
