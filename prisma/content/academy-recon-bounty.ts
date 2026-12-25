import type { CourseSeed } from "./types";

/** Application-direction expansion: OSINT tradecraft + bug bounty operations. */

const NET_305: CourseSeed = {
  slug: "NET-305",
  code: "NET-305",
  title: "OSINT Tradecraft",
  level: "medium",
  summary:
    "Recon without touching the target: passive sources, people and email-pattern derivation, infrastructure discovery through DNS and certificate logs, and the OPSEC that keeps you from attributing yourself.",
  hours: 4,
  lessons: [
    {
      id: "NET-305-L1",
      idx: 1,
      title: "The Recon Contract: Passive Before Active",
      brief: "Classify intelligence sources by whether they touch the target.",
      theory: [
        {
          type: "p",
          text: "Recon splits into two legality-and-OPSEC-relevant classes. **Passive** collection never sends a packet to the target's own infrastructure — you read third parties who already hold the data. **Active** collection interacts directly: port scans, subdomain brute-forcing against their resolvers, probing their web estate. The distinction decides whether their sensors can ever know you exist.",
        },
        {
          type: "table",
          head: ["Source class", "Example", "Passive/Active"],
          rows: [
            ["Certificate transparency logs", "crt.sh for issued certs", "Passive"],
            ["WHOIS / RDAP registries", "domain registration data", "Passive"],
            ["Search-engine caches", "indexed pages, old files", "Passive"],
            ["Banner search engines", "Shodan / Censys historical data", "Passive"],
            ["Subdomain brute-force", "wordlist against their DNS", "Active"],
            ["Port scanning", "nmap against in-scope hosts", "Active"],
          ],
        },
        {
          type: "p",
          text: "The operational order that follows: exhaust third-party sources first. Not because passive is 'sneakier' — because passive findings steer which active probes are worth their noise. An engagement that opens nmap before reading CT logs is paying full detection price for information a public log would have handed over for free.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Authorization is orthogonal",
          text: "Passive collection of data ABOUT a company is usually legal — but the engagement's rules still govern it. Some RoEs forbid even OSINT aggregation of employee data; read the contract, not just your curiosity.",
        },
      ],
      task: {
        prompt:
          "Classify this source: you query crt.sh for certificates issued to acme-corp.example and read the subdomains from the returned certificate entries — no packet ever touches acme-corp's own servers. What collection class is this?",
        format: "One word — the collection class.",
        example: "if it required probing their servers you would submit active",
      },
      answer: {
        type: "input",
        accepted: ["passive"],
        explain:
          "Querying crt.sh reads a public third-party log; the target's infrastructure never sees a packet from you — the definition of passive collection. The moment you point a resolver or scanner at acme-corp itself, you cross into active.",
      },
      hints: [
        "The deciding question is whether any packet lands on the target's own infrastructure.",
        "crt.sh data is indexed from public certificate logs — you are reading someone else's database, not theirs.",
        "It is the collection class that is the opposite of touching their servers.",
      ],
      guidewalk: [
        "Ask: does the query hit the target's servers, or a third party's?",
        "crt.sh is a third-party transparency-log monitor.",
        "Submit the class name for zero-target-interaction collection.",
      ],
      xp: 90,
      minutes: 20,
    },
    {
      id: "NET-305-L2",
      idx: 2,
      title: "People Recon & Email Pattern Derivation",
      brief: "Derive any employee's address from two observed samples.",
      theory: [
        {
          type: "p",
          text: "The single most-used OSINT skill in phishing simulation and social-engineering prep: **email pattern derivation**. Two observed addresses usually reveal the corporate scheme; a public name then yields a deliverable address — useful for authorized phishing exercises, and equally useful for defenders, who count how many employees an attacker can enumerate for free.",
        },
        {
          type: "table",
          head: ["Observed sample", "Inferred scheme"],
          rows: [
            ["j.okafor@meridian-log.example", "firstinitial.lastname@"],
            ["s.vale@meridian-log.example", "confirms it"],
            ["jane.okafor@acme.example", "first.lastname@"],
            ["jo@acme.example", "firstinitial+lastname initial?"],
          ],
        },
        {
          type: "p",
          text: "Where samples come from: breach-notification datasets (with consent/legal review), LinkedIn rosters, conference speaker pages, PDF metadata authors, git commit author fields on public repos, and mailing-list archives. Each leaks names; pattern derivation converts names into reachable inboxes.",
        },
        {
          type: "callout",
          tone: "opsec",
          title: "People data is people",
          text: "Employee-derived lists are the raw material of spear-phishing. In an authorized engagement they're gold; outside one, building them is the preparatory act for a crime in most jurisdictions. Handle accordingly.",
        },
      ],
      task: {
        prompt:
          "From the target's public git mirror you harvested two commit authors: j.okafor@meridian-log.example and s.vale@meridian-log.example. A press release names a new executive: Dana Whitmore. Using the confirmed corporate pattern, derive her address.",
        format: "The full email address.",
        example: "for Xavier Pike you would submit x.pike@meridian-log.example",
      },
      answer: {
        type: "input",
        accepted: ["d.whitmore@meridian-log.example"],
        explain:
          "Two samples confirm the scheme: single first initial, dot, full lastname, at the corporate domain. Dana Whitmore → d.whitmore@meridian-log.example — exactly how a spear-phisher converts a press release into a deliverable target (and how a defender counts the same blast radius).",
      },
      hints: [
        "Extract the shared structure from both observed addresses: what's fixed, what varies.",
        "The scheme is one letter for the first name, a dot, the complete surname, then the domain.",
        "Dana contributes one letter; Whitmore is used in full.",
      ],
      guidewalk: [
        "Compare the two observed addresses to extract the scheme.",
        "Apply first-initial + dot + full lastname.",
        "Append the same domain and submit.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "NET-305-L3",
      idx: 3,
      title: "Infrastructure Recon: DNS, CT Logs & Shodan",
      brief: "Find subdomains and services without asking the target.",
      theory: [
        {
          type: "p",
          text: "Infrastructure OSINT has three workhorses. **Passive DNS** archives historical resolution records — a subdomain that existed in 2022 still shows up, exposing forgotten test hosts. **Certificate logs** expose every hostname a CA has issued for: staging portals, internal mail, admin panels — because certs are issued publicly before the service is even secured. **Banner search engines** (Shodan, Censys) crawl and index the internet's banners, letting you search for the target's services without touching them.",
        },
        {
          type: "table",
          head: ["Technique", "What it yields", "Cost to target"],
          rows: [
            ["Passive DNS history", "Dead & live subdomains, IP changes", "Zero"],
            ["Certificate transparency search", "All cert'd hostnames incl. internal", "Zero"],
            ["Shodan/Censys banner search", "Service versions, exposed devices", "Zero (their crawlers did it)"],
            ["Search-engine dorks", "Indexed files, portals, backups", "Zero"],
            ["DNS brute-forcing", "Undocumented subdomains", "Visible in their resolver logs"],
          ],
        },
        {
          type: "p",
          text: "The classic CT-log story: an engagement's crown jewel was `vpn2.corp.example` — never in any DNS record the client knew about, but present in certificate transparency because the CA logged the SAN entry. The client's 'asset inventory' was wrong until the log corrected it.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Defenders: run CT on yourselves",
          text: "Query your own domains in crt.sh monthly. Every cert'd hostname you don't recognize is either a rogue service or an inventory gap — both findings.",
        },
      ],
      task: {
        prompt:
          "You need every hostname the target's CA has ever issued a certificate for — including staging hosts that exist in no DNS record the client controls. Which public, append-only log system — searchable via monitors like crt.sh — provides this?",
        format: "The system's name (two words).",
        example: "if the answer were the passive DNS archive you would submit passive DNS",
      },
      answer: {
        type: "input",
        accepted: ["certificate transparency", "ct logs", "ct log"],
        explain:
          "Certificate Transparency is the append-only public log system that participating CAs must log every issued certificate into — including every SAN hostname. crt.sh and friends index it, which is how forgotten staging hosts surface with zero packets to the target.",
      },
      hints: [
        "The system is an append-only public ledger run by certificate authorities under a specific governance requirement.",
        "Search monitors like crt.sh index it and let anyone query hostnames for a domain.",
        "Two words — the second is the property of being openly visible and accountable.",
      ],
      guidewalk: [
        "Recall the log system that captures every issued cert's SAN entries.",
        "Confirm monitors like crt.sh make it searchable.",
        "Submit the two-word system name.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "NET-305-L4",
      idx: 4,
      title: "Capstone: OPSEC for the Recon Phase",
      brief: "Keep the reconnaissance phase unattributable.",
      theory: [
        {
          type: "p",
          text: "Recon OPSEC is about **attribution**: connecting your research activity to your client, your employer, or your real identity. The failure stories are quiet and expensive — an analyst researching an acquisition target from a corporate laptop, whose browser helpfully announces the employer on every request.",
        },
        {
          type: "table",
          head: ["Leak vector", "What it reveals", "Countermeasure"],
          rows: [
            ["Browser identification strings", "Your OS, browser build, often employer-managed versions", "Standardized research browser"],
            ["Login state (email, social)", "The real person behind the query", "Separate research identities"],
            ["Registrar/DNS research accounts", "Whois lookups tied to your identity", "Appropriate research accounts"],
            ["Timing correlation", "Your queries precede the client's incidents", "Spread collection windows"],
          ],
        },
        {
          type: "p",
          text: "The professional baseline: dedicated research identities, standardized browsers, no cross-contamination with your authenticated daily life, and deliberate time-spacing. The SockPuppet discipline (research personas with their own history and purpose) is covered in the social-engineering path — here it matters because reconnaissance is where careless analysts most often self-attribute months before anyone attacks anything.",
        },
        {
          type: "callout",
          tone: "opsec",
          title: "Your employer's name travels",
          text: "The identification string your browser sends on every HTTP request often carries the exact corporate browser build — meaning the target's web logs can record that a specific company was researching them, weeks before any engagement.",
        },
      ],
      task: {
        prompt:
          "An analyst browsed the target's public careers site from a corporate-managed laptop. Afterwards, the target's web analytics flagged 'a visitor from a competitor' — from metadata the browser had attached to every request. Which HTTP header field carried the identifying information?",
        format: "The header field name (hyphen optional).",
        example: "if the field were the referer you would submit referer",
      },
      answer: {
        type: "input",
        accepted: ["user agent", "user-agent"],
        explain:
          "The User-Agent header broadcasts browser, engine, OS and build on every request — and corporate-managed builds are often unique enough to identify the employer. For pre-engagement research it is the single most common self-attribution vector.",
      },
      hints: [
        "It is a default request header every browser sends, describing itself.",
        "The field name is two words — the second is the acting party (the software acting on your behalf).",
        "It starts with 'user' — the same first word as the header that accepts content negotiation.",
      ],
      guidewalk: [
        "Identify which default header identifies the client software and its build.",
        "Note that managed corporate builds fingerprint the employer.",
        "Submit the header's two-word name.",
      ],
      xp: 120,
      minutes: 25,
    },
  ],
  assessment: {
    title: "NET-305 Certification Check",
    questions: [
      { q: "Querying crt.sh for a domain's certificates is…", options: ["active collection", "passive collection", "exploitation", "social engineering"] },
      { q: "Two observed addresses (j.okafor@ / s.vale@) imply the scheme…", options: ["first name + dot + surname", "first initial + dot + surname", "surname only", "initials only"] },
      { q: "Historical subdomain data that no longer resolves is found via…", options: ["certificate transparency", "passive DNS archives", "Shodan banners", "Google dorks"] },
      { q: "Which request header most commonly self-attributes a researcher?", options: ["Referer", "User-Agent", "Accept", "Host"] },
      { q: "Which activity makes recon 'active'?", options: ["Reading a WHOIS record", "Querying crt.sh", "Brute-forcing subdomains against the target's resolver", "Reading Shodan results"] },
    ],
    answers: [
      { idx: 1, why: "You read a third-party log; no packet reaches the target." },
      { idx: 1, why: "Both samples share first-initial + dot + full surname." },
      { idx: 1, why: "Passive DNS archives keep records of past resolutions." },
      { idx: 1, why: "Corporate browser builds in the User-Agent fingerprint the employer." },
      { idx: 2, why: "Interacting with the target's own infrastructure (their resolver) is active." },
    ],
    passScore: 4,
    xp: 150,
  },
};

const WEB_406: CourseSeed = {
  slug: "WEB-406",
  code: "WEB-406",
  title: "Bug Bounty Operations",
  level: "medium",
  summary:
    "The hunting business: scope discipline, recon workflow, report craft that gets paid, and how an automated triage engine sees your submission — taught against the platform's own bounty simulation.",
  hours: 5,
  lessons: [
    {
      id: "WEB-406-L1",
      idx: 1,
      title: "The Ecosystem & Scope Discipline",
      brief: "Classify programs and never hunt outside the lines.",
      theory: [
        {
          type: "p",
          text: "Bug bounty comes in three commercial shapes: **VDPs** (thank-you and CVE credit, no cash), **paid programs** (per-fund payouts by severity), and **retainers** (private, time-boxed, often higher payouts with NDA terms). The mechanics differ; the discipline is identical — the program's rules are the entire law that governs you.",
        },
        {
          type: "table",
          head: ["Program shape", "Reward", "Typical exclusions"],
          rows: [
            ["VDP", "Recognition / hall of fame", "Almost everything but core web"],
            ["Paid public", "Cash by severity table", "Third-party apps, brute-force, physical"],
            ["Private invite", "Cash, often higher", "Wider — sometimes whole subsidiaries"],
          ],
        },
        {
          type: "p",
          text: "Safe harbor is the clause that makes the whole system possible: hunters who stay in-scope and follow the rules get legal protection from prosecution. Step outside it — probe an excluded host, chain into a third party — and you are no longer a security researcher in the eyes of the law; you are an intruder.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "The exclusion list is load-bearing",
          text: "Most rejected reports die on scope, not substance. A real finding on an excluded target is worth exactly zero — and costs your reputation with that program.",
        },
      ],
      task: {
        prompt:
          "A program's target table lists *.shop.example as in-scope and explicitly excludes status.shop.example (third-party-hosted). A hunter finds IDOR on status.shop.example and files it. Setting aside severity, what will the triage verdict be?",
        format: "The triage verdict (as two/three words with spaces).",
        example: "if the bug were already reported you would submit duplicate",
      },
      answer: {
        type: "input",
        accepted: ["out of scope"],
        explain:
          "The host is on the exclusion list — the finding's technical merit is irrelevant; its eligibility is dead on arrival. Professional hunters re-check the scope table BEFORE deep-diving any target, precisely because scope kills more reports than false positives do.",
      },
      hints: [
        "Re-read the program's allowed-target table before judging the finding's validity.",
        "The verdict category means the host was never in play — eligibility, not exploitability, is the problem.",
        "Three words — the state of being beyond the allowed target list.",
      ],
      guidewalk: [
        "Check the host against the scope table.",
        "status.shop.example is on the exclusion list.",
        "Submit the eligibility verdict.",
      ],
      xp: 90,
      minutes: 20,
    },
    {
      id: "WEB-406-L2",
      idx: 2,
      title: "Recon Workflow for Hunters",
      brief: "Build the attack surface before firing a single probe.",
      theory: [
        {
          type: "p",
          text: "Paid hunting is an asset-discovery business. The workflow that separates the top 5%: **scope digestion → asset inventory → subdomain enumeration → content discovery → JavaScript analysis → targeted probing**. Each stage shrinks the search space; only the last stage touches a target with an actual payload.",
        },
        {
          type: "table",
          head: ["Stage", "Question it answers", "Tooling class"],
          rows: [
            ["Scope digestion", "What am I allowed to touch?", "Read the program page"],
            ["Asset inventory", "What exists? (domains, IPs, ranges)", "CT logs, passive DNS"],
            ["Subdomain enumeration", "Which hostnames live?", "Amass-class + brute wordlists"],
            ["Content discovery", "Which paths/params live?", "ffuf-class + dictionaries"],
            ["JavaScript analysis", "What secrets, endpoints, logic ship to the browser?", "Linkfinder-class"],
          ],
        },
        {
          type: "p",
          text: "The economics: automated broad recon finds the automated-class bugs (fleeing quickly toward zero as every hunter automates). The money is in deep, manual analysis of poorly-traveled assets — the forgotten staging portal, the deprecated API version, the JS bundle with hardcoded internal endpoints.",
        },
        {
          type: "callout",
          tone: "opsec",
          title: "Read before you probe",
          text: "Every program page has three load-bearing sections: allowed targets, prohibited techniques, and prohibited data handling. Failing any one ends the relationship — and the best hunters re-read them monthly because programs change scope silently.",
        },
      ],
      task: {
        prompt:
          "A new program publishes its page. Eager, you fire the subdomain brute-forcer within minutes — and your first report is rejected for a rules violation that a careful reading would have caught. Which single document must you fully master before ANY tool runs?",
        format: "One word — the governing document.",
        example: "if the document were the contract you would submit contract",
      },
      answer: {
        type: "input",
        accepted: ["policy", "program policy"],
        explain:
          "The program's stated rules govern allowed targets, permitted techniques and data handling. Scope digestion — reading the governing document — is stage zero of the hunting workflow; skipping it is how otherwise-valid work gets thrown out.",
      },
      hints: [
        "Before any tool fires, the hunter's rulebook is a single document on the program page.",
        "It defines allowed targets, exclusions, and rules of engagement — the program's governing text.",
        "One word — what a government formally calls its declared course of action.",
      ],
      guidewalk: [
        "Recall the workflow's stage zero.",
        "Identify the document that governs targets, techniques, and data handling.",
        "Submit its one-word name.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "WEB-406-L3",
      idx: 3,
      title: "Anatomy of a Winning Report",
      brief: "Write the report the triager can act on immediately.",
      theory: [
        {
          type: "p",
          text: "A winning report is a decision-support document for a tired triager. Its structure: **title** (severity + class + asset), **severity with vector**, **affected asset + versions**, **step-by-step reproduction**, **impact** (business terms — what can an attacker DO), and **remediation** (vendor-neutral guidance). Anything requiring the triager to guess is a report that will rot in 'needs more info'.",
        },
        {
          type: "table",
          head: ["Triage state", "Meaning", "Hunter's lesson"],
          rows: [
            ["New / triaged", "Under assessment", "Nothing — wait politely"],
            ["Accepted / resolved", "Valid, fixed or rewarded", "Bank it"],
            ["Duplicate", "Someone filed it first", "Speed matters; so does depth"],
            ["Out of scope", "Target not eligible", "Read the policy next time"],
            ["Informative", "Seen, judged not payable", "Hone the impact argument"],
          ],
        },
        {
          type: "p",
          text: "Severity honesty is a career asset: overstating a reflected XSS as critical because 'XSS can lead to account takeover' burns credibility on the one real critical you find. CVSS vectors belong in the report only alongside the impact narrative — the vector is a communication device, not the argument.",
        },
        {
          type: "callout",
          tone: "info",
          title: "The triager's 90 seconds",
          text: "You get about 90 seconds of attention on first pass. If your title + reproduction + impact fit on one screen and require zero clicks to understand, you are already ahead of half the queue.",
        },
      ],
      task: {
        prompt:
          "Two reports land on the same IDOR. One is a paragraph of screenshots; the other states the asset, numbered steps from an unauthenticated session, and business impact. Both are valid. Which lifecycle state will the FIRST (screenshots-only, no steps) one drift toward in most programs?",
        format: "One word — the state name.",
        example: "if the state were acceptance you would submit accepted",
      },
      answer: {
        type: "input",
        accepted: ["duplicate", "informative"],
        explain:
          "A report without self-contained reproduction forces the triager to reconstruct the finding themselves — at which point it is re-derived, re-filed, or re-classed as informative. The other report gets credited as the discoverer, leaving the first one filed later at best as a copy.",
      },
      hints: [
        "Think about which lifecycle state describes a finding that someone else already documented properly.",
        "The screenshot-only submission ends up as the second-class version of the same finding — one word, from the Latin for 'double'.",
        "The state name starts with 'd'.",
      ],
      guidewalk: [
        "Compare the two reports' actionability.",
        "Find the lifecycle state for 'someone else filed it properly first'.",
        "Submit that state name.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "WEB-406-L4",
      idx: 4,
      title: "Capstone: Run a Simulated Program",
      brief: "Hunt the platform's own bounty simulation end-to-end.",
      theory: [
        {
          type: "p",
          text: "This platform ships a bounty simulation: 6 programs, each with a probe-able target surface, planted bugs (some valid, some already-tracked duplicates, some beyond the permitted target list), and an **automated triage engine** that grades what you submit. It is the same loop as real hunting, with the feedback dial turned to instant.",
        },
        {
          type: "table",
          head: ["Engine matching dimension", "What it grades", "Real-world analogue"],
          rows: [
            ["Target eligibility", "Host in the permitted set?", "Scope check"],
            ["Finding class + asset", "Does the flaw exist where you say?", "Reproduction"],
            ["Evidence quality", "Does the write-up mention the operative artifact?", "Impact credibility"],
            ["Disposition", "valid / duplicate / ineligible", "The decision you actually receive"],
          ],
        },
        {
          type: "p",
          text: "The discipline the simulation drills: probe the surface, form a hypothesis, confirm it, and only then write — and write so that the report stands alone. A report the triager cannot verify from your text alone is a report waiting to be reclassified.",
        },
        {
          type: "callout",
          tone: "opsec",
          title: "The transferable skill",
          text: "The loop — map, hypothesize, confirm, document — is identical from this simulation to a HackerOne retainer. Only the stakes change.",
        },
      ],
      task: {
        prompt:
          "Before submitting to the simulated (or any) triage engine: what must your report let the reader do from your text alone, without asking you anything? One word — the act your steps must enable.",
        format: "One word.",
        example: "if the act were reading the code you would submit reading",
      },
      answer: {
        type: "input",
        accepted: ["reproduce", "reproduction", "replicate"],
        explain:
          "Reproducibility is the contract: numbered steps that let any reader with the stated prerequisites arrive at the same result, unaided. It is the single property that separates paid reports from rotting 'needs more info' tickets.",
      },
      hints: [
        "The triager must be able to walk your steps and see the same result — without asking you a question.",
        "The report's most load-bearing section is literally a numbered list of steps.",
        "One word — beginning with 're-', meaning to produce the outcome again.",
      ],
      guidewalk: [
        "Recall what makes a report self-contained.",
        "Identify the act the numbered-steps section enables.",
        "Submit the one-word verb.",
      ],
      xp: 120,
      minutes: 25,
    },
  ],
  assessment: {
    title: "WEB-406 Certification Check",
    questions: [
      { q: "A finding on an excluded host will be triaged as…", options: ["critical", "out of scope", "duplicate", "accepted"] },
      { q: "The first stage of a professional hunting workflow is…", options: ["subdomain brute-forcing", "content discovery", "scope digestion (reading the policy)", "JavaScript analysis"] },
      { q: "'Duplicate' as a triage state means…", options: ["the bug exists twice in the code", "someone filed the finding first", "the report was too long", "severity was overstated"] },
      { q: "Which report section converts a technical flaw into payout decisions?", options: ["Title", "Impact", "Remediation", "Timestamp"] },
      { q: "The simulated triage engine matches submissions on…", options: ["your tone", "target eligibility + finding class + evidence", "report length", "grammar"] },
    ],
    answers: [
      { idx: 1, why: "Eligibility beats exploitability — excluded targets produce non-payable findings." },
      { idx: 2, why: "Read the program's rules before any tool fires." },
      { idx: 1, why: "It means another hunter documented the same flaw earlier." },
      { idx: 1, why: "Impact (in business terms) is what severity and payout decisions weigh." },
      { idx: 1, why: "Scope + finding class + evidence quality are the grading dimensions." },
    ],
    passScore: 4,
    xp: 150,
  },
};

export const NET_OSINT: CourseSeed[] = [NET_305];
export const WEB_BOUNTY: CourseSeed[] = [WEB_406];
