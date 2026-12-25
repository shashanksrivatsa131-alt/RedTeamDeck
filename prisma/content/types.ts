/**
 * Seed content contract for RedTeamDeck.
 * These files are imported ONLY by prisma/seed.ts (server-side seeding).
 * They must NEVER be imported by app code — that would leak answers into the client bundle.
 */

export type TheoryBlock =
  | { type: "p"; text: string }
  | { type: "code"; lang: string; caption?: string; code: string }
  | { type: "list"; items: string[] }
  | { type: "callout"; tone: "info" | "warn" | "opsec"; title: string; text: string }
  | { type: "table"; head: string[]; rows: string[][] };

export interface LessonSeed {
  id: string; // e.g. WEB-401-L2 — must be course slug + "-L" + idx
  idx: 1 | 2 | 3 | 4;
  title: string;
  brief: string; // one-line objective, imperative voice
  theory: TheoryBlock[]; // 5-9 blocks, genuinely technical
  task: {
    prompt: string; // what the student must produce
    format: string; // how to submit (flag format / input hint)
    example: string; // example of a *different* correct-shaped answer, never the real one
  };
  answer: {
    type: "flag" | "input" | "mcq";
    accepted: string[]; // 1-3 accepted values (case-insensitive)
    explain: string; // shown after solving — why this is the answer
  };
  hints: [string, string, string]; // progressively revealing, NEVER containing the literal answer
  guidewalk: string[]; // 3-6 steps shown in Guided mode
  xp: number; // 80-160, default 100
  minutes: number; // 15-45
}

export interface AssessmentSeed {
  title: string;
  questions: { q: string; options: string[]; multi?: boolean }[]; // exactly 5
  answers: { idx: number; idxs?: number[]; why: string }[]; // exactly 5, single choice unless multi
  passScore: number; // 4
  xp: number; // 150
}

export interface CourseSeed {
  slug: string; // e.g. WEB-401 — uppercase code with number
  code: string; // display code, same as slug
  title: string;
  level: "easy" | "medium" | "hard" | "insane";
  summary: string; // 1-2 sentences
  hours: number; // 2-8
  lessons: LessonSeed[]; // EXACTLY 4 — L1 concepts, L2 tooling, L3 technique, L4 capstone
  assessment: AssessmentSeed;
}

export interface PathSeed {
  slug: string; // e.g. web-exploitation
  name: string;
  tagline: string;
  description: string; // 2-3 sentences
  icon: string; // lucide icon name (e.g. Globe, Network)
  courses: CourseSeed[];
}

// ---- CTF ----

export interface CtfChallengeSeed {
  slug: string;
  category: "web" | "crypto" | "forensics" | "reversing" | "pwn" | "osint" | "misc" | "mobile" | "cloud";
  title: string;
  points: number; // 50-500, step 25
  difficulty: "easy" | "medium" | "hard" | "insane";
  statement: string; // markdown-lite: paragraphs, **bold**, `code`
  artifacts: { name: string; body: string }[]; // 0-3 simulated files shown on the page
  hints: [string, string] | [string, string, string];
  flag: string; // format: flag{lowercase_words}
  writeup: string; // markdown-lite full solution — server-locked until solved
  author: string;
}

export interface CtfMachineSeed {
  slug: string;
  name: string;
  difficulty: "easy" | "medium" | "hard";
  points: number;
  os: "Linux" | "Windows";
  brief: string;
  attackPath: string; // public story of the engagement (recon done for you)
  stages: { stage: number; name: string; prompt: string; flag: string; hint: string }[]; // exactly 3 stages
  writeup: string; // server-locked until all 3 stages solved
}

// ---- Bug bounty ----

export interface BountyBugSeed {
  key: string; // e.g. SHOP-104
  title: string;
  bugType: string; // e.g. "SQL Injection", "IDOR", "Stored XSS"
  endpoint: string; // e.g. /api/v2/orders/{id}
  severity: "low" | "medium" | "high" | "critical";
  vector: string; // how it is exploited (public enough that a hunter can find it by probing)
  description: string;
  disposition: "valid" | "duplicate" | "out-of-scope";
  evidenceHint: string; // keyword(s) a good report mentions — used by the triage engine
  reward: number; // USD
}

export interface BountyProgramSeed {
  slug: string;
  name: string;
  vendor: string; // synthetic company
  brief: string;
  policy: string;
  scope: { inScope: { target: string; notes: string }[]; outOfScope: { target: string; reason: string }[] };
  rewards: { low: string; medium: string; high: string; critical: string };
  surface: { path: string; method: string; response: string }[]; // 8-14 explorable endpoints (public)
  bugs: BountyBugSeed[]; // 6-8 per program: majority valid + 1-2 duplicate + 1-2 out-of-scope
}

// ---- Gauntlet ----

export interface GauntletItemSeed {
  id: number; // 1..100
  category: string; // one of 10 categories (see gauntlet.ts)
  title: string;
  prompt: string;
  answer: { type: "input" | "mcq"; accepted: string[]; options?: string[] };
  points: number; // 40-80
  difficulty: "easy" | "medium" | "hard";
}

// ---- Workbenches ----

export interface WorkbenchSeed {
  slug: string; // terminal | repeater | patcher | opsec | purple | soceng | binary
  name: string;
  tagline: string;
  icon: string;
  tasks: WorkbenchTaskSeed[];
}

