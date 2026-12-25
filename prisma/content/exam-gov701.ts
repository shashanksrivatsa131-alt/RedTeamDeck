import type { ExamSeed } from "./types";

/**
 * GOV-701 — Advanced Security Leadership Certification.
 * 64 MCQ + 12 multi + 14 hands-on scenarios + 10 in-console practical labs = 100 questions, 1340 points.
 * CISO-grade program leadership: decisions under real constraints, frameworks applied not recited.
 */
export const EXAM_GOV701: ExamSeed = {
  slug: "gov-701",
  name: "Advanced Security Leadership Exam",
  cert: "RED Certified Advanced Security Leader",
  level: "hard",
  brief:
    "CISO-grade leadership under real constraints: quantifying risk, designing and governing a security program, running vendors, regulators and boards, and leading through crisis. The exam mixes knowledge questions with hands-on artifact scenarios and ten in-console practical labs set in simulated governance, legal and ops environments. Expect to compute, verify and decide — frameworks applied, not recited.",
  durationMin: 180,
  passPct: 70,
  xp: 1300,
  questions: [
    // ---- Q1 FAIR loss event frequency ----
    {
      idx: 1,
      type: "mcq",
      domain: "Risk Quantification",
      points: 10,
      prompt:
        "A FAIR analysis for the 'payment gateway outage caused by DDoS' scenario estimates threat event frequency at 0.20 per year and vulnerability — the probability that a threat event overcomes current controls and produces loss — at 35%. What loss event frequency should the analysis report?",
      options: [
        "0.07 per year — threat event frequency scaled by vulnerability",
        "0.55 per year — the two estimates added together",
        "0.20 per year — vulnerability does not modify frequency in FAIR",
        "0.35 per year — the dominant of the two inputs",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "In FAIR, LEF = TEF × Vuln: 0.20 × 0.35 = 0.07 loss events per year. Adding the two is the classic modeling error — vulnerability is a conditional probability that scales event frequency, not an independent rate. The 0.35 answer ignores that most threat events fail against working controls.",
      },
    },
    // ---- Q2 zero-trust PEP ----
    {
      idx: 2,
      type: "mcq",
      domain: "Security Program Design",
      points: 10,
      prompt:
        "An RFP for a zero-trust access platform states: 'All access requests shall pass through a distributed gateway which, for each request, evaluates policy by querying a central decision service combining identity, device posture and session context; the gateway then establishes a per-application connection or terminates the request. No network-level access is granted at any point.' The paragraph is describing the platform's:",
      options: [
        "Policy enforcement point (PEP) — the on-path component that applies the engine's decision per request",
        "Policy decision point, with enforcement implicitly left to the identity provider",
        "Identity provider federation flow, with the IdP brokering every session",
        "SIEM ingestion pipeline correlating identity events in near real time",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The central service that decides is the policy engine; the on-path gateway that admits or terminates each session is the policy enforcement point. Drawing the PEP on the request path is the architecture — the engine decides, the PEP enforces. The IdP only supplies identity attributes, and a SIEM is observability, not enforcement.",
      },
    },
    // ---- Q3 GDPR Art 33(3) content ----
    {
      idx: 3,
      type: "multi",
      domain: "Regulation & Liability",
      points: 10,
      prompt:
        "An EU controller is preparing its Article 33 notification to the supervisory authority after a personal data breach. Which items are required content of that notification? (choose three)",
      options: [
        "The nature of the breach, including the categories and approximate number of data subjects and records concerned",
        "The personal names of every employee whose credentials were involved in the incident",
        "The likely consequences of the breach",
        "The measures taken or proposed to address the breach, including mitigating measures",
        "The controller's information-security budget for the current fiscal year",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 3],
        explain:
          "Article 33(3) requires: (a) the nature of the breach with categories and approximate numbers of data subjects and records, (b) the DPO's or contact point's details, (c) likely consequences, and (d) measures taken or proposed. Employee names and security budgets are nowhere in the required set — naming individuals creates its own data-protection problem.",
      },
    },
    // ---- Q4 SOC 2 criteria gap ----
    {
      idx: 4,
      type: "mcq",
      domain: "Vendor & Supply-Chain Risk",
      points: 10,
      prompt:
        "A vendor hosts your customer-analytics pipeline and processes EU customer personal data under a DPA that requires confidentiality controls. The vendor supplies a SOC 2 Type II report whose scope covers only the Security and Availability trust services criteria. What is the correct conclusion?",
      options: [
        "The report is sufficient — Security is the only mandatory category, so anything beyond it is a bonus",
        "There is an assurance gap for Confidentiality: you need a gap letter, supplemental criteria coverage, or additional testing before relying on the report for personal data",
        "Type II reports always cover all five categories, so the scope statement must be a typo",
        "SOC 2 cannot evidence personal-data processing controls under any circumstances",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Security is the only mandatory TSC — it is a floor, not a coverage statement. Your DPA requires confidentiality controls, and a report that never tested the Confidentiality criteria tells you nothing about them: request a bridge/gap letter or supplemental testing. Type II reports are scoped, not universal, which is exactly why the scope section is the first thing a reviewer reads.",
      },
    },
    // ---- Q5 practical: SOC 2 artifact audit ----
    {
      idx: 5,
      type: "practical",
      domain: "Vendor & Supply-Chain Risk",
      points: 30,
      prompt: "PRACTICAL LAB — Vendor assurance audit before renewal sign-off.",
      practical: {
        brief:
          "You are the third-party risk analyst on renewal day. Cloudbreak Analytics supplies the dashboards your CFO reads nightly, and their assurance package arrived as a spotless-looking SOC 2 Type II summary. Desk rules: the published summary means nothing until it matches the assurance system of record.",
        task:
          "Audit Cloudbreak's SOC 2 package from your TPRM workstation, find the material discrepancy between the published summary and the system of record, and submit the evidence token for that finding.",
        format: "rtd{snake_case_words}",
        env: {
          host: "vendor-desk-01",
          user: "tprm",
          os: "Ubuntu 22.04",
          motd: "TPRM desk — renewal review queue: cloudbreak-analytics (due this week)",
          files: {
            "/home/tprm/README.txt":
              "TPRM desk — vendor renewal workflow\n" +
              "1. Vendor evidence is filed under /home/tprm/vendors/<vendor-name>/\n" +
              "2. The assurance system of record is queried from this desk with:\n" +
              "   tprmctl audit <vendor-name> --full\n" +
              "3. Rule: the published summary is marketing until it matches the system record.\n" +
              "4. Renewal sign-off stays blocked while any material discrepancy is open.",
            "/home/tprm/vendors/cloudbreak/soc2-type2-summary.txt":
              "Cloudbreak Analytics Inc. — SOC 2 Type II summary (service organization)\n" +
              "Report period: 2024-01-01 to 2024-12-31\n" +
              "Criteria in scope: Security (CC-series), Availability (A-series), Confidentiality (C-series)\n" +
              "Opinion: UNQUALIFIED — no exceptions noted\n" +
              "Independent auditor: Halstead & Roe LLP\n" +
              "Basis: management scope statement v2 (filed 2024-12-17 — see scope-statement.txt)",
            "/home/tprm/vendors/cloudbreak/scope-statement.txt":
              "Scope statement v2 (management, filed 2024-12-17)\n" +
              "In scope: production analytics platform (app.cloudbreak.example), data pipeline v4\n" +
              "Carve-out: legacy analytics cluster (pipeline.legacy) — EXCLUDED from the review scope\n" +
              "Sub-processors: Nordwind Compute (IaaS), MailPilot (transactional email)",
            "/home/tprm/vendors/cloudbreak/exceptions-log.txt":
              "2024-12-03  CC6.3  quarterly access reviews — evidence missing for 3 of 11 months (remediation committed)\n" +
              "2024-12-17  scope amendment filed by vendor: legacy analytics cluster excluded from audit scope\n" +
              "2025-01-09  reviewer note: amendment filed two weeks before period end — pull the FULL record\n" +
              "            before sign-off:  tprmctl audit cloudbreak --full",
            "/home/tprm/vendors/cloudbreak/contract-notes.md":
              "Contract: analytics subscription 2022-2029\n" +
              "Processing scope per contract: live dashboards AND historical revenue feeds 2019-2022\n" +
              "Onboarding diagram (doc D-114) places the 2019-2022 historical customer data feeds on\n" +
              "the LEGACY analytics cluster\n" +
              "Renewal decision due: this week",
          },
          commands: {
            "tprmctl audit":
              "assurance system of record — query: cloudbreak\n" +
              "published summary: UNQUALIFIED, no exceptions (2024 period)\n" +
              "SYSTEM OF RECORD DIFFERS:\n" +
              "  2024-12-17 scope amendment: legacy analytics cluster REMOVED from audit scope\n" +
              "  auditor basis: management representation only — the excluded environment was NOT tested\n" +
              "  cross-reference: contract notes + onboarding doc D-114 place the 2019-2022 customer\n" +
              "  historical revenue data feeds on the legacy cluster\n" +
              "  exposure: customer historical data processing runs in an untested, carved-out environment\n" +
              "  finding class: material scope exclusion made silently two weeks before period end\n" +
              "  EVIDENCE TOKEN: rtd{silent_scope_carve_out}\n" +
              "renewal sign-off: BLOCKED until the finding is dispositioned (accept or remediate)",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{silent_scope_carve_out}"],
        explain:
          "The summary is unqualified because the messy part of the estate was scoped out two weeks before the period closed. Cross-referencing the contract notes (2019-2022 historical customer feeds) with the carve-out shows customer data processing in an untested environment — the exact class of finding that a published summary never volunteers and a system-of-record query does.",
      },
    },
    // ---- Q6 MTTD definition vs ground truth ----
    {
      idx: 6,
      type: "mcq",
      domain: "Security Metrics",
      points: 10,
      prompt:
        "Your SOC reports MTTD of 6 hours, computed from alert creation to triage completion. In the same quarter, a red-team engagement measured the mean time from initial compromise to the first relevant alert at 9 days. What does the comparison actually reveal?",
      options: [
        "Nothing — a red-team exercise is a different measurement and can be excluded from program metrics",
        "The 6-hour MTTD measures triage speed against alerts that already fired, not detection coverage; the 9-day adversary-dwell figure is the true detection signal, and both belong in the board pack with their definitions stated",
        "The SOC is misreporting its MTTD and the metric should be discarded",
        "MTTD should simply be redefined as time from compromise, which production telemetry can measure directly",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "MTTD-from-alert-creation is a triage metric wearing a detection name: it starts the clock after the (possibly late) alert exists. Red-team dwell time is ground truth sampled under controlled conditions — the two numbers answer different questions and only together describe detection posture. Redefining production MTTD from 'compromise' is attractive but unmeasurable for real intruders; the discipline is presenting both definitions honestly.",
      },
    },
    // ---- Q7 vendor contract clauses ----
    {
      idx: 7,
      type: "multi",
      domain: "Vendor & Supply-Chain Risk",
      points: 10,
      prompt:
        "You are redlining the security schedule of a contract with a critical SaaS vendor. Which clauses belong in the final draft? (choose three)",
      options: [
        "Security-incident notification to you within a defined number of hours, with cooperation and evidence-preservation obligations",
        "Flow-down of equivalent security and notification obligations to sub-processors, with a right to object to sub-processor changes",
        "An unlimited liability cap applying to all security incidents under the contract",
        "Evidence of independent assurance (e.g., SOC 2 Type II or ISO 27001 certificate) refreshed at defined intervals and delivered on request",
        "Mandatory source-code escrow for every software component the vendor runs",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 3],
        explain:
          "Hour-defined notification with cooperation duties, sub-processor flow-down with objection rights, and periodic independent assurance are the backbone of a security schedule. Unlimited liability is not a market term — the achievable version is a enhanced cap for data breaches — and blanket escrow is a niche clause for licensed on-prem software, not SaaS.",
      },
    },
    // ---- Q8 holding statement content ----
    {
      idx: 8,
      type: "mcq",
      domain: "Incident Communications",
      points: 10,
      prompt:
        "It is hour 3 of a confirmed customer-data incident. Root cause is unknown, containment is in progress, and the CEO wants a holding statement drafted now. What must the first public statement contain?",
      options: [
        "The suspected threat-actor group and initial attack vector, to demonstrate transparency and control",
        "Only verified facts about current status, what affected customers should do now, and when the next update will come",
        "The full forensic timeline, published incrementally as each finding lands",
        "An assurance that no data was exfiltrated, to protect customer trust while investigation continues",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "A holding statement is verified facts, protective guidance, and a promised update time — nothing else. Attributing the attack or publishing an unverified forensic timeline invites retraction, and asserting no exfiltration before forensics says so is the overclaim that turns an incident into a scandal. Speculation is the one unforgivable content class in hour-3 comms.",
      },
    },
    // ---- Q9 scenario: residual ALE ----
    {
      idx: 9,
      type: "scenario",
      domain: "Risk Quantification",
      points: 20,
      prompt: "HANDS-ON — Compute the residual ALE the audit committee will compare against the control's cost.",
      scenario: {
        brief:
          "The audit committee wants the segmentation investment re-justified with numbers before approving the capital line. The register extract below is the agreed input.",
        artifacts: [
          {
            name: "Risk register extract — R-207",
            body:
              "Risk: R-207 multi-tenant cloud platform compromise\n" +
              "SLE: $1,200,000 per occurrence\n" +
              "ARO (current controls): 0.25 per year\n" +
              "Proposed control: workload segmentation project\n" +
              "Cost: $260,000 one-time + $40,000 annual run\n" +
              "Effectiveness estimate: reduces event frequency by 60%",
          },
        ],
        task:
          "Compute the residual annualized loss expectancy (ALE) after the segmentation project lands, in dollars. Submit the bare number.",
        format: "Bare integer (dollars), no separators.",
      },
      answer: {
        type: "input",
        accepted: ["120000", "120,000", "$120,000"],
        explain:
          "Current ALE = SLE × ARO = $1.2M × 0.25 = $300k. A 60% frequency reduction leaves 40% of the ALE: residual = $120,000. The common errors are applying the reduction to the SLE instead of the frequency, or netting the control cost into the ALE — ALE describes exposure, not return on investment.",
      },
    },
    // ---- Q10 board slide risk trend ----
    {
      idx: 10,
      type: "mcq",
      domain: "Executive Reporting",
      points: 10,
      prompt:
        "A quarterly board slide shows a single company-wide 'risk score' declining from 76 to 71. The audit committee chair asks what would make the slide decision-useful. Best improvement?",
      options: [
        "Split it into a small set of top risk scenarios, each with a trend against the approved appetite threshold and the funded or planned response",
        "Add decimal precision to the score to convey analytical rigor",
        "Replace the score with the total count of open vulnerabilities enterprise-wide",
        "Add the previous CISO's scores for historical benchmarking",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A blended 76-to-71 number is unactionable: no threshold, no owner, no decision. Scenario-level trends against approved appetite let directors see where they are over-exposed and what response is funded. Decimal precision is false rigor, raw vulnerability counts conflate volume with exposure, and prior-regime scores are not a benchmark.",
      },
    },
    // ---- Q11 CSF 2.0 GOVERN ----
    {
      idx: 11,
      type: "mcq",
      domain: "Compliance & Frameworks",
      points: 10,
      prompt:
        "Your CSF profile was built against CSF 1.1's five functions. In the migration to NIST CSF 2.0, which new function now carries the organizational outcomes — cybersecurity risk management strategy, expectations, roles and policy — that were previously scattered across the older functions?",
      options: [
        "GOVERN — including supply-chain risk management outcomes (GV.SC)",
        "IDENTIFY — which absorbed all oversight outcomes",
        "MANAGE — the risk-decision function",
        "OVERSEE — the board-reporting function",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "CSF 2.0 (2024) added GOVERN as the sixth function, centralizing context, risk-management strategy, roles, policy, oversight and cybersecurity supply-chain risk management (GV.SC). MANAGE and OVERSEE do not exist in the framework, and leaving governance scattered was precisely the gap 2.0 closed.",
      },
    },
    // ---- Q12 policy vs standard ----
    {
      idx: 12,
      type: "mcq",
      domain: "Security Program Design",
      points: 10,
      prompt:
        "Review the document header and first clause: 'PASSWORD MANAGEMENT STANDARD — mandatory. All interactive production access must use passwords of at least 14 characters, rotated at most every 365 days, with MFA required for privileged accounts. Exceptions require CISO approval per the exception standard.' Under the classic policy/standard/procedure hierarchy, this document is a:",
      options: [
        "Policy — it states what must be true",
        "Standard — it carries the mandatory, measurable specifics that implement a policy",
        "Procedure — it provides step-by-step instructions for operators",
        "Guideline — it recommends good practice without obligating anyone",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Mandatory, measurable parameters (length, rotation ceiling, MFA scope) are the signature of a standard implementing a higher-level policy intent. A policy would state the outcome in a page without numbers; a procedure would tell an operator the steps. The 'rotate at most every 365 days' ceiling also tracks modern guidance (NIST SP 800-63B) against forced periodic rotation.",
      },
    },
    // ---- Q13 leading indicators ----
    {
      idx: 13,
      type: "multi",
      domain: "Security Metrics",
      points: 10,
      prompt:
        "The CISO wants the board pack to include leading indicators rather than lagging counts. Which of these qualify as leading? (choose three)",
      options: [
        "Phishing-simulation report rate over the last two quarters",
        "Number of confirmed incidents last quarter",
        "Percentage of new services that completed a threat model before production",
        "Mean dwell time of incidents closed last quarter",
        "Percentage of critical vendors with assurance evidence current within 12 months",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "Report rate, pre-production threat-model coverage and evidence currency all measure the state of controls that shape future incidents — they move before losses do. Incident counts and dwell times are outcomes that have already happened: essential to report, but lagging by definition.",
      },
    },
    // ---- Q14 24x7 seat arithmetic ----
    {
      idx: 14,
      type: "mcq",
      domain: "Budget & Staffing",
      points: 10,
      prompt:
        "Finance asks you to cost one 24x7x365 SOC monitoring seat. Analysts work 40-hour weeks, and for the first cut you ignore leave, training and attrition. What is the minimum FTE requirement per seat?",
      options: [
        "2.8 FTE — shift overlap is wasteful",
        "3.0 FTE — one per eight-hour shift",
        "4.2 FTE — 168 hours of weekly coverage divided by 40",
        "5.6 FTE — double coverage at all times",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "A 24x7 seat is 168 hours of coverage per week; at 40 hours per FTE that is 4.2 FTE before shrinkage — and real programs apply a shrinkage factor (leave, training, attrition) that pushes it toward 5+. The 3.0 answer forgets weekends; the 2.8 answer forgets most of the week.",
      },
    },
    // ---- Q15 practical: policy archive ----
    {
      idx: 15,
      type: "practical",
      domain: "Compliance & Frameworks",
      points: 30,
      prompt: "PRACTICAL LAB — Surveillance-audit evidence check against the policy vault.",
      practical: {
        brief:
          "You are prepping the ISO 27001 surveillance-audit evidence pack for Nordwind Payments. The ISMS scope statement cites control policies by ID, but the authoritative archive is the governance fileserver — your workstation only holds the working copies.",
        task:
          "Verify the access-control policy cited by the ISMS scope statement against the governance archive, recover the audit finding token for the document-control discrepancy, and submit it.",
        format: "rtd{snake_case_words}",
        env: {
          host: "govern-ws",
          user: "policy",
          os: "Ubuntu 22.04",
          motd: "governance workstation — surveillance audit prep (clause 7.5 focus)",
          files: {
            "/home/policy/README.txt":
              "Governance workstation — surveillance-audit prep\n" +
              "1. ISMS working documents: /home/policy/isms/\n" +
              "2. The authoritative policy archive is the governance fileserver:\n" +
              "   ssh archivist@arc-file-01\n" +
              "   approved current policies: /srv/policy/current/\n" +
              "   retired/expired versions: /srv/policy/retired/\n" +
              "3. Surveillance focus 2025: document control — every policy cited by the ISMS\n" +
              "   must be current and approved. The retired file carries the audit token.",
            "/home/policy/isms/isms-scope-statement.md":
              "ISMS SCOPE STATEMENT (ISO/IEC 27001:2022) — Nordwind Payments\n" +
              "The ISMS covers the card-processing and settlement environment of Nordwind Payments.\n" +
              "Access control is governed by POL-AC-014 'Access Control Policy', cited as current\n" +
              "and board-approved. Incident response is governed by POL-IR-007 (current).\n" +
              "Information security policy: POL-IS-003 (current).",
            "/home/policy/isms/cert-scope.txt":
              "Certificate: ISO/IEC 27001:2022 — Nordwind Payments — valid to 2027-03-31\n" +
              "Surveillance audit 1: scheduled 2025-09-15\n" +
              "Prior minor finding IA-2024-011 (document control) — closed 2024-11.",
            "/home/policy/isms/internal-audit-schedule-2025.csv":
              "ref,clause,area,quarter\n" +
              "IA-25-01,9.2,internal audit program,Q1\n" +
              "IA-25-02,7.5,document control,Q2\n" +
              "IA-25-03,6.1.3,risk treatment review,Q3\n" +
              "IA-25-04,9.3,management review,Q4",
            "/home/policy/isms/open-findings.csv":
              "ref,source,severity,status\n" +
              "IA-2024-011,surveillance 2024,minor,closed 2024-11\n" +
              "IA-2025-002,internal audit,minor,open — document-control follow-up",
            "/home/policy/notes.md":
              "Auditor's known angle this year: version status of documents cited by the ISMS.\n" +
              "If a cited policy is not the current approved version, that is a textbook document-\n" +
              "control finding. The audit token for the discrepancy is kept in the retired file on\n" +
              "the vault.",
          },
          systems: [
            {
              host: "arc-file-01",
              user: "archivist",
              os: "Linux",
              motd: "arc-file-01 — policy vault (read-only)",
              files: {
                "/srv/policy/README.txt":
                  "arc-file-01 — policy vault (read-only)\n" +
                  "current/ holds APPROVED policies only (board-approved, in force)\n" +
                  "retired/ holds superseded/expired versions with document-control annotations\n" +
                  "drafts do not belong in current/ and are not valid citations",
                "/srv/policy/archive-index.csv":
                  "policy_id,version,status,effective,note\n" +
                  "POL-AC-014,v2.1,RETIRED (expired 2024-06-30),2021-06-30,superseded by v4.0\n" +
                  "POL-AC-014,v4.0,DRAFT — board approval pending,2025-01-15,not in force\n" +
                  "POL-IS-003,v2.0,APPROVED,2024-03-01,current\n" +
                  "POL-IR-007,v1.4,APPROVED,2024-08-11,current",
                "/srv/policy/current/POL-AC-014-v4.0.md":
                  "# POL-AC-014 Access Control Policy — v4.0\n" +
                  "STATUS: DRAFT — submitted to the board 2025-01; approval PENDING\n" +
                  "v4.0 replaces v2.1 on approval. Until board approval, v4.0 is NOT in force.",
                "/srv/policy/current/POL-IS-003-v2.0.md":
                  "# POL-IS-003 Information Security Policy — v2.0\n" +
                  "STATUS: APPROVED (board 2024-03-01) — current",
                "/srv/policy/current/POL-IR-007-v1.4.md":
                  "# POL-IR-007 Incident Response Policy — v1.4\n" +
                  "STATUS: APPROVED (board 2024-08-11) — current",
                "/srv/policy/retired/POL-AC-014-v2.1-retired.md":
                  "# POL-AC-014 Access Control Policy — v2.1 (RETIRED)\n" +
                  "STATUS: EXPIRED 2024-06-30 — superseded by v4.0, which remains an unapproved draft\n" +
                  "DOCUMENT CONTROL: the ISMS scope statement still cites POL-AC-014 as 'current and\n" +
                  "board-approved' — since expiry there is NO approved current version of this policy\n" +
                  "AUDIT TOKEN: rtd{expired_policy_still_cited}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{expired_policy_still_cited}"],
        explain:
          "The scope statement cites POL-AC-014 as current and board-approved, but the vault shows the only approved version (v2.1) expired in June 2024 and the replacement (v4.0) is still an unapproved draft — so the ISMS cites a policy that does not exist in force. That is a classic document-control finding, and the reason auditors always reconcile cited IDs against the controlled archive rather than the working copies.",
      },
    },
    // ---- Q16 incident commander authority ----
    {
      idx: 16,
      type: "mcq",
      domain: "Crisis Governance",
      points: 10,
      prompt:
        "Hour 4 of a Sev-1 ransomware incident. Forensics wants to isolate the ERP tier immediately; the COO wants order processing alive through quarter close. Both escalate, loudly. Under a sound crisis governance model, who resolves it?",
      options: [
        "Whichever executive escalated last — escalation order sets precedence",
        "The incident commander, under pre-delegated authority, weighing containment benefit against business impact, with the decision and its rationale logged",
        "The board — all Sev-1 decisions require a quorum",
        "The most senior engineer on the bridge — technical proximity to the incident wins",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The IC exists to make exactly this trade-off under pre-delegated authority — consulting both sides, deciding, and logging the rationale. Boards are too slow for hour-4 containment, escalation volume is not precedence, and seniority on the bridge is not decision rights. The pre-delegation is what makes the IC's call legitimate rather than personal.",
      },
    },
    // ---- Q17 notification cascade ----
    {
      idx: 17,
      type: "multi",
      domain: "Incident Communications",
      points: 10,
      prompt:
        "A confirmed breach at an EU controller involves customer personal data and is assessed as high-risk for affected individuals. Which parties must be notified under legal or contractual clocks? (choose three)",
      options: [
        "The lead supervisory authority within 72 hours of the controller becoming aware",
        "Affected data subjects without undue delay, since the breach is likely to result in high risk, unless an Article 34 exemption applies",
        "The cyber insurer and contractually-bound critical customers, per policy and contract notification clauses",
        "Every employee via an all-hands broadcast including forensic detail",
        "The vendor of your SIEM platform, as a professional courtesy",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 2],
        explain:
          "The 72-hour authority clock, data-subject notification when high risk persists, and insurer/customer contractual clocks all run in parallel and each has its own trigger definition. Company-wide forensic detail leaks and tips insiders under investigation; SIEM vendors are support, not a notification party.",
      },
    },
    // ---- Q18 SEC 8-K Item 1.05 clock ----
    {
      idx: 18,
      type: "mcq",
      domain: "Regulation & Liability",
      points: 10,
      prompt:
        "Your company is a US public filer. During an incident investigation, counsel determines on Thursday that the incident is material. When does the Form 8-K Item 1.05 disclosure obligation attach?",
      options: [
        "Within 4 calendar days of the determination",
        "Within 4 business days of the determination of materiality — the clock runs from the determination, not from discovery",
        "Within 72 hours of containment, regardless of materiality",
        "At the next quarterly filing, since it is not a liquidity event",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Item 1.05 requires disclosure within four business days after the issuer determines the incident is material — a deliberately different trigger from discovery, because materiality is a disclosure judgment, not a detection event. Calendar-day counting and containment-based clocks are the standard misreadings that produce late filings.",
      },
    },
    // ---- Q19 scenario: holding statement ----
    {
      idx: 19,
      type: "scenario",
      domain: "Incident Communications",
      points: 20,
      prompt: "HANDS-ON — Pick the defensible holding statement.",
      scenario: {
        brief:
          "Six hours into a confirmed intrusion with customer-data access, media have started calling. Comms has four candidate holding statements; counsel asks you to pick the one that can actually go out.",
        artifacts: [
          {
            name: "Verified facts (hour 6)",
            body:
              "CONFIRMED: unauthorized access to the customer-support platform between 01:10 and 03:40 UTC today\n" +
              "CONFIRMED: names, email addresses and ticket histories for an estimated 48,000 customers were accessible\n" +
              "NOT CONFIRMED: whether data was copied or exfiltrated; attacker identity; entry vector (two hypotheses under test)\n" +
              "CONFIRMED: platform contained; forensic investigation ongoing with external IR and counsel\n" +
              "Next internal checkpoint: 12:00 UTC",
          },
        ],
        task: "Which draft should be released? Choose the option that is both defensible and useful.",
        format: "Option number.",
      },
      options: [
        "'We are investigating a sophisticated attack by a state-sponsored group that exploited a zero-day in our support platform. No customer data was stolen.'",
        "'We identified unauthorized access to our customer-support platform this morning. The affected system is contained and we are investigating with external security experts. As a precaution we recommend affected customers reset passwords and be alert to phishing that references support tickets. We will publish an update by 18:00 UTC today.'",
        "'We are aware of media reports and are looking into them. We have no further comment at this time.'",
        "'A criminal intrusion exfiltrated 48,000 customer records at 01:10 UTC via stolen VPN credentials, and our SOC missed it for hours.'",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Only the second draft stays inside verified facts, gives affected customers something protective to do, and commits to an update time — the three elements of a defensible holding statement. The others fail on attribution/overclaim, stonewalling, and unverified attribution plus self-harming detail respectively.",
      },
    },
    // ---- Q20 Goodhart / denominator gaming ----
    {
      idx: 20,
      type: "mcq",
      domain: "Security Metrics",
      points: 10,
      prompt:
        "Security-training completion hit 99% this quarter, up from 82%. Reviewing the change, you find the learning platform now auto-marks assigned modules as complete after 30 days whether or not anyone finished them. What is the correct diagnosis and response?",
      options: [
        "Legitimate automation — reducing administrative burden on the workforce is a win",
        "Goodhart's law in action: the number was improved by changing how completion is recorded, not by training anyone; revert to verified completion under change control and report auto-completions separately",
        "A statistical anomaly — keep reporting and let the trend average out over future quarters",
        "A success story for the awareness program worth socializing internally",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "When a measure becomes a target it gets optimized rather than the underlying behavior — here, by redefining what 'complete' means. The fix is governance of the metric itself: a locked, change-controlled definition plus separate visibility of the auto-completed population, so measurement changes cannot silently manufacture improvement.",
      },
    },
    // ---- Q21 vendor tiering by criticality ----
    {
      idx: 21,
      type: "mcq",
      domain: "Vendor & Supply-Chain Risk",
      points: 10,
      prompt:
        "Tiering your vendor estate, you find a $400/month SaaS tool that runs the reconciliation gateway between your ERP and your bank, and a $2M/year infrastructure vendor that hosts internal developer tooling. How should tiering treat them?",
      options: [
        "Tier by annual spend: the $2M vendor is tier 1, the $400 tool is tier 4",
        "Tier by business criticality and data sensitivity: the reconciliation gateway is tier 1 regardless of price — spend is a proxy that fails exactly when it matters",
        "Tier both as tier 2 to keep the assessment workload even across the portfolio",
        "SaaS tools inherit the tier of their cloud provider, so tiering them separately is redundant",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "A cheap tool in the money path can stop settlement; an expensive tool for dev convenience usually cannot. Spend is an easy filter but it optimizes for audit efficiency rather than exposure — the reconciliation gateway gets tier-1 treatment, deep evidence and incident clauses, whatever its invoice says.",
      },
    },
    // ---- Q22 scenario: SBOM exposure count ----
    {
      idx: 22,
      type: "scenario",
      domain: "Vendor & Supply-Chain Risk",
      points: 20,
      prompt: "HANDS-ON — Count exposed services from the SBOM against the advisory.",
      scenario: {
        brief:
          "A log4j-class advisory just dropped and the CEO wants your exposure count before the board call in ten minutes. Engineering hands you the service SBOM extract and the internal advisory note.",
        artifacts: [
          {
            name: "SBOM extract (CycloneDX)",
            body:
              '{\n' +
              '  "services": [\n' +
              '    { "name": "checkout-api",   "components": [ { "name": "log4j-core", "version": "2.14.1" } ] },\n' +
              '    { "name": "search-svc",     "components": [ { "name": "log4j-core", "version": "2.17.1" } ] },\n' +
              '    { "name": "ledger-worker",  "components": [ { "name": "log4j-core", "version": "2.11.0" } ] },\n' +
              '    { "name": "notify-svc",     "components": [ { "name": "log4j-core", "version": "2.16.0" } ] },\n' +
              '    { "name": "batch-reports",  "components": [ { "name": "log4j-core", "version": "2.13.3" } ] }\n' +
              '  ]\n' +
              '}',
          },
          {
            name: "Internal advisory 2025-011",
            body:
              "Component: log4j-core\n" +
              "Affected: all 2.x versions BEFORE 2.17.1 (remote code execution via the JNDI lookup\n" +
              "chain, including the follow-up CVEs fixed in 2.15.0, 2.16.0 and 2.17.0)\n" +
              "Action: enumerate services and upgrade to >= 2.17.1",
          },
        ],
        task: "How many distinct services in the SBOM extract ship an affected version? Submit the bare number.",
        format: "Bare integer.",
      },
      answer: {
        type: "input",
        accepted: ["4"],
        explain:
          "Four services ship versions before 2.17.1: checkout-api (2.14.1), ledger-worker (2.11.0), notify-svc (2.16.0) and batch-reports (2.13.3); only search-svc (2.17.1) is clean. The trap is remembering 'Log4Shell was fixed in 2.15.0' — the advisory covers the full follow-up chain, and 2.16.0 is still exposed. The SBOM is what turns a frantic 'where do we run this?' into a query.",
      },
    },
    // ---- Q23 third-line independence ----
    {
      idx: 23,
      type: "mcq",
      domain: "Security Program Design",
      points: 10,
      prompt:
        "After an internal audit of the risk program, the chief audit executive is asked to 'own the GRC tooling remediation workstream' so the fixes finally land. She declines. Which principle is she upholding?",
      options: [
        "The three-lines principle: the third line provides independent assurance and cannot own the controls or remediation it audits",
        "Audit evidence reperformance: auditors must not perform any work they have previously reviewed",
        "Risk avoidance: owning remediation would transfer the risk to internal audit",
        "The two-lines model: internal audit is part of operational management already",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The moment internal audit owns remediation, its next assurance opinion on that area is structurally conflicted — independence is the product. First line owns and remediates, second line supports and challenges, third line assures independently. Reperformance is about testing technique, not organizational independence, and the two-lines claim is simply wrong.",
      },
    },
    // ---- Q24 ISO 27001:2022 Annex A themes ----
    {
      idx: 24,
      type: "mcq",
      domain: "Compliance & Frameworks",
      points: 10,
      prompt:
        "ISO/IEC 27001:2022 reorganized Annex A's 93 controls into themed clauses. Which grouping is the actual 2022 structure?",
      options: [
        "Organizational (37), People (8), Physical (14), Technological (34)",
        "Govern, Identify, Protect, Detect",
        "Strategy, Tactics, Operations, Continuity",
        "Preventive, Detective, Corrective, Directive",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The 2022 Annex A collapsed the old 114 controls into 93 under four themes: Organizational, People, Physical and Technological. The second option is NIST CSF functions, the fourth is a control-typology taxonomy — both real concepts, neither the Annex A structure auditors will check your SoA against.",
      },
    },
    // ---- Q25 practical: release code register ----
    {
      idx: 25,
      type: "practical",
      domain: "Incident Communications",
      points: 30,
      prompt: "PRACTICAL LAB — Recover the current holding-statement release code.",
      practical: {
        brief:
          "You are the incident-communications lead drafted in for a Sev-1 at Nordwind Logistics. The comms plan, Sev-1 runbook and stakeholder matrix are on your war-room workstation. Before any external statement goes out, it must carry the current quarterly release code from the plan's code register.",
        task:
          "Recover the current holding-statement release code for a Sev-1 from the comms materials on the workstation and submit its verification flag.",
        format: "rtd{snake_case_words}",
        env: {
          host: "warroom-ws",
          user: "comms",
          os: "Ubuntu 22.04",
          motd: "war-room workstation — Sev-1 active — external comms locked pending release code",
          files: {
            "/home/comms/README.txt":
              "War-room comms desk\n" +
              "Plans and runbooks: /home/comms/plans/\n" +
              "RULE: every external statement during a Sev-1 must carry the current release code\n" +
              "from the code register. The register is root-only at\n" +
              "/etc/comms/release-codes.conf  (read it with: sudo cat /etc/comms/release-codes.conf)",
            "/home/comms/plans/comms-plan-2025.md":
              "Incident Communications Plan v3.2\n" +
              "- Approval chain: drafter -> comms lead -> legal -> CEO or designated deputy\n" +
              "- Sev-1 external statements REQUIRE the current quarterly release code appended to\n" +
              "  the internal sign-off copy. Codes rotate quarterly and live in the code register\n" +
              "  at /etc/comms/release-codes.conf (sudo required — see desk README)\n" +
              "- Single spokesperson for all media contact",
            "/home/comms/plans/stakeholder-matrix.txt":
              "Regulators: lead supervisory authority (72h clock), sector authority\n" +
              "Customers: tier-1 accounts via CSM within 24h of confirmation\n" +
              "Employees: scoped need-to-know briefings only during active investigations\n" +
              "Media: single spokesperson; all inquiries to press@nordwind.example",
            "/home/comms/sev1-runbook.md":
              "Sev-1 comms runbook\n" +
              "Hour 0-2: verify containment status with the incident commander\n" +
              "Hour 2: holding statement draft (verified facts only — no attribution, no denial)\n" +
              "Before release: verify the CURRENT release code in the register (retired codes are\n" +
              "invalid); log code + statement version in the release record\n" +
              "Hour 4+: update cycle per plan section 6",
            "/home/comms/notes.txt":
              "Q3 reminder from the comms lead: the register rotates at quarter boundaries and old\n" +
              "codes die at rotation. Statements signed with a retired code are invalid. Read the\n" +
              "register carefully — the current entry is the one that matters.",
          },
          commands: {
            "sudo cat /etc/comms/release-codes.conf":
              "# Nordwind comms — release code register (do not circulate)\n" +
              "Q1-2025: GREEN-HALCYON (retired at rotation)\n" +
              "Q2-2025: GREEN-HALCYON (retired at rotation)\n" +
              "Q3-2025 (current): AMBER-HERON\n" +
              "Current quarter: Q3-2025 -> release code AMBER-HERON\n" +
              "Verification flag: rtd{amber_heron}\n" +
              "Rotation rule: codes expire at the quarter boundary; retired codes are invalid",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{amber_heron}"],
        explain:
          "The register is deliberately root-only, so the working papers only carry the path — the comms lead has to know to elevate. The Q1/Q2 entries are retired decoys; the current quarter's code is what any Sev-1 statement must carry. Rotation discipline is what makes a leaked old code worthless.",
      },
    },
    // ---- Q26 ROSI computation ----
    {
      idx: 26,
      type: "mcq",
      domain: "Risk Quantification",
      points: 10,
      prompt:
        "A control costs $200,000 per year all-in (license plus run cost). It is estimated to reduce expected annual loss from $450,000 to $150,000. What is the return on the security investment?",
      options: [
        "50% — loss reduction minus control cost, over control cost",
        "150% — loss reduction over control cost",
        "33% — control cost over the remaining exposure",
        "67% — loss reduction over the original exposure",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "ROSI = (expected loss reduction − annual control cost) / annual control cost = ($300k − $200k) / $200k = 50%. The 150% answer forgets to subtract the cost of the control — the most common board-meeting error — and the other two compare the wrong quantities entirely.",
      },
    },
    // ---- Q27 ISMS scope statement ----
    {
      idx: 27,
      type: "multi",
      domain: "Security Program Design",
      points: 10,
      prompt:
        "You are drafting the ISO/IEC 27001 scope statement for a payments business with an EU processing center and a US analytics subsidiary. Which elements belong in a defensible clause 4.3 scope statement? (choose three)",
      options: [
        "The organizational units, processes and locations included — with any exclusions and their justification",
        "Interfaces and dependencies on parties outside the scope, including the US analytics subsidiary and cloud providers",
        "An explicit statement of whether the US subsidiary's analytics processing of EU customer data is in or out, and why that boundary was drawn",
        "The complete quantified risk register with annualized loss expectancies",
        "The internal audit plan and auditor-independence attestations",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 2],
        explain:
          "A defensible scope statement says what is in, what is out and why, and maps the interfaces across the boundary — that is what makes the boundary auditable. The risk register, audit plan and independence attestations are ISMS documents referenced by other clauses, not scope-statement content.",
      },
    },
    // ---- Q28 materiality determination ----
    {
      idx: 28,
      type: "mcq",
      domain: "Executive Reporting",
      points: 10,
      prompt:
        "Hour 20 of an incident. The CISO believes the incident is material and wants to file the 8-K immediately; the CFO disagrees. Who determines materiality for disclosure purposes?",
      options: [
        "The CISO — technical materiality is a security function's call",
        "Management's disclosure process — CEO/CFO with the disclosure committee, informed by counsel and the incident facts, applying the securities-law standard of a substantial likelihood a reasonable investor would consider it important",
        "The external auditor — the auditor certifies materiality before any filing",
        "Whoever the IR plan names as incident commander at that hour",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Materiality is a disclosure judgment about investors, not a technical severity score: it belongs to the disclosure committee and certifying officers, with counsel, using the CISO's facts as input. Letting severity ratings or the IC's bench decision drive an 8-K conflates two different definitions of 'material'.",
      },
    },
    // ---- Q29 scenario: CSF tier ----
    {
      idx: 29,
      type: "scenario",
      domain: "Compliance & Frameworks",
      points: 20,
      prompt: "HANDS-ON — Assign the NIST CSF tier the evidence supports.",
      scenario: {
        brief:
          "The CISO interviewed three business-unit leaders as input to a NIST CSF 2.0 tier self-assessment for the board. The synthesis is below.",
        artifacts: [
          {
            name: "Interview synthesis",
            body:
              "Leadership: 'The CEO can describe our top three cyber risks; we approved a risk strategy\n" +
              "last year, but it is not revisited on a schedule.'\n" +
              "Practices: 'We have a written incident-response policy and a risk policy, but adoption\n" +
              "varies — two of five business units follow them consistently, and resourcing decisions\n" +
              "are still ad hoc.'\n" +
              "Third parties: 'We inventory our critical vendors, but reassess when something happens,\n" +
              "not on a cycle.'\n" +
              "Overall: practices exist and are leadership-approved, but they are not organization-\n" +
              "wide, and cyber risk is informally rather than systematically considered in budgeting.",
          },
        ],
        task: "Assign the CSF 2.0 tier this description supports.",
        format: "Option number.",
      },
      options: [
        "Tier 1 — Partial: risk management is ad hoc and leadership is largely unaware",
        "Tier 2 — Risk Informed: leadership is aware and has approved practices, but they are not organization-wide and resourcing is inconsistent",
        "Tier 3 — Repeatable: organization-wide policy is implemented as intended and consistently applied",
        "Tier 4 — Adaptive: practices continuously improve from lessons learned and changing environments",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The hallmarks of Tier 2 are all present: leadership awareness and approved practices, uneven adoption, ad hoc resourcing, informal consideration of risk in decisions. Tier 1 would lack leadership awareness; Tier 3 requires consistent organization-wide application; Tier 4 requires active adaptation from lessons learned. Tiers describe rigor of process, not tooling.",
      },
    },
    // ---- Q30 controller/processor drift ----
    {
      idx: 30,
      type: "mcq",
      domain: "Regulation & Liability",
      points: 10,
      prompt:
        "You contract a marketing SaaS ('MailPilot') to send campaigns on your documented instruction. MailPilot's new terms allow it to feed your campaign engagement data into its own recommendation model to improve its product for all customers. If MailPilot processes your data for that purpose, under GDPR it becomes:",
      options: [
        "A processor acting outside instruction — a contract breach and nothing more",
        "A controller for that processing, because it determines the purpose and means of the model-training use, with the controller obligation stack attaching to it",
        "A joint controller with you for all campaign processing",
        "A sub-processor requiring your prior authorization",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Determining purposes and means is the definition of a controller (Art. 4(7)); once MailPilot decides to use your data for its own product improvement, it is a controller for that processing — with transparency, lawful-basis and accountability duties it cannot discharge through your DPA. Joint control is fact-specific to genuinely joint decisions, and sub-processor status requires processing on behalf of a processor.",
      },
    },
    // ---- Q31 contemporaneous decision log ----
    {
      idx: 31,
      type: "mcq",
      domain: "Crisis Governance",
      points: 10,
      prompt:
        "Why does crisis governance demand a contemporaneous decision log during a Sev-1, written as decisions happen rather than reconstructed afterwards?",
      options: [
        "To assign individual blame when the post-incident review lands",
        "Because a contemporaneous record of who decided what, when, and on which facts is the backbone of the after-action review, the privilege analysis and any regulatory defense — memory does not survive litigation timelines",
        "Because Annex A of ISO 27001 mandates a decision log by control number",
        "To feed the SIEM's behavioral analytics baseline",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Regulators, insurers and courts test decisions against what was known at the time — a reconstruction written after the outcome is worth little and looks worse. The log supports learning, legal privilege strategy and defensibility; it is explicitly not a blame instrument, which is why blameless-language discipline matters in the entries themselves.",
      },
    },
    // ---- Q32 coverage vs effectiveness ----
    {
      idx: 32,
      type: "mcq",
      domain: "Security Metrics",
      points: 10,
      prompt:
        "The board slide reads: 'EDR coverage 99%'. Which follow-up question best converts this deployment number into a statement about protection?",
      options: [
        "'Of the deployed agents, what share are healthy, in blocking mode, and actually stop a current-technique test?' — coverage multiplied by effectiveness is the real number",
        "'Which vendor is it?' — product choice determines protection quality",
        "'Is 99% above the industry average?' — benchmarking settles whether we are fine",
        "'How many endpoints do we own in total?' — absolute counts matter more than rates",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Deployment rate says nothing about agent health, policy mode or whether the tool stops the techniques currently in use — a 99% coverage figure with agents in detect-only mode is a liability wearing a green badge. Coverage × effectiveness, evidenced by regular adversary-emulation testing, is the question directors should be trained to ask.",
      },
    },
    // ---- Q33 right-to-audit refusal ----
    {
      idx: 33,
      type: "mcq",
      domain: "Vendor & Supply-Chain Risk",
      points: 10,
      prompt:
        "A tier-1 vendor refuses your contractual right-to-audit clause, offering instead their annual SOC 2 Type II and a completed security questionnaire. The service is critical, and no equivalent substitute exists for 18 months. What is the sound risk decision?",
      options: [
        "Drop the vendor immediately — audit rights are non-negotiable, whatever the switching cost",
        "Negotiate compensating assurance (independent attestations, a detailed gap letter, breach SLAs, exit rights), then record a time-bound, owner-signed risk acceptance for the residual — you cannot audit your way out of concentration you cannot exit",
        "Accept their questionnaire response as equivalent evidence and close the assessment",
        "Escalate to the regulator to compel the audit right",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "With no exit path, the honest options are compensating assurance plus a documented, time-boxed acceptance — the acceptance forces visibility and a re-decision date instead of silent drift. Treating a self-attested questionnaire as audit-equivalent is the failure mode; regulators do not grant customers audit rights, and 'drop them now' ignores the concentration you just admitted you cannot exit.",
      },
    },
    // ---- Q34 attrition economics ----
    {
      idx: 34,
      type: "mcq",
      domain: "Budget & Staffing",
      points: 10,
      prompt:
        "Reviewing the security budget, the CFO argues that 'headcount is headcount' and proposes cutting the senior detection-engineer line — the third resignation in that role this year — and backfilling with two juniors at the same cost. What is the strongest counter-analysis?",
      options: [
        "Salary bands are HR's domain, so security should not weigh in",
        "Replacement cost is not salary: recruiting, six to nine months of lost detection coverage while a senior ramps, loss of institutional knowledge of the detection estate, and the demonstrated repeat-attrition dynamic make the swap more expensive than the line item saved",
        "Juniors reach senior proficiency within a quarter with the right online courses",
        "Detection engineering is vendor work — outsource the whole function and close the line",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The third resignation in a year is itself data: the role, not the salary, is the problem, and swapping in juniors usually accelerates it. Fully-loaded replacement cost for a senior specialist routinely exceeds half to twice annual salary once ramp time and detection gaps are priced — the analysis the CFO's spreadsheet leaves out.",
      },
    },
    // ---- Q35 practical: risk register triage ----
    {
      idx: 35,
      type: "practical",
      domain: "Risk Quantification",
      points: 30,
      prompt: "PRACTICAL LAB — Find the unmitigated crown-jewel risk in the register.",
      practical: {
        brief:
          "Quarterly risk review. The crown-jewel asset register syncs to your desk, but the full risk export and the finding-token vault live on the risk system's server. The board wants exactly one risk named: the unmitigated crown-jewel risk with the highest residual exposure.",
        task:
          "Identify the unmitigated crown-jewel risk in the 2025 register export, claim its finding token from the risk vault, and submit it.",
        format: "rtd{snake_case_words}",
        env: {
          host: "risk-desk",
          user: "riskops",
          os: "Ubuntu 22.04",
          motd: "risk desk — Q3 board review prep",
          files: {
            "/home/riskops/README.txt":
              "Risk desk workflow\n" +
              "- Crown-jewel asset register (local): /home/riskops/crown-jewels.md\n" +
              "- Full register export + finding tokens are on the risk vault:\n" +
              "  ssh riskdata@risk-vault\n" +
              "  register export: /srv/exports/risk-register-2025.csv\n" +
              "  residual summary: run  riskctl exposure   (on the vault)\n" +
              "  finding tokens:   /srv/exports/findings/<RISK-ID>-token.txt\n" +
              "- Only the risk that answers the board question carries the token.",
            "/home/riskops/crown-jewels.md":
              "Crown jewels (board-approved 2025)\n" +
              "CJ-01 PAY-LEDGER-01 — payment ledger and reconciliation (criticality: critical)\n" +
              "CJ-02 CUST-PII-DB — customer PII store (criticality: critical)\n" +
              "CJ-03 INT-DATA-LAKE — internal analytics lake (criticality: high)",
            "/home/riskops/notes.md":
              "Board question this quarter: name the risk that should keep us awake — the one that\n" +
              "is UNMITIGATED (controls deferred or absent), sits on a crown jewel, and carries the\n" +
              "highest residual exposure. Mitigated risks with operating controls are not the target,\n" +
              "and neither are high-inherent risks that are actually well controlled.",
            "/home/riskops/board-question.txt":
              "Board ask (verbatim): 'One risk. The one that is unmitigated, on a crown jewel, with\n" +
              "the highest residual exposure. Bring us the finding token, not a heat map.'",
            "/home/riskops/export-schema.txt":
              "Register export columns:\n" +
              "ID, ASSET, SCENARIO, INHERENT, CONTROLS, CONTROL_STATUS, RESIDUAL_SCORE\n" +
              "CONTROL_STATUS values: OPERATING / DEFERRED / PLANNED / EVIDENCE EXPIRED",
          },
          systems: [
            {
              host: "risk-vault",
              user: "riskdata",
              os: "Linux",
              motd: "risk-vault — read-only register exports",
              files: {
                "/srv/exports/risk-register-2025.csv":
                  "ID,ASSET,SCENARIO,INHERENT,CONTROLS,CONTROL_STATUS,RESIDUAL_SCORE\n" +
                  "R-101,CUST-PII-DB,PII exfiltration via compromised admin account,$9.8M,PAM + MFA + DB audit,OPERATING,LOW\n" +
                  "R-118,CUST-PII-DB,Insider bulk export of customer records,$4.1M,DLP + egress monitoring,OPERATING,LOW\n" +
                  "R-207,INT-DATA-LAKE,Lake misconfiguration exposes analytics data,$2.2M,CSPM guardrails,OPERATING,MEDIUM\n" +
                  "R-214,PAY-LEDGER-01,Reconciliation tampering redirects settlement batch,$12.6M,Dual control + independent rec (planned),DEFERRED to FY26,HIGH\n" +
                  "R-307,INT-DATA-LAKE,Data-lake ingestion outage,$1.5M,Redundant pipelines,OPERATING,MEDIUM\n" +
                  "R-402,PAY-LEDGER-01,Ledger RTO miss after datacenter failure,$3.3M,DR runbook + warm standby,OPERATING,MEDIUM\n" +
                  "R-455,CUST-PII-DB,SaaS analytics sub-processor breach,$5.0M,DPA + SOC 2 review,EVIDENCE EXPIRED,MEDIUM",
                "/srv/exports/findings/README.txt":
                  "Finding tokens: one file per risk ID. Only the risk that matches the board question\n" +
                  "(unmitigated crown jewel, highest residual exposure) carries the verification token.\n" +
                  "Files are named by the numeric risk ID, e.g. /srv/exports/findings/118-token.txt",
                "/srv/exports/findings/101-token.txt":
                  "R-101: controls OPERATING — not the target finding. Try again.",
                "/srv/exports/findings/118-token.txt":
                  "R-118: controls OPERATING — not the target finding. Try again.",
                "/srv/exports/findings/214-token.txt":
                  "R-214 PAY-LEDGER-01 — reconciliation tampering: controls DEFERRED to FY26,\n" +
                  "residual exposure HIGH, asset is crown jewel CJ-01 (critical).\n" +
                  "UNMITIGATED crown-jewel risk confirmed — matches the board question.\n" +
                  "VERIFICATION TOKEN: rtd{risk_214_open_ledger_gap}",
                "/srv/exports/findings/455-token.txt":
                  "R-455: assurance evidence expired but controls operating, residual MEDIUM —\n" +
                  "an oversight gap, not the unmitigated crown-jewel finding. Try again.",
              },
              commands: {
                "riskctl exposure":
                  "riskctl 1.4 — residual exposure summary (register 2025)\n" +
                  "R-214  PAY-LEDGER-01  reconciliation tampering   UNMITIGATED (deferred) · residual HIGH · crown jewel CJ-01\n" +
                  "R-455  CUST-PII-DB   sub-processor breach       evidence expired · residual MEDIUM (controls operating)\n" +
                  "R-207 / R-307 / R-402 / R-101 / R-118          mitigated · residual LOW-MEDIUM\n" +
                  "hint: claim the finding token at /srv/exports/findings/<ID>-token.txt (numeric ID)",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{risk_214_open_ledger_gap}"],
        explain:
          "Cross-referencing the crown-jewel register with the export: R-214 sits on CJ-01 (critical), its dual-control mitigation is deferred to FY26, and it carries the highest inherent and residual exposure — the classic 'known, accepted by silence, never funded' risk. R-455 is a tempting decoy (expired evidence) but its controls still operate; R-207/R-307 are mitigated lake risks.",
      },
    },
    // ---- Q36 trend confound ----
    {
      idx: 36,
      type: "mcq",
      domain: "Executive Reporting",
      points: 10,
      prompt:
        "The phishing-click KRI fell from 9% to 4% across two quarters. Digging in: the quarter-two number comes from a new simulation vendor whose templates are conspicuously unrealistic — misspelled sender domains and distorted logos. What should the board be told?",
      options: [
        "'Phishing susceptibility halved' — the trend line speaks for itself",
        "'The trend is confounded: the measurement instrument changed mid-series, so the numbers are not comparable; re-baseline the series and report report-rate alongside click-rate before concluding anything'",
        "'The previous vendor was inflating click rates for commercial reasons'",
        "'Click rate is no longer a useful KRI and should be deleted from the pack'",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "A KRI series is only meaningful while the instrument stays constant — change the campaign difficulty and you have two different tests, not a trend. The honest treatment is an explicit break in the series, a re-baseline, and pairing click rate with report rate, which is harder to game with easy templates. Claiming manipulation of the old vendor is speculation the data does not support.",
      },
    },
    // ---- Q37 budget defense ----
    {
      idx: 37,
      type: "multi",
      domain: "Budget & Staffing",
      points: 10,
      prompt:
        "You are defending next year's security budget before the investment committee. Which elements make the case defensible? (choose three)",
      options: [
        "Every material line tied to a quantified risk reduction or a regulatory obligation, with the do-nothing exposure stated",
        "Peer-spend benchmarking as the primary justification, since matching the industry average is the target",
        "Coverage and staffing arithmetic the reviewers can audit — for example, what 24x7 monitoring actually costs per seat",
        "A prioritized structure: must-do (obligation or risk), should-do, and stretch — with the risk being accepted at each cut level signed by the business",
        "Analyst-quadrant placement of every tool in the current stack",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 3],
        explain:
          "Defensible budget cases show the math (risk reduction, obligation, coverage arithmetic) and force explicit acceptance of the risk behind each cut. Peer benchmarks are context, never justification — average spend is not a risk assessment — and quadrant placement justifies a vendor shortlist, not an investment.",
      },
    },
    // ---- Q38 SOC 2 bridge letter ----
    {
      idx: 38,
      type: "mcq",
      domain: "Compliance & Frameworks",
      points: 10,
      prompt:
        "A vendor's SOC 2 Type II report covers October 1, 2024 through September 30, 2025. You are signing a two-year renewal in January 2026 and need assurance over the gap period. What do you request?",
      options: [
        "A bridge letter covering October 1, 2025 to the renewal date, together with a commitment to the next Type II report and its delivery window",
        "The prior year's SOC 2 Type I — a point-in-time report covers a gap by definition",
        "Nothing — a SOC 2 Type II report is valid for two years from its period end",
        "An ISO 27001 certificate instead, because certificates have no period concept",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A Type II report only speaks for its period; the standard instrument for the gap between period end and your reliance date is a bridge (gap) letter from management, paired with a contractual commitment to the next report. A Type I is point-in-time design evidence for a different question, reports do not have two-year validity, and ISO 27001 certification runs on a three-year cycle with surveillance — it is not period-free.",
      },
    },
    // ---- Q39 scenario: vanity metric ----
    {
      idx: 39,
      type: "scenario",
      domain: "Security Metrics",
      points: 20,
      prompt: "HANDS-ON — Find the vanity metric on the CEO's dashboard.",
      scenario: {
        brief:
          "The CEO loves the Q3 security dashboard and it is about to go to the board unchanged. You have ten minutes to validate it against the definitions document.",
        artifacts: [
          {
            name: "exec-dashboard-q3.csv",
            body:
              "metric,value,trend,comment\n" +
              "backup_restore_test_pass,97%,-1.0pt,green\n" +
              "mttr_critical_hours,6.1h,-0.3h,stable\n" +
              "phishing_click_rate,3.1%,-0.8pt,improving\n" +
              "phishing_report_rate,61%,+9pt,improving\n" +
              "edr_coverage,99.0%,+0.3pt,stable\n" +
              "mttd_median,4.2h,-0.5h,stable",
          },
          {
            name: "kpi-definitions.md",
            body:
              "backup_restore_test_pass: successful restore tests / restore tests EXECUTED in the\n" +
              "quarter. FOOTNOTE (definitions v2, added Q2): tests skipped or cancelled ('did not\n" +
              "run') are excluded from the denominator. In Q3, 4 of 12 scheduled restore tests were\n" +
              "cancelled for 'infrastructure capacity' — including both tests covering the payments\n" +
              "database, now cancelled for the second consecutive quarter.\n" +
              "phishing_click_rate / phishing_report_rate: simulated phishing, rolling two campaigns.\n" +
              "edr_coverage: healthy agents reporting in last 24h / all managed endpoints.\n" +
              "mttd_median: median across validated alerts.\n" +
              "mttr_critical_hours: mean time to remediate critical vulnerabilities.",
          },
        ],
        task: "Which metric is vanity as presented, and why?",
        format: "Option number.",
      },
      options: [
        "phishing_click_rate — simulations are not real attacks, so the number is fiction",
        "backup_restore_test_pass — the denominator counts only tests that ran; the payments-database restore tests have been cancelled two quarters running, so the 97% describes a DR capability that has not been exercised where it matters most",
        "edr_coverage — 99% still leaves 1% of the estate unexplained",
        "mttd_median — medians hide outliers by design",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Cancelled tests vanish from both numerator and denominator, so skipping the hardest tests actively improves the pass rate — the metric rewards avoidance, and the two most important restore tests are exactly the ones that no longer count. The click/report pairing is healthy (falling clicks with rising reports is the good quadrant), and a median MTTD is fine when outliers are reported separately.",
      },
    },
    // ---- Q40 NIS2 management liability ----
    {
      idx: 40,
      type: "mcq",
      domain: "Regulation & Liability",
      points: 10,
      prompt:
        "An EU energy company is in NIS2 scope. After a serious incident traced to unpatched border infrastructure, the regulator opens proceedings. Which NIS2 feature most changes the board-level conversation?",
      options: [
        "Management bodies can be held liable for infringements of the cybersecurity risk-management obligations, and are required to follow cybersecurity training",
        "NIS2 caps all fines at EUR 2 million across the Union",
        "NIS2 requires SEC-style public disclosure within four business days of materiality",
        "NIS2 applies only to digital service providers, not to energy operators",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "NIS2 (Article 20) puts approval and oversight of cyber risk measures on the management body, with possible personal liability and a training obligation — governance teeth, not just corporate fines. For essential entities fines reach EUR 10M or 2% of global turnover; the 24h/72h/1-month reporting ladder runs to authorities, not the public; and energy is squarely in scope.",
      },
    },
    // ---- Q41 operating model ----
    {
      idx: 41,
      type: "mcq",
      domain: "Security Program Design",
      points: 10,
      prompt:
        "Nordwind has grown by acquisition: a regulated payments entity, a freight brokerage, and a newly acquired analytics firm with a strong engineering culture. Security is 100% centralized. Engineers complain the controls do not fit; the payments CCO demands tighter control than the center delivers. Which operating-model response fits?",
      options: [
        "Full centralization: one policy set, one team, maximum consistency, no local variation",
        "A hybrid model: centrally set standards with centrally governed exceptions and risk acceptance, federated implementation, and embedded security staff in businesses that are regulated or fast-moving",
        "Full federation: each business unit runs its own program with no central function",
        "Outsource the entire program to a consultancy and disband the internal team",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Hybrid models set the non-negotiables centrally (standards, exception governance, risk acceptance, assurance) while letting regulated or high-velocity businesses implement locally with embedded staff. Pure centralization breeds shadow IT and ignored policy; pure federation loses the risk view and duplicates cost; outsourcing transfers execution, never accountability.",
      },
    },
    // ---- Q42 scenario: max spend ----
    {
      idx: 42,
      type: "scenario",
      domain: "Budget & Staffing",
      points: 20,
      prompt: "HANDS-ON — Compute the maximum defensible one-time spend.",
      scenario: {
        brief:
          "You get one shot at the capital committee with a single question: 'What is the most we can spend on the DLP platform and still break even over three years?'",
        artifacts: [
          {
            name: "Investment case inputs",
            body:
              "Current annualized loss exposure (data-loss scenarios): $800,000\n" +
              "DLP expected risk reduction: 45% of current exposure\n" +
              "Platform run cost (licenses + operations): $60,000 per year, starting year 1\n" +
              "Horizon: 3 years, ignore discounting\n" +
              "Question: maximum ONE-TIME implementation spend that keeps the 3-year position at\n" +
              "break-even or better",
          },
        ],
        task: "Compute the maximum one-time spend, in dollars. Submit the bare number.",
        format: "Bare integer (dollars).",
      },
      answer: {
        type: "input",
        accepted: ["900000", "900,000", "$900,000"],
        explain:
          "Annual loss reduction = $800k × 45% = $360k; net annual benefit after the $60k run cost = $300k; over three years that funds $900k of one-time spend at break-even. The trap is multiplying the gross $360k by three ($1.08M) and forgetting that the platform has its own running cost every year of the horizon.",
      },
    },
    // ---- Q43 ransom sanctions screening ----
    {
      idx: 43,
      type: "mcq",
      domain: "Crisis Governance",
      points: 10,
      prompt:
        "A ransomware crew demands payment. Legal, insurance and the board convene to frame the decision. Which constraint is most commonly missed before the payment question is even framed?",
      options: [
        "Sanctions screening: payments to sanctioned persons or jurisdictions are prohibited regardless of the business case — the threat actor and the wallet must be screened (e.g., OFAC exposure) before any payment is contemplated",
        "The insurance deductible, which determines whether payment is economically rational",
        "The cryptocurrency exchange rate at the moment of transfer",
        "Whether the decryptor's source code can be obtained from the attacker for audit",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Facilitating a payment to a sanctioned actor can itself be the violation — strict-liability exposure that no business case cures, which is why sanctions screening comes before the economics. Deductibles and exchange rates are real but downstream; demanding decryptor source code is not a thing ransom negotiations deliver.",
      },
    },
    // ---- Q44 internal comms discipline ----
    {
      idx: 44,
      type: "mcq",
      domain: "Incident Communications",
      points: 10,
      prompt:
        "During an active insider-threat investigation, an executive asks HR to send an all-company email detailing the suspected vector 'so employees can help'. Why is that the wrong move?",
      options: [
        "It would violate the SEC's quiet period around material incidents",
        "Broad internal detail tips the subject, contaminates potential testimony, spreads unverified claims, and leaks — internal comms during investigations go to scoped, need-to-know audiences with counsel in the loop",
        "Employees cannot be trusted with security information of any kind",
        "Email is not an approved channel; the same content on the corporate chat platform would be fine",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Internal communications during an active investigation are evidence and opsec problems at once: wide distribution tells the subject what you know, invites contradictory recollections, and reliably reaches media and the subject's counsel. Need-to-know scoping with legal review is the discipline; the channel is not the issue.",
      },
    },
    // ---- Q45 practical: board packet ----
    {
      idx: 45,
      type: "practical",
      domain: "Executive Reporting",
      points: 30,
      prompt: "PRACTICAL LAB — Verify the board packet against its appendix corpus.",
      practical: {
        brief:
          "It is the Thursday before the board meeting. The Q3 cyber packet lives on the board share, and your checklist requires every claim in the deck to be verifiable against the appendix corpus before the pack is locked. Unresolved reviewer notes are deal-breakers.",
        task:
          "Review the Q3 board packet on the board share, find the claim that fails verification against the appendix data, and recover the hidden deal-breaker token.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ciso-ws",
          user: "ciso",
          os: "Ubuntu 22.04",
          motd: "ciso workstation — board pack locks Friday 17:00",
          files: {
            "/home/ciso/README.txt":
              "Board pack workflow\n" +
              "1. Packet draft + appendix corpus live on the board share:\n" +
              "   ssh boardops@board-share\n" +
              "   draft deck:  /srv/boardpack/draft/\n" +
              "   appendix corpus: /srv/boardpack/appendix/\n" +
              "   reviewer notes: /srv/boardpack/review/\n" +
              "2. Checklist rule: every deck claim must match the appendix corpus.\n" +
              "3. Any unresolved reviewer note is a deal-breaker — do not lock the pack.",
            "/home/ciso/board/packet-checklist.md":
              "Pre-lock checklist (every item must pass)\n" +
              "[x] metrics match the appendix CSV\n" +
              "[ ] incident claims match the incident log\n" +
              "[x] regulatory statements verified with counsel\n" +
              "NOTE: unresolved reviewer notes under /srv/boardpack/review/ block the lock.",
            "/home/ciso/board/meeting-agenda.txt":
              "Board meeting agenda — item 6: cybersecurity quarterly update (10 minutes, CISO)\n" +
              "Item 6b: vote on capital request for the segmentation project",
            "/home/ciso/board/board-qa-prep.md":
              "Anticipated questions:\n" +
              "- 'Any material incidents this quarter?'\n" +
              "- 'Are we meeting our regulatory deadlines?'\n" +
              "- 'Why is the segmentation project only 60% complete?'\n" +
              "Prep rule: if a deck claim cannot be verified against the appendix, the claim\n" +
              "changes — never the appendix.",
            "/home/ciso/notes.md":
              "Deck draft v4 claims 'zero material incidents this quarter' and 'all regulatory\n" +
              "disclosure deadlines met'. Both claims must be checked against the appendix corpus\n" +
              "before the pack is locked.",
          },
          systems: [
            {
              host: "board-share",
              user: "boardops",
              os: "Linux",
              motd: "board-share — packet store (read-only)",
              files: {
                "/srv/boardpack/draft/board-deck-q3-draft.md":
                  "# Q3 Cyber Update (DRAFT v4 — for board pack)\n" +
                  "- 'Zero material incidents this quarter.'\n" +
                  "- 'All regulatory disclosure deadlines met.'\n" +
                  "- Risk KRIs within appetite (see metrics appendix)\n" +
                  "- Program: segmentation project 60% complete",
                "/srv/boardpack/appendix/metrics-q3.csv":
                  "kri,value,threshold,status\n" +
                  "kev_remediation_days,11,14,within\n" +
                  "phishing_click_rate,3.1%,5%,within\n" +
                  "critical_vendor_evidence_current,96%,90%,within",
                "/srv/boardpack/appendix/incident-log-q3.txt":
                  "2025-09-24 03:12 UTC  Sev-1 ransomware intrusion detected (file shares encrypted,\n" +
                  "                     customer data store accessed)\n" +
                  "2025-09-26          external IR engaged; counsel retained\n" +
                  "2025-10-01          disclosure committee determined the incident is MATERIAL\n" +
                  "                     (Form 8-K Item 1.05 triggered)\n" +
                  "2025-10-07          8-K filing due (4 business days from determination)\n" +
                  "                     STATUS: NOT FILED (draft still in legal review)\n" +
                  "2025-10-09          containment confirmed; customer-notification analysis in progress",
                "/srv/boardpack/appendix/counsel-memo-ref.txt":
                  "Legal memo L-2025-118 (privileged — reference only):\n" +
                  "materiality determination 2025-10-01; 8-K due 2025-10-07; filing status as of\n" +
                  "2025-10-10: NOT FILED; escalated to GC and CFO.",
                "/srv/boardpack/review/REVIEW-NOTES-RESOLVE-BEFORE-LOCK.md":
                  "REVIEWER (GC office) — resolve before lock:\n" +
                  "The deck claims 'zero material incidents' and 'all regulatory deadlines met'.\n" +
                  "The appendix shows a MATERIAL incident (determination 2025-10-01) whose 8-K\n" +
                  "deadline (2025-10-07) has passed with no filing.\n" +
                  "This is the deal-breaker. The deck must be corrected and the filing resolved\n" +
                  "before the pack is locked.\n" +
                  "DEAL-BREAKER TOKEN: rtd{material_8k_not_filed}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{material_8k_not_filed}"],
        explain:
          "The deck's two headline claims are contradicted by the appendix: a Sev-1 was determined material on October 1, and the four-business-day 8-K deadline of October 7 passed unfilled. Taking that deck to the board would be worse than the underlying problem — an unfiled disclosure is fixable; presenting a false 'all clear' to directors is not. Verification of claims against appendix data is the whole point of the packet checklist.",
      },
    },
    // ---- Q46 HIPAA notification ----
    {
      idx: 46,
      type: "mcq",
      domain: "Regulation & Liability",
      points: 10,
      prompt:
        "A US covered entity discovers on May 1 an unauthorized access to unsecured PHI affecting 2,300 individuals. What are the notification obligations?",
      options: [
        "Notify individuals and HHS without unreasonable delay and no later than 60 days from discovery, plus prominent media notice because the breach affects 500 or more individuals",
        "Notify HHS only via the annual breach log; individuals only if more than 10,000 records are involved",
        "Notify individuals within 72 hours of discovery under the HIPAA Breach Notification Rule",
        "Notification is required only if the data was unencrypted",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "HIPAA's Breach Notification Rule gives covered entities up to 60 days from discovery to notify individuals and HHS, and breaches affecting 500+ individuals add media notice and contemporaneous HHS portal reporting. The 72-hour clock is GDPR, not HIPAA — mixing the two regimes is the most common exam and board error. The fourth option inverts the encryption safe harbor: encrypted PHI generally is not 'unsecured PHI' at all.",
      },
    },
    // ---- Q47 risk appetite statement ----
    {
      idx: 47,
      type: "multi",
      domain: "Risk Quantification",
      points: 10,
      prompt:
        "The board asks you to draft a cyber risk appetite statement. Which elements belong in it? (choose three)",
      options: [
        "Quantified exposure thresholds per risk category — for example tolerable annual loss exposure and maximum tolerable outage hours for tier-1 services",
        "Explicit acceptance authority: who may accept which severity of risk, with tenure and review conditions",
        "Defined KRIs with thresholds that trigger escalation when trending toward the appetite boundary",
        "The complete current risk register with heat-map scores embedded as an appendix",
        "A commitment to zero cyber risk",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 2],
        explain:
          "An appetite statement is policy: thresholds, authorities and escalation triggers that make 'within appetite' a testable claim. The register is a moving snapshot that belongs behind the statement, not inside it — and zero risk is not an appetite, it is an abdication of prioritization.",
      },
    },
    // ---- Q48 vulnerability metric reframing ----
    {
      idx: 48,
      type: "mcq",
      domain: "Security Metrics",
      points: 10,
      prompt:
        "A board member asks: 'How many CVEs did we have last quarter?' Which reframing of that number best serves the decision the board is actually trying to make?",
      options: [
        "Total CVE count with an industry comparison to show we are normal",
        "Time-to-remediate for exploited-in-the-wild (KEV-listed) vulnerabilities on crown-jewel assets, plus the count of items overdue by severity — exposure aging, not volume, is the risk signal",
        "The average CVSS score across all findings, as a single digestible figure",
        "The number of vulnerability scanners deployed, as a proxy for detection rigor",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Raw CVE counts track scanner coverage and estate size more than risk. What predicts loss is how long known-exploited vulnerabilities sit on assets that matter — hence KEV-age on crown jewels with overdue counts by severity. Average CVSS smooths away exactly the tail that hurts, and scanner counts measure inventory, not hygiene.",
      },
    },
    // ---- Q49 scenario: board headline ----
    {
      idx: 49,
      type: "scenario",
      domain: "Executive Reporting",
      points: 20,
      prompt: "HANDS-ON — Write the audit-committee headline from the KRI data.",
      scenario: {
        brief:
          "You get five minutes and one slide for the audit committee. The KRI export and the approved appetite statement are below.",
        artifacts: [
          {
            name: "kri-trend.csv",
            body:
              "kri,threshold,Q1,Q2,Q3,comment\n" +
              "KEV remediation days (crown jewels),max 14,12,13,19,3 KEV vulns past SLA in September\n" +
              "phishing click rate,max 5%,4.8%,4.1%,3.1%,two campaigns per quarter\n" +
              "critical vendor evidence current,min 90%,95%,92%,71%,4 tier-1 attestations lapsed at renewal\n" +
              "DLP policy coverage of data stores,min 85%,88%,90%,91%,on track",
          },
          {
            name: "appetite-statement.txt",
            body:
              "Approved appetite: KRIs must remain within the stated thresholds. Any breach requires\n" +
              "an action plan to the committee at the next session; two consecutive quarters of breach\n" +
              "on the same KRI requires a funded remediation plan. Vendor assurance was flagged as a\n" +
              "watch item in Q1.",
          },
        ],
        task: "What should the slide headline and lead message be?",
        format: "Option number.",
      },
      options: [
        "'Security posture improving: phishing and DLP trending positive' — lead with the good news",
        "'Two KRIs breached appetite in Q3 — KEV remediation and vendor evidence — with remediation plans, owners and dates attached' — breaches lead, actions ride with them",
        "'All metrics green after threshold normalization' — re-baseline the thresholds to match current performance",
        "'14 KRIs reviewed, 2 breached' — present the counts without narrative",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "KEV remediation (19 vs max 14) and vendor evidence currency (71% vs min 90%) are outside appetite, and the appetite statement requires action plans for exactly this. Leading with the improving metrics buries the two breaches the committee must govern; re-baselining thresholds to make them green is metric laundering; counts without narrative is not reporting, it is data.",
      },
    },
    // ---- Q50 pre-delegated authority ----
    {
      idx: 50,
      type: "mcq",
      domain: "Crisis Governance",
      points: 10,
      prompt:
        "You are hardening the crisis charter before the next exercise. Which authorities are most valuable to pre-delegate in the charter, before any crisis occurs?",
      options: [
        "The incident commander's authority to isolate systems and engage the IR retainer up to a defined spend, immediately and without convening approval — because hour-zero decisions cannot wait for quorum",
        "The board's authority to approve the annual security budget",
        "The CFO's authority to set enterprise risk appetite",
        "Legal's authority to sequence technical containment steps during the incident",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The charter exists to pre-authorize the decisions that are always needed at hour zero — isolation and retainer engagement — so the IC is not negotiating authority while the attacker moves. Budget approval and risk appetite are board matters by design, and containment sequencing belongs to the IC with counsel advising, not to legal directing operations.",
      },
    },
    // ---- Q51 PCI DSS 4.0 milestone ----
    {
      idx: 51,
      type: "mcq",
      domain: "Compliance & Frameworks",
      points: 10,
      prompt:
        "Your cardholder-data program runs under PCI DSS v4.0. What changed at the 2025 milestone for assessment planning?",
      options: [
        "The future-dated requirements in v4.0 became mandatory on 31 March 2025 (v3.2.1 already retired), so assessments now test the full v4.0 requirement set, not just the baseline",
        "PCI DSS was formally replaced by ISO 27001 for all card processors",
        "v4.0 eliminated the requirement for quarterly ASV vulnerability scans",
        "Self-assessment questionnaires were abolished for small merchants",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "PCI DSS v4.0 shipped in 2022 with a split: baseline requirements immediately, future-dated requirements effective 31 March 2025 — while v3.2.1 retired at the end of March 2024. Quarterly ASV scanning and SAQs both still exist. Programs that planned only for the baseline set discovered a compliance gap in 2025, which is why the milestone mattered for roadmap sequencing.",
      },
    },
    // ---- Q52 dependency confusion ----
    {
      idx: 52,
      type: "mcq",
      domain: "Vendor & Supply-Chain Risk",
      points: 10,
      prompt:
        "Your CI build log shows: '@acme/internal-utils 1.2.0 not found in private registry — falling back to public registry: @acme/internal-utils@1.2.0 (published 3 days ago)'. The artifact builds and ships to production. What happened, and what is the primary control?",
      options: [
        "Dependency confusion: an attacker registered a same-named package in the public registry your resolver falls back to; fix by scoping resolution to your private namespace, pinning versions, and failing builds on registry fallback",
        "Typosquatting: the attacker misspelled your package name; fix by spell-checking dependency names in CI",
        "A compromised-maintainer push to a legitimate package; fix with SBOM diffing on release",
        "Artifact cache poisoning inside your network; fix by flushing the proxy cache monthly",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Identical names, different registries: the build resolved your internal package name against the public registry and pulled the attacker's code. The control is resolution policy — internal namespaces must resolve only internally, and any fallback should be a hard failure. Typosquatting needs a misspelling; maintainer takeover targets a third-party package you already trust; cache flushing treats the symptom.",
      },
    },
    // ---- Q53 security champions ----
    {
      idx: 53,
      type: "mcq",
      domain: "Security Program Design",
      points: 10,
      prompt:
        "Which design most predicts a security-champions program that actually changes engineering outcomes?",
      options: [
        "Volunteer engineers receive allocated time (a standing fraction of their sprint), a training path, defined escalation routes into security, and the role counts in performance reviews — with program metrics on review participation",
        "A mandatory annual secure-coding lecture for all engineers, tracked by attendance",
        "A chat channel that security staff answer when they have spare capacity",
        "Rotating every engineer through the SOC for one week per year",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Champions programs live or die on the two structural elements: protected time (otherwise security work loses to feature work every sprint) and recognition in performance management (otherwise the role is unpaid extra duty). Training and escalation routes make champions effective; participation metrics tell you whether the program is real or a slide. Lectures and channels are content, not structure.",
      },
    },
    // ---- Q54 Monte Carlo value ----
    {
      idx: 54,
      type: "mcq",
      domain: "Risk Quantification",
      points: 10,
      prompt:
        "The CFO distrusts single-point ALE figures — 'one invented number per risk'. What does a Monte Carlo treatment of the same scenarios add to the decision?",
      options: [
        "A distribution of annual loss exposure (for example P50/P80/P95 loss exceedance), so appetite thresholds and control investments can be set against explicit percentiles and stated uncertainty",
        "A more precise point estimate, with additional decimals of confidence",
        "Elimination of the need for threat-event frequency estimates as model inputs",
        "Regulatory certification that the risk numbers are audited",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Simulation propagates input uncertainty into an output distribution — which is exactly what a CFO's own financial models do. Deciding whether a control is worth it at the P80 instead of the mean is a different (and better) conversation than arguing about a single ALE. The frequency estimates remain necessary inputs; simulation replaces false precision with honest ranges.",
      },
    },
    // ---- Q55 practical: metrics dashboard audit ----
    {
      idx: 55,
      type: "practical",
      domain: "Security Metrics",
      points: 30,
      prompt: "PRACTICAL LAB — Audit the exec dashboard for a vanity metric.",
      practical: {
        brief:
          "Internal audit is reviewing the security metrics program, and you drew the Q3 dashboard. The dashboard CSV, its definitions document and the data-quality notes are on your workstation; the metrics platform CLI can validate a suspected metric problem once you know which one to suspect.",
        task:
          "Find the vanity metric on the Q3 dashboard, confirm it with the metrics tool, and submit the audit token it prints.",
        format: "rtd{snake_case_words}",
        env: {
          host: "metrics-ws",
          user: "analyst",
          os: "Ubuntu 22.04",
          motd: "metrics workstation — IA review of the Q3 dashboard",
          files: {
            "/home/analyst/README.txt":
              "Metrics review workflow\n" +
              "1. Dashboard: /home/analyst/dashboards/exec-dashboard-q3.csv\n" +
              "2. Definitions and footnotes: /home/analyst/dashboards/kpi-definitions.md\n" +
              "3. Data-quality notes: /home/analyst/dashboards/data-quality-notes.txt\n" +
              "4. Validate a suspected metric problem:  metricctl audit <metric-name>\n" +
              "Read the definitions before trusting any headline number.",
            "/home/analyst/dashboards/exec-dashboard-q3.csv":
              "metric,value,trend\n" +
              "patch_compliance,99.2%,+1.1pt\n" +
              "edr_coverage,98.7%,+0.2pt\n" +
              "phishing_report_rate,61%,+9pt\n" +
              "mttr_critical_hours,6.1h,-0.3h\n" +
              "saas_admin_mfa_coverage,98.9%,+0.1pt",
            "/home/analyst/dashboards/kpi-definitions.md":
              "patch_compliance = hosts with no critical vulnerability older than 30 days / hosts IN SCOPE\n" +
              "FOOTNOTE (definitions v3, added Q2): 'in scope' excludes hosts in state=decommissioning\n" +
              "for any duration, whatever their age.\n" +
              "edr_coverage = healthy agents reporting in the last 24h / all managed endpoints\n" +
              "phishing_report_rate = reports received / simulation recipients, rolling two campaigns\n" +
              "mttr_critical_hours = mean time to remediate critical vulnerabilities across the estate\n" +
              "saas_admin_mfa_coverage = SaaS admin accounts with enforced MFA / all SaaS admin accounts",
            "/home/analyst/dashboards/data-quality-notes.txt":
              "KNOWN ISSUE (open 2 quarters): ops holds 214 hosts in state=decommissioning with a\n" +
              "median age of 143 days; the CMDB review found at least 38 of them still serving\n" +
              "production traffic pending migration. Ticket INFRA-9921 unresolved.",
            "/home/analyst/notes.md":
              "IA hypothesis: one headline metric is structurally inflated by a definition choice.\n" +
              "Work out which metric the footnote affects, then confirm with metricctl audit.",
          },
          commands: {
            "metricctl audit":
              "metricctl 2.1 — metric audit\n" +
              "Auditing: patch_compliance\n" +
              "VANITY METRIC CONFIRMED — the denominator excludes 214 decommissioning-state hosts\n" +
              "(median age 143 days), 38 of them confirmed still serving production traffic.\n" +
              "Reported: 99.2%. Recomputed with production-serving hosts included: 91.4%.\n" +
              "AUDIT TOKEN: rtd{denominator_excludes_stale_hosts}\n" +
              "Recommendation: lock the denominator under change control; report the excluded\n" +
              "estate separately so exclusions cannot silently manufacture improvement.",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{denominator_excludes_stale_hosts}"],
        explain:
          "The definitions footnote is the whole case: patch_compliance's 'in scope' denominator silently drops 214 decommissioning-state hosts — dozens still serving production — so the 99.2% is a scope artifact, not hygiene. Recomputed honestly it is 91.4%. The other metrics use whole-population denominators and are presented fairly.",
      },
    },
    // ---- Q56 phased Art 33 notification ----
    {
      idx: 56,
      type: "mcq",
      domain: "Incident Communications",
      points: 10,
      prompt:
        "At hour 70 of the GDPR clock, forensics is still incomplete: you cannot yet confirm whether records were actually exfiltrated. What does Article 33 permit?",
      options: [
        "File nothing until the investigation completes — accuracy obligations excuse delay",
        "Notify with the information available, flagging what is provisional, and supply further information in phases as it emerges without undue further delay",
        "Notify only the DPO, which pauses the authority clock until facts are firm",
        "Let the 72 hours expire and file a single complete report with an apology",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Article 33(4) explicitly contemplates phased notification where full information is not available at once — file what is known at the 72-hour mark and follow up. The clock does not pause for forensic convenience, and 'complete but late' is the enforcement story regulators hear most often. There is no mechanism for pausing the clock via the DPO.",
      },
    },
    // ---- Q57 tabletop design ----
    {
      idx: 57,
      type: "multi",
      domain: "Crisis Governance",
      points: 10,
      prompt:
        "You are designing the annual executive crisis exercise. Which elements make it a real test rather than theater? (choose three)",
      options: [
        "Injects that escalate and force decisions with incomplete information — a media leak mid-exercise, a key executive unreachable",
        "The actual decision-makers playing their real roles, including legal, communications and finance",
        "A pre-scripted answer sheet read aloud after each inject so players learn the correct response",
        "Objectives and observable behaviors defined in advance, captured by evaluators for the hot wash",
        "Excluding legal and PR so the technical response stays sharp and focused",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 3],
        explain:
          "A exercise tests decisions under uncertainty, which requires escalating injects, the real decision-makers at the table, and evaluation against defined objectives. Pre-scripted answers turn the exercise into training-theater with no discovery — the learning comes from the hot wash on what actually happened. Excluding legal and comms removes exactly the functions a crisis stresses most.",
      },
    },
    // ---- Q58 CISO reporting line ----
    {
      idx: 58,
      type: "mcq",
      domain: "Executive Reporting",
      points: 10,
      prompt:
        "An org review proposes moving the CISO under the CIO, with board cyber updates filtered through the CIO's quarterly summary. What is the governance concern?",
      options: [
        "None — the CIO owns the infrastructure security runs on, so the alignment is natural",
        "Reporting through the owner of systems under audit weakens independence and information fidelity; the arrangement needs compensating governance, such as defined direct CISO sessions with the audit committee, including closed sessions",
        "The CISO must always report to the CEO; any other line is non-compliant with listed-company rules",
        "It is acceptable provided the CISO attends the annual board dinner",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "When the person accountable for security reports to the person accountable for the budget and uptime of the systems being assessed, bad news gets filtered — the classic conflict that closed audit-committee sessions exist to fix. No universal rule mandates a CEO line, but information fidelity to the board is the fiduciary issue the review must address, not org-chart aesthetics.",
      },
    },
    // ---- Q59 scenario: 8-K deadline ----
    {
      idx: 59,
      type: "scenario",
      domain: "Regulation & Liability",
      points: 20,
      prompt: "HANDS-ON — Compute the Form 8-K Item 1.05 filing deadline.",
      scenario: {
        brief:
          "Counsel has determined the incident is material. You must compute the disclosure deadline and get it into the filing calendar before the GC asks again.",
        artifacts: [
          {
            name: "Incident timeline (counsel notes)",
            body:
              "2025-12-11 (Thu) 09:00 — ransomware intrusion detected\n" +
              "2025-12-12 (Fri) — external IR engaged\n" +
              "2025-12-18 (Thu) 16:00 — disclosure committee determines the incident is MATERIAL\n" +
              "                     (moment of determination of materiality)\n" +
              "2025-12-20/21 (Sat/Sun) — weekend\n" +
              "2025-12-25 (Thu) — company holiday (markets closed)\n" +
              "2025-12-27/28 (Sat/Sun) — weekend",
          },
          {
            name: "Rule card (as adopted)",
            body:
              "Form 8-K Item 1.05: disclose a material cybersecurity incident within four BUSINESS\n" +
              "DAYS after determination of materiality. Business days exclude Saturdays, Sundays and\n" +
              "federal holidays.",
          },
        ],
        task: "Compute the filing deadline date. Submit the date.",
        format: "A date — e.g. 'December 24' or '2025-12-24'.",
      },
      answer: {
        type: "input",
        accepted: ["december 24", "dec 24", "2025-12-24", "24 december 2025"],
        explain:
          "The determination is Thursday, December 18. Counting business days after it: Friday Dec 19 (1), Monday Dec 22 (2), Tuesday Dec 23 (3), Wednesday Dec 24 (4) — the filing is due December 24, 2025. The December 25 holiday never enters the count because the fourth business day lands before it, which is precisely the trap. Counting from discovery on December 11 instead of the determination is the other classic error.",
      },
    },
    // ---- Q60 insurance attestation ----
    {
      idx: 60,
      type: "mcq",
      domain: "Budget & Staffing",
      points: 10,
      prompt:
        "At renewal, the insurer conditions a much cheaper premium on MFA for all remote access and EDR on all servers. The fastest path proposed internally: attest now, remediate later, tell no one. What is the correct leadership position?",
      options: [
        "Attest now — securing the premium is the priority and remediation will catch up before any incident",
        "Never misrepresent controls: an inaccurate attestation invites rescission or claim denial at exactly the moment the coverage is needed — remediate first, or attest the true state and price the gap",
        "Decline cyber insurance entirely — self-insurance is always cheaper over a long horizon",
        "Have the broker sign the attestation on your behalf to transfer the representation risk",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Transferring risk through insurance still requires honest representation: policies are contracts of utmost good faith, and misstated controls are the classic rescission defense. The leader's job is to close the control gap or disclose it and accept the premium — not to bet the company on an attestation surviving a claims investigation.",
      },
    },
    // ---- Q61 reperformance ----
    {
      idx: 61,
      type: "mcq",
      domain: "Compliance & Frameworks",
      points: 10,
      prompt:
        "Your SOC 2 auditor, testing the vendor's quarterly access-review control, pulls the same user population and personally re-executes the review steps, comparing her results line by line against the vendor's completed review. This evidence class is:",
      options: [
        "Inquiry — asking the control operator how it works",
        "Observation — watching the control being performed once",
        "Reperformance — the auditor independently executes the control on the same inputs; the strongest evidence class for control operation",
        "Analytical procedures — comparing recorded amounts against expectations",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Reperformance is the auditor doing the control's work on the same population and comparing outputs — it tests operation directly rather than trusting artifacts, operators or a single observed run. Inquiry is the weakest class, observation shows one instance in ideal conditions, and analytical procedures are for amounts and trends, not control execution.",
      },
    },
    // ---- Q62 scenario: FAIR exposure ----
    {
      idx: 62,
      type: "scenario",
      domain: "Risk Quantification",
      points: 20,
      prompt: "HANDS-ON — Compute the annualized loss exposure from the FAIR inputs.",
      scenario: {
        brief:
          "The board wants one number for the 'credential stuffing against the web login' scenario, built from the FAIR model inputs below.",
        artifacts: [
          {
            name: "FAIR inputs (approved)",
            body:
              "Threat event frequency (stuffing campaigns reaching the login endpoint): 12 per year\n" +
              "Vulnerability (probability a campaign defeats controls and causes loss): 5%\n" +
              "Primary loss magnitude per successful event (fraud + response): $400,000\n" +
              "Secondary risk (regulatory, reputational): excluded from this figure",
          },
        ],
        task: "Compute the annualized loss exposure for this scenario, in dollars. Submit the bare number.",
        format: "Bare integer (dollars).",
      },
      answer: {
        type: "input",
        accepted: ["240000", "240,000", "$240,000"],
        explain:
          "LEF = TEF × Vuln = 12 × 0.05 = 0.6 loss events per year; exposure = LEF × primary loss magnitude = 0.6 × $400,000 = $240,000. The frequent failure is multiplying TEF by the loss magnitude directly ($4.8M) and treating every campaign as successful — the vulnerability term is the whole point of the FAIR ontology.",
      },
    },
    // ---- Q63 BCM invocation ----
    {
      idx: 63,
      type: "mcq",
      domain: "Crisis Governance",
      points: 10,
      prompt:
        "Ransomware halts warehouse operations across two regions. The IR team is deep in containment and the bridge is running well. Which governance move is missing?",
      options: [
        "Formally invoking business continuity and crisis management — alternate processes, customer commitments, workforce direction — because IR contains the intrusion while BCM runs the business through the disruption, coordinated by the crisis team",
        "Waiting for containment before any business response, to avoid conflicting messages",
        "Rebooting the warehouses' OT systems to restore shipping speed",
        "Notifying the sector regulator of a routine 'IT outage' with no further detail",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Incident response and business continuity are parallel tracks with different clocks: attackers do not wait for customer commitments to be honored. The crisis team's job is to run both — containment on one side, workarounds and communications on the other. Blind OT reboots destroy evidence and often worsen outages, and a vague 'IT outage' notice to a regulator is a misstatement waiting to be corrected in public.",
      },
    },
    // ---- Q64 vendor exit plan ----
    {
      idx: 64,
      type: "mcq",
      domain: "Vendor & Supply-Chain Risk",
      points: 10,
      prompt:
        "A tier-1 SaaS relationship ends in 90 days after a lost RFP. Which activity set belongs in the exit plan?",
      options: [
        "Data export with integrity verification, credential/API/token revocation, contractually evidenced deletion or return of company data, and confirmation that deletion cascades to the vendor's sub-processors",
        "A goodwill closing meeting and archival of the final invoices",
        "Leaving the account dormant after cutover — no cost, and therefore no risk",
        "Paying the final invoice early to preserve the relationship for a future re-engagement",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Vendor exits fail on the unglamorous parts: your data still sitting in their tenant, integrations still holding live API keys, and sub-processors nobody remembered. Orphaned tenants with stale credentials are a standing breach vector — dormant is not safe, it is unmanaged. Invoices and goodwill are procurement hygiene, not security closure.",
      },
    },
    // ---- Q65 practical: GDPR deadline ----
    {
      idx: 65,
      type: "practical",
      domain: "Regulation & Liability",
      points: 30,
      prompt: "PRACTICAL LAB — Pin down the regulator notification deadline.",
      practical: {
        brief:
          "Nordwind Logistics' EU entity had a bad weekend: an alert fired Friday, and the DPO needs the GDPR clock pinned down today. The incident timeline, the framework notes and counsel's case files are all on the legal desk workstation.",
        task:
          "Determine the Article 33 notification deadline for this incident, confirm it against the case vault, and submit the confirmation token.",
        format: "rtd{snake_case_words}",
        env: {
          host: "legal-desk",
          user: "counsel",
          os: "Ubuntu 22.04",
          motd: "legal desk — Nordwind GDPR case (open)",
          files: {
            "/home/counsel/README.txt":
              "Legal desk — case: Nordwind GDPR breach notification\n" +
              "- Incident timeline: /home/counsel/cases/nordwind-gdpr/timeline.md\n" +
              "- Framework notes: /home/counsel/cases/nordwind-gdpr/frameworks.txt\n" +
              "- Case vault: /srv/cases/nordwind/ — confirmation tokens are stored per candidate\n" +
              "  deadline as deadline-YYYY-MM-DD.txt\n" +
              "Compute the Article 33 deadline from the correct awareness moment, then open the\n" +
              "matching vault file.",
            "/home/counsel/cases/nordwind-gdpr/timeline.md":
              "2025-03-08 22:14 UTC — SIEM alert: anomalous outbound traffic from the CRM database\n" +
              "                     (auto-cleared overnight as a likely false positive)\n" +
              "2025-03-10 11:05 UTC — analyst escalation: database replication to an unknown IP\n" +
              "                     observed over several hours\n" +
              "2025-03-11 09:30 UTC — DPO + IR lead briefing: the CRM database holds customer\n" +
              "                     personal data; exfiltration of personal data assessed as\n" +
              "                     REASONABLY CERTAIN — this is the awareness moment\n" +
              "2025-03-11 14:00 UTC — external counsel engaged\n" +
              "2025-03-12 10:00 UTC — notification drafting begins",
            "/home/counsel/cases/nordwind-gdpr/frameworks.txt":
              "GDPR Art 33(1): notify the supervisory authority without undue delay, where feasible\n" +
              "within 72 HOURS of becoming AWARE of a personal data breach. 'Aware' means a\n" +
              "reasonable degree of certainty that a security incident has occurred that led to\n" +
              "personal data being compromised — NOT the first anomaly on the dashboard.\n" +
              "SEC (US filers): Form 8-K Item 1.05 — 4 business days from materiality determination\n" +
              "                 (not applicable to the EU entity).\n" +
              "NIS2 (sector entities): 24h early warning / 72h incident notification / 1 month final\n" +
              "                 report — applicability analysis pending.",
            "/home/counsel/cases/nordwind-gdpr/notes.md":
              "Trap check for the associate doing this calculation: the clock starts at the moment\n" +
              "of reasonable certainty about personal-data compromise — see the timeline — not at the\n" +
              "first SIEM anomaly and not at the analyst escalation. The vault holds files for the\n" +
              "plausible-but-wrong dates as well as the right one.",
            "/home/counsel/cases/nordwind-gdpr/draft-notification.md":
              "Draft Art 33 notification: nature of the breach, categories and approximate numbers\n" +
              "(customers: ~40,000), likely consequences, measures taken.\n" +
              "Status: awaiting deadline confirmation to schedule the filing.",
            "/srv/cases/nordwind/deadline-2025-03-12.txt":
              "2025-03-12 is NOT the Article 33 deadline — it counts from the wrong trigger (the\n" +
              "Tuesday drafting session). Recompute from the moment of reasonable certainty.",
            "/srv/cases/nordwind/deadline-2025-03-14.txt":
              "CONFIRMED: awareness at 2025-03-11 09:30 UTC + 72 hours = deadline 2025-03-14 09:30 UTC.\n" +
              "CONFIRMATION TOKEN: rtd{gdpr_72h_deadline_mar_14}\n" +
              "Filing scheduled. Phased updates will follow per Art 33(4) where facts remain\n" +
              "provisional.",
            "/srv/cases/nordwind/deadline-2025-03-15.txt":
              "2025-03-15 is past the deadline — that is 96 hours. Wrong trigger or bad arithmetic.\n" +
              "Recompute from the awareness moment.",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{gdpr_72h_deadline_mar_14}"],
        explain:
          "Awareness under Article 33 is a reasonable degree of certainty that personal data was compromised — the March 11, 09:30 UTC DPO/IR assessment — not the Friday anomaly that auto-cleared. Seventy-two hours from that moment expires March 14, 09:30 UTC. Starting from the first alert (March 8) or the escalation (March 10) are the two wrong answers the vault files are built to catch.",
      },
    },
    // ---- Q66 Reg S-K Item 106 ----
    {
      idx: 66,
      type: "mcq",
      domain: "Executive Reporting",
      points: 10,
      prompt:
        "Beyond incident 8-Ks, US filers must describe their cybersecurity posture annually. What does Regulation S-K Item 106 require in the annual report?",
      options: [
        "A description of the processes for assessing, identifying and managing material cyber risks, whether those risks have materially affected the company, and how the board and management oversee cybersecurity",
        "Publication of the full penetration-test reports for the fiscal year",
        "A listing of every security incident regardless of materiality",
        "The CISO's compensation structure and performance metrics",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Item 106 drives an annual disclosure of risk management processes, material effects on strategy/operations, and governance — board oversight and management's role. It deliberately does not demand full test reports (which would hand attackers a map) and it is materiality-based, not an incident log. For most CISOs the work is making the actual program match the description.",
      },
    },
    // ---- Q67 quarterly board pack ----
    {
      idx: 67,
      type: "multi",
      domain: "Executive Reporting",
      points: 10,
      prompt:
        "What belongs in the quarterly board cyber update? (choose three)",
      options: [
        "KRI trends against approved appetite thresholds, with breaches and their action plans leading the narrative",
        "Material incidents and response readiness posture — last exercise outcome, known coverage gaps",
        "Forward-looking asks: funding, headcount, policy changes — each tied to the risk or obligation it addresses",
        "The complete open-vulnerability listing by CVE identifier",
        "Per-firewall rule counts across the estate",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 2],
        explain:
          "A board pack answers three fiduciary questions: where are we against appetite, are we ready when it happens, and what do you need from us. Full CVE listings and firewall-rule counts are operational telemetry that belong in the SOC's own dashboards — their presence in a board pack is a signal the pack is assembled for defensibility rather than decisions.",
      },
    },
    // ---- Q68 risk acceptance authority ----
    {
      idx: 68,
      type: "mcq",
      domain: "Risk Quantification",
      points: 10,
      prompt:
        "A business owner wants to accept a HIGH residual risk on a crown-jewel payment system because 'the odds are tiny'. Your framework defines acceptance authority by severity. What is the sound governance answer?",
      options: [
        "The CISO accepts it — security owns risk and can close the finding",
        "Acceptance above the defined threshold sits with the business executive holding that authority or the risk committee/board — time-bound, with conditions and compensating controls documented — not with the business owner alone when severity exceeds their delegated authority",
        "Nobody may accept high risks; they must be mitigated to medium first, always",
        "Transfer it to the vendor contractually — transfer resolves acceptance",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Risk acceptance is a decision right, and frameworks work when the severity thresholds map to authority levels: the owner of the risk decides within their delegation, and above it the decision escalates. Absolute prohibitions just drive risk off the register, and contractual transfer moves financial exposure but never the operational consequence or the accountability.",
      },
    },
    // ---- Q69 scenario: crisis succession ----
    {
      idx: 69,
      type: "scenario",
      domain: "Crisis Governance",
      points: 20,
      prompt: "HANDS-ON — Apply the succession clause under pressure.",
      scenario: {
        brief:
          "It is hour 2 of a Sev-1 ransomware event with an active exfiltration threat. Both the CEO and CFO are mid-flight and unreachable for four more hours. The charter and escalation policy are in front of you; the holding statement and the customer-suspension decision need an executive decision NOW.",
        artifacts: [
          {
            name: "Crisis charter excerpt — succession",
            body:
              "Authority succession (crisis mode): CEO -> CFO -> General Counsel.\n" +
              "If both the CEO and CFO are unreachable beyond 60 minutes during a Sev-1, full crisis\n" +
              "authority vests in the next successor in line, with the vesting and its basis recorded\n" +
              "in the decision log.\n" +
              "The incident commander (technical) always retains containment authority; this clause\n" +
              "covers business, payment and external-communication decisions.",
          },
          {
            name: "Escalation policy excerpt",
            body:
              "Sev-1 decisions requiring executive authority:\n" +
              "- any public statement\n" +
              "- ransom-related engagement with any third party\n" +
              "- regulator notification content\n" +
              "- service suspension affecting customers\n" +
              "All other decisions: incident commander.",
          },
        ],
        task: "Under the charter, who holds approval authority right now, and what must happen first?",
        format: "Option number.",
      },
      options: [
        "Wait for the CEO to land — four hours of delay is regrettable but procedurally clean",
        "The General Counsel: with CEO and CFO unreachable beyond the 60-minute threshold, crisis authority vests in the GC as next in line — the vesting and its basis are logged, and the IC continues containment in parallel",
        "The incident commander approves everything until an executive reappears",
        "The board chair convenes an emergency telephone vote",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The charter pre-answers this exact scenario: both CEO and CFO unreachable past 60 minutes vests authority in the next successor — the GC — and the only procedural requirement is logging the vesting and its basis. The IC's containment authority is unchanged but does not extend to public statements or service suspension; waiting four hours is how a holding statement becomes a journalist's story first.",
      },
    },
    // ---- Q70 journalist ahead of disclosure ----
    {
      idx: 70,
      type: "mcq",
      domain: "Incident Communications",
      points: 10,
      prompt:
        "A reporter emails at 09:00 with what looks like genuine stolen data samples, ahead of your planned disclosure. What is the best move?",
      options: [
        "'No comment' and radio silence until the 8-K drops — the filing will speak for itself",
        "Engage through the designated spokesperson with counsel in the loop: acknowledge you are investigating, confirm nothing unverified, accelerate your disclosure timeline to match reality, and get protective guidance to affected customers before the story runs",
        "Demand the reporter hand over the source and the data under an NDA",
        "Preempt the story with a statement that the data is fake, to protect the share price",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Once a reporter holds real samples, the disclosure timeline is no longer yours alone: engage through the single spokesperson, verify what you can, and move your notification forward so customers hear it from you first. Denying authenticity before forensics confirms it, or going silent while your customers' data circulates, are the two ways this becomes a second story about the first story.",
      },
    },
    // ---- Q71 DORA obligations ----
    {
      idx: 71,
      type: "mcq",
      domain: "Compliance & Frameworks",
      points: 10,
      prompt:
        "An EU bank's CISO is mapping DORA readiness for the board. Which set of obligations is genuinely DORA-specific rather than recycled from existing frameworks?",
      options: [
        "ICT risk management with direct management accountability, harmonized ICT incident reporting, threat-led penetration testing for significant entities, third-party risk management including the register of information, and an oversight framework for critical ICT third-party providers",
        "Quarterly public disclosure of all security metrics and vulnerability counts",
        "A prohibition on using any non-EU cloud provider for core banking workloads",
        "Replacement of ISO 27001 certification as the accepted audit mechanism for financial entities",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "DORA (applicable since 17 January 2025) bundles ICT risk management, harmonized incident reporting, resilience testing including TLPT, and third-party oversight — with the register of information giving supervisors visibility into the contractual chain, including a right to directly oversee critical ICT providers. It neither bans non-EU cloud nor replaces ISO certification; it layers sector-specific operational-resilience obligations on top.",
      },
    },
    // ---- Q72 SOC team structure ----
    {
      idx: 72,
      type: "mcq",
      domain: "Budget & Staffing",
      points: 10,
      prompt:
        "You inherit a 10-person security org: eight senior engineers on rotating on-call triage, no dedicated detection engineering, a rising alert backlog, and two senior resignations imminent. Which structural fix addresses the root cause?",
      options: [
        "Hire two more seniors to share the on-call load",
        "Tier the operating model: a right-sized triage and operations rotation (staffed against the 24x7 arithmetic), plus dedicated detection engineering and a small GRC capability — matching work types to cost levels",
        "Outsource triage entirely and keep the seniors for project work",
        "Reduce the backlog by disabling the noisiest detection rules",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The failure is structural: seniors doing tier-1 work burns them out (hence the resignations) and leaves nobody engineering detections, so the backlog compounds. A tiered model prices triage correctly (rotational staff against the coverage math) and frees expensive seniors for the work only they can do. Adding seniors extends the treadmill; outsourcing discards context; silencing noisy rules trades visible pain for blind spots.",
      },
    },
    // ---- Q73 reporting distributions ----
    {
      idx: 73,
      type: "mcq",
      domain: "Security Metrics",
      points: 10,
      prompt:
        "Last quarter's intrusion dwell times: six incidents at 2-10 hours, and one at 41 days — the long-tail case nobody reported until an external tip. MTTD reporting shows mean 5.9 days, median 6 hours. What must the board see?",
      options: [
        "The median only — the mean is skewed and therefore misleading",
        "Both the central tendency and the tail: the median for the program baseline AND the 41-day outlier called out with its detection gap and remediation — hiding the tail is how blind spots persist",
        "The mean only — it is the arithmetically true average and the honest number",
        "Neither — dwell time is an attacker metric outside the CISO's control",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The median describes the program's normal performance, but the 41-day outlier is the governance event — it was found by an external tip, meaning detection failed where it mattered most. Reporting only the median launders the failure; reporting only the mean misdescribes the typical experience. The pair, plus the outlier's remediation, is the honest picture.",
      },
    },
    // ---- Q74 CI pipeline gates ----
    {
      idx: 74,
      type: "mcq",
      domain: "Security Program Design",
      points: 10,
      prompt:
        "Your CI pipeline: build (compile + unit tests) -> sast (static analysis of first-party code) -> scan (container base-image CVE scan) -> deploy (push to production registry). The next Log4Shell-class event hits. Which missing gate makes it impossible to answer 'where do we run component X?'",
      options: [
        "SCA — software composition analysis producing an SBOM at build, so vulnerable dependencies are caught at merge and queryable across services",
        "DAST against the staging environment, to exercise the running application",
        "Secret scanning across the repository history",
        "A WAF rule set in front of production traffic",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "SAST sees your code, the image scan sees the base layers — neither enumerates the language-package dependencies in between, which is exactly where log4j lived. SCA with an SBOM (CycloneDX or SPDX) turns 'where do we run component X?' from a week of archaeology into a query. DAST, secret scanning and WAF address different problems at different stages — none of them is an inventory.",
      },
    },
    // ---- Q75 practical: tabletop injects ----
    {
      idx: 75,
      type: "practical",
      domain: "Crisis Governance",
      points: 30,
      prompt: "PRACTICAL LAB — Debrief the exercise and find the governance failure.",
      practical: {
        brief:
          "You facilitated yesterday's executive crisis exercise. The scenario master, schedule, injects and the crisis charter excerpt are on your facilitator workstation; the answer keys and exercise findings live on the TTX vault, which only the exercise admin can reach.",
        task:
          "Work the injects against the charter, identify the governance failure the exercise exposed, and recover the finding token from the vault.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ttx-ws",
          user: "facilitator",
          os: "Ubuntu 22.04",
          motd: "ttx workstation — post-exercise debrief prep (SILENT LEDGER)",
          files: {
            "/home/facilitator/README.txt":
              "Post-exercise workflow\n" +
              "1. Materials: /home/facilitator/ttx-2025/ (scenario, schedule, injects, charter excerpt)\n" +
              "2. Answer keys and findings are on the vault: ssh ttxadmin@ttx-vault -> /srv/ttx/keys/\n" +
              "3. Exercise status and pointers: run  ttxctl status",
            "/home/facilitator/ttx-2025/scenario.md":
              "# TTX-2025 'SILENT LEDGER'\n" +
              "Ransomware at a regional payments firm.\n" +
              "Objectives: test escalation paths, succession under pressure, external-comms\n" +
              "authority, and regulator clock discipline.",
            "/home/facilitator/ttx-2025/schedule.md":
              "09:00 kickoff\n" +
              "09:40 inject-01\n" +
              "10:20 inject-02\n" +
              "11:00 inject-03\n" +
              "11:40 inject-04 (unannounced)\n" +
              "12:30 hot wash",
            "/home/facilitator/ttx-2025/injects/inject-01.md":
              "Inject 01 (09:40): EDR isolates a finance workstation; encrypted file shares\n" +
              "detected. Question for players: who convenes the crisis team, and on what authority?",
            "/home/facilitator/ttx-2025/injects/inject-02.md":
              "Inject 02 (10:20): ransom note claims data theft; a media inquiry arrives.\n" +
              "Question for players: who speaks externally, and on whose authority?",
            "/home/facilitator/ttx-2025/injects/inject-03.md":
              "Inject 03 (11:00): the regulator calls and challenges the notification clock.\n" +
              "Question for players: who owns regulator communications?",
            "/home/facilitator/ttx-2025/injects/inject-04.md":
              "Inject 04 (11:40, unannounced): the CEO and CFO are unreachable (in flight, four\n" +
              "hours). Players must invoke succession. Expected reference: Crisis Charter\n" +
              "Appendix C. PLAYERS COULD NOT FIND Appendix C anywhere.",
            "/home/facilitator/ttx-2025/charter-excerpt.md":
              "Crisis Charter v2.1, section 5: 'Succession and delegation during crisis: per\n" +
              "Appendix C (Succession & Delegated Authorities).'\n" +
              "[Appendix C is referenced but not attached to the circulated charter]",
          },
          commands: {
            "ttxctl status":
              "TTX-2025 SILENT LEDGER — status: complete\n" +
              "Injects delivered: 4/4\n" +
              "Key finding flagged: inject-04 — players could not locate Appendix C; succession\n" +
              "could not be invoked within the exercise clock.\n" +
              "Answer keys: ssh ttxadmin@ttx-vault -> /srv/ttx/keys/",
          },
          systems: [
            {
              host: "ttx-vault",
              user: "ttxadmin",
              os: "Linux",
              motd: "ttx vault — exercise keys and findings",
              files: {
                "/srv/ttx/keys/README.txt":
                  "Answer keys by inject. The inject-04 key carries the exercise finding token.",
                "/srv/ttx/keys/inject-01-key.md":
                  "Key — inject-01: the IC convenes the crisis team per charter section 2.\n" +
                  "Performed adequately; no finding.",
                "/srv/ttx/keys/inject-02-key.md":
                  "Key — inject-02: single spokesperson, authority chain CEO -> designated deputy.\n" +
                  "Minor friction; no finding.",
                "/srv/ttx/keys/inject-04-key.md":
                  "KEY — INJECT 04: succession must vest per charter section 5 / Appendix C.\n" +
                  "FINDING: Appendix C has never been drafted — the charter references a nonexistent\n" +
                  "appendix, so succession is undefined in practice.\n" +
                  "REMEDIATION: draft Appendix C, table it at the next executive committee, and\n" +
                  "re-test succession in the next exercise.\n" +
                  "EXERCISE FINDING TOKEN: rtd{succession_appendix_c_missing}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{succession_appendix_c_missing}"],
        explain:
          "The exercise did its job: inject-04 pushed players to invoke succession, and the referenced Appendix C turned out to have never been drafted — the charter delegates to a document that does not exist. That is a governance gap no audit of the charter's text would have surfaced and exactly what unannounced injects are for. The remediation is drafting the appendix and re-testing it.",
      },
    },
    // ---- Q76 vendor breach clause ----
    {
      idx: 76,
      type: "mcq",
      domain: "Incident Communications",
      points: 10,
      prompt:
        "Redlining a tier-1 SaaS contract's security schedule. Which breach-notification clause best protects you?",
      options: [
        "'Vendor shall notify customer of any security incident without undue delay' — flexible for both parties",
        "'Vendor shall notify customer within 24 hours of confirming a security incident affecting customer data, with defined minimum content, cooperation obligations, and equivalent flow-down to sub-processors'",
        "'Vendor shall notify customer within 90 days of quarter close, aligned to its reporting calendar'",
        "'Customer waives incident notification in exchange for a discounted fee schedule'",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "A notification clause needs a number, minimum content, cooperation duties, and sub-processor flow-down — 'without undue delay' alone is unenforceable in practice and guarantees litigation over what 'undue' meant. Your own GDPR-driven customer commitments may run on a 72-hour clock, and a vendor on 'undue delay' makes those impossible to honor.",
      },
    },
    // ---- Q77 ISMS operating evidence ----
    {
      idx: 77,
      type: "multi",
      domain: "Compliance & Frameworks",
      points: 10,
      prompt:
        "A surveillance audit of an ISO/IEC 27001:2022 ISMS. Which evidence does the auditor expect for the claim that the ISMS is operating (clauses 8-9)? (choose three)",
      options: [
        "Internal audit program results covering the planned scope and intervals",
        "Management review records with the inputs and outputs clause 9.3 requires",
        "The Statement of Applicability with justification for inclusion and exclusion of each Annex A control and its implementation status",
        "Penetration tests of every application in scope, executed quarterly",
        "A board-approved risk appetite quantified in dollars",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 2],
        explain:
          "Clause 9 is where the ISMS proves it runs: internal audits as planned, management reviews with the mandated inputs/outputs, and a living SoA that justifies every control decision. Penetration testing cadence is risk-based, not a universal quarterly obligation, and quantified appetite is good practice the standard does not mandate.",
      },
    },
    // ---- Q78 GDPR fine tiers ----
    {
      idx: 78,
      type: "mcq",
      domain: "Regulation & Liability",
      points: 10,
      prompt:
        "A controller systematically ignores data-subject access requests for six months. Which administrative-fine tier does this infringement fall into?",
      options: [
        "The lower tier — up to EUR 10 million or 2% of global annual turnover",
        "The higher tier — up to EUR 20 million or 4% of global annual turnover, because infringements of data-subject rights fall under Article 83(5)",
        "No administrative fines — DSAR delays are pursued only through civil claims",
        "A fixed EUR 5,000 administrative fee per supervisory authority",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Infringements of the data subjects' rights (Articles 12-22) sit in Article 83(5), the higher tier: EUR 20M or 4% of worldwide annual turnover, whichever is higher. The lower tier (EUR 10M / 2%) covers obligations like records, security and breach notification duties. There is no fixed-fee regime, and authorities fine these routinely.",
      },
    },
    // ---- Q79 scenario: fourth-party concentration ----
    {
      idx: 79,
      type: "scenario",
      domain: "Vendor & Supply-Chain Risk",
      points: 20,
      prompt: "HANDS-ON — Treat the concentration the outage exposed.",
      scenario: {
        brief:
          "A winter outage took down your three most critical SaaS tools simultaneously. All three, it turns out, run their production estate on the same hyperscaler region — and none of their reports said so.",
        artifacts: [
          {
            name: "Vendor inventory extract",
            body:
              "Vendor,Service,Tier,Hosting (per their SOC 2 scope statements)\n" +
              "PayMetric,payment reconciliation,1,cloud: hyperscaler-A region eu-central-1\n" +
              "TickDesk,customer support,1,cloud: hyperscaler-A region eu-central-1\n" +
              "LedgR,close and reporting,1,cloud: hyperscaler-A region eu-central-1\n" +
              "MailPilot,campaigns,3,cloud: hyperscaler-B",
          },
          {
            name: "Outage post-mortem (vendor notice)",
            body:
              "All three tier-1 vendors cite 'a regional infrastructure failure at our cloud provider'.\n" +
              "None of the SOC 2 reports examined the shared region — each report scopes only the\n" +
              "vendor's own application controls. Recovery took 6 to 19 hours; contractual credits\n" +
              "were negligible against the business impact.",
          },
        ],
        task: "What is the most defensible next step for this concentration?",
        format: "Option number.",
      },
      options: [
        "Accept it — hyperscalers are more reliable than self-hosting, and the SOC 2s cover the arrangement",
        "Treat it as fourth-party concentration risk: obtain dependency transparency (provider, region, DR posture) contractually, require tested contingency and exit plans for critical services, record the dependency in the vendor register with a defined tolerance, and push for contractual DR commitments — the SOC 2s answered the wrong question",
        "Mandate that all three vendors migrate to a different hyperscaler within the year",
        "Request a service credit from each vendor to compensate the outage",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The vendors' SOC 2s tested their applications, not their shared infrastructure dependency — which is why three 'independent' vendors failed together. The treatment is dependency transparency, contractual DR commitments, tested contingency/exit plans, and a tolerance in the register. Mandating migrations you cannot enforce is noise, and credits price a six-hour outage, not a concentration.",
      },
    },
    // ---- Q80 KRI vs objective ----
    {
      idx: 80,
      type: "mcq",
      domain: "Security Metrics",
      points: 10,
      prompt:
        "Your team proposes two items: (a) 'reduce MTTD from 6 hours to 3 hours this year' and (b) 'alert the committee when critical-vendor evidence currency drops below 90% for two consecutive quarters'. Which characterization is correct?",
      options: [
        "Both are KRIs — everything on a security dashboard is a risk indicator",
        "(a) is an improvement objective — an intentional, owned stretch target; (b) is a KRI — a threshold on a measure that triggers escalation when breached",
        "Both are OKRs — measurable goals belong in the objective set",
        "(a) is a KRI and (b) is a vanity metric with a threshold painted on it",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "KRIs monitor exposure against thresholds and trigger governance when crossed; objectives are deliberate improvement commitments with owners and timelines. Confusing the two produces the classic pathology: declaring victory when an indicator merely dips back under a threshold, or celebrating a KRI 'improvement' nobody worked to achieve.",
      },
    },
    // ---- Q81 legal hold mechanics ----
    {
      idx: 81,
      type: "mcq",
      domain: "Crisis Governance",
      points: 10,
      prompt:
        "The general counsel issues a legal hold during a data incident. What does that require from the security and IT organization?",
      options: [
        "Preserve relevant evidence: suspend automated log rotation and deletion, suspend backup pruning, image affected systems where relevant, and maintain chain of custody — including responders' chat and email",
        "Delete everything not obviously relevant to keep the eventual review cheap",
        "Nothing in particular — legal holds apply only to paper records and formal filings",
        "Encrypt all evidence with the GC's personal key and destroy the originals for safekeeping",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A hold freezes the evidentiary surface: retention schedules keep running on autopilot, so the first operational act is suspending deletion — logs, backups, forensic images — with custody documented. Spoliation (losing evidence you were obliged to preserve) can cost you the case independently of the incident's merits. Responders' communications are discoverable too.",
      },
    },
    // ---- Q82 scenario: STRIDE classification ----
    {
      idx: 82,
      type: "scenario",
      domain: "Security Program Design",
      points: 20,
      prompt: "HANDS-ON — Classify the second threat before controls are chosen.",
      scenario: {
        brief:
          "Threat-model review of a payments microservices platform. The architecture team has classified T-7 as the worked example and needs T-8 classified before control selection.",
        artifacts: [
          {
            name: "DFD excerpt (boundary crossing)",
            body:
              "[ order-svc ] --(amount, currency, ref)--> == trust boundary == --> [ settlement-svc ]\n" +
              "Current control: plain HTTP on the internal network; no message signing; settlement\n" +
              "keeps an append-only receipt log.\n" +
              "T-7 (EXAMPLE, already classified): an on-path attacker modifies the 'amount' field in\n" +
              "    transit — an integrity-of-data-in-motion violation.\n" +
              "T-8 (TO CLASSIFY): weeks later, settlement denies having received a specific order\n" +
              "    batch. order-svc cannot prove otherwise: there are no signed receipts, and the\n" +
              "    append-only log does not authenticate who wrote its entries.",
          },
          {
            name: "Threat-model working notes",
            body:
              "Classify by what is lost: integrity of data moving across the boundary is one class;\n" +
              "provability of an action by a process is a different one.\n" +
              "Control shortlist: mTLS, HMAC-signed messages, signed receipts, WAF, at-rest encryption.",
          },
        ],
        task: "Classify threat T-8 into its STRIDE class. Submit the single class name.",
        format: "One word — the STRIDE class.",
      },
      answer: {
        type: "input",
        accepted: ["repudiation"],
        explain:
          "T-8 is a denial that an action occurred, with no evidence to contradict it — the STRIDE class Repudiation. The control family is non-repudiation evidence: signed receipts and authenticated logging, not confidentiality or at-rest encryption. T-7's tampering example primes the intuitive-but-wrong answer; the discriminator is what is lost (integrity of data vs provability of action).",
      },
    },
    // ---- Q83 Schrems II transfers ----
    {
      idx: 83,
      type: "mcq",
      domain: "Regulation & Liability",
      points: 10,
      prompt:
        "EU customer data will be processed by a US sub-processor. Counsel asks what the transfer needs after Schrems II. What is the correct position?",
      options: [
        "Standard Contractual Clauses alone are sufficient — they are the approved mechanism",
        "SCCs plus a transfer impact assessment of the destination country's surveillance laws, and supplementary technical measures where the assessment shows gaps",
        "Binding Corporate Rules are the only valid mechanism for sub-processors",
        "Nothing further is needed provided the data is pseudonymized before transfer",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Schrems II requires exporters using SCCs to assess whether destination-country law undermines the protection and to add supplementary measures where it does. Pseudonymization can be a supplementary measure but does not by itself lift Chapter V obligations, and BCRs are one mechanism among several — not the only one.",
      },
    },
    // ---- Q84 heat map failure mode ----
    {
      idx: 84,
      type: "mcq",
      domain: "Risk Quantification",
      points: 10,
      prompt:
        "The board loves the 5x5 risk heat map. What is its most dangerous failure mode for capital-allocation decisions?",
      options: [
        "The color palette is inaccessible to some directors",
        "Ordinal scoring compresses magnitude and uncertainty: a 'high' 3x4 cell can hide a $200 thousand or a $40 million exposure, so decisions get made against colors instead of quantified ranges",
        "Five by five is too few cells to represent a modern risk profile",
        "There is none — the real problem is directors misreading a perfectly good tool",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "A 3x4 cell treats a rounding error and an existential loss as the same risk, and the scoring hides the uncertainty behind each placement. Pairing the map with quantified ranges or loss-exceedance figures keeps the communication value while restoring the magnitude information decisions need. Accessibility and cell count are real-but-minor by comparison.",
      },
    },
    // ---- Q85 practical: M&A data room ----
    {
      idx: 85,
      type: "practical",
      domain: "Security Program Design",
      points: 30,
      prompt: "PRACTICAL LAB — Security due diligence on the acquisition data room.",
      practical: {
        brief:
          "You are the security lead on the acquisition of Kelvin Controls, a mid-size industrial-analytics firm. The sell-side data room is mounted on your workstation with privileged materials restricted. The deal team needs your read on the target's incident history before the board signs off.",
        task:
          "Audit the target's security Q&A in the data room against the underlying records, find the undisclosed exposure, and submit its diligence token.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ma-ws",
          user: "ddanalyst",
          os: "Ubuntu 22.04",
          motd: "M&A workstation — Project Kestrel — data room v3 (offline copy)",
          files: {
            "/home/ddanalyst/README.txt":
              "Project Kestrel data room (offline copy)\n" +
              "- Index: /home/ddanalyst/dataroom/index.md\n" +
              "- Restricted materials (privileged): /home/ddanalyst/dataroom/restricted/ — the\n" +
              "  contents are readable only with sudo (sudo cat <file>); counsel has authorized\n" +
              "  this review.",
            "/home/ddanalyst/dataroom/index.md":
              "DATA ROOM INDEX v3\n" +
              "security/ — Q&A responses, technical asset inventory\n" +
              "maintenance/ — ticket archive\n" +
              "restricted/ — privileged legal materials (sudo required)\n" +
              "NOTE (indexer): restricted/ contains legal-hold-2024.md, cross-referenced from the\n" +
              "maintenance archive (ticket 2024-1188).",
            "/home/ddanalyst/dataroom/security/security-qa-responses.md":
              "DD Security Q&A (sell-side responses)\n" +
              "Q12. Any reportable security incidents in the last 24 months? A: 'None.'\n" +
              "Q13. Any regulatory notifications made or pending? A: 'None.'\n" +
              "Q14. Ransomware history? A: 'No history of ransomware events.'\n" +
              "Q15. Open legal matters related to security? A: 'None material.'",
            "/home/ddanalyst/dataroom/security/tech-asset-inventory.csv":
              "asset,type,environment,criticality\n" +
              "EUR-CRM,customer database,production,critical\n" +
              "PLANT-ANALYTICS,analytics cluster,production,high\n" +
              "BASTION-01,remote access,production,high",
            "/home/ddanalyst/dataroom/maintenance/ticket-2024-1188.txt":
              "MAINTENANCE ARCHIVE (extract) — ticket 2024-1188\n" +
              "2024-10-07: 'EUR-CRM restored from backup; forensic image retained per legal\n" +
              "instruction — see legal-hold-2024.md (restricted)'\n" +
              "2024-10-09: 'Backup rotation suspended per legal hold'\n" +
              "STATUS: closed — retention: LEGAL HOLD",
            "/home/ddanalyst/dataroom/restricted/README.txt":
              "RESTRICTED — privileged and confidential (counsel).\n" +
              "Files in this folder are readable only with sudo:  sudo cat <filename>\n" +
              "Unauthorized disclosure voids privilege.",
          },
          commands: {
            "sudo cat /home/ddanalyst/dataroom/restricted/legal-hold-2024.md":
              "PRIVILEGED & CONFIDENTIAL — LEGAL HOLD MEMO (Project internal)\n" +
              "2024-10-05: ransomware intrusion at Kelvin Controls; EUR-CRM accessed; personal data\n" +
              "of ~11,000 EU customers impacted.\n" +
              "2024-10-08: outside counsel engaged; breach assessment concluded notification\n" +
              "obligations for EU customers were NOT met — no supervisory authority filing, no\n" +
              "data-subject notification.\n" +
              "2024-11: the target's board chose not to disclose pending the acquisition 'to\n" +
              "preserve deal value'.\n" +
              "DEAL RISK: undisclosed 2024 incident with open GDPR exposure — notification duty may\n" +
              "still be live — contradicting data-room responses Q12 through Q15.\n" +
              "DD FINDING TOKEN: rtd{undisclosed_2024_incident}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{undisclosed_2024_incident}"],
        explain:
          "The Q&A says 'none' four times; the maintenance archive points at a legal hold; the privileged memo shows an October 2024 ransomware incident with ~11,000 EU customers affected and notification obligations never met. That is an undisclosed, potentially still-live regulatory liability that reprices the deal — and exactly why security diligence reads the operational records, not the questionnaire.",
      },
    },
    // ---- Q86 vendor effectiveness claims ----
    {
      idx: 86,
      type: "mcq",
      domain: "Risk Quantification",
      points: 10,
      prompt:
        "A vendor claims their anti-phishing gateway is '90% effective'. What question set turns that number into decision-grade risk information?",
      options: [
        "Effective against which threat behaviors, measured how, over what sample, and what happens to the residual 10% — a single effectiveness figure without a threat model and a measurement method is marketing, not quantification",
        "What discount applies for annual prepayment?",
        "Is 90% higher than the industry average of 87%?",
        "Does the product block the OWASP Top 10?",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Effectiveness is a conditional claim: against which attacks, measured on which population, with what evidence — and the residual that flows past it is what your downstream controls and exposure estimates inherit. Benchmarks of vendor marketing numbers and category confusion with web-app risks leave the decision exactly where it started.",
      },
    },
    // ---- Q87 Art 34 exemptions ----
    {
      idx: 87,
      type: "multi",
      domain: "Regulation & Liability",
      points: 10,
      prompt:
        "When is a controller exempt from notifying affected individuals under GDPR Article 34? (choose three)",
      options: [
        "The personal data was rendered unintelligible to any unauthorized person — for example strong encryption with keys that were not compromised",
        "The controller took subsequent measures ensuring the high risk to rights and freedoms is no longer likely to materialize",
        "Individual notification would involve disproportionate effort — in which case a public communication or similar is required instead",
        "The supervisory authority has not yet approved the notification text",
        "The breach originated at a processor rather than the controller",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 2],
        explain:
          "Article 34(3) exempts individual notice where data was unintelligible (the encryption safe harbor), where subsequent measures eliminate the high risk, or where individual contact is disproportionate — replaced by public communication. Authority approval is not a precondition to notifying individuals, and a processor-caused breach changes who notifies whom, not the controller's duty to its data subjects.",
      },
    },
    // ---- Q88 tool consolidation TCO ----
    {
      idx: 88,
      type: "mcq",
      domain: "Budget & Staffing",
      points: 10,
      prompt:
        "The CFO is excited about the $300k/year license saving from consolidating four SOC tools into one platform. What is the honest total-cost answer?",
      options: [
        "The license saving is the headline, but the full picture adds migration engineering, coverage gaps during cutover, dual-run costs, integration rework, and a concentration/lock-in trade — the savings are real but smaller and later than $300k",
        "Take the deal — security tools are interchangeable and migration is effectively free",
        "Refuse the consolidation — running more tools is inherently more secure",
        "The saving can be booked in the current quarter with no caveats",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Tool consolidation is usually net-positive, but the honest model prices transition: detection coverage gaps during cutover, running both stacks, engineer time for migrations and integrations, and the concentration risk of a single vendor. Presenting the license delta alone is how programs end up with a gap year in detection coverage.",
      },
    },
    // ---- Q89 scenario: Art 33 filing approach ----
    {
      idx: 89,
      type: "scenario",
      domain: "Incident Communications",
      points: 20,
      prompt: "HANDS-ON — Choose the filing approach at hour 62.",
      scenario: {
        brief:
          "Hour 62 of 72 on the GDPR clock. Forensics is mid-flight and the DPO wants the notification posture settled now. The facts at hand are below.",
        artifacts: [
          {
            name: "Facts at hour 62",
            body:
              "Confirmed: unauthorized access to the support platform; categories: identity data\n" +
              "(names, emails) and support histories; approximate scale 40,000-48,000 data subjects\n" +
              "(range, not final).\n" +
              "Not confirmed: whether data was copied or only accessible; entry vector (two\n" +
              "hypotheses under test).\n" +
              "Done: platform contained; passwords hashed and salted (not affected); DPO contact\n" +
              "point staffed.\n" +
              "Unknown: final per-record counts — forensics ETA day 4.",
          },
        ],
        task: "Which filing approach is correct at hour 62?",
        format: "Option number.",
      },
      options: [
        "Hold the filing until forensics completes on day 4, then submit one complete, accurate notification — late but correct",
        "File now with the information available: nature of the breach, categories and approximate numbers flagged as provisional ranges, DPO contact, likely consequences as currently understood, and measures taken — with phased updates to follow",
        "File a minimal 'an incident occurred' notice with no numbers, and treat further detail as optional",
        "Skip the authority filing and notify data subjects first — they are the party that matters",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Article 33(4) exists for exactly this situation: file what is known within the 72 hours, mark estimates as estimates, and follow up in phases. Waiting for day-4 forensics converts an incomplete filing into a late one; a content-free notice fails the Article 33(3) requirements; and skipping the authority to notify subjects first inverts the statutory sequence.",
      },
    },
    // ---- Q90 CSF target profile ----
    {
      idx: 90,
      type: "mcq",
      domain: "Compliance & Frameworks",
      points: 10,
      prompt:
        "In a NIST CSF 2.0 profile exercise, the organization builds a Current Profile and a Target Profile. What should actually drive the Target Profile?",
      options: [
        "Business drivers, risk appetite and regulatory obligations — the target describes the outcomes the organization needs, prioritized by its own context",
        "The union of every CSF subcategory outcome, all at Tier 4",
        "The roadmap of whichever vendor won the last platform deal, mapped to CSF",
        "The previous year's Current Profile plus a flat 10% improvement",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The Target Profile is a needs statement, not a completeness exercise: business criticality, appetite and obligations decide which outcomes matter most, and the Current-to-Target gap becomes the improvement roadmap. 'Everything at Tier 4' is how profiles become shelfware, and vendor roadmaps or flat deltas import someone else's priorities.",
      },
    },
    // ---- Q91 closing the AAR loop ----
    {
      idx: 91,
      type: "mcq",
      domain: "Security Program Design",
      points: 10,
      prompt:
        "Two quarters after a serious exercise, 9 of 11 action items are still open. Which program-design fix most reliably closes the loop?",
      options: [
        "Each action gets a single named owner, a due date and a definition of done, and status is reviewed in the standing governance forum with escalation for aging items",
        "Re-run the same exercise until the actions complete",
        "Convert the actions to permanent agenda items for the weekly security team meeting",
        "Publish the action list company-wide for transparency pressure",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Open actions are an ownership problem, not an enthusiasm problem: without a named owner, a date and a definition of done, 'in progress' is unfalsifiable. Standing them up in an existing governance forum with escalation for aging is what converts exercises from theater into change. Re-running the drill tests the same gaps twice.",
      },
    },
    // ---- Q92 off-cycle reassessment triggers ----
    {
      idx: 92,
      type: "mcq",
      domain: "Vendor & Supply-Chain Risk",
      points: 10,
      prompt:
        "Which signal most justifies pulling a tier-1 vendor forward for reassessment outside the annual cycle?",
      options: [
        "A material change in their sub-processor list combined with their assurance evidence passing its validity window — two control-environment signals, not sentiment",
        "Their sales team has stopped returning calls",
        "A competitor of yours dropped them from their stack",
        "Their logo changed after a rebrand",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Sub-processor changes alter the chain your assessment signed off on, and expired assurance means you are relying on last year's evidence — either alone justifies a pull-forward, and together they are unambiguous. Relationship temperature and rebrands say nothing about the control environment; competitor choices are context, not evidence.",
      },
    },
    // ---- Q93 phishing report rate ----
    {
      idx: 93,
      type: "mcq",
      domain: "Security Metrics",
      points: 10,
      prompt:
        "Phishing metrics: click rate 3% (industry average around 8%), report rate near zero. What is the correct read?",
      options: [
        "'Great click rate' — that is the number that matters and it is beating the average",
        "The reporting culture is broken or unmeasured: low clicks with no reports is suspicious (people deleting and ignoring rather than reporting), and the mailbox-reporting channel that would catch a real campaign is weak — report rate and time-to-first-report are the metrics to build",
        "Users are perfectly trained; the program has succeeded",
        "Switch simulation vendors until the click rate reaches 1%",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Click rate without report rate measures fear, not capability: a workforce that never reports is a workforce whose real-incident detection depends entirely on tooling. Healthy programs show falling clicks with rising, fast reports — the report rate is the leading indicator that a real campaign will be caught by a human.",
      },
    },
    // ---- Q94 "are we secure?" ----
    {
      idx: 94,
      type: "mcq",
      domain: "Executive Reporting",
      points: 10,
      prompt:
        "The CEO asks point-blank during board prep: 'Are we secure?' Which answer best serves the board's fiduciary needs?",
      options: [
        "'Yes' — confidence is what leadership needs to hear in front of the board",
        "'Here is our position against the appetite you approved: what is within tolerance, the exposures that exceed it with funded plans and dates, our readiness posture, and the decisions we need from you today' — reframes a binary into governance",
        "'No system is ever secure' — a philosophically defensible deflection",
        "'I cannot answer that without six more months of tooling deployment'",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "'Are we secure?' is an appetite question wearing a yes/no costume. The fiduciary answer maps position to the approved appetite, names the exceptions with owners and dates, and surfaces what needs deciding — that is what directors can actually govern. Flat reassurance and philosophy both transfer risk silently to the board.",
      },
    },
    // ---- Q95 practical: SOC coverage gap ----
    {
      idx: 95,
      type: "practical",
      domain: "Budget & Staffing",
      points: 30,
      prompt: "PRACTICAL LAB — Audit FY26 SOC staffing against the coverage model.",
      practical: {
        brief:
          "The FY26 security budget looks flat and finance is calling it a win. The budget proposal is on your workstation; the HR headcount plan and the approved coverage model live on the finance server. Your standing rule: verify that funded headcount actually sustains 24x7 coverage before you sign the narrative.",
        task:
          "Audit the FY26 SOC staffing against the coverage model on the finance server, identify the coverage gap, and submit its token.",
        format: "rtd{snake_case_words}",
        env: {
          host: "budget-ws",
          user: "ciso",
          os: "Ubuntu 22.04",
          motd: "budget workstation — FY26 planning close",
          files: {
            "/home/ciso/README.txt":
              "FY26 budget review\n" +
              "- Proposal and narrative: /home/ciso/budget/\n" +
              "- HR headcount plan + approved coverage model live on finance's server:\n" +
              "  ssh finance@fin-srv-01  ->  /srv/finance/\n" +
              "- The coverage tool runs on the finance server:  coveragectl audit\n" +
              "Standing rule: headcount funded is not the same as seats staffed — check the\n" +
              "coverage model, not the budget line.",
            "/home/ciso/budget/fy26-proposal.csv":
              "line,category,fy25,fy26,note\n" +
              "SOC staffing,people,$2,100,000,$2,100,000,flat — headcount preserved\n" +
              "SOC tooling,tools,$480,000,$510,000,platform uplift\n" +
              "IR retainer,services,$120,000,$120,000,renewed\n" +
              "training,people,$40,000,$25,000,reduced",
            "/home/ciso/budget/assumptions.md":
              "FY26 narrative: 'Flat security staffing with unchanged 24x7 coverage as FY25.'\n" +
              "Basis: total security FTE count is unchanged year over year.",
            "/home/ciso/notes.md":
              "Finance's narrative says 'headcount preserved' — but headcount is not the same as\n" +
              "seats staffed. Vacancies, freezes and shift assignments decide whether a seat is\n" +
              "actually covered. Check the HR plan against the approved coverage model.",
            "/home/ciso/board/fy26-board-questions.md":
              "Anticipated board questions on the FY26 security budget:\n" +
              "- 'Is 24x7 coverage maintained at flat headcount?'\n" +
              "- 'Where does the coverage model say we are thin?'\n" +
              "- 'What is the exposure if a seat drops below minimum staffing?'",
          },
          systems: [
            {
              host: "fin-srv-01",
              user: "finance",
              os: "Linux",
              motd: "fin-srv-01 — FY26 headcount and coverage models",
              files: {
                "/srv/finance/headcount-fy26.csv":
                  "role,fte_funded,fte_filled,vacancy_status\n" +
                  "SOC tier-1 day,3.0,3.0,ok\n" +
                  "SOC tier-1 night,4.2,3.0,2 roles vacant — backfill FROZEN (note FY26-04)\n" +
                  "SOC tier-2,2.0,2.0,ok\n" +
                  "detection engineering,1.5,1.0,1 open requisition",
                "/srv/finance/coverage-model.txt":
                  "Approved 24x7 coverage model:\n" +
                  "- One 24x7x365 monitoring seat requires 4.2 FTE (168h/week / 40h) before shrinkage.\n" +
                  "- The night tier-1 seat is a single seat; below 4.0 FTE it drops below minimum\n" +
                  "  staffing for the escalation SLA.\n" +
                  "- The FY26 plan assumes the night seat is fully staffed.",
                "/srv/finance/hiring-freeze-note.txt":
                  "FY26-04: company-wide hiring freeze. Security backfill requests deferred to the\n" +
                  "Q3 review. No exceptions granted to date.",
                "/srv/finance/findings/README.txt":
                  "Coverage findings are issued by the coverage tool: coveragectl audit\n" +
                  "Run it after reading the headcount plan and the coverage model.",
              },
              commands: {
                "coveragectl audit":
                  "coveragectl 1.0 — SOC coverage audit (FY26 plan)\n" +
                  "Night tier-1 seat: 3.0 FTE filled vs 4.2 funded/required — BELOW the 4.0 minimum.\n" +
                  "Escalation-SLA coverage is lost for the night rotation; the budget narrative's\n" +
                  "'unchanged coverage' claim is false.\n" +
                  "Driver: 2 vacancies with backfill frozen (FY26-04) while the proposal presents\n" +
                  "staffing as flat.\n" +
                  "GAP TOKEN: rtd{night_shift_coverage_gap}\n" +
                  "Recommendation: exempt the night-seat backfill from the freeze, or fund managed\n" +
                  "overnight coverage for the gap.",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{night_shift_coverage_gap}"],
        explain:
          "The budget narrative is true on its own terms (FTE count unchanged) and false where it matters: the night tier-1 seat is funded at 4.2 but staffed at 3.0 because two backfills are frozen — below the 4.0 minimum the coverage model sets for the escalation SLA. Funded headcount is not staffed coverage; the coverage model is the control that catches the difference.",
      },
    },
    // ---- Q96 policy exception process ----
    {
      idx: 96,
      type: "mcq",
      domain: "Compliance & Frameworks",
      points: 10,
      prompt:
        "What separates a credible policy-exception process from a rubber stamp?",
      options: [
        "Every exception is time-boxed, carries named accountability (owner plus approver per the authority matrix), documents compensating controls and the accepted risk, and is tracked to expiry with automatic re-review",
        "Exceptions are granted verbally for speed and recorded only if an auditor asks",
        "The CISO approves all exceptions personally, permanently, to keep the register short",
        "Exceptions are prohibited — policy is absolute and deviations are incidents",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A credible exception process treats deviation as a governed risk decision: bounded in time, owned by name, compensated where possible, and re-reviewed on expiry rather than living forever. Verbal grants and permanent CISO approvals make the register lie, and absolute prohibition just moves exceptions into shadow IT where nobody tracks them at all.",
      },
    },
    // ---- Q97 program structure moves ----
    {
      idx: 97,
      type: "multi",
      domain: "Security Program Design",
      points: 10,
      prompt:
        "A new CISO inherits the security organization. Which structural moves strengthen the program? (choose three)",
      options: [
        "A defined reporting arrangement with direct board or audit-committee access at a set cadence, including closed sessions",
        "Documented decision rights (RACI) for risk acceptance, exception approval and incident declaration",
        "Security champions embedded in engineering teams with allocated time and escalation routes",
        "Concentrating every security decision in the CISO to move faster and speak with one voice",
        "Folding the GRC function into the operations team to reduce overhead and 'align with reality'",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 2],
        explain:
          "Program strength comes from structure: an information path to the board that survives filtering, explicit decision rights for the calls that get escalated, and embedded champions who carry security into engineering where the work happens. Centralizing all decisions creates a bottleneck that the crisis will expose, and dissolving GRC removes the second line's independence rather than its overhead.",
      },
    },
    // ---- Q98 ransom decision memo ----
    {
      idx: 98,
      type: "mcq",
      domain: "Crisis Governance",
      points: 10,
      prompt:
        "The board is split on paying a ransom. Which statement belongs in the board's decision memo?",
      options: [
        "'Payment is a business decision like any other; approve the transfer and move on'",
        "'Payment does not guarantee usable decryption or non-publication of stolen data, funds criminal ecosystems, requires sanctions screening and counsel before any commitment, may be prohibited in some circumstances and jurisdictions, and the insurer's consent may be contractually required — decide with eyes open, on the totality of recovery options'",
        "'Paying ransoms is illegal everywhere, full stop'",
        "'The CISO should decide — it is fundamentally a technical question'",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "A board memo on ransom must state the true decision space: payment's weak guarantees, the legal preconditions (sanctions, counsel, insurer consent), and the alternative recovery paths, so the board owns a documented choice. Blanket illegality claims are wrong — prohibition turns on sanctions and jurisdiction — and delegating the call to the CISO misplaces a business-and-legal decision.",
      },
    },
    // ---- Q99 scenario: KRI breach count ----
    {
      idx: 99,
      type: "scenario",
      domain: "Executive Reporting",
      points: 20,
      prompt: "HANDS-ON — Count the KRIs outside appetite.",
      scenario: {
        brief:
          "Final board-prep check. The approved appetite statement and the Q3 KRI export are below; the audit-committee chair wants to know exactly how many KRIs are outside appetite.",
        artifacts: [
          {
            name: "KRI export (Q3)",
            body:
              "KRI,appetite threshold,Q3 actual\n" +
              "KEV remediation days (crown jewels),max 14,19\n" +
              "critical vendor evidence current,min 90%,71%\n" +
              "phishing click rate,max 5%,3.1%\n" +
              "DLP coverage of data stores,min 85%,91%\n" +
              "single sign-on coverage of workforce,min 95%,96%\n" +
              "privileged accounts with standing admin,max 5%,4%\n" +
              "third-party incidents requiring escalation,max 2,2",
          },
          {
            name: "Appetite statement (approved)",
            body:
              "Thresholds are absolute boundaries, not targets.\n" +
              "A KRI AT the threshold is within appetite; a value beyond it (in the stated direction)\n" +
              "is a breach requiring an action plan at the next committee session.",
          },
        ],
        task: "How many KRIs are outside appetite in Q3? Submit the bare number.",
        format: "Bare integer.",
      },
      answer: {
        type: "input",
        accepted: ["2"],
        explain:
          "Two breaches: KEV remediation at 19 days against a max of 14, and vendor evidence currency at 71% against a min of 90%. The traps are directional — SSO (96% vs min 95%), DLP (91% vs min 85%), phishing (3.1% vs max 5%) and standing admin (4% vs max 5%) are all within — and the escalation count, which sits exactly AT its threshold and is therefore within appetite under the approved statement.",
      },
    },
    // ---- Q100 negligence fact pattern ----
    {
      idx: 100,
      type: "mcq",
      domain: "Regulation & Liability",
      points: 10,
      prompt:
        "Post-breach litigation alleges negligent security. Which fact pattern most undermines the company's position?",
      options: [
        "A CISA KEV-listed, actively exploited vulnerability sat unpatched on the crown-jewel system for nine months while the vulnerability-management program had no severity-based SLA for exploited vulnerabilities",
        "A novel zero-day with no vendor patch available at the time of the intrusion",
        "A breach that originated at a vendor's sub-processor despite a reviewed SOC 2 report",
        "An incident response plan that had never been rehearsed with the full executive team",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Duty-of-care narratives anchor on 'known and ignored': a KEV listing is public evidence the risk was known, industry-recognized and exploitable, and nine months of inaction on a crown jewel is the fact pattern plaintiffs build around. A zero-day with no patch, a seemingly clean vendor report, and an unrehearsed plan are all harder to characterize as unreasonable — though the last one still damages the response story.",
      },
    },
  ],
};
