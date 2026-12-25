"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  GraduationCap, Swords, Terminal, Repeat, FileCode2, EyeOff, Radar, Mail, Binary,
  Flag, Bug, ClipboardList, LayoutGrid, Gauge, Trophy, ChevronsLeft, ChevronsRight, X, Zap, Award, FlaskConical,
  Newspaper, Bot, Building2, BookOpenCheck, Trophy as Medal, CalendarCheck, Gavel,
} from "lucide-react";
import { useSidebar } from "@/components/sidebar-state";

const SECTIONS: { label: string; items: { href: string; label: string; icon: React.ComponentType<{ size?: number; className?: string }>; tag?: string }[] }[] = [
  {
    label: "Train",
    items: [
      { href: "/academy", label: "OffSec Academy", icon: GraduationCap, tag: "72 courses" },
      { href: "/labs", label: "Training Labs", icon: FlaskConical, tag: "25 labs" },
      { href: "/gauntlet", label: "Gauntlet-100", icon: Zap, tag: "100 checks" },
    ],
  },
  {
    label: "Field Intel",
    items: [
      { href: "/intel", label: "Intel Center", icon: Newspaper, tag: "15 cases" },
      { href: "/intel/agent", label: "AI Analyst", icon: Bot, tag: "live" },
      { href: "/council", label: "Model Council", icon: Gavel, tag: "10 models" },
      { href: "/vapt", label: "VAPT Simulator", icon: Building2, tag: "6 phases" },
    ],
  },
  {
    label: "Certify",
    items: [
      { href: "/exam", label: "Exam Center", icon: Award, tag: "9 certs" },
    ],
  },
  {
    label: "Workbenches",
    items: [
      { href: "/workbenches/terminal", label: "Shell Range", icon: Terminal },
      { href: "/workbenches/repeater", label: "HTTP Repeater", icon: Repeat },
      { href: "/workbenches/patcher", label: "Patch Runner", icon: FileCode2 },
      { href: "/workbenches/opsec", label: "OPSEC Simulator", icon: EyeOff },
      { href: "/workbenches/purple", label: "Purple Studio", icon: Radar },
      { href: "/workbenches/soceng", label: "Social Eng Lab", icon: Mail },
      { href: "/workbenches/binary", label: "Binary Lab", icon: Binary },
    ],
  },
  {
    label: "Compete",
    items: [
      { href: "/ctf", label: "CTF Arena", icon: Flag, tag: "30+6" },
      { href: "/bounty", label: "Bug Bounty Hub", icon: Bug },
      { href: "/bounty/playbook", label: "Bounty Playbook", icon: BookOpenCheck },
      { href: "/bounty/reports", label: "My Reports", icon: ClipboardList },
    ],
  },
  {
    label: "Grow",
    items: [
      { href: "/matrix", label: "Skill Matrix", icon: LayoutGrid },
      { href: "/daily", label: "Daily Ops", icon: CalendarCheck, tag: "streaks" },
      { href: "/achievements", label: "Achievements", icon: Medal, tag: "31" },
      { href: "/dashboard", label: "Dashboard", icon: Gauge },
      { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
    ],
  },
];

const LS_KEY = "crd-sidebar-collapsed";

export function Sidebar() {
  const pathname = usePathname();
  const { open, setOpen } = useSidebar();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setCollapsed(localStorage.getItem(LS_KEY) === "1");
  }, []);

  function toggleCollapse() {
    setCollapsed((c) => {
      localStorage.setItem(LS_KEY, c ? "0" : "1");
      return !c;
    });
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  const nav = (
    <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
      {SECTIONS.map((section) => (
        <div key={section.label}>
          {!collapsed && (
            <div className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted">
              {section.label}
            </div>
          )}
          <ul className="space-y-0.5">
            {section.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    title={item.label}
                    className={`flex items-center gap-2.5 rounded-md px-2 h-8 text-[13px] transition-colors ${
                      active
                        ? "bg-accentsoft text-accent border border-accent/30"
                        : "text-foreground/80 hover:bg-surface2 hover:text-foreground border border-transparent"
                    }`}
                  >
                    <Icon size={15} className={active ? "text-accent" : "text-muted"} />
                    {!collapsed && (
                      <>
                        <span className="truncate">{item.label}</span>
                        {item.tag && !collapsed && <span className="ml-auto chip !py-0 !text-[9px]">{item.tag}</span>}
                      </>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:block fixed left-0 top-14 bottom-0 z-30 border-r border-edge bg-surface transition-[width] ${
          collapsed ? "w-[52px]" : "w-[232px]"
        }`}
      >
        {nav}
        <button
          onClick={toggleCollapse}
          className="absolute -right-3 top-16 h-6 w-6 grid place-items-center rounded-full border border-edge bg-surface text-muted hover:text-accent hover:border-accent"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronsRight size={12} /> : <ChevronsLeft size={12} />}
        </button>
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-[248px] bg-surface border-r border-edge flex flex-col fade-in">
            <div className="h-14 flex items-center justify-between px-3 border-b border-edge">
              <span className="leading-none">
                <span className="block font-bold text-sm">RedTeam<span className="text-accent">Deck</span></span>
                <span className="block text-[9px] font-medium uppercase tracking-[0.16em] text-muted mt-1">OffSec Simulator</span>
              </span>
              <button onClick={() => setOpen(false)} className="h-7 w-7 grid place-items-center rounded-md border border-edge" aria-label="Close menu">
                <X size={14} />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      {/* Spacer consumed by layout on desktop */}
      <div className={`hidden lg:block ${collapsed ? "w-[52px]" : "w-[232px]"} shrink-0 transition-[width]`} />
    </>
  );
}
