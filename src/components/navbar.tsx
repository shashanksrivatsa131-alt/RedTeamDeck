"use client";

import Link from "next/link";
import { Swords, Zap } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { useSidebar } from "@/components/sidebar-state";

export type NavUser = { username: string; displayName: string; xp: number } | null;

export function Navbar({ user }: { user: NavUser }) {
  const { setOpen } = useSidebar();

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-14 border-b border-edge bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="h-full flex items-center gap-3 px-3 sm:px-4">
        <button
          className="lg:hidden h-8 w-8 grid place-items-center rounded-md border border-edge"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>

        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <span className="h-7 w-7 grid place-items-center rounded-md bg-accent text-white glow-red">
            <Swords size={15} />
          </span>
          <span className="hidden sm:block leading-none">
            <span className="block font-bold tracking-tight text-[15px]">
              RedTeam<span className="text-accent">Deck</span>
            </span>
            <span className="block text-[9px] font-medium uppercase tracking-[0.16em] text-muted mt-[3px]">
              OffSec Simulator
            </span>
          </span>
        </Link>

        <div className="flex-1" />

        {user && (
          <div className="flex items-center gap-2">
            <Link href="/dashboard" className="chip hover:border-accent" title="Your XP">
              <Zap size={12} className="text-warn" />
              <span className="text-foreground font-semibold tabular-nums">{user.xp.toLocaleString()}</span>
            </Link>
            <Link href="/dashboard" className="chip hover:border-accent max-w-[120px] truncate" title={user.displayName}>
              <span className="text-foreground">{user.displayName}</span>
            </Link>
          </div>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}
