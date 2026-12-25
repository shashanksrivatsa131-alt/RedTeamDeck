import type { CourseSeed } from "./types";

/** Defensive-ops path (Part B): malware analysis, vulnerability assessment & management, threat intelligence. */

const DEF_504: CourseSeed = {
  slug: "DEF-504",
  code: "DEF-504",
  title: "Malware Analysis",
  level: "hard",
  summary:
    "Autopsies of hostile code: building a safe detonation lab, static PE anatomy, behavioral observation of C2 and persistence, and defeating packers — all inside authorized, contained environments.",
  hours: 5,
  lessons: [
    {
      id: "DEF-504-L1",
      idx: 1,
      title: "The Lab: Safe Handling & Detonation Discipline",
      brief: "Build the environment before you feed it anything hostile.",
      theory: [
        {
          type: "p",
          text: "Malware analysis is a controlled infection: isolated VMs, disposable snapshots, no bridge to any real network, and a fake internet so samples behave naturally instead of freezing. The lab is a safety system, not just a convenience — samples are analyzed only because an authorized engagement or incident handed them to you, and their handling chain is documented like any other evidence.",
        },
        {
          type: "table",
          head: ["Lab component", "Purpose"],
          rows: [
            ["Dedicated analysis VMs (host-only)", "Containment — nothing reaches real networks"],
            ["Snapshot restore discipline", "Every detonation starts from a clean state"],
            ["Fake-internet service (INetSim-class)", "Samples get DNS/HTTP/etc. answers and stay chatty"],
            ["Isolated capture point", "Every callback, download and beacon is recorded"],
            ["Dedicated analyst workstation, never production", "No accidental execution on real endpoints"],
          ],
        },
        {
          type: "p",
          text: "The fake-internet layer is the heart of good dynamic work: modern malware fingerprints connectivity before decrypting its payload. A sample that gets no answers to its DNS queries goes dormant, and you learn nothing — a sample that believes it has internet continues its full behavioral script.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Snapshots are your undo button",
          text: "The discipline that makes detonation safe: restore-to-clean after every run, and never let a sample execute on anything that touches production — including your analysis host's clipboard managers and sync agents.",
        },
      ],
      task: {
        prompt:
          "Your detonation VM needs the component that answers the sample's DNS queries, HTTP requests and more — so the malware believes it has internet connectivity and continues its full behavioral script instead of going dormant. What is this lab component's class (any standard name)?",
        format: "A common name for the component/service class.",
        example: "if the component were the snapshot manager you would submit snapshot manager",
      },
      answer: {
        type: "input",
        accepted: ["inetsim", "fakenet", "fake internet", "fake-net"],
        explain:
          "Fake-internet services (INetSim being the classic implementation, Fakenet-NG the modern one) answer every protocol a sample probes. Without them, connectivity checks fail and the sample's payload never runs; with them, the full behavioral script unfolds inside your capture point.",
      },
      hints: [
        "Which lab component answers the sample's network probes so it stays active?",
        "Two implementations dominate the field — one squashes 'INet Sim' together, the other begins with 'Fake'.",
        "Any accepted name for the simulated-connectivity service class works — the one most labs standardize on reads 'INet Sim' without the space.",
      ],
      guidewalk: [
        "Identify the lab component that simulates internet answers.",
        "Recall its standard implementations.",
        "Submit any accepted name.",
      ],
      xp: 110,
      minutes: 20,
    },
    {
      id: "DEF-504-L2",
      idx: 2,
      title: "Static Analysis First: PE Anatomy",
      brief: "Read imports, strings and section entropy before detonating.",
      theory: [
        {
          type: "p",
          text: "Static analysis runs before detonation because it is safe, fast and often decisive. For a Windows PE: the **headers** (timestamps, characteristics), the **import table** (what API the code intends to call), the **strings** (readable artifacts, sometimes config data), and **section entropy** (packed/encrypted regions read as high-entropy blobs).",
        },
        {
          type: "table",
          head: ["Static signal", "What it tells you"],
          rows: [
            ["Import: VirtualAllocEx / WriteProcessMemory / CreateRemoteThread", "Classic process-injection intent"],
            ["Import: IsDebuggerPresent / CheckRemoteDebuggerPresent", "Anti-analysis intent"],
            ["Strings: URLs, mutex names, registry paths", "C2 and persistence configuration"],
            ["Section entropy near 7.99/8.0", "Packed or encrypted payload"],
            ["Timestamp anomalies (future or zeroed)", "Recompiled or tampered build"],
          ],
        },
        {
          type: "p",
          text: "Hash lookups come before all of it: if the sample's SHA-256 is already catalogued, someone else's analysis answers your basic questions in minutes. Uploading a sample to a public sandbox service, however, **discloses it** — including to the attacker (samples are watched). That is a handling decision, not a convenience.",
        },
        {
          type: "callout",
          tone: "opsec",
          title: "The victim-notification two-step",
          text: "When a sample originates from an intrusion, its public submission can tip off the adversary that you found their tooling. Authorized engagements treat public uploads as disclosures and route through controlled channels instead.",
        },
      ],
      task: {
        prompt:
          "A sample's import table shows the classic injection trio: VirtualAllocEx, WriteProcessMemory, and the thread-creation import that makes the injected code EXECUTE inside the target process. Name that third import exactly as the Win32 API is written (no spaces or separators).",
        format: "The API name, concatenated exactly as the import table shows it.",
        example: "if the API were the memory allocation call you would submit VirtualAllocEx",
      },
      answer: {
        type: "input",
        accepted: ["createremotethread"],
        explain:
          "CreateRemoteThread is the execution step of the canonical injection chain: VirtualAllocEx reserves space in the target, WriteProcessMemory copies the payload, and the remote thread runs it. Its presence in imports is a static signature of injection intent — before the sample ever runs.",
      },
      hints: [
        "The injection chain's final step creates execution inside the target process, not in the analyst's own process.",
        "Its API name reads as 'create a thread in a process that is not mine' — three words concatenated, no separators.",
        "The name concatenates Create + Remote + Thread.",
      ],
      guidewalk: [
        "Recall the canonical injection trio from the import table.",
        "Identify the execution step.",
        "Submit its concatenated API name.",
      ],
      xp: 120,
      minutes: 25,
    },
    {
      id: "DEF-504-L3",
      idx: 3,
      title: "Dynamic & Behavioral Analysis",
      brief: "Detonate and document what the sample actually does.",
      theory: [
        {
          type: "p",
          text: "Dynamic analysis answers what static cannot: what actually happens. The observation set: **filesystem changes** (drops and deletions), **registry writes** (persistence keys), **process activity** (injection, LOLBAS abuse), and **network behavior** — DNS lookups, HTTP callbacks, and beaconing patterns that expose the C2 channel's rhythm.",
        },
        {
          type: "table",
          head: ["Observation", "Instrument", "Finding value"],
          rows: [
            ["File + registry writes", "Procmon-class monitoring", "Dropped payload path, persistence key"],
            ["Process injection events", "EDR / API monitoring", "Victim process of the injection"],
            ["DNS lookups", "Lab resolver logs", "C2 domains, DGA patterns"],
            ["HTTP(s) callback timing", "Isolated capture point", "Beacon interval and jitter"],
            ["Credential access attempts", "API hooks / ETW", "Browser or LSASS targeting"],
          ],
        },
        {
          type: "p",
          text: "The **beacon interval** — the fixed sleep between C2 callbacks — is a signature as distinctive as a hash. Many implants check in on a constant period (with optional jitter), and that period, extracted from lab captures, becomes a network-detection foundation for the whole estate.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Analyze for the detection, not the curiosity",
          text: "The professional output of malware analysis is a detection set: the artifacts, indicators, and behavioral signatures that let every OTHER host on the estate recognize the same adversary. Behavior is evidence; detections are the deliverable.",
        },
      ],
      task: {
        prompt:
          "Lab capture shows an implant calling its C2 exactly three times, evenly spaced, within one minute (first call at 09:00:00, last at 09:01:00). What is the beacon interval in seconds?",
        format: "The bare integer (seconds).",
        example: "if the beacons were ninety seconds apart you would submit 90",
      },
      answer: {
        type: "input",
        accepted: ["30"],
        explain:
          "Three evenly-spaced beacons in sixty seconds create two equal gaps: 60 / 2 = 30 seconds per interval. Divide by the number of gaps, not the number of beacons — a classic off-by-one that mis-sizes every detection built on it.",
      },
      hints: [
        "Three evenly spaced events create two equal gaps.",
        "Divide the total window by the number of gaps, not by the number of beacons.",
        "One minute, two gaps — the gap length in seconds is your answer.",
      ],
      guidewalk: [
        "Count the gaps between beacons, not the beacons.",
        "Divide the window by the gap count.",
        "Submit the interval in seconds.",
      ],
      xp: 110,
      minutes: 20,
    },
    {
      id: "DEF-504-L4",
      idx: 4,
      title: "Capstone: Packers, Entropy & Unpacking",
      brief: "Recognize packing and get to the real payload.",
      theory: [
        {
          type: "p",
          text: "Packing is hostile obfuscation of the payload itself: a small loader stub decrypts/decompresses the real code at runtime. Static signs: section names the packer leaves as its own signature, near-maximum entropy in the packed section, a tiny import table, and an entry point sitting in an unexpected section.",
        },
        {
          type: "table",
          head: ["Packing signal", "Interpretation"],
          rows: [
            ["Sections named like the packer itself (plus digit suffixes)", "That packer, by name"],
            ["Entropy ≈ 7.99 per packed section", "Compressed/encrypted content"],
            ["Imports: only LoadLibrary/GetProcAddress-family", "A loader resolving everything at runtime"],
            ["One enormous section + one tiny stub", "Classic packer layout"],
          ],
        },
        {
          type: "p",
          text: "Unpacking paths: the generic approach runs the sample until the stub has restored the original code (an unpacking service or an OEP breakpoint), then dumps memory and rebuilds imports. Signature-specific approach: the classic open-source packer unpacks with its own tool in one step. The entry-point section mismatch (a stub in a header-only section) is the tell that guides which path you choose.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Packing is a confession",
          text: "Entropy analysis doubles as triage: a packed document 'image.jpg.exe' with a 7.9-entropy section isn't a family photo. Packing decisions also correlate strongly with evasion intent — useful in reporting, and in YARA rules.",
        },
      ],
      task: {
        prompt:
          "A sample's PE sections are named with the packer's own three-letter name followed by digit suffixes (zero and one). Which open-source packer — whose name literally appears in those section names — packed this sample?",
        format: "The packer's name (lowercase, three letters).",
        example: "if the packer were the 'themida' family you would submit themida",
      },
      answer: {
        type: "input",
        accepted: ["upx"],
        explain:
          "The UPX packer leaves its sections named UPX0/UPX1 — the packer's name as a prefix with digit suffixes. It is the one packer with a one-command self-unpacker, which is why it appears constantly in training and rarely in serious adversary tooling.",
      },
      hints: [
        "The packer's own name is embedded as the prefix of its section names — the same three letters that appear before the digit suffixes.",
        "It is the classic open-source executable packer, universally available, with a self-unpacker.",
        "Take the section-name prefix, drop the trailing digits, and you have the packer's name in lowercase.",
      ],
      guidewalk: [
        "Read the section-name pattern from the packing-signals table.",
        "Extract the packer's name as the prefix.",
        "Submit it in lowercase.",
      ],
      xp: 130,
      minutes: 30,
    },
  ],
  assessment: {
    title: "DEF-504 Certification Check",
    questions: [
      { q: "The fake-internet service in an analysis lab exists so that…", options: ["samples stay chatty instead of going dormant", "analysts can browse", "the VM gets updates", "hashes compute faster"] },
      { q: "VirtualAllocEx + WriteProcessMemory + the thread API = static signature of…", options: ["keylogging", "process injection", "rootkit file hiding", "DGA resolution"] },
      { q: "Three evenly spaced beacons in one minute means an interval of…", options: ["twenty seconds", "thirty seconds", "sixty seconds", "ninety seconds"] },
      { q: "Section entropy near 8.0 indicates…", options: ["plain text config", "compressed/encrypted (packed) content", "a debug build", "a signed binary"] },
      { q: "Sections named UPX0/UPX1 indicate…", options: ["a UPX-packed sample", "a Windows system binary", "a .NET assembly", "a disk image"] },
    ],
    answers: [
      { idx: 0, why: "Connectivity checks pass and the full behavioral script runs." },
      { idx: 1, why: "The trio is the canonical process-injection chain." },
      { idx: 1, why: "Three beacons create two gaps: 60/2 = 30s." },
      { idx: 1, why: "High entropy = packed/encrypted content." },
      { idx: 0, why: "UPX names its sections with its own name plus digit suffixes." },
    ],
    passScore: 4,
    xp: 150,
  },
};

