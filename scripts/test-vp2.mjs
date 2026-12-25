const BASE = "http://127.0.0.1:3100";
async function j(method, path, body) {
  const res = await fetch(BASE + path, { method, headers: body ? { "content-type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined });
  return { status: res.status, json: await res.json().catch(() => null) };
}
// submit a valid VP-101 report mentioning the evidence hint keywords
let r = await j("POST", "/api/bounty/submit", {
  programSlug: "vaultpay",
  bugType: "GraphQL IDOR",
  endpoint: "https://api.vaultpay.test/graphql",
  vector: "query { wallet(id: \"w_9331\") { balance } } — introspection enabled, no ownership check on wallet ID, arbitrary wallet balance reads",
  description: "The GraphQL endpoint leaves introspection enabled and performs no ownership check on wallet ID. Any authenticated hunter account can query arbitrary wallet IDs (w_9331, w_1044) and read balances and transaction history of other users. Reproduced with two test accounts; response attached.",
});
console.log("VP-101 valid:", r.status, r.json?.status, "| reward:", r.json?.reward, "| xp:", r.json?.xpAwarded);
// out-of-scope VP-107
r = await j("POST", "/api/bounty/submit", {
  programSlug: "vaultpay",
  bugType: "IDOR",
  endpoint: "https://core.vaultcore-bank.test/recon/summary",
  vector: "incrementing settlement ids expose cross-merchant settlement data on the partner system",
  description: "Settlement summary endpoints expose cross-merchant settlement data with incrementing IDs on the core banking partner.",
});
console.log("VP-107 oos:", r.status, r.json?.status);
// daily state now (bounty-1 objective should be claimed)
r = await j("GET", "/api/daily");
console.log("daily:", r.json.objectives.map(o => `${o.key}:${o.progress}/${o.need}${o.claimed ? " CLAIMED" : ""}`).join(" "), "| bonusToday:", r.json.bonusToday, "| streak:", r.json.streak);
