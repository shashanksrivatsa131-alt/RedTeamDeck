import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PageHeader, SectionTitle, Chip } from "@/components/ui";
import { ACHIEVEMENTS, gatherStats, type Tier } from "@/lib/achievements";
import {
  BookOpen, BookMarked, Library, LibraryBig, GraduationCap, Wrench, Hammer, Flag, Droplets,
  Swords, Server, Crown, Bug, HandCoins, Zap, Flame, Award, Medal, BrainCircuit, Newspaper,
  FileSearch, Briefcase, TrendingUp, Star, CalendarCheck, CalendarDays, Sparkles, Lock,
} from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Achievements" };

const ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  BookOpen, BookMarked, Library, LibraryBig, GraduationCap, Wrench, Hammer, Flag, Droplets,
  Swords, Server, Crown, Bug, HandCoins, Zap, Flame, Award, Medal, BrainCircuit, Newspaper,
  FileSearch, Briefcase, TrendingUp, Star, CalendarCheck, CalendarDays, Sparkles,
};

const TIER_STYLE: Record<Tier, { ring: string; chip: string; label: string }> = {
  bronze: { ring: "border-[#8a5a2b]/50", chip: "text-[#c98a4b] border-[#8a5a2b]/40 bg-[#8a5a2b]/10", label: "Bronze" },
  silver: { ring: "border-[#9aa7b8]/50", chip: "text-[#b8c4d4] border-[#9aa7b8]/40 bg-[#9aa7b8]/10", label: "Silver" },
  gold: { ring: "border-[#d4a017]/60", chip: "text-[#e8b435] border-[#d4a017]/40 bg-[#d4a017]/10", label: "Gold" },
  platinum: { ring: "border-[#7c5cff]/60", chip: "text-[#a58cff] border-[#7c5cff]/40 bg-[#7c5cff]/10", label: "Platinum" },
};

const CATEGORY_LABEL: Record<string, string> = {
  progression: "Academy",
  workbench: "Workbenches",
  ctf: "CTF Arena",
  bounty: "Bug Bounty",
  drills: "Drills",
  certify: "Certifications",
  intel: "Intel & VAPT",
  xp: "XP Depth",
  daily: "Daily Ops",
};

