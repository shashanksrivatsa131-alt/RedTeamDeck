# RedTeamDeck

**OffSec Simulator v4** — a full-stack **offensive-security training platform**: a 12-path academy covering the full cybersecurity career roadmap — fundamentals, web, network/AD, binary, wireless, social engineering, cloud, purple ops, defensive operations, security leadership, mobile exploitation **and the all-new AI & LLM Red Team path** — seven interactive workbenches that behave like the real tools, a CTF arena with first-blood scoring across nine categories, a bug-bounty hub with an automated triage engine, GAUNTLET-100, a **nine-certification Exam Center (900 questions, capped by the AOC-900 All-Domain Operator final boss)**, a real-world intel center with 15 documented breach case files, per-operator analytics — XP ledger, skill matrix, radar and leaderboard — **the Model Council: ten frontier AI model personas that answer your questions in parallel with a neutral Chairman synthesis**, **plus a full gamification layer: 31 achievements from bronze to platinum and Daily Ops with rotating objectives and XP streaks**.

RedTeamDeck is the offensive twin of CyberRange SOC. Every host, service, company, credential and vulnerability on the platform is **synthetic** and lives inside the simulation engine — techniques map to MITRE ATT&CK for teaching *authorized* engagement and purple-team verification. Nothing here ever touches a third-party system.

## Surfaces

| Surface | What it is |
| --- | --- |
| **OffSec Academy** | **12 learning paths → 72 courses → 288 canonical lessons** (4 per course: concepts → tooling → technique → capstone) + a 5-question assessment per course (pass 4/5). New in v4: the **AI & LLM Red Team path** (6 courses — LLM attack surface & architecture, prompt injection & jailbreaks, agentic systems & tool hijacking, data exfiltration & side channels, AI supply chain & model security, and the AI red-team operations capstone). Three difficulty modes (guided / standard / pro), hints on demand, worked examples. |
| **Model Council (v4)** | A **multi-agent AI war room**: ten frontier model personas patterned after the world's AI labs (December 2026 roster) — **GPT-6.3 Astra, Claude Fable 5.2, Gemini 4 Carbon, Grok 4.7, DeepSeek-V4.1 Flash, Qwen3.8-Max, Kimi K3.1-Pro, GLM-5.4, Mistral Large 4 and Muse Spark 1.3** — each with its own doctrine (Strategist, Analyst, Researcher, Wildcard, Exploit Engineer, Polyglot, Long-Hauler, Architect, Blue Counter, Recon Scout). Ask once: a topic router picks the panel, every seat answers **in parallel** via real inference calls, optionally grounded in live internet search, and a neutral **Chairman** synthesizes the consensus — verdict, consensus, dissent, next moves. Three modes: **Council** (3 seats), **Round Table** (5), **Duel** (offense vs defense). Sessions persist; convenings earn XP; three dedicated achievements. |
| **Real-World Intel Center** | **15 documented breach case files — how attackers actually got into companies**: MGM 2023, Uber 2022, MOVEit 2023, SolarWinds 2020, Colonial 2021, LastPass 2022, Log4Shell 2021, Twitter 2020, Okta 2022, Change Healthcare 2024, Snowflake 2024, Ivanti 2024, Equifax 2017, Capital One 2019, Microsoft/Storm-0558 2023. Each case: timeline, kill-chain with ATT&CK IDs, business impact, detection lessons, real public sources, train-it links and a **server-graded comprehension quiz (+60 XP)**. |
| **AI Intel Analyst** | An in-app **AI agent with live internet search** (`z-ai-web-dev-sdk`): ask how any real company was breached, what's newly exploited or what a threat group is doing — it searches the current public internet and answers with cited sources. **v4: every question is routed to the frontier-model persona whose doctrine best fits** — the reply carries a chip showing which model answered. One-click **intel sync** pulls the latest breach / CVE / research reports into a DB-backed bulletin feed. |
| **VAPT Engagement Simulator** | A **full simulated pentest engagement** against a synthetic 350-person freight company — six server-graded phases: scoping & ROE → passive recon & OSINT → active scanning → exploitation & foothold → post-exploitation & privesc → reporting. |
| **Bug Bounty Playbook** | 8 methodology steps from program selection to career progression, cross-linked to the platform's practice surfaces and real public references. |
| **Exam Center** | **9 timed certifications (150–240 min, pass ≥ 70%) — 900 questions total: every exam has exactly 100 questions** (64 MCQ + 12 multi-select + 14 artifact scenarios + 10 in-console practical labs, 1,340 points). RED-101/201/301/401/501, DEF-601, GOV-701, MOB-801 (mobile) and **AOC-900 — the All-Domain Operator capstone: insane difficulty, 240 minutes, one practical per domain, cross-domain chaining questions**. Answer keys with explanations revealed after submission. |
| **7 Workbenches** | Shell range (xterm.js), HTTP repeater & fuzzer, patch runner (Monaco), OPSEC simulator, purple telemetry studio (Sigma/KQL), social-engineering lab, binary offset lab — **35 graded tasks (5 per bench)**. |
| **CTF Arena** | **30 jeopardy challenges across 9 categories** (web, crypto, forensics, reversing, pwn, osint, mobile, cloud, misc) **+ 6 multi-flag machines** (incl. **Cloudvine** — exposed Kubelet → hostPath escape — and **Ironforge** — AS-REP roast → unconstrained delegation). First-blood bonus, writeups server-locked until solved. |
| **Bug Bounty Hub** | **7 simulated programs** (incl. **VaultPay**, an API-first fintech with GraphQL IDOR, JWT alg confusion, SSRF and race-condition bugs) with planted valid/duplicate/out-of-scope bugs and an automated triage engine. |
| **GAUNTLET-100** | 100 rapid skill checks in 10 categories, 40–80 points each, no hints. |
| **Achievements** | **31 unlocks from bronze to platinum** across every surface — first blood, arena sweeper, range overlord, gauntlet slayer, all-domain operator, **council convener, full quorum, model whisperer**, streak-month and more. Unlocks are evaluated automatically after every XP award; **bonus XP lands on the ledger exactly once** (`ach:<id>` idem keys). Live progress bars on `/achievements`, medal counts on the leaderboard. |
| **Daily Ops** | **Three rotating objectives per UTC day**, drawn deterministically from a pool of ten (lessons, assessments, workbench, CTF, machines, gauntlet, bounty, intel, VAPT, certs). Progress derives from the XP ledger itself; bonuses auto-claim via `daily:<day>:<objective>` idem keys. XP streak tracking with a 14-day activity strip on `/daily`. |
| **Analytics** | Dashboard (XP, surface stats, activity feed, XP-by-surface, daily-ops + achievements widgets, 12-axis skill radar), Skill Matrix, Leaderboard (XP, badges, achievement medals). |

