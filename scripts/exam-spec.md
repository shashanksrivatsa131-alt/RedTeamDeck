# RedTeamDeck Advanced Exam Authoring Spec

You are authoring ONE advanced certification exam file for RedTeamDeck (an offensive-security training platform). The file replaces the existing exam of the same slug and must follow this spec EXACTLY — a validator will hard-check every rule.

## 1. File contract

- File: `prisma/content/<file>.ts` (given in your task). It exports exactly one const:
  `export const EXAM_<XXXX>: ExamSeed = { ... };` (const name given in your task).
- First line: `import type { ExamSeed } from "./types";` then a doc comment summarizing the exam.
- Read `prisma/content/types.ts` first — `ExamQuestionSeed`, `ExamPracticalEnvSeed` and `ExamSeed` are the exact TypeScript contract. Your file MUST typecheck with `./node_modules/.bin/tsc --noEmit`.
- Read the EXISTING exam file at the same path before writing: port its best questions (adapt/upgrade them, keep their domains where possible), then author new ones. Do not waste good existing material — but every ported question must fit the new positional layout and difficulty bar.

## 2. Exam metadata (given in your task)

slug, name, cert, level, brief, durationMin, passPct (70), xp — use the values given. `brief` must be 2-3 sentences, mention that the exam mixes knowledge questions, hands-on scenarios and in-console practical labs.

## 3. Question layout — EXACTLY 100 questions, this positional table

| positions (idx) | type | points each | count |
|---|---|---|---|
| 5, 15, 25, 35, 45, 55, 65, 75, 85, 95 | `practical` | 30 | 10 |
| 9, 19, 29, 39, 49, 59, 69, 79, 89, 99, 22, 42, 62, 82 | `scenario` | 20 | 14 |
| 7, 17, 27, 37, 47, 57, 67, 77, 87, 97, 3, 13 | `multi` | 10 | 12 |
| every other idx (1,2,4,6,8,10,11,12,14,16,…) | `mcq` | 10 | 64 |

Total: 100 questions, 1,340 points. `idx` must be exactly 1..100 in ascending order.
Add a short `// ---- Q<N> <topic> ----` comment above each question.

## 4. Question types

### mcq (10 pts)
- `options`: exactly 4 plausible strings. NO "all of the above" / "none of the above" / "both A and B". Distractors must be technically meaningful (a real misconception each).
- `answer: { type: "mcq", idx: <0-3>, explain: "..." }` — explain = 2-4 sentences of expert reasoning, why the right one is right AND (when useful) why the key distractor is wrong.
- Advanced difficulty: the question should require analysis of a concrete situation, not vocabulary recall. Prefer questions built around a code snippet, command output, config excerpt or log line embedded in the prompt.

### multi (10 pts)
- `options`: exactly 5. `answer: { type: "multi", idxs: [..] }` — 2 or 3 correct indices, sorted ascending. Every option must be individually defensible-looking.

### scenario (20 pts)
- `scenario: { brief, artifacts, task, format }` — 1-3 realistic artifacts (`code-block` rendered): source code, log excerpts, packet captures, config files, tool output. `artifacts[].name` like `auth.log excerpt` / `upload.php`.
- The candidate must ANALYZE the artifacts to produce an answer. Answer spec is either:
  - `{ type: "mcq", idx }` with `options` on the question (4 options), or
  - `{ type: "input", accepted: [...] }` (typed answer; give 1-4 accepted variants: case/spacing insensitive on grading, but include exact + obvious variants), or
  - `{ type: "contains", accepted: [...] }` only when a token must appear in a longer paste.
- The correct answer must NOT be literally present as a trivial substring of one artifact unless deriving it requires a real step (counting, decoding, joining fields, computing an offset).

