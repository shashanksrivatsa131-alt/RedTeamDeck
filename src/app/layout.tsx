import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SidebarProvider } from "@/components/sidebar-state";
import { Navbar } from "@/components/navbar";
import { Sidebar } from "@/components/sidebar";
import { CommandPalette } from "@/components/command-palette";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: {
    default: "RedTeamDeck — OffSec Simulator",
    template: "%s · RedTeamDeck",
  },
  description:
    "RedTeamDeck — an OffSec simulator and offensive-security training platform: a 50-course academy with hands-on lessons, 7 interactive workbenches, a CTF arena (24 challenges + 4 machines), a simulated bug-bounty hub, GAUNTLET-100 and a 7-certification exam center. The offensive twin of CyberRange SOC.",
  keywords: ["red team", "redteamdeck", "offsec simulator", "offensive security", "penetration testing", "CTF", "bug bounty", "training"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0c0d10" },
    { media: "(prefers-color-scheme: light)", color: "#f7f7f8" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const navUser = user ? { username: user.username, displayName: user.displayName, xp: user.xp } : null;

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <SidebarProvider>
            <Navbar user={navUser} />
            <CommandPalette />
            <div className="flex pt-14 min-h-screen">
              <Sidebar />
              <main className="flex-1 min-w-0 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6">{children}</main>
            </div>
            <footer className="border-t border-edge px-6 py-3 text-[11px] text-muted text-center">
              RedTeamDeck — training simulation only. Every target, packet, credential and company on this
              platform is synthetic. Techniques are taught for authorized engagements and defense-verification only.
            </footer>
          </SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
