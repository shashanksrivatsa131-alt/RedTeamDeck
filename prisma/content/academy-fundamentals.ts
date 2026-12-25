import type { CourseSeed } from "./types";

/**
 * Fundamentals path — FND-102..104, continuing after FND-101 (seeded separately).
 * Every lesson task answer is DERIVED by applying the taught method to data supplied
 * IN THE TASK PROMPT (a captured listing, a packet trace, a conn log, a script +
 * input). Answers never appear verbatim in the prompts, hints or theory blocks.
 */
export const FUNDAMENTALS_REST: CourseSeed[] = [
  {
    slug: "FND-102",
    code: "FND-102",
    title: "Linux & Shell Fluency for Attackers",
    level: "easy",
    summary:
      "The Linux fluency that separates operators from tool-runners: read permission strings and special bits like an attacker, drive the shell with one-liners, and know exactly what to read in the first five minutes after a shell lands.",
    hours: 4,
    lessons: [
      {
        id: "FND-102-L1",
        idx: 1,
        title: "The Filesystem Through an Attacker's Lens",
        brief: "Translate an ls -l line into chmod-style octal, special bits included.",
        theory: [
          {
            type: "p",
            text: "Linux boxes reward people who know where things live. The **Filesystem Hierarchy Standard** puts the interesting material in predictable places, and an attacker's first question is always \"what here can I read that I shouldn't?\" — long before any exploit is needed, the answer usually includes a config file, a backup, or a private key that somebody over-permissioned.",
          },
          {
            type: "table",
            head: ["Location", "What lives there", "Why an attacker reads it"],
            rows: [
              ["/etc", "Service configs, DB credentials in plaintext", "my.cnf, krb5.conf, snmpd.conf — the credential pantry"],
              ["/home/*", "Dotfiles: .bash_history, .ssh/id_rsa, known_hosts", "Reused passwords, private keys, lateral map"],
              ["/var/log", "auth.log, web access logs, wtmp/btmp", "Valid usernames, login rhythms, session patterns"],
              ["/opt, /usr/local", "Custom applications nobody audits", "Sloppy permissions on scripts and secrets"],
              ["/var/backups, /srv", "Dumps and staged data", "World-readable database archives"],
              ["/tmp, /dev/shm", "World-writable scratch space", "Normal-looking drop zone for tooling"],
            ],
          },
          {
            type: "p",
            text: "Every object carries an owner, a group, and an \"other\" — three read/write/execute triplets worth 4/2/1 each. Above them sit **three special bits** that occupy a fourth, leading octal digit: setuid (worth 4) executes a file as its OWNER regardless of caller, setgid (worth 2) executes with the file's group — and on directories makes new files inherit that group — and the sticky bit (worth 1) restricts deletion in shared directories like /tmp.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Two lines that carry everything: a setuid root binary and a sticky shared dir",
            code: `$ ls -l /usr/bin/su /tmp
-rwsr-xr-x 1 root root 55280 Jan  9 03:15 /usr/bin/su
drwxrwxrwt 9 root root  4096 Jan  9 03:15 /tmp`,
          },
          {
            type: "p",
            text: "Reading the su line left to right: a type dash, then the owner triplet **rws** — the s sits where the owner's execute bit would be and means setuid, so su runs as its root owner even when a mere mortal calls it. The group and other triplets are plain r-x. In octal that is a special 4 in the leading digit stacked over a 755 base. /tmp shows the twin special case: the t in the other triplet is the sticky bit, written 1 in the leading digit — its 1777 shape is why everyone can create files there but only owners delete them.",
          },
          {
            type: "list",
            items: [
              "setuid on a root-owned binary is the classic privesc lead — find / -perm -4000 hunts them all",
              "setgid directories make anything uploaded inherit the group — handy against group-only shares",
              "sticky /tmp lets anyone write but only owners delete — payloads parked there look routine",
              "a special letter always replaces an execute slot; an uppercase S would mean the bit is set without execute (usually a misconfiguration, not a lead)",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Same list, both sides of the fence",
            text: "The first thing a defender should inventory is exactly the set an attacker reads: non-standard setuid binaries and group-writable config paths. Purple teams diff this set weekly — an unexplained new setuid file is a detection story by itself.",
          },
        ],
        task: {
          prompt:
            "You land a low-privilege shell on a lab host and capture this listing:\n\n-rw-r--r--  1 alice alice   220 Jan  9 03:15 /home/alice/notes.txt\n-rwxr-xr-x  1 root  root  31032 Jan  9 03:15 /usr/bin/env\n-rwsr-xr-x  1 root  root   5928 Jan  9 03:15 /usr/bin/passwd\ndrwx------  2 alice alice   4096 Jan  9 03:15 /home/alice/.ssh\n-rw-r-----  1 root  backup  5120 Jan  9 03:15 /opt/backups/db.dump\n\nWork out the octal (chmod-style) permission value of the /usr/bin/passwd entry.",
          format: "The four-digit octal value only.",
          example: "e.g. a -rwxr-x--- line would be 750",
        },
        answer: {
          type: "input",
          accepted: ["4755"],
          explain:
            "The s occupying the owner's execute slot is setuid — a 4 in the leading octal. The base triplets rws(7), r-x(5), r-x(5) give 755, and the special digit prefixes it: 4755, which is why any user executing passwd runs it with root's identity.",
        },
        hints: [
          "Read the owner triplet of the passwd line character by character — one letter is not part of the ordinary rwx alphabet.",
          "That letter marks a special bit whose octal weight is 4, and it occupies a fourth, leading digit of its own.",
          "Convert the three base triplets as usual, then prefix the special digit — the s implies execute, so the owner value stays at seven.",
        ],
        guidewalk: [
          "Locate the passwd line in the captured listing.",
          "Note the s in the owner execute position — setuid, worth 4 in the leading octal digit.",
          "Convert the base triplets: the owner counts as seven, the rest as five each.",
          "Prefix the special digit to the base value and submit the four-digit octal.",
        ],
        xp: 90,
        minutes: 20,
      },
      {
        id: "FND-102-L2",
        idx: 2,
        title: "One-Liners, Pipes and find-fu",
        brief: "Drive grep, awk and find like a pipeline native.",
        theory: [
          {
            type: "p",
            text: "Shell one-liners are the operator's workshop: small programs that do one transformation each, connected by pipes, composing into exactly the analysis you need with zero software installed. The discipline matters more than the tools — a pipeline you can re-run identically across fifty boxes is repeatable evidence, and repeatability is what a client pays for.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Four one-liners that pay rent on day one",
            code: `$ grep -i "failed password" /var/log/auth.log | wc -l
$ awk '{print $9}' /var/log/auth.log | sort | uniq -c | sort -rn | head
$ find / -type f -name "*.conf" -newer /etc/passwd 2>/dev/null
$ find / -perm -4000 -type f 2>/dev/null`,
          },
          {
            type: "p",
            text: "**find** is the workhorse: -type f and -name patterns (quote them or the shell eats the glob), -perm -4000 for the setuid hunt, -mtime -1 for what changed today, -size +1M to skip noise. The trailing 2>/dev/null drops permission-denied spam so the signal survives; -exec runs a command on each hit when you need to act, not just look.",
          },
          {
            type: "table",
            head: ["Tool move", "Job it does", "The flag that matters"],
            rows: [
              ["grep -c pattern file", "Count matching lines", "-c counts, -o prints only the match"],
              ["grep -i pattern", "Case-insensitive match", "logs mix case constantly"],
              ["awk '{s+=$5} END {print s}'", "Sum a column", "the accumulator pattern"],
              ["sort | uniq -c | sort -rn", "Frequency ranking", "top talkers, top offenders"],
              ["cut -d: -f1", "Slice a field on a delimiter", "passwd parsing, CSV slicing"],
              ["xargs -I{} cmd {}", "Turn hits into arguments", "acting on find output"],
            ],
          },
          {
            type: "p",
            text: "Column discipline is the real skill: awk splits each line into whitespace fields $1..$N, and ls -l output is just a table wearing a costume — links, owner, group, then the **size in column five**. Once you know which column holds what, any command output becomes data a one-liner can aggregate.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Sweeps are loud",
            text: "A full-filesystem find lights up auditd rules for path scanning. Run targeted paths, cache results to a file under /tmp, and re-read the cache instead of re-sweeping — the same noise you avoid is exactly what the SOC's auditd alerts on, which is the purple-team lesson here.",
          },
        ],
        task: {
          prompt:
            "On the compromised app host you capture this listing of /opt/backups:\n\n-rw------- 1 root  root    5928 Jan  9 03:15 nightly.sql.gz\n-rwxr-xr-x 1 root  root     890 Jan  9 03:15 backup.sh\ndrwxr-xr-x 2 root  root    4096 Jan  9 03:15 staging\n-rw-r----- 1 root backup  5120 Jan  9 03:15 db.dump\n-rw-r--r-- 1 root  root    1180 Jan  9 03:15 notes.txt\n-rw------- 1 root  root     143 Jan  9 03:15 .env\n\nThe operator habit is a quick size audit: ls -l | awk '{s+=$5} END {print s}'. Running exactly that awk against these six lines, what total does it print?",
          format: "A single integer.",
          example: "e.g. if the sizes summed to 9000 you would reply 9000",
        },
        answer: {
          type: "input",
          accepted: ["17357"],
          explain:
            "The fifth whitespace field of ls -l output is the byte size, and the accumulator adds 5928 + 890 + 4096 + 5120 + 1180 + 143 = 17357. The directory's 4096 counts too — forgetting directory entries is the classic mistake this drill builds out of you.",
        },
        hints: [
          "awk splits every line on whitespace into numbered fields; on ls -l lines the fifth field is the size column.",
          "Add every size in that column — including the directory's 4096 and the tiny 143-byte dotfile at the end.",
          "The six values to total are 5928, 890, 4096, 5120, 1180 and 143; the awk loop does the same addition.",
        ],
        guidewalk: [
          "Confirm which column of the captured listing holds sizes.",
          "List the six size values you will be summing.",
          "Add them the way the accumulator pattern does — including directory entries and the dotfile.",
          "Submit the total as a bare integer.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "FND-102-L3",
        idx: 3,
        title: "Processes, Services and Where the Logs Are",
        brief: "Map what runs, what listens, and where the box records your noise.",
        theory: [
          {
            type: "p",
            text: "The first minutes after landing answer three questions: **what runs here** (ps auxww), **what listens** (ss -tlpn), and **what is scheduled** (crontab -l -u root plus /etc/cron.*). On systemd boxes there is a fourth: which units are active and what they execute. Those four reads tell you the box's real attack surface faster than any scanner.",
          },
          {
            type: "code",
            lang: "text",
            caption: "The post-landing reading list",
            code: `$ ps auxww
$ ss -tlpn
$ systemctl list-units --type=service --state=running
$ crontab -l -u root
$ journalctl -u ingestd --since "1 hour ago"`,
          },
          {
            type: "p",
            text: "**Unit files** in /etc/systemd/system are goldmines: ExecStart names the binary and its arguments, User= names the privilege it runs under, and Environment= lines occasionally carry plaintext credentials the application needs. A service that runs as root from a writable path is a privilege escalation with a delay timer on it.",
          },
          {
            type: "table",
            head: ["Log location", "What it records", "What an attacker reads there"],
            rows: [
              ["/var/log/auth.log", "SSH logins, sudo, auth failures (Debian family)", "Valid usernames, login rhythms, who sudo's"],
              ["/var/log/syslog or messages", "General system events", "Scheduled jobs firing, service restarts"],
              ["/var/log/apache2/ or /var/log/nginx/", "Web access and error logs", "Injection attempts that predate you, app paths"],
              ["wtmp via last, btmp via lastb", "Login history and failed logins", "Active sessions, password-guessing background"],
              ["journalctl per unit", "Service stdout/stderr history", "Crash loops, config load errors, credentials in logs"],
            ],
          },
          {
            type: "p",
            text: "Reading is quiet; writing is telemetry. cat on a log leaves no trace the box records, but anything that opens logs for append — or truncates them — is an artifact. Never scrub or truncate logs on an engagement: destroying evidence ends contracts, invites criminal exposure, and the purple-team value of your whole run evaporates with it.",
          },
          {
            type: "list",
            items: [
              "Running services first — they hold credentials in their environment and configs",
              "Listeners second — the ports you can reach locally without crossing the network",
              "Scheduled work third — what will re-run as root while you watch",
              "Logs last — who else is on this box and when admins are active",
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Co-tenancy check",
            text: "Before anything loud, read last and wtmp for live admin sessions. Popping a privesc while the sysadmin's session is open on the same box is how engagements become incident-response calls.",
          },
        ],
        task: {
          prompt:
            "The same app host exposes its listening sockets. Your capture:\n\n$ ss -tlpn\nState  Recv-Q Send-Q Local Address:Port  Process\nLISTEN 0      128    0.0.0.0:22          users:((\"sshd\",pid=812))\nLISTEN 0      128    0.0.0.0:80          users:((\"nginx\",pid=944))\nLISTEN 0      128    0.0.0.0:3000        users:((\"metricsd\",pid=1907))\nLISTEN 0      100    0.0.0.0:5432        users:((\"postgres\",pid=2210))\n\nOperators keep a quick checksum of the listening surface — the sum of the TCP port numbers this box answers on. What is that total?",
          format: "A single integer.",
          example: "e.g. if the ports were 22, 80 and 443 you would reply 545",
        },
        answer: {
          type: "input",
          accepted: ["8534"],
          explain:
            "The port rides after the colon in each local address: 22 + 80 + 3000 + 5432 = 8534. Parsing the port column correctly is the skill — the arithmetic is just proof you did it, and the postgres listener is the one your report will circle.",
        },
        hints: [
          "In ss -tlpn output the port is the part of the local address after the colon — peel it off every line.",
          "Four listeners are shown; extract the port value from each line's address field.",
          "The four values to add together are 22, 80, 3000 and the database service's 5432.",
        ],
        guidewalk: [
          "Scan each listening line for the address and port pair.",
          "Extract the port number after each colon.",
          "Total the four ports into the checksum.",
          "Submit the sum as a bare integer.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "FND-102-L4",
        idx: 4,
        title: "Capstone: Enumerate a Compromised Box",
        brief: "Turn a raw enumeration dump into the next move.",
        theory: [
          {
            type: "p",
            text: "Capstone frame: you are www-data on app01.trainlab.example (10.10.10.27) with a low-privilege shell. Enumeration output is only useful if it changes your next action. The standard sweep — identity, sudo rights, setuid binaries, writable scripts that privileged users run, and credentials in configs — takes two minutes and usually hands you the escalation path.",
          },
          {
            type: "code",
            lang: "text",
            caption: "The first two minutes of post-exploitation",
            code: `www-data@app01:~$ id && sudo -l
www-data@app01:~$ find / -perm -4000 -type f 2>/dev/null
www-data@app01:~$ find /opt /usr/local -writable -type f 2>/dev/null
www-data@app01:~$ ls -la /home/* /opt/scripts/ 2>/dev/null`,
          },
          {
            type: "table",
            head: ["Artifact in the output", "What it means", "The next move"],
            rows: [
              ["Setuid binary outside /usr/bin", "Custom packaging, weak code review — a privesc lead", "Inspect its arguments, config and error handling"],
              ["World-writable script run by root cron", "Persistence and escalation in one file edit", "Check the crontab owner before touching it"],
              [".bash_history in a readable home", "Reused passwords and admin habits", "Mine for credentials, then check reuse elsewhere"],
              ["known_hosts in the same home", "A lateral movement map", "Enumerate those hosts from your vantage"],
              [".env or config with plaintext secrets", "Application credentials", "Test against the database listener immediately"],
            ],
          },
          {
            type: "p",
            text: "The strongest lead in almost every dump is a **non-standard setuid binary**: passwd, sudo and mount come with the OS and are boring; anything in /usr/local or /opt wearing an s is software somebody shipped for convenience. When BOTH the owner and group execute slots carry special letters — setuid and setgid together — the file executes with the owner's identity and the group's rights stacked, and the leading octal digit becomes the sum of the two weights, 4 plus 2.",
          },
          {
            type: "list",
            items: [
              "Prefer leads that need no new process — a sudo rule or a writable script beats dropping a privesc binary",
              "Report every lead you find even the ones you do not exploit — the client pays for the inventory",
              "Never test privilege escalation against production without a written snapshot and rollback",
              "Log timestamps for every read — your report's timeline is forensic evidence about you",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "ATT&CK mapping for the report",
            text: "This whole exercise lives under Privilege Escalation (TA0004): T1068 for exploitation-based escalation, T1548.003 for sudo abuse, T1552.001 for credentials found in files — tag every lead with the technique it would realize.",
          },
        ],
        task: {
          prompt:
            "Your enumeration of app01 (10.10.10.27) captured:\n\n$ find / -perm -4000 -type f 2>/dev/null\n/usr/bin/sudo\n/usr/bin/passwd\n/usr/bin/mount\n/usr/local/bin/dbmaint\n$ ls -l /usr/local/bin/dbmaint /opt/scripts/healthcheck.sh\n-rwsr-sr-x 1 root appdev 18432 Jan  9 03:15 /usr/local/bin/dbmaint\n-rwxrwxr-x 1 root root    5120 Jan  9 03:15 /opt/scripts/healthcheck.sh\n\nThe strongest privesc lead is the non-standard binary in /usr/local/bin. Express its full permission set as the chmod-style octal value.",
          format: "The four-digit octal value.",
          example: "e.g. a plain -rwxr-xr-x root binary would be 755",
        },
        answer: {
          type: "input",
          accepted: ["6755"],
          explain:
            "dbmaint shows s in BOTH the owner and the group execute slots: setuid (weight 4) plus setgid (weight 2) gives a leading 6, over base triplets that convert to 7, 5 and 5. 6755 — a root-owned setuid+setgid binary in a non-standard path is a textbook escalation lead, and its appdev group tells you exactly who shipped it.",
        },
        hints: [
          "Two special letters are hiding in that permission string — check both the owner and the group execute slots.",
          "setuid weighs 4 and setgid weighs 2, and the special weights sum into one leading octal digit.",
          "The base triplets convert to seven, five and five; the leading digit is the sum of both special weights.",
        ],
        guidewalk: [
          "Pick the non-standard setuid path out of the find output.",
          "Read both execute slots of its permission string for special letters.",
          "Weight each special bit into the leading octal digit, then convert the base triplets.",
          "Write the full four-digit octal value.",
        ],
        xp: 130,
        minutes: 40,
      },
    ],
    assessment: {
      title: "FND-102 Certification Check",
      questions: [
        {
          q: "The s in an ls -l owner triplet (as on /usr/bin/passwd) signals what?",
          options: [
            "The file is a symlink to a shell",
            "The binary executes with its owner's privileges",
            "The file changed in the last 24 hours",
            "Only root may list the file",
          ],
        },
        {
          q: "Which one-liner enumerates setuid binaries across the filesystem?",
          options: [
            "find / -perm -4000 -type f 2>/dev/null",
            "ls -laR / | grep root",
            "grep -r s /etc/passwd",
            "stat --special /bin",
          ],
        },
        {
          q: "Where does a Debian-family host write SSH and sudo authentication events?",
          options: ["/var/log/secure", "/var/log/auth.log", "/var/log/boot.log", "/var/log/kern.log"],
        },
        {
          q: "Which command shows listening sockets together with the owning process?",
          options: ["ss -tlpn", "ip route show", "who -a", "df -h"],
        },
        {
          q: "Right after landing a low-privilege shell, what is the standard first enumeration sequence?",
          options: [
            "Clear the logs, then look around",
            "id, sudo -l, then setuid/cron/config hunts",
            "Install tooling from the internet first",
            "Reboot the box to reset sessions",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "setuid makes execution adopt the file owner's identity — root, in passwd's case." },
        { idx: 0, why: "The -perm -4000 test matches files with setuid set; 2>/dev/null keeps the output readable." },
        { idx: 1, why: "Debian-family uses auth.log; the secure name belongs to the RedHat family." },
        { idx: 0, why: "ss with tcp, listening, process and numeric flags is the standard view." },
        { idx: 1, why: "Identity and sudo rights come first, then the classic escalation surfaces." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "FND-103",
    code: "FND-103",
    title: "Networking for Attackers",
    level: "easy",
    summary:
      "TCP/IP from the operator's side of the wire: handshakes and ports you can recite, packet math you can do in your head, and the routing, NAT and pivot picture you need before you ever relay traffic through a compromised box.",
    hours: 4,
    lessons: [
      {
        id: "FND-103-L1",
        idx: 1,
        title: "TCP/IP and the Three-Way Handshake",
        brief: "Read a packet trace and know exactly which handshake step you are on.",
        theory: [
          {
            type: "p",
            text: "Every connection on the wire is a **4-tuple** — source address, source port, destination address, destination port. That single mental model is what lets an operator read a connection log at speaking speed: find the tuple, and you have found the conversation, no matter how many lines it spans.",
          },
          {
            type: "p",
            text: "Reading order for any session table is therefore fixed: match the tuple first, then follow its timestamps in order, then examine flags only on the rows that matter. It is the same discipline for netflow, firewall logs, and raw packet captures — and it is why the drill in this lesson hands you a three-packet trace instead of a thousand-line dump to drown in.",
          },
          {
            type: "p",
            text: "TCP opens each conversation with the **three-way handshake**: the client sends SYN carrying its random initial sequence number (ISN); the server answers SYN/ACK carrying its own ISN plus an acknowledgment of the client's ISN plus one; the client completes with a plain ACK of the server's ISN plus one. The plus-one is not decoration — the SYN flag itself consumes exactly one sequence number, so an acknowledgment of a fresh ISN is always ISN+1.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Three packets, one connection — every ack is the other side's seq plus one",
            code: `$ tcpdump -n -c 3 'tcp port 22'
10.10.10.53.51522 > 10.10.10.7.22:  Flags [S],  seq 200
10.10.10.7.22   > 10.10.10.53.51522: Flags [S.], seq 700, ack 201
10.10.10.53.51522 > 10.10.10.7.22:  Flags [.],  ack 701`,
          },
          {
            type: "p",
            text: "Attackers care about the handshake's half-finished state: a **half-open scan** sends SYNs and aborts with RST the moment the SYN/ACK arrives, so the server application never records a completed connection — the OS noticed, the daemon did not. A full connect scan finishes the handshake and the service logs you; that trade-off is the difference between stealth and speed on any enumeration plan.",
          },
          {
            type: "table",
            head: ["Port", "Service", "Notes you will actually use"],
            rows: [
              ["22", "SSH", "banner grabbing, key reuse, tunnels"],
              ["53", "DNS", "TCP and UDP — zone transfers are TCP"],
              ["80 / 443", "HTTP / HTTPS", "the ports that pass every egress filter"],
              ["445", "SMB", "windows file shares and relay targets"],
              ["3389", "RDP", "lateral movement classic"],
              ["25 / 587", "SMTP", "server-to-server vs submission"],
              ["110 / 143", "POP3 / IMAP", "legacy mail retrieval, 993/995 for TLS"],
              ["3306 / 5432", "MySQL / PostgreSQL", "the databases behind the web tier"],
              ["6379", "Redis", "unauthenticated by default far too often"],
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "UDP has no handshake",
            text: "UDP is connectionless — scans fire empty datagrams and listen for ICMP port-unreachable. If you cannot recite which services are UDP-native, you will misread scan output and claim closed ports that were never TCP in the first place.",
          },
        ],
        task: {
          prompt:
            "The sensor hands you this three-packet capture of a new connection:\n\n1  10.10.10.53:51522 > 10.10.10.7:22   Flags [S],   seq 1000\n2  10.10.10.7:22   > 10.10.10.53:51522 Flags [S.],  seq 5000, ack 1001\n3  10.10.10.53:51522 > 10.10.10.7:22   Flags [.],   ack ???\n\nFill in the missing acknowledgment number the client's third packet must carry.",
          format: "The integer ack value only.",
          example: "e.g. if the server's ISN were 900 you would reply 901",
        },
        answer: {
          type: "input",
          accepted: ["5001"],
          explain:
            "The final ACK acknowledges the server's initial sequence number: 5000 plus the SYN's single sequence unit = 5001. Line 2 demonstrates the same rule running the other direction — the server acked the client's ISN 1000 as 1001 — which is your self-check that you read the right field.",
        },
        hints: [
          "Every acknowledgment references the OTHER side's sequence space — packet three's ack is built from packet two's seq, not packet one's.",
          "A SYN consumes exactly one sequence number, which is why an acknowledgment of a fresh ISN always arrives plus one.",
          "Take the server's sequence number from the SYN/ACK line and account for the single sequence unit the SYN flag consumes.",
        ],
        guidewalk: [
          "Identify which packet's sequence space the final ACK acknowledges.",
          "Pull the server's ISN from the SYN/ACK line.",
          "Add the single sequence unit the SYN flag consumes.",
          "Submit that integer as the missing ack value.",
        ],
        xp: 90,
        minutes: 20,
      },
      {
        id: "FND-103-L2",
        idx: 2,
        title: "Packets, MTU and Fragmentation",
        brief: "Do the byte math packets force on you every single day.",
        theory: [
          {
            type: "p",
            text: "Networks are an encapsulation onion: a layer-2 frame carries a layer-3 packet, which carries a layer-4 segment. Every layer's header eats payload budget — Ethernet 14 bytes, IPv4 typically 20, TCP 20, UDP a mere 8 — and knowing the budget is the difference between predicting what fits and guessing.",
          },
          {
            type: "table",
            head: ["Layer", "Header size", "What it knows"],
            rows: [
              ["Ethernet (L2)", "14 bytes", "MAC addresses, frame boundaries"],
              ["IPv4 (L3)", "20 bytes typical", "Addresses, TTL, the DF flag, fragment offset in 8-byte units"],
              ["TCP (L4)", "20 bytes typical", "Ports, sequence and ack, flags"],
              ["UDP (L4)", "8 bytes", "Ports and lengths only"],
            ],
          },
          {
            type: "p",
            text: "**MTU** is the maximum layer-3 payload a link's frame can carry — 1500 bytes on standard Ethernet, up to 9000 on jumbo-frame links. TCP's **MSS** is what is left for actual payload: MTU minus the IPv4 and TCP headers. The sender segments large transfers to the advertised MSS; IP-level fragmentation is the older fallback — when a packet exceeds a hop's MTU and the DF flag is unset, the router splits it into fragments that carry a shared ID and an offset counted in 8-byte units.",
          },
          {
            type: "code",
            lang: "text",
            caption: "A ping that outgrew the path: two fragments, the second at byte offset 1480",
            code: `IP 10.10.10.53 > 10.10.10.7: icmp: echo request (ttl 64, id 54321, offset 0, flags [+])
IP 10.10.10.53 > 10.10.10.7: (ttl 64, id 54321, offset 1480, flags [none])`,
          },
          {
            type: "p",
            text: "Why operators care: with DF set, an oversized packet earns an **ICMP type 3 code 4** \"fragmentation needed\" message instead of being split — path MTU discovery depends on that ICMP, and firewalls that eat it create the famous black-hole connections (SYN completes, data never flows). Tiny-fragment tricks historically hid header contents from point-inspection, which is why modern stacks and IPS engines normalize overlapping fragments before analyzing them.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Tools mindset",
            text: "tcpdump's -i, -n and -s0 keep captures numeric and whole, and its capture filters are BPF ('tcp port 22'); Wireshark's display filters are its own language (tcp.port == 22). Capture with a truncated snap length and you will be reporting on evidence you yourself cut off.",
          },
        ],
        task: {
          prompt:
            "An authorized lab path runs standard Ethernet with an MTU of 1500 bytes and no IP or TCP options in play: the IPv4 header occupies 20 bytes and the TCP header 20 bytes. A sender segments a large transfer. What is the maximum TCP segment payload — the MSS — in bytes that fits unsegmented on this path?",
          format: "A single integer of bytes.",
          example: "e.g. on a jumbo 9000-byte path with the same headers you would reply 8960",
        },
        answer: {
          type: "input",
          accepted: ["1460"],
          explain:
            "The frame can carry 1500 bytes of layer-3 payload, and both headers ride inside that budget: 1500 minus the 20-byte IPv4 header minus the 20-byte TCP header leaves 1460 bytes of segment payload — the classic default MSS your capture tools will show you being negotiated in every SYN.",
        },
        hints: [
          "Both headers ride inside the MTU, not on top of it — subtract them from the link's payload ceiling.",
          "The two headers cost forty bytes together on this path.",
          "Compute the ceiling minus the pair of header sizes; the result is the segment size the SYN advertises.",
        ],
        guidewalk: [
          "Start from the link's payload capacity stated in the task.",
          "Subtract the IPv4 header size, then the TCP header size.",
          "The remainder is the maximum segment payload.",
          "Submit it as a bare integer.",
        ],
        xp: 90,
        minutes: 20,
      },
      {
        id: "FND-103-L3",
        idx: 3,
        title: "NAT, Routing and Pivoting Fundamentals",
        brief: "Read a routing table like a map and know what a relay buys you.",
        theory: [
          {
            type: "p",
            text: "Routing decisions are one rule: **longest prefix match wins**, and the default route (0.0.0.0/0) loses to everything. An ip route table names, per destination, the interface and the gateway that serves it — and for an attacker that table is a map of which subnets the compromised host can see next, which is exactly how pivots get chosen.",
          },
          {
            type: "code",
            lang: "text",
            caption: "A relay's routing table reads like a map of the next two moves",
            code: `$ ip route
default via 10.10.10.1 dev eth0
10.10.10.0/24 dev eth0 proto kernel scope link src 10.10.10.27
172.16.5.0/24 via 10.10.10.9 dev eth0`,
          },
          {
            type: "p",
            text: "**NAT** rewrites addresses at a boundary: source NAT makes many internal hosts share one egress IP, distinguished by translated port; the device keeps a conntrack translation table mapping every tuple back to its origin. From the defensive side this matters enormously — in external logs, an entire company collapses into one address, and attribution requires the firewall's own translation state.",
          },
          {
            type: "table",
            head: ["Concept", "What it does", "Operator note"],
            rows: [
              ["SNAT / masquerade", "Rewrites source to the egress IP", "external logs show the firewall, not the host"],
              ["DNAT / port-forward", "Publishes an internal service inbound", "a new reachable surface to enumerate"],
              ["conntrack", "The live translation table", "ground truth for who initiated what"],
              ["ssh -D 1080 relay", "A dynamic forward — a SOCKS channel", "tools point at 127.0.0.1:1080 and appear from the relay"],
              ["proxychains", "Wraps arbitrary TCP tools over the SOCKS channel", "the default way to route a scanner through a pivot"],
            ],
          },
          {
            type: "p",
            text: "**Pivoting** is what a compromised dual-homed box accidentally is: a router. ssh -D opens a SOCKS relay through it, and the CIDR on the new interface tells you what just became reachable — a /24 on an extra NIC means 254 new neighbors, each enumerated from a vantage point that is now inside the perimeter. In ATT&CK terms you are looking at Proxy (T1090) and Remote Services (T1021) under Lateral Movement (TA0008).",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Pivots concentrate traffic",
            text: "One internal box suddenly conversing with every subnet is precisely the pattern flow monitoring exists to catch. Spread pivoted traffic across the relay's own quiet hours and pace your scans — the fastest pivot is the one that gets both halves of the purple team on the same call.",
          },
        ],
        task: {
          prompt:
            "After popping a web app you get a shell on relay.trainlab.example, and it turns out to be dual-homed. The ip addr capture shows:\n\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP>\n    inet 10.10.10.27/24 brd 10.10.10.255 scope global eth0\n3: eth1: <BROADCAST,MULTICAST,UP,LOWER_UP>\n    inet 172.16.8.55/24 brd 172.16.8.255 scope global eth1\n\nThe eth1 link puts you on a second network. Express that newly reachable network in CIDR notation.",
          format: "The network address in CIDR notation (a.b.c.d/nn).",
          example: "e.g. for inet 192.168.44.130/26 you would reply 192.168.44.128/26",
        },
        answer: {
          type: "input",
          accepted: ["172.16.8.0/24"],
          explain:
            "The interface address 172.16.8.55 wears a /24 mask, so the network portion is the first three octets with the host octet zeroed: 172.16.8.0/24 — 254 new neighbors reachable from your relay, and the broadcast field on that same line confirms the boundary.",
        },
        hints: [
          "The answer hides inside the interface's address and mask — it is the network half of that pair.",
          "A twenty-four-bit mask keeps three octets as network and zeroes the host part.",
          "Take the inet address on eth1, keep the first three octets, set the host octet to zero, and append the mask length.",
        ],
        guidewalk: [
          "Find the eth1 line and read its address and mask length.",
          "Separate the address into network and host portions at the mask boundary.",
          "Zero the host portion and write the result with the mask length.",
          "Submit the network in CIDR notation.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "FND-103-L4",
        idx: 4,
        title: "Capstone: Reading a Connection Log",
        brief: "Pull the story out of a flat connection table.",
        theory: [
          {
            type: "p",
            text: "Connection logs — Zeek conn.log, netflow, firewall session tables — are the defender's X-ray and the operator's post-hoc debrief. The method is always the same: group rows by tuple, then study the **cadence** of each group. Human traffic is irregular; automation is metronomic, and metronomes are what detections are written against.",
          },
          {
            type: "p",
            text: "Beacon detection in one paragraph: the same tuple recurring at a fixed interval is a scripted check-in — the signature of command and control (ATT&CK TA0011, commonly T1071 application-layer protocol, sometimes T1571 non-standard port). The interval matters more than the volume: a 512-byte call every ninety seconds is a controller, while a gigabyte over one session might just be a developer shipping a build.",
          },
          {
            type: "table",
            head: ["Pattern in the log", "What it looks like", "What it usually means"],
            rows: [
              ["Fixed-interval small sessions", "Same tuple, same size, clockwork spacing", "Beaconing — scripted check-in"],
              ["One long fat session", "Hours of duration, large bytes", "Interactive work, or bulk exfiltration"],
              ["Burst of short failed sessions", "Sequential targets, seconds apart", "Scanning — enumeration noise"],
              ["DNS-heavy with little else", "Small UDP transactions to few resolvers", "Tunneling over DNS — verify before accusing"],
            ],
          },
          {
            type: "code",
            lang: "text",
            caption: "The two one-liners that surface any of the four patterns",
            code: `$ awk '{print $3, $5, $6}' conn.log | sort | uniq -c | sort -rn | head
$ awk '{print $1}' conn.log | sort | uniq -c | sort -rn | head -20`,
          },
          {
            type: "p",
            text: "Computing the interval is the hands-on skill: take the consecutive timestamps of one tuple, convert each to seconds past midnight — hours times 3600, minutes times 60, plus seconds — and subtract neighbors. The differences agreeing within jitter is the beacon signature; that consistency, not the size of the numbers, is what separates a script from a person who happens to check mail at similar times.",
          },
          {
            type: "p",
            text: "Two disciplines keep interval math honest: work in one unit — seconds — from the first subtraction to the final report, and treat disagreeing differences as jitter to investigate rather than noise to average away. A real controller loses milliseconds to queuing and retries; a spreadsheet that averages first and thinks second hides the exact structure the SOC needs to build a detector against.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Debrief value",
            text: "The interval is what your report hands the SOC: \"alert on N or more sessions to one destination inside a window, spaced within a tolerance\" is a detection rule only because you computed the cadence.",
          },
        ],
        task: {
          prompt:
            "Here is the trimmed conn log your relay collected over a quiet lunch hour (lab sensor, synthetic traffic):\n\ntime      src           dst            port  bytes\n09:00:00  10.10.10.53   198.51.100.9    443   512\n09:00:03  10.10.10.27   10.10.10.53     25    1180\n09:01:30  10.10.10.53   198.51.100.9    443   512\n09:02:14  10.10.10.27   10.10.10.53     53    280\n09:03:00  10.10.10.53   198.51.100.9    443   512\n09:03:41  10.10.10.53   10.10.10.7       22    8192\n09:04:30  10.10.10.53   198.51.100.9    443   512\n\nThe repeating tuple to 198.51.100.9 is your beacon candidate. What is its interval, in seconds?",
          format: "A single integer of seconds.",
          example: "e.g. a beacon at 00:00, 00:02 and 00:04 would be 120",
        },
        answer: {
          type: "input",
          accepted: ["90"],
          explain:
            "The four 198.51.100.9 sessions run 09:00:00 to 09:01:30 to 09:03:00 to 09:04:30 — consecutive differences of ninety seconds each, exactly the fixed cadence that separates scripted check-ins from human traffic. The SMTP and DNS noise rows in between are what a real log makes you filter past.",
        },
        hints: [
          "Filter the log down to the one repeating destination before doing any arithmetic at all.",
          "Convert the consecutive timestamps of that tuple into seconds past midnight, then subtract neighbors.",
          "The differences between neighboring check-ins all agree — that shared value is the cadence you report.",
        ],
        guidewalk: [
          "Isolate the rows that share one destination tuple.",
          "Line up their timestamps in order.",
          "Convert each to seconds past midnight and take the differences between neighbors.",
          "The repeated difference is the beacon cadence — submit it in seconds.",
        ],
        xp: 130,
        minutes: 40,
      },
    ],
    assessment: {
      title: "FND-103 Certification Check",
      questions: [
        {
          q: "Put the TCP three-way handshake in order.",
          options: ["SYN, ACK, SYN/ACK", "SYN, SYN/ACK, ACK", "ACK, SYN, SYN/ACK", "SYN/ACK, SYN, ACK"],
        },
        {
          q: "Which port and transport does DNS use for ordinary queries?",
          options: ["TCP 53", "UDP 53", "UDP 67", "TCP 137"],
        },
        {
          q: "A link has a 1500-byte MTU with standard IPv4 and TCP headers. What is the MSS?",
          options: ["1500", "1480", "1460", "1440"],
        },
        {
          q: "What distinguishes a half-open (SYN stealth) scan from a full connect scan?",
          options: [
            "It sends UDP probes instead of TCP",
            "It resets before the handshake completes so the service never logs a connection",
            "It scans only even-numbered ports",
            "It requires root privileges on the target",
          ],
        },
        {
          q: "What does ssh -D 1080 user@relay give you on localhost?",
          options: [
            "A static forward to a single remote port",
            "A SOCKS proxy that routes your tools through the relay",
            "A DNS resolver on the relay",
            "A layer-2 VPN interface",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "The client opens, the server acknowledges while opening its own side, the client confirms." },
        { idx: 1, why: "Default queries ride UDP 53; TCP is the fallback for oversized answers and zone transfers." },
        { idx: 2, why: "1500 minus forty bytes of headers leaves 1460 bytes of segment payload." },
        { idx: 1, why: "Aborting after the SYN/ACK avoids the daemon-level connection log; the OS still notices." },
        { idx: 1, why: "The dynamic forward speaks SOCKS, so any tool can point at 127.0.0.1:1080 and appear from the relay." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "FND-104",
    code: "FND-104",
    title: "Scripting for Operators: Python & Bash",
    level: "medium",
    summary:
      "Automation is force multiplication: bash you can trust to run identically on fifty boxes, Python you can point at sockets and logs without installing anything, and the habit of predicting exactly what a script will do before you ever run it on target.",
    hours: 5,
    lessons: [
      {
        id: "FND-104-L1",
        idx: 1,
        title: "Bash Fundamentals for Automation",
        brief: "Predict exactly what a one-liner prints before you run it.",
        theory: [
          {
            type: "p",
            text: "Operators script for three reasons: identical actions across N hosts, evidence of method for the report, and independence from GUIs that are not installed on targets. The trustworthy-automation baseline is short: a shebang, `set -euo pipefail` so failures stop the run instead of cascading, arrays instead of word-splitting, and functions with local variables so state never leaks between steps.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "A sweep you can hand to a teammate and defend in a report",
            code: `#!/usr/bin/env bash
set -euo pipefail
targets=(app01 app02 relay)
for t in "\${targets[@]}"; do
  printf '%-10s' "$t"
  ssh -o ConnectTimeout=5 "root@$t.trainlab.example" 'uptime' || true
done`,
          },
          {
            type: "p",
            text: "**Quoting discipline** carries real consequences: an unquoted $var splits on whitespace and silently becomes many arguments; \"${targets[@]}\" expands each element as one word. Command substitution $(...) captures output into a variable; $? carries the last exit code and drives if-statements; `set -u` makes an unset variable fatal instead of an empty string that flows deeper into your pipeline and fails somewhere strange.",
          },
          {
            type: "table",
            head: ["Expansion", "What it does", "Shape it takes"],
            rows: [
              ["${var^^}", "Uppercase the value", "h=db01 becomes DB01"],
              ["${var,,}", "Lowercase the value", "the reverse map"],
              ["${#var}", "The value's length in characters", "a count, not a copy"],
              ["${var%suffix}", "Strip the shortest matching suffix", "backup.tar.gz to backup"],
              ["${var#prefix}", "Strip the shortest matching prefix", "v1.2 to 1.2"],
              ["${var:-default}", "Fallback when unset or empty", "SAFE=${MODE:-dryrun}"],
            ],
          },
          {
            type: "p",
            text: "Arithmetic lives in $(( )) with plain C-style operators, and (( )) doubles as a test. printf beats echo for anything a machine will re-read: fixed widths, explicit separators, no surprise flag parsing when a value starts with a dash. These expansions compose — and composition is exactly what you must be able to read cold, because on an engagement you will inherit scripts written by someone else at two in the morning.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Automation amplifies at machine speed",
            text: "A wrong predicate fires four hundred requests instead of four, and an unthrottled loop looks like an outage in netflow. Dry-run flags, a --hosts file you edit deliberately, and a sleep in every loop are not beginner training wheels — they are the difference between a sweep and an incident.",
          },
        ],
        task: {
          prompt:
            "Before running anything on target, you predict output on paper. Here is the snippet:\n\nsvc=\"ingestd\"\necho \"${svc^^}-${#svc}\"\n\nAssume bash 4+. What exactly does the echo write to stdout?",
          format: "The exact output text (case is ignored by the checker).",
          example: "e.g. for svc=app01 the same echo would write APP01-5",
        },
        answer: {
          type: "input",
          accepted: ["ingestd-7"],
          explain:
            "Two expansions compose inside one echo: ${svc^^} uppercases the value to INGESTD, ${#svc} is the value's length in characters — seven — and the literal hyphen joins them: INGESTD-7. Being able to resolve that cold, before running anything on a box, is the whole discipline.",
        },
        hints: [
          "Two different expansions act on the same variable in that echo — one transforms the value, the other measures it.",
          "The double-caret uppercases; the hash-prefix expansion returns the character count of the value.",
          "Count the characters in the variable's value, then join that count to the uppercased form around the literal hyphen.",
        ],
        guidewalk: [
          "Resolve each expansion inside the echo separately.",
          "Uppercase the variable's value for the first piece; count its characters for the second.",
          "Join the two results around the literal hyphen.",
          "Compare the shape with the example, then submit the full output.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "FND-104-L2",
        idx: 2,
        title: "Python Quick Utilities: Sockets and Parsing",
        brief: "Reach a service and carve its output with the standard library.",
        theory: [
          {
            type: "p",
            text: "The quick-utility shape never changes: connect, read, parse, decide — one file, standard library only, nothing installed on the box. Target hygiene is part of OPSEC: pip-installing packages writes a record on a machine you do not own, while a single-file utility leaves the filesystem untouched.",
          },
          {
            type: "code",
            lang: "python",
            caption: "A banner grab in six lines, target-clean",
            code: `import socket

with socket.create_connection(("10.10.10.7", 22022), timeout=5) as s:
    banner = s.recv(128).decode(errors="ignore")
print(banner)`,
          },
          {
            type: "p",
            text: "**Bytes versus str** is the number-one beginner crash: recv() hands you bytes, and every string operation — split, regex, slicing a version — needs .decode() first. errors=\"ignore\" keeps odd control characters from killing a run; with-blocks guarantee the socket closes even when parsing throws halfway through.",
          },
          {
            type: "table",
            head: ["Parse move", "When you use it", "Idiom"],
            rows: [
              ["split(delimiter, 1)", "Fixed separators, key=value pairs", "line.split(\"=\", 1)"],
              ["split()[i]", "Whitespace-aligned fields", "whitespace fields like ls -l output"],
              ["[1:]", "Trimming a known prefix", "drop the leading marker character"],
              ["rsplit(\":\", 1)", "Splitting from the right", "IPv6-ish and host:port strings"],
              ["re.findall", "Patterns in loose text", "carving addresses out of prose"],
              ["str.replace", "Deleting separators", "dotted versions to bare digits"],
            ],
          },
          {
            type: "p",
            text: "Compose the utilities: argparse for flags so every tool takes --help, json for structured interchange, hashlib for checksums of exactly what you collected. Keep output machine-shaped — one line per record — so your own shell one-liners can post-process what your Python emits; the two languages are a pipeline, not alternatives.",
          },
          {
            type: "p",
            text: "Reliability habits separate a quick utility from a liability: always set a timeout on create_connection, because a socket without one hangs forever on a silent host; check what recv actually returned, because it may hand you fewer bytes than you asked for; and let exceptions escape loudly rather than swallowing them — a failed probe you can see beats a success you only imagined.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Prediction discipline",
            text: "The drill in this lesson is the habit formalized: walk a utility by hand on paper before running it against a target. Every senior operator can hand-execute a ten-line script against sample data; that is the cheapest test in the world, and it runs before anything touches a box you do not own.",
          },
        ],
        task: {
          prompt:
            "Your quick utility connects to the agent service on 10.10.10.7:22022 and reads the banner:\n\nTRAINLAB-AGENT v4.1.9 build 3377\n\nIt then runs:\n\nbanner = sock.recv(128).decode()\nver = banner.split()[1][1:]\nprint(ver.replace(\".\", \"\"))\n\nWhat exactly does the print emit?",
          format: "The exact printed string.",
          example: "e.g. a banner reading v2.5.0 would print 250",
        },
        answer: {
          type: "input",
          accepted: ["419"],
          explain:
            "banner.split() takes the second whitespace token — v4.1.9 — the [1:] slice drops the leading v, and replace strips every dot: 4.1.9 becomes 419. Tracing slices in the right order is what lets you trust a utility someone else wrote before you point it at production.",
        },
        hints: [
          "First decide which whitespace token the split returns, then track what each successive operation does to it.",
          "The [1:] removes exactly one leading character; the replace deletes every dot from whatever remains.",
          "Strip the marker letter, then remove the separators — the digits survive in their original order.",
        ],
        guidewalk: [
          "Identify which whitespace token the split returns.",
          "Apply the slice that removes the marker letter.",
          "Apply the replace that deletes the separators.",
          "Write the surviving characters in order.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "FND-104-L3",
        idx: 3,
        title: "Automation Patterns: Wordlists, Logs, Service Clients",
        brief: "Assemble the three patterns every operator reuses.",
        theory: [
          {
            type: "p",
            text: "Three reusable shapes cover most operator automation: **generators** that produce candidate values (authorized password audits run on mutated wordlists, not guesses), **parsers** that turn messy logs into records, and **clients** that speak a small line protocol to a service you are testing. They share one skeleton: iterate, transform, emit.",
          },
          {
            type: "code",
            lang: "python",
            caption: "Rule-based expansion for an authorized password audit",
            code: `base = "autumn"
years = ("23", "24", "25")
words = [base + y for y in years]                # suffix
words += [w.capitalize() for w in words]         # case fold
words += [w.replace("mm", "rn") for w in words]   # shape twins
print(len(words))`,
          },
          {
            type: "p",
            text: "The parser pattern is filter, extract, aggregate: keep the lines that matter, pull the field that matters, accumulate into a number or a Counter. Emit one record per line so sort and uniq can post-process downstream — machine-shaped output is a courtesy to your future self at three in the morning.",
          },
          {
            type: "code",
            lang: "python",
            caption: "A tiny client for a simulated line protocol",
            code: `with socket.create_connection(("10.10.10.7", 9001)) as s:
    f = s.makefile("r")
    for line in f:
        if line.startswith("CHALLENGE:"):
            s.sendall(b"ACK\\n")`,
          },
          {
            type: "p",
            text: "**Pacing** is part of the design, not an afterthought: rate limits and IDS signatures key on speed and uniformity, so a sleep in the loop is the difference between traffic that blends and a burst that pages someone. Batch your writes, checkpoint progress to a file, and make every loop idempotent — a re-run after a crash should continue, not duplicate.",
          },
          {
            type: "list",
            items: [
              "Emit machine-shaped output — one record per line, no prose mixed into data",
              "Every script takes --help and a --dry-run; the reviewer is you, later",
              "Checkpoint to disk so a killed run resumes instead of restarting",
              "Log locally to a file; stdout carries data, stderr carries the story",
            ],
          },
        ],
        task: {
          prompt:
            "Your baseline script reads this web access sample:\n\n10.10.10.53 GET /api/v1/status 200 210\n10.10.10.53 POST /login 401 148\n10.10.10.7 GET /api/v1/orders 304 505\n10.10.10.9 GET /index 200 890\n10.10.10.7 GET /api/v1/users 200 905\n\nand runs:\n\nvals = [int(line.split()[-1]) for line in log if \"GET /api\" in line]\nprint(sum(vals) // len(vals))\n\nWhat does it print?",
          format: "A single integer.",
          example: "e.g. if the matching sizes were 200 and 400 the script would print 300",
        },
        answer: {
          type: "input",
          accepted: ["540"],
          explain:
            "Three lines survive the filter — the GETs to /api paths — with last-field sizes 210, 505 and 905. The sum is 1620, the count is three, and floor division yields 540: the per-request payload baseline the script exists to produce, computed from the log you were handed.",
        },
        hints: [
          "First decide which lines the membership test keeps — the field order matters as much as the filter.",
          "The matching lines are the three GETs to API paths; the last whitespace field on each is the byte size.",
          "Total the three sizes, then use the count of matching lines as the divisor with floor division.",
        ],
        guidewalk: [
          "Apply the filter to each line and collect the matches.",
          "Read the final field of each matching line as an integer.",
          "Sum the collected values and count the matches.",
          "Apply floor division of the total by the count.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "FND-104-L4",
        idx: 4,
        title: "Capstone: Predict the Operator Script",
        brief: "Execute a script on paper against live captured data.",
        theory: [
          {
            type: "p",
            text: "The capstone habit of the whole course: **hand execution**. Real operators read code the way accountants read ledgers — tracing state line by line against real input — because it catches the off-by-one before it costs an engagement. The pattern to trace is always filter, capture, compute: which rows survive, what state they fill, what arithmetic the last line performs.",
          },
          {
            type: "code",
            lang: "python",
            caption: "The session-span reporter pattern — trace it on paper, always",
            code: `def secs(t):
    h, m, s = map(int, t.split(":"))
    return h * 3600 + m * 60 + s
rows = [l.split() for l in log]
sel = [r for r in rows if r[1] == "alice"]
print(secs(sel[-1][0]) - secs(sel[0][0]))`,
          },
          {
            type: "table",
            head: ["Trace step", "The question you ask", "What you write down"],
            rows: [
              ["Read the filter", "Which rows survive, in what order?", "Their indices or values"],
              ["Unpack the fields", "Which index holds which column?", "A tiny mapping note"],
              ["Call the helpers", "What goes in, what must come out?", "Intermediate numbers"],
              ["Final arithmetic", "Which order do the operands land in?", "The result, in units"],
            ],
          },
          {
            type: "p",
            text: "The classic trace-killers, in order of frequency: the negative index selecting the LAST match rather than the first; string-versus-integer type mismatches that only explode at the subtraction; iteration order that everyone assumes is insertion order; and timestamps crossing midnight where the hour field resets. Each of those four has ended an engagement somebody documented.",
          },
          {
            type: "list",
            items: [
              "Hand-trace any script before it touches a host you do not own",
              "Write the intermediate values down — memory is not a debugging tool",
              "Test the predicate against a row that should fail it, not only one that passes",
              "Trace with the exact data the target produced, never synthetic replacements",
            ],
          },
          {
            type: "p",
            text: "State the units before the number and you will never misreport: seconds past midnight inside the helper, the difference at the end, and the unit named again in the report line. Half the timing mistakes in real engagements are unit mistakes — minutes reported as seconds, or local time treated as the same clock on every host in the estate.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Why the report cares",
            text: "A finding that says \"the account was active for exactly this span\" is worth ten times one that says \"the account was active for a while\" — the span is what the SOC correlates against badge and VPN logs.",
          },
        ],
        task: {
          prompt:
            "The engagement tool records session events:\n\n08:58:03 alice session-open\n08:59:12 jdoe session-open\n09:00:44 alice session-close\n09:03:40 bob session-open\n09:07:12 jdoe session-close\n\nThe span reporter runs:\n\nrows = [l.split() for l in log]\nsel = [r for r in rows if r[1] == \"jdoe\"]\ndef secs(t):\n    h, m, s = map(int, t.split(\":\"))\n    return h * 3600 + m * 60 + s\nprint(secs(sel[-1][0]) - secs(sel[0][0]))\n\nWhat does it print?",
          format: "A single integer of seconds.",
          example: "e.g. events at 01:00:00 and 01:04:30 would print 270",
        },
        answer: {
          type: "input",
          accepted: ["480"],
          explain:
            "The filter keeps exactly jdoe's two events — 08:59:12 and 09:07:12 — which convert to 32352 and 32832 seconds past midnight. The span is the difference: 480 seconds, eight minutes the report will attribute to that account and the SOC will correlate against badge logs.",
        },
        hints: [
          "Decide which rows survive the filter, then check what the negative index selects among them.",
          "Convert both surviving timestamps fully to seconds past midnight before subtracting — minutes do not carry themselves.",
          "The span is the difference between that user's close event and open event; expect a clean round number of seconds.",
        ],
        guidewalk: [
          "Run the filter by hand and list the rows that survive.",
          "Mark which surviving row is first and which is last.",
          "Convert both timestamps to seconds past midnight with the helper's formula.",
          "Subtract and submit the span in seconds.",
        ],
        xp: 130,
        minutes: 40,
      },
    ],
    assessment: {
      title: "FND-104 Certification Check",
      questions: [
        {
          q: "In bash, ${var^^} expands to what?",
          options: ["The value lowercased", "The value uppercased", "The value's length", "The value with its suffix stripped"],
        },
        {
          q: "What does `set -euo pipefail` change about a script?",
          options: [
            "It traces execution with xtrace",
            "It aborts on errors, unset variables and failing pipe members",
            "It exports every variable",
            "It runs the script as root",
          ],
        },
        {
          q: "In Python 3, socket.recv() hands you which type?",
          options: ["str", "bytes that must be decoded", "int", "a file object"],
        },
        {
          q: "What does awk '{print $1}' emit for the line '10.10.10.7 sshd'?",
          options: ["10.10.10.7", "sshd", "the whole line", "an error, awk needs -F"],
        },
        {
          q: "Why throttle an automated sweep with sleep?",
          options: [
            "TCP requires a delay between connections",
            "It blends with baseline traffic and avoids rate-limit and IDS triggers",
            "Bash cannot loop faster than the shell can fork",
            "It improves the accuracy of the results",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Double carets map every character to uppercase; the comma form lowercases." },
        { idx: 1, why: "Fail-fast semantics: unhandled errors stop the run instead of cascading silently." },
        { idx: 1, why: "Sockets are byte streams; decode before any string operation or it throws." },
        { idx: 0, why: "Fields are numbered from one and split on whitespace by default." },
        { idx: 1, why: "Machine-speed uniformity is itself a signature; paced traffic looks like background noise." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
];
