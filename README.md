# RedTeamDeck — OffSec Simulator (v3)

Offensive-security training platform. Login-free by design: every visitor is the operator.

**What's inside** (materialized at build time): an 11-path academy — 66 courses / 264 lessons, now including the **Mobile Exploitation path** — **9 advanced certifications (100 questions each: MCQs, multi-select, artifact scenarios and in-console practical labs), capped by the AOC-900 All-Domain Operator exam**, 7 interactive workbenches (35 graded tasks), a CTF arena (**30 challenges across 9 categories + 6 multi-stage machines**), GAUNTLET-100, a real-world intel center (**15 documented breach cases**, incl. Equifax, Capital One and Storm-0558), a VAPT engagement simulator, a bug-bounty hub (**7 programs**, incl. the VaultPay fintech) — plus a full **gamification layer: 28 achievements and Daily Ops with rotating objectives and XP streaks**.

## Thin-repo build

This repository carries only the install-time essentials. The full application source (~240 files, mostly seeded training content) is imported at build time from a SHA-256-pinned bundle:

- `package.json` / `prisma/schema.prisma` / `prisma.config.ts` — everything `npm install` and `prisma generate` need
- `scripts/prebuild.mjs` — the build bootstrap: fetch + verify + extract the source bundle, create and seed the SQLite database, stage the Monaco editor assets — then `next build` runs

The bundle's checksum is verified before extraction on every build, so builds are reproducible and tamper-evident.

## Local development

```bash
npm install
node scripts/prebuild.mjs   # materialize source, seed the DB, stage Monaco
npm run dev
```

## Production

```bash
npm run build
npm start
```

`prisma/development.db` and `public/monaco/` are build artifacts — they are generated and never committed.

## v3 upgrade notes

- Mobile Exploitation path (MOB-501..506) + MOB-801 exam + AOC-900 all-domain capstone
- Achievements system (28 unlocks, ledger-idempotent bonuses) + Daily Ops (rotating objectives, streaks)
- One new harder task per workbench (35 total), incl. an edge-WAF `%2f` bypass in the repeater
- 6 new CTF challenges (mobile/cloud/misc) + Cloudvine (k8s escape) and Ironforge (AD) machines
- VaultPay fintech bounty program + 3 new real breach case files
- Migrated to `@xterm/xterm` v6 and `prisma.config.ts` (no deprecated `package.json#prisma`)