## Tech stack

- **Next.js 16** (App Router, server components) + **React 19**
- **Tailwind CSS v4** — dark-mode-first design tokens as CSS variables
- **Prisma + SQLite** (single-file dev database, fully seeded; Vercel runtime clones to `/tmp` per instance)
- **z-ai-web-dev-sdk** — the AI Intel Analyst **and the Model Council's ten parallel personas + Chairman** (server-side only)
- next-themes, cmdk (⌘K), **@xterm/xterm v6**, Monaco editor self-hosted, lucide-react
- Login-free operation — a single shared operator profile (plus nine synthetic leaderboard rivals)
- **prisma.config.ts** (Prisma 7-ready config, no deprecated `package.json#prisma` block)

## Setup

Prerequisites: Node 20+ and npm.

```bash
npm install          # install dependencies (postinstall runs prisma generate)
npx prisma db push   # create the SQLite schema at prisma/development.db
npm run db:seed      # seed paths, courses, exams, CTF, bounty, intel, achievements, users
npm run dev          # start on http://localhost:3000
```

The range runs login-free: every visitor is the shared **operator** profile.

## Activating the AI engine (serverless deployments)

The AI surfaces — the Model Council, the AI Intel Analyst and intel sync — run on the platform's `z-ai-web-dev-sdk` inference engine. In the sandbox / local dev the engine initializes from its config file automatically. On serverless deployments (Vercel), the SDK's config-file locations are read-only, so set one environment variable on the project:

```
ZAI_CONFIG = {"baseUrl": "<your z-ai base url>", "apiKey": "<your z-ai api key>"}
```

With `ZAI_CONFIG` set, every AI surface goes live: ten-seat council convenings with parallel inference, routed analyst answers with cited sources, and internet-synced intel bulletins. Without it, the AI endpoints degrade gracefully (clear message, never a 500) and every other surface of the range works unchanged.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | dev server on `0.0.0.0:3000` (Turbopack) |
| `npm run build` | production build |
| `npm run start` | serve the production build |
| `npm run lint` | ESLint (Next.js core-web-vitals + TS) |
| `npm run db:push` | push `prisma/schema.prisma` to SQLite |
| `npm run db:seed` | seed all content (`prisma/seed.ts`) |
| `npm run db:reset` | force-reset the DB, then re-seed |
| `npm run test:audit` | full automated audit (`scripts/audit.ts`) — 55+ checks: zero single-HTML, build+TS, 52 routes × dark/light × desktop/375px, DB parity (12 paths / 72 courses / 288 lessons / 9 exams × 100 questions / 30 CTF / 6 machines / 7 programs / 15 intel cases / 35 tasks / 25 labs / 31 achievements), all graders over live HTTP (35 workbench tasks, CTF + first-blood, bounty triage, 100-question exam flow, AOC-900, intel quiz, VAPT, AI agent, **Model Council roster + multi-agent duel + achievement unlock**), XP idempotency, zero-leak scan of client chunks + public GET endpoints |

## Architecture map

