import type { BountyProgramSeed } from "./types";

/**
 * BOUNTY_PROGRAMS — six fully synthetic vulnerability-reward programs.
 * Every vendor, domain and artifact is fictional (`.test` TLD). Each program's
 * explorable surface mixes clean endpoints, anomalous responses that hint at
 * the program's real bug set, and endpoints that sit on out-of-scope targets
 * (still explorable — the triage lesson is realizing they are not in scope).
 * Imported ONLY by prisma/seed.ts — never by app code.
 */
export const BOUNTY_PROGRAMS: BountyProgramSeed[] = [
  // ---------------------------------------------------------------
  // 1. SHOPFAST — e-commerce giant
  // ---------------------------------------------------------------
  {
    slug: "shopfast",
    name: "Shopfast Public VRP",
    vendor: "Shopfast Inc. — synthetic e-commerce marketplace",
    brief:
      "Shopfast operates a global marketplace with a v2 REST API, a checkout flow and a lab CDN. We reward researchers who keep our shoppers' data safe: access-control flaws, injection and server-side request bugs are the classes that matter most to us this quarter.",
    policy:
      "Safe harbor: we will not pursue legal action against researchers who act in good faith, stay inside the scope below, use only their own accounts and test data, and stop the moment an issue is demonstrated. Do not access, modify or exfiltrate other customers' real data — prove the flaw with a minimal marker and report within 72 hours of discovery. No denial of service, no social engineering of staff, no spam or physical attacks. Out-of-scope systems are not authorized under this policy even if they are reachable.",
    scope: {
      inScope: [
        { target: "*.shopfast.test", notes: "All Shopfast-owned web properties; business-logic and access-control bugs welcome." },
        { target: "api.shopfast.test", notes: "Public REST API v2. Use API keys issued via the hunter portal only." },
        { target: "checkout.shopfast.test", notes: "Payment initiation flow. Test cards from the hunter portal only; no card testing at volume." },
        { target: "cdn.shoplab.test", notes: "Static asset origin used by Shopfast Labs; cache-poisoning issues in scope." },
        { target: "status.shopfast.test", notes: "Status page and its JSON incident API at /api/incidents." },
      ],
      outOfScope: [
        { target: "payments.shopfast-bank.test", reason: "Third-party card processor (ShopBank). Their endpoint, their program — report processor bugs to the acquirer, not here." },
        { target: "marketing.shopfast.test", reason: "Operated by an external marketing agency under a separate contract; we cannot authorize testing we do not own." },
        { target: "blog.shopfast-press.test", reason: "Legacy press site on agency hosting, slated for decommission; no fixes will ship from our side." },
        { target: "10.10.10.0/24", reason: "Corporate office VLAN — internal infrastructure is covered by the private penetration-test program only." },
      ],
    },
    rewards: { low: "$100 – $500", medium: "$500 – $2,500", high: "$2,500 – $10,000", critical: "$10,000 – $25,000" },
    surface: [
      {
        path: "https://www.shopfast.test/",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "Server: nginx",
          "X-Frame-Options: DENY",
          "",
          "<!DOCTYPE html><html><head><title>Shopfast — everything, fast</title></head>",
          "<body><header>Shopfast marketplace · free shipping over $50</header></body></html>",
        ].join("\n"),
      },
      {
        path: "https://api.shopfast.test/api/v2/products?q=",
        method: "GET",
        response: [
          "HTTP/1.1 500 Internal Server Error",
          "Content-Type: application/json",
          "X-Backend: shopfast-catalog-4.2",
          "",
          '{"error":"query_failed","detail":"SQLSTATE[42000]: Syntax error or access violation: 1064 You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near \'\'laptop\'\' at line 1"}',
        ].join("\n"),
      },
      {
        path: "https://api.shopfast.test/api/v2/orders/{id}",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Auth-Mode: none",
          "Cache-Control: private",
          "",
          '{"order_id":1042,"status":"shipped","owner":"usr_88213","items":[{"sku":"SF-88231","name":"espresso grinder","qty":1}],"total":149.00,"ship_to":{"city":"Riverton","zip":"53118"}}',
        ].join("\n"),
      },
      {
        path: "https://checkout.shopfast.test/checkout/complete?order_ref=",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "X-Template-Engine: liquid (autoescape: off)",
          "",
          "<html><body><h1>Order confirmed</h1>",
          '<p>Reference <b>3c1f9a8e</b> is being packed.</p>',
          '<input type="hidden" name="order_ref" value="3c1f9a8e">',
          "</body></html>",
        ].join("\n"),
      },
      {
        path: "https://www.shopfast.test/account/profile",
        method: "POST",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Render-Mode: raw-html",
          "",
          '{"status":"saved","display_name":"<b>M. Alvarez</b>","bio":"collector of fine teapots","preview_html":"<span class=name><b>M. Alvarez</b></span> — shown verbatim on your public profile"}',
        ].join("\n"),
      },
      {
        path: "https://api.shopfast.test/api/v2/support/attachment",
        method: "POST",
        response: [
          "HTTP/1.1 201 Created",
          "Content-Type: application/json",
          "X-Backend: shopfast-support-2.9",
          "",
          '{"ticket":"TCK-77120","attachment":"received","fetched_from":"http://10.10.10.21/health","fetch_status":200,"bytes":142}',
        ].join("\n"),
      },
      {
        path: "https://api.shopfast.test/api/v2/redirect?url=",
        method: "GET",
        response: [
          "HTTP/1.1 302 Found",
          "Content-Type: text/html; charset=utf-8",
          "Location: https://example.org/",
          "",
          "<html><body>Redirecting&hellip;</body></html>",
        ].join("\n"),
      },
      {
        path: "https://cdn.shoplab.test/assets/img/logo.svg",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: image/svg+xml",
          "Cache-Control: public, max-age=86400",
          "",
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#0a5c50"/></svg>',
        ].join("\n"),
      },
      {
        path: "https://status.shopfast.test/api/incidents",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "",
          '{"incidents":[{"id":227,"title":"Elevated checkout latency","state":"resolved"}]}',
        ].join("\n"),
      },
      {
        path: "https://payments.shopfast-bank.test/pay/3ds-callback",
        method: "POST",
        response: [
          "HTTP/1.1 403 Forbidden",
          "Content-Type: application/json",
          "Server: ShopBank-Edge/2.1",
          "",
          '{"error":"callback_not_authorized","merchant":"shopfast","hint":"contact your acquirer"}',
        ].join("\n"),
      },
      {
        path: "https://blog.shopfast-press.test/wp-login.php",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "X-Powered-By: PHP/7.2.34",
          "",
          '<html><body><form action="wp-login.php" method="post"><input name="log"><input name="pwd" type="password"></form></body></html>',
        ].join("\n"),
      },
      {
        path: "https://marketing.shopfast.test/newsletter/subscribe",
        method: "POST",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "Server: AgencyStack/1.0",
          "",
          '{"subscribed":true,"list":"shopfast-marketing-weekly"}',
        ].join("\n"),
      },
    ],
    bugs: [
      {
        key: "SHOP-101",
        title: "SQL injection in product search parameter",
        bugType: "SQL Injection",
        endpoint: "https://api.shopfast.test/api/v2/products?q=",
        severity: "high",
        vector:
          "Send a single quote in the q parameter and observe the 500 response disclosing the raw MySQL syntax error, then confirm boolean-based injection with ' AND 1=1-- - versus ' AND 1=2-- - (a differing result count is sufficient proof — no data extraction needed).",
        description:
          "The q value is concatenated into the catalog query unsafely. The 500 handler echoes the database's own error text, confirming the query reached the SQL engine with attacker-controlled syntax.",
        disposition: "valid",
        evidenceHint: "database error message, SQL syntax error",
        reward: 4500,
      },
      {
        key: "SHOP-102",
        title: "IDOR: any order readable by sequential order ID",
        bugType: "IDOR",
        endpoint: "https://api.shopfast.test/api/v2/orders/{id}",
        severity: "critical",
        vector:
          "Without any session cookie, request three consecutive order IDs (1042, 1043, 1044). Each returns a different customer's order, ship-to city and ZIP — stop at three and never download the full dataset.",
        description:
          "The orders endpoint performs no session check at all (X-Auth-Mode: none) and IDs are sequential integers, so every order in the marketplace is enumerable by an unauthenticated caller.",
        disposition: "valid",
        evidenceHint: "sequential identifiers, missing object-level authorization",
        reward: 12000,
      },
      {
        key: "SHOP-103",
        title: "Reflected XSS in checkout completion reference",
        bugType: "Reflected XSS",
        endpoint: "https://checkout.shopfast.test/checkout/complete?order_ref=",
        severity: "medium",
        vector:
          "Set order_ref to \" autofocus onfocus=alert(document.domain)> — the value lands unencoded in the hidden input's value attribute and breaks out, executing on page load. A proof screenshot of your own session is sufficient.",
        description:
          "The order_ref parameter is rendered into an HTML attribute context with autoescape disabled (X-Template-Engine header discloses this), allowing attribute-context injection and script execution on the payment confirmation page.",
        disposition: "valid",
        evidenceHint: "unencoded reflection, attribute breakout",
        reward: 1200,
      },
      {
        key: "SHOP-104",
        title: "Stored XSS in account display name",
        bugType: "Stored XSS",
        endpoint: "https://www.shopfast.test/account/profile",
        severity: "high",
        vector:
          "Save display_name as <img src=x onerror=alert(document.domain)> with a clearly labeled test account. The preview_html field and the public reviewer-facing profile render the value as raw HTML for every visitor.",
        description:
          "Display names are stored and later rendered with HTML markup preserved (X-Render-Mode: raw-html), so a single saved value executes in every visitor's browser viewing that profile.",
        disposition: "valid",
        evidenceHint: "unescaped output, renders for other users",
        reward: 4000,
      },
      {
        key: "SHOP-105",
        title: "SSRF via support attachment URL fetch",
        bugType: "SSRF",
        endpoint: "https://api.shopfast.test/api/v2/support/attachment",
        severity: "high",
        vector:
          "Submit an attachment URL pointing to an internal-only health endpoint. The 201 response echoes fetched_from http://10.10.10.21/health with fetch_status 200 — proof of a server-side fetch to a host unreachable from the public internet.",
        description:
          "The support attachment handler fetches arbitrary caller-supplied URLs server-side with no allowlist, exposing the internal network to forced requests and internal service enumeration.",
        disposition: "valid",
        evidenceHint: "internal address, fetch status echoed",
        reward: 5000,
      },
      {
        key: "SHOP-106",
        title: "Open redirect in v2 redirect endpoint",
        bugType: "Open Redirect",
        endpoint: "https://api.shopfast.test/api/v2/redirect?url=",
        severity: "low",
        vector:
          "Pass url=https://example.org and observe the 302 Location to an unrelated domain. This one is already tracked internally (ticket RDIR-1188, redirector deprecated for exactly this reason).",
        description:
          "The url parameter is used verbatim as the redirect target with no same-origin check. Already reported internally — a well-formed report was still filed, so it is acknowledged but not rewarded.",
        disposition: "duplicate",
        evidenceHint: "Location header, off-domain redirect",
        reward: 0,
      },
      {
        key: "SHOP-107",
        title: "SQL injection in press blog login form",
        bugType: "SQL Injection",
        endpoint: "https://blog.shopfast-press.test/wp-login.php",
        severity: "high",
        vector:
          "Submit log=admin'-- in the login form; the response discloses a MySQL 5.6 error string through PHP display_errors. Technically a clean find — but the blog runs on agency hosting listed in the out-of-scope table.",
        description:
          "Out of scope: blog.shopfast-press.test is an agency-operated legacy property with no code ownership on our side. The finding is real and was forwarded to the agency's own security contact, but it cannot be rewarded under Shopfast policy.",
        disposition: "out-of-scope",
        evidenceHint: "error output, version disclosure",
        reward: 0,
      },
      {
        key: "SHOP-108",
        title: "IDOR in card processor 3DS callback",
        bugType: "IDOR",
        endpoint: "https://payments.shopfast-bank.test/pay/3ds-callback",
        severity: "critical",
        vector:
          "Replay the callback with an incrementing reference; the processor returns other merchants' transaction states. This is ShopBank infrastructure, not Shopfast — out of scope here, in scope with the acquirer.",
        description:
          "Out of scope: payments.shopfast-bank.test belongs to the third-party card processor. We notified ShopBank's VRP of the forwarded report; no Shopfast reward can be paid for another company's asset.",
        disposition: "out-of-scope",
        evidenceHint: "merchant confusion, cross-tenant response",
        reward: 0,
      },
    ],
  },

  // ---------------------------------------------------------------
  // 2. PAYGATE — fintech
  // ---------------------------------------------------------------
  {
    slug: "paygate",
    name: "Paygate Vulnerability Reward Program",
    vendor: "Paygate Financial — synthetic consumer payments platform",
    brief:
      "Paygate moves consumer payments through a v1 REST API, an OAuth/OIDC identity service and a tokenized card vault. We pay most for authentication bypasses, injection in the transaction APIs, and anything that could move money or expose another account's data.",
    policy:
      "Safe harbor: Paygate will not take legal action against researchers who comply with this policy in good faith, restrict testing to in-scope systems, use only accounts and funds they control, and stop at the minimum proof needed to demonstrate an issue. We do not authorize any interference with live payments: use the sandbox keys from the hunter portal, never complete or cancel real transactions, and never exfiltrate another customer's data — a single redacted record is proof enough. Reports within 72 hours, please. Denial of service, phishing of staff, and physical intrusion attempts are prohibited and out of scope.",
    scope: {
      inScope: [
        { target: "*.paygate.test", notes: "Paygate-owned web estate; authentication and session flaws prioritized." },
        { target: "api.paygate.test", notes: "Public REST v1. Sandbox API keys from the hunter portal; read endpoints on production are fine, but no transaction completion outside the sandbox." },
        { target: "auth.paygate.test", notes: "OAuth 2.0 / OIDC flows including token and session endpoints." },
        { target: "vault.paygate.test", notes: "Tokenized card vault console — read-only exploration; no attempts to extract key material." },
        { target: "www.paygate.test", notes: "Marketing site and support portal." },
      ],
      outOfScope: [
        { target: "core-banking.paygate.test", reason: "Production ledger — tested only by internal audit and its own change process; third-party findings there cannot be accepted." },
        { target: "*.paygate-legacy.test", reason: "Decommissioned estate behind a WAF; end-of-life platform where no fix would ever ship." },
        { target: "sftp.paygate-partners.test", reason: "File exchange jointly operated with issuing partners — authorization must come from each partner, not from us." },
        { target: "10.10.20.0/24", reason: "Datacenter management network — never externally testable under this policy." },
      ],
    },
    rewards: { low: "$100 – $500", medium: "$500 – $2,500", high: "$2,500 – $10,000", critical: "$10,000 – $25,000" },
    surface: [
      {
        path: "https://www.paygate.test/",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "Server: nginx",
          "Strict-Transport-Security: max-age=63072000",
          "",
          "<html><head><title>Paygate — payments that move</title></head><body>",
          "<h1>Paygate Financial</h1><p>Consumer payments, tokenized and reconciled.</p></body></html>",
        ].join("\n"),
      },
      {
        path: "https://api.paygate.test/v1/transactions?account=",
        method: "GET",
        response: [
          "HTTP/1.1 500 Internal Server Error",
          "Content-Type: application/json",
          "X-Backend: paygate-txn-1.14",
          "",
          '{"error":"query_error","detail":"PG::SyntaxError: ERROR: unterminated quoted string at or near \\"\'\'\\" LINE 1: SELECT tx.* FROM transactions WHERE account = \'\'"}',
        ].join("\n"),
      },
      {
        path: "https://auth.paygate.test/oauth/token",
        method: "POST",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "Set-Cookie: pg_session=eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJodW50ZXIiLCJyb2xlIjoidXNlciJ9.; Path=/; Secure",
          "",
          '{"token_type":"Bearer","expires_in":3600,"note":"session cookie attached"}',
        ].join("\n"),
      },
      {
        path: "https://auth.paygate.test/.well-known/openid-configuration",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "",
          '{"issuer":"https://auth.paygate.test","jwks_uri":"https://auth.paygate.test/.well-known/jwks.json","response_types_supported":["code"],"id_token_signing_alg_values_supported":["RS256"]}',
        ].join("\n"),
      },
      {
        path: "https://vault.paygate.test/admin/keys",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Internal-Debug: true",
          "X-Server-Build: vault-console 4.2.1-DEBUG",
          "",
          '{"keys":[{"id":"pvx-2024-07","status":"retired","type":"RSA-2048"},{"id":"pvx-2025-11","status":"active","type":"RSA-2048"}],"note":"debug endpoint — remove from prod build"}',
        ].join("\n"),
      },
      {
        path: "https://api.paygate.test/v1/statements/{id}",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Auth-Required: false",
          "",
          '{"statement_id":"ST-003841","account":"****-8812","account_owner":"M. Reyes","period":"2025-11","balance":41233.10,"transactions_count":117}',
        ].join("\n"),
      },
      {
        path: "https://www.paygate.test/support/upload",
        method: "POST",
        response: [
          "HTTP/1.1 201 Created",
          "Content-Type: application/json",
          "X-Backend: paygate-support-3.1",
          "",
          '{"ticket":"SUP-66341","attachment":"processed","url_fetched":"https://internal-metrics.paygate.test/ping","fetch_status":200}',
        ].join("\n"),
      },
      {
        path: "https://api.paygate.test/v1/transfer",
        method: "POST",
        response: [
          "HTTP/1.1 201 Created",
          "Content-Type: application/json",
          "",
          '{"transfer_id":"TX-9912","status":"queued","sandbox":true}',
        ].join("\n"),
      },
      {
        path: "https://auth.paygate.test/password/reset?token=",
        method: "GET",
        response: [
          "HTTP/1.1 400 Bad Request",
          "Content-Type: application/json",
          "",
          '{"error":"invalid_token","detail":"token must be 32 hex characters, received 1"}',
        ].join("\n"),
      },
      {
        path: "https://core-banking.paygate.test/teller/balance",
        method: "GET",
        response: [
          "HTTP/1.1 403 Forbidden",
          "Content-Type: application/json",
          "Server: CoreLedger-9.4",
          "",
          '{"error":"forbidden","message":"teller endpoints are internal-only"}',
        ].join("\n"),
      },
      {
        path: "https://legacy-m.paygate-legacy.test/login",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "X-Powered-By: Express",
          "",
          '<html><body><form action="/login" method="post"><input name="phone"><input name="pin" type="password"></form></body></html>',
        ].join("\n"),
      },
      {
        path: "https://sftp.paygate-partners.test/",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "Server: PartnerSFTP",
          "",
          "<html><body><h1>Partner file exchange</h1><p>Authorized partner endpoints only.</p></body></html>",
        ].join("\n"),
      },
    ],
    bugs: [
      {
        key: "PAY-101",
        title: "SQL injection in transaction account filter",
        bugType: "SQL Injection",
        endpoint: "https://api.paygate.test/v1/transactions?account=",
        severity: "high",
        vector:
          "A single quote in the account value returns the raw PostgreSQL syntax error from the 500 handler; follow with ' AND '1'='1-- - versus ' AND '1'='2-- - and a one-second difference via a time-based proof is enough — never read other accounts' rows.",
        description:
          "The account filter is string-concatenated into the transaction query. The verbose 500 response leaks the SQL statement itself, which both confirms injection and discloses schema information.",
        disposition: "valid",
        evidenceHint: "database error message, SQL statement disclosure",
        reward: 6000,
      },
      {
        key: "PAY-102",
        title: "Session tokens accepted with alg:none JWTs",
        bugType: "JWT alg:none",
        endpoint: "https://auth.paygate.test/oauth/token",
        severity: "critical",
        vector:
          "Decode the pg_session cookie issued by the token endpoint: the header segment reads {\"alg\":\"none\",\"typ\":\"JWT\"} and the signature segment is empty. Forge a payload with role:admin, re-encode the header and payload, send the three-segment token — the session is accepted.",
        description:
          "The token endpoint issues unsigned JWT session cookies, and the verification path accepts alg:none, allowing any holder of a valid-format token to assert any subject and role.",
        disposition: "valid",
        evidenceHint: "alg none, unsigned token",
        reward: 15000,
      },
      {
        key: "PAY-103",
        title: "IDOR in monthly statement retrieval",
        bugType: "IDOR",
        endpoint: "https://api.paygate.test/v1/statements/{id}",
        severity: "critical",
        vector:
          "Request ST-003841 and ST-003842 with no Authorization header. Both return another account's masked number, owner name and balance (X-Auth-Required: false). Demonstrate with two IDs and redact the owner field in the report.",
        description:
          "Statement objects are keyed by sequential ST- IDs and the endpoint performs no caller-ownership check, so every customer's financial statements are enumerable by an unauthenticated caller.",
        disposition: "valid",
        evidenceHint: "sequential statement IDs, no ownership check",
        reward: 12000,
      },
      {
        key: "PAY-104",
        title: "SSRF in support upload attachment fetch",
        bugType: "SSRF",
        endpoint: "https://www.paygate.test/support/upload",
        severity: "high",
        vector:
          "Submit an attachment URL pointing at the internal metrics host. The 201 response echoes url_fetched https://internal-metrics.paygate.test/ping with fetch_status 200, proving server-side reachability of internal-only names.",
        description:
          "The support portal fetches caller-supplied URLs on the server with no host allowlist, enabling internal service enumeration and potential pivot toward the core-banking segment.",
        disposition: "valid",
        evidenceHint: "internal hostname, fetch status echoed",
        reward: 5000,
      },
      {
        key: "PAY-105",
        title: "Vault key inventory disclosed on debug endpoint",
        bugType: "Information Disclosure",
        endpoint: "https://vault.paygate.test/admin/keys",
        severity: "low",
        vector:
          "Unauthenticated GET returns the key inventory with X-Internal-Debug: true and a build banner (vault-console 4.2.1-DEBUG). Known: this debug route is ticket VAULT-77 and already slated for removal.",
        description:
          "The vault console exposes a debug keys endpoint listing key IDs, algorithms and rotation status, plus precise build information. Already tracked internally, so the report is closed as a known issue.",
        disposition: "duplicate",
        evidenceHint: "debug header, version disclosure",
        reward: 0,
      },
      {
        key: "PAY-106",
        title: "PIN bypass on legacy mobile login",
        bugType: "Authentication Bypass",
        endpoint: "https://legacy-m.paygate-legacy.test/login",
        severity: "high",
        vector:
          "POST any 4-digit PIN with a valid phone number; the legacy Express app returns 302 with a session cookie — PIN comparison is commented out in the decommissioned build.",
        description:
          "Out of scope: *.paygate-legacy.test is the end-of-life estate. The bug is real (and serious), but no fix will ever ship on that platform, so it is excluded from reward and was noted to the decommission team.",
        disposition: "out-of-scope",
        evidenceHint: "bypassed comparison, legacy build",
        reward: 0,
      },
      {
        key: "PAY-107",
        title: "IDOR in core teller balance endpoint",
        bugType: "IDOR",
        endpoint: "https://core-banking.paygate.test/teller/balance",
        severity: "critical",
        vector:
          "With a valid sandbox token, iterate the account query parameter — the ledger returns balances for accounts outside your sandbox. The 403 banner itself warns these endpoints are internal-only.",
        description:
          "Out of scope: core-banking.paygate.test is the production ledger, excluded from this program entirely. We forwarded the observation to internal audit, who own that system's testing; it cannot be rewarded here.",
        disposition: "out-of-scope",
        evidenceHint: "cross-account balance, internal-only banner",
        reward: 0,
      },
    ],
  },

  // ---------------------------------------------------------------
  // 3. STREAMHIVE — media streaming
  // ---------------------------------------------------------------
  {
    slug: "streamhive",
    name: "StreamHive Security Bug Bounty",
    vendor: "StreamHive Media — synthetic video streaming service",
    brief:
      "StreamHive serves video through a v2 API, a creator studio and an HLS live origin. Our priority classes: unauthorized access to private videos and drafts, injection in search, and anything that reaches internal infrastructure from the edge.",
    policy:
      "Safe harbor: StreamHive will not initiate legal action against a researcher who follows this policy, stays within the listed scope, tests only with accounts they created, and stops at the minimum demonstration. Do not watch, store or republish other users' private content — one redacted frame is proof. Content theft, quality-of-service degradation, load testing and concurrent-stream abuse are prohibited. Out-of-scope vendor and billing systems are not authorized even if linked from our pages.",
    scope: {
      inScope: [
        { target: "*.streamhive.test", notes: "StreamHive-owned web properties." },
        { target: "api.streamhive.test", notes: "Public v2 REST API with keys from the hunter portal." },
        { target: "creator.streamhive.test", notes: "Creator studio — uploads, analytics, drafts." },
        { target: "live.streamhive.test", notes: "HLS origin. Playback only; no load or performance testing, single stream at a time." },
        { target: "www.streamhive.test", notes: "Viewer web app including comments and profiles." },
      ],
      outOfScope: [
        { target: "chat.streamhive-embed.test", reason: "Third-party chat widget vendor — testing it requires their authorization, not ours." },
        { target: "billing.streamhive-billing.test", reason: "Payments sub-processor with its own VRP; card data flows there, we do not own it." },
        { target: "192.168.44.0/24", reason: "Internal CDN nodes — never authorized for external testing." },
        { target: "admin-old.streamhive.test", reason: "Legacy admin panel pending decommission; no fixes will be shipped on it." },
      ],
    },
    rewards: { low: "$100 – $500", medium: "$500 – $2,500", high: "$2,500 – $10,000", critical: "$10,000 – $25,000" },
    surface: [
      {
        path: "https://www.streamhive.test/",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "Server: nginx",
          "",
          "<html><head><title>StreamHive — watch together</title></head><body>",
          "<h1>StreamHive</h1><p>Live and on-demand video for everyone.</p></body></html>",
        ].join("\n"),
      },
      {
        path: "https://api.streamhive.test/v2/search?q=",
        method: "GET",
        response: [
          "HTTP/1.1 500 Internal Server Error",
          "Content-Type: application/json",
          "X-Backend: hive-search-2.7",
          "",
          '{"error":"query_failed","detail":"ER_PARSE_ERROR: You have an error in your SQL syntax near \'\'winter\'\' at line 1"}',
        ].join("\n"),
      },
      {
        path: "https://api.streamhive.test/v2/watch/{videoId}",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Access-Check: none",
          "",
          '{"video":"vid_0117","title":"Draft: Q4 board recording","visibility":"private","owner":"usr_4410","duration":3742}',
        ].join("\n"),
      },
      {
        path: "https://www.streamhive.test/comments/post",
        method: "POST",
        response: [
          "HTTP/1.1 201 Created",
          "Content-Type: application/json",
          "X-Render-Mode: raw-html",
          "",
          '{"comment_id":81224,"body":"<b>Great episode!</b>","status":"stored","note":"markup preserved for display"}',
        ].join("\n"),
      },
      {
        path: "https://api.streamhive.test/v2/thumbnail/fetch?url=",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Backend: hive-media-1.3",
          "",
          '{"fetched":"http://internal-registry.streamhive.test/v1/ping","status":200,"bytes":96,"stored_as":"thumb_9a4f2c.png"}',
        ].join("\n"),
      },
      {
        path: "https://www.streamhive.test/logout?next=",
        method: "GET",
        response: [
          "HTTP/1.1 302 Found",
          "Content-Type: text/html; charset=utf-8",
          "Location: https://example.org/welcome",
          "Set-Cookie: sh_session=; Max-Age=0; Path=/",
          "",
          "<html><body>Signing out&hellip;</body></html>",
        ].join("\n"),
      },
      {
        path: "https://creator.streamhive.test/studio/analytics",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "",
          '{"views_7d":1842,"watch_hours":412,"top_video":"vid_0431"}',
        ].join("\n"),
      },
      {
        path: "https://live.streamhive.test/hls/master.m3u8",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/vnd.apple.mpegurl",
          "Cache-Control: no-cache",
          "",
          "#EXTM3U",
          "#EXT-X-STREAM-INF:BANDWIDTH=1200000,RESOLUTION=1280x720",
          "level-720.m3u8",
        ].join("\n"),
      },
      {
        path: "https://api.streamhive.test/v2/openapi.json",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Internal-Route-Table: exposed",
          "",
          '{"paths":{"/v2/search":{},"/v2/watch/{videoId}":{},"/internal/moderation/queue":{},"/internal/creator-payouts":{}},"warning":"internal paths listed"}',
        ].join("\n"),
      },
      {
        path: "https://chat.streamhive-embed.test/embed/v2/widget",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "Server: ChatVendor-Edge/5.0",
          "",
          '<html><body><div id="chat-widget">Live chat by vendor</div></body></html>',
        ].join("\n"),
      },
      {
        path: "https://billing.streamhive-billing.test/invoice/{id}",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Auth-Required: false",
          "",
          '{"invoice":"INV-33012","customer":"usr_51902","amount":12.99,"method":"card ****-4417"}',
        ].join("\n"),
      },
      {
        path: "https://admin-old.streamhive.test/login",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "X-Powered-By: Express",
          "",
          '<html><body><form action="/login" method="post"><input name="user"><input name="pass" type="password"></form></body></html>',
        ].join("\n"),
      },
      {
        path: "https://www.streamhive.test/watch/{slug}",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "Content-Security-Policy: default-src \'self\'",
          "",
          '<html><body><video controls src="/hls/level-720.m3u8"></video></body></html>',
        ].join("\n"),
      },
    ],
    bugs: [
      {
        key: "HIVE-101",
        title: "SQL injection in viewer search",
        bugType: "SQL Injection",
        endpoint: "https://api.streamhive.test/v2/search?q=",
        severity: "high",
        vector:
          "A single quote in q triggers a 500 with the raw MySQL parse error naming the query; confirm with a boolean pair ' AND 1=1-- - / ' AND 1=2-- - and differing hit counts. Read nothing — search terms only.",
        description:
          "The search term is concatenated into the catalog query unsafely, and the error handler echoes database output, confirming the injection and leaking the internal error format.",
        disposition: "valid",
        evidenceHint: "database error message, boolean difference",
        reward: 6000,
      },
      {
        key: "HIVE-102",
        title: "IDOR exposes private video drafts",
        bugType: "IDOR",
        endpoint: "https://api.streamhive.test/v2/watch/{videoId}",
        severity: "critical",
        vector:
          "From an unauthenticated session, request vid_0116 through vid_0118. At least one returns a video marked visibility:private belonging to another creator — include the JSON with the title redacted and never stream more than the first seconds.",
        description:
          "The watch endpoint checks no ownership or visibility before returning the video object, so private and draft content is enumerable by ID (X-Access-Check: none).",
        disposition: "valid",
        evidenceHint: "visibility private, no access check",
        reward: 15000,
      },
      {
        key: "HIVE-103",
        title: "Stored XSS in video comments",
        bugType: "Stored XSS",
        endpoint: "https://www.streamhive.test/comments/post",
        severity: "high",
        vector:
          "Post a comment body of <img src=x onerror=alert(document.domain)> from your own account. The response confirms markup is preserved (X-Render-Mode: raw-html), and the comment thread renders it for every subsequent viewer.",
        description:
          "Comment bodies are stored verbatim and rendered as HTML in the watch page thread, letting a single stored comment execute script in other viewers' sessions.",
        disposition: "valid",
        evidenceHint: "markup preserved, renders for other users",
        reward: 4500,
      },
      {
        key: "HIVE-104",
        title: "SSRF in thumbnail fetch",
        bugType: "SSRF",
        endpoint: "https://api.streamhive.test/v2/thumbnail/fetch?url=",
        severity: "high",
        vector:
          "Point url at an internal-only host name; the response echoes fetched http://internal-registry.streamhive.test/v1/ping with status 200 — proof of server-side access to the internal segment.",
        description:
          "The thumbnail service fetches arbitrary URLs server-side with no allowlist, exposing internal service names and giving a pivot point toward the internal CDN nodes.",
        disposition: "valid",
        evidenceHint: "internal hostname, fetch status echoed",
        reward: 6000,
      },
      {
        key: "HIVE-105",
        title: "Internal route table exposed in openapi.json",
        bugType: "Information Disclosure",
        endpoint: "https://api.streamhive.test/v2/openapi.json",
        severity: "medium",
        vector:
          "Fetch the published API description and note it lists internal-only paths (/internal/moderation/queue, /internal/creator-payouts) alongside public ones, with X-Internal-Route-Table: exposed.",
        description:
          "The generated API description includes the internal route table, handing attackers a complete map of unauthenticated-reachable internal endpoints to probe next.",
        disposition: "valid",
        evidenceHint: "internal endpoints listed, route disclosure",
        reward: 900,
      },
      {
        key: "HIVE-106",
        title: "Open redirect on logout",
        bugType: "Open Redirect",
        endpoint: "https://www.streamhive.test/logout?next=",
        severity: "low",
        vector:
          "next=https://example.org/welcome produces a 302 to the unrelated domain while clearing the session. Our team shipped this logout helper on purpose (ticket LOGOUT-31) — known behavior.",
        description:
          "The next parameter is used unvalidated as the post-logout destination. Already known internally and accepted as intended behavior, so the report closes as a duplicate of the internal ticket.",
        disposition: "duplicate",
        evidenceHint: "Location header, off-domain redirect",
        reward: 0,
      },
      {
        key: "HIVE-107",
        title: "Stored XSS in chat widget display name",
        bugType: "Stored XSS",
        endpoint: "https://chat.streamhive-embed.test/embed/v2/widget",
        severity: "high",
        vector:
          "Set the chat display name to <svg onload=alert(document.domain)>; the vendor widget renders names as raw HTML for all participants in the stream.",
        description:
          "Out of scope: the chat widget is served by a third-party vendor (chat.streamhive-embed.test) that operates its own disclosure process. We relayed the report to the vendor; it cannot be rewarded in StreamHive's program.",
        disposition: "out-of-scope",
        evidenceHint: "vendor-owned surface, unescaped render",
        reward: 0,
      },
      {
        key: "HIVE-108",
        title: "IDOR in subscription invoices",
        bugType: "IDOR",
        endpoint: "https://billing.streamhive-billing.test/invoice/{id}",
        severity: "critical",
        vector:
          "Iterate INV-33012 → INV-33013 unauthenticated; each returns another subscriber's masked card and amount (X-Auth-Required: false).",
        description:
          "Out of scope: the billing sub-processor runs its own VRP. The finding was forwarded to them; StreamHive cannot reward or remediate another company's invoice API.",
        disposition: "out-of-scope",
        evidenceHint: "sequential invoice IDs, no auth",
        reward: 0,
      },
    ],
  },

  // ---------------------------------------------------------------
  // 4. WANDERLY — travel
  // ---------------------------------------------------------------
  {
    slug: "wanderly",
    name: "Wanderly Responsible Disclosure Program",
    vendor: "Wanderly Group — synthetic travel booking marketplace",
    brief:
      "Wanderly books flights, hotels and trips through a v1 API, a bookings checkout with coupon handling, and file attachments for itineraries. We reward findings that expose traveler data or let an attacker alter a booking: injection, broken object-level authorization, traversal and server-side fetches top the list.",
    policy:
      "Safe harbor: Wanderly will not pursue legal action against researchers acting in good faith within the scope below, using their own bookings and accounts, and ceasing activity once an issue is proven. Do not modify, cancel or open real reservations beyond your own; proof may use a single test booking. Do not download other travelers' itineraries — demonstrate with one redacted record. No load testing, no scraping. Partner and loyalty systems listed out of scope are governed by their owners' policies.",
    scope: {
      inScope: [
        { target: "*.wanderly.test", notes: "Wanderly-owned properties including the mobile web app." },
        { target: "api.wanderly.test", notes: "Public v1 REST API; keys from the hunter portal." },
        { target: "bookings.wanderly.test", notes: "Checkout, coupons and payment initiation on your own bookings only." },
        { target: "www.wanderly.test", notes: "Traveler web application." },
        { target: "m.wanderly.test", notes: "Mobile web client served to the app shell." },
      ],
      outOfScope: [
        { target: "partner-portal.wanderly-air.test", reason: "Airline partner SSO — owned and operated by the partner airline's security team." },
        { target: "loyalty.wanderly-points.test", reason: "Loyalty subsidiary with its own program; we cannot authorize cross-company testing." },
        { target: "old.wanderly.test", reason: "End-of-life 2019 site, read-only archive; no remediation path exists." },
        { target: "10.20.30.0/24", reason: "Internal booking-services segment — internal program only." },
      ],
    },
    rewards: { low: "$100 – $500", medium: "$500 – $2,500", high: "$2,500 – $10,000", critical: "$10,000 – $25,000" },
    surface: [
      {
        path: "https://www.wanderly.test/",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "Server: nginx",
          "",
          "<html><head><title>Wanderly — go further</title></head><body>",
          "<h1>Wanderly</h1><p>Flights, stays and trips in one place.</p></body></html>",
        ].join("\n"),
      },
      {
        path: "https://api.wanderly.test/v1/trips/{id}",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Auth-Mode: anonymous",
          "",
          '{"trip":"TRP-8812","traveler":{"name":"J. Okoye","passport_hint":"P****4471","phone":"+1-555-0134"},"legs":[{"flight":"WS-204","seat":"12A"}],"hotel":"Harborline, 3 nights"}',
        ].join("\n"),
      },
      {
        path: "https://www.wanderly.test/search?destination=",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "X-Render-Hint: unescaped-input",
          "",
          "<html><body><h1>Trips to Bali</h1>",
          '<input type="hidden" name="destination" value="Bali">',
          "</body></html>",
        ].join("\n"),
      },
      {
        path: "https://api.wanderly.test/v1/partners/import?url=",
        method: "POST",
        response: [
          "HTTP/1.1 201 Created",
          "Content-Type: application/json",
          "X-Backend: wanderly-feed-2.2",
          "",
          '{"job":"IMP-4519","source":"http://internal-feeds.wanderly.test/cache/status","fetch_status":200,"rows":0}',
        ].join("\n"),
      },
      {
        path: "https://bookings.wanderly.test/checkout/coupon=",
        method: "POST",
        response: [
          "HTTP/1.1 500 Internal Server Error",
          "Content-Type: application/json",
          "X-Backend: wanderly-checkout-3.8",
          "",
          '{"error":"query_failed","detail":"SQLSTATE[42000]: syntax error near \'\'SAVE50\'\' — check coupon lookup statement"}',
        ].join("\n"),
      },
      {
        path: "https://www.wanderly.test/login?redirect=",
        method: "GET",
        response: [
          "HTTP/1.1 302 Found",
          "Content-Type: text/html; charset=utf-8",
          "Location: https://example.org/",
          "",
          "<html><body>Redirecting&hellip;</body></html>",
        ].join("\n"),
      },
      {
        path: "https://api.wanderly.test/v1/files/attachment?name=",
        method: "GET",
        response: [
          "HTTP/1.1 404 Not Found",
          "Content-Type: application/json",
          "X-Static-Root: /var/www/files",
          "",
          '{"error":"cannot open /var/www/files/../../etc/passwd — outside root"}',
        ].join("\n"),
      },
      {
        path: "https://api.wanderly.test/v1/weather?city=",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "",
          '{"city":"Lisbon","forecast":"sunny","temp_c":21}',
        ].join("\n"),
      },
      {
        path: "https://m.wanderly.test/",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "",
          "<html><body><h1>Wanderly mobile</h1><p>Book trips from anywhere.</p></body></html>",
        ].join("\n"),
      },
      {
        path: "https://partner-portal.wanderly-air.test/sso/login",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "Server: AirSSO-Edge/3.0",
          "",
          '<html><body><form action="/sso/login" method="post"><input name="agent-id"></form></body></html>',
        ].join("\n"),
      },
      {
        path: "https://loyalty.wanderly-points.test/api/balance",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Auth-Required: false",
          "",
          '{"member":"MEM-50231","tier":"gold","points":84210,"redemptions_30d":3}',
        ].join("\n"),
      },
      {
        path: "https://old.wanderly.test/admin/backup.php",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "X-Powered-By: PHP/5.6.40",
          "",
          '<html><body><h1>Backup console</h1><a href="/admin/backup.php?run=daily">Run daily backup</a></body></html>',
        ].join("\n"),
      },
      {
        path: "https://api.wanderly.test/v1/docs",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "",
          '{"api":"wanderly/v1","auth":"bearer","resources":["trips","weather","files","partners"]}',
        ].join("\n"),
      },
    ],
    bugs: [
      {
        key: "WND-101",
        title: "SQL injection in coupon lookup",
        bugType: "SQL Injection",
        endpoint: "https://bookings.wanderly.test/checkout/coupon=",
        severity: "high",
        vector:
          "Enter a coupon containing a single quote at checkout; the 500 response discloses the raw MySQL syntax error naming the coupon lookup. A boolean pair (' AND 1=1-- - / ' AND 1=2-- -) with differing totals on your own booking is sufficient — never stack a 100%-off coupon.",
        description:
          "The coupon code is concatenated into the pricing query unsafely, and verbose errors confirm the injection while leaking the internal query shape.",
        disposition: "valid",
        evidenceHint: "database error message, coupon query disclosure",
        reward: 4000,
      },
      {
        key: "WND-102",
        title: "IDOR in trip itinerary API",
        bugType: "IDOR",
        endpoint: "https://api.wanderly.test/v1/trips/{id}",
        severity: "critical",
        vector:
          "Without any token, request TRP-8812 and TRP-8813 — both return another traveler's name, passport hint, phone and seat (X-Auth-Mode: anonymous). Redact the passport hint in your report; two IDs are proof.",
        description:
          "Trip objects are returned with no caller-ownership check, so sequential trip IDs expose every traveler's full itinerary and contact data to the public internet.",
        disposition: "valid",
        evidenceHint: "sequential trip IDs, traveler PII returned",
        reward: 13000,
      },
      {
        key: "WND-103",
        title: "Reflected XSS in destination search",
        bugType: "Reflected XSS",
        endpoint: "https://www.wanderly.test/search?destination=",
        severity: "medium",
        vector:
          'Set destination to " autofocus onfocus=alert(document.domain)> — the value lands unescaped in the hidden input attribute (X-Render-Hint: unescaped-input) and executes on load in your own session.',
        description:
          "The destination parameter is rendered into an HTML attribute context without encoding, allowing attribute breakout and script execution on the search results page.",
        disposition: "valid",
        evidenceHint: "unencoded reflection, attribute breakout",
        reward: 1500,
      },
      {
        key: "WND-104",
        title: "SSRF in partner feed import",
        bugType: "SSRF",
        endpoint: "https://api.wanderly.test/v1/partners/import?url=",
        severity: "high",
        vector:
          "Point the import url at an internal-only feed host; the 201 response echoes source http://internal-feeds.wanderly.test/cache/status with fetch_status 200, proving server-side reachability of internal names.",
        description:
          "The partner import job fetches arbitrary caller-supplied URLs with no allowlist, enabling internal enumeration and potential pivots into the booking-services segment.",
        disposition: "valid",
        evidenceHint: "internal hostname, fetch status echoed",
        reward: 5500,
      },
      {
        key: "WND-105",
        title: "Path traversal in itinerary attachment viewer",
        bugType: "Path Traversal",
        endpoint: "https://api.wanderly.test/v1/files/attachment?name=",
        severity: "high",
        vector:
          "Request name=../../etc/passwd — the 404 response helpfully prints the resolved absolute path /var/www/files/../../etc/passwd, confirming user input is joined onto the static root without normalization checks.",
        description:
          "Attachment names are concatenated onto the static root; the error output proves the traversal reaches outside the intended directory, allowing arbitrary file reads on the API host.",
        disposition: "valid",
        evidenceHint: "resolved path disclosure, traversal sequence",
        reward: 5000,
      },
      {
        key: "WND-106",
        title: "Open redirect on login",
        bugType: "Open Redirect",
        endpoint: "https://www.wanderly.test/login?redirect=",
        severity: "low",
        vector:
          "redirect=https://example.org yields a 302 Location off-domain before authentication. Already filed twice this year and tracked as known behavior.",
        description:
          "The redirect parameter is honored without same-origin validation, giving phishers a Wanderly-branded redirect URL. Known internally — closed as duplicate.",
        disposition: "duplicate",
        evidenceHint: "Location header, off-domain redirect",
        reward: 0,
      },
      {
        key: "WND-107",
        title: "Unauthenticated backup console on legacy site",
        bugType: "Broken Authentication",
        endpoint: "https://old.wanderly.test/admin/backup.php",
        severity: "critical",
        vector:
          "The backup console is served without any login; ?run=daily executes a backup job and the page offers downloadable archives. It sits on old.wanderly.test.",
        description:
          "Out of scope: old.wanderly.test is the end-of-life 2019 estate with no remediation path. Real and serious, but excluded by the program's scope table; forwarded to the decommission owner.",
        disposition: "out-of-scope",
        evidenceHint: "unauthenticated admin, legacy build",
        reward: 0,
      },
      {
        key: "WND-108",
        title: "IDOR in loyalty balance API",
        bugType: "IDOR",
        endpoint: "https://loyalty.wanderly-points.test/api/balance",
        severity: "critical",
        vector:
          "Iterate member IDs on the loyalty subsidiary's balance endpoint with no token — each returns a member's tier and point balance (X-Auth-Required: false).",
        description:
          "Out of scope: the loyalty platform belongs to the Wanderly Points subsidiary, which runs its own disclosure program. The report was relayed to their security team; no Wanderly Group reward applies.",
        disposition: "out-of-scope",
        evidenceHint: "member enumeration, cross-subsidiary asset",
        reward: 0,
      },
    ],
  },

  // ---------------------------------------------------------------
  // 5. MEDLEDGER — health records
  // ---------------------------------------------------------------
  {
    slug: "medledger",
    name: "MedLedger Coordinated Vulnerability Disclosure",
    vendor: "MedLedger Health Systems — synthetic patient records platform",
    brief:
      "MedLedger runs a patient and clinician portal backed by a FHIR-style v1 API, an SSO identity service and an outbound fax gateway. Our highest bounties are for anything that exposes protected health information to the wrong person: object-level authorization failures above all, then injection and token weaknesses.",
    policy:
      "Safe harbor: MedLedger will not bring legal action against researchers who comply with this policy in good faith, test only with records and accounts they created, and stop the moment access to someone else's data is demonstrated. Given the sensitivity of health data, the rules are strict: access at most two other-patient records, redact every identifier in your report, and never download or retain PHI. No load testing, no access to clinical VLANs, and no testing of the external-lab or partner-gateway systems listed out of scope — their owners did not authorize you.",
    scope: {
      inScope: [
        { target: "*.medledger.test", notes: "MedLedger-owned patient and clinician surfaces." },
        { target: "portal.medledger.test", notes: "Patient/clinician web app including messaging and file viewers — your own records only." },
        { target: "api.medledger.test", notes: "FHIR-style v1 API; sandbox patient records from the hunter portal." },
        { target: "sso.medledger.test", notes: "Identity provider issuing portal session tokens." },
        { target: "www.medledger.test", notes: "Public site and provider directory." },
      ],
      outOfScope: [
        { target: "labresults.medlab-external.test", reason: "External reference-lab network — a separate legal entity that must authorize its own testing." },
        { target: "exchange.medledger-partners.test", reason: "HL7 partner gateway co-owned with hospital partners; authorization is theirs to give." },
        { target: "172.16.8.0/24", reason: "Clinical VLAN including patient-monitoring equipment — safety-critical, never testable." },
        { target: "legacy.medledger.test", reason: "Retired 2019 portal kept as a read-only archive; no engineering owner remains." },
      ],
    },
    rewards: { low: "$100 – $500", medium: "$500 – $2,500", high: "$2,500 – $10,000", critical: "$10,000 – $25,000" },
    surface: [
      {
        path: "https://www.medledger.test/",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "Server: nginx",
          "",
          "<html><head><title>MedLedger Health Systems</title></head><body>",
          "<h1>MedLedger</h1><p>Records that follow the patient.</p></body></html>",
        ].join("\n"),
      },
      {
        path: "https://portal.medledger.test/api/patients/{id}",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Owner-Check: none",
          "",
          '{"patient_id":418227,"name":"M. Okafor","dob":"1978-11-04","clinic":"Northgate Family Practice","last_visit":"2025-12-02"}',
        ].join("\n"),
      },
      {
        path: "https://portal.medledger.test/appointments?clinician=",
        method: "GET",
        response: [
          "HTTP/1.1 500 Internal Server Error",
          "Content-Type: application/json",
          "X-Backend: medportal-5.1",
          "",
          '{"error":"query_failed","detail":"SQLSTATE[42000]: syntax error near \'\'dr-chen\'\' — check the appointment lookup statement"}',
        ].join("\n"),
      },
      {
        path: "https://portal.medledger.test/messages/send",
        method: "POST",
        response: [
          "HTTP/1.1 201 Created",
          "Content-Type: application/json",
          "X-Render-Mode: raw-html",
          "",
          '{"message_id":55231,"to":"care team","body":"<b>Question about my refill</b>","note":"body markup preserved in recipient view"}',
        ].join("\n"),
      },
      {
        path: "https://api.medledger.test/v1/fax/outbound?url=",
        method: "POST",
        response: [
          "HTTP/1.1 202 Accepted",
          "Content-Type: application/json",
          "X-Backend: medfax-2.4",
          "",
          '{"job":"FAX-91142","callback":"http://internal-docs.medledger.test/status","callback_status":200,"queued":true}',
        ].join("\n"),
      },
      {
        path: "https://portal.medledger.test/files/view?path=",
        method: "GET",
        response: [
          "HTTP/1.1 404 Not Found",
          "Content-Type: application/json",
          "X-Doc-Root: /srv/portal/documents",
          "",
          '{"error":"cannot open /srv/portal/documents/../../etc/hosts — outside document root"}',
        ].join("\n"),
      },
      {
        path: "https://sso.medledger.test/session",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "Set-Cookie: ml_session=eyJhbGciOiJub25lLCJ0eXAiOiJKV1QifQ.eyJzdWIiOiJwb3J0YWwtZ3Vlc3QiLCJyb2xlIjoicGF0aWVudCJ9.; Path=/; Secure",
          "",
          '{"session":"issued","token_type":"Bearer","expires_in":28800}',
        ].join("\n"),
      },
      {
        path: "https://api.medledger.test/v1/capabilities",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "",
          '{"api":"medledger/v1","resources":["patients","appointments","fax","documents"]}',
        ].join("\n"),
      },
      {
        path: "https://labresults.medlab-external.test/results/pending",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Auth-Required: false",
          "Server: MedLabPortal/2.0",
          "",
          '{"queue":[{"accession":"A-778201","patient":"R.****","test":"CBC","status":"pending"},{"accession":"A-778202","patient":"T.****","test":"Lipid panel","status":"pending"}]}',
        ].join("\n"),
      },
      {
        path: "https://exchange.medledger-partners.test/hl7v2/endpoint",
        method: "POST",
        response: [
          "HTTP/1.1 500 Internal Server Error",
          "Content-Type: application/json",
          "X-Backend: hl7-gw-1.9",
          "",
          '{"error":"parse_failed","detail":"ORM segment error — unterminated value near PID|1||\'\'"}',
        ].join("\n"),
      },
      {
        path: "https://legacy.medledger.test/records/search",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "X-Render-Hint: unescaped-input",
          "",
          '<html><body><h1>Results for "smith"</h1><input type="hidden" name="q" value="smith"></body></html>',
        ].join("\n"),
      },
      {
        path: "https://portal.medledger.test/directory?q=",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "",
          '{"providers":[{"name":"Dr. L. Chen","clinic":"Northgate"},{"name":"Dr. A. Romano","clinic":"Lakeside"}]}',
        ].join("\n"),
      },
    ],
    bugs: [
      {
        key: "MED-101",
        title: "IDOR exposes patient records by sequential ID",
        bugType: "IDOR",
        endpoint: "https://portal.medledger.test/api/patients/{id}",
        severity: "critical",
        vector:
          "With no session, request patient_id 418227 and 418228 — both return other patients' names, dates of birth and visit history (X-Owner-Check: none). Redact every identifier in the report and touch exactly two records.",
        description:
          "The patient endpoint performs no ownership check and uses sequential numeric IDs, so the entire patient database is enumerable by an unauthenticated caller — the highest-impact class of PHI exposure possible on this platform.",
        disposition: "valid",
        evidenceHint: "sequential patient IDs, no ownership check",
        reward: 20000,
      },
      {
        key: "MED-102",
        title: "SQL injection in clinician appointment search",
        bugType: "SQL Injection",
        endpoint: "https://portal.medledger.test/appointments?clinician=",
        severity: "high",
        vector:
          "A single quote in clinician yields the raw SQL syntax error naming the appointment lookup; a boolean pair (' AND 1=1-- - / ' AND 1=2-- -) with differing result counts proves control without reading any patient rows.",
        description:
          "The clinician filter is concatenated into the appointment query unsafely, with verbose errors disclosing the statement shape and confirming injection.",
        disposition: "valid",
        evidenceHint: "database error message, query disclosure",
        reward: 5000,
      },
      {
        key: "MED-103",
        title: "Stored XSS in portal messages",
        bugType: "Stored XSS",
        endpoint: "https://portal.medledger.test/messages/send",
        severity: "high",
        vector:
          "Send yourself a message with body <img src=x onerror=alert(document.domain)> — the response confirms markup is preserved (X-Render-Mode: raw-html) and the recipient view renders it as HTML.",
        description:
          "Message bodies are stored verbatim and rendered as HTML in the care-team inbox, so a single stored message executes script in every recipient clinician's session.",
        disposition: "valid",
        evidenceHint: "markup preserved, renders for recipients",
        reward: 4000,
      },
      {
        key: "MED-104",
        title: "SSRF via fax delivery callback URL",
        bugType: "SSRF",
        endpoint: "https://api.medledger.test/v1/fax/outbound?url=",
        severity: "high",
        vector:
          "Set the fax callback to an internal-only URL; the 202 response echoes callback http://internal-docs.medledger.test/status with callback_status 200, proving the gateway performs server-side fetches to internal hosts.",
        description:
          "The fax service fetches caller-controlled callback URLs from the server with no allowlist, enabling internal enumeration adjacent to the clinical VLAN.",
        disposition: "valid",
        evidenceHint: "internal hostname, callback status echoed",
        reward: 6000,
      },
      {
        key: "MED-105",
        title: "Session tokens accepted with alg:none JWTs",
        bugType: "JWT alg:none",
        endpoint: "https://sso.medledger.test/session",
        severity: "critical",
        vector:
          "Decode the ml_session cookie: the header reads {\"alg\":\"none\",\"typ\":\"JWT\"} with an empty signature segment. Re-sign a payload with role:clinician, present the token to the portal, and the session is honored — a patient can become a clinician.",
        description:
          "The SSO issues unsigned JWT session cookies and the verification path accepts alg:none, letting any user forge role claims and escalate to clinician-level record access.",
        disposition: "valid",
        evidenceHint: "alg none, forged role claim",
        reward: 18000,
      },
      {
        key: "MED-106",
        title: "Path traversal in document viewer",
        bugType: "Path Traversal",
        endpoint: "https://portal.medledger.test/files/view?path=",
        severity: "high",
        vector:
          "Request path=../../etc/hosts — the 404 prints the resolved absolute path outside the document root, and serving a file from one level above the documents directory completes the proof. Found by our own QA cycle last month — internal ticket DOC-402.",
        description:
          "Document paths are joined onto the static root without normalization, allowing arbitrary file reads on the portal host. Already known internally, so the report closes as a duplicate.",
        disposition: "duplicate",
        evidenceHint: "resolved path disclosure, traversal sequence",
        reward: 0,
      },
      {
        key: "MED-107",
        title: "PHI exposure in external lab results queue",
        bugType: "IDOR",
        endpoint: "https://labresults.medlab-external.test/results/pending",
        severity: "critical",
        vector:
          "The external lab's pending-results queue returns accession numbers and patient initials with no authentication — two queue entries are proof.",
        description:
          "Out of scope: labresults.medlab-external.test belongs to the external reference-lab network, a separate legal entity. Under our policy we can only relay the report to their disclosure contact; no MedLedger reward can be paid.",
        disposition: "out-of-scope",
        evidenceHint: "external entity, unauthenticated queue",
        reward: 0,
      },
    ],
  },

  // ---------------------------------------------------------------
  // 6. FLEETOPS — logistics
  // ---------------------------------------------------------------
  {
    slug: "fleetops",
    name: "FleetOps Bug Bounty",
    vendor: "FleetOps Logistics — synthetic freight tracking and dispatch",
    brief:
      "FleetOps tracks freight across a v1 API, a live map with server-side geocoding, and a driver companion app. What we pay for: cross-tenant shipment access, injection in tracking queries, and anything that turns our map service into an internal-network probe.",
    policy:
      "Safe harbor: FleetOps will not take legal action against researchers who act in good faith, restrict testing to in-scope systems, use only shipments and driver accounts they control, and stop once an issue is proven. Do not open, reroute or cancel other customers' shipments; demonstrate with your own test shipment. No load testing of the live map, no GPS spoofing of live vehicles. Telematics gateway and supplier portal are out of scope — the vendor and the supplier program own those decisions.",
    scope: {
      inScope: [
        { target: "*.fleetops.test", notes: "FleetOps-owned surfaces." },
        { target: "api.fleetops.test", notes: "Public v1 REST API; sandbox shipments from the hunter portal." },
        { target: "track.fleetops.test", notes: "Live map, geocoding preview and export API." },
        { target: "driver.fleetops.test", notes: "Driver companion app backend — your own driver account only." },
        { target: "www.fleetops.test", notes: "Shipper portal web application." },
      ],
      outOfScope: [
        { target: "gateway.fleetops-telematics.test", reason: "Third-party telematics vendor API — the vendor's authorization is required, not ours." },
        { target: "warehouse-old.fleetops.test", reason: "End-of-life scanner frontend; no engineering owner remains to fix findings." },
        { target: "supplier.fleetops-suppliers.test", reason: "Supplier portal operated under a separate supplier program." },
        { target: "10.77.0.0/16", reason: "Fleet yard network including scanner hardware — internal program only." },
      ],
    },
    rewards: { low: "$100 – $500", medium: "$500 – $2,500", high: "$2,500 – $10,000", critical: "$10,000 – $25,000" },
    surface: [
      {
        path: "https://www.fleetops.test/",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "Server: nginx",
          "",
          "<html><head><title>FleetOps — freight, tracked</title></head><body>",
          "<h1>FleetOps Logistics</h1><p>Every shipment, live on the map.</p></body></html>",
        ].join("\n"),
      },
      {
        path: "https://api.fleetops.test/v1/shipments/{id}",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Owner-Check: none",
          "",
          '{"shipment":"SHP-40661","shipper":"Nordic Auto Parts","contents":"hydraulic pumps x240","declared_value":38400.00,"route":"TLV-3 dock 12 → RNO-1","carrier":"FLT-88"}',
        ].join("\n"),
      },
      {
        path: "https://api.fleetops.test/v1/tracking?q=",
        method: "GET",
        response: [
          "HTTP/1.1 500 Internal Server Error",
          "Content-Type: application/json",
          "X-Backend: fleetops-api-2.6",
          "",
          '{"error":"query_failed","detail":"SQLSTATE[42000]: syntax error near \'\'SHP-40\'\' — check the tracking lookup statement"}',
        ].join("\n"),
      },
      {
        path: "https://track.fleetops.test/api/geocode?address=",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Backend: fleetops-map-1.8",
          "",
          '{"fetched":"http://internal-routes.fleetops.test/v1/lookup","fetch_status":200,"lat":39.5296,"lon":-119.8138,"note":"resolved via internal router"}',
        ].join("\n"),
      },
      {
        path: "https://driver.fleetops.test/dispatch/notes",
        method: "POST",
        response: [
          "HTTP/1.1 201 Created",
          "Content-Type: application/json",
          "X-Render-Mode: raw-html",
          "",
          '{"note_id":77104,"body":"<b>Trailer 12: seal check</b>","status":"stored","note":"markup preserved in dispatch view"}',
        ].join("\n"),
      },
      {
        path: "https://www.fleetops.test/faq",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "",
          "<html><body><h1>FleetOps FAQ</h1><p>Tracking, customs and billing questions.</p></body></html>",
        ].join("\n"),
      },
      {
        path: "https://track.fleetops.test/api/export?redirect=",
        method: "GET",
        response: [
          "HTTP/1.1 302 Found",
          "Content-Type: text/html; charset=utf-8",
          "Location: https://example.org/",
          "",
          "<html><body>Redirecting to the export target&hellip;</body></html>",
        ].join("\n"),
      },
      {
        path: "https://api.fleetops.test/v1/env",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Debug-Route: internal",
          "",
          '{"NODE_ENV":"production","QUEUE":"internal-redis.fleetops.test:6379","OTLP_ENDPOINT":"http://internal-telemetry.fleetops.test:4318","DEBUG":true}',
        ].join("\n"),
      },
      {
        path: "https://driver.fleetops.test/",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "",
          "<html><body><h1>Driver companion</h1><p>Sign in to see today's assignments.</p></body></html>",
        ].join("\n"),
      },
      {
        path: "https://gateway.fleetops-telematics.test/v2/ping",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "X-Auth-Required: false",
          "Server: TeleGw/4.3",
          "",
          '{"fleet":"FLT-88","vehicles":12,"last_gps":"2025-12-08T14:02:11Z","note":"shared vendor gateway"}',
        ].join("\n"),
      },
      {
        path: "https://warehouse-old.fleetops.test/scanner/login",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "X-Powered-By: PHP/5.4.45",
          "",
          '<html><body><form action="/scanner/login" method="post"><input name="badge"><input name="pin" type="password"><input type="hidden" name="bypass" value="1"></form></body></html>',
        ].join("\n"),
      },
      {
        path: "https://supplier.fleetops-suppliers.test/portal/login",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "Server: SupplierPortal/2.0",
          "",
          '<html><body><form action="/portal/login" method="post"><input name="supplier-id"></form></body></html>',
        ].join("\n"),
      },
      {
        path: "https://www.fleetops.test/rates",
        method: "GET",
        response: [
          "HTTP/1.1 200 OK",
          "Content-Type: application/json",
          "",
          '{"tlv_rno_base":1240.00,"fuel_surcharge_pct":4.5,"effective":"2026-01-01"}',
        ].join("\n"),
      },
    ],
    bugs: [
      {
        key: "FLT-101",
        title: "SQL injection in shipment tracking search",
        bugType: "SQL Injection",
        endpoint: "https://api.fleetops.test/v1/tracking?q=",
        severity: "high",
        vector:
          "A single quote in the tracking term returns the raw SQL syntax error naming the tracking lookup; a boolean pair (' AND 1=1-- - / ' AND 1=2-- -) with differing hit counts proves control without reading other shippers' rows.",
        description:
          "The tracking search term is concatenated unsafely into the query, and the verbose 500 confirms injection while disclosing the statement shape.",
        disposition: "valid",
        evidenceHint: "database error message, query disclosure",
        reward: 5000,
      },
      {
        key: "FLT-102",
        title: "IDOR exposes other shippers' manifests",
        bugType: "IDOR",
        endpoint: "https://api.fleetops.test/v1/shipments/{id}",
        severity: "critical",
        vector:
          "Without a token, request SHP-40661 and SHP-40662 — each returns another shipper's cargo contents, declared value and dock route (X-Owner-Check: none). Redact the shipper name in the report.",
        description:
          "Shipment manifests are returned with no caller-ownership check and IDs are sequential, so every customer's cargo value and routing is enumerable by an unauthenticated caller.",
        disposition: "valid",
        evidenceHint: "sequential shipment IDs, no ownership check",
        reward: 12000,
      },
      {
        key: "FLT-103",
        title: "SSRF in map geocode preview",
        bugType: "SSRF",
        endpoint: "https://track.fleetops.test/api/geocode?address=",
        severity: "high",
        vector:
          "The address parameter is passed to the internal router as a URL; the response echoes fetched http://internal-routes.fleetops.test/v1/lookup with fetch_status 200, proving the map backend will issue requests to internal-only hosts.",
        description:
          "The geocoding preview forwards caller-controlled values into a server-side fetch with no allowlist, exposing internal route-service names to external callers.",
        disposition: "valid",
        evidenceHint: "internal hostname, fetch status echoed",
        reward: 5500,
      },
      {
        key: "FLT-104",
        title: "Stored XSS in dispatch notes",
        bugType: "Stored XSS",
        endpoint: "https://driver.fleetops.test/dispatch/notes",
        severity: "high",
        vector:
          "From your own driver account, post a note body of <img src=x onerror=alert(document.domain)> — the response confirms markup is preserved and the dispatch board renders notes as raw HTML for the dispatcher.",
        description:
          "Dispatch note bodies are stored and rendered as HTML on the dispatcher's board, so a stored note executes script in the operational console that moves freight.",
        disposition: "valid",
        evidenceHint: "markup preserved, renders in console",
        reward: 4000,
      },
      {
        key: "FLT-105",
        title: "Debug configuration endpoint exposed on v1 API",
        bugType: "Information Disclosure",
        endpoint: "https://api.fleetops.test/v1/env",
        severity: "medium",
        vector:
          "Unauthenticated GET on /v1/env returns internal queue and telemetry hostnames plus DEBUG:true, flagged by the X-Debug-Route header — a free internal-network map for any attacker.",
        description:
          "A debug route was left on the production API and discloses internal service names, ports and debug state, materially assisting further internal attacks.",
        disposition: "valid",
        evidenceHint: "internal hostnames, debug flag",
        reward: 800,
      },
      {
        key: "FLT-106",
        title: "Open redirect in track export",
        bugType: "Open Redirect",
        endpoint: "https://track.fleetops.test/api/export?redirect=",
        severity: "low",
        vector:
          "redirect=https://example.org yields a 302 to an unrelated domain from the trusted track subdomain. We know — this export helper has been reported twice already.",
        description:
          "The export redirect target is honored with no same-origin check. Known behavior with two prior reports on file; closed as duplicate.",
        disposition: "duplicate",
        evidenceHint: "Location header, off-domain redirect",
        reward: 0,
      },
      {
        key: "FLT-107",
        title: "Telemetry IDOR on vendor gateway",
        bugType: "IDOR",
        endpoint: "https://gateway.fleetops-telematics.test/v2/ping",
        severity: "critical",
        vector:
          "The vendor gateway's ping endpoint returns fleet vehicle counts and last GPS fix with no authentication (X-Auth-Required: false) — and it serves multiple customers, not just FleetOps.",
        description:
          "Out of scope: the telematics gateway belongs to a third-party vendor whose authorization we cannot grant. The report was relayed to the vendor's security contact; no FleetOps reward applies.",
        disposition: "out-of-scope",
        evidenceHint: "vendor-owned surface, no authentication",
        reward: 0,
      },
      {
        key: "FLT-108",
        title: "PIN bypass on warehouse scanner login",
        bugType: "Authentication Bypass",
        endpoint: "https://warehouse-old.fleetops.test/scanner/login",
        severity: "high",
        vector:
          "The login form carries a hidden bypass=1 field from the commissioning era; submitting it with any badge number opens the scanner console without a PIN.",
        description:
          "Out of scope: warehouse-old.fleetops.test is the end-of-life scanner frontend with no remaining engineering owner. Real and exploitable on the yard, but excluded from the program; forwarded to the EOL asset owner.",
        disposition: "out-of-scope",
        evidenceHint: "hidden bypass field, legacy build",
        reward: 0,
      },
    ],
  },
];
