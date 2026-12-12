// Safaigiri go/no-go probe. Usage (key stays in env, never written to disk):
//   COINGECKO_API_KEY=... PROBE_WALLET=<pubkey> node probe/cg_probe.mjs
import { readFileSync, existsSync } from "node:fs";
// Load ./.env (gitignored) without printing it.
if (existsSync(new URL("../.env", import.meta.url))) for (const l of readFileSync(new URL("../.env", import.meta.url), "utf8").split(/\r?\n/)) { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/); if (m && !l.trim().startsWith("#") && m[2] && !(m[1] in process.env)) process.env[m[1]] = m[2]; }
const BASE = process.env.COINGECKO_BASE || "https://pro-api.coingecko.com/api/v3";
const HDR = process.env.COINGECKO_KEY_HEADER || "x-cg-pro-api-key";
const KEY = process.env.COINGECKO_API_KEY;
const WALLET = process.env.PROBE_WALLET;
if (!KEY) { console.error("Set COINGECKO_API_KEY"); process.exit(1); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(path) {
  const t0 = Date.now();
  const res = await fetch(BASE + path, { headers: { [HDR]: KEY, accept: "application/json" } });
  let body = null; try { body = await res.json(); } catch {}
  return { path, status: res.status, ms: Date.now() - t0, body, retry: res.headers.get("retry-after") };
}
const keys = (o) => (o && typeof o === "object" ? Object.keys(o).slice(0, 12).join(",") : String(o));
const usage = async () => { const r = await get("/key"); return r.status === 200 ? r.body : null; };
const show = (r, note = "") => console.log(`${String(r.status).padEnd(4)} ${String(r.ms).padStart(5)}ms  ${r.path.slice(0, 95)} ${note}`);

console.log(`BASE=${BASE}\n`);
const u0 = await usage();
console.log("plan/usage (/key):", u0 ? JSON.stringify(u0).slice(0, 400) : "unavailable (check base host/header)");

// Sample long-tail tokens from new pools (keyless-safe endpoint, but we use the key)
const np = await get("/onchain/networks/solana/new_pools?page=1");
show(np, "new_pools");
const sample = (np.body?.data || []).slice(0, 8).map((p) => p.relationships.base_token.data.id.replace("solana_", ""));

console.log("\n== GATE 1: wallet balances for a Solana wallet ==");
if (!WALLET) console.log("PROBE_WALLET not set; skipping.");
else {
  const cands = [
    `/onchain/wallets/${WALLET}/balances?networks=solana`,
    `/onchain/wallets/${WALLET}/pnl?networks=solana`,
  ];
  for (const p of cands) { const r = await get(p); show(r, r.status === 200 ? "keys: " + keys(r.body) : (r.body?.status?.error_message || "").slice(0, 80)); await sleep(150); }
}

console.log("\n== GATE 2: pool reserves + token info for long-tail tokens ==");
let withReserve = 0, total = 0, authKnown = 0;
for (const t of sample) {
  const pools = await get(`/onchain/networks/solana/tokens/${t}/pools`);
  const info = await get(`/onchain/networks/solana/tokens/${t}/info`);
  total++;
  const best = (pools.body?.data || []).map((p) => Number(p.attributes?.reserve_in_usd)).filter((x) => x > 0);
  if (best.length) withReserve++;
  const ia = info.body?.data?.attributes || {};
  if (ia.mint_authority !== undefined || ia.freeze_authority !== undefined) authKnown++;
  console.log(`${t.slice(0, 8)}…  pools:${pools.status} reserves>0:${best.length}  info:${info.status} mint_auth:${ia.mint_authority} freeze_auth:${ia.freeze_authority} holders:${JSON.stringify(ia.holders)?.slice(0, 60)}`);
  await sleep(150);
}
console.log(`=> reserves present for ${withReserve}/${total}; authority fields for ${authKnown}/${total}`);
console.log(withReserve / Math.max(total, 1) >= 0.6 ? "GATE 2: PASS (verdict engine has liquidity data)" : "GATE 2: WEAK/FAIL -> consider candidate B (x402 agent)");

console.log("\n== GATE 3: credits per call + rate limit ==");
for (const [name, p] of [["simple/price", "/simple/price?ids=bitcoin&vs_currencies=usd"], ["token pools", `/onchain/networks/solana/tokens/${sample[0]}/pools`], ["token info", `/onchain/networks/solana/tokens/${sample[0]}/info`]]) {
  const a = await usage(); await get(p); await sleep(1500); const b = await usage();
  const k = (o) => o && o.current_total_monthly_calls;
  console.log(`${name.padEnd(14)} usage counter ${k(a)} -> ${k(b)}`);
}
let first429 = null; const T0 = Date.now();
for (let i = 1; i <= 60; i++) { const r = await get("/ping"); if (r.status === 429) { first429 = i; break; } }
console.log(`burst of up to 60 sequential /ping in ${((Date.now() - T0) / 1000).toFixed(1)}s; first 429 at: ${first429 ?? "none"}`);
console.log("\nDone. Paste this output (it contains no key) back to Claude.");
