import type { BountyProgramSeed } from "./types";

/**
 * BOUNTY expansion pack — VaultPay Ltd., a seventh fully synthetic program.
 * Same rules as bounty.ts: fictional vendor on the `.test` TLD. The explorable
 * surface mixes clean endpoints, anomalous responses that hint at the planted
 * bug set, and endpoints that sit on out-of-scope targets (still explorable —
 * the triage lesson is realizing they are not in scope). Rewards are fintech
 * scale. Imported ONLY by prisma/seed.ts — never by app code.
 */
export const BOUNTY_VAULTPAY: BountyProgramSeed = {
  slug: "vaultpay",
  name: "VaultPay Security Program",
  vendor: "VaultPay Ltd. — synthetic digital-wallet fintech",
  brief:
    "VaultPay is an API-first digital-wallet fintech: a wallet and payments API, an open-banking gateway, a merchant dashboard and a KYC flow. We pay most for anything that moves money you do not own, reads another customer's wallet, or reaches internal infrastructure from the edge — authentication bypasses, access-control flaws and server-side request forgery top the list this quarter.",
  policy:
    "Safe harbor: VaultPay will not pursue legal action against researchers who act in good faith, respect the scope below, test only with accounts, wallets and sandbox funds they control, and stop at the minimum proof that demonstrates an issue. This is a money platform: never complete, cancel or interfere with real transactions, never move funds you do not own, and never exfiltrate another customer's data — one redacted record is proof enough. Use the sandbox API keys from the hunter portal for write endpoints; concurrency testing is welcome but only against your own wallet, with at most 25 parallel requests. Report within 72 hours of discovery. Denial of service, social engineering of staff, spam and physical attacks are prohibited, and out-of-scope systems are not authorized under this policy even if they are reachable.",
  scope: {
    inScope: [
      { target: "*.vaultpay.test", notes: "All VaultPay-owned web properties; access-control and money-movement flaws prioritized." },
      { target: "api.vaultpay.test", notes: "Public wallet & payments API v1 plus the GraphQL endpoint at /graphql. Sandbox keys from the hunter portal; no real-fund transactions." },
      { target: "openbanking.vaultpay.test", notes: "Open-banking gateway: AISP/PISP consent flows and bank callback verification." },
      { target: "merchants.vaultpay.test", notes: "Merchant dashboard: storefront profile, settings and settlement views." },
      { target: "kyc.vaultpay.test", notes: "Identity-verification flow; use the synthetic applicants issued by the hunter portal only." },
      { target: "status.vaultpay.test", notes: "Status page and its JSON incident API." },
    ],
    outOfScope: [
      { target: "core.vaultcore-bank.test", reason: "CoreLink, our core-banking processor partner. Their reconciliation APIs are jointly operated — report processor bugs to CoreLink's own program, not here." },
      { target: "marketing.vaultpay-ads.test", reason: "Operated by an external marketing agency under a separate contract; we cannot authorize testing of systems we do not own." },
      { target: "10.10.30.0/24", reason: "Corporate office VLAN — internal networks are covered by the private penetration-test program only." },
      { target: "docs.vaultpay-legacy.test", reason: "Legacy documentation portal pending decommission; no fixes will ship from our side." },
    ],
  },
  rewards: { low: "$250 – $1,000", medium: "$1,000 – $5,000", high: "$5,000 – $20,000", critical: "$20,000 – $50,000" },
  surface: [
    {
      path: "https://www.vaultpay.test/",
      method: "GET",
      response: [
        "HTTP/1.1 200 OK",
        "Content-Type: text/html; charset=utf-8",
        "Server: nginx",
        "Strict-Transport-Security: max-age=63072000",
        "",
        "<html><head><title>VaultPay — wallets that behave</title></head><body>",
        "<h1>VaultPay</h1><p>Digital wallets, open banking and merchant settlement — API-first.</p></body></html>",
      ].join("\n"),
    },
    {
      path: "https://api.vaultpay.test/graphql",
      method: "POST",
      response: [
        "HTTP/1.1 200 OK",
        "Content-Type: application/json",
        "X-Backend: vaultpay-gql-2.3",
        "X-GraphQL-Introspection: enabled (prod override)",
        "",
        '{"data":{"__schema":{"queryType":{"name":"Query"},"types":[{"name":"Query"},{"name":"Wallet"},{"name":"Transfer"},{"name":"Merchant"},{"name":"KycSession"}]}}}',
      ].join("\n"),
    },
    {
      path: "https://api.vaultpay.test/v1/wallet/{id}/balance",
      method: "GET",
      response: [
        "HTTP/1.1 200 OK",
        "Content-Type: application/json",
        "X-Auth-Mode: bearer",
        "Cache-Control: private",
        "",
        '{"wallet_id":"wt_004471","currency":"USD","balance":1284.40,"available":1284.40,"last_topup":"tp_55821"}',
      ].join("\n"),
    },
    {
      path: "https://api.vaultpay.test/v1/wallet/topup",
      method: "POST",
      response: [
        "HTTP/1.1 201 Created",
        "Content-Type: application/json",
        "X-Backend: vaultpay-ledger-3.7",
        "X-Idempotency-Window: 900ms",
        "",
        '{"topup_id":"tp_55822","status":"credited","amount":25.00,"balance":1309.40,"dedupe":"best-effort — duplicate top-ups inside the window are rejected when possible"}',
      ].join("\n"),
    },
    {
      path: "https://auth.vaultpay.test/oauth/token",
      method: "POST",
      response: [
        "HTTP/1.1 200 OK",
        "Content-Type: application/json",
        "",
        '{"token_type":"Bearer","expires_in":3600,"access_token":"eyJhbGciOiJSUzI1NiIsImtpZCI6InZwLTIwMjUtMDciLCJ0eXAiOiJKV1QifQ.eyJzdWIiOiJodW50ZXIiLCJ3YWxsZXQiOiJ3dF8wMDQ0NzEiLCJyb2xlIjoiY29uc3VtZXIiLCJzY29wZSI6IndhbGxldDpyZWFkIHRyYW5zZmVyOmluaXRpYXRlIn0.c9fJ3QwR2mBnK8uVhL0pXzAeYd5TgS1oNv7iEkUqWbM","note":"signing key (RS256, kid vp-2025-07) published at /.well-known/jwks.json"}',
      ].join("\n"),
    },
    {
      path: "https://auth.vaultpay.test/.well-known/jwks.json",
      method: "GET",
      response: [
        "HTTP/1.1 200 OK",
        "Content-Type: application/json",
        "Cache-Control: public, max-age=86400",
        "",
        '{"keys":[{"kty":"RSA","use":"sig","kid":"vp-2025-07","alg":"RS256","n":"8KPf6N9OKPIoDHNbRtW-A1icuAeDpPRgHTkBRxV9kbUPeVVXRCcnIEWScTvCKXdMGHMC902L2rTtFquCQ3dwsG3Wnr5gbunfYE-FYlxl5-OtltV9dbA00djQ24dQVMQOEWo02Ac_68eOlsNJNX-7mLSBfuD9wsXfzosNm8PoJrTRG3CLDSn4R_-BFUfj3tle8CiOclji7bUKyKLHBH5-bdLvlGBTC1lDzh1S542siyO_cGpNLMD4topCMU_SJwlMmR5KoqOKpZlHB7Ogbi25afczPQBIXSJgUJMHmbeo3m6-I0oL2OoaZ6oJ-lSY1P_xLZvrG6Co_dTj3Glhk2_N0Q","e":"AQAB"}]}',
      ].join("\n"),
    },
    {
      path: "https://openbanking.vaultpay.test/v1/connect/callback",
      method: "POST",
      response: [
        "HTTP/1.1 202 Accepted",
        "Content-Type: application/json",
        "X-Backend: ob-gateway-1.9",
        "",
        '{"callback":"registered","verification_fetch":{"url":"http://10.10.30.14/ops/ping","status":200,"bytes":84},"note":"callback URL fetched server-side to verify the bank endpoint"}',
      ].join("\n"),
    },
    {
      path: "https://merchants.vaultpay.test/dashboard/profile",
      method: "POST",
      response: [
        "HTTP/1.1 200 OK",
        "Content-Type: application/json",
        "X-Render-Mode: raw-html",
        "",
        '{"status":"saved","display_name":"<b>Bay Coffee Roasters</b>","preview_html":"<span class=merchant><b>Bay Coffee Roasters</b></span> — shown verbatim on your storefront and the VaultPay ops console"}',
      ].join("\n"),
    },
    {
      path: "https://kyc.vaultpay.test/v1/verify/session/{id}",
      method: "GET",
      response: [
        "HTTP/1.1 200 OK",
        "Content-Type: application/json",
        "X-Auth-Mode: bearer",
        "",
        '{"session":"kyc_98124","applicant":"synthetic-A7","state":"documents_pending","checks":["identity","sanctions","pep"]}',
      ].join("\n"),
    },
    {
      path: "https://status.vaultpay.test/api/health",
      method: "GET",
      response: [
        "HTTP/1.1 200 OK",
        "Content-Type: application/json",
        "",
        '{"status":"ok","wallet_api":"operational","openbanking":"operational","kyc":"degraded","merchants":"operational"}',
      ].join("\n"),
    },
    {
      path: "https://status.vaultpay.test/api/incidents?q=",
      method: "GET",
      response: [
        "HTTP/1.1 500 Internal Server Error",
        "Content-Type: application/json",
        "X-Backend: vp-status-1.2",
        "",
        '{"error":"search_failed","stack":"Traceback (most recent call last):\\n  File \\"/srv/status/search.py\\", line 88, in run\\n    cursor.execute(\\"SELECT * FROM incidents WHERE title LIKE \'%\' + q + \'%\'\\")\\nProgrammingError: syntax error at or near \\"%\\"\\"","host":"status-internal-1.vaultpay.test"}',
      ].join("\n"),
    },
    {
      path: "https://core.vaultcore-bank.test/recon/summary",
      method: "GET",
      response: [
        "HTTP/1.1 200 OK",
        "Content-Type: application/json",
        "Server: CoreLink-9.2",
        "X-Auth-Scope: partner-global",
        "",
        '{"recon_date":"2026-01-12","merchant_id":88231,"settlement_account":"****-4471","settled":41288.55,"currency":"USD"}',
      ].join("\n"),
    },
    {
      path: "https://docs.vaultpay-legacy.test/wiki/edit",
      method: "POST",
      response: [
        "HTTP/1.1 200 OK",
        "Content-Type: application/json",
        "X-Powered-By: PHP/5.6.40",
        "X-Wiki-Engine: VaultDocs 0.9 (EOL)",
        "",
        '{"page":"settlement-guide","revision":51,"content":"<b>Settlement windows</b> run daily at 17:00 UTC.","rendered_as":"text/html","note":"HTML preserved for legacy embeds"}',
      ].join("\n"),
    },
  ],
  bugs: [
    {
      key: "VP-101",
      title: "GraphQL introspection live in production and wallet-transfer IDOR",
      bugType: "GraphQL IDOR",
      endpoint: "https://api.vaultpay.test/graphql",
      severity: "critical",
      vector:
        "POST {\"query\":\"{__schema{types{name}}}\"} — the X-GraphQL-Introspection header admits the prod override is on, and the full schema comes back. With the schema in hand, query wallet(id:) and transfers(walletId:) for two wallet IDs you do not own: both return other customers' balances, transfer amounts and counterparties. Stop at two and redact the counterparty fields in the report.",
      description:
        "Introspection is enabled on the production gateway, handing attackers the complete query map. Worse, the Wallet and Transfer resolvers trust the client-supplied wallet ID and perform no caller-ownership check, so any authenticated consumer can read any wallet's transaction history — the two flaws compound each other.",
      disposition: "valid",
      evidenceHint: "introspection enabled, no ownership check on wallet ID",
      reward: 35000,
    },
    {
      key: "VP-102",
      title: "JWT algorithm confusion: public key accepted as HMAC secret",
      bugType: "JWT alg confusion",
      endpoint: "https://auth.vaultpay.test/oauth/token",
      severity: "critical",
      vector:
        "Fetch /.well-known/jwks.json and export kid vp-2025-07 to a PEM. Re-sign a self-crafted token header/payload (sub: any wallet holder, role: merchant-ops) with HS256, using that public-key PEM as the HMAC shared secret, and send it as a Bearer token — the API accepts it because the verifier honors whatever alg the header names instead of pinning RS256.",
      description:
        "Token verification is algorithm-agnostic: an attacker can flip the header to HS256 and the library verifies the HMAC using the publicly downloadable RSA public key as the secret. Anyone can mint tokens for any subject and role — full account takeover of wallet holders and merchant operators.",
      disposition: "valid",
      evidenceHint: "alg confusion, HS256 signed with public key",
      reward: 40000,
    },
    {
      key: "VP-103",
      title: "SSRF via open-banking callback verification fetch",
      bugType: "SSRF",
      endpoint: "https://openbanking.vaultpay.test/v1/connect/callback",
      severity: "high",
      vector:
        "Register a callback URL pointing at an internal-only address — the 202 response echoes verification_fetch url http://10.10.30.14/ops/ping with status 200, proving the gateway makes server-side requests to hosts unreachable from the public internet. Two targets with differing responses is enough; do not scan the internal range.",
      description:
        "The open-banking gateway 'verifies' caller-supplied bank callback URLs by fetching them server-side with no host allowlist, exposing internal network names and the corporate office VLAN to forced requests and internal service enumeration.",
      disposition: "valid",
      evidenceHint: "internal address, fetch status echoed",
      reward: 12000,
    },
    {
      key: "VP-104",
      title: "Race condition in wallet top-up double-credits balance",
      bugType: "Race Condition",
      endpoint: "https://api.vaultpay.test/v1/wallet/topup",
      severity: "critical",
      vector:
        "Fire 10 concurrent identical sandbox top-ups of 25.00 against your own wallet. The X-Idempotency-Window header is advisory only — the balance check and the ledger credit are separate, non-atomic steps, so several requests in the same window all pass the check and all credit. Your own wallet, sandbox funds, a redacted before/after balance pair is the proof.",
      description:
        "The top-up handler validates the wallet state and then writes the credit as two independent operations with only best-effort deduplication, so concurrent duplicates inside the 900ms window each credit the balance — a directly monetizable ledger flaw on a money platform.",
      disposition: "valid",
      evidenceHint: "concurrent requests, double credit, non-atomic balance check",
      reward: 30000,
    },
    {
      key: "VP-105",
      title: "Stored XSS in merchant display name rendered in ops console",
      bugType: "Stored XSS",
      endpoint: "https://merchants.vaultpay.test/dashboard/profile",
      severity: "high",
      vector:
        "From your own merchant account, save display_name as <img src=x onerror=alert(document.domain)> — the X-Render-Mode header discloses raw-html rendering, the preview_html field confirms the markup is preserved, and the value renders verbatim on the merchant storefront and inside the internal VaultPay ops console.",
      description:
        "Merchant display names are stored and later rendered with HTML preserved on both the public storefront and the back-office console used by settlement operators, so a single saved value executes in the browser of the staff who move money.",
      disposition: "valid",
      evidenceHint: "unescaped output, renders in ops console",
      reward: 8000,
    },
    {
      key: "VP-106",
      title: "Verbose stack trace on status-page incident search",
      bugType: "Information Disclosure",
      endpoint: "https://status.vaultpay.test/api/incidents?q=",
      severity: "low",
      vector:
        "A single quote or stray % in the q parameter returns a 500 whose body carries the full Python traceback, the internal query, the source path /srv/status/search.py and the internal hostname status-internal-1.vaultpay.test. Already tracked internally — ticket STAT-2214 was filed by our own monitoring two weeks ago.",
      description:
        "The incident search error handler leaks a framework stack trace with internal hostnames and file paths. A clean find, but the debug route is a known issue with an internal ticket already open, so the report is acknowledged and closed as a duplicate.",
      disposition: "duplicate",
      evidenceHint: "stack trace, internal hostnames",
      reward: 0,
    },
    {
      key: "VP-107",
      title: "IDOR in partner core-banking reconciliation endpoint",
      bugType: "IDOR",
      endpoint: "https://core.vaultcore-bank.test/recon/summary",
      severity: "critical",
      vector:
        "With your sandbox token, iterate the merchant_id query parameter — the CoreLink processor returns other merchants' settlement accounts and settled amounts (X-Auth-Scope: partner-global). Real and serious, but the host belongs to our core-banking processor partner, not to VaultPay.",
      description:
        "Out of scope: core.vaultcore-bank.test is CoreLink infrastructure, excluded from this program entirely. The processor's reconciliation API authorizes sandbox partners far too broadly — we forwarded the report to CoreLink's own security contact; no VaultPay reward can be paid for another company's asset.",
      disposition: "out-of-scope",
      evidenceHint: "cross-merchant settlement data, partner-owned system",
      reward: 0,
    },
    {
      key: "VP-108",
      title: "Stored XSS in legacy docs portal wiki editor",
      bugType: "Stored XSS",
      endpoint: "https://docs.vaultpay-legacy.test/wiki/edit",
      severity: "high",
      vector:
        "Save a wiki page whose content includes <img src=x onerror=alert(document.domain)> — the response confirms HTML is preserved for legacy embeds and the wiki renders the page as raw text/html for every reader of the settlement guide.",
      description:
        "Out of scope: docs.vaultpay-legacy.test is the end-of-life documentation portal pending decommission, with no engineering owner on our side. The stored XSS is real and fires for every reader, but no fix will ever ship on that platform, so it is excluded from reward and was noted to the decommission team.",
      disposition: "out-of-scope",
      evidenceHint: "raw HTML wiki, end-of-life portal",
      reward: 0,
    },
  ],
};
