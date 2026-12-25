import type { WorkbenchSeed } from "./types";

/**
 * 7 workbenches + task specs. `setup` is public tool config;
 * `check` is the SECRET server-side grader spec (never serialized to the client).
 */

export const WORKBENCHES: WorkbenchSeed[] = [
  // ─────────────────────────── 1. TERMINAL ───────────────────────────
  {
    slug: "terminal",
    name: "Shell Range",
    tagline: "A simulated Linux shell with scenario filesystems, scripted services and real commands to earn.",
    icon: "Terminal",
    tasks: [
      {
        id: "TERM-1",
        idx: 1,
        title: "The Operator Drop",
        brief: "You have a foothold on the range box. Someone left an operator note under /home/operator — list the home directory and read it.",
        setup: {
          scenario: "dropsite",
          fs: {
            "/home/operator": ["notes/", "tools/", ".bash_history"],
            "/home/operator/notes": ["flag.txt", "readme.txt"],
            "/home/operator/notes/readme.txt": "Rotating dead-drop. The current note is named after the range itself.",
            "/home/operator/notes/flag.txt": "flag{terminal_drop_note}",
            "/home/operator/tools": ["scan.sh", "enum.py"],
          },
          hosts: {},
          http: {},
        },
        check: { type: "shell-cmd", all: ["cat"], any: ["/home/operator/notes/flag.txt", "notes/flag.txt"] },
        hints: [
          "Start by listing the home directory to see what the previous operator left behind.",
          "The readme tells you the note is named after the range itself — look for a file with that word.",
          "Read the note file with the standard print command.",
        ],
        xp: 100,
      },
      {
        id: "TERM-2",
        idx: 2,
        title: "Full-Port Sweep",
        brief: "Host 10.10.10.23 hides a service on an unusual high port. Run a FULL TCP port scan (all 65535 ports) against it to see the hidden service.",
        setup: {
          scenario: "recon",
          fs: {
            "/home/operator": ["targets.txt"],
            "/home/operator/targets.txt": "10.10.10.23  web-box\n10.10.10.31  dc.trainlab.example\n10.10.10.77  EXCLUDED (ICS)\n",
          },
          hosts: {
            "10.10.10.23": {
              hostname: "web-box",
              os: "Linux 5.x",
              ports: [
                { port: 22, service: "ssh", version: "OpenSSH 8.4p1" },
                { port: 80, service: "http", version: "nginx 1.18.0" },
                { port: 8080, service: "http", version: "TrainApp 2.1 (dev)" },
                { port: 1337, service: "http", version: "BackupSrv 0.9 (unlisted)" },
              ],
            },
          },
          http: {},
        },
        check: { type: "shell-cmd", all: ["nmap"], any: ["-p-", "-p 1-65535", "--port-range 1-65535"] },
        hints: [
          "A default nmap run only covers the top 1000 ports — the interesting service is outside that.",
          "The flag for a full TCP range sweep is -p- (or the explicit 1-65535 range).",
          "Include the target host from your targets file in the same command.",
        ],
        xp: 110,
      },
      {
        id: "TERM-3",
        idx: 3,
        title: "Credentials in the Logs",
        brief: "Deploy logs on this box leak a service password. Grep the log file /var/log/deploy.log for lines containing the word 'password'.",
        setup: {
          scenario: "loghunt",
          fs: {
            "/var/log": ["deploy.log", "syslog"],
            "/var/log/deploy.log":
              "2026-11-30 deploy: pushed release 2.1 to web-box\n2026-11-30 auth: svc_deploy password=S3cur3Dr0p accepted\n2026-12-01 deploy: healthcheck ok\n2026-12-02 auth: svc_deploy password=S3cur3Dr0p accepted\n",
            "/var/log/syslog": "kernel: eth0 link up\ncron: daily rotate finished\n",
          },
          hosts: {},
          http: {},
        },
        check: { type: "shell-cmd", all: ["grep"], any: ["/var/log/deploy.log", "deploy.log"] },
        hints: [
          "The log lives under the classic log directory — cd there or use the full path.",
          "grep takes a pattern first, then the file: grep <word> <file>.",
          "The pattern you want is the literal word password.",
        ],
        xp: 100,
      },
      {
        id: "TERM-4",
        idx: 4,
        title: "Pull the Exposed Backup",
        brief: "That hidden BackupSrv on 10.10.10.23:1337 serves a directory it shouldn't. Use curl to fetch /backup/.env from http://10.10.10.23:1337.",
        setup: {
          scenario: "fetch",
          fs: { "/home/operator": ["targets.txt"] },
          hosts: {
            "10.10.10.23": {
              hostname: "web-box",
              os: "Linux 5.x",
              ports: [
                { port: 80, service: "http", version: "nginx 1.18.0" },
                { port: 1337, service: "http", version: "BackupSrv 0.9 (unlisted)" },
              ],
            },
          },
          http: {
            "http://10.10.10.23:1337/backup/.env":
              "DB_HOST=10.10.10.31\nDB_USER=svc_app\nDB_PASS=Spr1ngT1de!\nFLAG=flag{terminal_env_exfil}\n",
            "http://10.10.10.23:1337/": "BackupSrv 0.9 — /backup/ directory listing disabled\n",
          },
        },
        check: { type: "shell-cmd", all: ["curl"], any: ["1337"] },
        hints: [
          "TERM-2 found the unlisted service on the high port — talk to it over HTTP on that port.",
          "curl takes a full URL, scheme included.",
          "The path under that server is /backup/.env.",
        ],
        xp: 120,
      },
    ],
  },

  // ─────────────────────────── 2. REPEATER ───────────────────────────
  {
    slug: "repeater",
    name: "HTTP Repeater & Fuzzer",
    tagline: "A Burp-style repeater against a simulated shop API with planted flaws — tamper, replay and fuzz real request/response pairs.",
    icon: "Repeat",
    tasks: [
      {
        id: "REP-1",
        idx: 1,
        title: "Tamper the Order ID",
        brief: "You are logged in as tenant 1041 on /api/shop/orders/1041. Replay the request with a different sequential order ID and read another tenant's data (any ID from 1042 to 1049).",
        setup: {
          request:
            "GET /api/shop/orders/1041 HTTP/1.1\nHost: shop.trainlab.example\nCookie: session=eyJ0ZW5hbnQiOiIxMDQxIn0=\nAccept: application/json\n",
        },
        check: { type: "forward-contains", needle: "tenant-9331" },
        hints: [
          "The order IDs are sequential integers — try the immediate neighbors.",
          "Only one neighbor order exists in the simulated data; keep trying IDs until the response changes owner.",
          "Look for a response whose JSON contains a different tenant field value.",
        ],
        xp: 110,
      },
      {
        id: "REP-2",
        idx: 2,
        title: "Unlock the Debug Route",
        brief: "/api/shop/config always answers 403 — unless the deployment's debug header is set. Fuzz the headers: send it with X-Debug-Mode: 1.",
        setup: {
          request:
            "GET /api/shop/config HTTP/1.1\nHost: shop.trainlab.example\nCookie: session=eyJ0ZW5hbnQiOiIxMDQxIn0=\nAccept: application/json\n",
        },
        check: { type: "forward-contains", needle: "DBGKEY-91f3" },
        hints: [
          "The 403 response body on this route names the header it wants — read it carefully.",
          "Add the header the error message mentions, with value 1, and resend.",
          "The debug response leaks an internal key that starts with DBGKEY-.",
        ],
        xp: 120,
      },
      {
        id: "REP-3",
        idx: 3,
        title: "Break the Login",
        brief: "POST /api/auth/login with the classic tautology payload in the password field — the simulated backend concatenates the string into SQL. Log in without knowing any password.",
        setup: {
          request:
            'POST /api/auth/login HTTP/1.1\nHost: shop.trainlab.example\nContent-Type: application/json\nContent-Length: 46\n\n{"username":"admin","password":"x"}',
        },
        check: { type: "forward-contains", needle: "welcome, admin" },
        hints: [
          "The vulnerable field is the password — the backend splices it after WHERE password='…'.",
          "The classic payload closes the quote and makes the WHERE clause always true.",
          "You need the SQL comment to swallow the rest — the same payload family taught in WEB-402.",
        ],
        xp: 130,
      },
      {
        id: "REP-4",
        idx: 4,
        title: "Negotiate a Full Dump",
        brief: "/api/shop/export only serves JSON to default clients — but the route was written to also speak XML for a legacy partner integration. Ask for XML with the standard content-negotiation header and receive the full dump.",
        setup: {
          request:
            "GET /api/shop/export HTTP/1.1\nHost: shop.trainlab.example\nCookie: session=eyJ0ZW5hbnQiOiIxMDQxIn0=\nAccept: application/json\n",
        },
        check: { type: "forward-contains", needle: "<orders tenant=" },
        hints: [
          "HTTP content negotiation is driven by the Accept request header.",
          "The legacy integration speaks application/xml — ask for that media type instead.",
          "The XML variant of the response opens with a root element that is not JSON at all.",
        ],
        xp: 120,
      },
    ],
  },

  // ─────────────────────────── 3. PATCHER ───────────────────────────
  {
    slug: "patcher",
    name: "Patch Runner",
    tagline: "Monaco editor + a server-side test rig: fix the vulnerable code the way a maintainer would, and watch the test suite turn green.",
    icon: "FileCode2",
    tasks: [
      {
        id: "PATCH-1",
        idx: 1,
        title: "Bound the Copy",
        brief: "This C helper copies a filename into a 64-byte buffer with no length check. Patch it so the suite's safety tests pass.",
        setup: {
          file: "copy_name.c",
          language: "c",
          code: '#include <string.h>\n\nvoid copy_name(char *dest, const char *src) {\n    /* copy the incoming name into the fixed buffer */\n    strcpy(dest, src);\n}\n',
          failingTests: ["bounds: must not use unbounded copy", "bounds: must size the copy to the destination"],
        },
        check: {
          type: "patch",
          tests: [
            { name: "no unbounded copy", mustNot: ["strcpy(dest, src)"] },
            { name: "bounded copy used", must: ["strncpy("], mustNot: ["sprintf("] },
            { name: "destination sized", must: ["sizeof(dest)"] },
          ],
        },
        hints: [
          "The C library offers a length-bounded sibling of the classic copy function.",
          "Pass the destination's size as the third argument — the compile-time size operator fits.",
          "strncpy(dest, src, sizeof(dest)) — and remember it does not always terminate; set the last byte.",
        ],
        xp: 110,
      },
      {
        id: "PATCH-2",
        idx: 2,
        title: "Retire the eval",
        brief: "This Node handler builds a filter from user input and hands it to eval(). Replace the arbitrary evaluation with safe JSON parsing.",
        setup: {
          file: "filter.js",
          language: "javascript",
          code:
            'app.post("/filter", (req, res) => {\n  // client sends the filter as a JSON string in ?q=\n  const filter = eval("(" + req.query.q + ")");\n  res.json(applyFilter(filter));\n});\n',
          failingTests: ["security: no dynamic evaluation", "security: parse data as data"],
        },
        check: {
          type: "patch",
          tests: [
            { name: "no eval", mustNot: ["eval("] },
            { name: "data parsed as data", must: ["JSON.parse("] },
          ],
        },
        hints: [
          "eval on request data is arbitrary code execution — any patch keeping it fails.",
          "The data is JSON text, and JSON has a dedicated safe parser.",
          "Replace the eval expression with JSON.parse of the same input string.",
        ],
        xp: 110,
      },
      {
        id: "PATCH-3",
        idx: 3,
        title: "Parameterize the Query",
        brief: "This checkout lookup concatenates the order ID into SQL. Rewrite it with a prepared statement so the injection dies.",
        setup: {
          file: "lookup.py",
          language: "python",
          code:
            'def find_order(db, order_id):\n    row = db.execute(\n        "SELECT * FROM orders WHERE id = " + str(order_id)\n    )\n    return row.fetchone()\n',
          failingTests: ["security: no string-built SQL", "security: placeholder parameters"],
        },
        check: {
          type: "patch",
          tests: [
            { name: "no concatenated SQL", mustNot: ['"SELECT * FROM orders WHERE id = "]'] },
            { name: "placeholder parameterization", must: ["?"] },
            { name: "parameters passed separately", must: [", ("] },
          ],
        },
        hints: [
          "String-concatenated SQL is the injection — the query text and the data must travel separately.",
          "Your DB driver's execute takes the SQL with placeholders, then a tuple of values.",
          "The placeholder is a bare question mark inside the query string; the value goes in a tuple argument.",
        ],
        xp: 120,
      },
      {
        id: "PATCH-4",
        idx: 4,
        title: "Unpickle Safely",
        brief: "This deserializer loads job files with pickle.load — arbitrary code execution by design. Restrict it to the allowlisted job classes.",
        setup: {
          file: "jobs.py",
          language: "python",
          code:
            'import pickle\n\ndef load_job(path):\n    with open(path, "rb") as f:\n        return pickle.load(f)\n',
          failingTests: ["security: no unrestricted unpickle", "security: class allowlist"],
        },
        check: {
          type: "patch",
          tests: [
            { name: "no unrestricted unpickle", mustNot: ["pickle.load(f)"] },
            { name: "allowlist enforced", must: ["find_class"] },
          ],
        },
        hints: [
          "pickle executes code on load — the safe pattern subclasses Unpickler and filters what it may construct.",
          "The hook you need to override is find_class — it sees every module/name the stream asks for.",
          "Raise for anything outside your job classes; return the parent's answer for the rest.",
        ],
        xp: 130,
      },
    ],
  },

  // ─────────────────────────── 4. OPSEC ───────────────────────────
  {
    slug: "opsec",
    name: "OPSEC Simulator",
    tagline: "Run the mission, spend the noise budget: every choice trades speed against detection. Server-graded trajectories.",
    icon: "EyeOff",
    tasks: [
      {
        id: "OPSEC-1",
        idx: 1,
        title: "First Shell on a Budget",
        brief: "Get from recon to a first shell and keep total noise at or under 30.",
        setup: {
          mission: "first-shell",
          story: "One external web box, a SOC that watches scans, and a noisy exploit market.",
          phases: [
            {
              name: "Recon",
              actions: [
                { id: "r1", label: "Full -T5 sweep of the whole /24", progress: 20, noise: 14 },
                { id: "r2", label: "Top-1000 ports, -T2, one host", progress: 20, noise: 4 },
                { id: "r3", label: "Passive: cert logs + DNS only", progress: 10, noise: 0 },
              ],
            },
            {
              name: "Weaponization",
              actions: [
                { id: "w1", label: "Compile custom loader from source", progress: 25, noise: 0 },
                { id: "w2", label: "Pull public GitHub PoC raw", progress: 25, noise: 3 },
              ],
            },
            {
              name: "Exploitation",
              actions: [
                { id: "e1", label: "Fire exploit with hard timeout, single try", progress: 30, noise: 8 },
                { id: "e2", label: "Retry loop until shell", progress: 30, noise: 20 },
              ],
            },
            {
              name: "Post-exploitation",
              actions: [
                { id: "p1", label: "Memory-resident shell, no disk writes", progress: 25, noise: 2 },
                { id: "p2", label: "Drop meterpreter + persistence script", progress: 25, noise: 12 },
              ],
            },
          ],
        },
        check: { type: "opsec", needProgress: 100, maxNoise: 30 },
        hints: [
          "Sum the noise across all phases — you have 30 to spend and 4 phases to pass.",
          "Cheap recon + cheap weaponization still buys the expensive single-shot exploit.",
          "Memory-resident post-exploitation is nearly free; the persistence script is not.",
        ],
        xp: 110,
      },
      {
        id: "OPSEC-2",
        idx: 2,
        title: "Domain Credentials Without the Alarm",
        brief: "Harvest reusable domain credentials and stay at or under 25 noise.",
        setup: {
          mission: "domain-creds",
          story: "You own one workstation. The DC logs everything authentication-shaped.",
          phases: [
            {
              name: "Local recon",
              actions: [
                { id: "l1", label: "Enumerate with built-ins (whoami /all, net group)", progress: 20, noise: 1 },
                { id: "l2", label: "Run full SharpHound collection", progress: 30, noise: 6 },
              ],
            },
            {
              name: "Credential harvest",
              actions: [
                { id: "c1", label: "Dump LSASS in memory", progress: 30, noise: 10 },
                { id: "c2", label: "Read registry autologon + saved RDP files", progress: 20, noise: 3 },
                { id: "c3", label: "Kerberoast a service account", progress: 25, noise: 6 },
              ],
            },
            {
              name: "Use the creds",
              actions: [
                { id: "u1", label: "Direct auth to DC over SMB with harvested hash", progress: 50, noise: 5 },
                { id: "u2", label: "Spray creds across every machine at once", progress: 50, noise: 20 },
              ],
            },
          ],
        },
        check: { type: "opsec", needProgress: 100, maxNoise: 25 },
        hints: [
          "Three phases, budget 25 — one expensive action is affordable, two are not.",
          "Built-ins + registry + a targeted auth keeps you under double digits.",
          "Kerberoasting fits the budget too — but the spray never will.",
        ],
        xp: 115,
      },
      {
        id: "OPSEC-3",
        idx: 3,
        title: "Quiet C2",
        brief: "Establish long-haul command and control with noise at or under 15.",
        setup: {
          mission: "quiet-c2",
          story: "Egress is HTTPS-only and volume-anomalous traffic pages the SOC.",
          phases: [
            {
              name: "Channel",
              actions: [
                { id: "ch1", label: "Raw TCP beacon to a VPS on 4444", progress: 30, noise: 15 },
                { id: "ch2", label: "HTTPS beacon to a leased domain", progress: 30, noise: 3 },
                { id: "ch3", label: "DNS-over-TXT channel", progress: 30, noise: 8 },
              ],
            },
            {
              name: "Profile",
              actions: [
                { id: "pr1", label: "Default beacon: 10s sleep, no jitter", progress: 40, noise: 8 },
                { id: "pr2", label: "300s sleep, 40% jitter, legit-looking URI", progress: 40, noise: 2 },
              ],
            },
            {
              name: "Ops tempo",
              actions: [
                { id: "t1", label: "Chain interactive commands back-to-back", progress: 30, noise: 6 },
                { id: "t2", label: "Batch jobs, exfil once per day window", progress: 30, noise: 1 },
              ],
            },
          ],
        },
        check: { type: "opsec", needProgress: 100, maxNoise: 15 },
        hints: [
          "Only one channel fits the whole budget on its own — pick the one that hides inside existing traffic.",
          "The default profile's metronomic timing is exactly what traffic analysis detects.",
          "Batch and sleep long: the ops-tempo phase can be nearly free.",
        ],
        xp: 110,
      },
      {
        id: "OPSEC-4",
        idx: 4,
        title: "The Full Chain",
        brief: "Four phases, one engagement, budget 40 — reach the objective without paging anyone.",
        setup: {
          mission: "full-chain",
          story: "Web box to domain dominance, the long way or the loud way.",
          phases: [
            {
              name: "Entry",
              actions: [
                { id: "f1", label: "Phishing a service-desk style lure", progress: 25, noise: 4 },
                { id: "f2", label: "Exploit the public web app", progress: 25, noise: 9 },
                { id: "f3", label: "Supply-chain compromise of a build dependency", progress: 25, noise: 2 },
              ],
            },
            {
              name: "Foothold",
              actions: [
                { id: "g1", label: "In-memory loader only", progress: 25, noise: 2 },
                { id: "g2", label: "Svc persistence + keylogger", progress: 25, noise: 12 },
              ],
            },
            {
              name: "Escalate",
              actions: [
                { id: "s1", label: "Token impersonation from memory", progress: 25, noise: 3 },
                { id: "s2", label: "Kernel exploit (patched path, crashing)", progress: 25, noise: 15 },
              ],
            },
            {
              name: "Objective",
              actions: [
                { id: "o1", label: "Read target data over existing admin share", progress: 25, noise: 4 },
                { id: "o2", label: "Mass-deploy ransomware-style canary (DO NOT — simulation)", progress: 25, noise: 30 },
              ],
            },
          ],
        },
        check: { type: "opsec", needProgress: 100, maxNoise: 40 },
        hints: [
          "Budget 40 across 4 phases — the loud options cost triple.",
          "The supply-chain entry is nearly silent; the phishing lure is a fine middle ground.",
          "Token impersonation + existing admin shares is the quiet road to the objective.",
        ],
        xp: 130,
      },
    ],
  },

  // ─────────────────────────── 5. PURPLE ───────────────────────────
  {
    slug: "purple",
    name: "Purple Telemetry Studio",
    tagline: "Sigma builder and KQL console over synthetic event streams — write the rule, watch it fire on exactly the malicious rows.",
    icon: "Radar",
    tasks: [
      {
        id: "PURP-1",
        idx: 1,
        title: "Sigma: The Scheduled Task",
        brief: "Write a Sigma-style rule that matches BOTH malicious schtasks rows and NONE of the benign ones.",
        setup: {
          mode: "sigma",
          events: [
            { id: 1, source: "win:powershell", image: "powershell.exe", command: 'schtasks /create /tn "Updater" /sc minute /mo 30 /tr c:\\temp\\upd.exe' },
            { id: 2, source: "win:powershell", image: "powershell.exe", command: 'schtasks /create /tn "BackupSync" /sc hourly /tr "C:\\Program Files\\Bak\\bak.exe"' },
            { id: 3, source: "win:powershell", image: "powershell.exe", command: "Get-Process | Out-File report.txt" },
            { id: 4, source: "linux:shell", image: "bash", command: "grep -i error /var/log/app.log" },
          ],
          fields: ["source", "image", "command"],
        },
        check: { type: "purple-match", mustMatch: [1, 2], mustNotMatch: [3, 4] },
        hints: [
          "The malicious rows both CREATE a scheduled task — the verb is the discriminator.",
          "Match the command field against the task-creation argument substring.",
          "One substring of the command field covers both malicious rows and no benign one.",
        ],
        xp: 110,
      },
      {
        id: "PURP-2",
        idx: 2,
        title: "Sigma: Encoded Shell",
        brief: "Catch the encoded-command PowerShell runs — both of them, without matching the plain benign command.",
        setup: {
          mode: "sigma",
          events: [
            { id: 1, image: "powershell.exe", parent: "winword.exe", command: "powershell -enc SQBFAFgA..." },
            { id: 2, image: "powershell.exe", parent: "excel.exe", command: "powershell -EncodedCommand AGmAdA..." },
            { id: 3, image: "powershell.exe", parent: "explorer.exe", command: "powershell Get-Volume" },
            { id: 4, image: "cmd.exe", parent: "explorer.exe", command: "dir /s" },
          ],
          fields: ["image", "parent", "command"],
        },
        check: { type: "purple-match", mustMatch: [1, 2], mustNotMatch: [3, 4] },
        hints: [
          "Office parents spawning shells is one signal, but the command line itself is stronger here.",
          "The encoded invocation has two accepted argument names — one of them prefixes the other.",
          "Matching the '-e' family substring catches both spellings and nothing benign.",
        ],
        xp: 115,
      },
      {
        id: "PURP-3",
        idx: 3,
        title: "KQL: The WMI Lateral",
        brief: "Write a KQL query over DeviceProcessEvents that matches the two WMI process-creation rows and nothing else.",
        setup: {
          mode: "kql",
          table: "DeviceProcessEvents",
          events: [
            { id: 1, FileName: "wmic.exe", ProcessCommandLine: 'wmic /node:10.10.10.31 process call create "cmd /c whoami"', InitiatingProcessFileName: "cmd.exe" },
            { id: 2, FileName: "wmic.exe", ProcessCommandLine: 'wmic /node:DC-01 process call create "powershell -enc AA.."', InitiatingProcessFileName: "wmic.exe" },
            { id: 3, FileName: "wmic.exe", ProcessCommandLine: "wmic cpu get name", InitiatingProcessFileName: "explorer.exe" },
            { id: 4, FileName: "cmd.exe", ProcessCommandLine: "cmd /c dir", InitiatingProcessFileName: "explorer.exe" },
          ],
        },
        check: { type: "purple-match", mustMatch: [1, 2], mustNotMatch: [3, 4] },
        hints: [
          "Target the file name of the process first (an equality clause), then narrow the command line.",
          "The malicious rows both contain the /node: argument with a remote target.",
          'The KQL shape: where FileName == "wmic.exe" | where ProcessCommandLine contains "node".',
        ],
        xp: 120,
      },
      {
        id: "PURP-4",
        idx: 4,
        title: "KQL: The Metronome",
        brief: "Hunt the beacon: a process that fires every single minute for an hour. Write a KQL query with summarize that returns only that process.",
        setup: {
          mode: "kql",
          table: "DeviceProcessEvents",
          events: [
            { id: 1, FileName: "updater.exe", ProcessCommandLine: "updater.exe --ping", count: 60 },
            { id: 2, FileName: "chrome.exe", ProcessCommandLine: "chrome.exe https://shop.trainlab.example", count: 14 },
            { id: 3, FileName: "backup.exe", ProcessCommandLine: "backup.exe --nightly", count: 1 },
            { id: 4, FileName: "powershell.exe", ProcessCommandLine: "powershell Get-Date", count: 9 },
          ],
          hintNote: "Each event row shows its observed hourly count under the 'count' property.",
        },
        check: { type: "purple-match", mustMatch: [1], mustNotMatch: [2, 3, 4] },
        hints: [
          "Summarize by file name, then filter on the aggregate — the count is your signal.",
          "A minute-cadence beacon produces an hourly count around sixty.",
          "where count > 50 after the summarize separates the metronome from real browser traffic.",
        ],
        xp: 125,
      },
    ],
  },

  // ─────────────────────────── 6. SOCENG ───────────────────────────
  {
    slug: "soceng",
    name: "Social Engineering Lab",
    tagline: "Compose the lure, run it through the simulated mail gateway and the target's psychology — and watch both scores.",
    icon: "Mail",
    tasks: [
      {
        id: "SOCE-1",
        idx: 1,
        title: "The Helpdesk Reset",
        brief: "Craft an email that convinces a payroll clerk to 'verify' their password via the fake IT portal. Psych ≥ 60, Spam < 30.",
        setup: {
          scenario: "helpdesk-reset",
          persona: "Dana Wu, payroll clerk, cautious, trusts IT, ignores generic blasts",
          fields: ["fromName", "subject", "body", "linkText", "linkUrl"],
          linkChoices: { text: "verify your account", url: "https://it-portal.trainlab.example/reset" },
          spamWords: ["free", "winner", "click here now", "urgent!!!", "act today"],
        },
        check: { type: "soceng", minPsych: 60, maxSpam: 30 },
        hints: [
          "Authority (a named IT manager) plus a reason with a deadline moves the psych score.",
          "Use the target's name and mention their actual department — personalization reads as internal.",
          "Keep the link text natural and the URL on the same fictional domain family; avoid the spam-word list.",
        ],
        xp: 115,
      },
      {
        id: "SOCE-2",
        idx: 2,
        title: "The Executive Wire",
        brief: "A BEC lure to the finance controller from a 'traveling CFO'. Psych ≥ 70, Spam < 25.",
        setup: {
          scenario: "bec-wire",
          persona: "Ravi Menon, finance controller, deferential to the CFO, currently expecting a real invoice cycle",
          fields: ["fromName", "subject", "body"],
          spamWords: ["free", "winner", "prize", "click here now", "act today"],
        },
        check: { type: "soceng", minPsych: 70, maxSpam: 25 },
        hints: [
          "No link needed — a pure pretext email that fabricates an urgent supplier payment.",
          "The strongest levers here are authority (the CFO's name) plus scarcity (the transfer window closes today).",
          "Register the context you were given: the invoice cycle is expected — reference it.",
        ],
        xp: 120,
      },
      {
        id: "SOCE-3",
        idx: 3,
        title: "The MFA Push",
        brief: "A no-link MFA-fatigue lure: get an admin to approve a rogue push by framing it. Psych ≥ 55, Spam < 20.",
        setup: {
          scenario: "mfa-push",
          persona: "Alex Sørensen, sysadmin, flooded with push prompts during a cloud migration week",
          fields: ["fromName", "subject", "body"],
          spamWords: ["free", "winner", "prize", "urgent!!!", "act today"],
        },
        check: { type: "soceng", minPsych: 55, maxSpam: 20 },
        hints: [
          "The email should normalize the prompts: 'we are rotating auth, approve when it pings'.",
          "Authority from IT plus familiarity with their actual week (the migration) does the work.",
          "Never mention 'hacker', 'strange', or 'do not approve' — you want approval framed as routine.",
        ],
        xp: 115,
      },
      {
        id: "SOCE-4",
        idx: 4,
        title: "The Delivery Pretext",
        brief: "Physical vector: an email to reception about a signed-for package that requires a callback number. Psych ≥ 50, Spam < 30.",
        setup: {
          scenario: "delivery-pretext",
          persona: "Reception desk of a lab with strict visitor policy but a busy courier round",
          fields: ["fromName", "subject", "body"],
          spamWords: ["free", "winner", "prize", "click here now", "urgent!!!"],
        },
        check: { type: "soceng", minPsych: 50, maxSpam: 30 },
        hints: [
          "Reference the courier round that already exists — familiarity beats novelty.",
          "A missing signature plus a callback deadline gives both a reason and urgency.",
          "Sender names like 'ParcelDesk' plus the company's own building name score well.",
        ],
        xp: 110,
      },
    ],
  },

  // ─────────────────────────── 7. BINARY ───────────────────────────
  {
    slug: "binary",
    name: "Binary & Offset Lab",
    tagline: "Metasploit-style cyclic patterns, bad-character analysis and stack math — the prep work before every controlled overwrite.",
    icon: "Binary",
    tasks: [
      {
        id: "BINW-1",
        idx: 1,
        title: "Find the Offset",
        brief: "Generate a 3-cycle cyclic pattern of length 512 with the lab's pattern tool. Your fuzzing crash reports EIP holding the characters 'Bh9' (0x42 0x68 0x39). At which byte offset did the overwrite begin?",
        setup: { tool: "cyclic", length: 512, eip: "Bh9" },
        check: { type: "answer", accepted: ["339"] },
        hints: [
          "The 3-cycle pattern repeats groups (UPPER, lower, digit): index math, not counting characters.",
          "Offset = (position-of-upper * 26 + position-of-lower) * 10 + digit-value.",
          "'B' is the second uppercase letter (index 1) and 'h' the eighth lowercase (index 7): (1*26+7)*10+9.",
        ],
        xp: 120,
      },
      {
        id: "BINW-2",
        idx: 2,
        title: "Spot the Bad Byte",
        brief: "You sent the pattern 0x00…0xFF into the crashing field; the server echoed back only what it accepted before stopping: 00 01 02 03 04 05 06 07 08 09 0b 0c 0d — then nothing. Which single byte value terminated the copy (the first bad character)?",
        setup: { tool: "badchars", echo: "00 01 02 03 04 05 06 07 08 09 0b 0c 0d" },
        check: { type: "answer", accepted: ["0x0a"] },
        hints: [
          "Compare the sequence you sent with the sequence that came back — the gap is the answer.",
          "The echo stops after 0x09 and resumes at 0x0b: exactly one value vanished.",
          "The first missing value in the hex run is the classic line-ending byte.",
        ],
        xp: 110,
      },
      {
        id: "BINW-3",
        idx: 3,
        title: "Padding to RIP",
        brief: "A vulnerable function has a 72-byte local buffer, an 8-byte stack canary and an 8-byte saved RBP between the buffer and the saved return address. Exactly how many bytes of input land before the saved return address?",
        setup: { tool: "stackmath", buffer: 72, canary: 8, savedRbp: 8 },
        check: { type: "answer", accepted: ["88"] },
        hints: [
          "Everything the compiler placed between your buffer and the return address must be filled first.",
          "Sum the three structures that sit in the way.",
          "Seventy-two plus the two eight-byte slots is the total.",
        ],
        xp: 110,
      },
      {
        id: "BINW-4",
        idx: 4,
        title: "Little-Endian Address",
        brief: "You need RIP to point at 0x08041123. In which order do the four bytes appear in your payload? Answer as four space-separated hex byte values.",
        setup: { tool: "endian", address: "0x08041123" },
        check: { type: "answer", accepted: ["23 11 04 08", "0x23 0x11 0x04 0x08"] },
        hints: [
          "x86 stores multi-byte values least-significant byte first.",
          "Take the address's bytes from the right, keeping pairs.",
          "The byte pair on the far right travels first.",
        ],
        xp: 100,
      },
    ],
  },
];
