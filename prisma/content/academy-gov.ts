import type { CourseSeed } from "./types";

/** Security-leadership path (Part A): architecture & zero trust, threat modeling & risk, GRC & audit. */

const GOV_601: CourseSeed = {
  slug: "GOV-601",
  code: "GOV-601",
  title: "Security Architecture & Zero Trust",
  level: "medium",
  summary:
    "Design security instead of patching it: layered architectures, the zero-trust tenets that replace implicit network trust, micro-segmentation for east-west control, and the modern access perimeter for hybrid estates.",
  hours: 5,
  lessons: [
    {
      id: "GOV-601-L1",
      idx: 1,
      title: "The Architect's Job: Requirements → Controls → Assurance",
      brief: "Think in layers and views before buying anything.",
      theory: [
        {
          type: "p",
          text: "Security architecture translates business requirements into control placement. Its core patterns: **defense in depth** (layered controls so one failure is survivable), **least privilege** (default-deny scopes), **separation of duties** (no single point of human trust), and **fail-safe defaults** (denial, not exposure, when something breaks).",
        },
        {
          type: "table",
          head: ["Defense-in-depth layer", "Control class examples"],
          rows: [
            ["External boundary", "Perimeter filtering, DMZ placement"],
            ["Network", "Segmentation, east-west inspection"],
            ["Endpoint", "Hardening baselines, EDR, application control"],
            ["Application", "Secure SDLC, authZ enforced in code"],
            ["Data", "Classification, encryption at rest and in transit, DLP"],
          ],
        },
        {
          type: "p",
          text: "The architect's deliverable is the **view**: context (what the business needs), logical (which controls where), and physical (which products implement them). Most failed 'security projects' are physical views adopted without a logical one — products bought before the design exists.",
        },
        {
          type: "callout",
          tone: "info",
          title: "A layer is not a product",
          text: "Buying an appliance does not create a layer; placing a control class at the right boundary does. The audit question is always 'what failure does this layer catch when the one above it fails?'",
        },
      ],
      task: {
        prompt:
          "Review the defense-in-depth stack taught in this lesson — external boundary, network, endpoint, application, and the data itself. How many distinct layers does the classic model in this table contain?",
        format: "A single integer.",
        example: "if the stack had seven layers you would submit 7",
      },
      answer: {
        type: "input",
        accepted: ["5"],
        explain:
          "The classic stack in the table runs five layers deep: external boundary, network, endpoint, application, data. The count matters because every layer must justify what failure ABOVE it survives through THIS one — a five-layer answer to that question set.",
      },
      hints: [
        "Count the rows in the defense-in-depth table.",
        "The stack runs from the external boundary inward to the data itself.",
        "The number of rows in the table is the answer.",
      ],
      guidewalk: [
        "Open the defense-in-depth table.",
        "Count its rows (layers).",
        "Submit the count.",
      ],
      xp: 90,
      minutes: 20,
    },
    {
      id: "GOV-601-L2",
      idx: 2,
      title: "Zero Trust Principles: Never Trust, Always Verify",
      brief: "Apply the NIST tenets that retire implicit network trust.",
      theory: [
        {
          type: "p",
          text: "The legacy model granted trust by **network location** — inside the VPN meant trusted. Zero trust removes that assumption: every request is authenticated, authorized, and encrypted **per session**, regardless of network position. NIST SP 800-207 formalizes the tenets: no implicit trust based on location; per-session least-privilege access; dynamic policy using identity, asset state and behavior.",
        },
        {
          type: "table",
          head: ["Zero-trust pillar", "Question it governs"],
          rows: [
            ["Identity", "Who is this, really — and how strongly proven?"],
            ["Device", "Is this endpoint known, managed, healthy?"],
            ["Network", "Is the segment inspected and encrypted?"],
            ["Application/workload", "Which app, which API, which scope?"],
            ["Data", "What classification, what protection?"],
          ],
        },
        {
          type: "p",
          text: "The enforcement anatomy: a **policy engine** evaluates each request (identity + device + context against policy) and a component sitting **on the request path** either enforces the engine's verdict or routes the request nowhere. That gatekeeper component is the architecture's keystone — every zero-trust deployment draws it explicitly.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Zero trust is a journey with an ROI cliff",
          text: "Full maturity takes years; the value curve is early — protecting crown-jeward apps with per-session verification first beats a five-year 'network project' that delivers nothing until the end.",
        },
      ],
      task: {
        prompt:
          "In the zero-trust enforcement anatomy, which component sits in the path of every request — the one that consults the policy engine and physically blocks or admits each session? Give its standard acronym.",
        format: "The three-letter acronym (or its full name).",
        example: "if the component were the policy engine itself you would submit policy engine",
      },
      answer: {
        type: "input",
        accepted: ["pep", "policy enforcement point"],
        explain:
          "The Policy Enforcement Point (PEP) is the gatekeeper on every request path — gateway, proxy, or agent — that applies the policy engine's per-session verdict. The engine decides; the PEP enforces; drawing the PEP is drawing the architecture.",
      },
      hints: [
        "The acronym names both roles: a 'point' in the request path that 'enforces' the engine's decision.",
        "It is the component that physically blocks or admits each session — the gatekeeper.",
        "Three letters, starting with 'p', ending with 'p'.",
      ],
      guidewalk: [
        "Recall the enforcement anatomy: engine decides, something enforces on the path.",
        "Name the enforcing component.",
        "Submit its acronym.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "GOV-601-L3",
      idx: 3,
      title: "Micro-Segmentation & East-West Control",
      brief: "Cut the flat network into cells that cannot hurt each other.",
      theory: [
        {
          type: "p",
          text: "Classic data centers trusted the interior: once inside the perimeter, workloads talked freely — which is why one compromised host becomes an outbreak. The failure is directional: most defensive investment points **north-south** (in and out), while attacker movement is **east-west** (host to host).",
        },
        {
          type: "table",
          head: ["Approach", "East-west effect", "Cost"],
          rows: [
            ["Flat internal network", "Full lateral freedom", "Zero"],
            ["VLAN / zone segmentation", "Coarse isolation by subnet", "Cheap, static"],
            ["Micro-segmentation (identity/ workload based)", "Per-workload policy; smallest possible blast radius", "Policy design effort"],
            ["Application-aware enforcement", "Only documented flows pass", "Requires dependency mapping"],
          ],
        },
        {
          type: "p",
          text: "The prerequisite is a **dependency map**: you cannot write allow-lists between workloads until you know which pairs actually talk. The project sequence is always map → observe → draft policy in audit mode → enforce — an identical loop to the AppLocker staging discipline from FND-105.",
        },
        {
          type: "callout",
          tone: "info",
          title: "The ransomware dividend",
          text: "Ransomware's business model is east-west reach: one phishing box encrypting a flat /16 is the product. Micro-segmented estates turn outbreaks into incidents — the architecture, not the antivirus, sets that ceiling.",
        },
      ],
      task: {
        prompt:
          "The CISO wants to cap lateral movement so a single compromised workload can only reach its documented peers. Which architecture pattern — dividing the internal network into small, identity-based policy cells — is the direct answer?",
        format: "The pattern name (hyphenated or one word).",
        example: "if the pattern were coarse subnets you would submit vlan segmentation",
      },
      answer: {
        type: "input",
        accepted: ["micro-segmentation", "microsegmentation"],
        explain:
          "Micro-segmentation enforces per-workload policy so the smallest possible blast radius is one workload and its documented peers. It is the architectural answer to east-west movement — the movement direction attackers actually use.",
      },
      hints: [
        "The pattern limits blast radius by cutting the internal network into small enclaves.",
        "It is the opposite of a flat interior — dividing the east-west traffic plane into cells.",
        "Join 'micro' and 'segmentation' — with or without the hyphen.",
      ],
      guidewalk: [
        "Identify the east-west control pattern from the table.",
        "Note its identity-based policy cells.",
        "Submit the pattern name.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "GOV-601-L4",
      idx: 4,
      title: "Capstone: Designing the Modern Access Perimeter",
      brief: "Replace VPN implicit trust with per-session access.",
      theory: [
        {
          type: "p",
          text: "The remote-access perimeter is being rebuilt: **SASE** (converged networking + security delivered as a service) and its security subset **SSE** (secure web gateway, CASB, ZTNA). The model's core shift: from network-level admission (VPN = you're on the network, go anywhere) to per-application, per-session authorization.",
        },
        {
          type: "table",
          head: ["Model", "Access decision", "Failure mode"],
          rows: [
            ["Legacy VPN", "Network admission once", "Compromised client inherits the network"],
            ["ZTNA broker", "Per-app, per-session, identity + device health", "One app exposure, not network exposure"],
            ["SSE / SASE suite", "Web, cloud, private app access policy in one plane", "Policy sprawl if governance lags"],
          ],
        },
        {
          type: "p",
          text: "The design conversation is a translation of zero-trust tenets into purchasing: identity provider strength, device posture signals, the broker's policy engine, and — the part that keeps architects honest — the telemetry to audit every per-session decision after the fact.",
        },
        {
          type: "callout",
          tone: "info",
          title: "The VPN sunset is a governance milestone",
          text: "Retiring implicit network admission is one of the few security changes the business visibly feels (usually positively). Staged per-app rollout with a legacy tunnel alongside is the pattern that survives contact with reality.",
        },
      ],
      task: {
        prompt:
          "The client wants to retire VPN-style implicit network admission: users should reach each private application through per-session, identity-and-device-verified authorization with no network-level trust. Which access model (its four-letter acronym) is the direct answer?",
        format: "The four-letter acronym (or its full name).",
        example: "if the model were the converged suite you would submit sase",
      },
      answer: {
        type: "input",
        accepted: ["ztna", "zero trust network access", "zero trust network access (ztna)"],
        explain:
          "Zero Trust Network Access brokers per-application sessions with identity, device-posture and per-session authorization — never granting network-level trust. ZTNA is the access model; SASE is the broader converged suite that contains it.",
      },
      hints: [
        "The model's name is the zero-trust philosophy applied specifically to network access — a three-word phrase.",
        "Its four-letter acronym appears in the capstone table's middle row.",
        "Four letters, starting with 'z' — the access model, not the converged suite (that one starts with 's').",
      ],
      guidewalk: [
        "Locate the per-app, per-session access model in the table.",
        "Note its acronym.",
        "Submit the acronym or full name.",
      ],
      xp: 120,
      minutes: 30,
    },
  ],
  assessment: {
    title: "GOV-601 Certification Check",
    questions: [
      { q: "Defense in depth exists so that…", options: ["one control never fails", "a single control failure is survivable", "vendors sell more", "compliance is automatic"] },
      { q: "Zero trust removes trust based on…", options: ["job title", "network location", "seniority", "asset price"] },
      { q: "The component enforcing per-request policy verdicts is the…", options: ["policy engine", "PEP (policy enforcement point)", "SIEM", "IdP"] },
      { q: "Micro-segmentation primarily caps…", options: ["north-south traffic", "east-west (lateral) movement", "email volume", "cloud spend"] },
      { q: "ZTNA differs from VPN because it grants…", options: ["network admission once", "per-application, per-session access", "anonymous access", "admin by default"] },
    ],
    answers: [
      { idx: 1, why: "Layers exist to catch the failure above them." },
      { idx: 1, why: "Location implies nothing — every session is verified." },
      { idx: 1, why: "The engine decides; the PEP enforces on the path." },
      { idx: 1, why: "Lateral movement is the east-west plane." },
      { idx: 1, why: "No network-level trust — per-app sessions only." },
    ],
    passScore: 4,
    xp: 150,
  },
};

const GOV_602: CourseSeed = {
  slug: "GOV-602",
  code: "GOV-602",
  title: "Threat Modeling & Risk Management",
  level: "medium",
  summary:
    "The discipline that finds flaws on paper, before code: STRIDE classification, data-flow diagrams with trust boundaries, the risk register with its four treatments, and the quantitative arithmetic executives actually fund.",
  hours: 4,
  lessons: [
    {
      id: "GOV-602-L1",
      idx: 1,
      title: "The Four Questions & STRIDE",
      brief: "Run the canonical threat-modeling loop and classify threats.",
      theory: [
        {
          type: "p",
          text: "Threat modeling answers four questions in order: **what are we building** (data-flow diagrams), **what can go wrong** (threat enumeration — STRIDE), **what are we doing about it** (mitigations mapped to threats), and **did we do a good job** (validation, coverage review). The questions discipline the scope: modeling what you haven't drawn is guessing.",
        },
        {
          type: "table",
          head: ["STRIDE class", "Property violated", "Question it asks"],
          rows: [
            ["Spoofing", "Authenticity", "Can someone claim to be someone else?"],
            ["Tampering", "Integrity", "Can data or code be modified in flight or at rest?"],
            ["Repudiation", "Non-repudiation", "Can actors deny their actions?"],
            ["Information disclosure", "Confidentiality", "Can data leak to unauthorized eyes?"],
            ["Denial of service", "Availability", "Can the function be taken away?"],
            ["Elevation of privilege", "Authorization", "Can someone gain rights they shouldn't have?"],
          ],
        },
        {
          type: "p",
          text: "STRIDE-per-element is the working technique: each DFD element type has a characteristic subset of threats (external interactors lean spoofing/repudiation; data stores lean tampering/disclosure; data flows lean tampering/disclosure/DoS). It turns 'what can go wrong' into a checklist instead of a brainstorm.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Threat modeling is a habit, not a meeting",
          text: "The best programs model at design time (cheapest fixes), at change time (what did this feature introduce?), and after incidents (what did we miss?).",
        },
      ],
      task: {
        prompt:
          "During threat modeling of an API, the team flags that an attacker could modify order amounts while the request travels between services. Which STRIDE class does this threat fall under?",
        format: "The STRIDE class (one word).",
        example: "if the threat were identity theft you would submit spoofing",
      },
      answer: {
        type: "input",
        accepted: ["tampering"],
        explain:
          "Unauthorized modification of data in transit violates integrity — the STRIDE class called Tampering. The counterpart for data at rest in a store is the same class; the fix family is integrity protections (signatures, MACs, TLS).",
      },
      hints: [
        "Match the threat to the property it violates — unauthorized modification violates integrity.",
        "In the STRIDE acronym's six classes, this one is the T.",
        "One word — the class whose name comes from 'tamper'.",
      ],
      guidewalk: [
        "Identify which security property modification-of-data violates.",
        "Find the STRIDE class that owns that property.",
        "Submit the class name.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "GOV-602-L2",
      idx: 2,
      title: "DFDs, Trust Boundaries & Attack Trees",
      brief: "Draw the system before judging it.",
      theory: [
        {
          type: "p",
          text: "A **data-flow diagram** is the modeling canvas: processes (transform data), **data stores** (persist data), data flows (move data), and external interactors (people/systems outside your control). The security-relevant act is drawing **trust boundaries** — the lines across which data moves between components with different privilege or ownership. Every boundary crossing is a place where validation, authentication, and authorization must be designed.",
        },
        {
          type: "table",
          head: ["DFD element", "Strikes fear because…", "STRIDE lean"],
          rows: [
            ["Data store", "It remembers everything, often weakly guarded", "Tampering, disclosure"],
            ["Data flow crossing a boundary", "It travels where you control neither end", "Tampering, disclosure, DoS"],
            ["Process with elevated privilege", "It's powerful and complex", "Elevation of privilege"],
            ["External interactor", "It can be anyone, including adversaries", "Spoofing, repudiation"],
          ],
        },
        {
          type: "p",
          text: "Attack trees complement DFDs from the adversary's side: root goal at the top, decomposed into sub-goals and preconditions. Their product is a ranked list of the cheapest paths to the crown — which doubles as the prioritization argument for the mitigations you propose.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Boundaries are where money goes",
          text: "The count of trust-boundary crossings in a design predicts its defensive workload almost linearly. Fewer crossings — fewer authentication/validation decisions — simpler security.",
        },
      ],
      task: {
        prompt:
          "In the DFD for a payments service you must mark the element that persists data — the one symbol that a database, a message queue, and a file share all map to. What is this DFD element type's standard two-word name?",
        format: "Two words (the DFD element type).",
        example: "if the element transformed data you would submit process",
      },
      answer: {
        type: "input",
        accepted: ["data store", "datastore", "data stores"],
        explain:
          "The data store is the persisting element — where data rests between flows. Its characteristic STRIDE lean is tampering and disclosure, which is why stores get integrity controls and encryption-first treatment in reviews.",
      },
      hints: [
        "In a data-flow diagram, which element holds data at rest rather than moving or processing it?",
        "It is the two-word name — the symbol that databases, file systems, and queues map to.",
        "Not the process (which transforms) and not the flow (which moves): the persisting element.",
      ],
      guidewalk: [
        "Recall the four DFD element types.",
        "Identify the persisting one.",
        "Submit its two-word name.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "GOV-602-L3",
      idx: 3,
      title: "The Risk Register & the Four Treatments",
      brief: "Own every risk with a named treatment and a named owner.",
      theory: [
        {
          type: "p",
          text: "The risk register is the running ledger: each risk with its **likelihood**, **impact**, and **treatment** — one of exactly four verbs. **Mitigate** (reduce likelihood or impact — controls), **transfer** (move financial exposure to a third party — insurance, contracts), **accept** (documented residual risk with an accountable owner), **avoid** (stop the activity that creates the risk).",
        },
        {
          type: "table",
          head: ["Treatment", "Who ends up carrying the risk"],
          rows: [
            ["Mitigate", "You — but less of it"],
            ["Transfer", "A third party (insurer, vendor, contract counterparty)"],
            ["Accept", "You — knowingly, documented, owned"],
            ["Avoid", "Nobody — the activity stops"],
          ],
        },
        {
          type: "p",
          text: "The register's discipline is completeness: every identified risk has a treatment, every treatment has an owner and a review date, and accepted risks reappear on a schedule. A register of unowned risks is a wish list; a register of untreated, unaccepted risks is a foreshadowing of an incident report.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "'We'll monitor it' is not a treatment",
          text: "Monitoring is detection — a mitigation of dwell time, not a treatment of the risk itself. Register reviews exist to catch exactly this dodge.",
        },
      ],
      task: {
        prompt:
          "The company purchases cyber insurance covering data-breach costs, moving the financial exposure to the insurer while the operational impact remains theirs. Which of the four classic treatments is this?",
        format: "One word — the treatment.",
        example: "if controls reduced the likelihood you would submit mitigate",
      },
      answer: {
        type: "input",
        accepted: ["transfer", "transference"],
        explain:
          "Insurance transfers financial exposure to a third party — the 'transfer' treatment. Note the boundary: operational and reputational impact typically stay with you, which is why insurers now demand controls (subrogation of negligence) — transfer as a treatment still requires mitigation.",
      },
      hints: [
        "Match the action to the stakeholder who ends up carrying the financial exposure.",
        "The four verbs are mitigate, move-it-to-a-third-party, accept, avoid — this one is the second.",
        "Begins with 't' and is not 'treat' — the one that moves the exposure elsewhere.",
      ],
      guidewalk: [
        "Recall the four treatments.",
        "Identify who carries the risk in the scenario.",
        "Submit the matching treatment verb.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "GOV-602-L4",
      idx: 4,
      title: "Capstone: Quantitative Risk Arithmetic",
      brief: "Compute the numbers executives fund.",
      theory: [
        {
          type: "p",
          text: "Quantitative risk (FAIR and its arithmetic) wins budget because it speaks the language the board already uses for every other risk. The core vocabulary: **SLE** (single-loss expectancy — cost of one occurrence), **ARO** (annualized rate of occurrence — expected events per year), and their product the **ALE** (annualized loss expectancy — the expected yearly cost of the risk).",
        },
        {
          type: "table",
          head: ["Quantity", "Definition"],
          rows: [
            ["SLE", "Cost of a single occurrence — in dollars"],
            ["ARO", "Expected occurrences per year (a probability)"],
            ["ALE", "SLE × ARO — the risk's expected annual cost"],
            ["Control value", "ALE before control − ALE after control (minus the control's cost)"],
          ],
        },
        {
          type: "p",
          text: "Control investment becomes arithmetic: a control costing $100k that halves the ALE of a $500k risk pays for itself in the first year; one costing $600k does not. The honesty requirement: SLE estimates need sourcing (incident history, industry loss data) — a number without provenance is a wish, and boards have learned to ask.",
        },
        {
          type: "callout",
          tone: "info",
          title: "A number you can defend beats a color-coded heat map",
          text: "Heat maps invite debate about colors; arithmetic invites debate about inputs — which is the productive argument. Move the argument to the inputs and the decision follows.",
        },
      ],
      task: {
        prompt:
          "A data-breach scenario's single-loss expectancy is $2,000,000 and its annualized rate of occurrence is 0.25 (expected once per four years). Compute the annualized loss expectancy, in dollars, that this risk presents.",
        format: "The bare number (dollars).",
        example: "if SLE were $1M and ARO 0.5 you would submit 500000",
      },
      answer: {
        type: "input",
        accepted: ["500000", "500,000", "$500000"],
        explain:
          "ALE = SLE × ARO = 2,000,000 × 0.25 = 500,000 — half a million dollars per year of expected loss. That number, not a color, is what a control's price is compared against.",
      },
      hints: [
        "The annualized quantity is the single-loss figure multiplied by the annualized rate.",
        "Multiply two million by one quarter.",
        "The product is half a million — submit the figure without separators.",
      ],
      guidewalk: [
        "Recall the ALE formula.",
        "Multiply SLE by ARO.",
        "Submit the product in dollars.",
      ],
      xp: 120,
      minutes: 25,
    },
  ],
  assessment: {
    title: "GOV-602 Certification Check",
    questions: [
      { q: "The four threat-modeling questions begin with…", options: ["what are we building", "which vendor", "who pays", "when is the audit"] },
      { q: "Modifying data in transit is which STRIDE class?", options: ["Spoofing", "Tampering", "Repudiation", "Disclosure"] },
      { q: "The persisting element in a DFD is the…", options: ["process", "data flow", "data store", "external interactor"] },
      { q: "Cyber insurance is which treatment?", options: ["Mitigate", "Transfer", "Accept", "Avoid"] },
      { q: "SLE $2M × ARO 0.25 gives an ALE of…", options: ["$50,000", "$500,000", "$2,000,000", "$8,000,000"] },
    ],
    answers: [
      { idx: 0, why: "Draw the system before judging it — then 'what can go wrong'." },
      { idx: 1, why: "Unauthorized modification violates integrity — Tampering." },
      { idx: 2, why: "Data stores persist; flows move; processes transform." },
      { idx: 1, why: "Financial exposure moves to the insurer." },
      { idx: 1, why: "2,000,000 × 0.25 = 500,000." },
    ],
    passScore: 4,
    xp: 150,
  },
};

const GOV_603: CourseSeed = {
  slug: "GOV-603",
  code: "GOV-603",
  title: "GRC: Governance, Audit & Compliance",
  level: "easy",
  summary:
    "The paperwork that security runs on: the policy hierarchy, the major frameworks and when each applies, how auditors think and what evidence satisfies them, and the gap-assessment method that turns requirements into a remediation backlog.",
  hours: 4,
  lessons: [
    {
      id: "GOV-603-L1",
      idx: 1,
      title: "The Governance Stack: Policy → Standard → Procedure",
      brief: "Know which document answers which question.",
      theory: [
        {
          type: "p",
          text: "Security documentation is a strict hierarchy. **Policies** state what must be true (management intent — short, stable, board-approved). **Standards** state mandatory specifics (which algorithms, password verifiers, retention periods). **Procedures** state how to do the work (step sequences). **Guidelines** advise without mandating. Mixing layers is how organizations produce policies nobody follows and procedures nobody approves.",
        },
        {
          type: "table",
          head: ["Document", "Answers", "Changes…", "Approved by"],
          rows: [
            ["Policy", "What must be true? Why?", "Rarely (years)", "Board / execs"],
            ["Standard", "Which specific requirements?", "Annually", "CISO / governance"],
            ["Procedure", "How exactly, step by step?", "As needed", "Process owner"],
            ["Guideline", "What's recommended?", "Any time", "Anyone credible"],
          ],
        },
        {
          type: "p",
          text: "The audit relevance: auditors test against the hierarchy itself. If a procedure contradicts its standard, or practice contradicts policy, that's a finding of the most serious class — not because the content is wrong, but because the organization demonstrably does not know which document governs it.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Policy bloat is a real failure",
          text: "A 90-page 'policy' is usually a standards document with delusions. Write policy in a page, standards to be specific, procedures to be followed — the three-layer test keeps the stack honest.",
        },
      ],
      task: {
        prompt:
          "Reviewing a client's documentation, you find a one-page document stating that 'access to production data must be restricted to authorized personnel on a least-privilege basis' — no specifics, no steps. Which layer of the governance stack does this document belong to?",
        format: "One word — the layer.",
        example: "if it gave exact encryption algorithms you would submit standard",
      },
      answer: {
        type: "input",
        accepted: ["policy"],
        explain:
          "It states intent — WHAT must be true — with no mandatory specifics (standards' job) and no steps (procedures' job). That is a policy: short, stable, and owned by management rather than process owners.",
      },
      hints: [
        "Ask what the document states: intent, specifics, or steps.",
        "'Must be restricted' is a statement of intent — the top layer of the stack.",
        "One word — the layer a board approves, before any specifics or steps exist.",
      ],
      guidewalk: [
        "Classify the document's content: intent vs specifics vs steps.",
        "Match it to the stack's layers.",
        "Submit the layer name.",
      ],
      xp: 90,
      minutes: 20,
    },
    {
      id: "GOV-603-L2",
      idx: 2,
      title: "Frameworks & Regimes: ISO, SOC 2, PCI DSS, NIST CSF",
      brief: "Match obligations to their frameworks.",
      theory: [
        {
          type: "p",
          text: "The regimes you will actually meet: **ISO/IEC 27001** (certifiable ISMS standard — organizational, systematic), **SOC 2** (attestation over Trust Services Criteria — security, availability, confidentiality, processing integrity, privacy), **PCI DSS** (mandatory for storing/processing card data), **NIST CSF** (functions: identify, protect, detect, respond, recover — a model, not a certificate), plus law-driven regimes (HIPAA for health data, GDPR for EU personal data).",
        },
        {
          type: "table",
          head: ["Trigger", "Regime that applies"],
          rows: [
            ["You store cardholder data", "PCI DSS"],
            ["US enterprise SaaS client demands assurance", "SOC 2 report"],
            ["Client/certification requires a formal ISMS", "ISO 27001"],
            ["US health data", "HIPAA"],
            ["EU personal data", "GDPR (GOV-604 covers it in depth)"],
          ],
        },
        {
          type: "p",
          text: "The professional skill is trigger-mapping: 'we took card payments' → PCI DSS applies with its specific requirements (segmentation, key management, quarterly scans); 'our enterprise buyers demand assurance' → SOC 2 Type II over the relevant criteria. Certifications differ in kind: ISO 27001 is certified by an accredited body; SOC 2 is an attestation by a CPA firm; NIST CSF is self-assessed maturity.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Compliance ≠ security",
          text: "Frameworks mandate minimums. The organizations that get breached while 'fully compliant' treated the framework as the goal instead of the floor — the audit finding they never got was the control that mattered and wasn't required.",
        },
      ],
      task: {
        prompt:
          "A retailer stores primary account numbers for recurring charges. Which mandatory technical standard — named for the card industry, with its own data-security requirements and quarterly external scans — applies to that environment?",
        format: "The standard's name (acronym with or without 'DSS').",
        example: "if the regime were the health-data law you would submit hipaa",
      },
      answer: {
        type: "input",
        accepted: ["pci dss", "pci-dss", "pcidss", "pci"],
        explain:
          "PCI DSS is the card-industry standard triggered by storing or processing cardholder data — with prescriptive technical requirements (segmentation, key management, scanning cadence) and noncompliance consequences from the card brands themselves.",
      },
      hints: [
        "The trigger is storing cardholder data — match it in the regime table.",
        "The acronym abbreviates the card-industry brand name (three letters).",
        "Three letters before the 'data security standard' words — submit the letters alone or with the words.",
      ],
      guidewalk: [
        "Match the trigger 'cardholder data' to its regime in the table.",
        "Recall the acronym.",
        "Submit it.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "GOV-603-L3",
      idx: 3,
      title: "The Auditor's Mind: Evidence & Testing",
      brief: "Know what evidence satisfies which assertion.",
      theory: [
        {
          type: "p",
          text: "Auditors test two different claims: **design effectiveness** (does the control, as designed, address the risk on paper — sampled once) and **operating effectiveness** (did it actually operate throughout the period — sampled across time). The evidence classes: inspection (examining records), observation (watching it run), **inquiry** (asking — the weakest, never sufficient alone), external confirmation, analytical procedures, and **reperformance** (the auditor executes the control themselves).",
        },
        {
          type: "table",
          head: ["Evidence class", "Strength", "Typical use"],
          rows: [
            ["Reperformance", "Strongest", "Math controls, access reviews — auditor re-runs them"],
            ["Inspection of records", "Strong", "Logs, tickets, approvals"],
            ["Observation", "Moderate", "Physical controls, live procedures"],
            ["Inquiry", "Weakest — corroboration only", "Never sole evidence"],
            ["System-generated with integrity proven", "Strong", "Automated controls' logs"],
          ],
        },
        {
          type: "p",
          text: "The operating-effectiveness sampling requirement trips first-time auditees: one screenshot proves design; **a population over the period with a valid sample** proves operation. The preparation discipline is ongoing evidence generation — producing the log, the ticket, the review, as the control runs — rather than a pre-audit archaeology sprint.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Auditors are professional skeptics",
          text: "Their job is assuming you're wrong until evidence says otherwise. The cleanest working posture: give them the population, the sampling frame, and the evidence — before they ask twice.",
        },
      ],
      task: {
        prompt:
          "To test a reconciliation control, the auditor does not just inspect outputs or ask the operator — she executes the reconciliation steps herself on the same inputs and compares results. Which evidence class is this?",
        format: "One word — the evidence class.",
        example: "if the class were examining records you would submit inspection",
      },
      answer: {
        type: "input",
        accepted: ["reperformance", "re-performance"],
        explain:
          "Reperformance — the auditor personally executes the control and compares results — is the strongest evidence class: it tests the control's operation directly rather than trusting its artifacts or its operators' descriptions.",
      },
      hints: [
        "It is the evidence class where the auditor does the control's work personally and compares outcomes.",
        "The classic classes are inspection, observation, inquiry, external confirmation, analytical procedures, and this one.",
        "Begins with 're-' — performing the control again, yourself.",
      ],
      guidewalk: [
        "Identify what the auditor is doing personally.",
        "Match it to the evidence-class table.",
        "Submit the class name.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "GOV-603-L4",
      idx: 4,
      title: "Capstone: The Gap Assessment",
      brief: "Run requirements → evidence → gaps → remediation.",
      theory: [
        {
          type: "p",
          text: "The gap assessment is the GRC workhorse method: take the framework's requirements, map each to current controls and evidence, and the unmapped remainder is the gap list — each gap with severity, owner, and remediation plan. Its honesty depends on evidence discipline: a control with no evidence is a gap, not a pass ('we do that informally' is the classic gap in disguise).",
        },
        {
          type: "table",
          head: ["Requirement → evidence state", "Gap-assessment verdict"],
          rows: [
            ["Control exists, evidence current", "Compliant"],
            ["Control exists, evidence stale or sampled-out", "Gap — evidence remediation"],
            ["Control partially exists", "Gap — technical remediation"],
            ["No control, activity continues", "Critical gap"],
            ["No control, activity doesn't apply", "N/A — documented"],
          ],
        },
        {
          type: "p",
          text: "The output is a remediation backlog with dates and owners — and, just as valuable, the *compliant* list: the controls you can evidence today, which is what 'time to audit readiness' actually measures. Programs that track both stop rediscovering the same gaps annually.",
        },
        {
          type: "callout",
          tone: "info",
          title: "The assessment is the easy half",
          text: "Anyone can list gaps; the professional deliverable is the ranked, owned, dated remediation plan attached to them — the part that survives the next quarter's budget meeting.",
        },
      ],
      task: {
        prompt:
          "The engagement asks for the standard exercise: map current controls against a framework's requirements, producing a shortfall list with severity, owners and remediation dates. What is this exercise's standard two-word name?",
        format: "Two words.",
        example: "if the exercise were the annual attestation you would submit soc audit",
      },
      answer: {
        type: "input",
        accepted: ["gap analysis", "gap assessment"],
        explain:
          "The gap analysis (assessment) maps framework requirements against evidenced current state; the residual unmapped list is the gap backlog with severity, owners and dates — the deliverable that converts compliance ambition into a work plan.",
      },
      hints: [
        "The exercise measures the distance between current controls and the framework's requirements.",
        "Its name contains the word for the space between here and required.",
        "Two words: 'gap' plus either 'analysis' or 'assessment'.",
      ],
      guidewalk: [
        "Recall the GRC workhorse method from this lesson.",
        "Name the exercise.",
        "Submit its two-word name.",
      ],
      xp: 110,
      minutes: 25,
    },
  ],
  assessment: {
    title: "GOV-603 Certification Check",
    questions: [
      { q: "The document stating WHAT must be true (no specifics, no steps) is a…", options: ["policy", "standard", "procedure", "guideline"] },
      { q: "Storing cardholder data triggers…", options: ["SOC 2", "ISO 27001", "PCI DSS", "NIST CSF"] },
      { q: "The auditor executing the control herself is…", options: ["inquiry", "reperformance", "observation", "analytics"] },
      { q: "A control that exists but has no evidence is, in a gap assessment, a…", options: ["pass ('we do that informally')", "gap — evidence remediation", "N/A", "management override"] },
      { q: "Which regime is an attestation over Trust Services Criteria?", options: ["SOC 2", "PCI DSS", "HIPAA", "GDPR"] },
    ],
    answers: [
      { idx: 0, why: "Policy is intent; standards are specifics; procedures are steps." },
      { idx: 2, why: "Card data triggers the card-industry standard." },
      { idx: 1, why: "Reperformance — executing the control — is the strongest class." },
      { idx: 1, why: "No evidence means no pass — it's a remediation item." },
      { idx: 0, why: "SOC 2 attests over the TSC; ISO certifies an ISMS; PCI is card-specific." },
    ],
    passScore: 4,
    xp: 150,
  },
};

export const GOV_COURSES: CourseSeed[] = [GOV_601, GOV_602, GOV_603];
