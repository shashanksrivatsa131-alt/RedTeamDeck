import type { CourseSeed } from "./types";

/** Security-leadership path (Part B): privacy engineering + security research & secure engineering. */

const GOV_604: CourseSeed = {
  slug: "GOV-604",
  code: "GOV-604",
  title: "Privacy Engineering & Data Protection",
  level: "medium",
  summary:
    "Privacy as an engineering discipline: the legal roles and principles that bind systems, data classification and lifecycle states, privacy-by-design mechanics like minimization and pseudonymization, and the breach-notification and data-subject-request machinery that must actually work.",
  hours: 4,
  lessons: [
    {
      id: "GOV-604-L1",
      idx: 1,
      title: "Privacy Law in Plain Terms",
      brief: "Know the roles and principles before you store a byte.",
      theory: [
        {
          type: "p",
          text: "Modern privacy law (GDPR as the reference model) assigns **roles** that determine obligations: the **controller** (determines purposes and means of processing), the **processor** (processes on the controller's behalf), and the **data subject** (the person whose data it is). Engineering decisions you make determine which role your system occupies — and thus your legal duties.",
        },
        {
          type: "table",
          head: ["GDPR processing principle", "Engineering translation"],
          rows: [
            ["Lawfulness, fairness, transparency", "Stated purpose, consent or other lawful basis recorded"],
            ["Purpose limitation", "Data collected for X is not quietly reused for Y"],
            ["Data minimization", "Fields collected at all are challenged at design"],
            ["Accuracy", "Correction paths exist"],
            ["Storage limitation", "Retention timers, deletion machinery"],
            ["Integrity & confidentiality", "Encryption, access control — the overlap with security"],
          ],
        },
        {
          type: "p",
          text: "The principle that changes systems most is **purpose limitation**: the analytics team's dream of reusing onboarding data for a new product is not an engineering decision — it is a lawful-basis decision. The architecture that survives audit records purpose at collection time and enforces reuse per purpose.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Roles decide obligations",
          text: "A processor acting beyond instructions becomes a controller in law — silently, with the whole new obligation stack landing on them. Knowing your role is not legal trivia; it is the boundary of your authority over the data.",
        },
      ],
      task: {
        prompt:
          "A vendor runs a recommendation engine for a retailer under a written contract: the retailer decides what data is collected and why; the vendor only implements the processing. Which GDPR role does the vendor occupy in this processing?",
        format: "One word — the role.",
        example: "if the role decided purposes itself you would submit controller",
      },
      answer: {
        type: "input",
        accepted: ["processor"],
        explain:
          "The vendor processes on behalf of the retailer under instructions — the processor role. The retailer determines purposes and means — it is the controller, and it is the party that must demonstrate the lawful basis. The moment the vendor decides a new use for the data, it becomes a controller for that use.",
      },
      hints: [
        "The deciding test: who determines the purposes and means of the processing?",
        "The vendor implements; the retailer decides — the vendor's role is named for what it does to the data.",
        "One word, beginning with 'p', the role that acts on another's instructions.",
      ],
      guidewalk: [
        "Apply the purpose-and-means test to each party.",
        "Identify the vendor's role.",
        "Submit the role name.",
      ],
      xp: 90,
      minutes: 20,
    },
    {
      id: "GOV-604-L2",
      idx: 2,
      title: "Classification, Lifecycle & Data States",
      brief: "Tag data, protect it by state, expire it on schedule.",
      theory: [
        {
          type: "p",
          text: "Data protection starts with knowing what you hold: **classification** (public / internal / confidential / restricted — protection requirements per class), **lifecycle** (created → used → shared → archived → destroyed), and **state** — the trio that dictates which control applies where: **at rest** (disk, database, object store), **in transit** (crossing networks), **in use** (being processed — the hard state).",
        },
        {
          type: "table",
          head: ["State", "Control class"],
          rows: [
            ["At rest", "Volume/database encryption, key management, access control"],
            ["In transit", "TLS, certificate hygiene, VPN-free mutual auth where sensible"],
            ["In use", "Confidential computing (memory encryption), access minimization, redaction"],
            ["Archived", "Cold encryption, retention timers, restorability testing"],
          ],
        },
        {
          type: "p",
          text: "Classification without **enforcement is decoration**: the working pattern is tag-at-creation (sensitivity labels), inherit-on-copy, and protect-per-label (DLP policies, encryption scopes, sharing restrictions). And every class needs a **retention period** — indefinite retention is a compliance defect, an attack surface, and a litigation liability at the same time.",
        },
        {
          type: "callout",
          tone: "info",
          title: "The state you forgot is the one that leaks",
          text: "'In use' is the modern gap: the CRM screen the third-party support contractor can see, the model that memorized the training data. Post-breach litigation increasingly asks exactly this question.",
        },
      ],
      task: {
        prompt:
          "Data classification tags a customer export as it moves through a TLS 1.3 connection from the application tier to the analytics platform. Which data state is the record in while it crosses the network?",
        format: "Two words — the state.",
        example: "if it sat on the encrypted disk you would submit at rest",
      },
      answer: {
        type: "input",
        accepted: ["in transit", "transit", "in transfer"],
        explain:
          "The record is in transit — crossing a network between systems — which is the state TLS protects (confidentiality and integrity on the wire). The moment it lands in the analytics store it is at rest; while the model reads it, it is in use.",
      },
      hints: [
        "The three states are at rest, in use, and this one — the one data occupies while crossing networks.",
        "TLS exists to protect exactly this state.",
        "Two words beginning with 'in' — the movement state.",
      ],
      guidewalk: [
        "Identify the data's situation: crossing the network.",
        "Name that state.",
        "Submit the two-word state name.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "GOV-604-L3",
      idx: 3,
      title: "Privacy by Design: Minimization & Pseudonymization",
      brief: "Build privacy into the pipeline, not the policy page.",
      theory: [
        {
          type: "p",
          text: "Privacy by design means the protections are properties of the system, not appendices: **minimization** (collect the least data that serves the purpose — every field is a liability), **pseudonymization** (replace direct identifiers with reversible tokens held separately — analysis survives, exposure shrinks), versus **anonymization** (irreversible — the bar is high, and re-identification is a research industry).",
        },
        {
          type: "table",
          head: ["Technique", "Reversible?", "What it buys"],
          rows: [
            ["Data minimization", "n/a — data never collected", "The strongest privacy control in existence"],
            ["Pseudonymization", "Yes — with the mapping held separately", "GDPR counts it as a protection; analytics keep working"],
            ["Anonymization", "No (by definition)", "Falls outside personal-data rules — if it truly holds"],
            ["Encryption at rest", "Yes — with the key", "Confidentiality against the storage-layer attacker"],
          ],
        },
        {
          type: "p",
          text: "The engineering test that separates the professionals: when a new field is proposed, the privacy engineer asks 'which purpose, whose lawful basis, and what does the product do if this field is empty?' — the field that survives that interrogation is the field that earns its storage cost.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Pseudonymized is still personal data",
          text: "If the mapping exists somewhere in your estate, the GDPR view is that the data identifies a person for YOU. It is a protection, not an exit — regulators have said so explicitly.",
        },
      ],
      task: {
        prompt:
          "To preserve analytics over user behavior without exposing raw user IDs, the team replaces each identifier with a reversible token, keeping the mapping in a separately-controlled service. Which technique is this — the GDPR-favored, distinct-from-full-anonymization one?",
        format: "One word (either accepted spelling).",
        example: "if the technique were irreversible stripping you would submit anonymization",
      },
      answer: {
        type: "input",
        accepted: ["pseudonymization", "pseudonymisation"],
        explain:
          "Pseudonymization swaps direct identifiers for reversible tokens held separately: analytics keep working, blast radius shrinks, and GDPR explicitly credits it as a protection — while still counting the result as personal data while the mapping exists.",
      },
      hints: [
        "The technique keeps a separately-controlled mapping — reversible by design, unlike full anonymization.",
        "Its name begins with the Greek-derived prefix meaning 'false name'.",
        "The longest word in the privacy engineer's toolkit — either the -ization or -isation spelling.",
      ],
      guidewalk: [
        "Classify the technique by reversibility and mapping.",
        "Match it to the table.",
        "Submit its name.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "GOV-604-L4",
      idx: 4,
      title: "Capstone: Breach Notification & DSRs",
      brief: "Make the legally-mandated machinery actually work.",
      theory: [
        {
          type: "p",
          text: "Two processes are legally mandated and operationally brutal. **Breach notification**: the GDPR requires notifying the supervisory authority within 72 hours of awareness (risk to individuals triggers data-subject notification without undue delay; 'awareness' begins when a reasonable degree of certainty exists, not at the end of the investigation). **DSRs — data subject requests**: access, rectification, erasure, portability, restriction — answered within a month, which requires knowing where every subject's data lives across every system.",
        },
        {
          type: "table",
          head: ["Mandate", "Operational prerequisite"],
          rows: [
            ["72-hour authority notification", "A rehearsed assessment pipeline: detect → scope → risk-grade → draft → file"],
            ["Undue-delay subject notification", "High-risk trigger criteria pre-written, comms templates pre-approved"],
            ["One-month DSR answers", "A data map: subject → systems → fields, kept current"],
            ["Erasure honoring", "Deletion propagation through backups, archives, analytics copies"],
            ["Portability", "Export tooling producing machine-readable, complete records"],
          ],
        },
        {
          type: "p",
          text: "The capstone truth: both processes are only as real as the **data map**. The classic breach-notification failure is a correct 72-hour filing about the wrong scope — because nobody knew the analytics cluster held a copy. The DSR failure mode is identical: erasure honored in the primary database, honored nowhere else.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "The clock starts earlier than you think",
          text: "'Awareness' is a reasonable-certainty test, not a completed forensics report. The teams that meet the deadline treat the first hours as the assessment's running clock — not the period after the investigation finishes.",
        },
      ],
      task: {
        prompt:
          "Under GDPR, once a personal-data breach is confirmed the supervisory-authority notification clock starts. Measured in hours, what is the maximum window after awareness within which the authority must be notified (absent a justified phased approach)?",
        format: "The bare integer (hours).",
        example: "if the window were three days you would submit 72",
      },
      answer: {
        type: "input",
        accepted: ["72"],
        explain:
          "72 hours from awareness — the GDPR's supervisory-authority notification window. It is deliberately shorter than the DSR month, and it is why rehearsed pipelines (detect → scope → risk-grade → file) exist: an unrehearsed organization discovers its data map only under the clock, and fails.",
      },
      hints: [
        "The window is measured in hours and equals three days.",
        "It is the number of hours in three days.",
        "A day has twenty-four hours; multiply by three.",
      ],
      guidewalk: [
        "Recall the notification window from the lesson.",
        "Convert three days to hours.",
        "Submit the integer.",
      ],
      xp: 110,
      minutes: 25,
    },
  ],
  assessment: {
    title: "GOV-604 Certification Check",
    questions: [
      { q: "The party determining purposes and means of processing is the…", options: ["processor", "controller", "data subject", "supervisory authority"] },
      { q: "Data crossing a TLS connection is…", options: ["at rest", "in use", "in transit", "archived"] },
      { q: "Replacing identifiers with reversible tokens held separately is…", options: ["anonymization", "pseudonymization", "minimization", "aggregation"] },
      { q: "GDPR breach notification to the authority is due within…", options: ["24 hours", "72 hours", "one month", "one week"] },
      { q: "Collecting the least data that serves the purpose is…", options: ["data minimization", "storage limitation", "accuracy", "fairness"] },
    ],
    answers: [
      { idx: 1, why: "The controller decides purpose and means; processors act on instruction." },
      { idx: 2, why: "The movement state — the one TLS protects." },
      { idx: 1, why: "Reversible with a separately-held mapping — GDPR-credited protection." },
      { idx: 1, why: "72 hours from awareness — a hard, running clock." },
      { idx: 0, why: "Minimization: the field that is never collected is the strongest control." },
    ],
    passScore: 4,
    xp: 150,
  },
};

const GOV_605: CourseSeed = {
  slug: "GOV-605",
  code: "GOV-605",
  title: "Security Research & Secure Engineering",
  level: "hard",
  summary:
    "The craft's leading edge: responsible disclosure mechanics, shifting security left through the SDLC, supply-chain discipline with SBOMs and signed artifacts, and measuring the program with the metrics that matter.",
  hours: 5,
  lessons: [
    {
      id: "GOV-605-L1",
      idx: 1,
      title: "The Research Lifecycle & Coordinated Disclosure",
      brief: "Report findings the way professionals do.",
      theory: [
        {
          type: "p",
          text: "Security research is a discipline with an ethics envelope: hypothesis → authorized experimentation → write-up → **coordinated disclosure**. The researcher reports privately, the vendor patches, and publication follows on an agreed date — the standard window is 90 days, with extensions for good-faith complexity, and immediate (0-day) publication for actively-exploited or abandoned products.",
        },
        {
          type: "table",
          head: ["Disclosure posture", "When appropriate"],
          rows: [
            ["Coordinated (90-day default)", "Standard vendor, acting in good faith"],
            ["Extension", "Patch in final QA, remediation is genuinely complex"],
            ["Immediate publication", "Active exploitation in the wild"],
            ["No publication", "Paid embargo, or critical infrastructure sensitivity"],
            ["Full-disclosure dump", "Vendor stonewalls or abandons the product"],
          ],
        },
        {
          type: "p",
          text: "The CVE process is the numbering bureaucracy: a **CNA** (CVE Numbering Authority) assigns the identifier, the description is standardized, and references carry the advisories. Bug bounties — WEB-406 territory — are coordinated disclosure with a payment attached, and the same rules of engagement apply: private report, agreed window, no publication before the fix unless exploitation forces it.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Disclosure is a legal boundary",
          text: "A 0-day dropped publicly without coordination is free ammunition for every criminal with a scanner. Ethics aside, several jurisdictions have tested whether uncoordinated publication creates liability — coordinated disclosure exists to keep research protected speech, not negligent arms dealing.",
        },
      ],
      task: {
        prompt:
          "You report a critical vulnerability to a responsive vendor on March 1. Per the standard coordinated-disclosure convention, what is the default publication window in DAYS after the report date?",
        format: "The bare integer (days).",
        example: "if the window were half a year you would submit 180",
      },
      answer: {
        type: "input",
        accepted: ["90"],
        explain:
          "90 days — the conventional coordinated-disclosure window popularized by Project Zero: enough time for a serious fix, short enough to keep vendors honest. Extensions exist for good-faith complexity; active exploitation collapses the window to immediate.",
      },
      hints: [
        "The convention is measured in days and equals a quarter of a year.",
        "It is the number of days in three months — the same as a corporate quarter.",
        "Multiply nine by ten to get it.",
      ],
      guidewalk: [
        "Recall the standard window from the disclosure table.",
        "Convert a quarter year to days.",
        "Submit the integer.",
      ],
      xp: 110,
      minutes: 20,
    },
    {
      id: "GOV-605-L2",
      idx: 2,
      title: "Secure SDLC: Shift Left",
      brief: "Place security checks at the earliest phase they can act.",
      theory: [
        {
          type: "p",
          text: "The cost of fixing a flaw grows roughly an order of magnitude per phase it survives: requirements → design → code → test → production. **Shift left** means moving each check to the earliest phase where it can act: threat modeling at design, code review and **SAST** (static analysis of source) at commit, **SCA** (software composition analysis of dependencies) at build, **DAST** (dynamic testing of the running app) in CI, and runtime protection in production.",
        },
        {
          type: "table",
          head: ["Control class", "Runs at", "Catches"],
          rows: [
            ["Threat modeling", "Design", "Architecture flaws before code exists"],
            ["Code review + SAST", "Commit/PR", "Injection sinks, unsafe constructs, secrets"],
            ["SCA", "Build", "Vulnerable dependencies, license risk"],
            ["DAST", "CI / staging", "Runtime behavior, config exposure"],
            ["IAST + RASP", "Test / production", "In-context flows, active protection"],
          ],
        },
        {
          type: "p",
          text: "The failure pattern to avoid: tooling without ownership. A SAST gate nobody triages becomes a noise generator that developers route around (the '-w false' economy). The working pattern is small, blocking, high-signal rules — the same high-signal-first discipline as detection engineering.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Design-phase fixes are free",
          text: "The cheapest vulnerability you will ever fix is one found in a meeting — an authZ check drawn on the whiteboard before a line of code. That is the whole argument for threat modeling at design time.",
        },
      ],
      task: {
        prompt:
          "Your pipeline needs the tool class that analyzes SOURCE CODE for unsafe constructs and injection sinks at commit time — before the application ever runs. Which tool class is it (its four-letter acronym)?",
        format: "The four-letter acronym.",
        example: "if the class tested the running app you would submit dast",
      },
      answer: {
        type: "input",
        accepted: ["sast", "static application security testing"],
        explain:
          "SAST — static application security testing — analyzes source (and bytecode) for vulnerable patterns without executing it, which is exactly what makes it a commit-time gate. DAST probes the running application; SCA audits the dependency tree — different phases, different targets.",
      },
      hints: [
        "It is the static (source-analyzing) counterpart to dynamic testing.",
        "The four-letter acronym contrasts with DAST — static rather than dynamic analysis.",
        "Four letters, starting with 's', the second letter is 'a'.",
      ],
      guidewalk: [
        "Identify the commit-time, source-analyzing control class.",
        "Recall its acronym.",
        "Submit the acronym.",
      ],
      xp: 120,
      minutes: 25,
    },
    {
      id: "GOV-605-L3",
      idx: 3,
      title: "Supply Chain Discipline: SBOMs & Signed Artifacts",
      brief: "Know what you ship and what you run.",
      theory: [
        {
          type: "p",
          text: "Modern software is assembled from dependencies, and the supply chain attack class targets the assembly: typosquatting, dependency confusion (CLD-404 covered the mechanics), compromised maintainers, and build infrastructure. The countermeasure stack: **SBOM** — a machine-readable inventory of every component and dependency in a shipped artifact — plus version pinning/lockfiles, artifact signing, and build provenance attestation.",
        },
        {
          type: "table",
          head: ["Practice", "Answers the question…"],
          rows: [
            ["SBOM (CycloneDX / SPDX formats)", "What exactly is in this build?"],
            ["Pinned versions + lockfiles", "Are we running what we reviewed?"],
            ["Artifact signing + provenance attestation", "Was this built by our pipeline, from our sources?"],
            ["Private-registry mirroring + proxying", "Did the resolution come from where we think?"],
            ["Vendor isolation (scope-only channels)", "Do maintainers other than us control our builds?"],
          ],
        },
        {
          type: "p",
          text: "The SBOM's operational payoff arrives when the next log4j-class advisory lands: the question 'where do we run vulnerable component X, and which of those are internet-facing?' takes minutes against an SBOM corpus and weeks against memory. The same inventory discipline the defensive path teaches for hosts (DEF-505), applied to software you build.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Inventory is the recovery multiplier",
          text: "Incident speed in supply-chain events is dominated by one variable: how quickly you can answer 'where does component X run in our estate?' The SBOM is the pre-computed answer.",
        },
      ],
      task: {
        prompt:
          "The client's builds must carry a machine-readable inventory of every component and dependency they contain — in CycloneDX or SPDX format — so the next advisory can be answered in minutes. What is this artifact's four-letter acronym?",
        format: "The four-letter acronym (or its full name).",
        example: "if the artifact were the deployment manifest you would submit manifest",
      },
      answer: {
        type: "input",
        accepted: ["sbom", "software bill of materials"],
        explain:
          "The SBOM — software bill of materials — inventories every component in a build, machine-readably. Advisory response ('where do we run X?') collapses from weeks of archaeology to a query over the SBOM corpus.",
      },
      hints: [
        "The artifact inventories every component and dependency inside a shipped build.",
        "The acronym rhymes with 'bomb' and expands to a phrase about a bill of software components.",
        "Four letters starting with 's' — expand it from 'software' plus 'bill' plus 'materials'.",
      ],
      guidewalk: [
        "Identify the component-inventory artifact.",
        "Recall its acronym.",
        "Submit it.",
      ],
      xp: 120,
      minutes: 25,
    },
    {
      id: "GOV-605-L4",
      idx: 4,
      title: "Capstone: Measuring the Program",
      brief: "Report the metrics that drive decisions.",
      theory: [
        {
          type: "p",
          text: "Programs improve what they measure, and security metrics come in two honest classes: **capability metrics** (coverage — patch compliance %, MFA enrollment, assets under telemetry, rules in CI gates) and **outcome metrics** (MTTD, MTTR, incidents by class, false-positive rate). Vanity metrics — 'alerts processed', 'scans run' — measure activity, not defense.",
        },
        {
          type: "table",
          head: ["Metric", "Class", "What it honestly tells you"],
          rows: [
            ["MTTD", "Outcome", "How long adversaries dwell before detection"],
            ["MTTR", "Outcome", "How long they act after detection"],
            ["Patch compliance within SLA", "Capability", "Hygiene enforcement discipline"],
            ["Detection-rule coverage vs. ATT&CK", "Capability", "Where the telemetry gaps live"],
            ["False-positive rate", "Quality", "Whether the queue is drowning your analysts"],
            ["Alerts processed", "Vanity", "Nothing defensible"],
          ],
        },
        {
          type: "p",
          text: "The executive-reporting pattern that works: one page, outcome metrics trended over time, with the control investments that moved them. It is the GOV-602 arithmetic married to the CLD-405 baseline discipline — numbers that answered 'so what' before the meeting was scheduled.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Measure what the adversary experiences",
          text: "MTTD and MTTR are the two numbers your adversary personally feels. Every other metric is an argument about whether those two can be trusted.",
        },
      ],
      task: {
        prompt:
          "The board asks for the metric that captures how long an adversary operates before detection — the span from compromise to detection, abbreviated. Which metric do you report (its four-letter abbreviation)?",
        format: "The four-letter abbreviation.",
        example: "if the metric measured response speed you would submit mttr",
      },
      answer: {
        type: "input",
        accepted: ["mttd", "mean time to detect"],
        explain:
          "MTTD — mean time to detect — measures compromise-to-detection dwell time; its twin MTTR measures detection-to-containment. Together they are the two numbers that describe the adversary's actual experience of your program.",
      },
      hints: [
        "The metric spans from compromise to detection — the dwell-time measure.",
        "Its abbreviation ends with a 'd' for detect, and pairs with the response-speed metric that ends in 'r'.",
        "Four letters — the abbreviation of the dwell-time measure's full name.",
      ],
      guidewalk: [
        "Identify the dwell-time metric.",
        "Recall its abbreviation.",
        "Submit it.",
      ],
      xp: 130,
      minutes: 25,
    },
  ],
  assessment: {
    title: "GOV-605 Certification Check",
    questions: [
      { q: "The standard coordinated-disclosure window is…", options: ["30 days", "90 days", "one year", "one week"] },
      { q: "Source-code analysis at commit time is…", options: ["DAST", "SAST", "SCA", "RASP"] },
      { q: "The machine-readable component inventory of a build is the…", options: ["SBOM", "CI log", "manifest of containers only", "lockfile"] },
      { q: "Compromise-to-detection dwell time is measured by…", options: ["MTTR", "MTTD", "SLA %", "uptime"] },
      { q: "'Alerts processed' is a…", options: ["capability metric", "outcome metric", "vanity metric", "risk metric"] },
    ],
    answers: [
      { idx: 1, why: "90 days by convention — extensions for good faith, immediate if exploited." },
      { idx: 1, why: "SAST analyzes source without executing it — a commit-time gate." },
      { idx: 0, why: "The SBOM inventories every component, machine-readably." },
      { idx: 1, why: "MTTD: the adversary's dwell time before detection." },
      { idx: 2, why: "Activity, not defense — the classic vanity trap." },
    ],
    passScore: 4,
    xp: 150,
  },
};

export const GOV_COURSES_B: CourseSeed[] = [GOV_604, GOV_605];
