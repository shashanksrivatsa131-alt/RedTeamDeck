/* eslint-disable */
import type { BountyPlaybookSeed } from "./types";

/**
 * Bug Bounty Playbook — how bug bounty actually works, end to end: choosing
 * programs, recon pipelines, vulnerability classes, PoC discipline, report
 * writing, triage lifecycle and career progression. Each step links to the
 * platform's practice surfaces (6 programs + triage engine, repeater, patcher)
 * and to real public references (verified URLs).
 */
export const BOUNTY_PLAYBOOK: BountyPlaybookSeed[] = [
  {
    slug: "choose-program",
    step: 1,
    title: "Choose a Program & Read the Policy Like a Contract",
    brief: "The policy IS the engagement contract — scope, exclusions, rewards and safe harbor. Top hunters are expert policy readers first.",
    body: [
      { type: "p", text: "Every bug bounty program publishes a policy that defines what you may test (scope), what you may never touch (exclusions), what evidence you may collect, and what you'll be paid. Treating it like fine print is the #1 rookie mistake: finding a critical bug on an out-of-scope target earns you nothing — and testing excluded targets can earn you legal trouble. Professional hunters read the policy before the first request is ever sent." },
      { type: "list", items: [
        "**In-scope targets** — exact domains, IPs, apps, API surfaces. Wildcards (*.example.com) need careful reading: does *.example.com include staging.example.com? What about old.example.com?",
        "**Out-of-scope list** — often includes third-party SaaS (login pages behind Okta/Auth0), support portals, or entire acquisitions. Finding a great bug on a partner-owned page = duplicate effort or worse.",
        "**Excluded vulnerability classes** — many programs exclude self-XSS, missing headers, rate limiting, or automated-scanner output (no Burp Scanner reports).",
        "**Reward table** — by severity and asset class; note the difference between a $500 low on a marketing site vs. a $15,000 high on the auth flow.",
        "**Safe harbor** — the clause that says 'authorized, good-faith research won't be pursued legally' — only if you stay in scope and follow the rules of engagement.",
        "**Disclosure policy** — can you publish after fix? After how long? Coordinated disclosure windows matter for your reputation.",
      ] },
      { type: "callout", tone: "opsec", title: "The hunter's triage reflex", text: "Before hunting: (1) Is the asset in scope? (2) Is this bug class accepted? (3) Does the reward justify the time? Professionals say no to 90% of subdomains and bug classes so they can say yes to the ones that pay." },
    ],
    practiceLinks: [
      { label: "Read 6 real policy/scope pairs and hunt inside them — Bug Bounty Hub", href: "/bounty" },
      { label: "See how out-of-scope targets get rejected — Triage Engine", href: "/bounty/reports" },
    ],
    realRefs: [
      { label: "HackerOne — the platform that pioneered modern crowdsourced bounties", url: "https://www.hackerone.com/" },
      { label: "Bugcrowd — programs, policies and disclosure standards", url: "https://www.bugcrowd.com/" },
    ],
  },
  {
    slug: "recon-pipeline",
    step: 2,
    title: "Build a Recon Pipeline That Works While You Sleep",
    brief: "Recon is the moat: the hunter who sees subdomains and parameters others miss finds bugs others can't. Automate enumeration, then hunt manually.",
    body: [
      { type: "p", text: "Bounties are asymmetric: most hunters test only www.example.com, so most reported bugs come from www.example.com. The rewarded edge is everything AROUND the main app — forgotten subdomains, pre-production environments, old APIs, and parameters nobody documented. A recon pipeline turns that edge into a repeatable system." },
      { type: "table", head: ["Layer", "What you map", "Typical techniques"], rows: [
        ["Infrastructure", "Subdomains, IPs, ports, tech stacks", "Certificate transparency logs (crt.sh), passive DNS, subdomain permutation, port scans (in-scope only)"],
        ["Content", "Hidden paths, endpoints, files", "Content discovery with wordlists (ffuf-style), backup files, .git/.svn exposure, robots.txt/sitemap parsing"],
        ["Parameters", "Hidden inputs & API surfaces", "Parameter mining (arjun-style wordlists), JS file analysis for endpoints/secrets, API docs (swagger.json)"],
        ["Identity", "Emails, employees, third-party SaaS", "OSINT, breach-data correlation (authorized use), code repos, conference talks"],
      ] },
      { type: "callout", tone: "warn", title: "Scope discipline in recon", text: "Recon touches real infrastructure. Passive sources (CT logs, DNS history, archives) are safe everywhere; ACTIVE scanning (brute-forcing subdomains, port scans) is only allowed against in-scope assets. The 2020s' most common hunter ban reason is automated tooling sprayed at out-of-scope IPs." },
      { type: "p", text: "Then the manual layer: read JavaScript bundles (they leak endpoint lists, API keys and feature flags), diff deploys (new code = new bugs), and check the forgotten corners — staging.backup.example.com from a 2019 certificate. The platform's Shell Range and OSINT courses drill exactly these muscles." },
    ],
    practiceLinks: [
      { label: "Full-port sweeps & filesystem recon — Shell Range", href: "/workbenches/terminal" },
      { label: "OSINT tradecraft course — NET-302", href: "/academy/network-and-ad/NET-302" },
      { label: "Hunt hidden content against live surfaces — Bug Bounty Hub", href: "/bounty" },
    ],
    realRefs: [
      { label: "PortSwigger Web Security Academy — free professional web-security training", url: "https://portswigger.net/web-security" },
    ],
  },
  {
    slug: "attack-surface-triage",
    step: 3,
    title: "Triage the Surface: Where Bounties Actually Live",
    brief: "You can't test everything. Rank assets by authentication value, data exposure and business logic complexity — then go deep.",
    body: [
      { type: "p", text: "After recon you'll have hundreds of URLs and a few hours a night. Professionals triage ruthlessly by bounty density — where authentication, money, and business logic concentrate." },
      { type: "list", items: [
        "**Authentication & session flows** — login, registration, password reset, MFA, session cookies. Bugs here (account takeover) are almost always high/critical and pay accordingly.",
        "**Object references & APIs** — every /api/v2/orders/{id}-style endpoint is an IDOR candidate: change IDs, swap users, watch data boundaries break. IDOR is the most-paid bug class on most platforms.",
        "**File upload & processing** — uploads, imports, document/PDF generators: SSRF, path traversal, and RCE opportunities hide in processing pipelines.",
        "**Business logic** — coupons, refunds, credits, checkout math, race conditions on limited inventory. No scanner finds these; they're pure human reasoning — and they pay.",
        "**Admin panels & legacy apps** — the backup.example.com pattern from your recon: old code, weaker review, forgotten by developers.",
      ] },
      { type: "callout", tone: "info", title: "The 80/20 of bounty hunting", text: "80% of your income will come from 20% of the surface: auth flows and object-level access control. Learn those two deeply before wandering." },
    ],
    practiceLinks: [
      { label: "Fuzz auth & injection against live endpoints — HTTP Repeater", href: "/workbenches/repeater" },
      { label: "Probe 6 program surfaces for planted bugs — Bug Bounty Hub", href: "/bounty" },
    ],
    realRefs: [
      { label: "OWASP Top 10 — the canonical web risk ranking", url: "https://owasp.org/Top10/" },
    ],
  },
  {
    slug: "vuln-classes",
    step: 4,
    title: "Master the Vulnerability Classes That Pay",
    brief: "From injection to broken access control: what each bug class is, how to prove it, and what separates a paid report from a 'informative'.",
    body: [
      { type: "p", text: "Programs pay for demonstrated IMPACT. Knowing the class name is nothing — the craft is chaining a technical flaw to a real consequence: data exposure, privilege gain, or money. The classes below cover the overwhelming majority of paid reports." },
      { type: "table", head: ["Class", "Core idea", "Proof that pays"], rows: [
        ["Broken access control (IDOR/BOLA)", "The server fails to verify WHO is asking for WHICH object", "User B reads/edits user A's resource — screenshot with two accounts side by side"],
        ["Injection (SQLi/command/template)", "Untrusted input becomes code or query structure", "Data extracted or logic bypassed — never DROP TABLE; a harmless 'admin'--' login proof or version() read"],
        ["XSS (stored > reflected)", "Attacker-controlled script runs in a victim's browser session", "Stored payload executing in an admin's session, or a session-cookie steal PoC on your own accounts"],
        ["SSRF", "The server fetches a URL you control", "Internal metadata endpoint (169.254.169.254) or internal service response relayed back — with the target's permission caveats"],
        ["Authentication flaws", "Reset-token entropy, MFA bypass, session fixation, credential stuffing exposure", "Takeover of YOUR OWN second test account end-to-end"],
        ["Business logic", "The code does exactly what it says — but that's wrong", "Negative-total coupon, race-winning 2-for-1 refund, price manipulation at checkout"],
      ] },
      { type: "callout", tone: "warn", title: "Impact or it didn't happen", text: "'I found a reflected parameter' is not a report. 'This parameter executes JS in a victim's session and here is the PoC link + screenshot + affected scope' is a report. Triagers read impact first." },
    ],
    practiceLinks: [
      { label: "Fire raw SQLi/XSS/SSRF probes — HTTP Repeater", href: "/workbenches/repeater" },
      { label: "Read vulnerable code and fix it — Patch Runner", href: "/workbenches/patcher" },
      { label: "Injection deep-dive course — WEB-402", href: "/academy/web-exploitation/WEB-402" },
    ],
    realRefs: [
      { label: "OWASP Top 10:2021 — the current canonical list", url: "https://owasp.org/Top10/" },
      { label: "OWASP Web Security Testing Guide — professional test procedures", url: "https://owasp.org/www-project-web-security-testing-guide/" },
    ],
  },
  {
    slug: "poc-discipline",
    step: 5,
    title: "PoC Discipline: Prove Impact Without Causing Harm",
    brief: "The line between security researcher and criminal is restraint: minimal-footprint proofs, your own accounts, no real user data.",
    body: [
      { type: "p", text: "Every policy includes rules that keep you inside safe harbor. Breaking them — even accidentally — converts your authorized research into an unauthorized intrusion. The discipline is simple and non-negotiable." },
      { type: "list", items: [
        "Use YOUR OWN test accounts (two of them — the IDOR proof needs an attacker and a victim you own). Never access real users' data; if a bug accidentally exposes it, STOP, document minimally, report immediately, and delete any copies.",
        "Stop at proof. Extract one harmless row (your own), screenshot it, and stop. Bulk-exfiltrating 'to show severity' is the classic rookie disqualification.",
        "No destructive payloads: no DELETE, no DROP, no mass emails, no real payments. If impact needs destruction to prove, describe it hypothetically in the report instead.",
        "Resist social engineering and phishing of users unless the program explicitly authorizes it (almost none do).",
        "Rate-limit your automation; DoS is excluded from nearly every program.",
        "Log everything you did (timestamps, requests) — it's your evidence of good faith if a question ever arises.",
      ] },
      { type: "callout", tone: "opsec", title: "The two-account rule", text: "Account A (victim) and account B (attacker), both yours. Nearly every access-control proof is cleaner and safer with this setup — and triagers love it because they can reproduce it exactly." },
    ],
    practiceLinks: [
      { label: "Practice safe evidence patterns on 46 planted bugs — Bug Bounty Hub", href: "/bounty" },
      { label: "Score payloads responsibly — CVSS Calculator", href: "/bounty/cvss" },
    ],
    realRefs: [
      { label: "Google Bug Hunters — disclosure & research rules from a top program", url: "https://google.github.io/bug-hunters/" },
    ],
  },
  {
    slug: "report-writing",
    step: 6,
    title: "Write Reports That Get Triaged Fast and Paid Well",
    brief: "Your report is the product. Structure, severity justification and reproduction steps decide whether a triager says 'high' or 'informative'.",
    body: [
      { type: "p", text: "Triagers handle dozens of reports daily. The report that gets paid fast is the one they can reproduce in three minutes without thinking. The structure below is the industry-standard skeleton." },
      { type: "list", items: [
        "**Title** — vulnerability class + location + one-line impact: 'IDOR in /api/v2/orders/{id} exposes any user's order history and PII'.",
        "**Severity & CVSS** — with a short justification (scope of affected users, data sensitivity, exploit prerequisites). Use the calculator; don't inflate — inflated severities cost credibility.",
        "**Steps to reproduce** — numbered, copy-pasteable: exact URL, exact payload, exact clicks. A stranger must reproduce it first try.",
        "**Proof of concept** — request/response pairs, screenshots with URLs and user-context visible, short video if the flow is complex.",
        "**Impact** — the business consequence paragraph: what an attacker gains, at scale ('any authenticated user can read all 2M customers' shipping addresses').",
        "**Remediation** — short, actionable, developer-friendly ('authorize the object owner server-side before returning the resource — the user_id must come from the session, not the request').",
      ] },
      { type: "callout", tone: "info", title: "The credibility economy", text: "A history of precise, honestly-rated reports makes triagers fast-track you; one padded report makes them re-read everything you file with suspicion. Reputation compounds faster than bounties." },
    ],
    practiceLinks: [
      { label: "Submit to the automated Triage Engine and get graded — Bug Bounty Hub", href: "/bounty" },
      { label: "Rate severity correctly — CVSS v3.1 Calculator", href: "/bounty/cvss" },
    ],
    realRefs: [
      { label: "Google Bug Hunters — how a top program evaluates reports", url: "https://google.github.io/bug-hunters/" },
    ],
  },
  {
    slug: "triage-lifecycle",
    step: 7,
    title: "Triage & Disclosure: What Happens After You Click Submit",
    brief: "New → Triaged → Resolved (or Duplicate / NA). Understand every state, why duplicates happen, and how disclosure timelines work.",
    body: [
      { type: "p", text: "You hit submit — now the program's machinery runs. Knowing the lifecycle keeps you from the two classic frustrations: waiting in silence and taking duplicates personally." },
      { type: "table", head: ["State", "Meaning", "Your move"], rows: [
        ["New", "Received, awaiting human review", "Wait; answer any triager questions within a day"],
        ["Triaged / Accepted", "Reproduced and confirmed by the program", "Severity negotiation may happen here — defend it with impact, not emotion"],
        ["Resolved / Fixed", "The vendor fixed it; reward usually follows", "Ask about disclosure timing if you want to publish"],
        ["Duplicate", "Someone reported it first — the platform saw it before you", "Nothing owed; you still helped. Duplicate rates above ~40% mean your recon is behind the curve"],
        ["Not Applicable / Informative", "Out of scope, excluded class, or no impact demonstrated", "Read the reason, learn the program's bar, adjust"],
        ["Out of Scope", "Target or technique excluded by policy", "Check the policy BEFORE the next submission"],
      ] },
      { type: "callout", tone: "warn", title: "Duplicates are a skill issue — fixable", text: "High duplicate rates mean you're hunting where everyone hunts (the main app, the obvious parameter). Improve recon (step 2), hunt the forgotten corners, and go after business logic that scanners and casual hunters can't see." },
      { type: "p", text: "Disclosure: most programs fix within 30-90 days; coordinated disclosure lets you publish the writeup after the fix — which builds your public portfolio (the career asset in step 8)." },
    ],
    practiceLinks: [
      { label: "Watch the engine grade valid vs duplicate vs out-of-scope live — My Reports", href: "/bounty/reports" },
    ],
    realRefs: [
      { label: "HackerOne — disclosure standards and hacker policy", url: "https://www.hackerone.com/" },
    ],
  },
  {
    slug: "career-progression",
    step: 8,
    title: "From Hunter to Professional: Signal, Rankings & Career Paths",
    brief: "Hall of fame, signal statistics, full-time hunting vs. VAPT careers — how bounty skills convert into a cybersecurity profession.",
    body: [
      { type: "p", text: "Bug bounty rewards are the visible prize, but the deeper asset is a public, verifiable track record — one that recruiters, clients and programs all read. Every resolved report, published writeup and leaderboard position compounds." },
      { type: "list", items: [
        "**Reputation & signal** — platforms track your acceptance rate and severity mix. High signal = fast-tracked reports and invitations to private programs (less competition, better payouts).",
        "**Private programs** — most top hunters earn in private scope earned through public performance. Your first year is the qualification exam.",
        "**Public writeups** — publishing resolved findings (after disclosure windows) is the single best career move: it teaches the community, proves depth to employers, and attracts program invitations.",
        "**Full-time vs. professional path** — some hunters go full-time; most convert into high-demand roles: VAPT consultant, red teamer, product security engineer, or detection engineer (bounty hunters make excellent purple-teamers because they know exactly what detection gaps look like).",
        "**Specialization wins** — 'mobile bounty hunter' or 'API logic specialist' or 'SSRF expert' earns more per hour than generalists, because the hard classes are where programs are starved.",
      ] },
      { type: "callout", tone: "info", title: "The platform mirror", text: "Everything this playbook describes — policy reading, recon, probing, report writing, triage outcomes — is simulated in the Bug Bounty Hub's 6 programs, 46 planted bugs and automated triage engine. Train the loop here; run it in the real world." },
    ],
    practiceLinks: [
      { label: "Run the full loop against 6 programs — Bug Bounty Hub", href: "/bounty" },
      { label: "Prove VAPT-level methodology — VAPT Engagement Simulator", href: "/vapt" },
      { label: "Get certified across the whole stack — Exam Center", href: "/exam" },
    ],
    realRefs: [
      { label: "HackerOne — hacker rankings, signal and career ecosystem", url: "https://www.hackerone.com/" },
      { label: "CISA Known Exploited Vulnerabilities — what's being actively exploited in the wild", url: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog" },
    ],
  },
];
