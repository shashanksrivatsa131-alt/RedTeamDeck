import Link from "next/link";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { GraduationCap, Flag, Bug, Zap, Terminal, Trophy, ArrowRight, ShieldAlert, Award, FlaskConical, Newspaper, Bot, Building2, CalendarCheck, Medal, Gavel } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  const [paths, courses, lessons, ctf, machines, programs, gauntlet, wb, exams, examQs, labsCount, intelCases, vaptPhases] = await Promise.all([
    prisma.path.count(),
    prisma.course.count(),
    prisma.lesson.count(),
    prisma.ctfChallenge.count(),
    prisma.ctfMachine.count(),
    prisma.bountyProgram.count(),
    prisma.gauntletItem.count(),
    prisma.workbenchTask.count(),
    prisma.exam.count(),
    prisma.examQuestion.count(),
    prisma.labModule.count(),
    prisma.intelCase.count(),
    prisma.vaptPhase.count(),
  ]);
  const live = courses > 0;

  let mine = { lessonsDone: 0, lessonsTotal: 0, ctfSolved: 0, wbSolved: 0, gauntletSolved: 0, reportsValid: 0, certsEarned: 0 };
  if (user) {
    const [lp, solves, wbs, gs, reports, certs] = await Promise.all([
      prisma.lessonProgress.count({ where: { userId: user.id, completed: true } }),
      prisma.ctfSolve.count({ where: { userId: user.id } }),
      prisma.workbenchSolve.count({ where: { userId: user.id } }),
      prisma.gauntletSolve.count({ where: { userId: user.id } }),
      prisma.bountyReport.count({ where: { userId: user.id, status: "triaged-valid" } }),
      prisma.examAttempt.findMany({ where: { userId: user.id, passed: true }, select: { examSlug: true } }),
    ]);
    mine = {
      lessonsDone: lp,
      lessonsTotal: lessons,
      ctfSolved: solves,
      wbSolved: wbs,
      gauntletSolved: gs,
      reportsValid: reports,
      certsEarned: new Set(certs.map((c) => c.examSlug)).size,
    };
  }

  const stats = [
    { label: "Learning paths", value: paths || 12 },
    { label: "Courses", value: courses || 72 },
    { label: "Canonical lessons", value: lessons || 288 },
    { label: "Breach case files", value: intelCases || 15 },
    { label: "Certification exams", value: exams || 9 },
    { label: "Exam questions", value: examQs || 900 },
    { label: "CTF challenges", value: ctf || 30 },
    { label: "Gauntlet checks", value: gauntlet || 100 },
  ];

  const modules = [
    { href: "/academy", icon: GraduationCap, title: "OffSec Academy", desc: `${courses || 72} courses across ${paths || 12} paths — 4 canonical lessons each, worked examples, and a 5-question assessment per course.`, tag: `${lessons || 288} lessons` },
    { href: "/labs", icon: FlaskConical, title: "Training Labs", desc: `Every practical module — real-world intel, workbenches, CTF arena, VAPT simulator, bounty range, gauntlet and certification exams — as one hands-on training catalog.`, tag: `${labsCount || 25} labs` },
    { href: "/intel", icon: Newspaper, title: "Real-World Intel Center", desc: `${intelCases || 15} documented breach case files — MGM, MOVEit, SolarWinds, Colonial Pipeline, Equifax, Capital One, Storm-0558 and more — with full attack paths, ATT&CK mappings and real sources. Plus a graded comprehension check per case.`, tag: `${intelCases || 15} case files` },
    { href: "/intel/agent", icon: Bot, title: "AI Intel Analyst", desc: "An in-app AI agent with live internet search: ask how any real company got breached or what's newly exploited — and sync the latest public reports into your intel feed. Every question is routed to the frontier-model persona whose doctrine fits best.", tag: "live AI" },
    { href: "/council", icon: Gavel, title: "Model Council", desc: "Ten frontier AI personas — GPT, Claude, Gemini, Grok, DeepSeek, Qwen, Kimi, GLM, Mistral and Muse — answer your question in parallel, each with its own doctrine, and a neutral Chairman synthesizes the consensus. Council, round table and duel modes.", tag: "10 models" },
    { href: "/vapt", icon: Building2, title: "VAPT Engagement Simulator", desc: `Run a full pentest engagement against a simulated company — scoping & ROE, OSINT, scanning, exploitation, privesc and reporting. ${vaptPhases || 6} graded phases.`, tag: "full engagement" },
    { href: "/exam", icon: Award, title: "Exam Center", desc: `${exams || 9} timed certification exams with ${examQs || 900} questions — theory AND scenario-based hands-on technical problems, capped by the AOC-900 All-Domain Operator final boss. Full answer keys revealed after you submit.`, tag: `${exams || 9} certs` },
    { href: "/workbenches/terminal", icon: Terminal, title: "7 Workbenches", desc: "Shell range, HTTP repeater & fuzzer, patch runner, OPSEC simulator, purple telemetry studio, social-engineering lab and binary offset lab.", tag: `${wb || 35} tasks` },
    { href: "/ctf", icon: Flag, title: "CTF Arena", desc: `Jeopardy board with ${ctf || 30} challenges across nine categories (incl. mobile and cloud) and ${machines || 6} multi-flag machines. First blood, live scoring, writeups unlocked only after you solve.`, tag: "first blood" },
    { href: "/bounty", icon: Bug, title: "Bug Bounty Hub", desc: `${programs || 7} simulated programs with planted bugs — duplicates and out-of-scope traps included. An automated triage engine grades every report, and the Playbook teaches the full methodology.`, tag: "triage engine" },
    { href: "/gauntlet", icon: Zap, title: "GAUNTLET-100", desc: "One hundred rapid skill checks across ten categories. Points, streaks, no mercy.", tag: "100 checks" },
    { href: "/daily", icon: CalendarCheck, title: "Daily Ops", desc: "Three rotating objectives every day, drawn from every surface of the range — with streak tracking and bonus XP that lands automatically.", tag: "streaks" },
    { href: "/achievements", icon: Medal, title: "Achievements", desc: "31 unlocks from bronze to platinum across every surface — first blood, full bench, arena sweeper, all-domain operator, council convener and more. Unlock bonuses land in your XP ledger.", tag: "31 unlocks" },
    { href: "/leaderboard", icon: Trophy, title: "Leaderboard", desc: "XP earned across every surface of the range — academy, exams, workbenches, arena, bounty, gauntlet — with achievement medals per operator.", tag: "XP" },
  ];

  return (
    <div className="space-y-8">
      <section className="card p-6 sm:p-10 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07] pointer-events-none" style={{ background: "radial-gradient(700px 240px at 18% 0%, var(--accent), transparent)" }} />
        <div className="flex flex-wrap items-center gap-2 mb-4 text-[10px] uppercase tracking-widest text-muted">
          <span className="chip">Offensive twin of CyberRange SOC</span>
          <span className="chip">Authorized-labs-only</span>
          <span className="chip !text-accent !border-accent/40">OffSec simulator</span>
        </div>
        <h1 className="text-3xl sm:text-[42px] font-black leading-[1.05] tracking-tight max-w-3xl">
          Learn offense by <span className="text-accent">running</span> it —<br />
          not by watching it.
        </h1>
        <p className="mt-4 max-w-2xl text-muted leading-relaxed">
          A full-stack offensive-security training range: hands-on lessons with server-graded flags, interactive
          workbenches that behave like the real tools, a CTF arena with first-blood scoring, and a bug-bounty hub with
          an automated triage engine. Every answer is graded server-side — nothing sensitive ever reaches your browser.
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link href="/academy" className="btn btn-primary">Start the academy <ArrowRight size={15} /></Link>
          <Link href="/labs" className="btn">Training labs</Link>
          <Link href="/ctf" className="btn">Enter the arena</Link>
          {user && <Link href="/dashboard" className="btn">Your dashboard</Link>}
        </div>
      </section>

      {live && (
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {stats.map((s) => (
            <div key={s.label} className="card p-3.5">
              <div className="text-2xl font-black tabular-nums">{s.value.toLocaleString()}</div>
              <div className="text-[11px] text-muted mt-0.5">{s.label}</div>
            </div>
          ))}
        </section>
      )}

      {user && live && (
        <section className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold">Your position, {user.displayName}</h2>
            <Link href="/matrix" className="text-xs text-accent hover:underline">Open skill matrix →</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center">
            {[
              { label: "Lessons cleared", value: `${mine.lessonsDone}/${mine.lessonsTotal}` },
              { label: "Certifications", value: `${mine.certsEarned}/${exams || 9}` },
              { label: "CTF solves", value: `${mine.ctfSolved}` },
              { label: "Gauntlet checks", value: `${mine.gauntletSolved}` },
              { label: "Valid bounty reports", value: `${mine.reportsValid}` },
            ].map((s) => (
              <div key={s.label} className="rounded-lg border border-edge bg-surface2 p-3">
                <div className="text-lg font-bold tabular-nums">{s.value}</div>
                <div className="text-[10px] text-muted mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {modules.map((m) => (
          <Link key={m.href} href={m.href} className="card p-5 group hover:border-accent/50 transition-colors">
            <div className="flex items-center gap-2.5 mb-2.5">
              <span className="h-8 w-8 grid place-items-center rounded-lg bg-accentsoft text-accent">
                <m.icon size={16} />
              </span>
              <div className="font-bold group-hover:text-accent transition-colors">{m.title}</div>
              <span className="chip ml-auto !text-[9px] uppercase">{m.tag}</span>
            </div>
            <p className="text-[13px] text-muted leading-relaxed">{m.desc}</p>
          </Link>
        ))}
      </section>

      <section className="card p-5 flex items-start gap-3">
        <ShieldAlert size={18} className="text-warn shrink-0 mt-0.5" />
        <p className="text-[13px] text-muted leading-relaxed">
          <strong className="text-foreground">Ground rules.</strong> Every host, service, company, credential and
          vulnerability on this platform is synthetic and lives inside our simulation engine. Techniques map to
          MITRE ATT&CK for the purpose of teaching <em>authorized</em> engagement and purple-team verification.
          Nothing here ever touches a third-party system.
        </p>
      </section>
    </div>
  );
}
