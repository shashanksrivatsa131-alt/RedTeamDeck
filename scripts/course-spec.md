# RedTeamDeck Advanced Capstone Course Authoring Spec

You are authoring NEW advanced capstone courses for the RedTeamDeck Academy. The output is ONE TypeScript file exporting an array of `CourseSeed` objects (5 courses). It plugs into a seeded academy (10 paths, 50 existing courses, 4 lessons each) as the advanced tier.

## 1. Contract (read these first)

- Read `prisma/content/types.ts` — `CourseSeed`, `LessonSeed`, `AssessmentSeed`, `TheoryBlock` are the exact contract.
- Look at `prisma/content/academy-purple.ts` (or any academy-*.ts) for tone/format/length conventions of existing courses — then write at a clearly HIGHER difficulty.
- The validator `scripts/validate-content.ts` enforces (run it on your file at the end):
  - course slug `^[A-Z]{3}-\d{3}$`, all fields present; EXACTLY 4 lessons, lesson id = `<slug>-L<idx>`, idx 1..4
  - theory: 4+ blocks per lesson (use 6-9), types p/code/list/callout/table; paragraphs >= 60 chars; lists 3+ items; tables 2+ rows
  - task {prompt, format, example} — example must be a DIFFERENT correct-shaped answer, never the real one
  - answer: type flag|input|mcq, accepted[1..3], explain >= 40 chars (make it 2-4 sentences, expert reasoning)
  - EXACTLY 3 hints, each >= 30 chars, NEVER containing any accepted answer string (case-insensitive)
  - guidewalk: 3-6 steps (Guided mode) — avoid restating the answer verbatim
  - xp 80-160 (advanced courses: 120-160), minutes 25-45
  - assessment: EXACTLY 5 questions, exactly 4 options each, 5 answers {idx, why>=20 chars}, passScore 4, xp 150
- Run: `cd /home/z/my-project/red && npx tsx scripts/validate-content.ts <yourfile>.ts` → must print OK. Then `./node_modules/.bin/tsc --noEmit` → exit 0.

## 2. Difficulty bar — this is the ADVANCED tier

- Assume the student already finished the path's earlier courses. No basic definitions; open each lesson with an operator-level framing ("You already map SUID binaries — now reason about capability-diffing live systems under EDR").
- Every lesson: real commands, real code, real output artifacts. Theory code blocks must be technically correct (would run / would be seen in reality).
- Lesson TASKS must be ANALYTICAL and hands-on: give a concrete artifact (log excerpt, code snippet, config, protocol trace) inside the theory, and require computing/deriving a value (a count, a token, an offset, a mitigation answer, an ID). Task answers: prefer `input`/`flag` with tight accepted lists; use `mcq` at most once per course.
- Cite real things only: real tool names/flags, real CVEs, real ATT&CK IDs, real registry paths/syscalls/ports. Synthetic companies only (e.g. Nordwind Logistics, Meridian Health) + reserved IPs/DNS (10.x, 192.168.x, *.test, *.example).
- Lesson 4 of every course is the CAPSTONE lesson: one integrated scenario, theory carries 2-3 linked artifacts, task requires chaining them.

## 3. Writing strategy

1. Write the file in 2-3 chunks (Write then Edit-append with a valid temporary closing `];`).
2. Each course is ~500-700 lines total; the file ends ~2,800-3,500 lines.
3. Validate after each chunk if you want early feedback.

## 4. Forbidden

- Answer strings (or their exact values) appearing in task prompt, example, hints, guidewalk, or assessment options.
- Invented CVEs/ATT&CK IDs/tool flags; real-company targets; "all of the above" options.
- Reusing question/task stems or artifact bodies across lessons or courses.
- Markdown symbols in strings that are not rendered as markdown (plain text fields use plain sentences).

## 5. Report back

Course slugs + levels + hours, per-course lesson titles, the 20 task answers (5 courses × 4 lessons), and the validator + tsc output lines.