export default async function AchievementsPage() {
  const user = await getCurrentUser();
  const [unlockedRows, catalogRows] = await Promise.all([
    prisma.userAchievement.findMany({ where: { userId: user.id }, select: { achievementId: true, unlockedAt: true } }),
    prisma.achievement.findMany({ select: { id: true } }),
  ]);
  const unlocked = new Map(unlockedRows.map((r) => [r.achievementId, r.unlockedAt]));
  const stats = await gatherStats(user.id);

  // per-achievement live progress where cheap to derive
  const progressFor: Record<string, { have: number; need: number }> = {
    "first-steps": { have: Math.min(stats.lessons, 1), need: 1 },
    "lesson-centurion": { have: stats.lessons, need: 100 },
    scholar: { have: stats.lessons, need: 200 },
    "course-complete": { have: stats.coursesFully, need: 1 },
    "path-master": { have: stats.pathsFully, need: 1 },
    "bench-warmer": { have: Math.min(stats.workbench, 1), need: 1 },
    "full-bench": { have: stats.workbench, need: stats.workbenchTotal },
    "flag-planted": { have: Math.min(stats.ctf, 1), need: 1 },
    "arena-sweeper": { have: stats.ctf, need: stats.ctfTotal },
    "foothold": { have: stats.machinesFull, need: 1 },
    "range-overlord": { have: stats.machinesFull, need: stats.machinesTotal },
    "paid-researcher": { have: Math.min(stats.bountyValid, 1), need: 1 },
    "bounty-machine": { have: stats.bountyValid, need: 10 },
    "half-gauntlet": { have: stats.gauntlet, need: 50 },
    "gauntlet-slayer": { have: stats.gauntlet, need: stats.gauntletTotal },
    "first-cert": { have: Math.min(stats.certsPassed, 1), need: 1 },
    "cert-collector": { have: stats.certsPassed, need: 5 },
    "case-analyst": { have: stats.intelQuizzes, need: 5 },
    "case-archivist": { have: stats.intelQuizzes, need: stats.intelTotal },
    "engagement-pro": { have: stats.vaptPassed, need: stats.vaptTotal },
    "deep-operator": { have: stats.xp, need: 10000 },
    "red-legend": { have: stats.xp, need: 25000 },
    "daily-regular": { have: stats.dailyDays, need: 10 },
    "daily-devoted": { have: stats.dailyDays, need: 30 },
    "streak-week": { have: stats.streakDays, need: 7 },
    "streak-month": { have: stats.streakDays, need: 30 },
  };

  const total = ACHIEVEMENTS.length;
  const unlockedCount = unlockedRows.length;
  const inDb = new Set(catalogRows.map((r) => r.id));
  const categories = [...new Set(ACHIEVEMENTS.map((a) => a.category))];

  const tierCounts = { bronze: 0, silver: 0, gold: 0, platinum: 0 } as Record<Tier, number>;
  for (const a of ACHIEVEMENTS) if (unlocked.has(a.id)) tierCounts[a.tier]++;

  return (
    <div>
      <PageHeader
        eyebrow="Gamification"
        title="Achievements"
        chips={
          <>
            <Chip>{unlockedCount}/{total} unlocked</Chip>
            <Chip className="hidden sm:inline-flex">{stats.streakDays}-day streak</Chip>
          </>
        }
        desc="Every surface of the range feeds one achievement system — unlock bonuses land in your XP ledger automatically, exactly once per achievement."
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
        {(["bronze", "silver", "gold", "platinum"] as Tier[]).map((t) => (
          <div key={t} className={`rounded-lg border ${TIER_STYLE[t].ring} bg-surface p-3`}>
            <div className="flex items-center justify-between">
              <span className={`chip !py-0.5 !text-[10px] ${TIER_STYLE[t].chip}`}>{TIER_STYLE[t].label}</span>
              <span className="text-lg font-black tabular-nums">{tierCounts[t]}</span>
            </div>
            <div className="text-[11px] text-muted mt-1.5">
              of {ACHIEVEMENTS.filter((a) => a.tier === t).length} unlocked
            </div>
          </div>
        ))}
      </div>

      {categories.map((cat) => {
        const list = ACHIEVEMENTS.filter((a) => a.category === cat).sort(
          (a, b) => Number(unlocked.has(b.id)) - Number(unlocked.has(a.id)) || a.order - b.order
        );
        return (
          <section key={cat} className="mb-7">
            <SectionTitle right={<span className="chip">{list.filter((a) => unlocked.has(a.id)).length}/{list.length}</span>}>
              {CATEGORY_LABEL[cat] ?? cat}
            </SectionTitle>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {list.map((a) => {
                const Icon = ICONS[a.icon] ?? Award;
                const isUnlocked = unlocked.has(a.id);
                const prog = progressFor[a.id];
                const pct = prog && prog.need > 0 ? Math.min(100, Math.round((prog.have / prog.need) * 100)) : isUnlocked ? 100 : 0;
                return (
                  <div
                    key={a.id}
                    className={`rounded-lg border p-3 transition-colors ${
                      isUnlocked ? `${TIER_STYLE[a.tier].ring} bg-surface` : "border-edge bg-surface/50 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`h-8 w-8 shrink-0 grid place-items-center rounded-md ${
                          isUnlocked ? `${TIER_STYLE[a.tier].chip}` : "border border-edge text-muted"
                        }`}
                      >
                        {isUnlocked ? <Icon size={15} /> : <Lock size={14} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`font-semibold text-[13.5px] truncate ${isUnlocked ? "" : "text-foreground/70"}`}>{a.title}</span>
                          <span className={`chip !py-0 !text-[9px] ml-auto ${TIER_STYLE[a.tier].chip}`}>{TIER_STYLE[a.tier].label}</span>
                        </div>
                        <p className="text-muted text-[12px] leading-snug mt-0.5 line-clamp-2">{a.description}</p>
                        {!isUnlocked && prog && (
                          <div className="mt-2">
                            <div className="h-1.5 rounded-full bg-surface2 overflow-hidden">
                              <div className="h-full rounded-full bg-accent/70" style={{ width: `${pct}%` }} />
                            </div>
                            <div className="text-[10.5px] text-muted mt-1 tabular-nums">
                              {prog.have.toLocaleString()} / {prog.need.toLocaleString()} ({pct}%)
                            </div>
                          </div>
                        )}
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[10.5px] text-warn font-medium">+{a.xp} XP bonus</span>
                          {isUnlocked && (
                            <span className="text-[10.5px] text-muted ml-auto">
                              {unlocked.get(a.id)!.toISOString().slice(0, 10)}
                            </span>
                          )}
                          {!isUnlocked && !inDb.has(a.id) && <span className="text-[10.5px] text-muted ml-auto">resync pending</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