export interface WorkbenchTaskSeed {
  id: string; // e.g. TERM-1
  idx: number;
  title: string;
  brief: string;
  setup: Record<string, unknown>; // public tool config for this task
  check: Record<string, unknown>; // server grader spec — SECRET
  hints: string[]; // 2-3
  xp: number;
}

// ---- Training Labs catalog ----

export interface LabCourseRef {
  slug: string; // course slug in the Academy (e.g. WEB-401)
  code: string; // display code
  title: string;
}

export interface LabModuleSeed {
  slug: string; // workbench slug | ctf-arena | ctf-machines | bounty | gauntlet | exam slug | intel | vapt | playbook
  moduleType: "workbench" | "arena" | "machines" | "bounty" | "gauntlet" | "exam" | "intel" | "engage";
  group: "workbench" | "arena" | "bounty" | "drills" | "certify" | "field" | "engage";
  name: string;
  brief: string; // 1-2 sentences, practical-learning framing
  icon: string; // lucide icon key
  difficulty: "easy" | "medium" | "hard" | "insane" | "mixed";
  skills: string[]; // 4-6 concrete skills you practice
  relatedCourses: LabCourseRef[]; // 2-4 learn-first course links
  href: string; // route to enter the lab
  order: number;
}

// ---- Real-World Intel Center ----

export interface IntelCaseSeed {
  slug: string;
  title: string;
  company: string;
  year: number;
  sector: string;
  actor: string;
  motive: string;
  severity: "critical" | "high" | "medium";
  summary: string;
  entryVector: string;
  timeline: { date: string; event: string }[];
  attackPath: { phase: string; tactic: string; technique: string; attackId: string; detail: string }[];
  impact: string;
  detection: string[];
  trainLinks: { label: string; href: string }[];
  learnLinks: { code: string; title: string; href: string }[];
  sources: { label: string; url: string }[];
  tags: string[];
  quiz: {
    question: string;
    options: string[];
    answer: number; // correct option index — SERVER ONLY
    explain: string; // revealed after solving — SERVER ONLY
  };
}

// ---- VAPT Engagement Simulator ----

export type VaptQuestionType = "mcq" | "multi" | "order";

export interface VaptPhaseSeed {
  id: string; // VAPT-1 .. VAPT-6
  idx: number;
  title: string;
  brief: string;
  scenario: { name: string; body: string }[]; // public artifacts: SOW, tool outputs, transcripts
  questions: {
    id: string; // e.g. VAPT-1-Q1
    prompt: string;
    type: VaptQuestionType;
    options: string[];
  }[];
  answers: {
    id: string;
    correct: number | number[]; // mcq: index; multi/order: exact ordered indices
    explain: string; // SERVER ONLY — debrief shown after grading
  }[];
  xp: number;
}

// ---- Bug Bounty Playbook ----

export interface BountyPlaybookSeed {
  slug: string;
  step: number; // 1..8
  title: string;
  brief: string;
  body: TheoryBlock[];
  practiceLinks: { label: string; href: string }[];
  realRefs: { label: string; url: string }[];
}

// ---- Exam Center ----

/**
 * Practical exam lab environment — mirrors the client-side PracticalLab console.
 * `files` maps ABSOLUTE paths to file contents (explored via ls / cat / grep / find).
 * `commands` maps custom scenario tools (nmap, curl, hydra, …): exact match, or
 * longest-prefix match on "cmd + args" (e.g. key "nmap -sV" answers "nmap -sV 10.10.10.5").
 * Keys prefixed "sudo " are only reachable via sudo.
 * The flag must be DISCOVERABLE by exploring env, and must never appear in the
 * public prompt / brief / task / format fields.
 */
export interface ExamPracticalEnvSeed {
  host: string;
  user: string;
  os?: string;
  motd?: string;
  files: Record<string, string>;
  commands?: Record<string, string>;
  systems?: {
    host: string;
    user?: string;
    os?: string;
    motd?: string;
    files?: Record<string, string>;
    commands?: Record<string, string>;
  }[];
}

export interface ExamQuestionSeed {
  idx: number; // 1..N in exam order
  type: "mcq" | "multi" | "scenario" | "practical";
  domain: string; // syllabus domain chip
  points: number; // 10 mcq/multi · 20 scenario · 30 practical
  prompt: string;
  options?: string[]; // mcq / multi / scenario-mcq only — PUBLIC
  scenario?: {
    brief: string;
    artifacts: { name: string; body: string }[]; // logs / code shown in the exam
    task: string; // what the candidate must produce
    format: string; // how to submit
  };
  practical?: {
    brief: string; // one-paragraph situation
    task: string; // the concrete objective
    format: string; // flag format, e.g. "rtd{...}"
    env: ExamPracticalEnvSeed; // public lab console payload
  };
  answer: {
    type: "mcq" | "multi" | "input" | "contains";
    idx?: number; // correct option (mcq / scenario-mcq)
    idxs?: number[]; // correct options (multi)
    accepted?: string[]; // exact (input) or required tokens (contains)
    explain: string; // revealed AFTER submission in the review
  };
}

export interface ExamSeed {
  slug: string; // red-101 | red-201 | red-301 | red-401 | red-501 | def-601 | gov-701
  name: string;
  cert: string; // certification title awarded on pass
  level: "easy" | "medium" | "hard" | "insane";
  brief: string;
  durationMin: number;
  passPct: number; // 70
  xp: number;
  questions: ExamQuestionSeed[]; // 100 questions each: mcq + multi + scenario + practical
}
