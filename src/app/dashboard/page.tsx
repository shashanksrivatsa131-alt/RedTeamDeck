import Link from "next/link";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { Gauge, GraduationCap, Terminal, Flag, Zap, Bug, Server, LayoutGrid, Activity, Award, Medal, CalendarCheck, Flame } from "lucide-react";
import { Radar } from "@/components/radar";
import { SectionTitle } from "@/components/ui";
import { getDailyState } from "@/lib/daily";
import { ACHIEVEMENTS } from "@/lib/achievements";

export const dynamic = "force-dynamic";

export const metadata = { title: "Dashboard" };

const SURFACES = [
  { key: "academy", label: "Academy", color: "var(--accent)" },
  { key: "workbench", label: "Workbenches", color: "var(--info)" },
  { key: "ctf", label: "CTF & machines", color: "var(--warn)" },
  { key: "bounty", label: "Bounty", color: "var(--ok)" },
  { key: "gauntlet", label: "Gauntlet", color: "#b00b69" },
  { key: "intel", label: "Intel", color: "#7c5cff" },
  { key: "vapt", label: "VAPT", color: "#e0533d" },
];

/** Ledger idemKey surface: `userId:lesson:WEB-401-L2` → `academy`. */
function surfaceOf(idemKey: string, userId: string): string {
  const key = idemKey.slice(userId.length + 1);
  if (key.startsWith("lesson:") || key.startsWith("exam:")) return "academy";
  if (key.startsWith("workbench:")) return "workbench";
  if (key.startsWith("ctf:") || key.startsWith("machine:")) return "ctf";
  if (key.startsWith("bounty:")) return "bounty";
  if (key.startsWith("gauntlet:")) return "gauntlet";
  if (key.startsWith("intel:")) return "intel";
  if (key.startsWith("vapt:")) return "vapt";
  return "other";
}

