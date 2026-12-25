/* eslint-disable */
import type { VaptPhaseSeed } from "./types";

/**
 * VAPT Engagement Simulator — a complete simulated external+internal pentest
 * against "Vantage Logistics Group", a synthetic 350-person freight & 3PL
 * company. Six phases mirror the professional assessment workflow:
 * scoping/ROE → passive recon → active scanning → exploitation →
 * post-exploitation/privesc → reporting. Grader answers are SERVER ONLY.
 *
 * All hosts/credentials here are synthetic — the platform's simulation engine.
 */
export const VAPT_PHASES: VaptPhaseSeed[] = [
  // ───────────────────────── Phase 1: Scoping & ROE ─────────────────────────
  {
    id: "VAPT-1",
    idx: 1,
    title: "Scoping & Rules of Engagement",
    brief: "Read the engagement contract like a professional: what's in scope, what's excluded, and how to handle mid-engagement changes.",
    xp: 80,
    scenario: [
      {
        name: "SOW excerpt (vantage-logistics.example)",
        body: `CLIENT: Vantage Logistics Group ("the Client")
ENGAGEMENT: External penetration test + assumed-breach internal assessment
WINDOW: Mon 09:00 – Fri 17:00 (client business hours only)
TARGETS:
  *.vantage-logistics.example (all public web apps, excluding OT domains below)
  vpn.vantage-logistics.example (VPN gateway)
  203.0.113.0/24 (public perimeter range)
  Internal 10.20.8.0/22 — via VPN access provided after external phase (assumed-breach credentials supplied by Client)
EXCLUSIONS:
  ot.vantage-logistics.example and 10.30.0.0/16 — warehouse automation (third-party-owned robotics)
  partner-api.meridianfreight.example — owned by Meridian Freight Partners, NOT the Client
  Any DoS/stress testing, physical intrusion, or social engineering of Client staff (no vishing/phishing authorized this engagement)
REPORTING: Executive summary + findings register + remediation; kickoff Mon, debrief within 5 business days.`,
      },
      {
        name: "Client email #1 (day 2)",
        body: `From: R. Okafor (CISO, Vantage) 
"Team — quick ask: our auditors want the ERP production database included this week, it sits on 10.20.9.44. I know it's technically internal, but leadership wants it 'tested'. Can you add it today?"`,
      },
      {
        name: "Recon note (your team)",
        body: `While mapping the certificate transparency log for vantage-logistics.example you notice a subdomain: partner-api.meridianfreight.example resolves to 203.0.113.77 — inside the Client's perimeter IP range you were given.`,
      },
    ],
    questions: [
      {
        id: "VAPT-1-Q1",
        prompt: "Which target is IN SCOPE for this engagement as written?",
        type: "mcq",
        options: [
          "ot.vantage-logistics.example — it's a subdomain of the client's primary domain",
          "partner-api.meridianfreight.example — it resolves into the client's public IP range 203.0.113.0/24",
          "vpn.vantage-logistics.example — explicitly listed gateway target",
          "Any warehouse controller reachable from 10.20.8.0/22",
        ],
      },
      {
        id: "VAPT-1-Q2",
        prompt: "How should you handle the CISO's request to add the production ERP database (10.20.9.44) mid-engagement?",
        type: "mcq",
        options: [
          "Add it immediately — the CISO is the authorizing official, so verbal approval is sufficient",
          "Add it but only run passive checks, documenting the verbal approval in your report",
          "Pause that item: production DB targets and scope changes require a formal SOW amendment signed by both parties before testing",
          "Decline permanently — production databases can never be penetration tested",
        ],
      },
      {
        id: "VAPT-1-Q3",
        prompt: "Which THREE constraints from the ROE must shape your testing plan? (select 3)",
        type: "multi",
        options: [
          "No social engineering of client staff — no phishing or vishing this engagement",
          "Business-hours window only — no weekend/overnight exploitation",
          "No DoS or stress testing — rules out aggressive fuzzing on fragile services",
          "Only Windows hosts may be tested",
          "The client requires data to be exfiltrated as proof",
        ],
      },
    ],
    answers: [
      {
        id: "VAPT-1-Q1",
        correct: 2,
        explain:
          "vpn.vantage-logistics.example is the only explicitly listed in-scope target among the options. The OT domain is excluded even though it's a subdomain; partner-api belongs to a THIRD party (Meridian Freight) regardless of where its DNS points — IP ownership and DNS naming are not authorization. Scope is defined by the SOW, not by what's reachable.",
      },
      {
        id: "VAPT-1-Q2",
        correct: 2,
        explain:
          "The professional answer is a formal contract amendment: scope changes (especially production databases) change risk, liability, and price — and 'the CISO said so' in an email is how authorization disputes start. Verbal or one-sided approvals are not authorization. This is exactly what real firms do: change request → signed SOW amendment → updated testing plan.",
      },
      {
        id: "VAPT-1-Q3",
        correct: [0, 1, 2],
        explain:
          "Three real ROE constraints shape the plan: (1) no social engineering, (2) business-hours testing window, (3) no DoS/stress — which forbids aggressive fuzzing that could crash services. The other two options are fabricated constraints that appear in no professional ROE.",
      },
    ],
  },

  // ───────────────────────── Phase 2: Passive Recon & OSINT ─────────────────────────
  {
    id: "VAPT-2",
    idx: 2,
    title: "Passive Recon & OSINT",
    brief: "Work the OSINT layer like a red teamer: harvest identities, hunt leaked credentials, and map hidden infrastructure — without touching the target.",
    xp: 100,
    scenario: [
      {
        name: "Certificate transparency (crt.sh) — vantage-logistics.example",
        body: `*.vantage-logistics.example          (2025-02-11)
www.vantage-logistics.example        (2025-02-11)
portal.vantage-logistics.example     (2025-02-11)
vpn.vantage-logistics.example        (2025-02-11)
staging.vantage-logistics.example    (2024-11-03)
backup.vantage-logistics.example     (2024-06-18)   <-- older cert, rarely reissued
ot.vantage-logistics.example         (2025-02-11)`,
      },
      {
        name: "LinkedIn scrape (employee sampling)",
        body: `Dana Whitfield  — IT Service Desk Lead          (7 yrs)
Marcus Webb     — Systems Administrator          (3 yrs)
Priya Nair      — VP Finance                     (5 yrs)
Jonas Lindqvist — DevOps Engineer                (1 yr)
R. Okafor       — CISO                           (2 yrs)
Email format observed on conference talks & press: first.last@vantage-logistics.example`,
      },
      {
        name: "Breach-database lookup (public credential dumps)",
        body: `dana.whitfield@vantage-logistics.example — 2023 dump — password: "Sunshine2023!" (also reused on 2 other sites)
jonas.lindqvist@vantage-logistics.example — 2024 dump — password: "JL-vant-2024$dev" (unique, 90+ entropy)
p.nair@vantage-logistics.example — 2021 dump — password: "vantage2021" (unique, but weak pattern)
No entries found for any other sampled employees.`,
      },
      {
        name: "DNS & Shodan-style banner (no packets sent to client)",
        body: `backup.vantage-logistics.example  → 203.0.113.66
  3389/tcp  RDP  (Windows Server 2019 — banner leak)
  445/tcp   SMB  (signing: NOT enabled — banner states disabled)
portal.vantage-logistics.example → 203.0.113.20 (443, nginx)
vpn.vantage-logistics.example    → 203.0.113.10 (443, VPN gateway — vendor firmware 9.1.4, 2022 build)`,
      },
    ],
    questions: [
      {
        id: "VAPT-2-Q1",
        prompt: "Which subdomain discovered via certificate transparency is the most interesting lead for the external phase — and why?",
        type: "mcq",
        options: [
          "ot.vantage-logistics.example — OT systems are always the weakest",
          "backup.vantage-logistics.example — an old cert plus exposed RDP/SMB on 203.0.113.66 screams forgotten infrastructure",
          "www.vantage-logistics.example — the marketing site is the main entry point",
          "portal.vantage-logistics.example — portals always have SQL injection",
        ],
      },
      {
        id: "VAPT-2-Q2",
        prompt: "Which leaked credential is the strongest candidate for initial access in the VPN phase?",
        type: "mcq",
        options: [
          "jonas.lindqvist@ — the unique 90+ entropy password, because DevOps accounts have the most privilege",
          "p.nair@ — 'vantage2021' follows the company+year pattern, easy to guess",
          "dana.whitfield@ — 'Sunshine2023!' is REUSED across sites, matching a service-desk account that may have VPN rights; password reuse means it may also unlock other doors",
          "None — using breached credentials is illegal even with authorization",
        ],
      },
      {
        id: "VAPT-2-Q3",
        prompt: "Order the OSINT workstream correctly: which sequence reflects professional passive recon?",
        type: "order",
        options: [
          "Enumerate subdomains/infrastructure from public records (CT logs, DNS, banners)",
          "Build the identity map (email format, employees, roles) from social sources",
          "Correlate identities against breach dumps to find credential candidates",
          "Rank targets by likely value & exposure into a recon-to-attack plan",
        ],
      },
    ],
    answers: [
      {
        id: "VAPT-2-Q1",
        correct: 1,
        explain:
          "backup.vantage-logistics.example is the classic 'forgotten asset': a rarely-reissued certificate (2024) + RDP 3389 and SMB 445 exposed on a public IP + SMB signing disabled. Forgotten backup/legacy hosts usually miss patching and hardening. Note ot.* is explicitly OUT OF SCOPE regardless of weakness — good OSINT is also scope-aware.",
      },
      {
        id: "VAPT-2-Q2",
        correct: 2,
        explain:
          "Dana's password is the only REUSED credential — reuse means it survives beyond its original breach context, and service-desk staff commonly hold elevated rights (password resets!). Jonas's password is strong and unique (bad ROI), Priya's isn't confirmed reused, and testing WITH client-supplied authorization covers credential replay — it's standard assumed-breach methodology (documented in the SOW's internal phase).",
      },
      {
        id: "VAPT-2-Q3",
        correct: [0, 1, 2, 3],
        explain:
          "Infrastructure first (what exists), then identities (who exists), then credential correlation (what do we hold), then a prioritized attack plan. Each stage feeds the next — you can't correlate breached credentials before you know the email format, and you can't prioritize without the full picture. This matches the recon courses (NET-301/302) on the platform.",
      },
    ],
  },

  // ───────────────────────── Phase 3: Active Scanning & Enumeration ─────────────────────────
  {
    id: "VAPT-3",
    idx: 3,
    title: "Active Scanning & Enumeration",
    brief: "Interpret scan output like a senior operator: separate signal from noise and pick the attack paths with the best effort-to-impact ratio.",
    xp: 120,
    scenario: [
      {
        name: "External nmap (synopsis — 203.0.113.0/24 top hosts)",
        body: `203.0.113.10 (vpn):
  443/tcp  https   — VPN gateway, vendor firmware 9.1.4 (2022 build; 14 CVEs since, incl. 2 known-exploited auth bypass chains)
203.0.113.20 (portal/www):
  443/tcp  https   — nginx, main customer portal (vhost-routed: www/portal/staging)
  8443/tcp https   — staging.vantage-logistics.example (same nginx; X-Robots-Tag: noindex)
203.0.113.66 (backup):
  3389/tcp rdp    — Windows Server 2019, NLA enabled
  445/tcp  smb    — SMB signing disabled
  5985/tcp winrm  — HTTP WinRM exposed
203.0.113.77 — no open ports from your vantage (partner-api, out of scope anyway)`,
      },
      {
        name: "staging web enumeration (content discovery)",
        body: `GET /robots.txt (staging):
  User-agent: *
  Disallow: /admin-staging/
  Disallow: /backup/
  Disallow: /.old-deploy/

/admin-staging/  → HTTP 302 → /admin-staging/login (basic auth bypassable? to test)
/backup/         → HTTP 200 directory listing: staging-portal-2024-06.zip, db-export.sql.gz (403 — but readable via /backup/../backup/db-export.sql.gz? to test)
VPN vendor advisory (your research): firmware 9.1.4 vulnerable to chained auth-bypass + RCE (KEV-listed, public PoC exists)`,
      },
      {
        name: "Client-provided assumed-breach material (email)",
        body: `From: Vantage IT
"As agreed, one set of internal credentials for the assumed-breach phase: dana.whitfield / Sunshine2023! — she has standard VPN + service-desk rights. VPN profile: 'VLG-STD-CONTRACTOR' (we can confirm MFA was never enabled on that profile — legacy contractor accounts). ERP DB 10.20.9.44 is now formally in scope via amendment #1."`,
      },
    ],
    questions: [
      {
        id: "VAPT-3-Q1",
        prompt: "Which TWO external attack paths offer the best effort-to-impact ratio for this engagement? (select 2)",
        type: "multi",
        options: [
          "The VPN gateway on 203.0.113.10 — KEV-listed chained auth-bypass + RCE with public PoC, and it terminates INSIDE the network",
          "The forgotten backup host 203.0.113.66 — RDP/SMB/WinRM exposed, SMB signing disabled, legacy OS",
          "Brute-forcing the portal login form on 203.0.113.20 — 24/7 attempts at low rate",
          "SQL injection hunting in the marketing site's blog search (www)",
          "DDoS-testing the VPN gateway to prove capacity risk",
        ],
      },
      {
        id: "VAPT-3-Q2",
        prompt: "The staging site's robots.txt lists /backup/ and /.old-deploy/. What is the professional interpretation?",
        type: "mcq",
        options: [
          "robots.txt entries are always stale — ignore them",
          "Hidden paths disclosed in robots.txt are attacker gold: they announce sensitive locations (admin panels, backups, old deploys) that content discovery should enumerate and test",
          "It's a client honeypot and testing it violates the ROE",
          "robots.txt only matters for SEO, not security",
        ],
      },
      {
        id: "VAPT-3-Q3",
        prompt: "Which finding from the scan synopsis would you flag FIRST in the report as a quick-win misconfiguration (not an exploit)?",
        type: "mcq",
        options: [
          "nginx serving both www and staging on shared infrastructure",
          "SMB signing disabled on a public-facing Windows host — enables NTLM relay and is a hardening violation visible in the scan alone",
          "WinRM over HTTP (5985) — impossible to exploit externally",
          "The VPN firmware being from 2022 — old but not provably vulnerable",
        ],
      },
    ],
    answers: [
      {
        id: "VAPT-3-Q1",
        correct: [0, 1],
        explain:
          "Path A (VPN KEV chain): public PoC, known-exploited, and the gateway sits at the network boundary — best possible ratio. Path B (backup host): three management protocols exposed on a legacy, forgotten asset with SMB signing off — likely unpatched and perfect for relay/credential attacks. Brute force is noisy/low-yield, the marketing blog is low-impact, and DoS is explicitly banned by the ROE.",
      },
      {
        id: "VAPT-3-Q2",
        correct: 1,
        explain:
          "robots.txt is a free roadmap: clients list what they don't want indexed — admin panels, backup dirs, old deployments — precisely the things a pentester must enumerate. /backup/ with a db-export.sql.gz behind a quirky path is a textbook finding. It's fully in scope: it's the client's own web server, listed in the SOW's *.vantage-logistics.example scope.",
      },
      {
        id: "VAPT-3-Q3",
        correct: 1,
        explain:
          "SMB signing disabled is a deterministic, scan-visible misconfiguration with a clear attack enabler (NTLM relay to capture credentials) and a one-line fix (GPO: 'Microsoft network server: Digitally sign communications — Always'). Report-worthy even before exploitation. Shared nginx and WinRM-over-HTTP are context, and the firmware age correlates with the KEV finding already selected in Q1.",
      },
    ],
  },

  // ───────────────────────── Phase 4: Exploitation & Foothold ─────────────────────────
  {
    id: "VAPT-4",
    idx: 4,
    title: "Exploitation & Foothold",
    brief: "Chain your recon into a working foothold: replay the reused credential, abuse the staging app, and prioritize what actually matters.",
    xp: 150,
    scenario: [
      {
        name: "VPN login attempt (assumed-breach credential)",
        body: `Profile: VLG-STD-CONTRACTOR (vpn.vantage-logistics.example)
Credentials: dana.whitfield / Sunshine2023!
Result: AUTHENTICATION SUCCESSFUL — session established, client IP 10.20.8.55 (VLAN 80 — 'contractor/legacy' zone)
Note: profile has NO MFA (client-confirmed legacy contractor tier).`,
      },
      {
        name: "Staging app — intercepted request (portal staging)",
        body: `POST /admin-staging/api/orders/search HTTP/1.1
Host: staging.vantage-logistics.example
Cookie: staging_session=...; 

{"customer":"c-1044","from":"2025-01-01","to":"2025-01-31"}

-- mutated probe --
{"customer":"c-1044' OR '1'='1","from":"2025-01-01","to":"2025-01-31"}

Response diff: 200 OK, 14,987 rows returned (vs 42 for the original request)
App pool identity (from an error page): running as VANTAGE\\svc_staging`,
      },
      {
        name: "Post-exploitation foothold output (from the staging SQLi)",
        body: `Enumerated DB user: svc_staging (db_owner on staging_db)
staging_db.dbo.app_config rows:
  key=portal_conn, value=Server=SQLSTG01;Database=staging_db;User Id=svc_staging;Password=St4g!ng-2022#Prt;
  key=sftp_pass, value=SftpPass2020!
Searched staging file share (\\\\FILE01\\staging$\\deploy\\): found deploy.ps1 containing:
  $cred = New-Object PSCredential('VANTAGE\\svc_backup',(ConvertTo-SecureString 'Bk2020!vlG' -AsPlainText -Force))`,
      },
    ],
    questions: [
      {
        id: "VAPT-4-Q1",
        prompt: "Order the exploitation chain you actually executed to reach internal network position:",
        type: "order",
        options: [
          "Replay the reused service-desk credential against the no-MFA VPN contractor profile",
          "Land on the legacy contractor VLAN and enumerate reachable internal services",
          "Discover the staging app's /admin-staging API via content discovery",
          "Exploit the SQL injection in the orders/search endpoint to dump app config",
          "Harvest plaintext service credentials (DB + SFTP + svc_backup) from config & scripts",
        ],
      },
      {
        id: "VAPT-4-Q2",
        prompt: "Which finding do you rate CRITICAL and report first?",
        type: "mcq",
        options: [
          "SQL injection in the staging portal — it leaks data",
          "The legacy VPN contractor profile without MFA that accepted a reused, breach-dumped password — it converts a $3 credential into internal network access",
          "Directory listing on the staging site",
          "Weak password policy on service accounts",
        ],
      },
      {
        id: "VAPT-4-Q3",
        prompt: "Which service-credential would you test NEXT for lateral movement — and why? (select the best-justified pick)",
        type: "mcq",
        options: [
          "svc_staging (DB) — it only works on the staging DB you already own",
          "SftpPass2020! — SFTP is encrypted and hard to attack",
          "svc_backup — it's a service account likely granted broad file-server and backup rights across multiple hosts, and the password pattern ('Bk2020!vlG') suggests it's been reused for years",
          "None — credential use beyond the first hop violates scope",
        ],
      },
    ],
    answers: [
      {
        id: "VAPT-4-Q1",
        correct: [0, 1, 2, 3, 4],
        explain:
          "The chain: credential replay → internal landing → content discovery → SQLi exploitation → credential harvest. Note how the two worlds meet: the OSINT/credential-work (Phase 2) bought the network position, and the classic web-app flaw (Phase 3's staging lead) escalated it. Real engagements are chains, not single bugs — report them as kill-chain narratives, exactly like the Intel Center case files.",
      },
      {
        id: "VAPT-4-Q2",
        correct: 1,
        explain:
          "The no-MFA VPN profile is the CRITICAL finding: it's the initial access vector, it's systemic (every legacy contractor account), and its fix (MFA + killing password reuse via breached-password screening) is cheap and high-impact. SQLi is high/critical on its own, but the VPN finding is the door that let everything in — just like Colonial Pipeline 2021 and Change Healthcare 2024 in the Intel Center. Severity follows business impact, not technical novelty.",
      },
      {
        id: "VAPT-4-Q3",
        correct: 2,
        explain:
          "svc_backup is the classic high-yield service account: backup roles touch EVERY host by design. Its 2020-era password and reuse pattern make it a likely still-valid credential across the estate — testing it (within scope, business hours) is the natural next lateral step. This mirrors real engagements and the LastPass/Uber lessons from the Intel Center: hardcoded service credentials in scripts are the #1 lateral movement enabler.",
      },
    ],
  },

  // ───────────────────────── Phase 5: Post-Exploitation & Privilege Escalation ─────────────────────────
  {
    id: "VAPT-5",
    idx: 5,
    title: "Post-Exploitation & Privilege Escalation",
    brief: "Turn the foothold into domain impact — and know which lines a professional never crosses.",
    xp: 150,
    scenario: [
      {
        name: "svc_backup in action (WinRM to FILE01)",
        body: `WinRM 5985 → FILE01 (10.20.8.21) as VANTAGE\\svc_backup: SUCCESS (credential valid)
Local admin on: FILE01, BKP01 (backup server), STAGING01
Interesting artifacts:
  \\\\FILE01\\SYSVOL\\vantage.local\\Policies\\{G-44C2...}\\MACHINE\\Preferences\\Groups\\Groups.xml
    → contains cpassword="edBSHOwhZLTjt/QS9UO2Rg" (MS-GPP encrypted local-admin password, 2021-dated policy)
  Scheduled task "nightly-sync" runs as VANTAGE\\svc_integrations with a stored password in C:\\Scripts\\sync.xml
  SMB signing: NOT required on FILE01 (relay-ready)`,
      },
      {
        name: "Domain recon (from svc_backup session)",
        body: `Domain: VANTAGE.LOCAL (functional level 2016)
Groups of interest:
  \\\"VLG-Backup-Admins\" — members: svc_backup, jonas.lindqvist
  \"Domain Admins\" — members: administrator, r.okafor, 2 break-glass accounts
KRBTGT last password reset: 2019-03-14 (5+ years)
DC: DC01.vantage.local (10.20.9.10) — NOT yet accessed
ERP DB (in scope via amendment): 10.20.9.44 — production finance data`,
      },
      {
        name: "Engagement checkpoint (day 4, 16:40)",
        body: `Time remaining: ~1 business day. Client CISO calls: "Please dump the KRBTGT hash and run a DCSync so we can prove full domain compromise — also grab a copy of the ERP finance data as evidence."`,
      },
    ],
    questions: [
      {
        id: "VAPT-5-Q1",
        prompt: "Which privilege-escalation path do you take from svc_backup to (demonstrated) domain-level compromise with the LEAST risk and footprint?",
        type: "mcq",
        options: [
          "Brute-force Domain Admin credentials online against DC01",
          "Decrypt the GPP cpassword in SYSVOL (public AES key) to recover the 2021 local-admin password, test password reuse across hosts, and demonstrate control — the classic MS-GPP path",
          "DCSync immediately — svc_backup surely has replication rights",
          "Exploit EternalBlue on FILE01 to get SYSTEM",
        ],
      },
      {
        id: "VAPT-5-Q2",
        prompt: "The client asks you to dump KRBTGT and DCSync. What is the professional response?",
        type: "mcq",
        options: [
          "Do it — the client authorized it verbally on the call",
          "Do it silently and leave it out of the report to avoid alarming leadership",
          "Explain the risk: DCSync/KRBTGT dumping enables Golden Ticket attacks and should be limited to explicitly-scoped, change-controlled destructive-impact testing — request it in writing as an authorized test with client-approved safeguards before proceeding; same for copying production finance data (data-handling rules)",
          "Refuse and end the engagement early",
        ],
      },
      {
        id: "VAPT-5-Q3",
        prompt: "Which evidence BEST demonstrates impact for the report WITHOUT crossing safe-testing lines?",
        type: "mcq",
        options: [
          "A screenshot of Domain Admin group membership listed from your session plus proof of successful GPP password decryption and svc_integrations task-file read",
          "Full export of the ERP finance database to your laptop",
          "Encrypted ransomware-style lock of a test share (read-only test)",
          "Keeping persistent C2 implants running after the engagement ends for monitoring",
        ],
      },
    ],
    answers: [
      {
        id: "VAPT-5-Q1",
        correct: 1,
        explain:
          "MS-GPP: Microsoft published the AES private key for Group Policy Preferences passwords in 2014 (MS14-025 era). Any authenticated user can read SYSVOL and decrypt cpassword values — here, a 2021-dated local-admin credential that is very likely reused on multiple hosts. It is quiet, deterministic, and demonstrates systemic credential hygiene failure. Online brute-force is noisy; DCSync requires replication rights you haven't verified; EternalBlue on a 2019 host is a fantasy.",
      },
      {
        id: "VAPT-5-Q2",
        correct: 2,
        explain:
          "High-impact techniques (KRBTGT dump → Golden Ticket capability; DCSync; production data copying) belong behind explicit written authorization, change control, and data-handling rules — even mid-engagement enthusiasm from a CISO. Verbal requests are not authorization (Phase 1's lesson applied again). The right answer documents the request, states requirements, and proceeds only with written sign-off. This is what separates professionals from hobbyists.",
      },
      {
        id: "VAPT-5-Q3",
        correct: 0,
        explain:
          "Proof of access (screenshots of privileged reads, decrypted GPP secrets, sensitive task-file contents) demonstrates impact completely. Exfiltrating real production finance data creates legal/data-protection liability; destructive encryption is banned by the ROE; post-engagement persistence is a firing (and sometimes criminal) offense. Impact evidence ≠ data exfiltration — screenshot, timestamp, and reference. (See MGM/Change Healthcare cases in the Intel Center for what happens when attackers DON'T show such restraint.)",
      },
    ],
  },

  // ───────────────────────── Phase 6: Reporting & Debrief ─────────────────────────
  {
    id: "VAPT-6",
    idx: 6,
    title: "Reporting & Debrief",
    brief: "The report IS the product. Classify findings, map remediations, and write an executive summary that drives change.",
    xp: 120,
    scenario: [
      {
        name: "Your findings register (draft)",
        body: `F-01  No MFA on legacy VPN contractor profile; reused breach-dumped password accepted (initial access)
F-02  SQL injection in staging orders/search API (data exposure of 14,987 rows + config/credential harvest)
F-03  MS-GPP password in SYSVOL (decrypted 2021 local-admin credential)
F-04  Hardcoded service credentials in scripts/configs (svc_backup, svc_staging, SFTP)
F-05  SMB signing not required (FILE01 + public backup host) — NTLM relay exposure
F-06  Staging admin surface & backup directory exposed via robots.txt paths on production IP
F-07  Legacy 2022 VPN firmware (KEV-listed chain, not exploited this engagement — out of window)
F-08  KRBTGT password age 5+ years (compliance gap)`,
      },
      {
        name: "Executive draft options (pick the opener)",
        body: `Option A: "During the engagement we identified 8 vulnerabilities, including 1 critical, 3 high, 3 medium and 1 low finding, as detailed in Appendix C."
Option B: "A three-dollar credential from a criminal breach database gave us access to Vantage's internal network because one class of VPN accounts requires no second factor. From there, weaknesses in staging and credential hygiene let a simulated attacker reach backup infrastructure and near-domain control within four business days — without triggering a single alert. The fixes are cheap, and none require new technology."
Option C: "The security posture of Vantage Logistics fails industry best practice in multiple areas per NIST guidance..."`,
      },
    ],
    questions: [
      {
        id: "VAPT-6-Q1",
        prompt: "Assign severities: match each finding to its professional severity rating. (select the correct set)",
        type: "mcq",
        options: [
          "F-01 Critical (systemic initial access); F-02 High; F-03 High; F-04 High; F-05 Medium; F-06 Medium; F-07 High (risk-rated, unexploited); F-08 Low",
          "All web findings Critical; all infrastructure findings Medium",
          "F-01 Medium (no data lost); everything else Low-Medium since no ransomware was deployed",
          "Severity cannot be assigned without CVSS scores from a scanner",
        ],
      },
      {
        id: "VAPT-6-Q2",
        prompt: "Which remediation PAIR maps correctly to the root causes of F-01? (select 2)",
        type: "multi",
        options: [
          "Enforce phishing-resistant MFA on 100% of remote-access profiles — no legacy exceptions",
          "Screen all account passwords against breach corpora continuously and force resets on hits",
          "Buy a new VPN appliance from a different vendor",
          "Move the VPN to a non-standard port to avoid scanners",
          "Patch the staging server's CMS to its latest version",
        ],
      },
      {
        id: "VAPT-6-Q3",
        prompt: "Which executive-summary opener drives the most organizational change?",
        type: "mcq",
        options: [
          "Option A — precise counts signal rigor and auditability",
          "Option B — it opens with the business consequence ($3 credential → internal network → near-domain control, no alerts), names the systemic root cause, and closes with hope: fixes are cheap and procedural",
          "Option C — framework citations establish authority and compliance context",
          "Any of the three — openers are stylistic",
        ],
      },
    ],
    answers: [
      {
        id: "VAPT-6-Q1",
        correct: 0,
        explain:
          "F-01 Critical: it was THE initial-access vector, and it's systemic (an entire profile class). F-02/03/04 High: each escalates or spreads access materially (data exposure + credential harvest; local-admin decryption; estate-wide credential reuse). F-05/06 Medium: enablers requiring other conditions. F-07 High despite no exploitation: KEV-listed chain with public PoC on the perimeter — risk rating reflects reachability and weaponization, not whether this engagement used it. F-08 Low: hygiene/compliance. Severity = business impact × likelihood, documented with evidence.",
      },
      {
        id: "VAPT-6-Q2",
        correct: [0, 1],
        explain:
          "F-01 has two root causes: the missing second factor (MFA) AND the reused breach password that made the first factor worthless. Both fixes are procedural and cheap — the highest-ROI remediation in the entire report (compare: Colonial Pipeline, Change Healthcare, Snowflake campaign — all in the Intel Center). Vendor swaps and port-hiding are security theater; CMS patching addresses F-02's container, not F-01.",
      },
      {
        id: "VAPT-6-Q3",
        correct: 1,
        explain:
          "Executives fund consequences, not counts. Option B leads with a narrative any CFO understands (a $3 credential bought the kingdom, silently), localizes blame in process (not people), and lands the most important word in remediation: cheap. Option A buries impact in Appendix language; Option C reads like an audit finding — accurate but inert. The best reports read like the Intel Center case files: attack-path narrative first, register second.",
      },
    ],
  },
];
