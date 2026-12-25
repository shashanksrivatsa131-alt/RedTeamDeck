import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PageHeader, Chip, SectionTitle } from "@/components/ui";
import { getDailyState } from "@/lib/daily";
import { DailyBoard } from "./daily-board";

export const dynamic = "force-dynamic";
export const metadata = { title: "Daily Ops" };

export default async function DailyPage() {
  const user = await getCurrentUser();
  const state = await getDailyState(user.id);
  const [doneToday, activeDaysCount] = await Promise.all([
    prisma.xpLedger.count({ where: { userId: user.id, createdAt: { gte: new Date(state.day + "T00:00:00Z") } } }),
    prisma.xpLedger.count({ where: { userId: user.id, idemKey: { startsWith: "daily:" } } }),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Gamification"
        title="Daily Ops"
        chips={
          <>
            <Chip>{state.objectives.filter((o) => o.done).length}/3 objectives cleared</Chip>
            <Chip className="hidden sm:inline-flex">{state.streak}-day streak</Chip>
          </>
        }
        desc="Three rotating objectives per day, drawn from every surface of the range. Objectives clear automatically as you earn XP — bonuses land instantly, once per day per objective. Day boundary is UTC."
      />

      <DailyBoard initial={state} />

      <section className="mt-7">
        <SectionTitle right={<span className="chip">{activeDaysCount} daily bonuses claimed all-time</span>}>
          Today&rsquo;s activity
        </SectionTitle>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-lg border border-edge bg-surface p-3">
            <div className="text-2xl font-black tabular-nums">{doneToday}</div>
            <div className="text-[11px] text-muted mt-0.5">XP awards today</div>
          </div>
          <div className="rounded-lg border border-edge bg-surface p-3">
            <div className="text-2xl font-black tabular-nums text-warn">+{state.bonusToday}</div>
            <div className="text-[11px] text-muted mt-0.5">daily bonus XP today</div>
          </div>
          <div className="rounded-lg border border-edge bg-surface p-3">
            <div className="text-2xl font-black tabular-nums">{state.streak}</div>
            <div className="text-[11px] text-muted mt-0.5">day XP streak</div>
          </div>
          <div className="rounded-lg border border-edge bg-surface p-3">
            <div className="text-2xl font-black tabular-nums">{state.history.filter((d) => d.active).length}/14</div>
            <div className="text-[11px] text-muted mt-0.5">active days (last 14)</div>
          </div>
        </div>
      </section>
    </div>
  );
}
