/* eslint-disable */
import type { IntelCaseSeed } from "./types";

/**
 * Real-World Intel Center — EXTENDED case files (batch 2).
 * Same contract as intel.ts: REAL, publicly-reported breaches summarized
 * exclusively from public reporting — regulator press releases, government
 * reviews, vendor post-mortems and quality security journalism. Every source
 * URL below is a real, publicly reachable reference.
 *
 * Quiz answers/explanations are SERVER ONLY (never shipped to the client).
 */
export const INTEL_EXTRA: IntelCaseSeed[] = [
  // ─────────────────────────────── 13. Equifax ───────────────────────────────
  {
    slug: "equifax-2017",
    title: "Equifax 2017 — Seventy-Six Days, One Unpatched Server",
    company: "Equifax",
    year: 2017,
    sector: "Consumer credit bureaus / financial data",
    actor: "Never attributed — US officials long suspected a China-nexus state actor (widely reported, never formally charged)",
    motive: "Espionage / mass PII collection (assessed; unconfirmed)",
    severity: "critical",
    summary:
      "In mid-May 2017, attackers exploited CVE-2017-5638 — a remote-code-execution flaw in Apache Struts where a malicious Content-Type header in a multipart request executes code — on Equifax's internet-facing consumer dispute portal (ACIS). The Struts fix had shipped two months earlier, but the portal never received it: the server was missed by the patch process, and an SSL certificate that had expired some 19 months earlier had silently disabled both vulnerability scanning and traffic monitoring on the box. Over 76 days the intruders ran thousands of queries against dozens of unencrypted databases, planted and swapped roughly 30 web shells, and exfiltrated the PII of ~147M US consumers — SSNs, driver's license numbers, dates of birth — before Equifax noticed suspicious traffic on July 29, 2017, immediately after that certificate was renewed.",
    entryVector:
      "Unauthenticated RCE (CVE-2017-5638, Apache Struts) via a crafted Content-Type header against the unpatched public dispute portal (ACIS).",
    timeline: [
      { date: "Mar 6-7, 2017", event: "Apache ships Struts 2.3.32 / 2.5.10.2 fixing CVE-2017-5638 (RCE via the Jakarta multipart parser's Content-Type handling); public advisories go out — but Equifax's ACIS dispute portal keeps the vulnerable version." },
      { date: "May 13, 2017", event: "Attackers begin exploiting the unpatched Struts flaw on ACIS (the start date established by the House Oversight investigation); the portal is reachable from the internet and the databases behind it are unencrypted." },
      { date: "May-Jul 2017", event: "76-day dwell: ~30 web shells planted, replaced and removed; thousands of queries run against 48+ unencrypted databases; SSNs, driver's license numbers and dispute documents are exfiltrated in batches." },
      { date: "Jul 29, 2017", event: "Equifax discovers the intrusion — suspicious traffic becomes visible only after an IT admin renews the SSL certificate that had expired 19 months earlier (silently blinding monitoring and scans for that server the whole time)." },
      { date: "Aug 1-2, 2017", event: "With the breach known internally but not yet public, senior executives sell roughly $1.8M of Equifax stock; the internal audit committee later finds they weren't informed, but prosecutors pursue insider-trading cases anyway." },
      { date: "Sep 7, 2017", event: "Equifax discloses the breach publicly: ~143M consumers at first (final tally 147.9M) — SSNs, driver's license numbers, birth dates; the CSO and CIO retire within days, and CEO Richard Smith follows within weeks." },
      { date: "Mar 2018", event: "DOJ indicts former Equifax CIO Jun Ying for insider trading — he sold nearly $1M of stock in August 2017, days after learning of the breach internally." },
      { date: "Jul 22, 2019", event: "FTC / CFPB / NY AG plus 48 states settle with Equifax: $575M minimum, up to $700M — a consumer fund starting at $300M (expandable to $425M), $175M for the states, and a $100M CFPB civil penalty." },
      { date: "2018-2020", event: "Insider-trading prosecutions conclude with convictions for ex-CIO Jun Ying and former Equifax executive Sudhakar Chivukula; Equifax separately reports a ~$1.4B security overhaul program." },
    ],
    attackPath: [
      { phase: "1 · Initial Access", tactic: "Initial Access", technique: "Exploit Public-Facing Application — Apache Struts RCE", attackId: "T1190", detail: "CVE-2017-5638: a crafted Content-Type header in a multipart request to the ACIS portal parsed as OGNL — unauthenticated code execution on an internet-facing Java server." },
      { phase: "2 · Tooling", tactic: "Command and Control", technique: "Ingress Tool Transfer — web shells", attackId: "T1105", detail: "Attackers uploaded ~30 web shells into the web tier and kept swapping them across the 76-day dwell — re-planting fresh shells as older ones aged out." },
      { phase: "3 · Collection", tactic: "Collection", technique: "Data from Local System", attackId: "T1005", detail: "With the web tier bridged to backend databases across VLANs, they ran thousands of queries and staged SSNs, driver's license numbers, birth dates and dispute documents for transfer." },
      { phase: "4 · Exfiltration", tactic: "Exfiltration", technique: "Exfiltration Over C2 Channel", attackId: "T1041", detail: "Data left in batches over the same established channels, blended into normal traffic — nothing at the egress flagged 76 days of transfers." },
      { phase: "5 · Cleanup", tactic: "Defense Evasion", technique: "File Deletion — web shells removed/replaced", attackId: "T1070.004", detail: "Between batches the intruders deleted or replaced web shells and tidied individual sessions, keeping a minimal file-system footprint between accesses." },
      { phase: "6 · Blind Monitoring", tactic: "Defense Evasion", technique: "Impair Defenses — monitoring/scan blind spot", attackId: "T1562.001", detail: "Defenses were impaired by neglect rather than by malware: the expired certificate had silenced traffic monitoring and vulnerability scanning for 19 months — the attackers operated inside a formally impaired sensor environment." },
    ],
    impact:
      "147.9M US consumers' PII (final tally) — SSNs, driver's license numbers, birth dates, addresses: the largest known US consumer-data breach of its time. FTC/CFPB/state settlement of $575M minimum / up to $700M (2019); a reported ~$1.4B total security overhaul; 76 days of undetected dwell; CSO, CIO and CEO all exited within weeks of disclosure. The canonical lesson: patching is an asset-inventory problem.",
    detection: [
      "Patch SLAs only work on inventoried assets: ACIS was missing from the Struts patch list because the asset wasn't tracked — enforce vulnerability/patch SLAs against a complete, continuously verified inventory.",
      "Monitor web roots for file integrity: ~30 web shells lived in the web tier for 76 days; FIM on web directories (new/changed script files) catches them in hours, not months.",
      "Egress/VLAN segmentation: the dispute portal could reach dozens of backend databases across VLANs — a web tier should never hold broad database reach; segment and allow-list egress.",
      "Baseline outbound transfer volume: 76 days of batched exfiltration looked like ordinary traffic; long-dwell exfil is caught by volume and pattern baselines, not signatures.",
      "Audit the monitoring stack itself: the intrusion became visible the moment the expired certificate was renewed — expired certs and silently failing scanners are detection debt; monitor your monitors.",
    ],
    trainLinks: [
      { label: "Fire a header-based RCE — HTTP Repeater", href: "/workbenches/repeater" },
      { label: "Write the web-shell FIM alert — Purple Studio", href: "/workbenches/purple" },
      { label: "Patch-SLA & inventory tabletop — VAPT Simulator", href: "/vapt" },
      { label: "Study the full case library — Intel Center", href: "/intel" },
    ],
    learnLinks: [
      { code: "DEF-505", title: "Vulnerability Assessment & Management", href: "/academy/defensive-ops/DEF-505" },
      { code: "WEB-402", title: "Injection Attacks: SQLi & Command", href: "/academy/web-exploitation/WEB-402" },
      { code: "PUR-501", title: "Detection Engineering Fundamentals", href: "/academy/purple-ops/PUR-501" },
      { code: "DEF-501", title: "SOC Analyst: Alert Triage", href: "/academy/defensive-ops/DEF-501" },
    ],
    sources: [
      { label: "FTC — Equifax to Pay $575 Million as Part of Settlement (Jul 2019)", url: "https://www.ftc.gov/news-events/news/press-releases/2019/07/equifax-pay-575-million-part-settlement-ftc-cfpb-state-attorneys-general" },
      { label: "GAO — Data Protection: Actions Taken by Equifax (GAO-18-559)", url: "https://www.gao.gov/products/gao-18-559" },
      { label: "Wikipedia — 2017 Equifax data breach (timeline & figures)", url: "https://en.wikipedia.org/wiki/2017_Equifax_data_breach" },
    ],
    tags: ["unpatched", "Struts RCE", "web shells", "76-day dwell", "asset inventory"],
    quiz: {
      question: "A Struts patch shipped two months before the intrusion. Why was Equifax's dispute portal still vulnerable?",
      options: [
        "Apache never shipped a fixed Struts release in 2017",
        "The portal wasn't on the asset inventory the patch process ran against — and a certificate that had expired 19 months earlier had silently disabled vulnerability scans and traffic monitoring on that server",
        "The attackers downgraded the server to a vulnerable Struts version after it was patched",
        "Equifax's WAF rewrote incoming requests into the vulnerable format",
      ],
      answer: 1,
      explain:
        "This is the purest asset-inventory failure on record: the patch existed and the SLA existed, but nobody knew this server ran Struts. The expired certificate made it worse — scanners and monitoring had been quietly failing for 19 months, and the breach became visible the day the certificate was renewed. A patch program is only as good as the inventory underneath it.",
    },
  },

  // ─────────────────────────────── 14. Capital One ───────────────────────────────
  {
    slug: "capital-one-2019",
    title: "Capital One 2019 — The Metadata Service Hands Over the Keys",
    company: "Capital One (AWS cloud environment)",
    year: 2019,
    sector: "Banking / cloud infrastructure",
    actor: "Paige Thompson (former Amazon cloud engineer), lone actor",
    motive: "Data theft + notoriety (bragged in Slack)",
    severity: "critical",
    summary:
      "In March 2019, a former Amazon engineer abused a misconfigured open-source ModSecurity WAF running on EC2 in front of Capital One: an excessive ruleset enabled a server-side request forgery that let crafted requests reach the EC2 instance metadata service at 169.254.169.254. The metadata service (IMDSv1, no session enforcement) handed back temporary IAM credentials for the WAF's role — redacted in the criminal complaint as *****-WAF-Role — and from her own machine she used them to enumerate S3 buckets and sync the credit-card application data of ~106M individuals to local storage. She bragged about it in Slack; a tipster emailed the FBI, and she was arrested on July 29, 2019.",
    entryVector:
      "SSRF against a misconfigured ModSecurity WAF on EC2 → instance metadata service (169.254.169.254) → WAF-role IAM credentials → S3 sync to a local machine.",
    timeline: [
      { date: "Mar 20-22, 2019", event: "SSRF against the misconfigured ModSecurity WAF (open-source engine on EC2, configured with an excessive ruleset): crafted requests make the WAF fetch attacker-chosen internal URLs, including the link-local metadata service." },
      { date: "Mar 2019", event: "IMDS at 169.254.169.254 returns temporary credentials for the WAF's IAM role (redacted in the complaint as *****-WAF-Role) — broad S3 permissions, no session-oriented enforcement." },
      { date: "Mar-Apr 2019", event: "From her local machine, using the WAF role's credentials, she lists buckets and syncs the application-data bucket to local storage — the haul includes ~140k SSNs and ~80k bank-account numbers." },
      { date: "Jul 17, 2019", event: "Her Slack bragging about the breach reaches someone who emails the FBI tip line; investigators correlate her hosting footprint and IP leakage to identify her." },
      { date: "Jul 29, 2019", event: "FBI arrests Paige Thompson in Seattle; Capital One discloses the breach the same day — ~100M US plus ~6M Canadian applicants affected." },
      { date: "Aug 2020", event: "The OCC assesses an $80M civil money penalty against Capital One for deficient risk-management practices around its cloud migration." },
      { date: "Dec 2021", event: "A $190M class-action settlement is approved (E.D. Va.): roughly $25M in cash payments plus credit-monitoring services for the class." },
      { date: "Jul 2022", event: "A federal jury in Seattle convicts Thompson on Wire Fraud and Computer Fraud (CFAA) counts after trial." },
      { date: "Sep 2022", event: "She is sentenced to time served (with supervised release), closing the criminal case." },
    ],
    attackPath: [
      { phase: "1 · Initial Access", tactic: "Initial Access", technique: "Exploit Public-Facing Application — SSRF", attackId: "T1190", detail: "The misconfigured WAF (excessive ruleset on EC2) could be coaxed into requesting internal URLs — SSRF at the trust boundary, no authentication required." },
      { phase: "2 · Credential Access", tactic: "Credential Access", technique: "Cloud Instance Metadata API", attackId: "T1552.005", detail: "The SSRF hit 169.254.169.254; IMDSv1 answered with live IAM credentials for the WAF's role — no session token, no hop limit, no questions asked." },
      { phase: "3 · Masquerade", tactic: "Defense Evasion", technique: "Valid Accounts — Cloud Accounts", attackId: "T1078.004", detail: "API calls made with the WAF role's credentials from her home machine looked, to AWS, exactly like the WAF doing its job — a valid identity doing slightly unusual things." },
      { phase: "4 · Collection", tactic: "Collection", technique: "Data from Cloud Storage", attackId: "T1530", detail: "Listed buckets, then synced the applications bucket — ~106M individuals' records including ~140k SSNs and ~80k bank-account numbers — to her local machine." },
      { phase: "5 · Exfiltration", tactic: "Exfiltration", technique: "Exfiltration Over Web Service", attackId: "T1567", detail: "The data left through ordinary S3 API responses — the same 'valid' channel that had just listed the buckets: no malware, no tunnel, no alarm." },
    ],
    impact:
      "~106M individuals (US ~100M + Canada ~6M) — names, addresses, SSNs/ITINs, incomes, birth dates; ~140k SSNs and ~80k linked bank-account numbers per Capital One's 8-K. An $80M OCC civil money penalty (2020); a $190M class-action settlement (Dec 2021, ~$25M cash + credit monitoring); mandated risk-management remediation. The breach became the reference case for the SSRF → metadata → IAM-credential chain, and a key driver of IMDSv2's session-oriented design.",
    detection: [
      "Enforce IMDSv2 (session-oriented, hop-limited) on every EC2 instance — IMDSv1 answers anyone who can reach the link-local address, including an SSRF'd neighbor application.",
      "SSRF protections at the edge: strip/block link-local (169.254.0.0/16) destinations in WAF and reverse-proxy rules, and constrain redirect behavior.",
      "Credential guardrails: edge boxes (WAFs, proxies, bastions) must not carry long-lived IAM roles with broad S3 read — scope WAF roles to what the WAF actually needs, and rotate.",
      "S3 access anomaly alerts: an identity that suddenly calls ListBuckets or bulk Get APIs from an unusual network is the signature — here the 'WAF' started reading application data from a residential IP.",
      "CloudTrail monitoring across regions: every call in this chain was logged — nobody was correlating until the FBI called.",
    ],
    trainLinks: [
      { label: "Fire SSRF payloads blind — HTTP Repeater", href: "/workbenches/repeater" },
      { label: "Cloud metadata attack chain — CTF Arena", href: "/ctf" },
      { label: "Hunt anomalous S3 access — Purple Studio", href: "/workbenches/purple" },
      { label: "More cloud breach cases — Intel Center", href: "/intel" },
    ],
    learnLinks: [
      { code: "CLD-401", title: "Cloud Attacks: AWS & Azure", href: "/academy/cloud-and-container/CLD-401" },
      { code: "WEB-401", title: "HTTP & Web App Anatomy", href: "/academy/web-exploitation/WEB-401" },
      { code: "PUR-501", title: "Detection Engineering Fundamentals", href: "/academy/purple-ops/PUR-501" },
      { code: "DEF-506", title: "Threat Intelligence", href: "/academy/defensive-ops/DEF-506" },
    ],
    sources: [
      { label: "OCC — OCC Assesses $80 Million Civil Money Penalty Against Capital One (Aug 2020)", url: "https://www.occ.gov/news-issuances/news-releases/2020/nr-occ-2020-96.html" },
      { label: "Krebs on Security — What We Can Learn From the Capital One Hack (Jul 2019)", url: "https://krebsonsecurity.com/2019/07/what-we-can-learn-from-the-capital-one-hack/" },
      { label: "Wikipedia — 2019 Capital One data breach (complaint details, trial & settlement)", url: "https://en.wikipedia.org/wiki/2019_Capital_One_data_breach" },
    ],
    tags: ["SSRF", "EC2 metadata", "IMDS", "AWS IAM", "cloud misconfiguration"],
    quiz: {
      question: "The attacker never touched a Capital One database directly. What turned a WAF misconfiguration into 106M stolen records?",
      options: [
        "A backdoor left inside the WAF image by a previous intruder",
        "The EC2 instance metadata service handed over the WAF role's IAM credentials — which AWS then trusted as fully valid for S3 access",
        "She brute-forced the S3 bucket policies until one allowed public reads",
        "A Capital One insider gave her the access keys",
      ],
      answer: 1,
      explain:
        "SSRF was the crowbar; the metadata service was the door. IMDSv1 hands out live role credentials to anything that can reach 169.254.169.254 — and AWS trusts those credentials wherever they come from. IMDSv2 (session tokens plus hop limits) and tightly-scoped WAF roles are the structural fixes; detecting it afterward meant noticing a WAF role suddenly behaving like a data analyst.",
    },
  },

  // ─────────────────────────────── 15. Storm-0558 / Microsoft Exchange Online ───────────────────────────────
  {
    slug: "storm-0558-2023",
    title: "Storm-0558 2023 — One Signing Key, Two Trust Planes",
    company: "Microsoft Exchange Online / Outlook.com customers (incl. US State & Commerce)",
    year: 2023,
    sector: "Cloud email & identity (SaaS) / US government",
    actor: "Storm-0558 — China-based espionage actor (Microsoft attribution; government-backed per the CSRB review)",
    motive: "Cyber espionage (email collection)",
    severity: "critical",
    summary:
      "In 2023, the China-based espionage actor Storm-0558 read the email of roughly 25 organizations — including the US State and Commerce departments — without stealing a single password. They had obtained a Microsoft Account (MSA) consumer signing key that leaked into a crash dump (Microsoft's follow-up investigation placed the key in a debugging environment since at least April 2021), and a signing-key validation defect in place since 2016 let that consumer key mint enterprise tokens for Exchange Online and Outlook.com. Forged OAuth access tokens did the rest: cryptographically fully-valid credentials, no malware, no MFA prompts — and tenants without premium logging could not even see the mailbox access.",
    entryVector:
      "Stolen MSA consumer signing key (acquired from a crash dump) + a 2016-era token-validation defect that let consumer keys sign enterprise tokens — forged OAuth access to Exchange Online.",
    timeline: [
      { date: "~Apr 2021 (est.)", event: "A crash dump containing the MSA consumer signing key sits in a corporate debugging environment; Microsoft later says it cannot determine when Storm-0558 acquired the key — it was present there since at least April 2021." },
      { date: "Pre-Jun 2023 (window)", event: "Storm-0558 uses the consumer key to forge enterprise tokens; the CSRB review later finds the campaign's start date could not be established from available evidence." },
      { date: "Jun 16, 2023", event: "A US government customer reports anomalous mail activity to Microsoft; MSRC opens an investigation and identifies tokens forged with the consumer key." },
      { date: "Jun-Jul 2023", event: "Microsoft notifies ~25 affected customers; the State Department alone determines ~60,000 emails were taken — targets include accounts at State and Commerce, including the Commerce Secretary's mailbox, per officials' public statements." },
      { date: "Jul 11, 2023", event: "Microsoft's blog 'Storm-0558 obtains access to email and authenticated MSFT cloud' publishes the technical detail: the forged tokens were accepted as completely valid." },
      { date: "Sep 2023", event: "Microsoft's follow-up post explains the crash-dump origin of the key, hardens key validation, and commits to automatically rotating consumer signing keys." },
      { date: "Apr 2024", event: "The Cyber Safety Review Board publishes its review of the intrusion: 'preventable,' citing the 2016-era key-validation defect and the legacy logging gaps that left some agencies blind to the activity." },
    ],
    attackPath: [
      { phase: "1 · Key Theft (upstream)", tactic: "Credential Access", technique: "Unsecured Credentials — signing key in a crash dump", attackId: "T1552", detail: "Storm-0558 obtained an MSA consumer signing key that had leaked into a crash dump moved to a debugging environment; Microsoft could not reconstruct the exact acquisition vector." },
      { phase: "2 · Token Forgery", tactic: "Defense Evasion", technique: "Application Access Token — forged tokens", attackId: "T1550.001", detail: "The stolen consumer key signed forged enterprise tokens for Exchange Online and Outlook.com — the key-validation defect accepted consumer keys for enterprise use." },
      { phase: "3 · Trust-Boundary Abuse", tactic: "Initial Access", technique: "Trusted Relationship — consumer/enterprise key trust", attackId: "T1199", detail: "The token system assumed a consumer-plane key would never sign enterprise assertions — trust between identity planes did the work no exploit needed to do." },
      { phase: "4 · Valid OAuth Use", tactic: "Defense Evasion / Persistence", technique: "Valid Accounts — OAuth flows", attackId: "T1078", detail: "Forged tokens authenticated as legitimate mailbox owners — no passwords, no MFA, no malware; every log entry looked like a real user." },
      { phase: "5 · Collection", tactic: "Collection", technique: "Email Collection", attackId: "T1114", detail: "~25 organizations accessed; ~60,000 emails exfiltrated from the State Department alone, targeting accounts at State, Commerce and other agencies." },
      { phase: "6 · Detection Denied", tactic: "Defense Evasion", technique: "Impair Defenses — logging gaps", attackId: "T1562", detail: "Departments without premium/audit logging could not see the mailbox access — a gap the CSRB cited alongside the key-validation defect in calling the intrusion 'preventable'." },
    ],
    impact:
      "Email access at ~25 organizations; ~60,000 emails exfiltrated from the State Department alone (accounts at State and Commerce targeted, including the Commerce Secretary's). The CSRB's April 2024 review called the intrusion 'preventable' and cited the key-validation defect plus a cascade of systemic failures; congressional hearings, federal zero-trust mandates and Microsoft's Secure Future commitments followed. Deepest lesson: one stolen signing key crossed a consumer/enterprise trust boundary that nobody had drawn explicitly.",
    detection: [
      "Treat signing keys as tier-0 credentials: scrub crash and memory dumps of key material, never let it migrate to debugging environments, and rotate automatically — Microsoft now auto-rotates consumer keys.",
      "Harden token validation at every trust boundary: a consumer-plane key must never be accepted for enterprise assertions — Microsoft fixed the defect by binding key scope into the validation path.",
      "Enable premium/audit logging for ALL tenants — several victim agencies literally could not see the mailbox access without it; the CSRB flagged legacy logging gaps as a root cause.",
      "Anomaly detection on OAuth token issuance and use: alert on tokens validated outside the expected key hierarchy, cross-plane usage, and mail access from unexpected principals.",
      "Assume trust-boundary bugs: when one signing key can act in another trust plane, the blast radius is every mailbox behind that plane — segment identity trust like network trust.",
    ],
    trainLinks: [
      { label: "Token forgery & session attacks — HTTP Repeater", href: "/workbenches/repeater" },
      { label: "OAuth token-issuance hunts — Purple Studio", href: "/workbenches/purple" },
      { label: "Cloud & identity drills — CTF Arena", href: "/ctf" },
      { label: "All real-world case files — Intel Center", href: "/intel" },
    ],
    learnLinks: [
      { code: "FND-107", title: "Identity & Access Management Attacks", href: "/academy/fundamentals/FND-107" },
      { code: "WEB-403", title: "Auth, Sessions & Access Control", href: "/academy/web-exploitation/WEB-403" },
      { code: "PUR-502", title: "Telemetry, Logging & EDR Evasion", href: "/academy/purple-ops/PUR-502" },
      { code: "DEF-506", title: "Threat Intelligence", href: "/academy/defensive-ops/DEF-506" },
    ],
    sources: [
      { label: "Microsoft — Storm-0558 obtains access to email and authenticated MSFT cloud (Jul 11, 2023)", url: "https://www.microsoft.com/en-us/security/blog/2023/07/11/storm-0558-obtains-access-to-email-and-authenticated-msft-cloud/" },
      { label: "CISA — Cyber Safety Review Board (Apr 2024 review of the Exchange Online intrusion)", url: "https://www.cisa.gov/topics/cyber-safety-review-board" },
      { label: "CISA — CSRB report release: Review of the Summer 2023 Microsoft Exchange Online Intrusion", url: "https://www.cisa.gov/resources-tools/resources/cyber-safety-review-board-releases-report-summer-2023-microsoft-exchange-online-intrusion" },
    ],
    tags: ["Storm-0558", "signing key", "forged OAuth tokens", "Exchange Online", "espionage"],
    quiz: {
      question: "No passwords were phished and no malware was deployed against Microsoft's cloud. What single artifact gave Storm-0558 enterprise email access?",
      options: [
        "A zero-day RCE in the Exchange Online web frontend",
        "Phished credentials of State Department employees",
        "A stolen consumer (MSA) signing key, which a token-validation defect let sign enterprise OAuth tokens — the forged tokens were fully valid",
        "An API key scraped from a public GitHub repository",
      ],
      answer: 2,
      explain:
        "The entire intrusion was a trust-boundary failure: one compromised consumer-plane key could produce enterprise assertions because the validation code didn't bind key scope to its trust plane. The forged tokens passed every check — cryptographically, they were completely real. The fixes (validation hardening, automatic key rotation, better logging) are all identity plumbing, not malware defense.",
    },
  },
];