function ago(d: Date): string {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d ago`;
  return d.toISOString().slice(0, 10);
}

export default async function DashboardPage() {
  const user = await getCurrentUser();

  const [
    paths,
    allLessons,
    completedRows,
    ledger,
    wbSolved,
    ctfSolved,
    stageSolved,
    gauntletSolved,
    validReports,
    lessonTotal,
    wbTotal,
    ctfTotal,
    machines,
    gauntletTotal,
    ahead,
    totalUsers,
    examCount,
    certsEarned,
    liveAttempts,
  ] = await Promise.all([
    prisma.path.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    prisma.lesson.findMany({ select: { id: true, course: { select: { pathId: true } } } }),
    prisma.lessonProgress.findMany({ where: { userId: user.id, completed: true }, select: { lessonId: true } }),
    prisma.xpLedger.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: { id: true, idemKey: true, amount: true, reason: true, createdAt: true },
    }),
    prisma.workbenchSolve.count({ where: { userId: user.id } }),
    prisma.ctfSolve.count({ where: { userId: user.id } }),
    prisma.machineStageSolve.count({ where: { userId: user.id } }),
    prisma.gauntletSolve.count({ where: { userId: user.id } }),
    prisma.bountyReport.count({ where: { userId: user.id, status: "triaged-valid" } }),
    prisma.lesson.count(),
    prisma.workbenchTask.count(),
    prisma.ctfChallenge.count(),
    prisma.ctfMachine.count(),
    prisma.gauntletItem.count(),
    prisma.user.count({ where: { xp: { gt: user.xp } } }),
    prisma.user.count(),
    prisma.exam.count(),
    prisma.examAttempt.findMany({ where: { userId: user.id, passed: true }, select: { examSlug: true } }),
    prisma.examAttempt.count({ where: { userId: user.id, submittedAt: null, endsAt: { gt: new Date() } } }),
  ]);

  // per-path completion for the radar (8 axes)
  const done = new Set(completedRows.map((r) => r.lessonId));
  const byPath = new Map<number, { done: number; total: number }>();
  for (const l of allLessons) {
    const cur = byPath.get(l.course.pathId) ?? { done: 0, total: 0 };
    cur.total += 1;
    if (done.has(l.id)) cur.done += 1;
    byPath.set(l.course.pathId, cur);
  }
  const radarAxes = paths.map((p) => {
    const c = byPath.get(p.id) ?? { done: 0, total: 0 };
    return { label: p.name.split(" ")[0], value: Math.round((c.done / Math.max(1, c.total)) * 100) };
  });

  // XP breakdown by surface from ledger idemKey prefixes
  const sums = new Map<string, number>();
  let ledgerSum = 0;
  for (const row of ledger) {
    const surface = surfaceOf(row.idemKey, user.id);
    sums.set(surface, (sums.get(surface) ?? 0) + row.amount);
    ledgerSum += row.amount;
  }
  const breakdown = SURFACES.map((s) => ({ ...s, amount: sums.get(s.key) ?? 0 })).filter((s) => s.amount > 0);

  // gamification widgets: daily ops + achievements
  const [dailyState, achRows] = await Promise.all([
    getDailyState(user.id),
    prisma.userAchievement.findMany({ where: { userId: user.id }, orderBy: { unlockedAt: "desc" }, select: { achievementId: true, unlockedAt: true } }),
  ]);
  const achName = new Map(ACHIEVEMENTS.map((a) => [a.id, a.title]));
  const achTotal = ACHIEVEMENTS.length;

  const stats = [
    { icon: Zap, label: "XP total", value: user.xp.toLocaleString(), pct: null as number | null },
    { icon: Award, label: "Certifications", value: `${new Set(certsEarned.map((c) => c.examSlug)).size}/${examCount}`, pct: (new Set(certsEarned.map((c) => c.examSlug)).size / examCount) * 100 },
    { icon: GraduationCap, label: "Lessons done", value: `${done.size}/${lessonTotal}`, pct: (done.size / lessonTotal) * 100 },
    { icon: Terminal, label: "Workbench tasks", value: `${wbSolved}/${wbTotal}`, pct: (wbSolved / wbTotal) * 100 },
    { icon: Flag, label: "CTF solves", value: `${ctfSolved}/${ctfTotal}`, pct: (ctfSolved / ctfTotal) * 100 },
    { icon: Server, label: "Machine stages", value: `${stageSolved}/${machines * 3}`, pct: (stageSolved / (machines * 3)) * 100 },
    { icon: Zap, label: "Gauntlet checks", value: `${gauntletSolved}/${gauntletTotal}`, pct: (gauntletSolved / gauntletTotal) * 100 },
    { icon: Bug, label: "Valid reports", value: `${validReports}`, pct: null },
  ];

  return (
    <div className="space-y-5">
      <section className="card p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{ background: "radial-gradient(600px 200px at 15% 0%, var(--accent), transparent)" }}
        />
        <div className="flex items-center gap-2 mb-1.5">
          <Gauge size={14} className="text-accent" />
          <span className="text-[10px] uppercase tracking-widest text-muted">Analytics</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Operator dashboard</h1>
        <p className="mt-2 text-muted text-[13.5px] max-w-2xl leading-relaxed">
          Everything you&rsquo;ve done on the range, {user.displayName} — XP earned per surface, live activity and
          your eleven-path skill radar.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="chip !text-accent !border-accent/40">{user.xp.toLocaleString()} XP</span>
          <span className="chip">rank #{ahead + 1} of {totalUsers}</span>
          <span className="chip">{ledger.length} awards on the ledger</span>
          {liveAttempts > 0 && (
            <Link href="/exam" className="chip !text-warn !border-warn/40 hover:border-warn">
              {liveAttempts} live exam attempt{liveAttempts > 1 ? "s" : ""} running
            </Link>
          )}
        </div>
      </section>

      <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {stats.map((s) => (
          <div key={s.label} className="card p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xl font-black tabular-nums">{s.value}</span>
              <s.icon size={13} className="text-muted shrink-0" />
            </div>
            <div className="text-[10px] text-muted mt-0.5 uppercase tracking-wider">{s.label}</div>
            {s.pct !== null && (
              <div className="mt-2 h-1 rounded-full bg-surface2 border border-edge overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${Math.min(100, Math.max(0, s.pct))}%`, background: "linear-gradient(90deg, var(--accent), var(--accent-2))" }}
                />
              </div>
            )}
          </div>
        ))}
      </section>

      <section className="grid lg:grid-cols-2 gap-3">
        <div className="card p-5">
          <SectionTitle
            right={
              <span className="chip">
                <Flame size={11} className={dailyState.streak > 0 ? "text-warn" : "text-muted"} />
                <span className="tabular-nums">{dailyState.streak}d</span>
              </span>
            }
          >
            <span className="inline-flex items-center gap-1.5">
              <CalendarCheck size={14} className="text-muted" /> Daily Ops — {dailyState.day.slice(5)}
            </span>
          </SectionTitle>
          <ul className="space-y-2">
            {dailyState.objectives.map((o) => (
              <li key={o.key} className="flex items-center gap-2.5">
                <span
                  className={`h-4 w-4 shrink-0 grid place-items-center rounded-full border text-[9px] font-bold ${
                    o.done ? "border-ok text-ok bg-ok/10" : "border-edge text-muted"
                  }`}
                >
                  {o.done ? "✓" : ""}
                </span>
                <span className={`text-[13px] truncate ${o.done ? "text-ok" : ""}`}>{o.label}</span>
                <span className="ml-auto chip !py-0 !text-[10px] text-warn shrink-0">+{o.xp}</span>
                <span className="text-[11px] text-muted tabular-nums shrink-0 w-8 text-right">{o.progress}/{o.need}</span>
              </li>
            ))}
          </ul>
          <Link href="/daily" className="inline-block mt-3 text-xs text-accent hover:underline">Open Daily Ops →</Link>
        </div>

        <div className="card p-5">
          <SectionTitle right={<span className="chip">{achRows.length}/{achTotal}</span>}>
            <span className="inline-flex items-center gap-1.5">
              <Medal size={14} className="text-muted" /> Achievements
            </span>
          </SectionTitle>
          {achRows.length === 0 ? (
            <p className="text-[13px] text-muted leading-relaxed">
              None unlocked yet — the first lesson, workbench task or CTF flag gets you started. Unlock bonuses land
              on your ledger automatically.
            </p>
          ) : (
            <ul className="space-y-2">
              {achRows.slice(0, 5).map((r) => (
                <li key={r.achievementId} className="flex items-center gap-2.5">
                  <Medal size={13} className="text-accent shrink-0" />
                  <span className="text-[13px] truncate">{achName.get(r.achievementId) ?? r.achievementId}</span>
                  <span className="ml-auto text-[11px] text-muted shrink-0">{r.unlockedAt.toISOString().slice(0, 10)}</span>
                </li>
              ))}
              {achRows.length > 5 && (
                <li className="text-[12px] text-muted">+{achRows.length - 5} more unlocked</li>
              )}
            </ul>
          )}
          <Link href="/achievements" className="inline-block mt-3 text-xs text-accent hover:underline">Open Achievements →</Link>
        </div>
      </section>

      {breakdown.length > 0 && (
        <section className="card p-5">
          <SectionTitle right={<span className="chip">{ledgerSum.toLocaleString()} XP</span>}>XP by surface</SectionTitle>
          <div className="flex h-3 rounded-full overflow-hidden border border-edge bg-surface2">
            {breakdown.map((b) => (
              <div
                key={b.key}
                title={`${b.label}: ${b.amount} XP`}
                style={{ width: `${(b.amount / ledgerSum) * 100}%`, background: b.color }}
              />
            ))}
          </div>
          <div className="mt-3 grid sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {breakdown.map((b) => (
              <div key={b.key} className="flex items-center gap-2 rounded-lg border border-edge bg-surface2 px-3 py-2">
                <span className="h-2.5 w-2.5 rounded-sm shrink-0" style={{ background: b.color }} />
                <span className="text-[12px] font-semibold truncate">{b.label}</span>
                <span className="ml-auto text-[12px] tabular-nums text-muted">
                  {b.amount.toLocaleString()} · {Math.round((b.amount / ledgerSum) * 100)}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="grid lg:grid-cols-2 gap-3">
        <div className="card p-5">
          <SectionTitle right={<span className="chip">last {Math.min(15, ledger.length)}</span>}>
            <span className="inline-flex items-center gap-1.5">
              <Activity size={14} className="text-muted" /> Activity
            </span>
          </SectionTitle>
          {ledger.length === 0 ? (
            <p className="text-[13px] text-muted leading-relaxed">
              Nothing on the ledger yet — clear a lesson, a workbench task or a gauntlet check and it lands here.
            </p>
          ) : (
            <ul className="divide-y divide-edge">
              {ledger.slice(0, 15).map((r) => {
                const surface = SURFACES.find((s) => s.key === surfaceOf(r.idemKey, user.id));
                return (
                  <li key={r.id} className="flex items-center gap-2.5 py-2.5">
                    <Zap size={13} className="shrink-0" style={{ color: surface?.color ?? "var(--muted)" }} />
                    <span className="text-[13px] truncate">{r.reason}</span>
                    <span className="ml-auto chip !text-[10px] text-ok border-ok/40 shrink-0">+{r.amount}</span>
                    <span className="text-[11px] text-muted shrink-0 w-16 text-right tabular-nums">{ago(r.createdAt)}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="card p-5 flex flex-col">
          <SectionTitle right={<Link href="/matrix" className="text-xs text-accent hover:underline">Open the skill matrix →</Link>}>
            <span className="inline-flex items-center gap-1.5">
              <LayoutGrid size={14} className="text-muted" /> Skill radar
            </span>
          </SectionTitle>
          <p className="text-[12px] text-muted mb-2">Lessons cleared per academy path, ten axes.</p>
          <div className="flex-1 grid place-items-center py-2">
            <Radar axes={radarAxes} size={260} />
          </div>
        </div>
      </section>
    </div>
  );
}
