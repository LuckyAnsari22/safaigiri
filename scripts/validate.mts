// Runs the protocol in VALIDATION_PROTOCOL.md. Usage: npx tsx scripts/validate.ts [perBand=20] [stress=10]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dexKindOf, STABLE_OR_SOL } from "../src/lib/engine/dexmap.ts";
import { estimateExit } from "../src/lib/engine/exit.ts";
import type { DexKind, RefusalReason } from "../src/lib/engine/types.ts";

if (existsSync(".env"))
  for (const l of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !l.trim().startsWith("#") && m[2] && !(m[1] in process.env)) process.env[m[1]] = m[2];
  }
const { cgGet, fetchExitData } = await import("../src/lib/exitdata.ts");

const PER_BAND = Number(process.argv[2] ?? 20);
const STRESS = Number(process.argv[3] ?? 10);
// Holdout mode: argv[4]=startPage (default 1). With HOLDOUT=1, tokens seen in any earlier raw file are excluded.
const START_PAGE = Number(process.argv[4] ?? 1);
const EXCLUDE = new Set<string>();
if (process.env.HOLDOUT === "1" && existsSync("validation"))
  for (const fn of (await import("node:fs")).readdirSync("validation").filter((x) => x.startsWith("raw-")))
    for (const r of JSON.parse(readFileSync("validation/" + fn, "utf8")).rows ?? []) EXCLUDE.add(r.mint);
const SIZES = [10, 100, 1000, 10000];
const USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const JUP = process.env.JUPITER_QUOTE_URL ?? "https://lite-api.jup.ag/swap/v1/quote";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const mintOf = (id: string) => id.replace(/^solana_/, "");

export interface Row {
  mint: string; band: string; dexId: string; dexKind: DexKind; sizeUsd: number; reserveUsd: number;
  predictedHaircut: number | null; predictedLow: number | null; predictedHigh: number | null;
  method: string; refusal: RefusalReason | null;
  jupiterHaircut: number | null; jupiterOk: boolean; jupiterHops: number | null;
  coingeckoAt: string; jupiterAt: string;
  jupiterBaselineGap: number | null; // 1 - (Jupiter $10 out / $10): how far Jupiter's $10 quote is from CoinGecko's spot value
}

async function jupiterOut(mint: string, decimals: number, priceUsd: number, sizeUsd: number): Promise<{ usd: number; hops: number } | null> {
  const amount = BigInt(Math.max(1, Math.round((sizeUsd / priceUsd) * 10 ** decimals)));
  const url = `${JUP}?inputMint=${mint}&outputMint=${USDC}&amount=${amount}&slippageBps=50`;
  for (let i = 0; i < 3; i++) {
    const res = await fetch(url);
    if (res.status === 429) { await sleep(2000 * (i + 1)); continue; }
    if (!res.ok) return null;
    const j: { outAmount?: string | number; routePlan?: unknown[] } = await res.json();
    if (!j.outAmount) return null;
    return { usd: Number(j.outAmount) / 1e6, hops: (j.routePlan ?? []).length };
  }
  return null;
}

// ---- 1. Sample (fixed rule) ----
interface Pick { mint: string; band: string; dexId: string; reserve: number }
async function pickBand(band: string, min: number, max: number, want: number): Promise<Pick[]> {
  const byDex = new Map<string, Pick[]>();
  const seen = new Set<string>();
  for (let page = START_PAGE; page < START_PAGE + 3; page++) {
    const j = await cgGet(`/onchain/pools/megafilter?networks=solana&reserve_in_usd_min=${min}&reserve_in_usd_max=${max}&sort=h24_volume_usd_desc&page=${page}`);
    for (const p of j.data ?? []) {
      const b = mintOf(p.relationships.base_token.data.id), q = mintOf(p.relationships.quote_token.data.id);
      const token = STABLE_OR_SOL[b] ? (STABLE_OR_SOL[q] ? null : q) : STABLE_OR_SOL[q] ? b : null;
      if (!token || seen.has(token) || EXCLUDE.has(token)) continue;
      seen.add(token);
      const dexId = p.relationships.dex.data.id;
      byDex.set(dexId, [...(byDex.get(dexId) ?? []), { mint: token, band, dexId, reserve: Number(p.attributes.reserve_in_usd) }]);
    }
  }
  const out: Pick[] = [];
  const queues = [...byDex.values()];
  while (out.length < want && queues.some((q) => q.length)) for (const q of queues) { const x = q.shift(); if (x && out.length < want) out.push(x); }
  return out;
}

