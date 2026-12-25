import type { CourseSeed } from "./types";

/** Defensive-ops path (Part A): SOC analyst workflow, incident response, digital forensics. */

const DEF_501: CourseSeed = {
  slug: "DEF-501",
  code: "DEF-501",
  title: "SOC Analyst: Alert Triage",
  level: "easy",
  summary:
    "The first-responder craft: how a SOC is tiered, how to read an alert's fields and process lineage, how to hand down a defensible verdict, and how to write the escalation note that survives scrutiny.",
  hours: 3,
  lessons: [
    {
      id: "DEF-501-L1",
      idx: 1,
      title: "Inside the SOC: Tiers, Workflow & the Alert Queue",
      brief: "Learn who touches an alert first — and why that matters.",
      theory: [
        {
          type: "p",
          text: "A security operations center is a pipeline of escalating judgment. Raw telemetry becomes alerts; alerts become investigations; investigations become incidents. The classic tiering gives each stage a dedicated human role so that attention is spent where it is earned.",
        },
        {
          type: "table",
          head: ["Tier", "Duty", "Clock"],
          rows: [
            ["Tier one — monitoring & triage", "First contact: validate, enrich, close or escalate", "Minutes per alert"],
            ["Tier two — investigation", "Deep-dive escalated alerts, scope the blast radius, pull host/network evidence", "Hours"],
            ["Tier three — hunt & IR support", "Threat hunting, intel, incident handling, detection engineering feedback", "Days/weeks"],
          ],
        },
        {
          type: "p",
          text: "The queue is the physics of the job: alert volume scales with estate size, and triage throughput caps what a shift can honestly process. That is why tier-one's core skill is *rapid defensible judgment* — closing 40 alerts an hour with a sentence of justification each, and escalating the two that matter.",
        },
        {
          type: "callout",
          tone: "info",
          title: "The triage skill is transferable",
          text: "Reading a queue fast, with written justification for every verdict, is the exact skill an attacker on the other side must predict — your triage speed is their dwell-time ceiling.",
        },
      ],
      task: {
        prompt:
          "A new alert lands in the SOC queue: suspicious PowerShell on HR-LT-14. Which tier of the SOC is the first human to touch this alert — the one whose whole job is first contact, validation and the escalate-or-close decision?",
        format: "The tier (e.g. tier two).",
        example: "if deep investigation were the first touch you would submit tier two",
      },
      answer: {
        type: "input",
        accepted: ["tier 1", "t1", "1", "tier one"],
        explain:
          "Tier one owns monitoring and triage: first contact with every alert, quick validation and enrichment, and the decision to close or escalate. Deep-dive investigation belongs to the tier above — which only sees the alerts tier one lets through.",
      },
      hints: [
        "The queue-facing level — the one whose whole job is first contact with alerts as they arrive.",
        "Counting the tiers bottom-up from the monitoring desk, it is the entry rung of the ladder.",
        "The tier whose duty is monitoring and triage, before deeper investigation begins.",
      ],
      guidewalk: [
        "Locate the duty 'monitoring & triage' in the tier table.",
        "Identify the first-contact tier.",
        "Submit it.",
      ],
      xp: 90,
      minutes: 20,
    },
    {
      id: "DEF-501-L2",
      idx: 2,
      title: "Reading an Alert: Lineage, ATT&CK & Confidence",
      brief: "Interrogate an alert's fields before trusting its severity.",
      theory: [
        {
          type: "p",
          text: "An alert is a claim, not a fact. Its load-bearing fields: the **entity** (which host/user/object), the **technique** (the ATT&CK mapping — what behavior fired), the **severity** (calculated impact) and the **confidence** (how sure the rule is). Severity and confidence are independent axes: a high-severity, low-confidence rule is a completely different triage problem than a low-severity, high-confidence one.",
        },
        {
          type: "table",
          head: ["Lineage pattern", "Story it tells", "Tactic mapping"],
          rows: [
            ["outlook.exe → powershell.exe", "Email-delivered script execution", "Initial Access via Phishing"],
            ["winword.exe → cmd.exe", "Macro document payload", "Execution via Office"],
            ["wscript.exe → powershell.exe", "Dropper handing off to script engine", "Execution + Defense Evasion"],
            ["services.exe → unknown.exe", "Service-based persistence just activated", "Persistence + Privilege Escalation"],
          ],
        },
        {
          type: "p",
          text: "Process lineage is the cheapest forensic context available at triage time: the parent tells you the delivery vector before you ever open the binary. That is why attacker tradecraft invests so heavily in *parent spoofing* and *process injection* — breaking the lineage story is breaking the triage narrative.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Parent-child is testimony, not proof",
          text: "A legitimate lineage can still be malicious (the scheduled-task host is trusted; the task's payload is not). Lineage narrows hypotheses — it never closes them alone.",
        },
      ],
      task: {
        prompt:
          "The alert's process lineage reads: outlook.exe (parent) spawned powershell.exe (child) with an encoded command. Using ATT&CK, which tactic does the parent process's identity indicate this activity belongs to?",
        format: "The tactic name (two words).",
        example: "if it were about spreading internally you would submit lateral movement",
      },
      answer: {
        type: "input",
        accepted: ["initial access", "ta0001"],
        explain:
          "The email client as parent means the payload arrived through the mailbox — phishing, the canonical Initial Access technique (TA0001). The powershell child is the Execution step; the lineage answers the 'how did it get in' question first.",
      },
      hints: [
        "Ask what the parent process tells you about how the execution arrived.",
        "The mail client as parent means delivery was through the mailbox — the getting-in phase.",
        "The tactic that answers 'how did they get in?', the first column of the ATT&CK matrix — two words.",
      ],
      guidewalk: [
        "Read the lineage table's row for the mail client as parent.",
        "Note the delivery-phase story it tells.",
        "Map that story to its tactic name.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "DEF-501-L3",
      idx: 3,
      title: "The Triage Verdict: TP, FP, Benign, Unknown",
      brief: "Hand down a verdict you can defend in a review.",
      theory: [
        {
          type: "p",
          text: "Every alert exits triage with one of four verdicts. **True positive**: real adversary behavior — escalate. **False positive**: the rule's logic matched, but no adversary exists — feed it back to detection engineering. **Benign true positive**: the behavior happened and was authorized (pen test, admin script, backup software) — document why. **Unknown**: not enough evidence yet — gather context, never guess.",
        },
        {
          type: "table",
          head: ["Verdict", "Required evidence", "Next action"],
          rows: [
            ["True positive", "Lineage + artifact + context all consistent", "Escalate to investigation"],
            ["False positive", "Benign cause identified and documented", "Close with justification; tune rule"],
            ["Benign true positive", "Change ticket / authorization located", "Close as authorized; note actor"],
            ["Unknown", "Insufficient evidence either way", "Gather more context; time-box it"],
          ],
        },
        {
          type: "p",
          text: "The professional standard is the *defensible verdict*: each closure carries a sentence of justification that a quarterly review (or a court, in the worst case) can audit. 'Closed: matched approved change CHG-2291, scheduled task deployed by infra team, ticket attached' — that is a real verdict.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Change records are your co-star",
          text: "Half of triage speed is knowing where the change-management and asset-inventory systems are. Checking them is the fastest route from 'unknown' to a defensible close.",
        },
      ],
      task: {
        prompt:
          "At 02:14 the SIEM fires on a new scheduled task creating itself on a build server. The alert looks alarming, but change record CHG-8891 documents a monitoring-agent upgrade, approved and owned by the platform team, occurring in this exact window. What is the correct verdict class for this alert?",
        format: "The verdict class (two words).",
        example: "if an adversary were confirmed you would submit true positive",
      },
      answer: {
        type: "input",
        accepted: ["false positive", "fp", "benign true positive", "benign"],
        explain:
          "With the change record tied to the same window, host, and actor, the rule's logic fired on an authorized action — the benign-cause-is-documented case. The verdict and its justification (CHG-8891) go in the closure note; without the ticket you would have stayed at 'unknown'.",
      },
      hints: [
        "Match the alert against the change-control record before judging the signature itself.",
        "An approved, owned maintenance action in the same window explains the behavior without an adversary.",
        "The verdict class where the detection logic fired but no adversary exists — the two-word name that starts with 'false'.",
      ],
      guidewalk: [
        "Look for an authorized explanation in the alert context.",
        "Tie the change record to host, window and actor.",
        "Classify accordingly — no adversary, rule logic still fired.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "DEF-501-L4",
      idx: 4,
      title: "Capstone: Write the Alert Note",
      brief: "Escalate so the next analyst inherits a case, not a riddle.",
      theory: [
        {
          type: "p",
          text: "The escalation note is triage's real output — the document that hands a case to investigation without loss of context. Its structure: **what fired** (entity, technique, first-seen), **what you established** (lineage, enrichment, authorization checks), **what you could not** (gaps), and **recommended next steps** (isolation? host pull? hunt sweep?).",
        },
        {
          type: "table",
          head: ["Note section", "Failure when missing"],
          rows: [
            ["Entity & technique", "Investigator re-does the triage"],
            ["Lineage & artifacts", "Evidence disappears before collection"],
            ["Authorization checks", "Benign case gets escalated, adversary case gets documented"],
            ["Indicators extracted", "Other defenders can't block or hunt"],
            ["Recommended action", "Decision paralysis at handoff"],
          ],
        },
        {
          type: "p",
          text: "The most transferable part of your note is the indicators — the hashes, domains, IPs and user agents you extracted. They port directly into blocklists, hunt queries and retro-scans: your one alert can retroactively light up every other host that ever touched the same artifact.",
        },
        {
          type: "callout",
          tone: "opsec",
          title: "Purple truth",
          text: "A quality alert note is the cheapest detection improvement available: analysts who extract indicators well make every future alert on the same adversary faster to close — the exact feedback loop tier three formalizes.",
        },
      ],
      task: {
        prompt:
          "Your escalation note will be read by an investigator, a hunter, and (in a bad week) a court. Which single class of artifacts from your note travels furthest — instantly usable by blocklists, hunt queries, and retro-scans of the whole estate? Name it (the standard abbreviation is fine).",
        format: "The artifact class name or abbreviation.",
        example: "if the answer were the timeline you would submit timeline",
      },
      answer: {
        type: "input",
        accepted: ["iocs", "indicators of compromise", "ioc"],
        explain:
          "Indicators of compromise (IOCs) — hashes, domains, IPs, artifacts — are the portable units of triage output: block them, hunt for them, retro-scan historical telemetry for them. Your lineage story convinces one investigator; your indicators arm every defender at once.",
      },
      hints: [
        "Ask what travels from your note directly into other tools — blocklists, hunt queries, retro-scans.",
        "The artifacts other defenders act on without reading your narrative: hashes, domains, addresses.",
        "The plural abbreviation of the phrase naming these artifacts — commonly written in all caps.",
      ],
      guidewalk: [
        "Identify which note section other systems can consume directly.",
        "Recall the standard name for extracted portable evidence.",
        "Submit the abbreviation or full phrase.",
      ],
      xp: 120,
      minutes: 25,
    },
  ],
  assessment: {
    title: "DEF-501 Certification Check",
    questions: [
      { q: "First contact with a new alert belongs to…", options: ["tier one (monitoring & triage)", "tier two (investigation)", "tier three (hunting)", "the CISO"] },
      { q: "outlook.exe as the parent of powershell.exe indicates…", options: ["an internal scheduled job", "email-delivered execution (initial access)", "a false positive by definition", "privileged service abuse"] },
      { q: "A verdict of 'false positive' requires…", options: ["a hunch", "an identified benign cause, documented", "manager approval", "nothing — it is the default"] },
      { q: "Which note section arm other defenders directly?", options: ["Recommended action", "Entity & technique", "Indicators extracted", "Gaps"] },
      { q: "Severity and confidence in an alert are…", options: ["the same axis", "independent axes", "always equal", "both ignored in triage"] },
    ],
    answers: [
      { idx: 0, why: "Tier one owns monitoring and triage — the escalate-or-close decision." },
      { idx: 1, why: "The mail client parent points at phishing as the delivery vector — initial access." },
      { idx: 1, why: "A defensible FP closure documents the benign cause (change ticket, admin script)." },
      { idx: 2, why: "IOCs port into blocklists, hunts and retro-scans without reading the narrative." },
      { idx: 1, why: "High severity + low confidence is a different problem than the inverse — treat them separately." },
    ],
    passScore: 4,
    xp: 150,
  },
};

const DEF_502: CourseSeed = {
  slug: "DEF-502",
  code: "DEF-502",
  title: "Incident Response",
  level: "medium",
  summary:
    "When triage says 'adversary': the NIST lifecycle, containment decisions under pressure, evidence handling that survives chain-of-custody scrutiny, and the post-incident review that actually changes the program.",
  hours: 4,
  lessons: [
    {
      id: "DEF-502-L1",
      idx: 1,
      title: "The IR Lifecycle: From Alert to Lessons Learned",
      brief: "Run incidents as a lifecycle, not an adrenaline event.",
      theory: [
        {
          type: "p",
          text: "NIST SP 800-61 frames incident response as a cycle: **preparation** (playbooks, contacts, tooling, drills), **detection & analysis** (triage's escalated output arrives here), **containment, eradication & recovery** (stop the spread, remove the adversary, restore), and **post-incident activity** (the review that feeds preparation).",
        },
        {
          type: "table",
          head: ["Phase", "Dominant question", "Failure mode when skipped"],
          rows: [
            ["Preparation", "Can we respond at all?", "First incident invents the process live"],
            ["Detection & analysis", "What is happening, where, how deep?", "Scoping by assumption, not evidence"],
            ["Containment", "How do we stop it spreading?", "Cleanup before isolation → re-infection"],
            ["Eradication", "How do we remove it completely?", "Backdoored restoration from tainted media"],
            ["Recovery", "How do we come back safely?", "Returning to a still-compromised estate"],
            ["Post-incident", "What did we learn?", "Same incident, next quarter"],
          ],
        },
        {
          type: "p",
          text: "The most common real-world sequencing failure: treating eradication as a one-step cleanup. Real eradication is the removal of every persistence mechanism the adversary installed — each backdoor, rogue account, scheduled task and implanted credential — verified by hunt, before recovery claims victory.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Recovery from a tainted image is re-infection",
          text: "Restoring from backups taken during the intrusion window (or worse, while the adversary held the domain) resurrects their persistence. Determine dwell time before trusting any restore point.",
        },
      ],
      task: {
        prompt:
          "Containment succeeded at 06:40: the adversary's channels are cut and the spread is stopped. Following the NIST lifecycle's ordering, which phase runs next — the removal of every persistence mechanism before any recovery begins?",
        format: "The phase name (one word).",
        example: "if the next phase were recovery you would submit recovery",
      },
      answer: {
        type: "input",
        accepted: ["eradication", "eradicate"],
        explain:
          "Eradication follows containment: remove every persistence mechanism — backdoors, rogue accounts, implanted credentials, malicious tasks — and verify by hunt that nothing remains, before recovery returns systems to service.",
      },
      hints: [
        "Ask what comes after the bleeding is stopped but before anything returns to service.",
        "It is the removal phase — eliminating every foothold the adversary installed.",
        "One word beginning with 'e', meaning root-out-and-destroy.",
      ],
      guidewalk: [
        "Locate the phase ordering in the lifecycle table.",
        "Find the phase between containment and recovery.",
        "Submit its name.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "DEF-502-L2",
      idx: 2,
      title: "Containment Under Fire",
      brief: "Make the stop-the-bleeding decisions that buy everything else.",
      theory: [
        {
          type: "p",
          text: "Containment strategy runs on two clocks: **short-term** (cut the active channel — isolate the host, disable the account, sinkhole the domain) and **long-term** (rebuild trust boundaries — credential resets, segmentation fixes, key rotation). The decision that matters most is the first one, made with imperfect information.",
        },
        {
          type: "table",
          head: ["Scenario", "First containment move", "Why it precedes cleanup"],
          rows: [
            ["Ransomware actively encrypting", "Isolate the host NOW (network-level pull)", "Every minute extends the encrypted blast radius"],
            ["Confirmed phishing → harvested credentials", "Disable/rotate the account", "The credential works from anywhere"],
            ["Beaconing workstation, no clear impact yet", "Isolate, keep volatile evidence alive", "Enables capture before power-off destroys memory"],
            ["Compromised server in the DMZ", "Firewall the exfil path, preserve the box", "Preserves evidence while cutting the channel"],
          ],
        },
        {
          type: "p",
          text: "The ransomware rule demonstrates the philosophy perfectly: with encryption in progress, you do not gracefully shut down, image RAM, or open a ticket — you cut the network. Volatile evidence loss is real, but the physical harm rate is higher. Containment is where incident response becomes triage in the medical sense: accept bounded loss to stop unbounded loss.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Pre-stage the authority",
          text: "The time to learn who can authorize a fleet-wide host isolation is at 2 a.m. — with a phone tree and a pre-signed delegation, not a governance debate.",
        },
      ],
      task: {
        prompt:
          "At 03:52 an HR laptop shows a live ransomware process actively encrypting shares. Every minute extends the damage. What is the immediate first containment action for this host?",
        format: "One word — the network-focused containment verb.",
        example: "if the correct move were to rotate credentials you would submit rotate",
      },
      answer: {
        type: "input",
        accepted: ["isolate", "isolation", "disconnect"],
        explain:
          "Active encryption means you cut the host from the network immediately — network-level isolation stops both the encryption of remote shares and any C2, and the bounded evidence loss is accepted against the unbounded damage rate. Everything else comes after the bleeding stops.",
      },
      hints: [
        "With damage accumulating per minute, the first move is the fastest network-level one, not the gentlest forensic one.",
        "Cut the machine off from everything — shares, C2, peers — at the network layer.",
        "One word: the same verb used for a patient in quarantine, beginning with 'i'.",
      ],
      guidewalk: [
        "Recognize the scenario: damage actively accumulating per minute.",
        "Identify the fastest network-level stop.",
        "Submit the containment verb.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "DEF-502-L3",
      idx: 3,
      title: "Evidence Handling & the Order of Volatility",
      brief: "Collect what dies first — before it dies.",
      theory: [
        {
          type: "p",
          text: "Incident response is evidence work under time pressure. RFC 3227's **order of volatility** dictates collection sequence: registers and CPU cache first, then the volatile silicon that holds running state, then swap, then disk, then remote logs and archival backups. You collect what dies fastest before anything that survives.",
        },
        {
          type: "table",
          head: ["Order", "Evidence class", "Lifespan"],
          rows: [
            ["First", "CPU registers, cache", "Milliseconds"],
            ["Second", "The volatile silicon holding live state", "Until power-off"],
            ["Third", "Swap, temp filesystems", "Until reboot/reuse"],
            ["Fourth", "Disk (imaged with write blockers)", "Days-weeks"],
            ["Fifth", "Remote logs, monitoring data", "Weeks"],
            ["Sixth", "Archival backups, media", "Years"],
          ],
        },
        {
          type: "p",
          text: "The operational translation: **capture volatile state before any reboot**. A host that gets power-cycled to 'clean it up' has destroyed the injected code, the plaintext credential cache, the active connections and the encryption keys — the evidence that would have identified the adversary — before a single disk byte was lost. Disk survives; the live state does not.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Rebooting is evidence destruction",
          text: "The sympathetic helpdesk instinct to power-cycle a compromised machine is forensically equivalent to shredding the scene. First-response training exists to beat this reflex — isolate the host, then acquire volatile state, in that order.",
        },
      ],
      task: {
        prompt:
          "You are first on scene for a compromised server (already isolated from the network). Following the order of volatility, which class of evidence must you acquire from the live host before ANY reboot — the volatile medium holding running code, plaintext secrets and active connections?",
        format: "One word — the volatile medium.",
        example: "if the answer were the disk image you would submit disk",
      },
      answer: {
        type: "input",
        accepted: ["memory", "ram"],
        explain:
          "The machine's volatile silicon is second in the order of volatility (after CPU cache) and first in practical acquisition: injected code, decrypted secrets and live connections exist only until power-off. Disk images can wait; this cannot.",
      },
      hints: [
        "Follow the ordering from most to least volatile — what dies at power-off?",
        "Live process state, plaintext secrets and running code all vanish with the power button.",
        "Five letters — the volatile silicon holding running state (its three-letter alias also accepted).",
      ],
      guidewalk: [
        "Rank the evidence classes by lifespan.",
        "Pick the one that dies at power-off, after CPU cache.",
        "Submit the medium's name.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "DEF-502-L4",
      idx: 4,
      title: "Capstone: The Post-Incident Review",
      brief: "Convert the incident into program improvement.",
      theory: [
        {
          type: "p",
          text: "The **post-incident review** (AAR) is where the program compounds — or where the same incident happens next quarter. Its inputs: the full timeline, the detection story (when did we FIRST have the data to see it?), the response decisions, and the cost. Its outputs: owned, dated **action items** — new detections, new playbooks, architecture changes.",
        },
        {
          type: "table",
          head: ["AAR element", "Quality bar"],
          rows: [
            ["Timeline", "Every claim timestamped against a source"],
            ["Detection gap analysis", "The first moment detection was possible with data we had"],
            ["Response decisions", "What was known at decision time — not hindsight"],
            ["Action items", "Named owner, due date, verification criterion"],
            ["Metrics", "MTTD, MTTR, scope, cost — before/after"],
          ],
        },
        {
          type: "p",
          text: "The **blameless** discipline is what makes the AAR honest: if the review can cost someone their job, the timeline will be curated to protect people, and the root cause survives. Blamelessness is not kindness — it is evidence integrity.",
        },
        {
          type: "callout",
          tone: "info",
          title: "The best question in the room",
          text: "'When did we first have the data that would have shown this?' — not 'when did we notice'. The delta between those two timestamps is a detection engineering gap, and it is worth more than any finger-pointing.",
        },
      ],
      task: {
        prompt:
          "A review facilitator opens the post-incident meeting by stating its ground rule: the meeting examines system failures and process gaps, and it will not allocate personal fault — because curated timelines protect careers and kill root causes. What is this discipline's standard one-word name?",
        format: "One word.",
        example: "if the discipline were called 'open' you would submit open",
      },
      answer: {
        type: "input",
        accepted: ["blameless"],
        explain:
          "The blameless post-incident review removes personal-fault allocation so timelines stay honest and root causes survive — the discipline that makes the AAR's evidence integrity real.",
      },
      hints: [
        "The ground rule is the absence of one specific thing a courtroom assigns.",
        "The discipline's name is that absence made into an adjective.",
        "One word — the negative of 'full of fault-finding'.",
      ],
      guidewalk: [
        "Identify what the facilitator has removed from the meeting.",
        "Name the discipline after that removal.",
        "Submit the one-word name.",
      ],
      xp: 120,
      minutes: 25,
    },
  ],
  assessment: {
    title: "DEF-502 Certification Check",
    questions: [
      { q: "In the NIST lifecycle, what follows containment?", options: ["Preparation", "Eradication", "Detection", "Recovery"] },
      { q: "A host is actively encrypting shares. The first move is…", options: ["graceful shutdown", "network isolation", "open a ticket", "image the disk"] },
      { q: "Restoring from a backup taken mid-intrusion risks…", options: ["slow restores", "re-infection with the adversary's persistence", "license issues", "nothing"] },
      { q: "A blameless review exists to protect…", options: ["careers, primarily", "evidence integrity and root-cause honesty", "the vendor", "the budget"] },
      { q: "'When did we first have the data that would have shown this?' measures…", options: ["analyst negligence", "the detection engineering gap", "backup speed", "attacker skill"] },
    ],
    answers: [
      { idx: 1, why: "Eradication removes all persistence before recovery returns systems to service." },
      { idx: 1, why: "Network-level isolation stops both share encryption and C2 immediately." },
      { idx: 1, why: "The backup can contain the adversary's persistence or implants." },
      { idx: 1, why: "Without blamelessness, timelines get curated and root causes die." },
      { idx: 1, why: "The delta between data-available and noticed is the detection gap." },
    ],
    passScore: 4,
    xp: 150,
  },
};

const DEF_503: CourseSeed = {
  slug: "DEF-503",
  code: "DEF-503",
  title: "Digital Forensics",
  level: "medium",
  summary:
    "Evidence that survives scrutiny: sound acquisition and integrity, the Windows artifact set that reconstructs execution, memory forensics for what never touched disk, and timeline reconstruction from artifacts.",
  hours: 4,
  lessons: [
    {
      id: "DEF-503-L1",
      idx: 1,
      title: "Acquisition & Evidence Integrity",
      brief: "Make a copy that proves it hasn't changed.",
      theory: [
        {
          type: "p",
          text: "Forensic soundness starts at acquisition: you almost never analyze the original. You image with a **write blocker**, you hash the evidence source and the image, and you record who handled what, when — **chain of custody**. The hash pair is what converts an accusation into evidence: it lets you demonstrate, months later, that the analyzed copy is bit-for-bit the seized data.",
        },
        {
          type: "table",
          head: ["Practice", "What it guarantees", "Failure story"],
          rows: [
            ["Write blocker", "No accidental writes during imaging", "The 'evidence' now has your own timestamps"],
            ["Hash at acquisition", "The image equals the source", "'We think it's the same file' is not testimony"],
            ["Chain of custody log", "Every handoff documented", "Evidence excluded for undocumented access"],
            ["Working on copies only", "Originals preserved", "Analysis tooling wrote logs onto the original"],
          ],
        },
        {
          type: "p",
          text: "The verification ritual is simple and non-negotiable: hash the source before imaging, hash the image after, and record both. At any later point, re-hashing the working image must reproduce the recorded digest — a mismatch is not a technicality, it is the end of the exhibit.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Same discipline, offensive mirror",
          text: "Red-teamers keep chain-of-custody on their own actions too: engagement logging that shows exactly what was touched, when — the antidote to 'the testers broke it' claims is a tamper-evident record of your own operations.",
        },
      ],
      task: {
        prompt:
          "During acquisition you hash the evidence source, image it with a write blocker, and hash the image; the two digests match. Later, re-hashing the working image reproduces the recorded digest exactly. What security property does this ritual demonstrate about the analyzed copy?",
        format: "One word.",
        example: "if the property were confidentiality you would submit confidentiality",
      },
      answer: {
        type: "input",
        accepted: ["integrity"],
        explain:
          "Matching digests demonstrate integrity — the analyzed copy is bit-for-bit the seized data, and any later alteration would break the hash. Of the C-I-A triad, this ritual is the proof of the I.",
      },
      hints: [
        "The hash ritual proves the absence of alteration — which triad property is that?",
        "It is the middle letter of the classic C-I-A triad.",
        "One word — the property of being unmodified and verifiably so.",
      ],
      guidewalk: [
        "Ask what a matching digest proves about data.",
        "Name that property.",
        "Submit the one-word answer.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "DEF-503-L2",
      idx: 2,
      title: "Disk Forensics: Artifacts That Testify",
      brief: "Learn the Windows artifact set that reconstructs execution.",
      theory: [
        {
          type: "p",
          text: "Windows keeps a startling set of records about what ran, when, and from where. The responder's core four: **MFT** (file create/modify/access records), **Prefetch** (executable run evidence — counts and last-run), **ShimCache/Amcache** (program inventory trails), and the **USN journal** (file-change events, deletions included).",
        },
        {
          type: "table",
          head: ["Artifact", "Records", "Kills it for the attacker"],
          rows: [
            ["MFT ($MFT)", "File timestamps and residency", "Deleted ≠ gone — entries persist"],
            ["Prefetch (.pf)", "Execution counts, last-run, binary path", "Running your payload left a receipt"],
            ["ShimCache / Amcache", "Program inventory, first-run", "Renamed tools still get recorded"],
            ["USN journal", "File change/delete events", "Timestomping leaves the journal's story"],
            ["Jump lists / LNK", "User's opened items", "Maps the attacker's reconnaissance"],
          ],
        },
        {
          type: "p",
          text: "**Timestomping** — backdating file timestamps — is defeated by the artifact set's redundancy: MFT says created-2024, but the USN journal, Prefetch last-run and ShimCache entry still tell the true story. One artifact lies; the constellation cannot.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Timestomping is a detection",
          text: "A file whose MFT timestamps contradict its journal entries isn't merely tampered — it's tampered *and recorded*, which itself detonates a forensic rule.",
        },
      ],
      task: {
        prompt:
          "A responder needs to prove a binary executed on a host — with execution counts and last-run times, not merely that the file existed. Which Windows artifact provides exactly that execution evidence?",
        format: "The artifact name (one word).",
        example: "if the answer were the journal you would submit usn",
      },
      answer: {
        type: "input",
        accepted: ["prefetch"],
        explain:
          "Prefetch files record the binaries Windows pre-loaded — with run counts and last-run timestamps. A payload's .pf file is execution evidence in itself; MFT only proves presence on disk, never that it ran.",
      },
      hints: [
        "Find the artifact whose table row says 'execution counts, last-run'.",
        "Its files end in .pf and parse into run-time evidence.",
        "One word — the artifact named for what Windows does with binaries about to execute.",
      ],
      guidewalk: [
        "Separate 'the file existed' from 'the file executed' in the artifact table.",
        "Pick the artifact recording run counts and last-run.",
        "Submit its name.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "DEF-503-L3",
      idx: 3,
      title: "Memory Forensics: What RAM Remembers",
      brief: "Hunt injected code and volatile secrets in a memory image.",
      theory: [
        {
          type: "p",
          text: "Disk forensics shows what *landed*; memory forensics shows what *lived*. A RAM image holds the running process list with full lineage, decrypted secrets (passphrase caches, private keys in use), and injected code whose on-disk file may already be deleted. **Volatility**-class frameworks parse it: `pslist` for processes, `cmdline` for arguments, and the injection hunter.",
        },
        {
          type: "table",
          head: ["Plugin", "Answers"],
          rows: [
            ["pslist / pstree", "Process inventory and parent-child story"],
            ["cmdline", "Full command lines, enc blobs included"],
            ["malfind", "Injected regions: RWX pages with MZ headers where they don't belong"],
            ["netscan", "Sockets and connections, live at capture time"],
            ["dlllist", "Loaded modules — persistence paths and hooking"],
          ],
        },
        {
          type: "p",
          text: "The signature of injection: a **read-write-execute page inside another process whose first bytes are an MZ header** — no legitimate DLL loads that way. That is what malfind's logic detects, and why memory acquisition is mandatory before host reimaging (which is, forensically, evidence destruction).",
        },
        {
          type: "callout",
          tone: "info",
          title: "Order of volatility, again",
          text: "Memory dies at power-off, and secrets die with it — plaintext credentials in memory outlive nothing. First responder running order: RAM acquisition before any reboot, always.",
        },
      ],
      task: {
        prompt:
          "In a memory image you need the pages that indicate code injection — regions marked read-write-execute inside a process whose first bytes spell a PE header. Which Volatility-class plugin locates exactly those regions?",
        format: "The plugin name (one word).",
        example: "if the plugin listed sockets you would submit netscan",
      },
      answer: {
        type: "input",
        accepted: ["malfind"],
        explain:
          "malfind scans process memory for the injection signature — RWX pages starting with MZ/PE headers — and dumps them for analysis. Its output on a compromised host is the canonical 'injected code here' exhibit.",
      },
      hints: [
        "Look for the plugin whose table row is about injected regions.",
        "Its name reads as two words squashed together: finding malicious regions.",
        "Eight letters, starting with 'mal'.",
      ],
      guidewalk: [
        "Identify what each plugin answers in the table.",
        "Pick the one hunting injected regions.",
        "Submit its name.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "DEF-503-L4",
      idx: 4,
      title: "Capstone: Timeline Reconstruction",
      brief: "Build a super timeline and anchor the intrusion's start.",
      theory: [
        {
          type: "p",
          text: "A **super timeline** merges every artifact's events — MFT timestamps, journal entries, Prefetch runs, event-log records, browser history — into one chronological body. Its product is narrative: what happened, in what order, with what causal gaps. The analyst's craft is anchoring: identifying the earliest event that belongs to the intrusion.",
        },
        {
          type: "table",
          head: ["Timeline event", "Artifact source"],
          rows: [
            ["USB device arrival", "Registry mount records / setupapi log"],
            ["First suspicious execution", "Prefetch last-run + event log 4688"],
            ["C2 beacon start", "Network telemetry / connection records"],
            ["Log clearing", "Security event 1102"],
          ],
        },
        {
          type: "p",
          text: "Anchor events chain causally: USB arrival → execution → beaconing → anti-forensics. When one link's timestamp is missing (the artifact was destroyed or never recorded), you derive it from an adjacent event plus a stated offset — and mark it as derived, not recorded, in the timeline.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Derived, not fabricated",
          text: "A timeline claim must cite its source artifact or state its derivation. Timestamps without provenance are fiction — and opposing counsel knows it.",
        },
      ],
      task: {
        prompt:
          "Building the super timeline: the first suspicious execution (a Prefetch-supported run) is timestamped 09:31. The USB registry mount record that should precede it is damaged, but the device-arrival evidence establishes the insertion happened exactly seventeen minutes before that execution. Derive the USB insertion timestamp (HH:MM).",
        format: "The timestamp, 24-hour HH:MM with leading zero.",
        example: "for a 10:02 event you would submit 10:02",
      },
      answer: {
        type: "input",
        accepted: ["09:14", "9:14"],
        explain:
          "09:31 minus 17 minutes = 09:14 — the derived USB-insertion anchor that opens the timeline, marked as derived-from-execution-minus-stated-offset rather than a recorded timestamp.",
      },
      hints: [
        "Start from the execution timestamp and walk backwards by the stated offset.",
        "Subtract seventeen minutes from the first known event.",
        "Keep the HH:MM format with the leading zero — the minutes digit goes below twenty.",
      ],
      guidewalk: [
        "Identify the anchor event and its timestamp.",
        "Apply the stated offset backwards.",
        "Format as HH:MM.",
      ],
      xp: 120,
      minutes: 25,
    },
  ],
  assessment: {
    title: "DEF-503 Certification Check",
    questions: [
      { q: "Matching acquisition and image digests demonstrate…", options: ["confidentiality", "integrity", "availability", "authenticity of the analyst"] },
      { q: "Which artifact proves EXECUTION (counts, last-run)?", options: ["MFT", "Prefetch", "USN journal", "Jump lists"] },
      { q: "RWX pages with MZ headers inside a process indicate…", options: ["normal DLL loading", "code injection (malfind territory)", "memory corruption only", "a prefetch file"] },
      { q: "First responder running order requires…", options: ["reboot-then-image", "memory acquisition before reboot", "disk-only imaging", "log export last"] },
      { q: "A timeline timestamp without artifact provenance is…", options: ["admissible gold", "unverifiable — fiction", "sufficient in court", "the industry standard"] },
    ],
    answers: [
      { idx: 1, why: "The hash ritual proves the copy is unaltered — integrity." },
      { idx: 1, why: "Prefetch records execution counts and last-run times." },
      { idx: 1, why: "Injected code regions are exactly what malfind flags." },
      { idx: 1, why: "RAM dies at power-off — acquire it first." },
      { idx: 1, why: "Every claim cites its source artifact or states its derivation." },
    ],
    passScore: 4,
    xp: 150,
  },
};

export const DEF_COURSES: CourseSeed[] = [DEF_501, DEF_502, DEF_503];
