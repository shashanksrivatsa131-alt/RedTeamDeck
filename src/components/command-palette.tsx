"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { GraduationCap, Flag, Bug, Zap, Search, Trophy, Gauge, Award, FlaskConical, Newspaper, Bot, Building2, BookOpenCheck, CalendarCheck, Medal, Gavel } from "lucide-react";

type SearchHit = { kind: "course" | "challenge" | "machine" | "program" | "exam" | "certification" | "surface"; href: string; label: string; sub: string };

const STATIC = [
  { href: "/academy", label: "OffSec Academy — 72 courses", icon: GraduationCap },
  { href: "/labs", label: "Training Labs — every practical module", icon: FlaskConical },
  { href: "/intel", label: "Intel Center — real breach case files", icon: Newspaper },
  { href: "/intel/agent", label: "AI Intel Analyst — live internet research", icon: Bot },
  { href: "/council", label: "Model Council — 10 frontier AI personas", icon: Gavel },
  { href: "/vapt", label: "VAPT Engagement Simulator — pentest a company", icon: Building2 },
  { href: "/bounty/playbook", label: "Bug Bounty Playbook — how bounty works", icon: BookOpenCheck },
  { href: "/exam", label: "Exam Center — 9 certifications", icon: Award },
  { href: "/ctf", label: "CTF Arena", icon: Flag },
  { href: "/bounty", label: "Bug Bounty Hub", icon: Bug },
  { href: "/gauntlet", label: "Gauntlet-100", icon: Zap },
  { href: "/daily", label: "Daily Ops — objectives & streaks", icon: CalendarCheck },
  { href: "/achievements", label: "Achievements — 31 unlocks", icon: Medal },
  { href: "/dashboard", label: "Dashboard & Skill Radar", icon: Gauge },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, []);

  useEffect(() => {
    if (!open) return;
    fetch("/api/search")
      .then((r) => r.json())
      .then((d) => setHits(d.hits ?? []))
      .catch(() => setHits([]));
  }, [open]);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command palette"
      className="fixed inset-0 z-[60]"
      overlayClassName="fixed inset-0 bg-black/60 backdrop-blur-sm"
      contentClassName="absolute left-1/2 top-[18%] -translate-x-1/2 w-[min(560px,calc(100vw-32px))] rounded-xl border border-edgestrong bg-surface shadow-2xl overflow-hidden fade-in"
      shouldFilter={true}
    >
      <div className="flex items-center gap-2 border-b border-edge px-3.5">
        <Search size={15} className="text-muted" />
        <Command.Input
          autoFocus
          placeholder="Jump to a course, challenge, machine, program, exam…"
          className="h-11 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
        />
        <kbd className="chip !text-[10px]">ESC</kbd>
      </div>
      <Command.List className="max-h-[320px] overflow-y-auto p-1.5">
        <Command.Empty className="py-6 text-center text-sm text-muted">Nothing found.</Command.Empty>

        <Command.Group heading="Navigate" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-widest [&_[cmdk-group-heading]]:text-muted">
          {STATIC.map((s) => (
            <Command.Item
              key={s.href}
              value={`nav ${s.label}`}
              onSelect={() => go(s.href)}
              className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm cursor-pointer aria-selected:bg-surface2"
            >
              <s.icon size={14} className="text-muted" />
              {s.label}
            </Command.Item>
          ))}
        </Command.Group>

        {hits.length > 0 && (
          <Command.Group heading="Catalog" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-widest [&_[cmdk-group-heading]]:text-muted">
            {hits.map((h) => (
              <Command.Item
                key={h.href}
                value={`${h.kind} ${h.label} ${h.sub}`}
                onSelect={() => go(h.href)}
                className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm cursor-pointer aria-selected:bg-surface2"
              >
                <span className="chip !py-0 !text-[9px] uppercase">{h.kind}</span>
                <span className="truncate">{h.label}</span>
                <span className="ml-auto text-xs text-muted truncate max-w-[180px]">{h.sub}</span>
              </Command.Item>
            ))}
          </Command.Group>
        )}
      </Command.List>
      <div className="border-t border-edge px-3.5 py-2 flex items-center gap-2 text-[11px] text-muted">
        <kbd className="chip !text-[10px]">⌘K</kbd> to open · <kbd className="chip !text-[10px]">↵</kbd> to jump
      </div>
    </Command.Dialog>
  );
}