async function pickStress(want: number): Promise<Pick[]> {
  const out: Pick[] = [];
  const j = await cgGet(`/onchain/networks/solana/new_pools?page=${START_PAGE}`);
  for (const p of j.data ?? []) {
    const b = mintOf(p.relationships.base_token.data.id), q = mintOf(p.relationships.quote_token.data.id);
    const token = STABLE_OR_SOL[b] ? (STABLE_OR_SOL[q] ? null : q) : STABLE_OR_SOL[q] ? b : null;
    if (token && !EXCLUDE.has(token) && out.length < want) out.push({ mint: token, band: "stress-new", dexId: p.relationships.dex.data.id, reserve: Number(p.attributes.reserve_in_usd ?? 0) });
  }
  return out;
}

const sample = [
  ...(await pickBand("small(<50k)", 5000, 50000, PER_BAND)),
  ...(await pickBand("mid(50k-500k)", 50000, 500000, PER_BAND)),
  ...(await pickBand("large(500k-5M)", 500000, 5000000, PER_BAND)),
  ...(await pickStress(STRESS)),
];
console.log(`sample: ${sample.length} tokens across ${new Set(sample.map((s) => s.dexId)).size} dexes`);

// ---- 2. Measure ----
const rows: Row[] = [];
let n = 0;
for (const s of sample) {
  n++;
  try {
    const cgAt = new Date().toISOString();
    const d = await fetchExitData(s.mint);
    const hop = (size: number) => estimateExit({ token: d.token, pools: d.pools, sizeUsd: size });
    const reserve = d.pools.filter((p) => p.isExitGrade).reduce((m, p) => Math.max(m, p.reserveUsd ?? 0), 0);
    const baseEst = hop(10);
    const price = d.token.priceUsd;

    // Jupiter reference at $10 for the relative measure
    let j10: { usd: number; hops: number } | null = null;
    if (price) { j10 = await jupiterOut(s.mint, d.token.decimals, price, 10); await sleep(1000); }

    for (const size of SIZES) {
      const e = hop(size);
      let jh: number | null = null, hops: number | null = null, ok = false;
      const jAt = new Date().toISOString();
      if (price && j10) {
        const jo = await jupiterOut(s.mint, d.token.decimals, price, size);
        await sleep(1000);
        if (jo) { jh = 1 - jo.usd / size / (j10.usd / 10); hops = jo.hops; ok = true; }
      }
      // Predicted, in the same relative form as the measurement
      const rel = (out: number | null) => (out !== null && baseEst.exitValueUsd ? 1 - out / size / (baseEst.exitValueUsd / 10) : null);
      rows.push({
        mint: s.mint, band: s.band, dexId: s.dexId, dexKind: dexKindOf(s.dexId), sizeUsd: size, reserveUsd: reserve,
        predictedHaircut: rel(e.exitValueUsd), predictedLow: rel(e.exitLowUsd), predictedHigh: rel(e.exitHighUsd),
        method: e.method, refusal: e.refusal, jupiterHaircut: jh, jupiterOk: ok, jupiterHops: hops, coingeckoAt: cgAt, jupiterAt: jAt,
        jupiterBaselineGap: j10 ? 1 - j10.usd / 10 : null,
      });
    }
    process.stdout.write(`\r${n}/${sample.length} ${s.mint.slice(0, 6)}…   `);
  } catch (err) {
    console.error(`\nskip ${s.mint}: ${(err as Error).message}`);
  }
}
mkdirSync("validation", { recursive: true });
const file = `validation/raw-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
writeFileSync(file, JSON.stringify({ protocol: "VALIDATION_PROTOCOL.md", ranAt: new Date().toISOString(), sample, rows }, null, 1));
console.log(`\nwrote ${rows.length} rows to ${file}`);
