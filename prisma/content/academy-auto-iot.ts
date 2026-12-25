import type { CourseSeed } from "./types";

/** Application-direction expansion: security automation/SOAR + IoT/OT security. */

const CLD_405: CourseSeed = {
  slug: "CLD-405",
  code: "CLD-405",
  title: "Security Automation & SOAR",
  level: "medium",
  summary:
    "Turn repeatable detection and response work into code: the alert-volume math, SOAR playbooks, detection-as-code pipelines, and least-privilege API wiring that make automation an asset instead of a liability.",
  hours: 4,
  lessons: [
    {
      id: "CLD-405-L1",
      idx: 1,
      title: "The Analyst's Math: Why Automate",
      brief: "Quantify detection speed before you improve it.",
      theory: [
        {
          type: "p",
          text: "Two numbers define a detection program: **MTTD** (mean time to detect — intrusion to detection) and **MTTR** (mean time to respond — detection to containment). Every automation investment should move one of them, or it is theater. Measure them first: an automation project with no baseline cannot demonstrate value later.",
        },
        {
          type: "table",
          head: ["Metric", "Clock runs from…to…", "Lever that moves it"],
          rows: [
            ["MTTD", "Intrusion → detection", "Coverage, rules, telemetry"],
            ["MTTR", "Detection → containment", "Playbooks, authority, drills"],
            ["Alert volume", "Queue depth per analyst-hour", "Correlation, suppression, tuning"],
            ["False-positive rate", "Noise share of alerts", "Enrichment, baselines, thresholds"],
          ],
        },
        {
          type: "p",
          text: "The queue is the actual enemy: a 2,000-alert day with three analysts gets triaged by fatigue, not by priority. Automation's first job is not flashy AI response — it is the unglamorous work of deduplication, enrichment and suppression that shrinks the queue to what a human actually needs to judge.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Compute before you promise",
          text: "Reductions in dwell time are the budget argument for every automation tool. If you cannot state current MTTD, you cannot claim you improved it.",
        },
      ],
      task: {
        prompt:
          "Three intrusions from a red-team exercise were detected 2 hours, 4 hours, and 9 hours after their start times respectively. Compute the program's MTTD for this exercise in hours.",
        format: "A single integer (hours).",
        example: "if the delays were 3, 3 and 9 you would submit 5",
      },
      answer: {
        type: "input",
        accepted: ["5"],
        explain:
          "MTTD is the mean of detection lags: (2 + 4 + 9) / 3 = 15 / 3 = 5 hours. That number — not anecdotes — is what you present before and after any automation project.",
      },
      hints: [
        "The metric is a mean over the detected intrusions.",
        "Sum the three detection lags and divide by the count of intrusions.",
        "The lags sum to fifteen; three intrusions share it.",
      ],
      guidewalk: [
        "Collect the three detection lags.",
        "Sum them.",
        "Divide by the number of intrusions.",
      ],
      xp: 90,
      minutes: 20,
    },
    {
      id: "CLD-405-L2",
      idx: 2,
      title: "SOAR Playbooks & Orchestration",
      brief: "Design the escalation logic before the automation fires.",
      theory: [
        {
          type: "p",
          text: "A **SOAR playbook** is an if-this-then-that program with guardrails: a **trigger** (alert matched), **enrichment** (look up hashes, domains, asset owners), **decision** (severity gates, confidence thresholds), then **actions** — all leaving an audit trail. The classic beginner mistake is automating the response before automating the judgment.",
        },
        {
          type: "table",
          head: ["Playbook stage", "Example", "Why before next stage"],
          rows: [
            ["Trigger", "EDR: suspicious process tree", "Defines scope"],
            ["Enrichment", "Hash reputation, asset owner, TI feeds", "Judgment needs context"],
            ["Decision", "Severity ≥ high AND asset critical", "Avoids auto-firing on noise"],
            ["Containment action", "Network-block the endpoint", "Stops spread"],
            ["Notification", "Create case, page on-call", "Humans stay in the loop"],
          ],
        },
        {
          type: "p",
          text: "Containment ordering matters: on a phishing-confirmed endpoint, the sequence is disable the account, quarantine the host, THEN hunt related sessions. Reversing it leaves the attacker free to re-authenticate from elsewhere while you polish the isolated machine.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Automation multiplies both ways",
          text: "A playbook that auto-blocks on a false positive at fleet scale is a self-inflicted outage. Every action stage needs rate limits, dry-run modes, and a kill switch.",
        },
      ],
      task: {
        prompt:
          "A SOAR playbook fires on a confirmed phishing compromise of endpoint HR-LT-23. Its decision tree has four candidate actions: notify on-call, enrich the alert, cut the machine from the network, and open a case. Which action executes FIRST to stop the compromise spreading?",
        format: "One word — the first containment verb.",
        example: "if the action were to enrich you would submit enrich",
      },
      answer: {
        type: "input",
        accepted: ["isolate", "isolation", "contain"],
        explain:
          "Isolating the endpoint from the network is the spread-stopping action — everything else (notification, case, enrichment) continues the process without arresting the compromise. Fastest network-level containment precedes host-level cleanup.",
      },
      hints: [
        "Ask which action stops lateral movement and further beaconing, rather than improving knowledge or documentation.",
        "It is the network-focused verb — cutting the endpoint off from everything else.",
        "The verb means cutting off communication, as in quarantine — one word, beginning with 'i'.",
      ],
      guidewalk: [
        "Rank the four candidate actions by what each stops versus what each documents.",
        "Identify the only action that halts spread.",
        "Submit that network-quarantine verb.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "CLD-405-L3",
      idx: 3,
      title: "Detection-as-Code: Sigma to SIEM",
      brief: "Version-control detections like production software.",
      theory: [
        {
          type: "p",
          text: "Detections are code: they have logic, dependencies (log schemas), tests (known-bad datasets), and regressions (rules that fire on Friday's backup jobs). Treating rules as tickets in a UI means no history, no rollback, no peer review. Treating them as **detection-as-code** means git, pull requests, CI validation and staged deploys — with metrics on every rule (fire rate, true-positive rate).",
        },
        {
          type: "table",
          head: ["Pipeline stage", "Gate it provides"],
          rows: [
            ["Lint & schema validation", "Broken rules never deploy"],
            ["Unit tests against sample events", "Rule logic is proven"],
            ["Regression corpus (benign + malicious)", "False-positive rate is visible"],
            ["Peer review on the merge request", "Second eyes on every rule"],
            ["Staged rollout (audit → enforce)", "Blast radius limited"],
          ],
        },
        {
          type: "p",
          text: "The Sigma rule format (you met it in Purple Studio) is the portable layer: write once, convert for the target SIEM. Portable rules plus version control mean a detection survives SIEM migration — which historically destroyed detection programs every five years.",
        },
        {
          type: "callout",
          tone: "opsec",
          title: "The rule's lifecycle is a graph",
          text: "Every detection needs a retirement path: rules that fire forever but match nothing are dead code that still costs triage time. Quarterly rule audits (fire counts, TP rates) are as important as writing new ones.",
        },
      ],
      task: {
        prompt:
          "Your detection repo requires that every rule merge passes a gate where a second engineer reads the diff and approves it before CI can deploy. What is this gate's standard name (two words)?",
        format: "Two words.",
        example: "if the gate were continuous integration you would submit continuous integration",
      },
      answer: {
        type: "input",
        accepted: ["code review", "peer review"],
        explain:
          "Code (peer) review is the gate on merges: a second reader catches logic errors, scope creep and missing tests before CI ever deploys the rule. It is the single cheapest quality intervention in detection-as-code pipelines.",
      },
      hints: [
        "The gate is a human process, not a machine check.",
        "It is the standard practice where a colleague reads the diff before merge — two words, the second being 'review'.",
        "The first word is what the artifact being read is called.",
      ],
      guidewalk: [
        "Identify the human gate in the pipeline table.",
        "Note it runs on the merge request before deploy.",
        "Submit its two-word name.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "CLD-405-L4",
      idx: 4,
      title: "Capstone: API Tokens, Webhooks & the Ladder",
      brief: "Wire automations with least privilege and verified delivery.",
      theory: [
        {
          type: "p",
          text: "Automation speaks to its systems through APIs and webhooks. The security engineering is boring and decisive: **least-privilege scopes** (a read-only enrichment script gets read scopes, nothing else), secret hygiene (vaulted, rotated, never in code), and webhook signature verification (validate the HMAC — or anyone who can reach your endpoint can trigger your automation).",
        },
        {
          type: "table",
          head: ["Scope grant", "What it allows", "Blast radius if leaked"],
          rows: [
            ["alerts:read", "Read alert data", "Disclosure only"],
            ["alerts:write", "Close/modify alerts", "Evidence tampering"],
            ["tickets:write", "Create/update cases", "Fabricated incidents"],
            ["admin", "Everything, including scopes", "Full compromise of the system"],
          ],
        },
        {
          type: "p",
          text: "The automation ladder: start by automating **observations** (dashboards, digests), then **decisions-support** (enrichment), and only then **actions** (containment). Each rung increases privilege and blast radius; climb only with demonstrated reliability at the rung below.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "The automation identity is an insider",
          text: "A leaked admin-scoped integration token is a privileged service account with no MFA and no offboarding interview. Scope it like one.",
        },
      ],
      task: {
        prompt:
          "An enrichment script only needs to read the alerting system's data. From the scope catalog above, what is the minimal scope grant it should receive?",
        format: "The exact scope string (as it appears in the table).",
        example: "if the minimal grant were ticket creation you would submit tickets:write",
      },
      answer: {
        type: "input",
        accepted: ["alerts:read"],
        explain:
          "Least privilege: a read-only script gets the read-only scope. Anything broader (write/admin) converts a future leak of this token into alert-tampering or full compromise. The boring answer is the correct one.",
      },
      hints: [
        "Least privilege means matching the grant to exactly what the script does — it only reads alert data.",
        "The scope string is the resource name, a colon, then the verb 'read'.",
        "Take the first column's minimal row: the alerts resource with read-only access.",
      ],
      guidewalk: [
        "Determine the script's actual need: reading alerts.",
        "Find the matching minimal scope in the table.",
        "Submit the exact scope string.",
      ],
      xp: 120,
      minutes: 25,
    },
  ],
  assessment: {
    title: "CLD-405 Certification Check",
    questions: [
      { q: "MTTD measures the span from…", options: ["detection to containment", "intrusion to detection", "alert to ticket", "ticket to closure"] },
      { q: "In a phishing playbook, which action comes first?", options: ["Open a case", "Notify the on-call", "Enrich the alert", "Isolate the endpoint"] },
      { q: "Detection-as-code primarily buys…", options: ["faster endpoints", "version control, review and rollback for rules", "cheaper SIEM licenses", "more alerts"] },
      { q: "A read-only enrichment script should receive which scope?", options: ["admin", "alerts:read", "alerts:write", "tickets:write"] },
      { q: "Webhook security requires…", options: ["long URLs", "signature (HMAC) verification", "HTTP instead of HTTPS", "basic auth in the query string"] },
    ],
    answers: [
      { idx: 1, why: "MTTD: intrusion → detection; MTTR is detection → containment." },
      { idx: 3, why: "Containment precedes documentation — stop spread first." },
      { idx: 1, why: "Rules become reviewable, testable, rollback-able artifacts." },
      { idx: 1, why: "Read-only work gets read-only scope." },
      { idx: 1, why: "HMAC signatures prove the sender; long URLs are not a control." },
    ],
    passScore: 4,
    xp: 150,
  },
};

const WRL_204: CourseSeed = {
  slug: "WRL-204",
  code: "WRL-204",
  title: "IoT & OT Security",
  level: "medium",
  summary:
    "Where computing meets physics: the embedded attack surface, the Purdue model that governs plant networks, protocols designed without authentication, and the segmentation that keeps attackers from breaking things that can explode.",
  hours: 4,
  lessons: [
    {
      id: "WRL-204-L1",
      idx: 1,
      title: "The IoT Attack Surface: Tiny Devices, Big Exposure",
      brief: "Find the debug interfaces and the default credentials.",
      theory: [
        {
          type: "p",
          text: "Embedded devices are stripped-down Linux (or bare-metal) systems shipped at scale with economics that push security to last: debug interfaces left populated because removing them costs a board revision, default passwords because provisioning flow matters more than post-install hygiene, and firmware signed — if at all — with keys that leak with the vendor.",
        },
        {
          type: "table",
          head: ["Interface", "Purpose in development", "Abuse in the field"],
          rows: [
            ["UART serial pads", "Boot console, debugging", "Root shell without authentication"],
            ["JTAG", "CPU debug/boundary scan", "Memory extraction, firmware dumping"],
            ["SPI flash chip", "Firmware storage", "Direct chip-off dump and analysis"],
            ["Web management", "Consumer convenience", "Default credential spray at scale"],
          ],
        },
        {
          type: "p",
          text: "The field reality: a camera model with a hardcoded credential ships to a hundred thousand homes, and research that turns one debug pad into a root shell multiplies across every unit. IoT compromise scales like software, breaks like hardware — and physically integrated devices can't just be 'patched and rebooted'.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Physical = safety",
          text: "The reason IoT/OT work is a distinct discipline: failure modes cross into the physical world. A router RCE is an incident; a PLC RCE is a fire.",
        },
      ],
      task: {
        prompt:
          "You open a donated smart-camera and spot four unpopulated through-holes silkscreened 'TX', 'RX', 'GND', 'VCC'. What serial interface do these pads expose, enabling a boot console without authentication?",
        format: "The interface acronym.",
        example: "if the pads exposed the CPU debug interface you would submit jtag",
      },
      answer: {
        type: "input",
        accepted: ["uart"],
        explain:
          "TX/RX/GND/VCC are the telltale pinout of UART — the asynchronous serial debug console. With a USB adapter and matching baud, you typically get a root shell or boot log, because vendors leave the console enabled for manufacturing diagnostics.",
      },
      hints: [
        "TX and RX are transmit and receive of a plain asynchronous serial link.",
        "The acronym spells out Universal Asynchronous Receiver/Transmitter.",
        "Four letters — the classic boot-console interface on embedded boards.",
      ],
      guidewalk: [
        "Identify what TX/RX indicate on unpopulated pads.",
        "Recall the serial interface they expose.",
        "Submit its four-letter acronym.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "WRL-204-L2",
      idx: 2,
      title: "OT Estates & the Purdue Model",
      brief: "Locate assets on the reference levels of a plant network.",
      theory: [
        {
          type: "p",
          text: "Industrial control estates are modeled on the **Purdue hierarchy** — the reference model that layers a plant from physics to business. Its real function is a set of **trust boundaries**: data flows up (sensors → historians → ERP), and every level crossing is supposed to be a controlled, inspected conduit.",
        },
        {
          type: "table",
          head: ["Purdue level", "What lives there", "Trust boundary character"],
          rows: [
            ["Level zero — field", "Sensors, actuators, the physics", "No networks below this"],
            ["Level one — control", "PLCs, RTUs, robot controllers", "Where the process is programmable"],
            ["Level two — supervision", "HMIs, SCADA workstations", "Operator's window into the plant"],
            ["Level three — operations", "Historians, domain controllers, MES", "Plant-wide management"],
            ["Levels four/five — enterprise", "ERP, the internet-facing world", "Business networks"],
          ],
        },
        {
          type: "p",
          text: "Historic OT design assumed air gaps between the enterprise and the plant. Modern 'IT/OT convergence' (remote monitoring, cloud historians, vendor VPNs) has replaced the air gap with software-defined boundaries — which is why architecture review, not antivirus, is the core OT control.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Why defenders care about the model",
          text: "Every flat-network horror story in industrial security is a Purdue model violation: an enterprise workstation with a routed path straight to a PLC at the control level. The model is the audit checklist.",
        },
      ],
      task: {
        prompt:
          "An auditor maps a plant and finds a routed path from the enterprise network directly to the PLCs and their runtime controllers. In Purdue terms, which level number hosts those controllers?",
        format: "The level number.",
        example: "if the question asked about the sensors at the very bottom you would submit 0",
      },
      answer: {
        type: "input",
        accepted: ["1", "level 1"],
        explain:
          "PLCs and controllers are Purdue Level one — the basic control layer directly above the field devices at zero. The direct enterprise-to-controller route found by the auditor skips every intermediate trust boundary, which is the definition of a converged, unchecked OT estate.",
      },
      hints: [
        "The Purdue hierarchy counts upward from the field sensors and actuators.",
        "Controllers sit directly above the physical instrumentation layer.",
        "Zero is the field devices themselves; count one rung up for the PLCs.",
      ],
      guidewalk: [
        "Locate the controllers in the level table.",
        "Read their level number.",
        "Submit it.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "WRL-204-L3",
      idx: 3,
      title: "OT Protocols & Their Naked Authentication",
      brief: "Read a Modbus exchange and know why it trusts everyone.",
      theory: [
        {
          type: "p",
          text: "The dominant OT protocols were designed for reliability and determinism, decades before threat modeling: **Modbus TCP** (registers and coils over function codes), **S7comm** (Siemens), **DNP3** (utilities), and friends. In their classic forms there is no authentication, no encryption, and no authorization — a single write function code flips physical outputs.",
        },
        {
          type: "table",
          head: ["Protocol", "Native port", "Classic security posture"],
          rows: [
            ["Modbus TCP", "502/tcp", "No auth — function codes execute on request"],
            ["S7comm", "102/tcp", "Password on some functions, replayable"],
            ["DNP3", "20000/tcp", "No native auth (secure-auth is an add-on)"],
            ["EtherNet/IP & CIP", "44818/tcp", "No native confidentiality"],
            ["OPC UA", "4840/tcp", "The modern exception: crypto + auth built in"],
          ],
        },
        {
          type: "p",
          text: "On the wire, Modbus is readable prose: a request carries a unit ID, a function code, and the address/quantity of registers. This transparency is why OT IDS rules can literally alert on write function codes to known-critical coil addresses — and why an attacker with network reach can read the entire process state before touching it.",
        },
        {
          type: "callout",
          tone: "opsec",
          title: "Read-only is the engagement rule",
          text: "Authorized OT work observes and maps; it does not write coils. On the defensive side, OT network monitoring is built on the same protocol transparency — seeing every function code is the whole detection model.",
        },
      ],
      task: {
        prompt:
          "A passive capture from the plant network shows Modbus requests being carried over TCP. What is the standard destination port for Modbus TCP that your monitoring rules should key on?",
        format: "The bare port number.",
        example: "if the protocol were the Siemens one you would submit 102",
      },
      answer: {
        type: "input",
        accepted: ["502"],
        explain:
          "Modbus TCP lives on 502/tcp. Every mainstream OT-network monitor keys on it, and a write-function-code request toward that port on a production PLC is one of the highest-signal alerts an industrial estate can raise.",
      },
      hints: [
        "It is a low, three-digit port in the classic services range — check the protocol table.",
        "The Modbus row's native port is the answer — it is even lower than the Siemens protocol's port.",
        "Five hundred and two — the number in the table's second row.",
      ],
      guidewalk: [
        "Find Modbus TCP in the protocol table.",
        "Read its native port.",
        "Submit the port number.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "WRL-204-L4",
      idx: 4,
      title: "Capstone: Defense-in-Depth on the Ridge",
      brief: "Design the segmentation that makes IT/OT convergence survivable.",
      theory: [
        {
          type: "p",
          text: "IEC 62443 and the Purdue model together define modern OT defense: partition the estate into **zones** of comparable criticality, connect zones only through **conduits** (inspected, logged, minimally-permissive paths), and place a dedicated buffer network between the enterprise and the plant so no enterprise asset ever talks directly to a controller.",
        },
        {
          type: "table",
          head: ["Control", "What it stops"],
          rows: [
            ["Zone/conduit segmentation", "Lateral blast radius across levels"],
            ["Buffer network between IT and OT", "Direct enterprise-to-controller paths"],
            ["Unidirectional gateways for data out", "Exfil and remote-control of the plant"],
            ["OT network monitoring (protocol-aware)", "Silent function-code abuse"],
            ["Firmware signing + update integrity", "Vendor-channel compromise"],
            ["Physical/process safety interlocks", "Network attacks translating to physical events"],
          ],
        },
        {
          type: "p",
          text: "The strongest pattern for data flowing OUT of the plant is the **unidirectional gateway** (data diode): physics, not policy, guarantees that information can leave the historian network while nothing can enter it. Where full diodes are impractical, tightly-scoped read-only mirroring through the buffer network is the accepted fallback — as long as it is one hop, inspected and logged.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Safety systems are separate by design",
          text: "Physical interlocks and safety-instrumented systems (SIS) are intentionally independent of network control — the last layer that keeps a network compromise from becoming a physical event. Audit their independence, never their convenience.",
        },
      ],
      task: {
        prompt:
          "The design review requires a dedicated buffer network between the enterprise and the plant, where historians mirror plant data in both directions under inspection. What is this standard buffer zone's common acronym?",
        format: "The three-letter acronym.",
        example: "if the zone were the level-three operations area you would submit MES",
      },
      answer: {
        type: "input",
        accepted: ["dmz", "demilitarized zone"],
        explain:
          "The industrial DMZ — the buffer network where mirrored historians, vendor jump hosts and reporting services live — is the standard IEC 62443 pattern ensuring no direct enterprise-to-controller communication, in either direction, ever again.",
      },
      hints: [
        "The buffer concept is borrowed from classic network architecture — the zone between trusted interiors and the outside world.",
        "In IT, the same acronym describes where public-facing web servers sit.",
        "Three letters — a military-flavored term for the no-man's land between two sides.",
      ],
      guidewalk: [
        "Identify the buffer-network concept from IT architecture.",
        "Match it to the OT design pattern between enterprise and plant.",
        "Submit its three-letter acronym.",
      ],
      xp: 120,
      minutes: 25,
    },
  ],
  assessment: {
    title: "WRL-204 Certification Check",
    questions: [
      { q: "UART pads on a device board typically expose…", options: ["a debug/root serial console", "power management only", "Wi-Fi pairing", "EEPROM writes"] },
      { q: "In the Purdue model, PLCs live at…", options: ["Level zero", "Level one", "Level three", "Level four"] },
      { q: "Modbus TCP's default port is…", options: ["102", "44818", "502", "4840"] },
      { q: "Which protocol family natively includes crypto and auth?", options: ["Modbus", "DNP3", "S7comm", "OPC UA"] },
      { q: "The industrial buffer zone between IT and OT is the…", options: ["VLAN", "DMZ", "VPN", "GRE tunnel"] },
    ],
    answers: [
      { idx: 0, why: "TX/RX serial pads are the boot console — often a root shell." },
      { idx: 1, why: "Level one is the basic-control layer of PLCs and RTUs." },
      { idx: 2, why: "502/tcp is Modbus TCP's classic port." },
      { idx: 3, why: "OPC UA was designed with security built in." },
      { idx: 1, why: "The industrial DMZ — where mirrored historians and jump hosts live." },
    ],
    passScore: 4,
    xp: 150,
  },
};

export const CLD_AUTO: CourseSeed[] = [CLD_405];
export const WRL_IOT: CourseSeed[] = [WRL_204];