| Route(s) | Rendering | API route(s) | Prisma models |
| --- | --- | --- | --- |
| `/` | server | — | counts across the range |
| `/labs` | server (DB-driven catalog, 25 labs in 7 groups) | — | `LabModule` + live counts across all solve tables |
| `/council` (v4) | server + client console | `/api/council/models`, `/api/council/ask` | `CouncilSession`, `CouncilMessage` |
| `/intel`, `/intel/[slug]`, `/intel/agent` | server + client | `/api/intel/quiz`, `/api/ai/agent`, `/api/ai/sync` | `IntelCase`, `IntelQuiz`, `IntelQuizSolve`, `IntelBulletin` |
| `/vapt` | server + client | `/api/vapt/phase` | `VaptPhase`, `VaptProgress` |
| `/bounty/playbook` | server | — | `BountyPlaybook` |
| `/academy/**` | server + client workspace | `/api/academy/grade`, `/hint`, `/mode`, `/assessment` | `Path`, `Course`, `Lesson`, `Assessment`, `LessonProgress`, `AssessmentProgress`, `Note` |
| `/exam/**` | server + client exam session | `/api/exam/start`, `/answer`, `/submit` | `Exam`, `ExamQuestion`, `ExamAttempt`, `ExamResponse` |
| `/workbenches/[slug]` (7) | server + per-workbench client | `/api/workbench/[slug]` (unified grader) | `WorkbenchTask`, `WorkbenchSolve` |
| `/gauntlet` | server + client board | `/api/gauntlet/answer` | `GauntletItem`, `GauntletSolve` |
| `/daily` | server + client board (polls) | `/api/daily` | derived from `XpLedger` |
| `/achievements` | server | — | `Achievement`, `UserAchievement` |
| `/dashboard` | server | — | `User`, `XpLedger` + all solve tables + `UserAchievement` |
| `/matrix` | server | — | `Path`, `Course`, `Lesson`, progress tables |
| `/leaderboard` | server | — | `User` + groupBy counts + achievement medals |
| `⌘K palette` | client | `/api/search` | — |

## The Model Council — how it works

One operator question flows through five stages, all server-side:

1. **Routing** — a keyword classifier labels the question (threat intel, exploit engineering, enterprise/cloud infra, detection, social engineering, OSINT, general) and picks the panel: 3 complementary doctrines for a Council, 5 for a Round Table, or a fixed offense/defense pair for a Duel.
2. **Grounding** — intel-flavored questions (or anything with recency language) trigger a live internet search; the resulting corpus is fetched **once** and shared with every seat.
3. **Parallel deliberation** — each seated persona makes its own real inference call with its own doctrine-shaped system prompt; seats answer concurrently with per-seat latency tracking, and a failed or timed-out seat degrades gracefully without sinking the convening.
4. **Chairman synthesis** — a neutral chair merges the briefs into VERDICT / CONSENSUS / DISSENT / NEXT MOVES, naming model roles where they genuinely disagree.
5. **Persistence + gamification** — every session and seat answer is stored (`CouncilSession` / `CouncilMessage`); the convening awards XP exactly once (`council:<sessionId>` idem keys) and feeds three achievements (Convener, Full Quorum, Model Whisperer).

Persona identities are patterned after the public release cadence and known strengths of each frontier family (versions current as of December 2026) and run on the platform's own inference engine — no third-party model APIs are called. The persona system prompts never leave the server: the public roster API strips them.

## Server-side grading — zero-leak design

Every grader runs **server-side only**. Secret columns are never selected into client payloads:

`Lesson.answer`, `Assessment.answers`, `ExamQuestion.answer`, `WorkbenchTask.check`, `CtfChallenge.flag` + `writeup`, `CtfMachine.stages[].flag` + `writeup`, `BountyBug.disposition` + `evidenceHint`, `GauntletItem.answer`, `IntelQuiz.answer` + `explain`, `VaptPhase.answers`, `ModelFamily.systemPrompt` — all parsed only inside API routes / server components.

**XP idempotency.** Every award writes one `XpLedger` row with a unique idemKey (`lesson:WEB-401-L2`, `workbench:TERM-5`, `gauntlet:42`, `council:331`, `ach:first-blood`, `daily:2026-12-21:lessons-2`, …). The unique constraint guarantees exactly one award per user per action, no matter how often the client retries — and the ledger doubles as the analytics + gamification source (activity feed, XP-by-surface, streaks, daily objective progress).

**Achievements & Daily Ops** are pure ledger-derived gamification: after every real award, `awardXp` opportunistically evaluates the 31-achievement catalog and today's three daily objectives, awarding bonuses through the same idempotent ledger (bonus keys skip the hooks — no recursion). `GET /api/daily` self-heals any unclaimed completed objective.

## Content pipeline

`prisma/content/*.ts` holds typed seed content (paths, courses, lessons, workbenches, CTF, bounty programs, GAUNTLET-100, the nine certification exams, intel cases, achievements catalog metadata, demo users). These files are imported **only** by `prisma/seed.ts` and `src/lib/achievements.ts` (catalog constant only — no secrets) — never by client-reachable app code.
