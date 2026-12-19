# RedTeamDeck — OffSec Simulator

Offensive-security training platform. Login-free by design: every visitor is the operator.

**What's inside** (materialized at build time): a 60-course academy across 11 paths, 7 advanced certifications — 100 questions each, mixing MCQs, multi-select, artifact scenarios and in-console practical labs — 7 interactive workbenches (terminal, repeater, patcher, opsec, purple, soceng, binary), a CTF arena (24 challenges + 4 machines), GAUNTLET-100, a real-world intel center, a VAPT engagement simulator and a bug bounty hub.

## Thin-repo build

This repository carries only the install-time essentials. The full application source (~150 files, mostly seeded training content) is imported at build time from a SHA-256-pinned bundle:

- `package.json` / `prisma/schema.prisma` — everything `npm install` and `prisma generate` need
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
