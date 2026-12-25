import type { CourseSeed } from "./types";

/**
 * Web Exploitation path — seed content (educational, synthetic targets only).
 * Every task answer is DERIVED by applying the taught method to data supplied
 * in the task prompt itself (a trace, a token, a probe log, an order flow);
 * the literal answer never appears verbatim in theory, hints, guidewalk or task.
 */
export const WEB_COURSES: CourseSeed[] = [
  {
    slug: "WEB-401",
    code: "WEB-401",
    title: "HTTP & Web App Anatomy",
    level: "easy",
    summary:
      "Fluency in the wire format every web target speaks: methods, status codes, headers, cookie scoping and the same-origin rules browsers actually enforce — the literacy that makes every later exploit readable instead of guessed.",
    hours: 4,
    lessons: [
      {
        id: "WEB-401-L1",
        idx: 1,
        title: "The Request/Response Contract",
        brief: "Parse a raw HTTP exchange and know exactly what each line controls.",
        theory: [
          {
            type: "p",
            text: "Every web attack is a forged or abused message in one very old grammar. **HTTP** is a human-readable request/response protocol: a client opens a TCP connection, writes a request line (`GET /path HTTP/1.1`), a block of headers, and an optional body; the server answers with a status line, its own headers, and an optional body. Web exploitation is largely the art of writing messages the developer never intended — so fluency starts with reading the raw exchange, not the rendered page. Burp Suite's proxy view shows you this wire format for everything your browser does.",
          },
          {
            type: "code",
            lang: "http",
            caption: "A minimal exchange on the wire",
            code: `GET /search?q=zinc HTTP/1.1
Host: portal.trainlab.example
User-Agent: Mozilla/5.0 (training VM)
Accept: text/html

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 640`,
          },
          {
            type: "table",
            head: ["Method", "Semantics the spec promises", "Exploitation relevance"],
            rows: [
              ["GET", "retrieve; safe and idempotent on paper", "servers mutate on GET anyway — the birth defect behind cross-site request attacks"],
              ["POST", "submit data to be processed", "the workhorse of state-changing endpoints"],
              ["PUT / PATCH", "replace / partially modify at a known URI", "verbs on object endpoints betray REST designs with missing authorization"],
              ["DELETE", "remove the resource", "swap the verb on the same object id and compare behavior"],
              ["HEAD", "GET without a body", "existence oracle for hidden resources"],
              ["OPTIONS", "what the server claims is allowed", "discovery for hidden methods and the CORS preflight channel"],
              ["TRACE", "echo the request back", "rarely enabled; when it is, it reflects client data server-side"],
            ],
          },
          {
            type: "p",
            text: "Status codes come in five families, and the family tells you more than the digit. 1xx is protocol plumbing, 2xx success, 3xx redirection and cache validation, 4xx the server blaming the client, 5xx the server admitting fault. Two specifics matter constantly: a plain not-found response is indistinguishable from an authorization wall (apps return it on purpose to hide resources), and the not-modified revalidation response is legally **headers-only** — the body is empty because the client already holds a fresh copy, so a conditional request moves zero payload bytes.",
          },
          {
            type: "list",
            items: [
              "Host routes virtual hosting — a Host mismatch is how you reach internal vhosts",
              "Content-Type / Accept negotiate parsing — confusion here is deserialization's front door",
              "Cache-Control / Age / ETag decide freshness — replay and cache-poisoning territory",
              "Set-Cookie builds the browser's state — the next lesson's whole topic",
              "Location drives the client where the server wants it — open redirects live there",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Semantics are promises, not behavior",
            text: "The spec's method safety has never once stopped a mutation. Applications happily process state changes over GET, and that single violation is the foundation of the cross-site request attacks you will meet later in this path.",
          },
        ],
        task: {
          prompt:
            "A proxy in front of portal.trainlab.example logged three exchanges during one page load. First: GET / answered 200 OK with Content-Length: 5120. Second: GET /assets/app.js answered 200 OK with Content-Length: 2048. Third: GET /assets/app.js again, this time carrying If-None-Match, answered 304 Not Modified with headers only and a zero-length body. Counting only bytes that actually crossed the wire as response payload, how many total payload bytes moved?",
          format: "A single integer.",
          example: "if the two bodies were 100 and 200 bytes you would submit 300",
        },
        answer: {
          type: "input",
          accepted: ["7168"],
          explain:
            "The 304 revalidation response is headers-only by definition in the protocol, so it contributes zero payload bytes. Only the two 200 responses carried bodies: 5120 + 2048 = 7168 bytes crossed the wire.",
        },
        hints: [
          "Classify each exchange by its response status family before doing any arithmetic — the body-less family is the trap.",
          "The revalidation answer carries its meaning in headers alone; its payload contribution is exactly nothing.",
          "Two exchanges carried octets across the wire — sum those two byte counts and ignore the third exchange entirely.",
        ],
        guidewalk: [
          "Read each logged exchange and note its response status family.",
          "Rule out the body-less revalidation response — it moved headers, not payload.",
          "Sum the byte counts of the two payload-carrying responses.",
        ],
        xp: 90,
        minutes: 20,
      },
      {
        id: "WEB-401-L2",
        idx: 2,
        title: "Cookies, Sessions & Browser State",
        brief: "Read a cookie jar like the browser does — scope rules decide what rides a request.",
        theory: [
          {
            type: "p",
            text: "HTTP itself has no memory: every request arrives an amnesiac. Every logged-in experience you have ever had is bolted on with **cookies** — small key/value records the server plants via `Set-Cookie` and the browser replays on matching requests. Understand the matching rules and you can predict precisely which state a request carries; the difference between an authenticated request and an anonymous one is often a single attribute mismatch.",
          },
          {
            type: "code",
            lang: "http",
            caption: "The full Set-Cookie grammar on a synthetic host",
            code: `Set-Cookie: sid=aXk9; Domain=.trainlab.example; Path=/;
            Max-Age=7200; Secure; HttpOnly; SameSite=Lax`,
          },
          {
            type: "list",
            items: [
              "Domain widens the cookie to every host under that suffix — omit it and the cookie is host-only",
              "Path restricts delivery to request paths sharing that prefix — a cookie scoped to /cart never rides /checkout",
              "Expires / Max-Age control lifetime — a date already in the past means the browser discards it immediately",
              "Secure limits transport to HTTPS only",
              "HttpOnly hides the value from document.cookie while still sending it on every qualifying request",
              "SameSite gates cross-site attachment — the theme of a later lesson in this path",
            ],
          },
          {
            type: "p",
            text: "The jar's matching algorithm runs per request: candidate cookies must pass a **domain-match** (the request host equals or ends with the cookie's Domain, or equals the host-only cookie's exact host), a **path-match** (the request path begins with the cookie Path at a slash boundary), plus Secure-transport and lifetime checks. Only survivors get attached — and it is the rules, not intent, that decide. Sessions are typically one server-generated opaque value in the sid cookie that the server maps to account state; everything else is preference and tracking noise.",
          },
          {
            type: "table",
            head: ["Cookie kind", "Lifetime", "What it usually holds"],
            rows: [
              ["Session cookie", "until browser close (no Max-Age or Expires)", "opaque session id"],
              ["Persistent cookie", "until the set expiry", "preferences, tracking ids, remember-me tokens"],
              ["Host-only cookie", "as long as set", "api-scoped tokens that sibling hosts never see"],
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "HttpOnly is anti-theft, not anti-use",
            text: "Script on the page cannot read the value, but the browser still attaches it to every qualifying request. Injected script can therefore make the victim's own session act — a theme the front-end attack course returns to.",
          },
        ],
        task: {
          prompt:
            "The browser jar for shop.trainlab.example currently holds six cookies, each set by an earlier page: sid=Q7fk — host-only for shop.trainlab.example, Path=/, HttpOnly, Secure; theme=dark — Domain=.trainlab.example, Path=/; pref=plain — Domain=.trainlab.example, Path=/; cart=9b2 — Domain=.trainlab.example, Path=/cart; api_tok=aa — host-only for api.trainlab.example, Path=/; ghost=z1 — Domain=.trainlab.example, Path=/, Expires=Wed, 09 Jun 2021 10:00:00 GMT. A top-level GET to https://shop.trainlab.example/checkout now goes out over HTTPS. Exactly how many cookies does the browser attach to that request?",
          format: "A single integer.",
          example: "if five cookies qualified you would reply 5",
        },
        answer: {
          type: "input",
          accepted: ["3"],
          explain:
            "sid (host and path match, HTTPS), theme and pref (Domain suffix match, Path=/) all attach. cart fails the path test against /checkout, api_tok is host-only for a different host, and ghost expired in 2021 so the jar has already dropped it — three cookies ride the request.",
        },
        hints: [
          "Run the jar's matching algorithm per cookie: domain-match first, then path prefix-match, then transport and lifetime.",
          "Path is a prefix test at a slash boundary — cookies scoped to /cart never qualify for a request to /checkout.",
          "One entry carries an expiry date already in the past, so the browser has discarded it entirely.",
        ],
        guidewalk: [
          "For each cookie, test domain match against the request host.",
          "Apply the path prefix rule, then the Secure and lifetime rules.",
          "Count only the cookies that pass every attribute test.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "WEB-401-L3",
        idx: 3,
        title: "Same-Origin Policy & CORS Mechanics",
        brief: "Predict exactly what a browser will and will not let one origin's script read.",
        theory: [
          {
            type: "p",
            text: "The **same-origin policy (SOP)** is the browser's isolation guarantee: script running on one **origin** — the exact tuple of scheme, host, and port — may read responses only from that same origin. Note the precision: `https://app.trainlab.example` and `https://app.trainlab.example:8443` are different origins because the port differs, as are two different subdomains of the same parent. When people say the browser blocked something, they almost always mean this rule.",
          },
          {
            type: "p",
            text: "SOP blocks **reads**, not **writes**: a page can still submit a cross-origin form, load a cross-origin script or image tag, or navigate the top level elsewhere — the response body is simply hidden from the script. That asymmetry is exactly the substrate on which cross-site request attacks are built, and it is why tricks like JSONP and script-tag loading predate any relaxation of the policy.",
          },
          {
            type: "p",
            text: "**CORS** is the negotiated exception: the server opts in by returning `Access-Control-Allow-Origin` and friends, and the browser enforces the opt-in. Simple requests (classic methods, safelisted headers) go straight through with an Origin header attached; anything carrying custom headers or unusual methods triggers a **preflight** — an OPTIONS round trip where the browser asks permission before the real request is allowed to fire.",
          },
          {
            type: "code",
            lang: "http",
            caption: "A preflight and the credentialed response that satisfies it",
            code: `OPTIONS /v1/summary HTTP/1.1
Origin: https://app.trainlab.example:8443
Access-Control-Request-Method: PUT
Access-Control-Request-Headers: X-Api-Version

HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://app.trainlab.example:8443
Access-Control-Allow-Methods: GET, PUT
Access-Control-Allow-Headers: X-Api-Version
Access-Control-Allow-Credentials: true`,
          },
          {
            type: "list",
            items: [
              "credentials: 'include' on a fetch makes cookies ride cross-origin requests",
              "the server must answer with an exact origin reflect — the wildcard is rejected by the browser in the credentialed case",
              "Access-Control-Allow-Credentials: true must additionally be set",
              "an API that reflects any arriving Origin while credentials are enabled has simply disabled SOP for its data",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "The wildcard trap",
            text: "Never ship 'reflect whatever Origin arrives' plus credentials — that combination is a total isolation failure. The wildcard is forbidden in the credentialed case precisely because any site would then read the authenticated data.",
          },
        ],
        task: {
          prompt:
            "A metrics dashboard is served from host catalog.trainlab.example, over HTTPS, on port 8446, at path /metrics. Its JavaScript performs a credentialed cross-origin read: fetch('https://api.catalog.trainlab.example/summary', {credentials: 'include'}). The API team wants to permit exactly this one origin and nothing else. What exact string must the API place in its Access-Control-Allow-Origin response header so the browser hands the response body to that dashboard script?",
          format: "The full origin string — scheme://host:port.",
          example: "for a page on https://app.trainlab.example:9443 the answer shape is https://app.trainlab.example:9443",
        },
        answer: {
          type: "input",
          accepted: ["https://catalog.trainlab.example:8446"],
          explain:
            "The page's origin is the scheme-host-port triplet — and because port 8446 is not HTTPS's default, it stays in the string. Credentialed reads forbid the wildcard, so the API must reflect exactly https://catalog.trainlab.example:8446.",
        },
        hints: [
          "Build the origin from the page's scheme, host, and port — the tuple the browser computes, not the URL of the API being called.",
          "The port joins the origin only when it is non-default for the scheme — and this page's port is not the HTTPS default.",
          "Because the fetch is credentialed, the wildcard is forbidden; the header must carry the exact origin you just assembled.",
        ],
        guidewalk: [
          "Write the page's scheme, host, and port as the origin triplet.",
          "Apply the non-default-port rule to keep the port in the string.",
          "Assemble scheme://host:port and check it against the credentialed wildcard ban.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "WEB-401-L4",
        idx: 4,
        title: "Capstone: Trace Forensics",
        brief: "Pull remaining freshness and cache semantics out of one captured response.",
        theory: [
          {
            type: "p",
            text: "Capstone work on this path means reading a **trace** — a captured request/response pair — and deriving facts nobody printed for you. The cache-control plane is the classic: every proxy and CDN on the path may serve you a response without contacting the origin, and the headers tell you exactly how stale it is, how long it will keep being reused, and how the next request will revalidate.",
          },
          {
            type: "table",
            head: ["Header", "Role in freshness", "Gotcha"],
            rows: [
              ["Cache-Control: max-age", "the freshness lifetime in seconds", "wins over Expires when both are present"],
              ["Expires", "absolute expiry date", "ignored whenever max-age is also set"],
              ["Age", "seconds of lifetime already consumed by shared caches", "subtract it — this is time already spent"],
              ["ETag / If-None-Match", "the validator used for revalidation", "produces the headers-only not-modified response"],
              ["Vary", "which request headers key the cache entry", "cache-poisoning investigations start here"],
            ],
          },
          {
            type: "p",
            text: "The arithmetic operators actually run on a trace: **remaining freshness = max-age − Age**. The Age header is how a shared cache confesses how long this representation has been sitting around; a response can arrive with a healthy-looking max-age and be nearly spoiled at delivery. When both max-age and Expires are present, the max-age directive governs — the calendar date is decoration for that computation.",
          },
          {
            type: "code",
            lang: "http",
            caption: "Worked example on a synthetic portal",
            code: `HTTP/1.1 200 OK
Cache-Control: max-age=7200
Age: 900

# remaining freshness: 7200 - 900 = 6300 seconds`,
          },
          {
            type: "list",
            items: [
              "status line first: which family, and is a body even possible",
              "which directive defines the freshness lifetime, and which validator would revalidate it",
              "what Age has already consumed upstream of you",
              "what the Set-Cookie / Cookie pair says about the state the exchange carries",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Freshness is a property of the representation",
            text: "Two clients receiving the same cached response at different moments compute different remaining lifetimes from the same headers — freshness is measured at receipt, not at origin.",
          },
        ],
        task: {
          prompt:
            "You captured this response leaving the edge cache for portal.trainlab.example, exactly as your client received it: GET /assets/theme.css answered 200 OK, with Cache-Control: max-age=3600, Expires: Fri, 01 Jan 2026 00:00:00 GMT, Age: 1500, and ETag: \"v17\". At the moment your client received this response, how many seconds of freshness did it have left?",
          format: "A single integer (seconds).",
          example: "if the lifetime were 600 with 100 already consumed you would submit 500",
        },
        answer: {
          type: "input",
          accepted: ["2100"],
          explain:
            "max-age=3600 defines the freshness lifetime and overrides the Expires date; Age=1500 is freshness already consumed by the cache chain: 3600 − 1500 = 2100 seconds remain.",
        },
        hints: [
          "When a max-age directive and an Expires date both appear, one of them is decoration — the directive wins the precedence fight.",
          "The Age header is freshness the cache chain has already spent; your job is what is left after that spend.",
          "Subtract the consumed age from the directive-based lifetime and ignore the calendar date entirely.",
        ],
        guidewalk: [
          "Identify the freshness-lifetime source — the cache directive, not the calendar field.",
          "Read the Age header as lifetime already consumed upstream.",
          "Subtract consumed from lifetime; the date field changes nothing.",
        ],
        xp: 120,
        minutes: 35,
      },
    ],
    assessment: {
      title: "WEB-401 Certification Check",
      questions: [
        {
          q: "A cached response carries Cache-Control: max-age=600 and Age: 200. How many seconds of freshness remain?",
          options: ["800", "600", "400", "200"],
        },
        {
          q: "Which cookie attribute keeps the value out of document.cookie while the cookie still rides requests?",
          options: ["Secure", "HttpOnly", "SameSite=Strict", "Domain"],
        },
        {
          q: "A page at https://app.trainlab.example:8443 makes a credentialed cross-origin fetch. Which Access-Control-Allow-Origin value actually works?",
          options: ["*", "https://app.trainlab.example", "https://app.trainlab.example:8443", "null"],
        },
        {
          q: "Which response is headers-only, carrying no body, after a conditional revalidation?",
          options: ["200 OK", "301 Moved Permanently", "404 Not Found", "304 Not Modified"],
        },
        {
          q: "SameSite=Lax ships the session cookie on which cross-site traffic?",
          options: [
            "Any method, including background POSTs",
            "Cross-site form POSTs",
            "Top-level GET navigations only",
            "Nothing cross-site, ever",
          ],
        },
      ],
      answers: [
        { idx: 2, why: "Freshness lifetime minus age already consumed: 600 − 200 = 400 seconds." },
        { idx: 1, why: "HttpOnly removes script access to the value but does nothing to stop the browser attaching the cookie to requests." },
        { idx: 2, why: "Credentialed responses require the exact origin — wildcards are rejected, and the non-default port is part of the origin." },
        { idx: 3, why: "The not-modified response means 'use your cached copy' — the body is intentionally empty." },
        { idx: 2, why: "Lax splits its behavior: top-level navigations carry the cookie, background and form POSTs do not." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "WEB-402",
    code: "WEB-402",
    title: "Injection Attacks: SQLi & Command",
    level: "medium",
    summary:
      "Turn one unescaped quote into full database read: classify SQL injection flavors, extract whole tables with UNION, work blind through boolean and timing oracles, and recognize the same bug class when input reaches a shell.",
    hours: 5,
    lessons: [
      {
        id: "WEB-402-L1",
        idx: 1,
        title: "SQL Injection Anatomy & Classification",
        brief: "Classify an injection point by the feedback channel it leaks.",
        theory: [
          {
            type: "p",
            text: "Injection is one bug with a thousand faces: untrusted data crosses from **value** into **code** because the application concatenates input into a string handed to an interpreter. In SQL injection the interpreter is the database — a single quote typed into a search box closes the string literal the developer opened, and everything after that quote is parsed as SQL you wrote. The snippet below is the canonical shape of a generation of vulnerable code, and its cure.",
          },
          {
            type: "code",
            lang: "php",
            caption: "The bug in one line, and its cure",
            code: `// vulnerable: data becomes SQL text
$q = "SELECT id, name, price FROM products WHERE cat = '" . $_GET['cat'] . "'";
// safe: data stays data — the parser reserves the structure
$stmt = $pdo->prepare("SELECT id, name, price FROM products WHERE cat = ?");`,
          },
          {
            type: "p",
            text: "You classify an injection point by its **feedback channel**, because the channel dictates technique. If query output renders to the page, you can join your own SELECT onto the query with UNION and read the rows directly. If the database's error text echoes back, you can make the database print data inside an error message. If the only signal is a true/false difference in the page, you extract one bit at a time. If even that is silenced, the clock becomes your oracle.",
          },
          {
            type: "table",
            head: ["Class", "Signal you get", "What it buys you"],
            rows: [
              ["UNION-based", "extra rows rendered in the results grid", "direct extraction of any query you write"],
              ["Error-based", "database error text echoed to the page", "data smuggled inside error messages"],
              ["Boolean-blind", "a true page and a false page, otherwise identical", "a one-bit oracle — extraction by questions"],
              ["Time-based blind", "response delay you control", "the last-resort oracle when output is silenced"],
              ["Out-of-band", "DNS or HTTP callbacks from the database host", "exfiltration when the response is one-way"],
            ],
          },
          {
            type: "p",
            text: "The sibling of the whole taxonomy is **command injection**: the same root cause with a different interpreter. When input is concatenated into a shell invocation — ping, nslookup, image conversion — delimiters such as a semicolon, a newline, or ampersands let you chain a second command of your own after theirs. The defenses rhyme exactly: validate with an allowlist of genuinely known shapes, and remove the interpreter from the code path entirely rather than trying to sanitize metacharacters one by one.",
          },
          {
            type: "list",
            items: [
              "prepared statements — the parser sees structure and data as separate things, full stop",
              "allowlist validation where the input shape is genuinely known (a category name, a sort column)",
              "least-privilege database accounts so extraction is bounded even when it happens",
              "a WAF as a speed bump for known signatures — never the wall",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Filtering bytes is not a fix",
            text: "A WAF filters bytes; prepared statements remove the parser ambiguity. Blocking payloads is a race against encoder creativity — not parsing input as SQL is what ends the race.",
          },
        ],
        task: {
          prompt:
            "Your intern fired five probes at the book search box of books.trainlab.example and logged what came back. A: a lone quote — the app served a raw database syntax error page. B: a UNION payload — the results table gained one extra row containing values the intern chose. C: an AND-true probe, then an AND-false probe — the page body changed; the result-count banner read differently between them. D: a delay payload — the response arrived nine seconds late, byte-identical to the normal page. E: an OR tautology — the results list suddenly included every book in the catalogue. How many of the five probes produced an observable difference in the response body?",
          format: "A single integer.",
          example: "if all five showed body differences you would reply 5",
        },
        answer: {
          type: "input",
          accepted: ["4"],
          explain:
            "A (new error text), B (an extra rendered row), C (a differing banner) and E (a bloated result set) all changed the body. Only D signalled purely through elapsed time with an identical body — so four of the five were observable in the body.",
        },
        hints: [
          "Diff every probe's response against the pristine baseline page — that is the definition of observable here.",
          "The delay probe proves injection through a timing side channel while its bytes stay identical to the baseline.",
          "Count the probes whose bodies you could diff; exactly one signalled only through the clock.",
        ],
        guidewalk: [
          "Compare each probe's response body against the baseline page.",
          "Flag the single probe that signalled only through elapsed time.",
          "Count the probes with a visible body change.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "WEB-402-L2",
        idx: 2,
        title: "UNION-Based Extraction Walkthrough",
        brief: "Extract a whole users table through one rendered column on the synthetic shop.",
        theory: [
          {
            type: "p",
            text: "UNION-based extraction is the luxury case: the query's output renders on the page, so you attach your own SELECT and read it through the application's own display. The physics are strict — a UNION joins two result sets, and the database requires the same number of columns in both, in compatible positions. Get the width or the positions wrong and the query dies loudly; get them right and the page renders your data.",
          },
          {
            type: "p",
            text: "The ritual has fixed steps. First find the width: walk ORDER BY upward until the server errors — the last ordinal that survives equals the column count. Second, pad with NULL entries and move a marker expression position by position to find which slots actually render to the page. Third, replace a renderable NULL with your real expression — CONCAT collapses multiple columns into a single renderable slot, which is how you read two fields through one hole. LIMIT controls which row you land on: `LIMIT offset,count` skips offset rows (zero-based) before taking count rows.",
          },
          {
            type: "code",
            lang: "sql",
            caption: "The progression on the synthetic shop",
            code: `' ORDER BY 3-- -                          -- survives: at least this wide
' ORDER BY 4-- -                          -- errors: the width is pinned
' UNION SELECT NULL,NULL,NULL-- -         -- alignment confirmed
' UNION SELECT NULL,version(),NULL-- -    -- find renderable positions
' UNION SELECT NULL,CONCAT(username,':',pass_hash),NULL
  FROM users LIMIT 2,1-- -                -- skip two rows, take one`,
          },
          {
            type: "p",
            text: "Reconnaissance before loot: `information_schema` is the catalogue of the catalogue — `information_schema.tables` lists table names per schema, `information_schema.columns` lists every column of every table, and helpers like database(), version(), and user() orient you inside the instance. From there the target table falls in one statement.",
          },
          {
            type: "p",
            text: "By hand you live in Burp Suite — Repeater to craft one request at a time and study the raw response, Intruder to sweep a payload list across a parameter. Automated, sqlmap does the whole ritual: `--batch` keeps it hands-off, `--technique=U` pins it to UNION, and `--dbs`, `--tables`, then `--dump -T users` walk from database list to a dumped table. Learn the manual ritual first — sqlmap is a power tool, not a substitute for understanding the mechanics it automates.",
          },
          {
            type: "list",
            items: [
              "input concatenated into a shell call is the same bug with a different interpreter",
              "delimiters — semicolon, newline, ampersand, backtick — chain your command after theirs",
              "allowlist what the parameter may contain; prefer native APIs over invoking a shell",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Splitting keywords past a filter",
            text: "WAFs commonly block the literal adjacent words UNION and SELECT. Splitting them with an inline comment — UN/**/ION — defeats naive signatures, which is exactly why byte filtering is not a fix.",
          },
        ],
        task: {
          prompt:
            "The product search of shop.trainlab.example builds this query: SELECT id, name, price FROM products WHERE cat = '$cat'. Your probes confirmed the name column renders to the page and the width is aligned. You now fire: cat=x' UNION SELECT NULL, CONCAT(username, ':', pass_hash), NULL FROM users LIMIT 2,1-- - . The users table you already dumped reads: (1, anna, 9f2c11) (2, bob, 77aa02) (3, carol, 5d1b88) (4, dave, c0ffee) — rows as (id, username, pass_hash). What exact string renders in the name column of the row your payload returns?",
          format: "The concatenated string exactly as rendered — username, separator, hash.",
          example: "if the payload had LIMIT 0,1 the shape would be anna:9f2c11",
        },
        answer: {
          type: "input",
          accepted: ["carol:5d1b88"],
          explain:
            "LIMIT 2,1 is zero-based: skip the first two users (anna, bob), take the next — carol. The CONCAT joins username and pass_hash with the colon separator, so the rendered name column reads carol:5d1b88.",
        },
        hints: [
          "LIMIT offset,count skips offset rows before taking count — and the offset is zero-based, so the row taken is not row two of the table.",
          "Only the CONCAT expression lands in the rendered column: its two fields joined by a single separator character.",
          "Drop the first two rows of the dumped table, then join the next row's username and hash with the separator.",
        ],
        guidewalk: [
          "Parse the payload: a CONCAT expression and a LIMIT with an offset of two.",
          "Skip two rows in the dumped users table — the offset is zero-based.",
          "Join that row's username and pass_hash with the CONCAT separator.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "WEB-402-L3",
        idx: 3,
        title: "Blind, Boolean & Time-Based + the WAF Mindset",
        brief: "Extract data one bit at a time when nothing renders, past naive filters.",
        theory: [
          {
            type: "p",
            text: "Silence is not safety. When errors are suppressed and output is byte-identical for every input, the query can still answer **one bit per request** — boolean-blind extraction. You fold a condition into the query so the page itself becomes the oracle: condition true renders the normal page, condition false renders the empty variant. String comparisons turn that single bit into characters.",
          },
          {
            type: "code",
            lang: "sql",
            caption: "The oracle patterns on synthetic targets",
            code: `-- boolean oracle: does character one of the code equal 'x'?
?code=7' AND (SELECT SUBSTRING(vault_code,1,1) FROM vault WHERE id=1)='x'-- -
-- timing oracle: let the clock answer instead
?code=7' AND IF((SELECT SUBSTRING(vault_code,1,1) FROM vault WHERE id=1)='x',SLEEP(5),0)-- -`,
          },
          {
            type: "p",
            text: "Per character you binary-search: a greater-than probe against the midpoint halves the alphabet, an equality probe pins the value, and SUBSTRING(col, n, 1) walks the string position by position. It is slow and deliberate — which is why you spend it on the columns you actually need rather than the whole table, and why you keep probe counts in your engagement notes.",
          },
          {
            type: "p",
            text: "The WAF mindset is about **signatures, not semantics**: filters match byte shapes — keyword pairs, exact case, whitespace, comment syntax. Defeating a naive filter is craft, not cleverness: random case, inline comments splitting a keyword, alternate encodings, whitespace variants. Conceptually these are all the same move — express the same SQL in a shape the filter did not anticipate.",
          },
          {
            type: "list",
            items: [
              "case variation — SeLeCt reads fine to the database parser",
              "inline comment splitting — UN/**/ION keeps the parser happy and the signature unhappy",
              "encoded forms — URL or hex encoding of the bytes the filter greps for",
              "sqlmap's --tamper=space2comment,between automates the rewriting game",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Timing attacks are loud",
            text: "Every SLEEP is server load, log noise, and occasionally a self-inflicted denial of service. Use timing only when nothing else answers, and keep the delay small enough for the target to survive the engagement.",
          },
        ],
        task: {
          prompt:
            "The status endpoint of vault.trainlab.example is fully blind — errors suppressed, output byte-identical whatever you send — so you build a boolean oracle over the vault code, one character per position. Your probe log (each probe tests SUBSTRING(code, position, 1); TRUE renders the normal page, FALSE the empty variant): position one: >'m' TRUE | ='o' FALSE | ='n' TRUE. position two: >'a' TRUE | ='p' FALSE | ='0' TRUE. position three: >'z' FALSE | ='u' FALSE | ='v' TRUE. position four: >'m' FALSE | ='b' FALSE | ='a' TRUE. What is the complete vault code?",
          format: "The reconstructed string, exactly, lowercase.",
          example: "if the pins read q,7,z,k you would submit q7zk",
        },
        answer: {
          type: "input",
          accepted: ["n0va"],
          explain:
            "The TRUE equality pins are n, 0, v, a at positions one through four, each consistent with its range probes (n>m, 0>a, v<z, a<m) — the vault code is n0va.",
        },
        hints: [
          "For each position, the equality probe that returned TRUE pins the character; the range probes only bracket it.",
          "Walk the positions in order, collecting the pinned character from each position's equality probes.",
          "The result mixes letters and a digit — assemble exactly what the pins gave you, in position order.",
        ],
        guidewalk: [
          "For each position, read off the equality probe marked TRUE.",
          "Cross-check the pinned character against that position's range probes.",
          "Assemble the pinned characters in position order.",
        ],
        xp: 120,
        minutes: 35,
      },
      {
        id: "WEB-402-L4",
        idx: 4,
        title: "Capstone: Pin the Column Count",
        brief: "Derive a query's hidden width from probe behavior alone.",
        theory: [
          {
            type: "p",
            text: "The capstone question on any fresh injectable endpoint is width: how many expressions does the original SELECT carry? You cannot write a legal UNION until you know, and the endpoint hides its source. Two independent probes answer it — and when they agree, you hold a measurement, not a guess.",
          },
          {
            type: "p",
            text: "Probe one, the ORDER BY walk: order the result by successive ordinals until the database errors with 'Unknown column' — the last ordinal that still renders is the width. Probe two, the UNION mismatch: pad a UNION with NULL entries until the 'different number of columns' error disappears — the entry count that renders is the width, and it also shows you where rendering happens. Cross-agreement between the two is your confidence.",
          },
          {
            type: "code",
            lang: "sql",
            caption: "Both probes agreeing on a width of six",
            code: `' ORDER BY 6-- -      -- renders: the query is at least this wide
' ORDER BY 7-- -      -- errors: width is exactly six
' UNION SELECT NULL,NULL,NULL-- -                 -- mismatch error
' UNION SELECT NULL,NULL,NULL,NULL,NULL,NULL-- -  -- renders: width confirmed`,
          },
          {
            type: "list",
            items: [
              "quote test first — does input break the parser at all",
              "ORDER BY walk to bound the width from above",
              "UNION NULL padding to confirm width and locate renderable positions",
              "only then spend probes on information_schema and the target table",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Width is a property of the endpoint",
            text: "The width belongs to the original query, not your payload — every UNION you ever write against this endpoint must carry exactly that many expressions, every single time.",
          },
          {
            type: "p",
            text: "The same discipline applies to command-injection targets: first prove the delimiter reaches the interpreter with an inert marker, then measure what the parameter context allows, and only then chain anything real. Measurement before exploitation is the whole habit this path is building.",
          },
        ],
        task: {
          prompt:
            "The wares search endpoint on deals.trainlab.example builds a SELECT with a private column list the app never exposes. Your probe log: walking ORDER BY upward, the ordinal four makes the database throw 'Unknown column', while the ordinal three still renders the page normally; a UNION carrying two NULL entries dies with 'The used SELECT statements have a different number of columns'; a UNION carrying three NULL entries renders a blank row into the results grid. How many expressions must every working UNION SELECT carry on this endpoint?",
          format: "A single integer.",
          example: "if the walk failed at seven and rendered at six you would submit 6",
        },
        answer: {
          type: "input",
          accepted: ["3"],
          explain:
            "ORDER BY fails above three and the UNION mismatch error clears only at three NULL entries — the original SELECT carries three expressions, so every working UNION must supply exactly three.",
        },
        hints: [
          "The ORDER BY walk terminates exactly one step past the true width — the last ordinal that renders equals the width.",
          "The UNION mismatch error disappears precisely when the NULL entry count matches the original SELECT list.",
          "Both probes in the log agree on one width — submit that count as a plain integer.",
        ],
        guidewalk: [
          "Find the last ORDER BY ordinal that renders without error.",
          "Confirm with the UNION NULL-entry count that stops the mismatch error.",
          "Report the width both probes agree on.",
        ],
        xp: 130,
        minutes: 40,
      },
    ],
    assessment: {
      title: "WEB-402 Certification Check",
      questions: [
        {
          q: "An endpoint suppresses all errors and returns byte-identical bodies for true and false conditions. Which injection class still works?",
          options: ["UNION-based", "Error-based", "Boolean-blind", "Time-based blind"],
        },
        {
          q: "An ORDER BY probe renders at ordinal five and errors at six. How many columns does the original SELECT carry?",
          options: ["4", "5", "6", "7"],
        },
        {
          q: "Which sqlmap invocation dumps one known table with no interactive prompts?",
          options: [
            "sqlmap -u URL --dbs",
            "sqlmap -u URL --technique=E",
            "sqlmap -u URL --tamper=space2comment",
            "sqlmap -u URL --dump -T users --batch",
          ],
        },
        {
          q: "Why must a UNION SELECT pad with NULL entries?",
          options: [
            "To slow the query for timing attacks",
            "To bypass the WAF's keyword filter",
            "To match the original SELECT's column count and positions",
            "To make the query read-only",
          ],
        },
        {
          q: "Input reaches os.system('ping ' + host). Which measure actually removes the bug class?",
          options: [
            "Escaping quotes in host",
            "Blocking the semicolon character only",
            "Logging every ping invocation",
            "Validating host against a strict allowlist and avoiding the shell",
          ],
        },
      ],
      answers: [
        { idx: 3, why: "With no output difference at all, only a delay oracle — or an out-of-band channel — can still answer questions." },
        { idx: 1, why: "The last ordinal that renders is the width; the error above it pins the count at exactly five." },
        { idx: 3, why: "--dump -T targets the table and --batch answers every prompt with defaults, keeping the run non-interactive." },
        { idx: 2, why: "A UNION joins two result sets of identical shape — the NULL entry count must match the original width." },
        { idx: 3, why: "Allowlist validation plus not invoking the interpreter removes the class; blocking one delimiter is whack-a-mole." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "WEB-403",
    code: "WEB-403",
    title: "Auth, Sessions & Access Control",
    level: "medium",
    summary:
      "Where apps decide who you are and what you may touch: password storage with bcrypt and argon2, session failure modes from fixation to JWT algorithm abuse, and the missing object-ownership checks behind every IDOR.",
    hours: 5,
    lessons: [
      {
        id: "WEB-403-L1",
        idx: 1,
        title: "Authentication vs Authorization & Password Storage",
        brief: "Separate identity from permission, and read a password hash like a defender.",
        theory: [
          {
            type: "p",
            text: "**Authentication** answers 'who are you' and **authorization** answers 'what may you touch' — conflating the two is the root of most web compromises. A perfectly authenticated user can still be unauthorized for an object, and the later lessons in this course attack exactly that seam. For now, the identity side: how a server stores passwords without ever storing passwords.",
          },
          {
            type: "p",
            text: "Password storage is hashing with intent: **slow, salted, memory-hard**. Fast hashes like MD5 or SHA-1 were built for checksums — a GPU rig chews billions per second, so any leak becomes an instant crack. Password hashes are deliberately expensive instead: **bcrypt** with a tunable cost parameter, or **argon2id**, which adds memory hardness that fights GPUs outright.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Anatomy of a bcrypt hash",
            code: `$2b$12$R9h2XwOuQmRj8hZk9LmN0uOaBcDeFgHiJkLmNoPqRsTuVw
 ^   ^
 |   cost parameter: each +1 doubles the work per verification
 scheme tag`,
          },
          {
            type: "table",
            head: ["Algorithm", "Property that matters", "Verdict"],
            rows: [
              ["bcrypt", "adaptive cost, salted per hash", "solid classic with a CPU budget dial"],
              ["argon2id", "memory-hard plus tunable time cost", "the modern default, Password Hashing Competition winner"],
              ["MD5", "fast, unsalted", "broken for passwords — never"],
              ["SHA-1", "fast, unsalted", "the same failure shape"],
            ],
          },
          {
            type: "p",
            text: "The cost parameter is the budget dial: every increment of it **doubles** verification work on the same hardware. Tune it so a login stays inside your latency budget while making offline cracking of a leaked hash painful. Salting — built into both bcrypt and argon2 — makes identical passwords hash differently and kills precomputed rainbow tables; a **pepper** (a secret kept in config, not the database) adds insurance if only the database leaks.",
          },
          {
            type: "list",
            items: [
              "argon2id or bcrypt with a cost tuned to roughly a tenth of a second per verification",
              "per-user salts — automatic in both — plus an optional pepper outside the database",
              "rate limiting and progressive lockouts on the login endpoint",
              "length-over-complexity policies: passphrases beat symbol soup",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Never hand-roll password hashing",
            text: "The library owns the format, salt generation, and constant-time comparison. Hand-rolled schemes leak through timing bugs and format drift, and they always look fine right up until the database leaks.",
          },
        ],
        task: {
          prompt:
            "The login service of shop.trainlab.example measures a bcrypt verification of hash A at 100 ms. Hash A's header reads $2b$10$ — cost parameter 10. Hash B is the same scheme with header $2b$13$ — cost 13. Assuming the doubling rule for that parameter on identical hardware, how many milliseconds should verifying hash B take?",
          format: "A single integer (milliseconds).",
          example: "if the gap were one increment you would submit 200",
        },
        answer: {
          type: "input",
          accepted: ["800"],
          explain:
            "Cost 13 minus cost 10 is three increments, and each increment doubles the work: 2^3 = 8, so 8 × 100 ms = 800 ms per verification of hash B.",
        },
        hints: [
          "Count the increments between the two cost settings first — the rule is per-increment, not per-setting.",
          "The number of increments is the exponent on the doubling factor.",
          "Scale the measured verification time by two raised to that exponent.",
        ],
        guidewalk: [
          "Subtract the smaller cost setting from the larger to count increments.",
          "Raise the doubling factor to that count.",
          "Multiply the measured verification time by that factor.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "WEB-403-L2",
        idx: 2,
        title: "Session Attacks: Fixation, JWT alg & Weak Secrets",
        brief: "Read a bearer token's clock and know the classic session failures by name.",
        theory: [
          {
            type: "p",
            text: "A session is server-side state behind a client-side handle, and its attacks are lifecycle attacks. **Session fixation**: the attacker arranges for the victim to hold a session identifier the attacker already knows — a link like ?sid=XYZ, a cookie planted from a sibling subdomain — and if the server accepts that identifier at login without rotating it, the attacker rides in on a session value they chose in advance.",
          },
          {
            type: "p",
            text: "**JWTs** package claims — subject, role, issue time, expiry — as a signed token: header.payload.signature, with header and payload just base64url text anyone can read. The classic failures live in misplaced trust: a verifier that honors the token's own declared algorithm (the `none` downgrade), or one that verifies RS256 tokens but lets the header switch them to HS256 — at which point the public RSA key, publicly known, becomes the HMAC secret an attacker can freely sign with. That is the **key confusion** family.",
          },
          {
            type: "code",
            lang: "js",
            caption: "The missing allowlist that makes algorithm attacks work",
            code: `// broken: the token declares its own algorithm
const verified = jwt.verify(token, keyFor(header.alg));
// fixed: the verifier pins the allowed set
const verified = jwt.verify(token, pubKey, { algorithms: ["RS256"] });`,
          },
          {
            type: "p",
            text: "Weak secrets complete the triangle: an HS256 token is only as strong as the string it was signed with — short or dictionary secrets crack offline with hashcat's JWT mode (`hashcat -m 16500`) or jwt_tool's cracker. The clock claims matter just as much: iat is issue time and exp is expiry, both epoch seconds, and every verifier must judge expiry on **its own clock**, never the token's. Reading the claims is a skill of its own: split on the dots, base64url-decode the middle segment, read the JSON.",
          },
          {
            type: "list",
            items: [
              "rotate the session identifier at every privilege change — login above all",
              "cookie flags on the handle: Secure, HttpOnly, SameSite",
              "server-side revocation on logout — a signed-out token must actually die",
              "JWT hygiene: pin the algorithm allowlist, strong random secrets, verify exp",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Signed is not encrypted",
            text: "A JWT is a postcard with a wax seal. The middle segment is public data; anything sensitive placed in the payload is base64 with a bow on it.",
          },
        ],
        task: {
          prompt:
            "You captured this bearer token from api.shop.trainlab.example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhZ2VudCIsImlhdCI6MTcyMDAyMDAwMCwiZXhwIjoxNzIwMDMyNjAwfQ.7fXk9Qm2Lw — and your client clock reads epoch 1720020000. Apply the lesson's decoding rule: split on the dots, base64url-decode the middle segment, read the claims. How many seconds of validity does the token still have at that moment?",
          format: "A single integer (seconds).",
          example: "if exp minus now came to 900 you would submit 900",
        },
        answer: {
          type: "input",
          accepted: ["12600"],
          explain:
            "The payload decodes to sub=agent, iat=1720020000, exp=1720032600. Remaining validity: 1720032600 − 1720020000 = 12600 seconds.",
        },
        hints: [
          "Split the token on its two dots; only the middle segment holds claims, and it is base64url-encoded JSON.",
          "Decode it and read the expiry claim — an epoch second count, not a date string.",
          "Subtract the given clock value from that expiry claim to get the remaining seconds.",
        ],
        guidewalk: [
          "Extract the middle dot-separated segment.",
          "Base64url-decode it into the claims object.",
          "Subtract the given clock reading from the expiry claim.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "WEB-403-L3",
        idx: 3,
        title: "IDOR & Broken Access Control",
        brief: "Hunt missing ownership checks on object references with a two-account method.",
        theory: [
          {
            type: "p",
            text: "**IDOR** — insecure direct object reference — is authorization forgotten at the object layer: the endpoint takes an object identifier (an order, an invoice, a profile) and serves whoever asks, without re-asserting that the authenticated principal owns it. The name points at the identifier; the actual bug is the missing check behind it. Broken access control has sat at the top of OWASP's list for years precisely because it is this simple.",
          },
          {
            type: "p",
            text: "Sequential identifiers are what make it an enumeration engine: order ids 1041, 1042, 1043 imply a walkable namespace. Swapping to UUIDs hides the walk — but hiding is not authorizing: a leaked or guessed UUID still serves the object if the check is still missing. ID obfuscation is a curtain, not a lock, and auditors who accept it as one write the postmortem's opening line.",
          },
          {
            type: "table",
            head: ["Pattern", "Tell in the trace", "Real fix"],
            rows: [
              ["Sequential id, no ownership check", "your order id serves another user's data", "bind reads and writes to the session principal"],
              ["Mass assignment", "a hidden role or price field accepted from client JSON", "allowlist submitted fields at the binder"],
              ["Client-held role state", "trust decisions read back from the page", "recompute every trust decision server-side"],
              ["Verb asymmetry", "GET enforces authorization, PUT on the same object does not", "one policy for every verb on the object"],
            ],
          },
          {
            type: "p",
            text: "The hunting method always uses two accounts you own: create an object as one, request it as the other, and swap identifiers in both directions. Escalate horizontally — same privilege level, other users' objects — and vertically, into objects or fields your level should never see. Automate the sweep with Burp Intruder across the identifier parameter and diff who actually gets served what.",
          },
          {
            type: "list",
            items: [
              "order and invoice APIs with guessable identifiers",
              "download endpoints keyed by filename or path",
              "chat and message threads addressed by thread id",
              "internal surfaces exposed without a second check",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "The fix lives in the query",
            text: "Every object read and write must scope by the authenticated principal in the data layer. 'The UUID makes it unguessable' is the sentence that appears in the postmortem, every time.",
          },
        ],
        task: {
          prompt:
            "The order API of shop.trainlab.example serves GET /api/orders/{id}; order ids are sequential starting at 1001. Alice (user 12) fetched order 1005 in her trace — it belongs to Bob (user 19), and the API performs no ownership check at all. The shop currently holds 40 orders, 6 of them Alice's own. The API rate-limits her token to five order lookups per minute. Alice intends to pull every order that is not hers, as fast as the limit allows. What is the minimum whole number of minutes she needs?",
          format: "A single integer (minutes).",
          example: "if she needed to cover 20 foreign orders at ten per minute you would submit 2",
        },
        answer: {
          type: "input",
          accepted: ["7"],
          explain:
            "40 − 6 = 34 orders are not hers; at five lookups per minute that is ceil(34/5) = 6.8, so 7 whole minutes — a partial minute of waiting still counts as a minute.",
        },
        hints: [
          "Start with the count of foreign orders: the total minus the ones she already owns.",
          "Divide that count by the per-minute lookup budget the rate limit allows.",
          "The division leaves a remainder, so the answer rounds up to whole minutes.",
        ],
        guidewalk: [
          "Compute the number of orders that are not hers.",
          "Divide by the per-minute rate limit.",
          "Round up — a partial minute is still a full minute on the clock.",
        ],
        xp: 120,
        minutes: 35,
      },
      {
        id: "WEB-403-L4",
        idx: 4,
        title: "Capstone: Decode the Token",
        brief: "Pull the claims out of a bearer token and see what the endpoint trusts.",
        theory: [
          {
            type: "p",
            text: "The capstone habit: treat a JWT as readable state, never as an opaque blob. Split on the dots, base64url-decode the middle segment, and read what the issuer claims — subject, role, validity window. The header tells you the algorithm the signer claims to have used; the payload tells you who the server believes it is talking to. Neither is secret.",
          },
          {
            type: "table",
            head: ["Claim", "Meaning", "Abuse vector when trusted blindly"],
            rows: [
              ["sub", "the subject the token authenticates", "spoofed identity once the signature falls"],
              ["role / scope", "permissions the issuer granted", "the classic privilege payload"],
              ["iat / exp", "issued-at and expiry, epoch seconds", "replay if the verifier skips its own clock"],
              ["alg (header)", "signature algorithm the token declares", "none and key-confusion downgrades when unpinned"],
            ],
          },
          {
            type: "code",
            lang: "bash",
            caption: "The decode, in a shell",
            code: `echo eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9 | tr '_-' '/+' | base64 -d
# CyberChef's "From Base64" with the URL-safe alphabet does the same`,
          },
          {
            type: "p",
            text: "Then audit the trust: who can set each claim, and does any endpoint gate on a claim the client can influence? Gating an endpoint purely on a role claim is safe only while the signature is unforgeable — key confusion or a cracked weak secret turns that claim into the attacker's pen, because the verifier will vouch for whatever the payload says.",
          },
          {
            type: "list",
            items: [
              "is the signature algorithm pinned by the verifier, or read from the token?",
              "which claim does the protected endpoint actually branch on?",
              "does expiry get checked against the verifier's own clock?",
              "is any claim echoed from user input at issuance time?",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Audit the wall, not the postcard",
            text: "If your review gates anything on payload contents, the signature scheme is the only wall left — and the wall is exactly where the review effort belongs.",
          },
        ],
        task: {
          prompt:
            "The elevated dashboard of shop.trainlab.example accepts bearer tokens and — per the source you reviewed — gates access purely on the token's role claim. An anonymous drop posted this candidate token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1XzkxIiwicm9sZSI6ImFkbTFuIiwiaWF0IjoxNjAwMDAwMDAwLCJleHAiOjE2MDAwODY0MDB9.tRN3xSigQ7 — Decode the middle segment and report the exact value carried in the role claim.",
          format: "The role value exactly as decoded (a short leetspeak string).",
          example: "if the role decoded to editor you would submit editor",
        },
        answer: {
          type: "input",
          accepted: ["adm1n"],
          explain:
            "The payload decodes to sub=u_91, role=adm1n, iat=1600000000, exp=1600086400 — the dashboard's trusted role claim reads adm1n.",
        },
        hints: [
          "Take the middle dot-delimited segment and base64url-decode it — the claims are plain JSON.",
          "Read the role key's value; the token also carries a subject and two timing claims.",
          "The value is a short leetspeak variant of a privilege word — copy it exactly as decoded, not its plain English spelling.",
        ],
        guidewalk: [
          "Isolate the middle segment between the two dots.",
          "Base64url-decode it into the claims JSON.",
          "Read the role claim's value verbatim.",
        ],
        xp: 130,
        minutes: 40,
      },
    ],
    assessment: {
      title: "WEB-403 Certification Check",
      questions: [
        {
          q: "Raising bcrypt's cost setting from 9 to 11 multiplies each verification by...",
          options: ["2", "4", "8", "no change"],
        },
        {
          q: "The core fix for session fixation is:",
          options: [
            "longer session identifiers",
            "encrypting the session cookie",
            "rotating the identifier at every privilege change, login first",
            "blocking XSS everywhere",
          ],
        },
        {
          q: "Why does a JWT downgrade from RS256 to HS256 break verifiers?",
          options: [
            "HS256 is inherently weaker for short payloads",
            "RS256 tokens cannot be base64-decoded",
            "HS256 disables expiry checking",
            "the verifier may sign with the RSA public key treated as the HMAC secret",
          ],
        },
        {
          q: "The root fix for IDOR is:",
          options: [
            "binding object access to the authenticated principal in the data layer",
            "switching identifiers to UUIDs",
            "putting a WAF in front of the API",
            "hashing object ids in the client",
          ],
        },
        {
          q: "A token's exp is 1600086400 and the verifier's clock reads 1600086300. The token is...",
          options: [
            "expired 100 seconds ago",
            "valid for 100 more seconds",
            "valid for 86400 more seconds",
            "invalid because iat is in the future",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Two increments, each doubling: 2^2 = 4 times the work on the same hardware." },
        { idx: 2, why: "Rotation invalidates the pre-positioned identifier; length and encryption never address an attacker-known value." },
        { idx: 3, why: "The public key is public — as the HMAC key it lets anyone mint validly-signed tokens." },
        { idx: 0, why: "Authorization is a server-side property of the query; identifier shape only hides the namespace." },
        { idx: 1, why: "Expiry minus the verifier's own clock leaves 100 seconds of validity." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "WEB-404",
    code: "WEB-404",
    title: "Business Logic & Race Conditions",
    level: "hard",
    summary:
      "The bug class scanners cannot see: client-controlled prices, negative quantities, stacked coupons and check-then-act races that drain balances — where a perfectly patched app still bleeds money through arithmetic.",
    hours: 5,
    lessons: [
      {
        id: "WEB-404-L1",
        idx: 1,
        title: "Logic-Flaw Taxonomy",
        brief: "Map a checkout's behavior onto the taught taxonomy of logic flaws.",
        theory: [
          {
            type: "p",
            text: "Business logic bugs are the absence of a check nobody wrote down: the code is correct, the model is wrong. No signature matches them and no scanner infers them — they are found by threat-modeling the application's own money and state machines. That is why they pay: one wrong assumption about arithmetic or ordering, repeated at scale, and the ledger drifts quietly for months.",
          },
          {
            type: "table",
            head: ["Class", "The wrong assumption", "Canonical exploit shape"],
            rows: [
              ["Client-controlled price", "the checkout reuses the submitted unit price", "edit the price field, pay a cent"],
              ["Negative quantity", "quantity is a positive integer", "a negative quantity flips the total into a credit"],
              ["Coupon stacking", "a single-use code is checked once, atomically", "apply the code per line or per parallel request"],
              ["Currency & rounding", "one currency, sane rounding", "mix currencies or hunt rounding drift"],
              ["Refund abuse", "a refund returns what was paid", "re-credit at the current, higher price"],
              ["Step skipping", "the client walks the workflow in order", "jump straight to the fulfillment endpoint"],
            ],
          },
          {
            type: "p",
            text: "Read the table as a checklist against any order flow: what does the server trust from the client — price, quantity, coupon, currency, step — and what does it recompute? Every trusted-but-recomputable field is a class candidate. The hunt is differential: run the same order twice with one field mutated and diff the ledger, not the response.",
          },
          {
            type: "list",
            items: [
              "map the order state machine end to end — every step, every actor",
              "mark every field crossing the client-server trust boundary",
              "mutate each field alone: price, quantity, coupon, currency, step order",
              "follow the money: every place a total is computed, charged, or refunded",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Money belongs server-side",
            text: "Pricing logic belongs server-side with audit trails. The client is a suggestion box with pixels — never a source of truth about money.",
          },
          {
            type: "p",
            text: "The same discipline feeds the rest of the course: the next lesson works a single price tamper in full arithmetic, the one after removes the sequencing assumption entirely with parallel requests, and the capstone chains all of it into one number a client executive can read and wince at.",
          },
        ],
        task: {
          prompt:
            "Red-team notes on the checkout of mall.trainlab.example read: the order JSON includes unit_price and the server multiplies it as submitted; the quantity field accepts negative values and the multiplier runs anyway; the coupon field happily applies the same promo code on every order line; a returned item always re-credits the wallet at the current listed price, not the price actually paid. Cross-referencing the taught taxonomy, how many distinct logic-flaw classes are present in this one flow?",
          format: "A single integer.",
          example: "if only the price and quantity notes existed you would reply 2",
        },
        answer: {
          type: "input",
          accepted: ["4"],
          explain:
            "Client-controlled price, negative quantity, coupon stacking, and refund re-crediting at the wrong amount — four distinct classes from the taxonomy; currency confusion and step skipping are the two absent.",
        },
        hints: [
          "Map each red-team note onto exactly one taxonomy row — one note, one class.",
          "The coupon behavior and the wallet-refund behavior are two separate classes, not one combined bug.",
          "Count your mapped rows; the flow skips the currency and workflow classes entirely.",
        ],
        guidewalk: [
          "Lay the taxonomy rows beside the red-team notes.",
          "Tick one class per note that maps onto it.",
          "Count the ticks and compare against the untouched rows.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "WEB-404-L2",
        idx: 2,
        title: "A Worked Price-Manipulation Case",
        brief: "Compute exactly what a tampered checkout charges on the synthetic mall.",
        theory: [
          {
            type: "p",
            text: "Here is the worked-case shape used throughout the lab: a checkout API whose arithmetic is honest but whose inputs are naive. The rules of the synthetic shop: subtotal = quantity × submitted unit price; a coupon takes a percentage off the subtotal; shipping is a flat fee unless the subtotal crosses a threshold; the computed total is then charged. Honest arithmetic, untrusted inputs — the entire bug in one sentence.",
          },
          {
            type: "code",
            lang: "json",
            caption: "An order the client actually sends (lab numbers differ from task numbers)",
            code: `{
  "sku": "MUG-BL",
  "qty": 1,
  "unit_price": 2.00,
  "coupon": "HALF50"
}`,
          },
          {
            type: "p",
            text: "The tamper walk, step by step on those lab numbers: subtotal first (quantity × submitted price = 2.00), then the coupon percentage against that subtotal (HALF50 → 1.00), then the shipping rule tested against the subtotal (it misses the threshold, so the flat fee of 4.99 applies), then the sum: the store charges 5.99. What the server should have done — look the price up by SKU server-side and bound the quantity — is exactly what it did not.",
          },
          {
            type: "list",
            items: [
              "a price field inside the client's JSON at all — the class signature",
              "totals that disagree with catalogue price × quantity",
              "coupon math that runs per line without single-use state",
              "an order replay that charges a different amount for the same SKU",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "The response is ground truth",
            text: "Replay the tampered order in Burp Repeater and read the charged amount from the response — the response is what the ledger actually saw, not what the UI rendered.",
          },
          {
            type: "p",
            text: "Command injection taught the same lesson with a different interpreter: the pricing engine should receive validated inputs, not client prose. A server-side SKU lookup kills the price class outright; bounds on quantity kill its negative twin.",
          },
        ],
        task: {
          prompt:
            "checkout.mall.trainlab.example prices orders by these rules: subtotal = quantity × submitted unit price; coupon WINTER20 takes twenty percent off the subtotal; shipping is a flat $9.99 unless the subtotal reached $75; the store then charges the computed total. You replay the order below in Burp Repeater, editing only the unit price field: { \"sku\": \"DRONE-K1\", \"qty\": 2, \"unit_price\": 0.50, \"coupon\": \"WINTER20\" } — What total, in dollars, does the store charge for this tampered order?",
          format: "A decimal in dollars, like 12.34.",
          example: "if the arithmetic came to five flat you would submit 5.00",
        },
        answer: {
          type: "input",
          accepted: ["10.79"],
          explain:
            "Subtotal = 2 × 0.50 = $1.00; WINTER20 drops it to $0.80; the tampered subtotal misses the $75 free-shipping line so the flat $9.99 applies; the store charges 0.80 + 9.99 = $10.79.",
        },
        hints: [
          "Compute the tampered subtotal first: quantity times the submitted unit price.",
          "Apply the coupon against that subtotal only, then test the shipping threshold against the subtotal.",
          "The tampered subtotal misses the free-shipping line — add the flat fee to the discounted subtotal.",
        ],
        guidewalk: [
          "Multiply quantity by the submitted unit price for the subtotal.",
          "Take twenty percent off the subtotal.",
          "Check the threshold, add the shipping fee, and sum the final charge.",
        ],
        xp: 120,
        minutes: 35,
      },
      {
        id: "WEB-404-L3",
        idx: 3,
        title: "Race Conditions & TOCTOU",
        brief: "Break check-then-act patterns with parallel requests and count the damage.",
        theory: [
          {
            type: "p",
            text: "**TOCTOU** — time-of-check to time-of-use — is the sequencing bug: the code checks a precondition, then acts, assuming nothing changed in between. On a single thread that assumption usually holds. Under concurrent requests it never does: between the read and the write, five other copies of the same request are running the same stale read.",
          },
          {
            type: "code",
            lang: "js",
            caption: "The double-spend shape in five lines",
            code: `const card = await db.giftCards.get(id);  // time of check (stale snapshot)
if (card.balance >= total) {              // every parallel copy passes here
  await sleep(jitter);                    // parallelism lives in this window
  card.balance -= total;                  // time of use: blind overwrite
}`,
          },
          {
            type: "p",
            text: "The exploit is **parallelism**: fire N identical requests timed to land inside the same window before any commit — Burp Intruder's parallel threads, or the last-byte-synchronization trick where requests are held open minus one byte and released together. Every request passes the check against the same untouched balance, then each writes its own debit over the others'. The damage is arithmetic: N successes against one balance that could afford one.",
          },
          {
            type: "p",
            text: "The cure is to move arbitration **into the database**, the one place all requests serialize: an atomic conditional update (`UPDATE wallets SET balance = balance - ? WHERE id = ? AND balance >= ?` — rows affected is your answer), or a row lock via SELECT ... FOR UPDATE inside a transaction, or a unique constraint that makes double redemption physically impossible. Idempotency keys kill the replay twin of the same race.",
          },
          {
            type: "list",
            items: [
              "single-use coupons and one-per-account limits",
              "gift card and wallet debits",
              "withdrawals and balance transfers",
              "vote, like, and claim endpoints",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "A process mutex is not a fix",
            text: "Multiple processes and multiple nodes each hold their own lock. The database — or an external atomic store — is the only arbiter every request shares.",
          },
        ],
        task: {
          prompt:
            "A gift card on mall.trainlab.example holds a $50 balance. Checkout debits the card with a read-check-then-update sequence and no lock. You fire six parallel purchases of an $18 item against that card, timed so every request reads the same balance snapshot before any debit commits — all six succeed and ship. What is the card's resulting balance, in dollars, sign included?",
          format: "An integer with its sign, like 12 or -12.",
          example: "if four $10 purchases hit a $25 card you would submit -15",
        },
        answer: {
          type: "input",
          accepted: ["-58"],
          explain:
            "Six debits of $18 total $108 against a snapshot of $50 with no arbitration: 50 − 108 = −58 dollars — the store shipped goods it will never collect.",
        },
        hints: [
          "All six requests passed the check against the same untouched snapshot — none of the debits was blocked.",
          "Sum the six successful charges and apply the whole sum to the original balance.",
          "The arithmetic goes negative; keep the sign exactly as the math produces it.",
        ],
        guidewalk: [
          "Total the six successful charges.",
          "Apply that total to the original card balance.",
          "Keep the sign the arithmetic yields.",
        ],
        xp: 130,
        minutes: 35,
      },
      {
        id: "WEB-404-L4",
        idx: 4,
        title: "Capstone: Tamper + Race, Chained",
        brief: "Chain price tampering, quantity abuse and a wallet race into one number.",
        theory: [
          {
            type: "p",
            text: "Capstone method: read an order flow as an adversary reading two lists — the list of **trusts** (who sets each field) and the list of **sequencings** (who serializes each state change). Then chain the findings: each flaw compounds the next, because a tampered price shrinks what the wallet check ever sees while a race multiplies how many times that shrunken check passes.",
          },
          {
            type: "list",
            items: [
              "price: server-side lookup, or client echo?",
              "quantity: bounded server-side, or validated in the browser?",
              "single-use state: enforced atomically, or checked-then-inserted?",
              "wallet: conditional atomic update, or read-check-write?",
              "valuation: what is the merchandise worth at list price?",
            ],
          },
          {
            type: "code",
            lang: "json",
            caption: "The exploit-order shape (lab numbers)",
            code: `{ "sku": "TAB-8", "qty": 1, "unit_price": 1.00 }
// fired as parallel copies against a wallet that comfortably
// covers each tampered total individually`,
          },
          {
            type: "p",
            text: "Prove the chain with a differential protocol, not a hunch: place one honest order first and record the ledger outcome; then place one tampered order alone and confirm the server accepted the doctored arithmetic; then fire the tampered orders in parallel and count how many landed versus how many the wallet could honestly afford. The gap between those two counts is the race, and the tampered-versus-catalogue price gap is the logic flaw — together they are the finding.",
          },
          {
            type: "p",
            text: "The math of the chained exploit is what the report states: units shipped × list price is the loss, not the dollars collected. The wallet's final negative balance is the accounting scar; the merchandise valuation is the business impact the client understands. Both numbers belong in the finding — one for the engineers, one for the executives.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Write findings as money",
            text: "State it as 'N units at list value M were shipped for a collected total of K.' Executives read arithmetic; adjectives they skip.",
          },
        ],
        task: {
          prompt:
            "Mall's flash-sale endpoint debits the wallet with the same read-then-update race you already proved; quantity is validated only in the browser; unit_price arrives from the client JSON. The console's list price is $14 each, and your wallet holds $1.00. You fire four parallel orders, each exactly: { \"sku\": \"CONSOLE-X\", \"qty\": 2, \"unit_price\": 0.25 } — every order passes the wallet check (each computed total is tiny, and all requests read the same snapshot) and all four land and ship. How many dollars of merchandise, at list price, do you end up holding?",
          format: "A single integer (dollars of list value).",
          example: "if nine single-qty orders of a $6 item landed you would submit 54",
        },
        answer: {
          type: "input",
          accepted: ["112"],
          explain:
            "Four orders × quantity 2 = eight consoles shipped; at the $14 list price that is 8 × 14 = $112 of merchandise, collected for about a dollar of tampered wallet debits.",
        },
        hints: [
          "Count the units that shipped — the per-order quantity times the number of parallel orders that landed.",
          "Every order landed because every wallet check read the same tiny tampered totals.",
          "Value the shipped units at the store's list price, not the price you submitted.",
        ],
        guidewalk: [
          "Multiply the per-order quantity by the count of landed orders.",
          "Value the units at the console's list price.",
          "Report the merchandise value in dollars.",
        ],
        xp: 140,
        minutes: 40,
      },
    ],
    assessment: {
      title: "WEB-404 Certification Check",
      questions: [
        {
          q: "A single-use coupon enforced as check-then-insert breaks under:",
          options: [
            "SQL injection in the coupon field",
            "parallel redemptions that all pass the check before any insert commits",
            "coupon codes being too short",
            "storing coupon state in the session",
          ],
        },
        {
          q: "A quantity of minus two on a ten-dollar item most directly produces:",
          options: [
            "a server error page",
            "an overflow in the order id",
            "a negative total that flips the charge into a credit",
            "a CSRF warning banner",
          ],
        },
        {
          q: "The correct cure for wallet double-spend is:",
          options: [
            "a mutex in the web process",
            "an atomic conditional UPDATE (or row lock) inside a transaction",
            "retrying failed requests automatically",
            "logging all balance reads",
          ],
        },
        {
          q: "Idempotency keys on payment APIs primarily prevent:",
          options: [
            "price tampering",
            "XSS in payment forms",
            "coupon enumeration",
            "duplicate processing of the same intent",
          ],
        },
        {
          q: "The root cause of client-price tampering is:",
          options: [
            "weak TLS on checkout",
            "floating-point rounding error",
            "the server trusting a client-submitted unit price instead of an SKU lookup",
            "missing CSRF tokens",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Every parallel request sees 'not yet redeemed' and inserts its own row — check and insert must be one atomic step." },
        { idx: 2, why: "An unvalidated sign turns the multiplier negative, so the store pays the buyer instead of charging." },
        { idx: 1, why: "All requests serialize at the database; rows-affected is the arbiter no parallel request can dodge." },
        { idx: 3, why: "The same key identifies the same intent, so retries and replays converge on one execution." },
        { idx: 2, why: "Price is a server-side fact of the SKU; echoing the client's number makes money a client field." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "WEB-405",
    code: "WEB-405",
    title: "Advanced Front-End Attacks: XSS, CSRF, CORS",
    level: "hard",
    summary:
      "Attack the browser's own trust model: script injection in every reflection context, payload selection and CSP bypass classes, cross-site request forgery against SameSite policy, and reading a header set to name exactly what still works.",
    hours: 5,
    lessons: [
      {
        id: "WEB-405-L1",
        idx: 1,
        title: "XSS Types & Contexts",
        brief: "Classify reflections by landing zone and know which breakout applies.",
        theory: [
          {
            type: "p",
            text: "**XSS** is attacker script executing inside the page's own origin — inheriting its authenticated requests, its DOM, its authority. The delivery taxonomy is short: **reflected** (your input echoes into the immediate response), **stored** (your input persists and detonates in every later viewer's page — the worm-grade variant), and **DOM** (the site's own client-side script moves tainted data into a sink such as innerHTML).",
          },
          {
            type: "table",
            head: ["Type", "Source of the taint", "Telltale surface"],
            rows: [
              ["Reflected", "the victim's own request parameter", "search-term pages, error echoes"],
              ["Stored", "a persisted field rendered later", "comments, usernames, chat, review walls"],
              ["DOM", "client JS reading location or postMessage", "innerHTML, document.write, eval sinks"],
            ],
          },
          {
            type: "p",
            text: "**Context decides payload** — the single most practical XSS skill. Where the marker lands in the response source dictates which breakout characters matter: an element body wants a complete new tag; a quoted attribute wants a quote-escape followed by a handler; a JS string literal wants quote-escape into executable code; a URL context wants a scheme. Read the landing zone before ever touching a payload — a payload outside its context is inert noise.",
          },
          {
            type: "code",
            lang: "html",
            caption: "One payload per context — the teaching set",
            code: `<div>INJECT</div>            → <script>alert(1)</script>
<input value="INJECT">     → "><svg onload=alert(1)>
<script>var c='INJECT';</script> → '-alert(1)-'
<a href="INJECT">          → javascript:alert(1)`,
          },
          {
            type: "p",
            text: "Impact is never the alert: it is origin-scoped theft (non-HttpOnly cookies, tokens in localStorage), keylogging the DOM, screenshotting the victim's tabs, and exfiltrating CSRF tokens to defeat token defenses from inside. HttpOnly removes cookie **reading** but not the script's ability to make the session act — the victim's requests still ride, carrying the cookie the script cannot see.",
          },
          {
            type: "list",
            items: [
              "inject an inert unique marker (a random token) into the parameter",
              "read the raw response and locate exactly where the marker landed",
              "classify the landing zone: element, attribute, string literal, comment, or URL",
              "only then select the breakout class built for that zone",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Self-XSS is a nothing-burger",
            text: "Pasting a payload into your own browser proves nothing. The value of script injection is always someone else's session executing your code — delivery is the hard half.",
          },
        ],
        task: {
          prompt:
            "The feedback form of notes.trainlab.example reflects four parameters back into the response. You inject the inert marker k1j9 into each and read the raw response source: A. <div class=\"greet\">hello k1j9</div> — B. <input value=\"k1j9\"> — C. <script>var city = 'k1j9';</script> — D. <img alt=\"k1j9\" src=\"/logo.png\"> — How many of the four reflection points land inside a double-quoted attribute value?",
          format: "A single integer.",
          example: "if only the input field landed in an attribute you would reply 1",
        },
        answer: {
          type: "input",
          accepted: ["2"],
          explain:
            "B and D wrap the marker inside a double-quoted attribute value after an equals-sign — the attribute contexts. A lands in element body text and C inside a JS string literal.",
        },
        hints: [
          "Classify each marker's landing zone: element body text, attribute value, or JS string literal.",
          "An attribute context means the marker sits between an equals-sign assignment and a closing double quote inside the tag.",
          "Count the markers that satisfy the attribute test — the div body and the script literal fail it.",
        ],
        guidewalk: [
          "Locate each marker's position in the response source.",
          "Classify its container: element body, quoted attribute, or script string.",
          "Count those inside quoted attribute values.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "WEB-405-L2",
        idx: 2,
        title: "Payload Contexts, CSP & Bypass Classes",
        brief: "Match payloads to contexts and read a policy for its bypass classes.",
        theory: [
          {
            type: "p",
            text: "**CSP** is an allowlist the browser enforces on where script may load and execute: script-src names allowed sources, default-src backfills unlisted directives, a per-response nonce permits only script bearing it, and 'strict-dynamic' lets bootstrap script add its own dependencies. Deployed correctly it is a genuine second wall behind output encoding. Deployed loosely it is a puzzle with published solutions.",
          },
          {
            type: "list",
            items: [
              "'unsafe-inline' present — inline and attribute-handler script simply runs",
              "over-broad host allowlists — wildcards and staging hosts you can plant script on",
              "script gadgets — allowed JSONP endpoints or libraries that turn data into script",
              "missing base-uri — an injected <base> tag hijacks every relative script URL",
              "file upload plus 'self' — attacker-uploaded content executes as same-origin script",
            ],
          },
          {
            type: "code",
            lang: "http",
            caption: "A policy with a real hole in it",
            code: `Content-Security-Policy: default-src 'self';
    script-src 'self' https://cdn.trainlab.example;
    object-src 'none'

# cdn.trainlab.example is allowlisted: anything you can host there
# (or any subdomain a wildcard would widen to) executes`,
          },
          {
            type: "p",
            text: "Payload-to-context matching is the same audit on the injection side: for every reflection, the working payload is a function of the landing zone — tag injection for element bodies, quote-breakout for attributes, string-breakout for JS literals, scheme payloads for URL contexts. A payload that never executes is also information: it tells you the context is not what you assumed, or that a filter is real rather than imagined.",
          },
          {
            type: "p",
            text: "Evaluate policies with tooling, not vibes: Burp's scanner flags gadget and reflective surfaces, and Google's open-source CSP Evaluator enumerates the bypass classes of any header you paste into it. The strong shape — nonce plus strict-dynamic, no host lists — leaves only the gadget class genuinely hard to abuse.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "CSP is a mitigation, not a cure",
            text: "Its job is to make a leftover injection harmless, layered on output encoding — never to replace it. The bypass classes exist precisely for the loose deployments.",
          },
        ],
        task: {
          prompt:
            "Five payload attempts were fired at different reflection points of notes.trainlab.example. Judge which ones execute script: A. Landing zone <div>…</div>; payload <script>alert(1)</script> — B. Landing zone <input value=\"…\">; payload <script>alert(1)</script> — C. Landing zone var city = '…'; payload '-alert(1)-' — D. Landing zone <!-- … -->; payload <script>alert(1)</script> — E. Landing zone <a href=\"…\">; payload javascript:alert(1) — How many of the five attempts actually execute script?",
          format: "A single integer.",
          example: "if only one attempt executed you would reply 1",
        },
        answer: {
          type: "input",
          accepted: ["3"],
          explain:
            "A injects a full tag into element body and executes; C breaks out of the JS string literal into code; E hijacks the href scheme. B stays inside a quoted attribute value and D is buried inside an HTML comment — inert.",
        },
        hints: [
          "Match each payload class to the landing zone it was built to escape: tag injection for element bodies, string-breakout for JS literals, scheme payloads for href contexts.",
          "A script tag inside a quoted attribute value is just text, and nothing inside an HTML comment executes.",
          "Count the attempts whose context actually breaks open under their payload class.",
        ],
        guidewalk: [
          "Pair each payload with the context class it escapes.",
          "Reject the attempts whose landing zone never opens.",
          "Count the executing attempts.",
        ],
        xp: 120,
        minutes: 35,
      },
      {
        id: "WEB-405-L3",
        idx: 3,
        title: "CSRF & SameSite Interplay",
        brief: "Predict when the browser ships the session cookie cross-site.",
        theory: [
          {
            type: "p",
            text: "**CSRF** exploits the browser's ambient authority: the session cookie attaches to requests regardless of who caused them — so a page you merely visit can make your authenticated session perform state changes. No data is read back (that is SOP's job); the damage is done blind, which is why unguessable tokens, not silence, are the defense.",
          },
          {
            type: "table",
            head: ["SameSite value", "Top-level GET navigation", "Background / form POST"],
            rows: [
              ["Strict", "cookie blocked", "cookie blocked"],
              ["Lax", "cookie sent", "cookie blocked"],
              ["None (with Secure)", "cookie sent", "cookie sent"],
            ],
          },
          {
            type: "p",
            text: "The defense stack in order of strength: a **per-session unpredictable token** validated on every state-changing request (the primary), SameSite as defense-in-depth, and Origin/Referer checks as a cheap backstop. SameSite's gaps are structural: Lax still ships the cookie on top-level GET navigations, so state-changing GETs remain rideable; None exists precisely because legitimate cross-site embedding needs it.",
          },
          {
            type: "list",
            items: [
              "a state-changing GET plus a top-level link defeats Lax",
              "cross-site form posts defeat Lax but not None-with-Secure",
              "Strict blocks even top-level navigations — and breaks UX, so it is rare",
              "None without Secure is discarded by modern browsers — the fallback is Lax behavior",
              "an XSS foothold on any sibling subdomain makes the whole SameSite model moot",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Login CSRF, the quiet sibling",
            text: "Fixating the victim into an attacker-controlled account — then harvesting everything they do inside it — needs no data exfiltration at all, only a form post.",
          },
          {
            type: "p",
            text: "Method hygiene closes the loop: state changes belong on POST or PUT with token checks, never on GET. A request that a browser prefetches, a link preview fires, or an image tag triggers should never move money.",
          },
        ],
        task: {
          prompt:
            "Five cross-site attack attempts target the transfer endpoint of bank.trainlab.example, which changes state and validates no token; the session cookie's SameSite attribute is listed per scenario: A. SameSite=Lax; the attack is a top-level link navigation to a state-changing GET. B. SameSite=Strict; the attack is an auto-submitting cross-site form POST. C. SameSite=None, Secure set; the attack is an auto-submitting cross-site form POST. D. SameSite=Lax; the attack is an auto-submitting cross-site form POST. E. SameSite=Strict; the attack is a top-level link navigation to a state-changing GET. How many of the five attempts actually carry the session cookie to the server?",
          format: "A single integer.",
          example: "if four attempts carried the cookie you would reply 4",
        },
        answer: {
          type: "input",
          accepted: ["2"],
          explain:
            "A sends under Lax's top-level navigation allowance and C sends because None-with-Secure attaches everywhere. Strict blocks both of its scenarios (B and E) and Lax blocks the background post (D) — two of five carry the cookie.",
        },
        hints: [
          "Read the SameSite table row by row — the attribute alone decides what cross-site traffic still attaches the cookie.",
          "The None variant attaches on cross-site posts; the Strict variant blocks even top-level navigations.",
          "The Lax variant splits its behavior: top-level navigations ship the cookie, background posts do not.",
        ],
        guidewalk: [
          "Look up each scenario's SameSite value in the taught table.",
          "Classify each attack as a top-level navigation or a background post.",
          "Count the scenarios where the cookie actually attaches.",
        ],
        xp: 120,
        minutes: 35,
      },
      {
        id: "WEB-405-L4",
        idx: 4,
        title: "Capstone: What Still Works",
        brief: "Read a full header set and name the surviving attack class.",
        theory: [
          {
            type: "p",
            text: "Capstone method: hand a full response header set plus the cookie flags, and eliminate. The elimination order that works: **script execution policy** first (can injected markup spawn executing script at all?), then **cookie attachment policy** (does the credential ride cross-site requests?), then **cross-origin read policy** (what may a foreign origin's script read?). Whatever survives every cut is the answer — and the finding.",
          },
          {
            type: "table",
            head: ["Control observed", "What it rules out", "What it leaves standing"],
            rows: [
              ["nonce + strict-dynamic script policy", "injected markup spawning script execution", "rides on the ambient cookie authority instead"],
              ["HttpOnly on the session cookie", "theft of the cookie value via script", "the cookie still rides requests"],
              ["SameSite=None on the session cookie", "nothing about cross-site attachment", "cross-site state changes stay armed"],
              ["frame-ancestors 'none'", "framing the page", "every class that never needed a frame"],
            ],
          },
          {
            type: "list",
            items: [
              "does the script policy contain an inline, gadget, or host-list bypass class?",
              "can script read the session credential at all?",
              "does the cookie attach cross-site regardless of script?",
              "is there a per-request token on the state-changing endpoint?",
            ],
          },
          {
            type: "p",
            text: "The deep pattern: script controls and cookie controls defend **different halves** of the front-end threat model, and only the pair closes both. A wall against script execution does nothing about a request the browser itself is happy to make on your behalf; a cookie that stays home does nothing about script already inside the origin.",
          },
          {
            type: "callout",
            tone: "info",
            title: "The survivor needs no script",
            text: "The class that survives every script-control measure needs no script at all — just a browser that helpfully attaches the credential to a request someone else's page caused. It is the oldest web attack there is, and header hardening alone never touches it.",
          },
        ],
        task: {
          prompt:
            "The hardened responses of shop.trainlab.example now carry: Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-R5nQ' 'strict-dynamic'; object-src 'none'; base-uri 'self'; frame-ancestors 'none' — and the session cookie ships as: sid=…; Secure; HttpOnly; SameSite=None — The state-changing checkout POST endpoint validates no per-request token. Walking the taught elimination order over this header set — script policy first, then cookie attachment — which single attack class remains fully exploitable? Answer with the standard lowercase acronym.",
          format: "The class acronym only, lowercase (three letters).",
          example: "if the surviving class were script injection you would answer xss",
        },
        answer: {
          type: "input",
          accepted: ["csrf"],
          explain:
            "The nonce plus strict-dynamic policy leaves no script-execution bypass class; HttpOnly blocks cookie theft by script; but SameSite=None keeps the cookie riding cross-site requests and the endpoint has no token — the cross-site request forgery class is fully armed.",
        },
        hints: [
          "Start with the script policy: a nonce with strict-dynamic leaves injected markup no way to spawn executing script.",
          "The cookie flags stop reading the credential via script — but the None variant deliberately keeps the cookie riding cross-site requests.",
          "With script execution and credential theft both ruled out, name the class that needs neither: the state-changing cross-site request the browser itself authenticates.",
        ],
        guidewalk: [
          "Audit the script policy for inline, gadget, and host-list bypass classes — find none.",
          "Audit the cookie flags for theft versus attachment semantics.",
          "Name the surviving class by its standard lowercase acronym — it needed no script at all.",
        ],
        xp: 140,
        minutes: 40,
      },
    ],
    assessment: {
      title: "WEB-405 Certification Check",
      questions: [
        {
          q: "Input lands in <div>INJECT</div>. Which payload class executes?",
          options: [
            "javascript:alert(1)",
            "<script>alert(1)</script>",
            "'-alert(1)-'",
            "\"><svg onload=alert(1)>",
          ],
        },
        {
          q: "'unsafe-inline' inside script-src means:",
          options: [
            "inline and attribute-handler script executes",
            "all script is blocked",
            "only remote scripts load",
            "the policy is syntactically invalid",
          ],
        },
        {
          q: "SameSite=None without Secure is treated by modern browsers as:",
          options: [
            "a hard cookie rejection — the cookie is never stored",
            "a fallback to Lax behavior, breaking cross-site attachment",
            "full cross-site attachment anyway",
            "an immediate logout",
          ],
        },
        {
          q: "HttpOnly specifically defeats which XSS impact?",
          options: [
            "page defacement",
            "keylogging the DOM",
            "reading the session cookie via document.cookie",
            "phishing iframes",
          ],
        },
        {
          q: "The primary defense against cross-site request forgery is:",
          options: [
            "the SameSite attribute alone",
            "an unpredictable per-session token validated server-side on every state change",
            "HTTPS everywhere",
            "output encoding of HTML",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Element-body context accepts a complete new tag; the other payloads are built for URL, string, and attribute contexts." },
        { idx: 0, why: "The opt-out flag re-enables exactly the execution vectors CSP was deployed to stop." },
        { idx: 1, why: "Chrome discards the None declaration and applies Lax semantics — cross-site posts stop carrying the cookie." },
        { idx: 2, why: "The flag removes script access to the value; every non-cookie impact of injected script survives it." },
        { idx: 1, why: "Tokens require knowledge the foreign page cannot obtain; SameSite is defense-in-depth with structural gaps." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
];
