import type { CourseSeed } from "./types";

/**
 * GOLDEN EXAMPLE — the canonical shape every course must follow.
 * Note how every task answer is DERIVED by applying the taught method to data
 * supplied in the task — never a verbatim string lifted from the theory.
 */
export const FND_101: CourseSeed = {
  slug: "FND-101",
  code: "FND-101",
  title: "Cyber Offense Orientation",
  level: "easy",
  summary:
    "How authorized offense actually works: rules of engagement, scoping, the kill chain, OPSEC discipline and the legal wall that separates a pentest from a crime.",
  hours: 3,
  lessons: [
    {
      id: "FND-101-L1",
      idx: 1,
      title: "The Rules of Engagement",
      brief: "Read a scope sheet and decide which targets are legally touchable.",
      theory: [
        {
          type: "p",
          text: "Every authorized engagement starts with paperwork, not payloads. The two documents that matter are the **master service agreement (MSA)** — the legal umbrella under which testing happens — and the **statement of work (SOW)**, which scopes exactly what may be attacked, when, and how. No SOW coverage means no touching, full stop.",
        },
        {
          type: "table",
          head: ["Document", "Answers", "Example clause"],
          rows: [
            ["MSA", "Are we allowed to test at all?", "Liability, insurance, disclosure terms"],
            ["SOW", "What exactly may we test?", "Targets 10.10.10.0/24, web apps *.scope.example"],
            ["Rules of engagement", "How may we test?", "No DoS, no physical entry, business hours only"],
          ],
        },
        {
          type: "p",
          text: "Scoping is also about **exclusions**. A target list is only half the contract: the exclusion list names systems that are explicitly out of bounds — fragile medical devices, production databases, third-party-owned gear that happens to sit on the client's network. Hitting an excluded system by accident is the fastest way to end a career.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "The cardinal rule",
          text: "Written authorization is a per-target property, not a per-client property. Being paid by Acme does not make Acme's hosting provider in-scope.",
        },
        {
          type: "list",
          items: [
            "Scope = in-scope targets + explicit exclusions + testing windows",
            "Every payload you fire must trace back to a signed document",
            "When in doubt: stop and ask the client, in writing",
          ],
        },
      ],
      task: {
        prompt:
          "Your SOW lists in-scope: the 10.10.10.0/24 block and *.trainlab.example — with an exclusion on host 10.10.10.77 (a fragile ICS controller). Assume every other address in the block is a live, authorized target. Counting only individual host addresses inside the block — ignoring the reserved network and broadcast addresses — how many remain legally touchable?",
        format: "A single integer.",
        example: "e.g. you would reply 9 if nine host addresses were touchable",
      },
      answer: {
        type: "input",
        accepted: ["253"],
        explain:
          "A /24 block holds 256 addresses; the network (.0) and broadcast (.255) are reserved, leaving 254 usable host addresses — and one of those (.77) is excluded by the SOW, leaving 253 legally touchable hosts. The payroll domain was a distractor: it appears nowhere in the scope.",
      },
      hints: [
        "Start from how many addresses a /24 block holds in total — then subtract what is reserved.",
        "Remember the first and last addresses of a block are never assignable to hosts, and one more address sits on the exclusion list.",
        "Reserved two, excluded one — what is left of the block total?",
      ],
      guidewalk: [
        "Recall the total number of addresses in the block from the lesson's addressing table.",
        "Drop the two reserved addresses (network and broadcast) that no host can hold.",
        "Drop the excluded ICS controller as well.",
        "Count what remains.",
      ],
      xp: 90,
      minutes: 20,
    },
    {
      id: "FND-101-L2",
      idx: 2,
      title: "The Kill Chain, Mapped to ATT&CK",
      brief: "Translate a phase of an intrusion into a MITRE ATT&CK tactic number.",
      theory: [
        {
          type: "p",
          text: "Intrusions have anatomy. The classic intelligence-driven **Cyber Kill Chain** model describes seven phases an adversary walks through: reconnaissance, weaponization, delivery, exploitation, installation, command & control, and actions on objectives. It is a linear model — good for understanding the arc of an attack, less good for mapping what defenders actually observe.",
        },
        {
          type: "p",
          text: "**MITRE ATT&CK** is the modern replacement: a matrix of adversary **tactics** (the why — columns like Initial Access, Execution, Persistence, Privilege Escalation, Lateral Movement, Exfiltration) crossed with **techniques** (the how — e.g. Phishing, Exploit Public-Facing Application). Each tactic has a standard number used in reports and detections.",
        },
        {
          type: "table",
          head: ["ATT&CK tactic", "Standard number", "Question it answers"],
          rows: [
            ["Reconnaissance", "TA0043", "How did they learn about the target?"],
            ["Resource Development", "TA0042", "What infrastructure did they stage?"],
            ["Initial Access", "TA0001", "How did they get in?"],
            ["Execution", "TA0002", "What ran?"],
            ["Persistence", "TA0003", "How did they stay in?"],
            ["Lateral Movement", "TA0008", "How did they spread?"],
            ["Exfiltration", "TA0010", "How did data leave?"],
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Why operators care",
          text: "Purple work means every action you take gets labeled with a technique ID, so the blue side can build detections against that exact cell of the matrix.",
        },
      ],
      task: {
        prompt:
          "During an engagement you use RDP from a compromised jump box to reach the domain controller. Reporting this as a MITRE ATT&CK tactic, what is the tactic's standard ID?",
        format: "The ID only, like TA00xx.",
        example: "if it were Persistence you would submit TA0003",
      },
      answer: {
        type: "input",
        accepted: ["TA0008"],
        explain:
          "Using remote services like RDP to move from one host to another inside the network is the definition of the Lateral Movement tactic — TA0008 in the ATT&CK Enterprise matrix.",
      },
      hints: [
        "Ask the tactic question: what is the *goal* of using RDP here — getting in, staying in, or spreading?",
        "The theory table maps each movement-related tactic to its ID; find the column that matches 'jump box to DC'.",
        "It is the tactic between Persistence and Collection in the classic matrix ordering.",
      ],
      guidewalk: [
        "Identify the action: moving from one internal host to another via remote service.",
        "Match it to the tactic table row about spreading inside the network.",
        "Read that row's standard ID.",
      ],
      xp: 90,
      minutes: 20,
    },
    {
      id: "FND-101-L3",
      idx: 3,
      title: "OPSEC Discipline for Operators",
      brief: "Score tooling choices for detection risk.",
      theory: [
        {
          type: "p",
          text: "**OPSEC** on an engagement means operating in a way that maximizes signal to you and noise to everyone else. Every tool decision leaks: scanning loudly lights up the SOC dashboard; interactive shells without encryption trip network monitoring; tools dropped to disk light up EDR hash reputation.",
        },
        {
          type: "list",
          items: [
            "Slow, distributed scans (one probe per port per hour) blend into background traffic; a -T5 full sweep is a siren",
            "Living-off-the-land binaries (PowerShell, WMI, certutil) inherit trusted signatures — at the cost of heavy logging you must then manage",
            "C2 over common protocols (HTTPS to a leased domain, DNS to a trusted resolver) survives basic egress filtering",
            "Anything written to disk is forensic evidence — memory-resident tooling leaves the lightest footprint",
          ],
        },
        {
          type: "callout",
          tone: "opsec",
          title: "Detection is a budget",
          text: "A good operator spends detection on purpose: make noise where you WANT the blue team to look (so they anchor there) and stay silent where it matters.",
        },
        {
          type: "p",
          text: "Risk scoring is comparative, not absolute. Given two ways to reach the same objective, prefer the one with the smaller log footprint: direct memory execution over a dropped executable, an existing remote service over a new listener, a domain-fronted HTTPS channel over a raw TCP shell.",
        },
      ],
      task: {
        prompt:
          "You must exfiltrate a small archive from a network where egress is logged per-protocol. Option A: a single upload to your leased domain over the standard encrypted web channel, using the client's own curl binary. Option B: four hundred raw TCP sessions to your bare IP on a high port. Option C: DNS TXT queries, tens of kilobytes per subdomain label. Which channel is the OPSEC-correct first choice? Answer with the short protocol name in lowercase.",
        format: "The protocol name, 3-5 letters, lowercase.",
        example: "if DNS were correct you would submit dns",
      },
      answer: {
        type: "input",
        accepted: ["https"],
        explain:
          "A single session on the encrypted web channel to an already-trusted destination blends into normal browsing telemetry — one logged event total. Option B creates hundreds of anomalous sessions to a bare IP; Option C's DNS volume is enormous, and DNS exfiltration is a classic, heavily-signatured pattern.",
      },
      hints: [
        "Compare how many distinct logged events each option generates.",
        "Which protocol is already ubiquitous in the environment's own traffic baseline — what ordinary user browsing uses all day?",
        "One session over an encrypted, ordinary channel beats hundreds of sessions over a suspicious one.",
      ],
      guidewalk: [
        "Count the events each option creates: one session, hundreds of sessions, thousands of queries.",
        "Check which channel already appears in the environment's normal traffic baseline.",
        "Pick the smallest, most ordinary footprint and name its protocol.",
      ],
      xp: 100,
      minutes: 25,
    },
    {
      id: "FND-101-L4",
      idx: 4,
      title: "Capstone: Debrief Like a Defender",
      brief: "Write the one-sentence finding that a SOC can actually action.",
      theory: [
        {
          type: "p",
          text: "Offense that teaches nothing is just vandalism. The output of every good engagement is a **finding**: risk, reproducibility, and impact stated so precisely that a defender can reproduce it, understand what telemetry it should have generated, and fix it.",
        },
        {
          type: "code",
          lang: "text",
          caption: "A finding template that works",
          code: `TITLE:   Insecure direct object reference in /api/v2/orders/{id}
SEVERITY: High (CVSS 8.1)
DETAIL:  /api/v2/orders/1042 returned another tenant's order while
         unauthenticated — the ID is sequential and the API never
         checks session ownership.
IMPACT:  Any outsider can enumerate all 1.2M orders (PII leak).
FIX:     Bind every object read to the authenticated principal,
         and switch IDs to non-enumerable values.
TELEMETRY the SOC should add: alert on >50 object IDs requested
         by one session in 10 minutes.`,
        },
        {
          type: "list",
          items: [
            "A finding without reproduction steps is an opinion",
            "A finding without impact is trivia",
            "A finding without a fix is a complaint",
            "A finding without the detection gap is a missed purple opportunity",
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Severity vs. risk",
          text: "Severity (CVSS) measures the bug's raw power. Risk = severity x likelihood x business context. Report both — executives decide on risk, engineers fix severity.",
        },
      ],
      task: {
        prompt:
          "A report draft says: 'The website has an IDOR, please fix it.' Rewrite the core as a one-line finding in the taught structure — it concerns endpoint /api/v2/orders leaking another tenant's PII. Of the four taught elements that a finding must carry beyond the title, how many are absent from that draft?",
        format: "A single integer, written as a digit.",
        example: "if six elements were absent you would submit the single digit for six",
      },
      answer: {
        type: "input",
        accepted: ["4"],
        explain:
          "The draft carries only a title and an endpoint name. It names no reproduction steps, no impact, no fix, and no detection telemetry — every one of the four required post-title elements is missing.",
      },
      hints: [
        "Count what the draft actually contains versus the taught template.",
        "The template after the TITLE line carries exactly four kinds of content — compare each against the draft.",
        "A bare endpoint name is not reproduction, impact, remediation, or detection.",
      ],
      guidewalk: [
        "Pull up the taught finding template.",
        "Compare the draft against each of the post-title sections one by one.",
        "Count the sections with no counterpart in the draft.",
      ],
      xp: 120,
      minutes: 30,
    },
  ],
  assessment: {
    title: "FND-101 Certification Check",
    questions: [
      {
        q: "Which document defines the exact targets you are permitted to attack on an engagement?",
        options: ["The MSA", "The SOW", "The NDA", "The pentest report"],
      },
      {
        q: "An operator moves from a compromised web server to an internal database server using valid stolen credentials over SMB. Which ATT&CK tactic is this?",
        options: ["Initial Access (TA0001)", "Privilege Escalation (TA0004)", "Lateral Movement (TA0008)", "Persistence (TA0003)"],
      },
      {
        q: "Which choice has the smallest OPSEC footprint for running a post-exploitation command on a Windows host?",
        options: [
          "Dropping a new EXE and running it",
          "PowerShell one-liner via an existing trusted interpreter",
          "Installing a remote-access trojan and issuing commands through it",
          "Enabling RDP and using the GUI",
        ],
      },
      {
        q: "In the kill-chain model, which phase does a phishing email that carries a malicious document perform?",
        options: ["Reconnaissance", "Weaponization", "Delivery", "Installation"],
      },
      {
        q: "A good finding report must contain which four elements beyond the title?",
        options: [
          "Screenshots, tool output, raw payloads, exploits",
          "Reproduction steps, impact, fix, detection telemetry",
          "CVSS, CWE, CVE, exploit price",
          "Timeline, budget, manager sign-off, police report",
        ],
      },
    ],
    answers: [
      { idx: 1, why: "The SOW scopes what may be attacked; the MSA only establishes the legal umbrella." },
      { idx: 2, why: "Valid credentials used between internal hosts is the definition of Lateral Movement." },
      { idx: 1, why: "Reusing an in-memory trusted interpreter writes nothing to disk and inherits its signature." },
      { idx: 2, why: "The email is the transport of the weaponized document into the target environment." },
      { idx: 1, why: "Repro, impact, fix, and the detection gap — otherwise the finding is not actionable." },
    ],
    passScore: 4,
    xp: 150,
  },
};
