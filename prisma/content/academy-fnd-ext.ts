import type { CourseSeed } from "./types";

/** Foundation-direction expansion: Windows internals, cryptography, IAM, the operator toolbelt. */

export const FND_105: CourseSeed = {
  slug: "FND-105",
  code: "FND-105",
  title: "Windows Internals & OS Security",
  level: "medium",
  summary:
    "The other 70% of the world's endpoints. Access tokens, the registry hive map, the security event stream, and the hardening controls that actually change attacker math.",
  hours: 5,
  lessons: [
    {
      id: "FND-105-L1",
      idx: 1,
      title: "Processes, Tokens & Access Checks",
      brief: "Dissect an access token and derive a well-known RID.",
      theory: [
        {
          type: "p",
          text: "Windows splits the world into **user mode** (your processes, sandboxed) and **kernel mode** (the executive, where the **Security Reference Monitor** lives). Every access-check decision — can this process open that file, that registry key, that process — is answered by the SRM, which compares the caller's **access token** against the object's **security descriptor**.",
        },
        {
          type: "p",
          text: "The access token is the process's passport: it carries the user **SID**, the group SIDs, the list of **privileges** (like SeDebugPrivilege, which can bypass the SRM's normal ownership checks), and the **integrity level**. Integrity levels run Low → Medium → High → System, and a Medium process cannot write into a High process's objects — that is what makes UAC's split-token model work.",
        },
        {
          type: "table",
          head: ["Well-known SID", "Who it is"],
          rows: [
            ["S-1-5-18", "LOCAL_SYSTEM — services and LSASS run here"],
            ["S-1-5-19", "LOCAL_SERVICE"],
            ["S-1-5-20", "NETWORK_SERVICE"],
            ["S-1-5-32-544", "BUILTIN\\Administrators"],
            ["S-1-5-32-545", "BUILTIN\\Users"],
            ["S-1-5-32-548", "Account Operators"],
          ],
        },
        {
          type: "p",
          text: "SIDs are structured: `S-1-5-32-**544**` reads as authority 5 (NT), sub-authority 32 (builtin), and a final **RID** that identifies the group. Machine-local accounts get a RID appended to the machine SID, starting at 1000 — so the second account created on a box usually ends in **-1001**.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Why operators memorize RIDs",
          text: "Token dumps, psexec output, SACLs and BloodHound paths all show SIDs. Reading RID-544 vs RID-545 at a glance tells you whether a token is administrative — before you ever run a command.",
        },
      ],
      task: {
        prompt:
          "A captured token dump lists membership SIDs including S-1-5-32-545 (the standard Users group) and S-1-5-32-551 (Backup Operators), but the dump is truncated before the builtin administrators group. Using the SID structure taught above, what is the RID of the BUILTIN\\Administrators group?",
        format: "The bare RID (a number).",
        example: "if it were the Users group you would submit 545",
      },
      answer: {
        type: "input",
        accepted: ["544"],
        explain:
          "Builtin groups live under S-1-5-32-, and the Administrators group is RID 544 — which is why a token containing S-1-5-32-544 is an administrative token. The Users group (545) and Backup Operators (551) in the dump are distractors.",
      },
      hints: [
        "Builtin builtin groups share the prefix S-1-5-32- and differ only in the final number.",
        "The administrators group is the first builtin group defined — it precedes the Users group's RID by exactly one.",
        "Take the Users group RID from the dump and subtract one.",
      ],
      guidewalk: [
        "Confirm from the SID table that builtin groups share the S-1-5-32- prefix.",
        "Find the Users group's RID in the dump (545).",
        "Administrators is defined immediately before Users in the builtin ordering — subtract 1.",
      ],
      xp: 100,
      minutes: 25,
    },
    {
      id: "FND-105-L2",
      idx: 2,
      title: "The Registry, Services & the Persistence Map",
      brief: "Map hives to files and persistence keys to detection points.",
      theory: [
        {
          type: "p",
          text: "The **registry** is Windows' hierarchical config database. Five hive roots matter to security people: HKLM\\SAM (local account secrets), HKLM\\SECURITY (domain cache secrets), HKLM\\SOFTWARE (installed software state), HKLM\\SYSTEM (services, drivers, boot state), and HKCU (the per-user hive). Each on-disk hive is a single file you can parse offline with tools like `reg.exe save` or Parse-Sql... or a forensic registry viewer.",
        },
        {
          type: "table",
          head: ["Hive root", "Backing file (C:\\Windows\\System32\\config\\)", "Security relevance"],
          rows: [
            ["HKLM\\SAM", "SAM", "Local account names and password verifier hashes"],
            ["HKLM\\SECURITY", "SECURITY", "Domain cached credentials (MSCACHE)"],
            ["HKLM\\SYSTEM", "SYSTEM", "Services, drivers, boot-time config"],
            ["HKLM\\SOFTWARE", "SOFTWARE", "Installed software, run-once entries"],
            ["HKCU", "NTUSER.DAT (in profile)", "Per-user Run keys, shell state"],
          ],
        },
        {
          type: "p",
          text: "The classic **persistence surfaces** every responder sweeps: `HKCU\\...\\Run` and `HKLM\\...\\Run` autostart entries, `RunOnce`, services under `HKLM\\SYSTEM\\CurrentControlSet\\Services`, scheduled tasks, WMI event subscriptions, and image hijack keys like `Debugger` on common binaries.",
        },
        {
          type: "callout",
          tone: "opsec",
          title: "Persistence is bilateral evidence",
          text: "Every autostart mechanism an attacker writes is a forensic artifact a defender can sweep. Choosing a persistence mechanism IS choosing what the blue team's hunt query will find three days later.",
        },
      ],
      task: {
        prompt:
          "During an offline engagement review you mount a disk image and load the five config hive files. Which backing file — the one holding local account names and their password verifiers — would you parse to audit local credential state?",
        format: "The bare file name (no path).",
        example: "if it were the services hive you would submit SYSTEM",
      },
      answer: {
        type: "input",
        accepted: ["sam"],
        explain:
          "Local account verifiers live in the SAM hive, backed by the file named the same way. Historically its secrets (the LM/NT verifier blobs) were exactly what tools lifted for offline cracking — which is why modern guidance rotates them with LAPS and disables the guest/local gaps.",
      },
      hints: [
        "The hive root and its backing file share an identical three-letter name, which doubles as the acronym for the accounts database itself.",
        "It is the hive whose security relevance column reads 'local account names and password verifier hashes'.",
        "Three letters, and it is not SECURITY — that one holds the domain cached-credential material.",
      ],
      guidewalk: [
        "Recall the hive table: which root holds local account state.",
        "Read across to its backing file column.",
        "Submit the file name without the path.",
      ],
      xp: 100,
      minutes: 25,
    },
    {
      id: "FND-105-L3",
      idx: 3,
      title: "Windows Logging: The Detection Backbone",
      brief: "Read the security event stream like a responder.",
      theory: [
        {
          type: "p",
          text: "Windows security telemetry is the raw material of both detection engineering and incident reconstruction. The Security event log plus Sysmon and PowerShell operational logs give you process lineage, authentication history and account changes — but only if the right audit policy is enabled (process creation auditing must be switched on, or 4688 simply never appears).",
        },
        {
          type: "table",
          head: ["Event ID", "Meaning"],
          rows: [
            ["4624 / 4625", "Successful / failed logon"],
            ["4688", "Process creation (with command line if configured)"],
            ["4720 / 4726", "User account created / deleted"],
            ["4728", "Member added to a security group"],
            ["7045", "A new service was installed"],
            ["1102", "The audit log was cleared"],
            ["4104 (PowerShell)", "Script block logging fired"],
          ],
        },
        {
          type: "p",
          text: "The responder's reading order is lineage-first: for each 4688, check the parent process. `winword.exe` spawning `powershell.exe` is a macro-infection story; `outlook.exe` spawning `cmd.exe` is a phishing story; a service host spawning your beacon is a service-install persistence story.",
        },
        {
          type: "callout",
          tone: "info",
          title: "1102 is a confession",
          text: "An attacker clearing the audit log rarely removes their own earlier events from elsewhere — 1102 itself plus EDR heartbeats become evidence that someone knew they were leaving tracks.",
        },
      ],
      task: {
        prompt:
          "A night-shift alert queue shows: failed logons against a helpdesk account, then a successful logon, then a process `powershell.exe -enc <blob>`, then an entry recording that a new service named 'updsvc' was installed. Which standard Security-log Event ID marks that service installation so you can anchor the timeline on it?",
        format: "The bare Event ID number.",
        example: "for the logon success event you would submit 4624",
      },
      answer: {
        type: "input",
        accepted: ["7045"],
        explain:
          "7045 (a new service was installed) is the canonical service-based persistence marker — fired by the Service Control Manager. Paired with the preceding 4624 and 4688 chain it documents: logon → execution → persistence, in order.",
      },
      hints: [
        "The service-install event lives in the Security log and is a four-digit code in the 7000 range of System/Security service events.",
        "It is the ID whose table row reads 'a new service was installed'.",
        "It ends in 45 — the last two digits of the row you want.",
      ],
      guidewalk: [
        "Scan the event table for the row about new service installation.",
        "Confirm the ID is logged when the Service Control Manager registers the service.",
        "Submit that four-digit number.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "FND-105-L4",
      idx: 4,
      title: "Capstone: Harden the Standard Build",
      brief: "Match hardening controls to the attacks they break.",
      theory: [
        {
          type: "p",
          text: "Hardening is where defense changes attacker economics. A default build has one shared local-admin password across 500 laptops; one leaked hash equals 500 boxes. Each control below exists because a specific attack class used to work cheaply.",
        },
        {
          type: "table",
          head: ["Control", "Attack it breaks"],
          rows: [
            ["LAPS / Windows LAPS", "Shared local-admin credential spray across the fleet"],
            ["Credential Guard + LSASS RunAsPPL", "Mimikatz-style LSASS credential dumping"],
            ["AppLocker / WDAC application control", "Unapproved binaries and macro-dropped payloads"],
            ["BitLocker + TPM", "Offline disk attacks and stolen-drive imaging"],
            ["RDP NLA + disabled legacy SMB", "CredSSP relay and eternal-family exploits"],
            ["Audit policy + Sysmon", "Invisible beaconing and quiet persistence"],
          ],
        },
        {
          type: "p",
          text: "The correct order for a hardening program: inventory → credential hygiene (LAPS first, it is cheap and high-yield) → application control (hard politically, highest payoff) → telemetry. Skipping inventory means you harden the machines you know about, which is precisely not where attackers go.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Hardening vs breakage",
          text: "Application control that blocks the finance team's legacy add-in gets rolled back within a week and takes the whole policy's credibility with it. Stage enforcement as audit-mode first, then enforce.",
        },
      ],
      task: {
        prompt:
          "An assessment finds that every workstation shares one local Administrator password, and the client wants the cheapest control that kills that specific shared-credential blast radius — rotating the local admin password independently on each machine. Which Microsoft feature is the direct answer?",
        format: "The feature name (the well-known acronym is fine).",
        example: "if the answer were Credential Guard you would submit Credential Guard",
      },
      answer: {
        type: "input",
        accepted: ["laps"],
        explain:
          "LAPS (now native Windows LAPS) stores a unique, rotated local-admin password per machine — managed by Group Policy or Intune and readable only by authorized groups. One leaked local-admin verifier no longer unlocks the fleet.",
      },
      hints: [
        "It is the four-letter acronym for Local Admin Password Solution-style tooling — the row that says 'shared local-admin credential spray'.",
        "The feature rotates each machine's local administrator password independently; the classic version needed the AD client-side extension, the modern one is built into Windows.",
        "The acronym expands to Local Administrator Password Solution.",
      ],
      guidewalk: [
        "Find the table row whose attack is the shared local-admin credential spray.",
        "Read the control in that row.",
        "Submit the acronym.",
      ],
      xp: 120,
      minutes: 30,
    },
  ],
  assessment: {
    title: "FND-105 Certification Check",
    questions: [
      { q: "Which component performs Windows access checks?", options: ["The Security Reference Monitor in kernel mode", "The registry", "winlogon.exe", "The Local Security Authority shell (lsass.exe UI)"] },
      { q: "What does an elevated (UAC-approved) Administrator process run at?", options: ["Low integrity", "Medium integrity", "High integrity", "System integrity"] },
      { q: "HKLM\\SYSTEM\\CurrentControlSet\\Services is a classic…", options: ["network config store", "persistence and driver/service config store", "user profile store", "credential cache"] },
      { q: "Which event ID indicates the audit log was cleared?", options: ["1102", "4624", "4720", "7045"] },
      { q: "Which control is aimed at credential dumping from LSASS?", options: ["BitLocker", "Credential Guard + LSASS RunAsPPL", "LAPS", "RDP NLA"] },
    ],
    answers: [
      { idx: 0, why: "The SRM in kernel mode is the single decision point comparing tokens to security descriptors." },
      { idx: 2, why: "UAC's filtered token runs at Medium; the full elevated token runs at High." },
      { idx: 1, why: "Services (and drivers) are registered under CurrentControlSet\\Services — a classic persistence surface and attack path node." },
      { idx: 0, why: "1102 — and it is itself an indicator that someone knew they were leaving tracks." },
      { idx: 1, why: "Credential Guard virtualizes LSASS secrets; RunAsPPL blocks non-protected process access to LSASS." },
    ],
    passScore: 4,
    xp: 150,
  },
};

export const FND_106: CourseSeed = {
  slug: "FND-106",
  code: "FND-106",
  title: "Applied Cryptography for Operators",
  level: "medium",
  summary:
    "Encoding is not encryption. Block modes, IV discipline, PKI trust chains, TLS 1.3, and the password-hash math that decides whether your dump is crackable.",
  hours: 4,
  lessons: [
    {
      id: "FND-106-L1",
      idx: 1,
      title: "Encoding vs Encryption vs Hashing",
      brief: "Classify primitives by key and reversibility, then decode one.",
      theory: [
        {
          type: "p",
          text: "Three different properties that get conflated daily. **Encoding** transforms data with a public, keyless scheme — anyone can reverse it. **Encryption** transforms data such that reversal requires a key. **Hashing** is a one-way compression to a fixed digest: there is no reversal at all, only verification.",
        },
        {
          type: "table",
          head: ["Primitive", "Key?", "Reversible?", "Classic misuse"],
          rows: [
            ["Base64 / hex", "No", "By anyone", "Believing obfuscation = protection"],
            ["AES (symmetric)", "Yes — shared", "With the key", "Hardcoded keys in firmware"],
            ["RSA / EC (asymmetric)", "Yes — keypair", "With private key", "Encrypting large blobs directly"],
            ["SHA-256", "No", "No", "Storing raw digests of passwords"],
            ["bcrypt / Argon2id", "No (work factor)", "No", "— that's the point"],
          ],
        },
        {
          type: "p",
          text: "The operational tell: if you possess the transformation and no secret, and you can still get the original back, it was encoding. `QmFzZTY0` on a billboard is not a secret; it is a spoiler.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Client-side 'encryption'",
          text: "JavaScript that base64s a value before POSTing it has changed nothing about who can read it. Base64 in a web app is a decoding opportunity, not a control.",
        },
      ],
      task: {
        prompt:
          "A web app's 'protected' token field carries the value QmFzZTY0IGlzIG5vdCBlbmNyeXB0aW9u — and nothing else. Decode it and submit the exact decoded sentence as your verdict on the scheme.",
        format: "The decoded sentence, verbatim.",
        example: "if the value had encoded the words attack at dawn you would submit: attack at dawn",
      },
      answer: {
        type: "input",
        accepted: ["base64 is not encryption"],
        explain:
          "Decoding QmFzZTY0IGlzIG5vdCBlbmNyeXB0aW9u yields exactly that sentence — a statement that is also the point of the exercise: keyless, public transformations protect nothing.",
      },
      hints: [
        "The value is base64 — decode it with any decoder, no key involved.",
        "The decoded result is a four-word statement about the primitive you just used to read it.",
        "It states what the encoding scheme is not — four words, and the final one is 'encryption'.",
      ],
      guidewalk: [
        "Recognize the string as base64 from its alphabet.",
        "Decode it (base64 -d, atob, whatever is at hand).",
        "Type the decoded sentence exactly.",
      ],
      xp: 90,
      minutes: 20,
    },
    {
      id: "FND-106-L2",
      idx: 2,
      title: "Symmetric Modes & IV Discipline",
      brief: "Pick block-cipher modes by security property.",
      theory: [
        {
          type: "p",
          text: "A block cipher encrypts fixed-size blocks; **modes of operation** turn that into a cipher for real data. The mode choice is a security decision, not a detail: identical plaintext blocks under ECB encrypt to identical ciphertext — the famous ECB penguin — leaking structure without revealing a single byte.",
        },
        {
          type: "table",
          head: ["Mode", "Property", "Operational rule"],
          rows: [
            ["ECB", "Deterministic per block", "Never for data with structure"],
            ["CBC", "Chained, needs random IV", "IV must be unpredictable, never reused"],
            ["CTR", "Turns block cipher into stream", "Nonce MUST be unique per key"],
            ["GCM", "CTR + authentication tag (AEAD)", "Nonce reuse is catastrophic: leaks key material"],
          ],
        },
        {
          type: "p",
          text: "Nonce/IV reuse is the recurring production disaster: with CTR, two messages under the same nonce XOR to reveal `m1 ⊕ m2`; with GCM, reuse can leak the authentication key itself. The fix is architectural — a counter or random per-message nonce, never an incrementing timestamp at millisecond precision in a busy fleet.",
        },
        {
          type: "callout",
          tone: "opsec",
          title: "AEAD is the default answer",
          text: "If a design needs confidentiality AND tamper detection in one primitive, it needs an authenticated mode — encryption alone lets an attacker flip ciphertext bits and watch what breaks.",
        },
      ],
      task: {
        prompt:
          "A service owner asks for symmetric encryption that also detects tampering with an authentication tag, in one primitive. Which mode from this lesson's table is the correct recommendation?",
        format: "The mode acronym.",
        example: "if it were the chained mode you would submit CBC",
      },
      answer: {
        type: "input",
        accepted: ["gcm"],
        explain:
          "GCM (Galois/Counter Mode) is an AEAD construction: CTR-mode confidentiality plus an authentication tag over ciphertext and any associated data. Tampering breaks the tag check before decryption output is trusted.",
      },
      hints: [
        "The property being asked for is authenticated encryption — AEAD.",
        "Look at the table row whose property column mentions an authentication tag.",
        "The acronym is three letters and it is the one paired with 'CTR + authentication tag'.",
      ],
      guidewalk: [
        "Identify the requirement: confidentiality plus tamper detection in one primitive.",
        "Find the table row tagged AEAD.",
        "Submit its acronym.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "FND-106-L3",
      idx: 3,
      title: "Public Keys, PKI & the TLS 1.3 Handshake",
      brief: "Walk a certificate chain and name the modern handshake win.",
      theory: [
        {
          type: "p",
          text: "Asymmetric crypto splits keys: a **public key** encrypts or verifies, a **private key** decrypts or signs. The hard part is knowing a public key belongs to whom — that is what **PKI** solves: a certificate binds a key to a name (the SAN entries), signed by an issuer, and a chain of issuers terminates at a root you already trust.",
        },
        {
          type: "table",
          head: ["Chain check", "What it proves", "Failure you see"],
          rows: [
            ["Signature validity", "The issuer really signed this cert", "Verification error: certificate signature"],
            ["SAN match", "The cert is for the host you reached", "hostname mismatch"],
            ["Validity window", "Not expired", "certificate has expired"],
            ["Chain to trusted root", "Issuer lineage ends in a trust anchor", "unable to get local issuer"],
            ["Revocation (OCSP/CRL)", "Not withdrawn", "revoked"],
          ],
        },
        {
          type: "p",
          text: "**TLS 1.3** cleaned house: a 1-RTT handshake, mandatory forward secrecy via ephemeral key exchange, and removal of the legacy RSA key-exchange mode (where a stolen server private key retroactively decrypts every captured session). TLS 1.3 means every session's secrets are ephemeral even if the long-term key leaks later.",
        },
        {
          type: "callout",
          tone: "info",
          title: "On-path attackers love self-signed",
          text: "Training your staff to click through certificate warnings is a downgrade attack on your whole organization — the warning IS the MITM detector.",
        },
      ],
      task: {
        prompt:
          "The client's capture shows years of recorded TLS traffic to their server. They ask which protocol generation guarantees that a future leak of the server's long-term private key will NOT decrypt those recorded sessions — the one that removed RSA key exchange and made ephemeral forward secrecy mandatory. Name it by version.",
        format: "The version number alone.",
        example: "if it were the previous generation you would submit 1.2",
      },
      answer: {
        type: "input",
        accepted: ["1.3", "tls 1.3"],
        explain:
          "TLS 1.3 removed static RSA key exchange entirely; every handshake uses ephemeral (EC)DHE, so captured traffic stays sealed even after the server's long-term key is compromised — the definition of forward secrecy.",
      },
      hints: [
        "Look for the protocol version described as removing legacy key exchange and mandating forward secrecy.",
        "The version that came after the one widely deployed in the 2010s.",
        "It is the version whose handshake is a single round trip — a number just above twelve.",
      ],
      guidewalk: [
        "Locate the paragraph on the modern TLS generation.",
        "Note the property: RSA key exchange removed, forward secrecy mandatory.",
        "Submit that version number.",
      ],
      xp: 100,
      minutes: 25,
    },
    {
      id: "FND-106-L4",
      idx: 4,
      title: "Capstone: Password Hashing & KDF Parameters",
      brief: "Read a real hash's parameters and compute memory budgets.",
      theory: [
        {
          type: "p",
          text: "Password storage is engineering against offline attack: hashes must be **slow on purpose**, salted per-user, and ideally **memory-hard** so GPUs and ASICs don't get a 1000× advantage. Raw SHA-256 over passwords is a crack-me-please; Argon2id won the Password Hashing Competition for exactly this niche.",
        },
        {
          type: "table",
          head: ["Verifier", "Anatomy", "Tuning knob"],
          rows: [
            ["bcrypt ($2b$)", "$2b$<cost>$<22-char salt><31-char digest>", "cost exponent: 2^cost rounds"],
            ["Argon2id", "t= iterations, m= memory KiB, p= lanes", "memory first, then time"],
            ["scrypt", "N, r, p parameters", "memory via N"],
            ["PBKDF2", "iterations with HMAC", "iterations only — GPU-friendly, avoid"],
          ],
        },
        {
          type: "p",
          text: "Reading parameters is a daily skill: `$2b$12$` means cost 12 → 2^12 = 4096 bcrypt rounds. For Argon2id profiles, OWASP's floor guidance is 19 MiB for interactive logins and 64+ MiB for high-value secrets, with t=2-3 and p=1-4.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Units bite",
          text: "Argon2's m parameter is in KiB. A profile 'm=65536' is 64 MiB — the same profile written 'm=64' by a confused integrator is 512 bytes and cracks at network speed.",
        },
      ],
      task: {
        prompt:
          "Reviewing a deployment's Argon2id profile you read: t=3, p=4, and memory set to 64 MiB. The configuration interface, however, wants the m parameter expressed in KiB. What value must go into the m field?",
        format: "The bare integer (KiB).",
        example: "if the profile said 128 MiB you would submit 131072",
      },
      answer: {
        type: "input",
        accepted: ["65536"],
        explain:
          "64 MiB × 1024 KiB per MiB = 65536 KiB. Writing 64 into the m field would silently make the verifier 1024× cheaper in memory than the design — exactly the unit-conversion bug class this capstone exists to drill.",
      },
      hints: [
        "Convert mebibytes to kibibytes — the factor between them is 1024.",
        "64 × 1024 is the arithmetic you need.",
        "Compute the product; it is a power of two just above sixty-five thousand.",
      ],
      guidewalk: [
        "Recall 1 MiB = 1024 KiB.",
        "Multiply the profile's memory setting by that factor.",
        "Submit the resulting integer.",
      ],
      xp: 120,
      minutes: 30,
    },
  ],
  assessment: {
    title: "FND-106 Certification Check",
    questions: [
      { q: "Base64 is best classified as…", options: ["symmetric encryption", "an encoding", "a hash", "a signature scheme"] },
      { q: "Why is ECB unsafe for structured data?", options: ["It is too slow", "Identical plaintext blocks encrypt to identical ciphertext blocks", "It requires an IV", "It only handles ASCII"] },
      { q: "Reusing a nonce in CTR/GCM leads to…", options: ["nothing serious", "keystream reuse / key material leakage", "slower encryption", "larger ciphertext"] },
      { q: "Which change is characteristic of the modern TLS generation?", options: ["RSA key exchange everywhere", "Mandatory forward secrecy, RSA key exchange removed", "3-RTT handshake", "CRL-only revocation"] },
      { q: "Which verifier is memory-hard by design?", options: ["SHA-256", "Argon2id", "PBKDF2", "MD5"] },
    ],
    answers: [
      { idx: 1, why: "Base64 is keyless and trivially reversible — an encoding." },
      { idx: 1, why: "Deterministic per-block mapping leaks structure (the ECB penguin)." },
      { idx: 1, why: "Nonce reuse XORs two keystreams together; with GCM it can leak the auth key." },
      { idx: 1, why: "TLS 1.3 mandates ephemeral key exchange — forward secrecy." },
      { idx: 1, why: "Argon2id forces a memory cost, blunting GPU farms." },
    ],
    passScore: 4,
    xp: 150,
  },
};

export const FND_107: CourseSeed = {
  slug: "FND-107",
  code: "FND-107",
  title: "Identity & Access Management Attacks",
  level: "medium",
  summary:
    "Passwords stored right, MFA that actually resists phishing, OAuth/OIDC grant flows and their abuse classes, and enterprise SSO tokens — the identity attack surface end to end.",
  hours: 4,
  lessons: [
    {
      id: "FND-107-L1",
      idx: 1,
      title: "The AAA Stack & Password Storage",
      brief: "Separate authentication from authorization and store secrets right.",
      theory: [
        {
          type: "p",
          text: "**Authentication** proves who you are; **authorization** decides what that identity may do; **accounting/audit** records what it did. Conflating them is how broken access control is born: the login can be perfect while the object-level check is missing (that gap is IDOR, covered in WEB-403).",
        },
        {
          type: "p",
          text: "Modern password storage follows NIST SP 800-63B: store a **salted, memory-hard verifier** (Argon2id/bcrypt/scrypt), never plaintext, never raw fast hashes, throttle verification attempts, and screen against breached lists at creation. Salts are per-user random values stored alongside the verifier.",
        },
        {
          type: "table",
          head: ["Storage choice", "Offline-attack cost"],
          rows: [
            ["Plaintext", "Zero — read it"],
            ["Fast hash, unsalted", "One rainbow table covers all users"],
            ["Fast hash, salted", "GPU farm per user at billions/sec"],
            ["Memory-hard, salted, tuned", "Per-user cost times intentional slowness"],
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "What the salt buys",
          text: "Salting does not make one hash harder to brute-force — it makes precomputed tables (rainbow tables) and shared work across millions of users impossible, forcing per-user effort.",
        },
      ],
      task: {
        prompt:
          "The database team proposes unsalted fast hashes 'because salting slows lookups.' Name the specific precomputed-table attack that per-user random salts neutralize.",
        format: "The attack name (two words).",
        example: "if the answer were credential stuffing you would submit credential stuffing",
      },
      answer: {
        type: "input",
        accepted: ["rainbow table", "rainbow tables"],
        explain:
          "Precomputed rainbow tables map huge password dictionaries to hashes once; against an unsalted dump, one table cracks every account. Per-user random salts make the precomputation worthless — each user needs a fresh run.",
      },
      hints: [
        "The attack precomputes massive hash→password tables and trades storage for speed.",
        "It is named after a colorful arc-shaped data structure.",
        "Two words, the second being the plural noun for a precomputed lookup structure.",
      ],
      guidewalk: [
        "Identify what precomputed tables attack: unsalted fast-hash dumps.",
        "Recall their name from the lesson's callout.",
        "Submit the two-word name.",
      ],
      xp: 100,
      minutes: 20,
    },
    {
      id: "FND-107-L2",
      idx: 2,
      title: "MFA: Factors, Fatigue & Bypasses",
      brief: "Grade factors by phishing resistance.",
      theory: [
        {
          type: "p",
          text: "Factors come in three kinds: **knowledge** (password, PIN), **possession** (phone, token, smart card), **inherence** (fingerprint, face). Two codes texted to your phone are one factor worn twice; password + push approval is two factors. The interesting question is no longer *how many* factors but **which** possession factor — because attackers proxy the bad ones.",
        },
        {
          type: "table",
          head: ["Factor", "Phishing-resistant?", "Failure mode"],
          rows: [
            ["SMS OTP", "No", "SIM swap, SS7 relay, forwarding"],
            ["TOTP app", "No", "Real-time relay proxies (Evilginx-class) harvest the code"],
            ["Push approval", "No", "Fatigue bombing at 2 a.m. until someone taps Approve"],
            ["WebAuthn / FIDO2 keys", "Yes — origin-bound", "Nothing practical today"],
          ],
        },
        {
          type: "p",
          text: "The 2022 Uber breach is the canonical push-fatigue story: repeated MFA prompts until an exhausted contractor approved. Mitigations on the blue side: number-matching, rate limits, 'deny + report' flows; on the red side: MFA fatigue is now a standard, reliable initial-access technique.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "Relay proxies kill OTP",
          text: "A reverse-proxy phishing kit presents the real login page; the victim types the live OTP and the proxy uses it within its validity window. Only origin-bound challenge-response (WebAuthn) survives by construction.",
        },
      ],
      task: {
        prompt:
          "A CISO wants to eliminate reverse-proxy phishing kits that harvest OTPs in real time. Which possession technology, bound to the genuine origin by design, is the industry answer?",
        format: "The standard name or its common alternate (one word each).",
        example: "if the answer were TOTP you would submit totp",
      },
      answer: {
        type: "input",
        accepted: ["webauthn", "fido2", "passkeys", "passkey"],
        explain:
          "WebAuthn (FIDO2, exposed as passkeys) signs an origin-bound challenge with a hardware-held key: a proxy on a lookalike domain cannot produce a valid assertion for the real origin, so relay harvesting fails by construction.",
      },
      hints: [
        "Look for the table row whose phishing-resistant column says 'origin-bound'.",
        "The standard's API name concatenates 'Web' and 'Authn'; its device-side alias starts with FIDO.",
        "Consumer branding for the same primitive is a single word beginning with 'pass'.",
      ],
      guidewalk: [
        "Re-read the factor table's phishing-resistance column.",
        "Pick the origin-bound challenge-response primitive.",
        "Submit its name (any accepted alias).",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "FND-107-L3",
      idx: 3,
      title: "OAuth 2.0 & OIDC Without the Tears",
      brief: "Pick grant flows and spot their abuse classes.",
      theory: [
        {
          type: "p",
          text: "OAuth 2.0 is **delegation**, not authentication: the resource owner grants a client scoped access to an API. OIDC layers identity on top (the id_token). The single most-abused surface is the **redirect URI**: strict exact-match validation and the per-state CSRF token are the difference between a login and a token theft.",
        },
        {
          type: "table",
          head: ["Grant", "Built for", "Abuse class when misused"],
          rows: [
            ["Authorization code + PKCE", "Public/mobile clients", "Code interception without PKCE"],
            ["Client credentials", "Service-to-service", "Leaked client secret in a frontend bundle"],
            ["Device code", "Constrained devices/TVs", "Device-code phishing on unwilling users"],
            ["Implicit (deprecated)", "Legacy browsers", "Tokens in URLs and browser history"],
          ],
        },
        {
          type: "p",
          text: "PKCE ties the code exchange to a verifier only the legitimate client knows, so an intercepted authorization code is unusable. Tokens in browser localStorage are one XSS away from exfiltration; the modern guidance is httpOnly cookies or a backend-for-frontend pattern.",
        },
        {
          type: "callout",
          tone: "opsec",
          title: "Read the scope honestly",
          text: "A 'read-only profile' scope granted to a sketchy client is a data pipeline you authorized. Reviewing OAuth consents is a privacy control, not paranoia.",
        },
      ],
      task: {
        prompt:
          "A mobile app must sign users in via an external IdP. The app cannot hold a client secret safely. Which grant type — the one that adds the proof-of-possession extension exactly for unsecret-holding clients — should the integration use?",
        format: "The grant name (two words).",
        example: "if the grant were the service flow you would submit client credentials",
      },
      answer: {
        type: "input",
        accepted: ["authorization code", "auth code"],
        explain:
          "The authorization-code grant plus PKCE is the mandated pattern for public clients: no secret to leak, and the code-verifier binding defeats interception of the code itself.",
      },
      hints: [
        "Find the grant whose table row mentions an extension for clients that cannot keep secrets.",
        "It is the flow where the user is redirected to the IdP and returns with a one-time code, which the app then exchanges.",
        "Two words; the first word is what the user is redirected to obtain — think 'authorization'.",
      ],
      guidewalk: [
        "Locate the public-client row in the grant table.",
        "Note the grant paired with the code-verifier extension (PKCE).",
        "Submit the grant's two-word name.",
      ],
      xp: 110,
      minutes: 25,
    },
    {
      id: "FND-107-L4",
      idx: 4,
      title: "Capstone: SAML, Federation & Token Abuse",
      brief: "Walk an assertion and find where identity actually lives.",
      theory: [
        {
          type: "p",
          text: "Enterprise SSO speaks **SAML**: the Identity Provider issues a signed XML **assertion**, the Service Provider consumes it and logs the user in. The assertion's subject element is where the authenticated identity is carried; everything else — attributes, conditions, signature — is context and proof.",
        },
        {
          type: "table",
          head: ["Assertion element", "Role"],
          rows: [
            ["Subject / NameID", "The authenticated identity string"],
            ["AttributeStatement", "Group memberships, entitlements"],
            ["Conditions", "Validity window, audience restriction"],
            ["Signature", "Integrity of the signed statement"],
          ],
        },
        {
          type: "p",
          text: "Two canonical attack classes: **XML signature wrapping** (duplicate the signed object, move the signature so the parser validates one node and reads another) and **assertion replay** when the SP trusts an assertion outside its NotOnOrAfter window or audience. Certificate hygiene on the IdP signing key is therefore Tier-0: forging assertions with a leaked signing key is the 'Golden SAML' scenario.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Clock skew is a security parameter",
          text: "Every federation outage or replay window is a timezone bug with consequences. Skew defaults are minutes, and that is the replay boundary.",
        },
      ],
      task: {
        prompt:
          "You are reviewing a SAML trace for a suspected forgery and must confirm where the authenticated user identity is actually expressed. Give the standard name of the element that carries it.",
        format: "The element name (as one word).",
        example: "if the element were the attribute block you would submit AttributeStatement",
      },
      answer: {
        type: "input",
        accepted: ["nameid"],
        explain:
          "The Subject's NameID is the identity string the SP consumes (email, persistent ID...). Signature-wrapping attacks work precisely because parsers read the NameID from a node the signature didn't cover — anchoring on it is step one of every SAML review.",
      },
      hints: [
        "It lives inside the assertion's Subject element.",
        "The element name concatenates what it is (a name) and what kind of holder (an identifier).",
        "Five letters, no space — the subject's identity identifier.",
      ],
      guidewalk: [
        "Open the assertion structure table.",
        "Find the element whose role says 'authenticated identity string'.",
        "Submit its standard element name.",
      ],
      xp: 120,
      minutes: 30,
    },
  ],
  assessment: {
    title: "FND-107 Certification Check",
    questions: [
      { q: "Per-user random salts primarily defeat…", options: ["rainbow tables and shared precomputation", "GPU hardware", "phishing", "keyloggers"] },
      { q: "Which possession factor is phishing-resistant by design?", options: ["SMS OTP", "Push approval", "TOTP app codes", "WebAuthn / FIDO2 keys"] },
      { q: "PKCE protects which step?", options: ["The token exchange from intercepted authorization codes", "The TLS handshake", "The refresh rotation", "The IdP login form"] },
      { q: "In SAML, the authenticated identity is carried in the…", options: ["AttributeStatement", "Subject NameID", "Conditions", "Audience restriction"] },
      { q: "XML signature wrapping attacks exploit…", options: ["weak ciphers", "parsers validating one node and reading another", "clock skew", "cookie size"] },
    ],
    answers: [
      { idx: 0, why: "Salts force per-user effort and kill precomputed tables." },
      { idx: 3, why: "WebAuthn assertions are origin-bound; relay proxies cannot replay them." },
      { idx: 0, why: "The code-verifier binding makes stolen authorization codes useless." },
      { idx: 1, why: "NameID is the identity string the SP trusts." },
      { idx: 1, why: "Wrapping duplicates nodes so validation and interpretation diverge." },
    ],
    passScore: 4,
    xp: 150,
  },
};

export const FND_108: CourseSeed = {
  slug: "FND-108",
  code: "FND-108",
  title: "The Operator's Toolbelt",
  level: "easy",
  summary:
    "A field guide to the attacking kit and the defensive console — what each tool category is for, how a SIEM pipeline is wired, and how to choose tooling by OPSEC cost.",
  hours: 3,
  lessons: [
    {
      id: "FND-108-L1",
      idx: 1,
      title: "The Kali Drawer: A Field Guide",
      brief: "Navigate an offensive distro by category, not by menu.",
      theory: [
        {
          type: "p",
          text: "Kali (and Parrot, BlackArch...) are not magic — they are a curated drawer. Fluency means knowing the **category** you're in, because the category determines inputs (a target? a wordlist? a capture?) and outputs (hosts? vulns? shells?). Any of these tools install anywhere; the distro is convenience, not capability.",
        },
        {
          type: "table",
          head: ["Category", "Representative tools", "Output"],
          rows: [
            ["Recon & mapping", "nmap, masscan, recon-ng", "Live hosts, services, banners"],
            ["Web testing", "Burp Suite, nuclei, ffuf", "Findings, response diffs"],
            ["Exploitation frameworks", "Metasploit, exploit DB archives", "Sessions on targets"],
            ["Post-exploitation", "Impacket suite, credential tooling", "Credentials, lateral reach"],
            ["Analysis", "Wireshark, Ghidra, volatility", "Pcaps, decompiled logic, RAM timelines"],
          ],
        },
        {
          type: "p",
          text: "The framework everyone meets first matters for a specific reason: it standardizes **modules** — select exploit, set options, check payloads, run — which is the same mental model you'll later use for anything from nuclei templates to Sigma rules: *find the condition, parameterize it, fire it, read the result*.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Tools are not skill",
          text: "The engagement-limiting skill is interpreting output, not launching tools. Every tool here ships with documentation; the operator edge is knowing WHICH tool answers WHICH question this minute.",
        },
      ],
      task: {
        prompt:
          "Your teammate asks for 'that framework with modules you select and options you set — the one that starts with msfconsole'. Name it by its full common name (one word).",
        format: "The framework name.",
        example: "if the framework were named after a network scanner you would submit nmap",
      },
      answer: {
        type: "input",
        accepted: ["metasploit"],
        explain:
          "Metasploit (entered via msfconsole) is the modular exploitation framework: select module, set RHOSTs/payload options, run, get a session. Its module mental model transfers to every other parameterized-attack tool.",
      },
      hints: [
        "It is the exploitation-framework row's representative — the one launched from msfconsole.",
        "The name suggests using many attack techniques together — 'meta' plus striking.",
        "One word, and it is the name on the framework that popularized 'modules'.",
      ],
      guidewalk: [
        "Find the exploitation-frameworks row in the category table.",
        "Identify the tool entered via msfconsole.",
        "Submit its one-word name.",
      ],
      xp: 90,
      minutes: 20,
    },
    {
      id: "FND-108-L2",
      idx: 2,
      title: "The Defensive Console: SIEM, EDR & Cases",
      brief: "Trace a log through the SIEM pipeline.",
      theory: [
        {
          type: "p",
          text: "The SOC's stack mirrors the attacker's drawer. **EDR** agents generate deep endpoint telemetry (process lineage, file writes, registry, network). The **SIEM** ingests everything, and a case-management layer tracks investigations. Knowing the pipeline lets you predict exactly which of your actions becomes a queryable event.",
        },
        {
          type: "table",
          head: ["Pipeline stage", "What happens", "Example"],
          rows: [
            ["Collect", "Agents/forwarders ship events", "Windows events, firewall logs"],
            ["Parse & normalize", "Raw text → structured fields", "vendor → common schema"],
            ["Enrich", "Add context", "asset criticality, geo, TI feeds"],
            ["Correlate", "Fuse events into incidents", "N failed logons + success + new service"],
            ["Alert & case", "Human sees a correlated story", "ticket with timeline"],
          ],
        },
        {
          type: "p",
          text: "**Correlation** is the value-doubling stage: five standalone events are noise; the same five fused by user+host+time become 'credential brute success followed by persistence' — one line of analyst attention. This is why attackers who sequence loud actions inside one short window write the incident report for the defenders.",
        },
        {
          type: "callout",
          tone: "opsec",
          title: "Blue-mirror rule",
          text: "Before firing a technique, ask: 'which normalized field does this create, and what does it correlate with?' If the answer is a clean story, you just authored the detection.",
        },
      ],
      task: {
        prompt:
          "Trace the five failed logons, the success, and the following service install through the pipeline. Which stage fuses those separate events into the single incident the analyst actually sees?",
        format: "The stage name.",
        example: "if the stage were enrichment you would submit enrichment",
      },
      answer: {
        type: "input",
        accepted: ["correlation", "correlate"],
        explain:
          "Correlation joins normalized events by shared keys (user, host, time window) into one incident — the stage that turns your three separate noisy actions into one clean, high-priority story.",
      },
      hints: [
        "It is the stage whose example reads 'N failed logons + success + new service'.",
        "The name comes from joining related events together — think of finding the relationship.",
        "Nine letters, starts with 'correl'.",
      ],
      guidewalk: [
        "Follow the log sequence through the pipeline table.",
        "Find the stage that fuses events into incidents.",
        "Submit that stage's name.",
      ],
      xp: 90,
      minutes: 20,
    },
    {
      id: "FND-108-L3",
      idx: 3,
      title: "Packet Craft: Wireshark, tcpdump & Burp",
      brief: "Separate capture filters from display filters.",
      theory: [
        {
          type: "p",
          text: "Two packet tools, two roles. **tcpdump** decides what gets captured — its filter uses the pcap **BPF** syntax (`tcp port 443`) and cannot be changed mid-capture. **Wireshark** decides what gets *displayed* from an already-captured file, with a full protocol-aware language (`http.request.method == \"GET\"`).",
        },
        {
          type: "table",
          head: ["Tool", "Role", "Filter language"],
          rows: [
            ["tcpdump", "Capture-time selection (BPF)", "host 10.1.1.5 and tcp port 22"],
            ["Wireshark", "Post-capture display language", "dns or arp, frame contains \"secret\""],
            ["tshark", "Wireshark's CLI twin, both filters", "capture with -f, display with -Y"],
            ["Burp Suite", "HTTP-aware MITM proxy, not pcap", "scope rules, matchers in Intruder"],
          ],
        },
        {
          type: "p",
          text: "The classic trap: `http.request.method == \"GET\"` in a tcpdump argument is silently wrong — that is a display-filter expression, and tcpdump will refuse or misbehave. Burp sits a layer up entirely: it terminates TLS for you (its CA must be trusted by the browser), which is exactly what makes it the web-testing scalpel.",
        },
        {
          type: "callout",
          tone: "info",
          title: "Protocol-aware beats byte-aware",
          text: "Display filters can say `tls.handshake.type == 1` — that's the difference between counting bytes and asking questions about the protocol state machine.",
        },
      ],
      task: {
        prompt:
          "A teammate pasted the filter `http.request.method == \"GET\"` into a capture command line and it was rejected. Which tool (from this lesson's table) actually owns that filter syntax?",
        format: "The tool name (one word).",
        example: "if the owner were the CLI packet dumper you would submit tcpdump",
      },
      answer: {
        type: "input",
        accepted: ["wireshark"],
        explain:
          "That expression is Wireshark's protocol-aware display-filter language; tcpdump's BPF capture syntax is a different, much smaller grammar (host/port/proto). Mixing the two is the single most common packet-tooling error.",
      },
      hints: [
        "The rejected syntax is protocol-aware and runs against an existing capture — a display language.",
        "It belongs to the GUI analyzer whose CLI twin is tshark.",
        "The tool's name combines 'wire' with the idea of a shark hunting in it.",
      ],
      guidewalk: [
        "Classify the failing filter: display language, not capture BPF.",
        "Find which tool owns the display language in the table.",
        "Submit the tool's one-word name.",
      ],
      xp: 90,
      minutes: 20,
    },
    {
      id: "FND-108-L4",
      idx: 4,
      title: "Capstone: Tool OPSEC — Loud vs Invisible",
      brief: "Price every tool choice in detection budget.",
      theory: [
        {
          type: "p",
          text: "Every tool has a loudness: a cost in telemetry it generates. Loudness is not always bad — decoy noise has value — but it must be *chosen*. The pricing axis: what signature the action leaves (hash reputation, parent-child lineage, network pattern) and who has a rule for it.",
        },
        {
          type: "table",
          head: ["Approach", "Telemetry cost", "When to use"],
          rows: [
            ["Custom/one-off tooling", "No hash reputation, novel lineage", "High-stakes operations"],
            ["Built-in signed binaries", "Trusted signature, heavy logging", "Standard movement, manage logs"],
            ["Dropped known tool", "Instant reputation match + Quarantine", "Only in permissive estates"],
            ["Scripting engines (PowerShell)", "Amsi + script-block logging", "Everything is recorded"],
          ],
        },
        {
          type: "p",
          text: "The tradecraft term for the second row — using the target's own pre-installed, Microsoft-signed binaries for your objectives — is the discipline you should be able to name on any engagement: it inherits legitimacy precisely because the blue team cannot signature-stamp 'cmd.exe' itself.",
        },
        {
          type: "callout",
          tone: "opsec",
          title: "The economy of stealth",
          text: "The cheapest posture is no artifact: in-memory, no new binaries, pre-existing scheduled tasks reused. Every exception you take from that posture should buy something specific.",
        },
      ],
      task: {
        prompt:
          "After-action review: an operator moved files between hosts using only binaries that shipped with the OS — no downloads, no new executables. What is the standard tradecraft name for this approach?",
        format: "The tradecraft phrase.",
        example: "if the phrase were about memory-only execution you would submit fileless execution",
      },
      answer: {
        type: "input",
        accepted: ["living off the land", "lolbin", "lolbas"],
        explain:
          "Living off the land (LOLBAS/Lolbins) — using pre-existing signed system binaries (certutil, bitsadmin, msiexec...) for attacker objectives. Trusted signatures mean no hash-reputation hit; the cost is that their usage is heavily logged.",
      },
      hints: [
        "The name is a four-word idiom about surviving on what grows natively where you are.",
        "The acronym family starts with LOL; the full phrase begins with the words 'living off'.",
        "Complete the idiom: living off the ____.",
      ],
      guidewalk: [
        "Locate the tradecraft term for using pre-installed signed binaries.",
        "Recall its colloquial idiom from the lesson's final paragraph.",
        "Submit the phrase (or its acronym).",
      ],
      xp: 110,
      minutes: 25,
    },
  ],
  assessment: {
    title: "FND-108 Certification Check",
    questions: [
      { q: "Which tool category turns findings about hosts and services into structured output?", options: ["Recon & mapping", "Exploitation frameworks", "Analysis", "Post-exploitation"] },
      { q: "In the SIEM pipeline, incidents are formed at the…", options: ["collection stage", "parsing stage", "correlation stage", "enrichment stage"] },
      { q: "`http.request.method == \"GET\"` is valid syntax in…", options: ["tcpdump's BPF", "Wireshark display filters", "Burp matchers", "nmap NSE"] },
      { q: "Using pre-installed signed OS binaries for objectives is called…", options: ["fileless detonation", "living off the land", "beacon profiling", "traffic tunneling"] },
      { q: "Which pairing is correct?", options: ["tcpdump — display filters", "Wireshark — BPF capture selection", "tshark — GUI-only", "Burp — HTTP MITM proxy with trusted CA"] },
    ],
    answers: [
      { idx: 0, why: "Recon & mapping (nmap/masscan) produces the host/service map." },
      { idx: 2, why: "Correlation fuses normalized events into incidents." },
      { idx: 1, why: "It is Wireshark's protocol-aware display language." },
      { idx: 1, why: "LOLBAS / living off the land — trusted signature, heavy logging." },
      { idx: 3, why: "Burp is the HTTP-level MITM proxy; its CA must be trusted to decrypt." },
    ],
    passScore: 4,
    xp: 150,
  },
};

export const FND_EXT: CourseSeed[] = [FND_105, FND_106, FND_107, FND_108];