const DEF_505: CourseSeed = {
  slug: "DEF-505",
  code: "DEF-505",
  title: "Vulnerability Assessment & Management",
  level: "medium",
  summary:
    "Finding flaws is the easy half: the discipline of inventory, scanning depth, exploitation-weighted prioritization, and the remediation lifecycle that actually closes findings — with exceptions that are documented risks, not shrugs.",
  hours: 4,
  lessons: [
    {
      id: "DEF-505-L1",
      idx: 1,
      title: "The VA Discipline: Find, Verify, Prioritize",
      brief: "Ground assessment in inventory and public vulnerability data.",
      theory: [
        {
          type: "p",
          text: "Vulnerability assessment is a discovery business, and its foundation is the **asset inventory** — you cannot patch what you never enumerated. On top of the inventory live the public data structures: **CVE** (the identifier registry), **CVSS** (severity scoring), and the reprioritization layer: CISA's catalog of vulnerabilities observed being actively exploited.",
        },
        {
          type: "table",
          head: ["Data structure", "Answers"],
          rows: [
            ["CVE identifier", "Which publicly-known flaw is this?"],
            ["CVSS base score", "How severe in the abstract?"],
            ["CISA's actively-exploited catalog", "Is this being exploited in the wild RIGHT NOW?"],
            ["EPSS probability", "How likely to be exploited in the next 30 days?"],
            ["Asset criticality (internal)", "What does it break for US if compromised?"],
          ],
        },
        {
          type: "p",
          text: "The prioritization insight of the last decade: severity ≠ urgency. A CVSS-9.8 bug with no public exploitation and an internet-unreachable host may matter less than a CVSS-7.5 with active exploitation campaigns. The catalog of exploited vulnerabilities exists precisely because defenders were drowning in criticals and missing the ones adversaries actually use.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Inventory first, always",
          text: "Every VA program that fails, fails at inventory. Shadow IT can't be scanned, and the finding on the untracked database server is always the one that gets exploited.",
        },
      ],
      task: {
        prompt:
          "Your patch committee wants to reprioritize remediation by real-world exploitation pressure. Which CISA-published catalog — known by a three-letter abbreviation — lists vulnerabilities observed being actively exploited and carries binding patch deadlines for federal agencies? Submit the abbreviation.",
        format: "The three-letter abbreviation.",
        example: "if the catalog were the CVE registry you would submit cve",
      },
      answer: {
        type: "input",
        accepted: ["kev"],
        explain:
          "The Known Exploited Vulnerabilities (KEV) catalog is CISA's list of vulnerabilities with confirmed in-the-wild exploitation — the single strongest 'patch this first' signal available, and the base layer of any exploitation-weighted prioritization scheme.",
      },
      hints: [
        "It is CISA's catalog of flaws with confirmed active exploitation — the abbreviation is also a man's name.",
        "It stands for Known Exploited Vulnerabilities — submit the three initials.",
        "Three letters, K—E—V, the exploit-pressure reprioritization list.",
      ],
      guidewalk: [
        "Locate the exploitation-pressure data structure in the table.",
        "Recall its abbreviation.",
        "Submit the three letters.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "DEF-505-L2",
      idx: 2,
      title: "Scanning in Practice: Credentialed vs Uncredentialed",
      brief: "Know what each scan mode can and cannot see.",
      theory: [
        {
          type: "p",
          text: "Scanners run in two depths. **Uncredentialed** scans probe from the outside — banners, versions, service fingerprints, and remote-observable flaws. **Credentialed** scans log into the host and audit it from inside: installed software, missing patches, weak settings, registry state. The difference in coverage is categorical, not incremental.",
        },
        {
          type: "table",
          head: ["Finding class", "Uncredentialed", "Credentialed"],
          rows: [
            ["Exposed service version banner", "Yes", "Yes"],
            ["Missing OS patch level", "Guess only", "Definitive"],
            ["Insecure configuration (registry/service)", "No", "Yes"],
            ["Local package version drift", "No", "Yes"],
            ["Default/weak local audit policy", "No", "Yes"],
          ],
        },
        {
          type: "p",
          text: "Operational practice: uncredentialed sweeps find the perimeter-visible problems; credentialed scans deliver the real patch state. Every mature program runs both, and treats the delta between them (what the outside sees vs what's actually installed) as its own finding class.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Scanner ≠ truth",
          text: "All scanners false-positive and false-negative; version-based detection particularly. Verify what matters (and what you're about to report as critical) before the remediation meeting — a finding that dies in verification damages the program's credibility for the next one.",
        },
      ],
      task: {
        prompt:
          "The committee asks which scan mode definitively reports missing OS patches and insecure local configurations. Which mode — the one that authenticates into each host to audit its actual installed state — is that?",
        format: "One word (the scan mode).",
        example: "if the mode were the outside-in probe you would submit uncredentialed",
      },
      answer: {
        type: "input",
        accepted: ["credentialed", "authenticated", "credentialed scan"],
        explain:
          "Credentialed (authenticated) scanning logs into hosts and reads the true patch and configuration state — the only mode that definitively answers 'what is actually installed and set'. Uncredentialed scanning can only infer from banners and exposed services.",
      },
      hints: [
        "Ask which mode has the deeper, inside view — the one that actually authenticates to the host.",
        "It is named for what it possesses to gain that inside view — ten letters.",
        "The mode whose name shares a root with 'credentials'.",
      ],
      guidewalk: [
        "Compare the two scan depths in the table.",
        "Identify the one that audits installed state directly.",
        "Submit its name.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "DEF-505-L3",
      idx: 3,
      title: "Prioritization: CVSS, EPSS & Asset Weight",
      brief: "Compute risk so the patch queue reflects reality.",
      theory: [
        {
          type: "p",
          text: "A defensible prioritization combines three axes: **exploitation pressure** (KEV membership, EPSS probability), **technical severity** (CVSS base), and **asset criticality** (what does this system do for the business?). The classic risk arithmetic — likelihood multiplied by impact — is deliberately simple so that the inputs stay honest.",
        },
        {
          type: "table",
          head: ["Axis", "Source", "Question it answers"],
          rows: [
            ["Exploitation pressure", "KEV / EPSS", "Will someone actually try this?"],
            ["Technical severity", "CVSS base", "How bad if it works?"],
            ["Asset criticality", "Internal CMDB", "What breaks for us specifically?"],
            ["Exposure", "Network mapping", "Can the flaw even be reached?"],
          ],
        },
        {
          type: "p",
          text: "Risk-as-numbers keeps prioritization honest — provided the arithmetic stays visible. A 4×5 on the internet-facing payment host outranks a 5×5 nobody can reach; the exposure axis is what the committee usually forgets, and what attackers never do.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Publish the formula",
          text: "Prioritization disputes shrink dramatically when the arithmetic is written down. 'Internet-reachable + KEV + critical asset' is a queue that defends itself in every meeting.",
        },
      ],
      task: {
        prompt:
          "Using the lesson's risk arithmetic, compute the risk score for a finding with likelihood rated four and impact rated five (both on one-to-five scales). Submit the product.",
        format: "A single integer.",
        example: "for likelihood three and impact four you would submit 12",
      },
      answer: {
        type: "input",
        accepted: ["20"],
        explain:
          "Risk = likelihood × impact = 4 × 5 = 20. The point of the arithmetic is comparability: this 20 outranks every 12 and is outranked by nothing in this scheme — a number the committee can rank against every other finding without a debate.",
      },
      hints: [
        "The risk score is the product of the two ratings.",
        "Multiply the likelihood rating by the impact rating.",
        "The product of the likelihood rating and the impact rating — the arithmetic is one multiplication.",
      ],
      guidewalk: [
        "Recall the risk formula.",
        "Multiply the two supplied ratings.",
        "Submit the product.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "DEF-505-L4",
      idx: 4,
      title: "Capstone: Remediation, SLAs & Exceptions",
      brief: "Close findings with owners, deadlines — or documented acceptance.",
      theory: [
        {
          type: "p",
          text: "Findings die one of three ways: **remediated** (fixed and verified — re-scanned, not assumed), **mitigated** (compensating control in place, risk reduced), or **accepted** (documented, owned, time-boxed). The professional failure mode is the silent fourth state — 'notified' — where a finding is emailed to an owner and never tracked again.",
        },
        {
          type: "table",
          head: ["Severity", "Typical remediation SLA", "Rationale"],
          rows: [
            ["Critical / actively exploited", "72 hours to patch or isolate", "Live adversary pressure"],
            ["High", "7-14 days", "Reliable weaponization timeline"],
            ["Medium", "30 days", "Batched change windows"],
            ["Low / informational", "Quarterly cycle", "Hygiene"],
          ],
        },
        {
          type: "p",
          text: "The **risk-acceptance exception** is the escape valve that keeps the program credible: when remediation genuinely cannot happen (legacy constraint, vendor deadlock), the risk is written down, an accountable owner signs it, an expiry date bounds it, and compensating controls are named. An exception register that is reviewed quarterly is governance; exceptions granted verbally are surrender.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Exceptions need expiry dates",
          text: "An unexpiring exception is permanent acceptance without a signature. Every one of them should reappear in front of a human being at a review cadence — or it becomes the finding that gets exploited in year three.",
        },
      ],
      task: {
        prompt:
          "A legacy middleware flaw cannot be patched this year: the vendor is dead and the API depends on the vulnerable behavior. The mitigation is compensating controls plus a formal, signed, time-boxed document recording who owns the residual risk. What is this governance artifact's standard name (two words)?",
        format: "Two words.",
        example: "if the artifact were the change ticket you would submit change ticket",
      },
      answer: {
        type: "input",
        accepted: ["risk acceptance", "risk acceptance form", "exception"],
        explain:
          "A risk acceptance (exception) documents the decision to live with a known risk: the named owner, compensating controls, rationale, and expiry. It is what separates governed residual risk from the silent 'notified' finding that becomes the incident report.",
      },
      hints: [
        "The artifact records a decision to live with a known flaw rather than fix it.",
        "It names the thing being accepted — the residual thing — followed by the act of accepting it.",
        "Two words: the first is 'risk'; the second is the act of agreeing to carry it.",
      ],
      guidewalk: [
        "Identify the escape valve for unremediatable findings.",
        "Name the signed, time-boxed artifact.",
        "Submit its two-word name.",
      ],
      xp: 120,
      minutes: 25,
    },
  ],
  assessment: {
    title: "DEF-505 Certification Check",
    questions: [
      { q: "The foundation of any VA program is…", options: ["the scanner license", "the asset inventory", "the weekly meeting", "the CVE feed"] },
      { q: "CISA's actively-exploited catalog is abbreviated…", options: ["CVE", "CVSS", "KEV", "EPSS"] },
      { q: "Missing-patch detection requires…", options: ["uncredentialed scanning", "credentialed (authenticated) scanning", "port scanning only", "a firewall log review"] },
      { q: "Likelihood four, impact five — the risk score is…", options: ["9", "20", "45", "4"] },
      { q: "A signed, time-boxed 'we will live with it' artifact is a…", options: ["risk acceptance (exception)", "change ticket", "incident report", "scan report"] },
    ],
    answers: [
      { idx: 1, why: "You cannot assess or patch what was never inventoried." },
      { idx: 2, why: "Known Exploited Vulnerabilities — the exploitation-pressure catalog." },
      { idx: 1, why: "Authenticated scans read the true installed state." },
      { idx: 1, why: "Multiply likelihood four by impact five and the product is twenty." },
      { idx: 0, why: "Governed residual risk: named owner, controls, expiry." },
    ],
    passScore: 4,
    xp: 150,
  },
};

const DEF_506: CourseSeed = {
  slug: "DEF-506",
  code: "DEF-506",
  title: "Threat Intelligence",
  level: "medium",
  summary:
    "Intel that changes decisions: the four consumption levels, the intelligence cycle, ATT&CK as the shared language between teams, and closing the loop from reporting to new detections.",
  hours: 4,
  lessons: [
    {
      id: "DEF-506-L1",
      idx: 1,
      title: "Intel That Gets Used: The Four Levels",
      brief: "Match intelligence products to the decisions they feed.",
      theory: [
        {
          type: "p",
          text: "Threat intelligence fails when it is undifferentiated feed-spam. The working model separates four products by consumer: **strategic** (campaigns, actors, trends — feeds executive and budget decisions), **operational** (adversary capability and infrastructure — feeds defenders planning countermeasures), **tactical** (TTPs — feeds detection engineering and hunt), and **technical** (the machine-readable artifacts: hashes, domains, IPs — feeds blocklists and sensors).",
        },
        {
          type: "table",
          head: ["Level", "Product", "Consumer"],
          rows: [
            ["Strategic", "Actor narratives, trends, forecasts", "Leadership, budget owners"],
            ["Operational", "Campaign infrastructure, capability assessments", "Security architecture, IR planning"],
            ["Tactical", "TTPs mapped to ATT&CK", "Detection engineering, threat hunting"],
            ["Technical", "Hashes, IPs, domains, mutexes", "Sensors, blocklists, SIEM feeds"],
          ],
        },
        {
          type: "p",
          text: "The test of any intel product: which decision does it change this week? A strategic report that changes no budget line, a technical feed that no sensor consumes — both are costs with no return. Matching the level to the consumer is the discipline.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Feeds are fuel, not intelligence",
          text: "A feed of domains is raw material. Intelligence is the decision it changes — which is why the levels model starts with consumers, not sources.",
        },
      ],
      task: {
        prompt:
          "Your SIEM team wants machine-readable artifacts — hashes, IPs, domains, mutex names — to push directly into blocklists and detection rules. Which of the four intelligence levels is that product?",
        format: "One word — the level.",
        example: "if the product were actor narratives you would submit strategic",
      },
      answer: {
        type: "input",
        accepted: ["technical"],
        explain:
          "Technical intelligence is the machine-readable layer — hashes, IPs, domains, mutexes — consumed directly by sensors, blocklists and SIEM rules. It is the most perishable level (indicators age in days) and the most automatable.",
      },
      hints: [
        "Match the product to the consumer: sensors and blocklists eat machine-readable artifacts.",
        "It is the lowest, most granular level of the four — the one automation consumes directly.",
        "The level named for its machinable artifacts, opposite pole from strategic narratives.",
      ],
      guidewalk: [
        "Identify the consumer: blocklists and detection rules.",
        "Find the level whose product is hashes/IPs/domains.",
        "Submit the level name.",
      ],
      xp: 90,
      minutes: 20,
    },
    {
      id: "DEF-506-L2",
      idx: 2,
      title: "The Intelligence Cycle",
      brief: "Run intel as requirements-first, feedback-closed.",
      theory: [
        {
          type: "p",
          text: "The intelligence cycle is a requirements discipline: **direction** (what decisions do we actually need to inform — the questions), **collection** (which sources answer them), **processing** (normalizing the raw into comparable data), **analysis** (producing assessments with sources and confidence), **dissemination** (the product reaching its consumer), and **feedback** (the consumer telling you whether it helped).",
        },
        {
          type: "table",
          head: ["Cycle stage", "Quality bar"],
          rows: [
            ["Direction", "Written questions tied to decisions, not 'everything on X'"],
            ["Collection", "Sources matched to questions; cost and coverage known"],
            ["Processing", "Normalized, deduplicated, timestamped"],
            ["Analysis", "Assessments with confidence and sourcing — not recycled vendor copy"],
            ["Dissemination", "The consumer actually receives it in a usable form"],
            ["Feedback", "Did the product change a decision? Recorded, looped back"],
          ],
        },
        {
          type: "p",
          text: "The cycle's most-skipped stage is the first. 'Collect everything' produces the feed-spam failure; requirements written as decision-tied questions ('do we patch X before the change freeze?') produce intelligence that gets consumed. The second-most-skipped stage is the last — without feedback, the same low-value product ships forever.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Answer the question you were asked",
          text: "An analyst who answers 'should we isolate that vendor?' with a 40-page actor dossier failed. The question sets the scope and the deadline — always.",
        },
      ],
      task: {
        prompt:
          "The cycle starts with the stage that defines which decisions need informing and writes the questions that focus all subsequent collection. What is this first stage's name?",
        format: "One word — the stage.",
        example: "if the stage were gathering raw data you would submit collection",
      },
      answer: {
        type: "input",
        accepted: ["direction", "planning and direction", "requirements"],
        explain:
          "Direction is the requirements stage: decision-tied questions that scope collection. Skip it and you collect everything, process mountains, and ship products nobody asked for — the root cause of the feed-spam failure mode.",
      },
      hints: [
        "It is the stage that writes the questions before any data gathering begins.",
        "It defines what the effort needs to answer, so the analysts' work lands on real decisions.",
        "One word — the stage that steers the whole cycle, starting with 'd'.",
      ],
      guidewalk: [
        "Locate the cycle's first stage.",
        "Note what it produces: the questions that scope the effort.",
        "Submit the stage name.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "DEF-506-L3",
      idx: 3,
      title: "ATT&CK as the Shared Language",
      brief: "Map adversary TTPs into coverage and gaps.",
      theory: [
        {
          type: "p",
          text: "ATT&CK gives intel and defense a common vocabulary: a reported **technique** maps to the same cell in your matrix as in the vendor's report. Coverage analysis becomes arithmetic: overlay adversary TTPs on your detection stack and the empty cells are your gaps, ranked by how often the adversary uses them.",
        },
        {
          type: "table",
          head: ["Adversary profile row (from intel)", "Coverage question"],
          rows: [
            ["Persistence: T1053 scheduled task, T1547 run key, T1136 account creation", "Do we alert on all three?"],
            ["Initial access: T1566 phishing", "Do we monitor mail-delivered script execution?"],
            ["C2: T1071 application-layer protocol", "Can we see beaconing over HTTPS?"],
            ["Exfiltration: T1567 web service", "Can we detect bulk upload to file hosts?"],
          ],
        },
        {
          type: "p",
          text: "The overlay discipline: for each technique in the adversary's profile, ask whether you have a rule, a log source, or nothing. The gaps found this way are the most defensible detection backlog that exists — each gap is tied to a technique with documented real-world usage, and the fix (rule + telemetry + test) is scoped by the technique itself.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Heat maps are for humans, gaps are for work",
          text: "Publishing an ATT&CK heat map is theater unless every empty cell is costed and scheduled. The overlay's product is a backlog, not a slide.",
        },
      ],
      task: {
        prompt:
          "An intel report lists the adversary's techniques by tactic. From the profile table in this lesson, how many distinct techniques are filed under the Persistence tactic?",
        format: "A single integer.",
        example: "if four techniques were filed under Credential Access you would submit 4",
      },
      answer: {
        type: "input",
        accepted: ["3"],
        explain:
          "The profile files three Persistence techniques — scheduled task, run key, and account creation. Each is a separate coverage question: three detection gaps if none alert, and a ranked backlog if your telemetry answers even one of them.",
      },
      hints: [
        "Count the distinct technique entries in the profile row for that tactic.",
        "The row lists a task technique, a registry technique, and an account technique.",
        "The count is a small single digit — the number of distinct technique IDs listed.",
      ],
      guidewalk: [
        "Find the Persistence row in the profile table.",
        "Count the distinct techniques it lists.",
        "Submit the count.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "DEF-506-L4",
      idx: 4,
      title: "Capstone: From Intel to Detection",
      brief: "Close the loop: reporting becomes rules becomes hunts.",
      theory: [
        {
          type: "p",
          text: "The final discipline converts reporting into defense: a technique-sighted report becomes a **detection rule** (Sigma — the portable format you drive in the Purple Studio workbench), the rule goes through detection-as-code gates, and a hunt sweep retroactively searches historical telemetry for the same behavior. The intel loop closes when the NEXT report of the same adversary lights up a rule you wrote from the LAST one.",
        },
        {
          type: "table",
          head: ["Conversion", "From intel…", "…to defense"],
          rows: [
            ["Indicator → blocklist", "C2 domain from a report", "Sensor rule, firewall feed"],
            ["TTP → rule", "Scheduled-task persistence technique", "Sigma rule → SIEM via CI"],
            ["TTP → hunt", "Application-layer C2 behavior", "Hypothesis + telemetry sweep"],
            ["Campaign → architecture", "Attack path pattern", "Segmentation / control change"],
          ],
        },
        {
          type: "p",
          text: "The loop's direction matters: intel → detection → (detection fires) → IR → (forensics) → back to intel. Each pass around the loop compounds: the adversary's second campaign meets the rulebook you wrote during the first. Teams that only 'read' intelligence never close the loop and never compound.",
        },
        {
          type: "callout",
          tone: "info",
          title: "The portable rule is the keystone",
          text: "The Sigma format is what makes intel-to-detection transferable: write once against the technique, compile for whichever SIEM you run, and the rule survives both vendor migrations and team reorgs.",
        },
      ],
      task: {
        prompt:
          "Converting a TTP sighting into a deployable detection, you want the portable, vendor-neutral rule format — the one used by this platform's Purple Studio workbench — that compiles to multiple SIEM backends. Name the format.",
        format: "One word — the format name.",
        example: "if the format were the vendor's native language you would submit native",
      },
      answer: {
        type: "input",
        accepted: ["sigma"],
        explain:
          "Sigma is the open, vendor-neutral detection-rule format: a YAML rule describing event conditions that compiles to Splunk SPL, Sentinel KQL, Elastic queries and more. It is the keystone of the intel-to-detection conversion — and the format the platform's Purple Studio drills.",
      },
      hints: [
        "It is the open rule format for portable SIEM detections — named after a Greek letter.",
        "The platform workbench that runs detection tasks is named after it (Purple Studio).",
        "Five letters, begins with 's', the eighteenth letter of the Greek alphabet.",
      ],
      guidewalk: [
        "Identify the portable detection-rule format.",
        "Recall which platform workbench drives it.",
        "Submit the format's name.",
      ],
      xp: 120,
      minutes: 25,
    },
  ],
  assessment: {
    title: "DEF-506 Certification Check",
    questions: [
      { q: "Machine-readable hashes, IPs and domains are which intel level?", options: ["Strategic", "Operational", "Tactical", "Technical"] },
      { q: "The intelligence cycle's first stage is…", options: ["collection", "direction (requirements)", "dissemination", "analysis"] },
      { q: "ATT&CK-based coverage analysis overlays…", options: ["vendor revenue", "adversary TTPs on your detection stack", "uptime charts", "password age"] },
      { q: "The vendor-neutral portable detection rule format is…", options: ["Sigma", "Splunk SPL", "YARA only", "Snort"] },
      { q: "The cycle closes when…", options: ["the report is filed", "a decision changes and feedback is recorded", "the feed loads", "the meeting ends"] },
    ],
    answers: [
      { idx: 3, why: "Technical intelligence = machine-readable indicators for sensors and blocklists." },
      { idx: 1, why: "Direction writes the decision-tied questions that scope everything after." },
      { idx: 1, why: "Overlay TTPs on your detection stack; the empty cells are the gaps." },
      { idx: 0, why: "Sigma rules compile to multiple SIEM backends." },
      { idx: 1, why: "Intelligence is measured by decisions changed, with feedback recorded." },
    ],
    passScore: 4,
    xp: 150,
  },
};

export const DEF_COURSES_B: CourseSeed[] = [DEF_504, DEF_505, DEF_506];
