import type { CourseSeed } from "./types";

/**
 * Network & AD path — seed courses NET-301..NET-304.
 * Every task answer is DERIVED by applying the taught method to data supplied
 * in the task prompt (scan excerpts, topologies, trust graphs, inventories).
 * The accepted answer string never appears verbatim in theory, hints,
 * guidewalk or task fields of its own lesson.
 */
export const NET_AD_COURSES: CourseSeed[] = [
  {
    slug: "NET-301",
    code: "NET-301",
    title: "Recon & Scanning",
    level: "easy",
    summary:
      "Build a complete picture of a target network before touching a single payload: passive OSINT and DNS harvesting, nmap's scan types and timing, service fingerprinting, and the version-to-advisory workflow that turns banners into an attack plan.",
    hours: 4,
    lessons: [
      {
        id: "NET-301-L1",
        idx: 1,
        title: "Passive Recon: DNS, CT Logs & the OSINT Mindset",
        brief: "Harvest a target's footprint from public sources without sending it a single packet.",
        theory: [
          {
            type: "p",
            text: "Passive recon is collection without contact. Everything gathered in this phase comes from third parties — DNS infrastructure, certificate logs, public archives — so the target's own logs stay silent about you. The tradeoff is patience: you assemble a picture of names, addresses and infrastructure from fragments, and every fragment gets attributed with source and timestamp so the eventual active phase starts from a map instead of a guess. On this platform the practice estate is the synthetic trainlab.example domain.",
          },
          {
            type: "p",
            text: "DNS is the richest single passive source. A zone's record set answers the questions an operator actually asks: where does a name live, who handles the mail, which services were published for clients to find, and who operates the naming infrastructure. Enumerate before you interpret — pull every record type you can legitimately see, then reason about what the pattern implies about the organization behind it.",
          },
          {
            type: "table",
            head: ["Record type", "What it answers", "Operator takeaway"],
            rows: [
              ["A / AAAA", "where a name resolves", "addresses for later reachability checks"],
              ["MX", "which hosts receive the zone's mail", "often the Exchange-class servers — prime targets"],
              ["TXT", "verification strings and operator notes", "sometimes leaks internal hostnames and tooling"],
              ["CNAME", "alias chains", "the real name behind a marketing alias"],
              ["NS", "who serves the zone", "the DNS operators and their hosting"],
              ["SRV", "where a published service lives", "service locations such as _ldap._tcp entries"],
            ],
          },
          {
            type: "code",
            lang: "bash",
            caption: "Passive DNS collection against the synthetic target",
            code: `# query only public infrastructure; the target sees nothing
dig A www.trainlab.example
dig MX trainlab.example
dig TXT trainlab.example
dig SRV _ldap._tcp.trainlab.example
# certificate transparency search for issued names:
#   crt.sh style lookup: https://crt.sh/?q=trainlab.example`,
          },
          {
            type: "p",
            text: "Certificate transparency closes the DNS blind spot: every certificate a public CA issues is written to append-only public logs, and those logs are searchable by anyone. Organizations routinely request certificates for hostnames they never publish in DNS — internal portals, staging systems, forgotten admin panels — and the log entries surface those names anyway. Cross-referencing certificate names against DNS answers is how a quiet estate map is built: names visible in one source, in both sources, or in neither.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Passive is a budget, not a cloak",
            text: "Your queries still hit DNS resolvers and log-search services — third parties can see your interest in the target. Blend in: normal cadence, shared resolvers, no gratuitous re-querying of the same names on a loop.",
          },
          {
            type: "list",
            items: [
              "Every hostname found is a future scan target — log it with source and timestamp",
              "Distinguish what is known from what is reachable; they are different sets",
              "Overlap between sources is signal: a name in both DNS and the certificate log is live infrastructure",
              "Stop collecting when new queries stop returning new names",
            ],
          },
        ],
        task: {
          prompt: `Passive collection against trainlab.example (authorized synthetic estate) returns:

DNS answers:
  www.trainlab.example        IN A   10.10.10.20
  mail.trainlab.example       IN A   10.10.10.25
  vpn.trainlab.example       IN A   10.10.10.31
  intranet.trainlab.example   IN A   10.10.10.44

Certificate transparency log entries (issued certificates):
  portal.trainlab.example     issued 2024-03-04
  vpn.trainlab.example        issued 2024-02-26
  dev.trainlab.example        issued 2024-04-05
  api.trainlab.example        issued 2024-03-11
  staging.trainlab.example    issued 2024-02-19

How many distinct hostnames are visible across the two sources combined? Count each hostname once, even where it appears in both.`,
          format: "A single integer.",
          example: "e.g. you would reply 6 if six distinct hostnames were visible",
        },
        answer: {
          type: "input",
          accepted: ["8"],
          explain:
            "The DNS answers expose four names and the certificate log five more; vpn.trainlab.example appears in both and must be counted exactly once. The union is therefore eight distinct hostnames: www, mail, vpn, intranet, portal, dev, api and staging.",
        },
        hints: [
          "Treat the two sources as sets to be merged — a name that shows up in both must still be counted exactly once.",
          "Column the DNS names first, then walk the certificate entries and append only the names not already listed.",
          "The overlapping name is the one both resolved by DNS and issued a certificate — the merged column is what gets counted.",
        ],
        guidewalk: [
          "Extract every hostname from the DNS section into one list.",
          "Walk the certificate transparency entries, appending only names not already on the list.",
          "Count the merged list — the shared name appears once.",
        ],
        xp: 100,
        minutes: 30,
      },
      {
        id: "NET-301-L2",
        idx: 2,
        title: "The nmap Deep Dive",
        brief: "Pick scan types, timing templates and NSE scripts deliberately instead of firing defaults.",
        theory: [
          {
            type: "p",
            text: "nmap answers three questions in order: which hosts are alive, which ports answer, and what is behind them. Each answer comes from a different scan phase — host discovery, port scanning, then version detection and scripts — and each phase has flags that trade speed, accuracy and stealth. Reading the tool this way beats memorizing flag tables: every scan you run should be justifiable as this phase, this tradeoff, and no more.",
          },
          {
            type: "table",
            head: ["Scan type", "How it works", "Tradeoff"],
            rows: [
              ["-sS (SYN scan)", "half-open handshake: SYN, read SYN/ACK, send RST", "stealthier and fast; needs privileged sockets"],
              ["-sT (connect scan)", "completes the full TCP handshake", "compatible everywhere; every connection lands in the OS logs"],
              ["-sV (version scan)", "interrogates open ports with service fingerprints", "loud probing, but the payoff is product-and-version evidence"],
              ["-sU (UDP scan)", "empty probes, waiting on ICMP or responses", "slow — rate-limited ICMP makes closed ports chatty and open ports silent"],
              ["-sA (ACK scan)", "probes used to map firewall rule sets", "useful for ACL discovery; never identifies listeners"],
            ],
          },
          {
            type: "p",
            text: "Timing templates compress the dial between paranoid and insane: -T0 spreads probes across minutes to slide under rate-based alerting, -T3 is the balanced default, and -T5 throws caution away — fast sweeps of large ranges will drop packets and light up anomaly dashboards. For scoped engagement work the sane choice is a moderate template with a full port range, accepting a longer runtime in exchange for accuracy and a quieter profile.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "Deliberate scans against the synthetic target",
            code: `# full TCP range, moderate cadence, with version evidence
nmap -sS -sV -p- -T4 10.10.10.44
# UDP essentials only — rate-limited protocols first
nmap -sU -p 53,123,500 10.10.10.44
# scripted follow-up, safe categories only
nmap -sV --script "default and safe" 10.10.10.44`,
          },
          {
            type: "p",
            text: "The Nmap Scripting Engine attaches interrogations to scan results: categories like auth, broadcast, discovery, safe and vuln scope what runs, and --script selects them. Conceptually each script is a small structured question asked of a service — version-aware checks that enrich the port table with host-level facts shown as indented lines under the port. The discipline: run the safe categories during recon, and reserve intrusive scripts for targets you already understand.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "The target sees all of it",
            text: "A SYN scan is quieter than a connect scan but still paints firewall logs. Version probes are unmistakable interrogations. Scope, cadence and a reason for every flag are what keep recon inside the rules of engagement.",
          },
        ],
        task: {
          prompt: `Command run: nmap -sS -sV -p- 10.10.10.44 (synthetic target trainlab-file02.trainlab.example)

Nmap scan report for trainlab-file02.trainlab.example (10.10.10.44)
Host is up (0.0011s latency).
Not shown: 65525 closed tcp ports (conn-refused)

PORT     STATE      SERVICE       VERSION
21/tcp   filtered   ftp
22/tcp   filtered   ssh
23/tcp   filtered   telnet
25/tcp   filtered   smtp
53/tcp   filtered   domain
80/tcp   filtered   http
110/tcp  filtered   pop3
443/tcp  open       https        Apache httpd 2.4.46
445/tcp  open       netbios-ssn  Samba smbd 4.6.2
3306/tcp open       mysql        MySQL 8.0.23

How many TCP ports does this report show in the filtered state?`,
          format: "A single integer.",
          example: "e.g. you would reply 5 if five ports were filtered",
        },
        answer: {
          type: "input",
          accepted: ["7"],
          explain:
            "The filtered rows are ports 21, 22, 23, 25, 53, 80 and 110 — probes dropped by a middlebox rather than refused by the host. The three services that answered (443, 445 and 3306) are open, and the 65525 closed ports live only in the summary line, not in the table.",
        },
        hints: [
          "The STATE column is the whole game: open, filtered and closed are three different fates for a probed port.",
          "Filtered means something between you and the port dropped the probe; closed means the host itself refused it — count only the first.",
          "Tally the table rows whose STATE reads filtered, and leave the closed-ports summary line out of your count.",
        ],
        guidewalk: [
          "Find the port table and read down the STATE column.",
          "Mark each row whose state is filtered; the closed-ports summary above the table is not a row.",
          "Count your marked rows.",
        ],
        xp: 110,
        minutes: 35,
      },
      {
        id: "NET-301-L3",
        idx: 3,
        title: "Service Fingerprinting & the Version-to-Advisory Workflow",
        brief: "Turn a version banner into a verified affected-range match — and know when it is not one.",
        theory: [
          {
            type: "p",
            text: "An open port proves a listener, not an identity. Version detection interrogates each open port with graded probes until a product and version answer back. That banner evidence is what the rest of the engagement leans on — exploits, hardening checks and advisory triage all key off the product-version pair — which is why operators demand exact strings and treat guessed versions as rumors.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "The banner-to-advisory loop, synthetically",
            code: `# from exact banner to candidate flaws
searchsploit apache 2.4
searchsploit vsftpd 2.3.4
searchsploit proftpd 1.3.5
# then: confirm the affected range in the vendor advisory,
# and only then score exploitability`,
          },
          {
            type: "list",
            items: [
              "Capture the exact product and version string from the probe output",
              "Look the pair up in exploit databases and advisory indexes",
              "Read the affected range as an inclusive bound, then place the bannered version inside or outside it",
              "Check the patch level and build suffix before trusting the match",
              "Score exploitability: authentication required, reachability, crash risk",
            ],
          },
          {
            type: "table",
            head: ["Banner", "Class of flaw", "Reference to pull"],
            rows: [
              ["Apache httpd 2.4.48-and-earlier", "path traversal", "CVE-2021-41773"],
              ["vsftpd 2.3.4", "backdoor in a specific build", "CVE-2011-2523"],
              ["ProFTPD 1.3.5", "remote code execution via mod_copy", "CVE-2015-3306"],
            ],
          },
          {
            type: "p",
            text: "The failure mode of this workflow is boundary blindness. A claim like 'this build is vulnerable' is meaningless until you know the affected range: if the range is 2.4.48-and-earlier, a banner of 2.4.46 sits inside it while 2.4.50 sits outside a different boundary in the same advisory family. Compare version components numerically, honor 'and earlier' as an inclusive ceiling, and treat any product-name mismatch — OpenSSH is not dropbear — as no-match.",
          },
          {
            type: "callout",
            tone: "info",
            title: "A banner is a lead, not a verdict",
            text: "Advisory indexes lag reality, builds backport fixes silently, and vendors renumber releases. Confirm with a second source before claiming a match, and never fire an exploit off a banner alone — the lab confirms, and the report cites.",
          },
        ],
        task: {
          prompt: `Version scan against trainlab-app01.trainlab.example (10.10.10.25), authorized synthetic target:

PORT      SERVICE      PRODUCT       VERSION
21/tcp    ftp          vsftpd        2.3.4
22/tcp    ssh          OpenSSH       8.4
25/tcp    smtp         Exim          4.86
80/tcp    http         Apache httpd  2.4.46
110/tcp   pop3         Dovecot       2.2.36
143/tcp   imap         Dovecot       2.2.36
443/tcp   ssl/https    Apache httpd  2.4.46
445/tcp   netbios-ssn  Samba smbd    4.6.2
3306/tcp  mysql        MySQL         8.0.23
5432/tcp  postgresql   PostgreSQL    12.1
8080/tcp  http-proxy   Tomcat        8.5.51

Advisory feed excerpt (synthetic CERT feed; "affected" = at or below the bound):
  Apache httpd    affected 2.4.48 and earlier
  vsftpd          affected 2.3.4 and earlier
  OpenSSH         affected 8.4 and earlier
  Dovecot         affected 2.2.36 and earlier
  Samba smbd      affected 4.6.2 and earlier
  MySQL           affected 8.0.23 and earlier
  Tomcat          affected 8.5.51 and earlier
  Exim            affected 4.85 and earlier
  PostgreSQL      affected 12.0 and earlier

How many of the fingerprinted listening services fall inside an affected range? Count each port row, not each distinct product.`,
          format: "A single integer.",
          example: "e.g. you would reply 6 if six rows matched",
        },
        answer: {
          type: "input",
          accepted: ["9"],
          explain:
            "Matching rows: vsftpd 2.3.4, OpenSSH 8.4, both Apache rows at 2.4.46, both Dovecot rows at 2.2.36, Samba 4.6.2, MySQL 8.0.23 and Tomcat 8.5.51 — nine port rows in all. Exim 4.86 and PostgreSQL 12.1 sit just above their feed bounds of 4.85 and 12.0, so those rows are outside.",
        },
        hints: [
          "Match on the product and version pair, and remember the same product on two ports counts as two rows.",
          "Read each feed line as an inclusive ceiling; compare version components numerically before deciding a row is in or out.",
          "Two products in this report sit just above their feed ceilings — those are the rows to leave out of the tally.",
        ],
        guidewalk: [
          "List each port row with its product and version beside it.",
          "For every product, find its feed line and place the bannered row inside or outside the inclusive bound.",
          "Count the rows placed inside — a product on two ports contributes two rows.",
        ],
        xp: 120,
        minutes: 40,
      },
      {
        id: "NET-301-L4",
        idx: 4,
        title: "Capstone: Read a Full Scan Like an Operator",
        brief: "Extract the right count from a mixed TCP/UDP scan excerpt without miscounting states.",
        theory: [
          {
            type: "p",
            text: "A full scan excerpt is several reports stapled together: a TCP table, a UDP table, sometimes script output, and summary lines that describe thousands of ports you never see individually. Operators read the structure first — which section am I in, what does a row in this section mean — and only then extract numbers. Misreads almost always come from cross-section contamination: counting UDP rows into a TCP question, or counting a summary line as if it were a row.",
          },
          {
            type: "table",
            head: ["Output section", "What its rows mean", "Classic misread"],
            rows: [
              ["TCP table", "one row per probed-and-reported TCP port", "counting filtered rows as open"],
              ["UDP table", "one row per probed UDP port, often open|filtered", "treating open|filtered as open"],
              ["Summary line", "a count of closed ports not shown individually", "adding it to the table tally"],
              ["Script block", "host-level facts from the script engine", "mistaking it for port rows"],
            ],
          },
          {
            type: "p",
            text: "State semantics decide everything. Open means the port answered positively; filtered means a middlebox swallowed the probe; open|filtered on UDP means silence — ambiguous, because open UDP services often stay silent by design. Every counting question resolves to one discipline: filter rows to the section in question, keep only the state in question, then count rows and nothing else.",
          },
          {
            type: "list",
            items: [
              "Rank the open listeners by the age of their version evidence",
              "Run the version-to-advisory workflow on every banner worth pursuing",
              "Note which listeners authenticate and which answer without credentials",
              "Pick the entry point with the best exploitability score and the lowest crash risk",
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Excerpts are evidence",
            text: "Timestamp, hash and store every scan excerpt — findings must cite reproducible outputs, and the difference between open, filtered and open|filtered is exactly the kind of detail that survives into the report.",
          },
        ],
        task: {
          prompt: `Full excerpt from the engagement (synthetic, authorized):

Command: nmap -sS -sV -sU -p 22,80,443,445,3389,5985,8080,U:53,123,500,514 10.10.10.33

Nmap scan report for trainlab-dc01.trainlab.example (10.10.10.33)
Host is up (0.0011s latency).

PORT      STATE         SERVICE        VERSION
22/tcp    open          ssh            OpenSSH 8.4
80/tcp    open          http           Apache httpd 2.4.49
443/tcp   open          ssl/https      Apache httpd 2.4.49
445/tcp   open          netbios-ssn    Samba smbd 4.3.11
3389/tcp  open          ms-wbt-server  Microsoft Terminal Services
5985/tcp  open          http           Microsoft HTTPAPI httpd 2.0
8080/tcp  filtered      http-proxy

PORT      STATE         SERVICE
53/udp    open|filtered domain
123/udp   open|filtered ntp
500/udp   open|filtered isakmp
514/udp   open|filtered syslog

Host script results:
| smb2-security-mode:
|   3.1.1: Message signing enabled and required

How many TCP ports are open on this host? UDP rows and the script block do not count.`,
          format: "A single integer.",
          example: "e.g. you would reply 5 if five TCP ports were open",
        },
        answer: {
          type: "input",
          accepted: ["6"],
          explain:
            "The TCP table holds six rows in the open state — ssh, both web listeners, netbios, the terminal service and WinRM — while 8080/tcp is filtered, and every UDP row is open|filtered in a different table that the question excludes.",
        },
        hints: [
          "Separate the excerpt into its TCP table, its UDP table and the script block before counting anything.",
          "The question asks only about the TCP section's open state — one row in that table is neither open nor a TCP listener worth counting.",
          "Keep the state column strict: the UDP section's open|filtered rows belong to a different state and a different table.",
        ],
        guidewalk: [
          "Locate the TCP port table and set the UDP table and script block aside.",
          "Read down the state column and keep only rows that say open.",
          "Count those rows.",
        ],
        xp: 150,
        minutes: 45,
      },
    ],
    assessment: {
      title: "NET-301 Certification Check",
      questions: [
        {
          q: "Which DNS record type tells you which hosts receive a domain's mail?",
          options: ["The A record", "The MX record", "The TXT record", "The SOA record"],
        },
        {
          q: "Why does certificate transparency help enumerate hostnames that DNS never publishes?",
          options: [
            "Public CAs log every issued certificate, including ones for unpublished internal names",
            "CT logs mirror the zone's full record set by design",
            "CT logs publish the private keys of issued certificates",
            "CT logs only contain wildcard certificates",
          ],
        },
        {
          q: "Which nmap scan type completes the full TCP three-way handshake against every probed port?",
          options: ["A SYN scan (-sS)", "A connect scan (-sT)", "A UDP scan (-sU)", "An ACK scan (-sA)"],
        },
        {
          q: "Which timing template makes nmap as fast and as loud as it can possibly be?",
          options: ["-T0, paranoid", "-T1, sneaky", "-T3, normal", "-T5, insane"],
        },
        {
          q: "A UDP port in your report shows open|filtered. What does that state actually mean?",
          options: [
            "The port is confirmed open",
            "The port is confirmed filtered",
            "No response came back, so open and filtered are indistinguishable",
            "The host actively refused the probe",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "MX records name the mail exchangers for the zone — usually the Exchange-class servers, and prime targets." },
        { idx: 0, why: "Issued certificates are logged publicly even when the names are never published in DNS, which is what makes CT a subdomain goldmine." },
        { idx: 1, why: "The connect scan finishes the handshake the SYN scan deliberately aborts — compatible everywhere, but noisier." },
        { idx: 3, why: "-T5 trades accuracy and stealth for raw speed — the template that lights up anomaly dashboards." },
        { idx: 2, why: "Open UDP services often stay silent, so silence cannot distinguish an open port from a filtered one." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "NET-302",
    code: "NET-302",
    title: "Network Exploitation & Pivoting",
    level: "medium",
    summary:
      "From a foothold to the whole internal estate: choosing exploits that will not burn the box, building SSH tunnels and dynamic relays, understanding local name-resolution poisoning as a defender would, and picking the right pivot hop through a segmented network.",
    hours: 5,
    lessons: [
      {
        id: "NET-302-L1",
        idx: 1,
        title: "Choosing Exploits: Public, Private, and the Crash Question",
        brief: "Run a candidate exploit through the pre-fire gate before it ever touches production.",
        theory: [
          {
            type: "p",
            text: "An exploit is a bet placed against someone else's production system. The bet has three odds: does the target's exact build sit inside the flaw's affected range, will the process survive the payload, and does the engagement's risk budget allow the attempt at all. Public exploits — database entries and framework modules — are heavily signatured and fast-patched, but at least they are battle-tested; private stash code is quiet and unsigned, and you personally QA every line of what it touches.",
          },
          {
            type: "table",
            head: ["Source", "Strength", "Weakness"],
            rows: [
              ["Public exploit databases", "findable, reviewed, reproducible", "IDS signatures and fast patching"],
              ["Framework modules", "reliable wrappers, flexible options", "the loudest defaults in the business"],
              ["Vendor advisories and PoCs", "accurate affected boundaries", "proof-of-concept code, not production QA"],
              ["Private stash", "no public signature", "you own the crash risk entirely"],
            ],
          },
          {
            type: "list",
            items: [
              "Version match: the bannered build must sit inside the advisory's affected range",
              "Crash history: read the code and its issue history for hard crashes on this build class",
              "Lab reproduction: land it on a matching synthetic build before anything else",
              "Exit plan: know the rollback and the client-notification path for high-risk payloads",
            ],
          },
          {
            type: "p",
            text: "Crash math is engagement math. A service that restarts cleanly is a bump the SOC logs once; a service that dies and stays dead is an incident, a scope conversation, and possibly a finding nobody asked for. That is why crash history is a gate condition rather than a footnote: candidates that hard-crash their own issue trackers do not get the benefit of the doubt on a client's box.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "The banner decides, the lab confirms",
            text: "Firing at a version you only believe matches is how services die. The gate exists precisely because 'probably affected' and 'confirmed inside the range' are different bets with very different blast radii.",
          },
        ],
        task: {
          prompt: `Exploit triage against FILE-SRV in the synthetic TRAINLAB estate. Ten candidates, with the attributes the pre-fire gate cares about:

ID       Version match?    Crash history           Lab-reproduced
EXP-12   yes               none reported           yes
EXP-21   yes               none reported           yes
EXP-23   yes               none reported           yes
EXP-28   no (older build)  none reported           yes
EXP-32   yes               none reported           yes
EXP-35   yes               hard crash reported     no
EXP-38   yes               none reported           yes
EXP-40   no (newer build)  none reported           no
EXP-45   yes               none reported           yes
EXP-52   yes               none reported           no

How many candidates clear every condition of the taught pre-fire gate?`,
          format: "A single integer.",
          example: "e.g. you would reply 4 if four candidates cleared all conditions",
        },
        answer: {
          type: "input",
          accepted: ["6"],
          explain:
            "EXP-12, EXP-21, EXP-23, EXP-32, EXP-38 and EXP-45 clear all three gate conditions. EXP-28 and EXP-40 fail the version match, EXP-35 carries a reported hard crash with no lab reproduction, and EXP-52 has never been reproduced in the lab.",
        },
        hints: [
          "The gate is a conjunction — a candidate must clear every column, and one failed condition disqualifies it outright.",
          "Wrong-build candidates fail immediately, no matter how clean their crash-history and lab columns look.",
          "A reported crash history is disqualifying on its own, and so is a candidate that has never been lab-reproduced.",
        ],
        guidewalk: [
          "Write the gate's conditions as column headings: version, crash history, lab.",
          "Walk the table and check every candidate against all three columns at once.",
          "Count the candidates with three clean checks.",
        ],
        xp: 100,
        minutes: 30,
      },
      {
        id: "NET-302-L2",
        idx: 2,
        title: "Tunnels, Forwarding, and Dynamic Relays",
        brief: "Pick the right SSH idiom — local forward, remote forward, or dynamic SOCKS relay — for each reachability problem.",
        theory: [
          {
            type: "p",
            text: "After the first foothold, the limiting resource is reachability: segments you cannot route to, services listening on addresses your box has no path toward. An SSH session on the pivot host solves this three ways, and the idioms are worth separating cleanly, because choosing the wrong one wastes a loud, long-lived session on a problem it cannot actually solve.",
          },
          {
            type: "table",
            head: ["Idiom", "Direction", "Solves"],
            rows: [
              ["Local forward (-L)", "a remote endpoint appears on your loopback", "reaching exactly one fixed internal service"],
              ["Remote forward (-R)", "your local service appears on the pivot's side", "letting the internal network reach something you host"],
              ["Dynamic relay (-D)", "a SOCKS proxy through the pivot", "routing many tools at many destinations"],
            ],
          },
          {
            type: "code",
            lang: "bash",
            caption: "The three idioms against synthetic targets",
            code: `# bring the internal database listener to your loopback via the pivot
ssh -L 9901:10.10.11.51:3306 operator@10.10.10.33
# expose your local web service to the pivot's network
ssh -R 9903:localhost:80 operator@10.10.10.33
# dynamic relay: any SOCKS-aware tool, any internal destination
ssh -D 1080 operator@10.10.10.33
proxychains4 smbclient -L //10.10.11.40 -N`,
          },
          {
            type: "p",
            text: "The dynamic relay is the general-purpose instrument: the SSH session becomes a SOCKS proxy, and every connection a SOCKS-aware tool opens gets routed from the pivot instead of from your box. Tools that do not speak SOCKS get wrapped by a proxy-chain helper that silently points them at the relay. The cost profile matters: a relay is a single long-lived session whose traffic volume and destination pattern are visible to anyone watching the pivot's egress.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Tunnels are sessions, and sessions are evidence",
            text: "A forward is a standing banner that says this host talks to that address, for as long as the tunnel lives. Keep lifetimes short, prefer pivots that already speak to your destinations, and tear down relays the moment the objective is met.",
          },
        ],
        task: {
          prompt: `You hold a session on PIVOT-01 (10.10.10.33) inside the synthetic TRAINLAB estate. Four requirements arrive:

(a) An analyst on your box must query the internal database listener at 10.10.11.51 on the MySQL port 3306.
(b) You must run many tools against many internal addresses you cannot enumerate in advance, routing each tool's traffic through the pivot.
(c) An internal host must reach a web service that runs on your own workstation over HTTP on port 80.
(d) You must reach exactly one admin interface at 10.10.11.40 on the WinRM port 5985 from your box.

Applying the taught mapping of idioms — local forward brings one fixed remote endpoint to your side, remote forward exposes your local service to the pivot's side, dynamic relay routes arbitrary destinations through the pivot — how many of these requirements are best met with a LOCAL forward?`,
          format: "A single integer.",
          example: "e.g. you would reply 3 if three requirements fit a local forward",
        },
        answer: {
          type: "input",
          accepted: ["2"],
          explain:
            "Requirements (a) and (d) each name one fixed internal endpoint that must appear on your side — the local-forward idiom. Requirement (b) is the dynamic relay's signature, many unknown destinations, and requirement (c) calls for the remote forward, which points the internal network back at your workstation.",
        },
        hints: [
          "Classify each requirement by its shape: one fixed remote endpoint, arbitrary destinations, or a service on your own box that others must reach.",
          "The requirement about spraying unenumerable tools across many addresses is the dynamic relay's signature, not a fixed forward's.",
          "The requirement that asks the internal network to reach back to your workstation is the reverse-facing idiom — count it out.",
        ],
        guidewalk: [
          "Lay the taught mapping beside the requirements: local, remote, dynamic.",
          "For each requirement, ask whether it names one fixed endpoint, arbitrary endpoints, or your own workstation as the service host.",
          "Mark the fixed-endpoint-to-your-side cases and count them.",
        ],
        xp: 115,
        minutes: 35,
      },
      {
        id: "NET-302-L3",
        idx: 3,
        title: "Local Name-Resolution Poisoning (Concepts)",
        brief: "Understand why link-local resolution fallback betrays authentication, and which controls actually stop it.",
        theory: [
          {
            type: "p",
            text: "When a Windows machine fails to resolve a name through DNS, it does not stop — it falls back to link-local resolution: LLMNR, multicast name queries on UDP 5355; NBT-NS, NetBIOS broadcasts on UDP 137; and mDNS on UDP 5353 for link-local naming. The protocol trust model is the flaw: any host on the segment may answer, and the asker believes the answer. This lesson is deliberately conceptual — understand the failure, the defenses and the detections, not a relay walkthrough.",
          },
          {
            type: "p",
            text: "The attack class is poison-and-relay, taught here as a concept: an answering host claims a name it does not own, the victim sends authentication toward that host, and relay concepts push the captured material onward to a real service. What makes the class dangerous is that the victim participates willingly — no exploit, no payload, just protocols doing what they were designed to do in an era that assumed a friendly link.",
          },
          {
            type: "table",
            head: ["Protocol", "Transport", "Resolves", "The real fix"],
            rows: [
              ["LLMNR", "UDP 5355 multicast", "single-label hostnames on the link", "disable it by policy; DNS-only resolution"],
              ["NBT-NS", "UDP 137 broadcast", "NetBIOS names to addresses", "disable NetBIOS over TCP/IP"],
              ["mDNS", "UDP 5353 multicast", "link-local names", "restrict it to segments that need it"],
            ],
          },
          {
            type: "list",
            items: [
              "Disable the legacy resolution protocols by policy — the fallback simply disappears",
              "Enforce SMB signing so relayed material fails integrity verification",
              "Enforce LDAP signing on directory bindings",
              "Hunt the pattern: workstations answering name queries, failed lookups spiking before odd authentication",
            ],
          },
          {
            type: "p",
            text: "In ATT&CK terms this family is adversary-in-the-middle, T1557. The detections that matter are behavioral: a workstation that suddenly answers many name queries, authentication attempts from hosts that have no business authenticating elsewhere, and the pairing of a failed lookup immediately preceding an unexpected session. Defenders who kill the fallback protocols by policy remove the precondition entirely.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Signing is the counterweight",
            text: "Where SMB signing is enforced, relayed authentication fails verification — the poison can still answer, but the relay leg dies. Policy, not tooling, closes this class.",
          },
        ],
        task: {
          prompt: `Segment audit excerpt for the TRAINLAB.LOCAL kiosk VLAN (synthetic estate). Eight Windows hosts, as the audit tool reports them:

Host          LLMNR    NBT-NS    SMB signing
RECEPTION-PC  on       on        not required
FIN-PC        on       off       not required
HR-PC         off      on        not required
IT-PC         off      off       not required
OPS-PC        on       off       required
LEGAL-PC      off      on        required
SALES-PC      on       on        not required
WH-PC         off      off       required

Per the taught concept, a poison-and-relay capture can succeed against a host only if a legacy link-local resolver (LLMNR or NBT-NS) is enabled AND SMB signing is not enforced. How many of these hosts meet both conditions?`,
          format: "A single integer.",
          example: "e.g. you would reply 6 if six hosts were exposed",
        },
        answer: {
          type: "input",
          accepted: ["4"],
          explain:
            "RECEPTION-PC, FIN-PC, HR-PC and SALES-PC have a legacy resolver live and no signing enforcement. IT-PC and WH-PC have no legacy resolver to poison, while OPS-PC and LEGAL-PC keep a resolver but enforce signing — which breaks the relay leg.",
        },
        hints: [
          "Exposure here is a conjunction: a legacy resolver must be live and signing must not be enforced — either half failing drops the host.",
          "A host with both legacy resolvers off cannot be coaxed into trusting a rogue answer at all, whatever its signing column says.",
          "Signing enforcement ruins relayed material — every host that requires it drops out of the exposed set even with a resolver live.",
        ],
        guidewalk: [
          "For each host, check whether LLMNR or NBT-NS is on — the resolver half of the condition.",
          "Pair that with the signing column; both halves must hold for exposure.",
          "Tally the hosts where both halves hold.",
        ],
        xp: 130,
        minutes: 40,
      },
      {
        id: "NET-302-L4",
        idx: 4,
        title: "Capstone: Choosing the Pivot",
        brief: "Trace a segmented network's rules and pick the shortest relay chain to the crown jewel.",
        theory: [
          {
            type: "p",
            text: "Pivot selection is a graph problem with consequences. Each candidate next hop is scored on reachability (what the foothold can already talk to), utility (what the candidate can reach that nothing else can), cost (the OPSEC signature of the relay you must build there), and risk (what it means to lose or expose that host). The output of the reasoning is a chain, and the chain's length is itself a cost: every extra relay is another credential, another log source, another failure mode.",
          },
          {
            type: "table",
            head: ["Pivot archetype", "Why it tempts", "Why it burns"],
            rows: [
              ["File server", "broad SMB reach and uptime", "every packet is business-critical; loss is felt in minutes"],
              ["Admin workstation", "interactive sessions and cached credentials", "the most watched machines in the estate"],
              ["Backup server", "reach toward everything, rarely monitored", "tampering risks destroying recovery options"],
              ["Jump host", "a documented gateway into the core segment", "built to log everything, on purpose"],
            ],
          },
          {
            type: "list",
            items: [
              "Start from the foothold's actual reachability — rules, not intentions",
              "Intersect each reachable host's own permissions with the target's reachable-from set",
              "Prefer the host whose rules name the target directly; it shortens the chain",
              "Reject paths through heavily-logged gateways unless nothing shorter exists",
            ],
          },
          {
            type: "p",
            text: "Hop semantics need discipline too: count one hop per relay traversed, including the final connection into the target — because that final hop is where the objective actually happens. A path that looks richer can be worse: quiet relays beat logged ones, and a chain that ends in a blocked port is not a chain at all, it is a detour with extra credentials exposed along the way.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Chain length is liability",
            text: "Every relay multiplies fingerprints: new sessions, new credential material in memory, new places to make a mistake. The shortest sufficient chain is the professional answer, not the most clever one.",
          },
        ],
        task: {
          prompt: `TRAINLAB internal estate, engagement-approved. Segments and rules as documented:

- DMZ VLAN (10.10.10.0): WEB-SRV (10.10.10.10) — your foothold, a Linux web server.
- IT VLAN (10.10.11.0): FS-01 (10.10.11.40) file server; ADMIN-WS (10.10.11.55) admin workstation; PRINT-01 (10.10.11.60) print server.
- CORE VLAN (10.10.13.0): DB-01 (10.10.13.51) crown-jewel database; DC-01 (10.10.13.10) domain controller; JUMP-01 (10.10.13.40) jump host.

Firewall/ACL rules (the complete list):
- WEB-SRV may reach IT VLAN hosts on SMB (port 445) and WinRM (port 5985) only.
- ADMIN-WS may reach CORE VLAN on RDP (port 3389) — to JUMP-01 only.
- FS-01 may reach CORE VLAN on MySQL (port 3306) — to DB-01 only.
- PRINT-01 may reach CORE VLAN on DNS (port 53) only.
- JUMP-01 may reach all CORE VLAN hosts on RDP.
- DC-01 accepts no interactive sessions from the IT VLAN or the DMZ.

What is the minimum number of relay hops between your foothold on WEB-SRV and DB-01? Count one hop per relay traversed, including the final connection into DB-01.`,
          format: "A single integer (hop count).",
          example: "e.g. you would reply 3 if three hops were needed",
        },
        answer: {
          type: "input",
          accepted: ["2"],
          explain:
            "WEB-SRV reaches FS-01 over SMB under the DMZ rules, and FS-01 alone holds a rule that names DB-01 directly on MySQL — so the chain WEB-SRV → FS-01 → DB-01 traverses one intermediate relay plus the final connection. The ADMIN-WS route is legal but longer: WEB-SRV → ADMIN-WS → JUMP-01 → DB-01.",
        },
        hints: [
          "Start from what the foothold's rules actually permit, and follow only rules that name real destinations.",
          "The admin workstation path is legal but chains through extra relays — measure its whole length before comparing.",
          "Exactly one IT host holds a rule naming the database itself; the shortest chain runs through that host.",
        ],
        guidewalk: [
          "List what WEB-SRV may reach under the DMZ rules: which IT hosts, on which ports.",
          "From each reachable IT host, list which CORE destinations its own rules permit.",
          "Find the chain that names DB-01 and count one hop per relay traversed, final connection included.",
        ],
        xp: 150,
        minutes: 45,
      },
    ],
    assessment: {
      title: "NET-302 Certification Check",
      questions: [
        {
          q: "A public exploit matches the target's version exactly but has a reported history of hard crashes on that build class. Per the taught pre-fire gate you should:",
          options: [
            "Fire it — the version match is enough",
            "Treat it as disqualified until it is reproduced cleanly on a matching lab build",
            "Fire it during business hours so staff can reboot the service",
            "Fire it and keep a second exploit ready",
          ],
        },
        {
          q: "Which SSH idiom lets one pivot carry many tools to many different internal destinations?",
          options: ["A local forward (-L)", "A remote forward (-R)", "A dynamic SOCKS relay (-D)", "A plain terminal session"],
        },
        {
          q: "What does enforcing SMB signing do to relayed authentication?",
          options: [
            "Nothing — it is purely a performance setting",
            "It makes relayed sessions fail integrity verification, breaking the relay leg of the attack class",
            "It disables NBT-NS resolution on the host",
            "It encrypts file contents at rest",
          ],
        },
        {
          q: "Which protocol family resolves names by link-local multicast when DNS fails?",
          options: ["LLMNR", "ARP", "ICMP redirects", "DHCP options"],
        },
        {
          q: "In the pivot capstone, why did the route through the file server win over the admin workstation path?",
          options: [
            "It had more open services",
            "It was the only host holding a rule that named the database directly, giving the shortest relay chain",
            "It ran older software with more exploits available",
            "It sat in the DMZ next to the foothold",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "The gate treats crash history as disqualifying until a clean lab reproduction proves the build class survives the payload." },
        { idx: 2, why: "The dynamic relay turns the SSH session into a SOCKS proxy that routes any number of tools to any destination the pivot can reach." },
        { idx: 1, why: "Signed sessions carry an integrity guarantee the relayed copy cannot reproduce, so the relay leg fails instead of authenticating." },
        { idx: 0, why: "LLMNR is the multicast fallback that trusts whoever answers on the link — the precondition of the whole poison-and-relay class." },
        { idx: 1, why: "FS-01's rule named DB-01 directly, so the chain ran foothold → file server → database with one intermediate relay." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "NET-303",
    code: "NET-303",
    title: "Active Directory Attacks",
    level: "hard",
    summary:
      "The enterprise attack surface in full: how AD domains, OUs and trusts interlock, why Kerberos misconfigurations leak offline-crackable material, how ACL grants chain into attack paths, and how to reason from a rights graph to the shortest route to domain dominance.",
    hours: 6,
    lessons: [
      {
        id: "NET-303-L1",
        idx: 1,
        title: "AD Structure: Domains, OUs, Trusts, and the Kerberos Exchange",
        brief: "Read a forest's shape and count its trust edges without confusing members, OUs or transitivity.",
        theory: [
          {
            type: "p",
            text: "Active Directory organizes an enterprise the way a filing system organizes a bureaucracy. Domains are the security boundaries — one namespace, one database of objects, one Kerberos realm. Inside them, organizational units group users and computers for policy application and delegation. Above them, trees join contiguous namespaces into a forest, and the forest is where trust is born: every domain in a forest trusts every other through transitive parent-child bonds by default.",
          },
          {
            type: "table",
            head: ["Component", "What it holds", "Why offense cares"],
            rows: [
              ["Domain", "all objects for one namespace", "the Kerberos realm, and the boundary credentials stop at"],
              ["Organizational unit", "grouped users and computers, policy links", "where delegation and tiering should live"],
              ["Trust", "a relationship between domains", "the road privileges travel — and escape — along"],
              ["Domain controller", "the directory database and the KDC", "the host whose compromise is game over"],
            ],
          },
          {
            type: "p",
            text: "Trusts come in flavors with different blast radii. Parent-child trusts inside a tree are transitive and two-way; shortcut trusts are manual optimizations of long transitive paths; external trusts point outside the forest and are often one-way; forest trusts join two roots transitively. The word that matters is transitive — if A trusts B and B trusts C, A can reach C through B — because reachability through a chain of trusts is a property attackers compute and defenders forget.",
          },
          {
            type: "p",
            text: "Kerberos is the authentication fabric over all of it. The exchange runs in legs: a client proves identity to the KDC with pre-authenticated material and receives a ticket-granting ticket (a TGT, sealed under the krbtgt key); the client presents the TGT to request a service ticket for a named SPN; the service ticket travels to the service, which can verify it without ever consulting the domain controller. Every attack concept later in this course is a deformation of one leg of that flow.",
          },
          {
            type: "list",
            items: [
              "Count domains, not member servers — a server is an object, not a trust endpoint",
              "Each named link between domains is one trust edge — link style does not merge edges",
              "Transitive reachability through a chain is a derived property, not an extra edge",
              "OUs and groups are containers and memberships, never trust endpoints",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Forest = one schema, many domains",
            text: "A forest trust joins roots; a parent-child trust joins a root to a child named below it. Both are single edges in the graph, whatever their very different reach semantics.",
          },
        ],
        task: {
          prompt: `Estate description for the synthetic TRAINLAB forest:

- Forest root: TRAINLAB.LOCAL.
- Child domains: EAST.TRAINLAB.LOCAL and WEST.TRAINLAB.LOCAL — each a parent-child trust with the root.
- A shortcut trust exists between EAST.TRAINLAB.LOCAL and WEST.TRAINLAB.LOCAL.
- A forest trust joins TRAINLAB.LOCAL with the RESEARCH.EXAMPLE forest root.
- A one-way external trust joins TRAINLAB.LOCAL with PARTNER.EXTERNAL.
- Organizational units: HR, IT, OPS (containers only). Member servers: FILE-01, SQL-01 (objects only).
- Analysts note EAST users can reach WEST resources through the root's transitive bonds.

How many trust relationships does this description contain?`,
          format: "A single integer.",
          example: "e.g. you would reply 3 if three trusts were described",
        },
        answer: {
          type: "input",
          accepted: ["5"],
          explain:
            "Five edges: two parent-child bonds (root-EAST and root-WEST), the EAST-WEST shortcut, the forest trust to RESEARCH.EXAMPLE, and the one-way external trust to PARTNER.EXTERNAL. The transitive-reach note describes derived reachability, not a created relationship, and OUs and member servers are never trust endpoints.",
        },
        hints: [
          "A trust is an edge between exactly two domains — count edges, and set aside servers, OUs and groups entirely.",
          "Each link style in the description — parent-child, shortcut, forest-level, external — contributes exactly one edge here.",
          "The analysts' note about reaching resources through the root is derived reachability, not a relationship somebody created — leave it out.",
        ],
        guidewalk: [
          "Underline every pair of domains the text explicitly links.",
          "Set aside containers, member servers and the transitive-reachability note — none are edges.",
          "Count the underlined pairs.",
        ],
        xp: 120,
        minutes: 40,
      },
      {
        id: "NET-303-L2",
        idx: 2,
        title: "Kerberos Weak Spots: AS-REP Roasting and Kerberoasting",
        brief: "Spot the account configurations that turn the Kerberos exchange into offline crackable material.",
        theory: [
          {
            type: "p",
            text: "Two famous weaknesses deform the Kerberos exchange into a password-cracking pipeline. The shared root cause: parts of the exchange are encrypted under a key derived from an ordinary account's password, so any obtainable material sealed under that key can be attacked offline — no further interaction with the domain, no alarms on the domain controller, just hash-grinding at the attacker's leisure.",
          },
          {
            type: "p",
            text: "AS-REP roasting preys on accounts where pre-authentication is not required. Normal accounts prove who they are before the KDC answers; accounts flagged to skip pre-auth hand out an AS-REP to anyone who asks, and part of that reply is encrypted under the account's own key. Legacy service accounts and forgotten test users carry this flag for reasons nobody remembers anymore. The exposure is entirely a hygiene failure — an audit finds it in minutes.",
          },
          {
            type: "p",
            text: "Kerberoasting preys on service tickets. Any authenticated user may request a service ticket for any registered SPN — that is by design, so clients can reach services. The returned ticket is encrypted under the service account's key, so the account's password strength becomes the only barrier between the requestor and an offline cracking target. The classic victim is a service account with a human-friendly password; the fix is machine-managed passwords with real entropy.",
          },
          {
            type: "table",
            head: ["Weak spot", "Precondition", "The real fix"],
            rows: [
              ["AS-REP roasting", "the skip-preauth flag set on an account", "audit the flag holders and enforce pre-auth everywhere"],
              ["Kerberoasting", "an SPN on a user account with a weak password", "random managed passwords, gMSA-style, with rotation"],
              ["Ticket theft", "tickets cached on a host that gets compromised", "protect ticket caches and the hosts that hold them"],
            ],
          },
          {
            type: "code",
            lang: "powershell",
            caption: "Defender-side audit surface (read-only)",
            code: `# who is skipping pre-authentication? (roastable, flavor one)
Get-ADUser -LDAPFilter '(msDS-UserDontNeedKDCPreAuth=TRUE)'
# which user accounts hold SPNs? (roastable, flavor two)
Get-ADUser -LDAPFilter '(servicePrincipalName=*)' -Properties servicePrincipalName`,
          },
          {
            type: "callout",
            tone: "warn",
            title: "Cracking happens off-target",
            text: "Neither flavor needs a second packet toward the domain controller after the first request — the grinding happens on the attacker's own hardware. That is why the fix is never detection, always configuration: strong service passwords, managed where possible, and the skip-preauth flag extinct.",
          },
        ],
        task: {
          prompt: `Account inventory from an audit export of TRAINLAB.LOCAL (synthetic):

Account         SPN registered?      Pre-auth required?
svc-web         http/trainweb        yes
svc-db          mssql/traindb        yes
svc-backup      backup/trainfs       yes
svc-report      report/trainrpt      yes
helpdesk-jane   none                 yes
temp-legacy     none                 NO — flag set
old-scanner     none                 NO — flag set
administrator   none                 yes
svc-mail        none                 yes

Per the taught criteria, an account is roastable if it has an SPN registered (kerberoasting surface) OR has pre-authentication not required (AS-REP surface). How many accounts in this inventory are roastable?`,
          format: "A single integer.",
          example: "e.g. you would reply 4 if four accounts were roastable",
        },
        answer: {
          type: "input",
          accepted: ["6"],
          explain:
            "Roastable accounts: svc-web, svc-db, svc-backup and svc-report via registered SPNs, plus temp-legacy and old-scanner via the skipped pre-auth flag. The remaining three hold no SPN and require pre-auth, so they offer neither surface.",
        },
        hints: [
          "This is a disjunction: either condition alone pushes an account into the roastable set.",
          "Service accounts with registered SPNs fall to the ticket-request flavor even when their pre-auth column is perfectly healthy.",
          "From the no-SPN rows, keep only the ones whose pre-auth flag is explicitly off — those belong to the other flavor.",
        ],
        guidewalk: [
          "Split the inventory into rows with an SPN and rows without.",
          "From the no-SPN rows, keep the ones whose pre-auth is not required.",
          "Add both groups together, counting each account once.",
        ],
        xp: 130,
        minutes: 40,
      },
      {
        id: "NET-303-L3",
        idx: 3,
        title: "ACL Abuse and Attack-Path Logic",
        brief: "Grade ACL grants into takeover-grade and situational, then think in paths, not point-in-time rights.",
        theory: [
          {
            type: "p",
            text: "Active Directory is a permissions graph wearing an org chart's clothes. Every object carries an ACL; some rights let a principal control another object outright, and a chain of such rights is an attack path. Tooling of the BloodHound style ingests the graph and computes shortest paths, but the operator's actual skill is edge-reading: looking at a grant and knowing instantly whether it is takeover-grade, situational, or noise.",
          },
          {
            type: "table",
            head: ["Right", "What it buys", "Grade"],
            rows: [
              ["GenericAll", "full control of the target — password resets, membership, attribute writes", "immediate takeover"],
              ["WriteDACL", "rewrite the target's ACL, then grant yourself everything", "immediate takeover"],
              ["WriteOwner", "become the owner, then rewrite the ACL", "immediate takeover"],
              ["ForceChangePassword", "reset the target's password and become them", "immediate takeover"],
              ["GenericWrite", "edit attributes — script paths, group links, delegation config", "situational"],
              ["AddMember (on groups)", "insert yourself into the group's privileges", "situational"],
              ["ReadGMSAPassword", "read a managed service account's current password", "situational to immediate, context decides"],
            ],
          },
          {
            type: "p",
            text: "Delegation concepts live on the same graph. Unconstrained delegation lets a computer hold the forwarded tickets of everyone who logs onto it — a hoard of identity material sitting on one host. Constrained delegation scopes what the account may impersonate and to which services; its resource-based variant flips the direction — the resource itself records who may act on its behalf — so write access to that attribute is write access to an impersonation license. All of it reduces to: some attribute somewhere lists who may become whom.",
          },
          {
            type: "list",
            items: [
              "Enumerate the graph once, then think in edges: who has what on whom",
              "Weight edges by right grade — cheap takeover-grade edges beat clever situational chains",
              "Follow group memberships as edges: membership is inherited privilege",
              "The engagement headline is the shortest path to the crown jewel, not the longest attack story",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "BloodHound names it, you grade it",
            text: "Shortest-path computation is graph traversal — the tooling just renders the directory visibly. What it cannot do for you is grade the edges it walks, and grading is the tradecraft.",
          },
        ],
        task: {
          prompt: `Grant table from a BloodHound-style export of TRAINLAB.LOCAL (principal → target → right):

helpdesk        → jane          → GenericAll
helpdesk        → svc-web       → GenericWrite
it-support      → file-cluster  → ForceChangePassword
it-support      → svc-db        → WriteDACL
operator-bob    → svc-backup    → WriteOwner
operator-bob    → report-group  → AddMember
auditor-mia     → jane          → ForceChangePassword
auditor-mia     → svc-report    → GenericWrite
night-shift     → svc-print     → GenericAll
night-shift     → svc-scan      → WriteDACL
contractor-kim  → svc-web       → WriteOwner
auditor-mia     → file-cluster  → GenericAll

Using the taught grading, how many of these grants confer an IMMEDIATE takeover right on the target?`,
          format: "A single integer.",
          example: "e.g. you would reply 5 if five grants were immediate-grade",
        },
        answer: {
          type: "input",
          accepted: ["9"],
          explain:
            "Immediate-grade rows: GenericAll on jane, ForceChangePassword on file-cluster, WriteDACL on svc-db, WriteOwner on svc-backup, ForceChangePassword on jane, GenericAll on svc-print, WriteDACL on svc-scan, WriteOwner on svc-web and GenericAll on file-cluster — nine grants. The GenericWrite and AddMember rows are situational-grade and excluded.",
        },
        hints: [
          "Sort the taught rights into the two grades first: the outright-seizure family versus the situational family.",
          "The seizure family here is full control, permission rewrites, ownership changes and forced resets — walk the table and bucket rows by family.",
          "Attribute edits and group-insertion rights are the situational family — exclude them from this count.",
        ],
        guidewalk: [
          "Write the immediate-grade family of rights on one side and the situational family on the other.",
          "Bucket each grant row by its right.",
          "Count the rows in the immediate bucket.",
        ],
        xp: 140,
        minutes: 45,
      },
      {
        id: "NET-303-L4",
        idx: 4,
        title: "Capstone: The Shortest Path to the Crown",
        brief: "Turn a rights-exchange description into a graph and count the edges to domain dominance.",
        theory: [
          {
            type: "p",
            text: "The capstone format is a rights description in prose: who has what on whom. Operators convert it into nodes and directed edges, discard the grants that lead nowhere, and count the edges of the shortest chain from an entry principal to the crown — typically the domain itself, or whoever holds domain-equivalent rights over it. The number that comes out is the engagement's headline: the length of the shortest attack path.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Conceptual path notation, defender-export style",
            code: `# edges written as grants: principal --right--> target
intern        --GenericAll-->  file-admin
file-admin    --WriteDACL-->   backup-admin
backup-admin  --replication rights--> the-domain`,
          },
          {
            type: "list",
            items: [
              "One grant, one directed edge — principal to target",
              "A dead end is a grant whose target holds no onward grants toward the crown",
              "Entry points offered to you (like helpdesk rights over the entry principal) are not part of the path you walk forward",
              "Count every edge traversed from the entry to the node that already rules the domain",
            ],
          },
          {
            type: "p",
            text: "Edge weighting refines the walk: takeover-grade grants travel faster than situational ones because they skip whole stages of abuse — a forced password reset is one action, while an attribute write may need a follow-up chain before it matters. When two chains tie in length, the tie breaks toward the chain whose edges are all takeover-grade, because every situational edge is another place the path can break in the field.",
          },
          {
            type: "p",
            text: "Crowns deserve explicit definition before counting edges: in most enterprises the crown is the domain object itself — ownership or replication rights over it — or membership in whatever the client calls its tier-zero administrator grouping. Fixing the crown before walking edges prevents the classic capstone mistake of counting a path that ends one edge short of real power, which reads as a win and delivers nothing.",
          },
          {
            type: "p",
            text: "Verification discipline closes the lesson: a computed shortest path is a hypothesis about the directory, not a fact about it. Grants resolve through group nesting that exports flatten, rights age out of currency, and some edges are conditional on constraints the graph never carried. Verify each edge before claiming the chain — the attack path in the report must survive a re-run of the collection.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "The crown is usually the domain",
            text: "Tier-zero membership, replication rights, and ownership of the domain object are all crowns — the shortest path to any of them is what the client actually needs to know.",
          },
        ],
        task: {
          prompt: `Attack-path export for TRAINLAB.LOCAL, described as grants:

- kiosk-guest has GenericAll on web-admin.
- web-admin has WriteDACL on exchange-admin.
- exchange-admin holds replication rights over the domain.
- kiosk-guest also has GenericWrite on file-admin — file-admin holds no onward grants.
- helpdesk has ForceChangePassword on kiosk-guest.
- file-admin has GenericWrite on print-queue — print-queue holds no onward grants.

What is the length of the shortest attack path from kiosk-guest to control of the domain? Count each grant traversed as one edge.`,
          format: "A single integer (edge count).",
          example: "e.g. you would reply 4 if the chain needed four edges",
        },
        answer: {
          type: "input",
          accepted: ["3"],
          explain:
            "The chain is kiosk-guest → GenericAll → web-admin → WriteDACL → exchange-admin → replication rights → the domain: three edges. The GenericWrite grants on file-admin and print-queue are dead ends, and the helpdesk grant points backward at the entry principal rather than forward toward the crown.",
        },
        hints: [
          "Model every principal and target as nodes, and each stated grant as a directed edge — then look for chains.",
          "The attribute-edit grants that end on file-admin and print-queue go nowhere — drop dead ends before counting.",
          "Walk from the entry principal across one grant at a time until you stand on the principal that already rules the domain; count the grants you crossed.",
        ],
        guidewalk: [
          "Draw nodes for every principal and target named in the export.",
          "Add one directed edge per stated grant, dropping the grants whose targets hold no onward edges.",
          "Walk the chain from the entry principal to the domain-ruling principal and count the edges crossed.",
        ],
        xp: 160,
        minutes: 45,
      },
    ],
    assessment: {
      title: "NET-303 Certification Check",
      questions: [
        {
          q: "What does a transitive parent-child trust chain imply?",
          options: [
            "You can only reach the child domain directly",
            "Authentication can chain through trusted domains toward resources deeper in the tree",
            "Kerberos can be skipped entirely",
            "The forest schema is shared with the child only",
          ],
        },
        {
          q: "Which account setting creates the AS-REP roasting exposure?",
          options: [
            "A registered SPN on the account",
            "Kerberos pre-authentication not required",
            "A password over twenty characters",
            "Membership in the Domain Admins group",
          ],
        },
        {
          q: "Why can an ordinary authenticated user perform kerberoasting?",
          options: [
            "Anyone may request a service ticket for any SPN, and the ticket is encrypted under the service account's key",
            "Kerberos grants everyone read access to the domain database",
            "Service tickets are stored world-readable in the SAM",
            "SPNs are public keys, not account names",
          ],
        },
        {
          q: "Which ACL right lets a principal rewrite a target object's permissions?",
          options: ["GenericWrite", "WriteOwner", "WriteDACL", "AddMember"],
        },
        {
          q: "In the shortest-path capstone, why was the GenericWrite grant on file-admin ignored?",
          options: [
            "GenericWrite is never useful to an attacker",
            "Its target held no onward grants — a dead end on the route to the domain",
            "It was inherited rather than directly granted",
            "The export was stale",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Transitivity chains authentication through each trusted domain in turn — reachability that defenders routinely underestimate." },
        { idx: 1, why: "Without the pre-auth step, the KDC hands out an AS-REP to anyone who asks, and part of it is sealed under the account's own key." },
        { idx: 0, why: "Ticket requests are open to any authenticated user by design; the flaw is that the ticket is crackable when the service account's password is weak." },
        { idx: 2, why: "WriteDACL is permission to rewrite the target's ACL — the attacker simply grants themselves GenericAll." },
        { idx: 1, why: "A grant whose target offers no onward edges cannot advance the path; shortest-path logic discards it." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "NET-304",
    code: "NET-304",
    title: "Post-Exploitation & C2 Fundamentals",
    level: "hard",
    summary:
      "Everything after the shell lands: enumerate a host like a local, know where Windows keeps its secrets as a defender's risk list, understand beacon C2 architecture from sleep to malleable profiles, and make the OPSEC-correct call under detection pressure.",
    hours: 5,
    lessons: [
      {
        id: "NET-304-L1",
        idx: 1,
        title: "Host Enumeration After Landing",
        brief: "Sweep a landed Windows host read-only: context, processes, services, tasks, and credential locations.",
        theory: [
          {
            type: "p",
            text: "The first minutes on a box decide the next hours. Enumeration at this stage is read-only reconnaissance of your new surroundings: who you are in the host's eyes (identity, groups, privileges), what is running (processes and their owners), what runs privileged without a console (services and scheduled tasks), what survives reboots (autostart persistence), and where credentials live on this machine. Read-only matters: enumeration should cost nothing while it learns everything.",
          },
          {
            type: "table",
            head: ["Target", "Read it with", "Why it matters"],
            rows: [
              ["Your context", "whoami /all", "identity, groups and privileges decide what you can already touch"],
              ["Processes", "tasklist /svc", "what protects the host — and what runs as more than you"],
              ["Services", "sc query", "privilege carriers and third-party software with its own history"],
              ["Scheduled tasks", "schtasks /query", "privileged execution slots, sometimes pointed at weak paths"],
              ["Credential locations", "registry and DPAPI surfaces", "the next lesson's entire subject"],
            ],
          },
          {
            type: "code",
            lang: "text",
            caption: "The read-only sweep (synthetic host)",
            code: `whoami /all
tasklist /svc
schtasks /query /fo LIST /v
net localgroup administrators`,
          },
          {
            type: "list",
            items: [
              "The task executes as a privileged account",
              "Its action points into a writable directory — Temp folders and user-writable ProgramData subfolders",
              "The binary there is replaceable by whoever can write the folder",
              "The fix: privileged tasks must act only from locked-down paths",
            ],
          },
          {
            type: "p",
            text: "Credential locations close the sweep: the registry autologon setting, DPAPI-protected blobs, cached material and the LSASS process are all places this host remembers secrets. Enumerate their presence now — the next lesson grades them as a defender's risk list, and the enumeration output you keep becomes the evidence a hardening finding cites.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Living off the land, briefly",
            text: "Built-in enumeration inherits trusted tooling and writes nothing — but every query lands in some log. Batch the sweep, then stop: repeated sweeps are a behavioral signature all their own.",
          },
        ],
        task: {
          prompt: `Enumeration excerpt from the landed host TRAINLAB\\OPER-WS (synthetic, authorized):

Scheduled tasks (schtasks /query, trimmed):

TaskName         Run As    Command
health-check     SYSTEM    C:\\Windows\\System32\\wbem\\wmihealth.exe
db-maintenance   SYSTEM    C:\\Temp\\dbmaint.exe
log-rotate       SYSTEM    C:\\Windows\\System32\\logrot.exe
av-sync          SYSTEM    C:\\Program Files\\Vendor\\avsync.exe
backup-index     SYSTEM    C:\\Temp\\idx.exe
cache-clean      SYSTEM    C:\\Windows\\System32\\cleancache.exe
license-monitor  SYSTEM    C:\\ProgramData\\Scripts\\mon.exe
metrics-flush    SYSTEM    C:\\Temp\\metrics.exe
report-push      SYSTEM    C:\\Program Files\\Vendor\\push.exe

Per the taught hijack criteria — privileged run-as plus an action path inside a user-writable directory (Temp folders and writable ProgramData subfolders qualify; Windows roots and Program Files do not) — how many of these tasks execute from a writable path?`,
          format: "A single integer.",
          example: "e.g. you would reply 2 if two tasks ran from writable paths",
        },
        answer: {
          type: "input",
          accepted: ["4"],
          explain:
            "Writable-path tasks: db-maintenance, backup-index and metrics-flush under Temp, plus license-monitor under the writable ProgramData subfolder — and every one of them already runs as SYSTEM, so each meets both halves of the hijack criteria. The Windows-root and Program Files actions are locked down.",
        },
        hints: [
          "Apply both halves of the criteria: the run-as column must be privileged, and the path must be user-writable.",
          "Locked-down Windows roots and vendor directories under Program Files are the negative path families in this excerpt.",
          "The Temp folder and the writable ProgramData subfolder are the positive path families — tally the tasks whose commands live there.",
        ],
        guidewalk: [
          "Check the run-as column — the criteria need tasks running with the host's highest privilege.",
          "Sort each command path into the taught writable versus locked-down families.",
          "Count the tasks in the writable family.",
        ],
        xp: 110,
        minutes: 35,
      },
      {
        id: "NET-304-L2",
        idx: 2,
        title: "Where Windows Keeps Secrets (A Defender's Risk List)",
        brief: "Grade the credential stores on a landed host by what an admin-level attacker could actually extract.",
        theory: [
          {
            type: "p",
            text: "This lesson is deliberately written from the defender's chair. The question it asks of every store: if an attacker reaches administrator on this host, what credential material becomes reachable? Grading stores by that question produces a shrink list — the concrete hardening work that makes post-exploitation poorer — and it teaches offense exactly where the fuel is, without walking through any extraction.",
          },
          {
            type: "table",
            head: ["Store", "What it holds", "Exposure grade"],
            rows: [
              ["LSASS process memory", "interactive logon material — hashes, tickets, occasionally cleartext", "crown: reachable at admin unless the process is protected"],
              ["Registry autologon", "a literal password string whenever autologon is enabled", "crown: cleartext by design"],
              ["LSA secrets", "service account passwords stored reversibly, an autologon copy", "high: readable at admin"],
              ["SAM database", "local account verifiers", "high: crackable material"],
              ["Cached domain logons", "offline verifier material from prior logons", "medium: crackable, and stale"],
              ["DPAPI user blobs", "browser and credential-manager secrets", "high only if the user's key material is also reachable"],
            ],
          },
          {
            type: "p",
            text: "DPAPI deserves its own paragraph: user secrets sealed under the data-protection API are protected by master keys bound to the user's credentials. The blob alone is not the exposure — the exposure is blob plus the user's key material (or password) on the same host. That pairing is why a compromised user context upgrades the grade of every DPAPI secret that user owns, and why defenders treat 'blob present' as a conditional finding rather than a verdict.",
          },
          {
            type: "list",
            items: [
              "Kill autologon everywhere it survives — it is a stored password, full stop",
              "Protect the LSASS process so admin-on-host no longer means memory access",
              "Rotate service accounts whose secrets live in LSA secrets",
              "Purge stale cached logons and shorten their retention",
            ],
          },
          {
            type: "p",
            text: "ATT&CK files this family under credential dumping, with sub-techniques mapping onto each store — LSASS memory, the SAM database, the NTDS database on a domain controller, LSA secrets, and cached logon material. The mapping matters for purple work: each store named in a finding should carry its technique ID so the SOC can check telemetry against exactly the store the finding describes.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "A risk list, not a recipe",
            text: "This platform teaches the map and the hardening. Findings name the store, grade the exposure, and prescribe the shrink — no walkthroughs for extraction, ever.",
          },
        ],
        task: {
          prompt: `Post-landing audit notes for TRAINLAB\\OPER-WS (synthetic):

Artifact                                                 Status
Winlogon autologon string for the backup operator         present, cleartext
LSASS protected-process flag                              not enabled; interactive admin on host
SAM database                                             local verifiers present
Cached domain logons                                     stale verifier material present
LSA secrets                                              one service password stored reversibly
DPAPI blob for the browser vault                         user master key reachable (user context compromised)
Kerberos ticket cache                                    live tickets, usable for pass-the-ticket style reuse
EFS certificate                                          private key not present on this host
BitLocker recovery key                                   sealed in the TPM-backed store

Per the taught grading — immediate exposure means cleartext, crackable verifier material, or a protected-process bypass with admin on the host — how many artifacts expose credential material to an admin-level attacker?`,
          format: "A single integer.",
          example: "e.g. you would reply 5 if five artifacts were exposed",
        },
        answer: {
          type: "input",
          accepted: ["6"],
          explain:
            "Exposed: the autologon cleartext, the unprotected LSASS with admin on the host, the SAM verifiers, the cached logon material, the reversibly stored LSA secret, and the DPAPI vault with its reachable master key. The live ticket is a usable weapon but not offline-crackable secret material, and the keyless EFS certificate and TPM-sealed BitLocker key fail the exposure grade.",
        },
        hints: [
          "Grade each artifact by extractability: cleartext and crackable verifier material count, bare usability does not.",
          "A live ticket is a weapon, not a secret to grind offline — it fails this particular grade.",
          "Hardware-bound material and keyless certificates also fail — count only what an admin attacker can actually turn into credentials.",
        ],
        guidewalk: [
          "For each artifact, ask what material an admin-level attacker could actually extract.",
          "Sort into exposed (cleartext, crackable, or process-protection bypass) versus not exposed.",
          "Count the exposed side.",
        ],
        xp: 125,
        minutes: 40,
      },
      {
        id: "NET-304-L3",
        idx: 3,
        title: "C2 Architecture: Beacons, Channels, Sleep, and Profiles",
        brief: "Reason about beacon check-ins, channel choice, and profile camouflage as an OPSEC budget problem.",
        theory: [
          {
            type: "p",
            text: "Command and control separates the implant from the operator. The beacon is the client-side poller — it sleeps, wakes, checks in, and carries tasking both ways. The listener is the operator-side endpoint the beacon calls. The channel is the protocol those conversations travel on: HTTP/S blending with browsing, DNS where nothing else egresses, named pipes for host-to-host movement. ATT&CK files the whole discipline under Command and Control, TA0011.",
          },
          {
            type: "table",
            head: ["Concept", "What it is", "OPSEC weight"],
            rows: [
              ["Sleep", "the interval between check-ins", "the heartbeat a SOC can profile — longer is quieter"],
              ["Jitter", "randomized variance around the sleep interval", "defeats steady-beat cadence analytics"],
              ["Channel", "the protocol the beacon speaks", "must blend with the estate's real egress baseline"],
              ["Malleable profile", "the grammar of the traffic — URIs, headers, user-agent, cookies", "the camouflage layer that makes beacon traffic look like app traffic"],
            ],
          },
          {
            type: "list",
            items: [
              "Sleep at or above sixty seconds — anything faster is a fingerprint",
              "A wide jitter window — never a fixed interval",
              "User-agent matching the fleet's actual browser baseline",
              "URI structure mirroring the real application's routes",
              "Certificates that validate against a real, matching domain",
              "Headers consistent with the claimed platform and locale",
              "No raw-IP hosts — the beacon must live behind a real domain",
              "A GET/POST balance that resembles organic browsing",
            ],
          },
          {
            type: "p",
            text: "Channels trade reachability against volume. HTTP/S rides the most common egress path and carries real payload bandwidth, but every session is a logged event. DNS egresses almost everywhere and carries almost nothing — a thin channel that only makes sense for tasking-light, long-haul beacons. Named pipes never leave the host pair, which makes them a lateral-transport feature more than an egress one. The operator matches channel to objective, and the profile to the estate.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Every check-in is a detection opportunity",
            text: "Beacon cadence is the single most-profiled artifact in modern SOC analytics. Sleep and jitter economics — long, randomized intervals over a blending channel — are the difference between a week of quiet tasking and a same-day IOC.",
          },
        ],
        task: {
          prompt: `Malleable-profile excerpt under review (synthetic beacon, engagement-approved):

profile "corporate-cdn":
  sleep 20;                    # fixed interval
  jitter 0;
  user-agent "MSIE 9.0";      # fleet baseline is a current Chrome build
  uri "/cdn/assets/";
  host-header 10.10.10.99;    # raw relay address, no domain
  ssl-verify off;             # accept any certificate
  headers { Accept-Language, Accept, Referer }
  get/post both used, browser-like

The fleet baseline: current Chrome on Windows, TLS to real CDN domains with valid certificates.

Apply the taught profile checklist. How many OPSEC violations does this profile contain?`,
          format: "A single integer.",
          example: "e.g. you would reply 2 if two violations were present",
        },
        answer: {
          type: "input",
          accepted: ["5"],
          explain:
            "Five violations: a twenty-second fixed sleep sits far below the taught floor with no variance; jitter at zero kills the demanded randomization; the MSIE user-agent contradicts the Chrome fleet baseline; the raw-IP host header violates the real-domain rule; and disabled certificate verification fails the validation item. The URI, header set and GET/POST balance all pass.",
        },
        hints: [
          "Lay the checklist beside the profile and mark every line that contradicts its matching item.",
          "Timing and identity both fail here: the cadence is fixed and fast, and the claimed browser does not match the fleet.",
          "The relay destination and the certificate handling violate too — no raw addresses, and validation must stay on.",
        ],
        guidewalk: [
          "Write the taught checklist items beside the profile lines.",
          "Mark each profile line that fails its matching checklist item.",
          "Count the failing lines.",
        ],
        xp: 130,
        minutes: 40,
      },
      {
        id: "NET-304-L4",
        idx: 4,
        title: "Capstone: The OPSEC-Correct Choice",
        brief: "Score four beacon configurations on the taught signature dimensions and choose the one that survives.",
        theory: [
          {
            type: "p",
            text: "The capstone of post-exploitation is choosing correctly under detection pressure. Every option carries a signature: how many events per hour it generates, how anomalous its protocol shape is, whether its identity matches the fleet baseline, and what it leaves behind if it dies mid-engagement. The OPSEC-correct choice is the option whose signature is smallest while the objective still gets met — quietness that fails the objective is not OPSEC, it is just failure wearing a disguise.",
          },
          {
            type: "table",
            head: ["Dimension", "Loud choice", "Quiet choice"],
            rows: [
              ["Cadence", "fixed, fast check-ins", "long sleeps with wide jitter"],
              ["Channel", "raw sockets to bare addresses", "TLS to real domains on the egress baseline"],
              ["Identity", "mismatched user-agent and headers", "fleet-matching browser identity"],
              ["Payload footprint", "droppers written to disk", "memory-resident tasking"],
            ],
          },
          {
            type: "list",
            items: [
              "State the objective in one sentence before comparing options",
              "Score every option on cadence, channel, identity and volume",
              "Reject options that create new logged identities or anomalous protocols outright",
              "Tie-break on reversibility — what must be cleaned up if the engagement ends today",
            ],
          },
          {
            type: "p",
            text: "Scoring works best as a small grid: options down the side, the taught dimensions across the top, and a mark in each cell — quiet, loud, or disqualifying. Two patterns emerge fast. Disqualifying marks kill an option regardless of everything else: an unencrypted channel in a TLS-egress estate, or a check-in rate that outpaces human browsing by orders of magnitude. Surviving options are then separated on the quiet margins — which is where jitter width, domain choice, and identity matching earn their keep.",
          },
          {
            type: "p",
            text: "Tradeoff discipline is the last piece: an option that meets the objective with one more logged event can beat a quieter option that meets it not at all — objective first, then detection budget. Most wrong answers in this space are not reckless; they are options that look quiet on one dimension while failing loudly on another the chooser never scored.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Smallest sufficient footprint",
            text: "OPSEC-correct does not mean invisible — nothing is. It means the smallest footprint that still achieves the objective, chosen deliberately, with every dimension scored rather than assumed.",
          },
        ],
        task: {
          prompt: `Scenario (synthetic TRAINLAB estate, engagement-approved). You need long-haul control of a foothold. Egress permits TLS to the internet plus ordinary DNS; SOC analytics profile beacon cadences and flag raw-address TLS. The fleet baseline is current Chrome on Windows talking to real CDN domains with valid certificates. Choose the beacon configuration, replying with the option's number as a digit:

Option one: a raw TCP socket beacon to a leased address, unencrypted, checking in often.
Option two: an HTTPS beacon to a real domain with a valid certificate, but a fixed short sleep and no jitter.
Option three: an HTTPS beacon to a leased domain with a valid certificate, sleep measured in minutes, wide jitter, fleet-matching user-agent and headers, browser-like GET/POST mix.
Option four: a DNS TXT beacon at high query volume, polling aggressively.

Which option is the OPSEC-correct choice?`,
          format: "A single digit between one and four.",
          example: "if option one were correct you would submit 1",
        },
        answer: {
          type: "input",
          accepted: ["3"],
          explain:
            "Option three is the only configuration that scores cleanly on every taught dimension: a TLS channel to a real-domain destination on the egress baseline, long jittered sleeps that defeat cadence profiling, and a fleet-consistent identity. Option one fails channel and cadence, option two fails cadence despite a good channel, and option four's query volume turns DNS into a siren.",
        },
        hints: [
          "Score every option on the taught dimensions first: cadence, channel, identity and volume.",
          "The unencrypted raw socket and the high-volume DNS channel each trip analytics immediately — eliminate both on channel and volume alone.",
          "Between the TLS options, timing hygiene decides it: one has a fixed fast beat, the other long jittered sleeps with a matching identity.",
        ],
        guidewalk: [
          "Write the rubric's dimensions and score each option on each one.",
          "Eliminate the raw-socket and heavy-DNS options on channel and volume.",
          "Between the TLS options, prefer long jittered timing with a fleet-matching identity — submit that option's number.",
        ],
        xp: 150,
        minutes: 45,
      },
    ],
    assessment: {
      title: "NET-304 Certification Check",
      questions: [
        {
          q: "What does jitter change about a beacon's behavior?",
          options: [
            "The encryption used for tasking",
            "The check-in interval gains randomized variance around the sleep time, defeating steady-beat detection",
            "The channel the beacon speaks",
            "The implant's on-disk file name",
          ],
        },
        {
          q: "When Windows autologon is enabled, where does the literal password live?",
          options: ["The Winlogon registry keys", "The SAM database", "A Kerberos service ticket", "The pagefile only"],
        },
        {
          q: "What is a malleable profile actually for?",
          options: [
            "Compiling the implant binary",
            "Shaping beacon traffic — URIs, headers, user-agent — to mimic the estate's legitimate application traffic",
            "Rotating the listener's certificates",
            "Patching the beacon in memory",
          ],
        },
        {
          q: "Why does the defender's risk list grade LSASS as a crown store?",
          options: [
            "It hosts the print spooler subsystem",
            "It holds interactive logon material — hashes, tickets and sometimes cleartext — in process memory",
            "It stores the machine's BIOS credentials",
            "It is the only cache of policy settings",
          ],
        },
        {
          q: "Which beacon configuration is OPSEC-correct for long-haul control?",
          options: [
            "Raw TCP sockets with fast check-ins",
            "High-volume DNS TXT polling",
            "HTTPS to a real domain with long, jittered sleeps and a fleet-matching identity",
            "An RDP session held open overnight",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Jitter randomizes the check-in interval so the beacon's cadence cannot be fingerprinted as a fixed beat." },
        { idx: 0, why: "The Winlogon keys store the autologon password as a literal string — cleartext by design." },
        { idx: 1, why: "The profile is the camouflage grammar: URIs, headers and user-agent shaped to look like the target's own application traffic." },
        { idx: 1, why: "LSASS holds the material of every interactive logon in memory — the reason protecting the process is a hardening priority." },
        { idx: 2, why: "Long jittered sleeps over TLS to a real domain with a matching identity minimize the per-hour event signature while meeting the objective." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
];