### practical (30 pts) — HTB-style in-console lab
- `practical: { brief, task, format, env }`. The exam UI renders an interactive simulated terminal (`PracticalLab`) from `env`; the candidate explores it, captures a flag, and types it in the answer box.
- `answer: { type: "input", accepted: ["rtd{snake_case_words}"] }` — exactly one canonical flag (plus at most 1 case variant). Flag format given in your task (e.g. `rtd{...}`).
- Flag DISCOVERABILITY IS MANDATORY — the exact flag string MUST appear verbatim in at least ONE of:
  a) a value in `env.files` (reachable by `ls`/`cat`/`grep`/`find`), or
  b) a value in `env.commands` (or a system's commands/files), where the command key is discoverable (see rules below).
  The validator greps for the flag across all env file/command values — if it is absent, the file is rejected.
- The flag must NOT appear in `prompt`, `brief`, `task`, `format`, or any `options`.
- `env.files`: ABSOLUTE paths (`/home/<user>/...`, `/etc/...`, `/var/log/...`, `/opt/...`). 5-12 files. Build a small believable story: user's home with notes, a config, a log, a script. Directories exist implicitly via file paths.
- `env.commands`: custom scenario tool outputs. Keys are matched EXACTLY or by LONGEST PREFIX (candidate may append arguments). Examples:
  - `"nmap -sV": "Starting Nmap 7.94 ...\nPORT     STATE SERVICE VERSION\n22/tcp open ssh ...\n8080/tcp open http nginx 1.18.0"`,
  - `"curl http://localhost:8080": "<html>...<!-- TODO remove /dev/debug.php before prod -->...</html>"`,
  - `"sudo cat /root/flag.txt": "rtd{...}"` (sudo-only key: candidate must think of sudo).
  IMPORTANT: keys must be GUESSED from context. Put a note file in `env.files` that hints the exact invocation (e.g. a recon checklist saying "run: nmap -sV <target>", or history file `.bash_history` containing the command prefix). Suffix-specific outputs use prefix keys (`"hydra -l"` style is wrong — use `"hydra"` or the exact full command the note suggests).
- Built-in commands (do NOT shadow them in `commands`): help, clear, history, pwd, whoami, id, hostname, uname, env, ls, cd, cat, head, tail, grep, find, ssh, sudo, exit.
- `env.systems` (0-2 extra hosts, use in ~half of the practicals for pivoting): reachable via `ssh <user>@<host>` (user part is ignored for matching; use the host). The flag (or an intermediate secret) may live on a second host. `exit` returns to the primary.
- `env.host`/`env.user`: believable (`vault-01`, `web02`, `helpdesk`). `os`/`motd` optional — a 1-line motd is a nice touch.
- Multi-step ideal shape: enumerate (`ls`/`find`) → read a config/notes → run the hinted scenario command → maybe `ssh` to a second host → find the flag. 3-6 steps, no dead ends that aren't recoverable.
- `brief`: 2-3 sentences of engagement context. `task`: the concrete objective ("Enumerate the staging host and recover the deployment token..."). `format`: `rtd{...}` (exact format string given in your task).
- VARY the lab types across the 10 practicals: recon→exploit chains, log analysis, config auditing, credential hunting, pivoting, web enum, forensics, cloud metadata simulation, AD-style enumeration (simulate via files/commands), packet/process artifacts. At least 4 must use `systems` (ssh pivoting), at least 2 must require `sudo`, at least 5 must use scenario `commands` tools.

## 5. Difficulty & tone

- Level is advanced: CPTS/OSWE/OSEP/OSCP-grade. Every question should make a certified professional think.
- Technical accuracy is non-negotiable: real tool flags, real protocol behavior, real CVE mechanics (use real, well-known CVEs where relevant — never invent one), realistic Linux/Windows/cloud output.
- No filler, no repeated question stems across the file, no two practicals with the same story.
- `domain` chips: use the domain list given in your task (8-12 domains), spread roughly evenly; practicals should rotate through domains too.
- Everything stays legal/simulated: no real target names, use synthetic companies (e.g. "Nordwind Logistics") and reserved IPs (10.x, 192.168.x, 172.16-31.x, 127.0.0.1, *.test / *.example).

## 6. Writing strategy (IMPORTANT — avoid one giant Write)

1. Write the file in 3-4 chunks: first Write with header + questions 1-30 and a temporary closing `  ],\n};` so the file is valid TS.
2. Then use Edit to replace the temporary closing with questions 31-65 + a new temporary closing.
3. Then Edit again to append 66-100 + final closing.
4. Run `./node_modules/.bin/tsc --noEmit` from /home/z/my-project/red — must exit 0 (ignore errors from OTHER exam files if they are mid-rewrite by other agents; your file must have NO errors attributable to it).
5. Run the sanity check at the end (see §7) and fix anything it reports.

## 7. Self-check before you finish (run this, fix all issues)

```
cd /home/z/my-project/red && node -e '
const t = require("fs").readFileSync("prisma/content/<file>.ts","utf8");
const qs = (t.match(/^\s+idx: \d+,$/gm)||[]).length;
console.log("questions:", qs);
for (const [label, re] of [["practical",/type: "practical"/g],["scenario",/type: "scenario"/g],["multi",/type: "multi"/g],["mcq",/type: "mcq"/g]]) console.log(label, (t.match(re)||[]).length);
'
```
Expect questions: 100, practical 10, scenario 14, multi 12, mcq 64+12+14+... (mcq matches include answer types — count question-level via positions). Also verify each practical flag: grep the flag string against the env values in your file. Then report: file path, count per type, total points (must be 1340), and the 10 flags you planted.

## 8. Absolutely forbidden

- Flag or answer strings in prompt/brief/task/format/options/hints.
- "All of the above", "None of the above" options.
- Invented CVEs, invented tool flags, fake registry keys that don't exist, wrong MITRE ATT&CK IDs.
- Real company names as targets (synthetic ones only; public CVE product names are fine: Log4Shell, PrintNightmare etc.).
- Questions that copy each other or reuse the same artifact bodies.
