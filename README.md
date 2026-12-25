# RedTeamDeck — OffSec Simulator (v4)

Offensive-security training platform. Login-free by design: every visitor is the operator.

**What's inside** (materialized at build time): a 12-path academy — 72 courses / 288 lessons, now including the **AI & LLM Red Team path** — **9 advanced certifications (100 questions each: MCQs, multi-select, artifact scenarios and in-console practical labs), capped by the AOC-900 All-Domain Operator exam**, 7 interactive workbenches (35 graded tasks), a CTF arena (**30 challenges across 9 categories + 6 multi-stage machines**), GAUNTLET-100, a real-world intel center (**15 documented breach cases**), a VAPT engagement simulator, a bug-bounty hub (**7 programs**, incl. the VaultPay fintech) — plus the **Model Council: ten frontier AI personas (GPT-6.3 Astra, Claude Fable 5.2, Gemini 4 Carbon, Grok 4.7, DeepSeek-V4.1, Qwen3.8-Max, Kimi K3.1-Pro, GLM-5.4, Mistral Large 4, Muse Spark 1.3) answering in parallel with a neutral Chairman synthesis**, the multi-model-routed AI Intel Analyst, and a full **gamification layer: 31 achievements and Daily Ops with rotating objectives and XP streaks**.

## Thin-repo build

This repository carries only the install-time essentials. The full application source is imported at build time from a SHA-256-pinned bundle:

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

## v4 upgrade notes

- **Model Council**: ten frontier-model personas with distinct doctrines (Strategist, Analyst, Researcher, Wildcard, Exploit Engineer, Polyglot, Long-Hauler, Architect, Blue Counter, Recon Scout), parallel real inference per seat, live-search grounding, chairman synthesis, council / round-table / duel modes, persisted sessions, +30 XP per convening, three new achievements (Council Convener, Full Quorum, Model Whisperer)
- **AI & LLM Red Team path** (AI-201..206): LLM attack surface, prompt injection & jailbreaks, agentic tool hijacking, exfiltration & side channels, AI supply chain & model security, AI red-team operations — 24 lessons + 6 assessments
- **AI Intel Analyst** now routes every question to the best-fit frontier-model persona (model chip shown per answer)
- New Prisma models: `CouncilSession`, `CouncilMessage`; achievements 28 → 31; training labs 24 → 25
