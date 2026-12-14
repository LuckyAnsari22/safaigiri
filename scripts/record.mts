// Records demo fixtures from live calls, so the app runs with no API key (the hackathon key ends 31 Dec 2026).
//   npx tsx scripts/record.mts tokens            -> fixtures/exit-<mint>.json for the example tokens
//   npx tsx scripts/record.mts wallet <address>  -> fixtures/scan-<address>.json (+ exit fixtures for its tokens)
// Fixtures hold market data returned by CoinGecko (attributed in the app). No key or header is ever stored.
import { readFileSync } from "node:fs";

for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}
process.env.RECORD_FIXTURES = "1";
delete process.env.DEMO_MODE;

const { getExitPayload } = await import("../src/lib/exitservice.ts");
const { getTokenCheck } = await import("../src/lib/tokencheckservice.ts");
const { scanWallet } = await import("../src/lib/scan.ts");

const EXAMPLE_TOKENS = [
  "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", // JUP
  "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", // BONK
  "ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe",
  "7PS3hXEvq7qNJwC6oDUB941cjfkvqiw3MmeHf7isCxGP",
  "3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh",
  "A3H3i6NApqJhuW17dXV6jdfKcJPmrRdz9dyAufWBXqnD",
  "NV2RYH954cTJ3ckFUpvfqaQXU4ARqqDH3562nFSpump",
];

const [cmd, arg] = process.argv.slice(2);
if (cmd === "tokens") {
  for (const m of EXAMPLE_TOKENS) {
    try { await getExitPayload(m); await getTokenCheck(m); console.log("recorded", m); } catch (e) { console.log("skip", m, (e as Error).message); }
    await new Promise((r) => setTimeout(r, 300));
  }
} else if (cmd === "wallet" && arg) {
  const res = await scanWallet(arg);
  console.log(`recorded scan: ${res.rows.length} tokens`);
  for (const r of res.rows) {
    if (r.holding.balance > 0 && r.token) { try { await getExitPayload(r.holding.address); await getTokenCheck(r.holding.address); } catch { /* skip */ } }
  }
} else {
  console.log("usage: record.mts tokens | record.mts wallet <address>");
}
