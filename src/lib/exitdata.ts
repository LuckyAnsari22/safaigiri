/* eslint-disable @typescript-eslint/no-explicit-any -- parses untyped third-party JSON (CoinGecko, Solana RPC); every field is read defensively */
// Turns CoinGecko + Solana RPC responses into the engine's input. Server-side only.
import { dexKindOf, STABLE_OR_SOL } from "./engine/dexmap";
import type { EngineToken, PoolInfo } from "./engine/types";

const BASE = process.env.COINGECKO_BASE ?? "https://pro-api.coingecko.com/api/v3";
const HEADER = process.env.COINGECKO_KEY_HEADER ?? "x-cg-pro-api-key";
const RPC = process.env.SOLANA_RPC ?? "https://api.mainnet-beta.solana.com";

// Small in-memory cache: repeated views of one token do not spend credits, and concurrent calls share one request.
const CACHE_MS = 45_000;
const cache = new Map<string, { at: number; p: Promise<any> }>();

async function cgFetch(path: string): Promise<any> {
  const key = process.env.COINGECKO_API_KEY;
  if (!key) throw new Error("COINGECKO_API_KEY is not set (see .env.example)");
  for (let i = 0; i < 4; i++) {
    let res: Response;
    try {
      res = await fetch(BASE + path, { headers: { [HEADER]: key, accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(15_000) });
    } catch {
      await new Promise((r) => setTimeout(r, 700 * (i + 1))); // network blip or timeout: retry
      continue;
    }
    if (res.status === 429 || res.status >= 500) { await new Promise((r) => setTimeout(r, 1200 * (i + 1))); continue; }
    if (!res.ok) throw new Error(`CoinGecko ${res.status} on ${path.split("?")[0]}`);
    return res.json();
  }
  throw new Error("The price service is busy or unreachable. Nothing was changed. Try again in a moment.");
}

export function cgGet(path: string): Promise<any> {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.p;
  const p = cgFetch(path);
  cache.set(path, { at: Date.now(), p });
  p.catch(() => cache.delete(path)); // never cache failures
  if (cache.size > 500) cache.delete(cache.keys().next().value as string);
  return p;
}

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const mintOf = (id: string | undefined) => (id ?? "").replace(/^solana_/, "");

export function parsePools(mint: string, raw: any[]): PoolInfo[] {
  return raw.map((p) => {
    const a = p.attributes ?? {};
    const base = mintOf(p.relationships?.base_token?.data?.id);
    const quote = mintOf(p.relationships?.quote_token?.data?.id);
    const other = base === mint ? quote : base; // the token on the other side of this pool
    const sym = STABLE_OR_SOL[other];
    const fee = /(\d+(?:\.\d+)?)%\s*$/.exec(String(a.name ?? ""));
    const dexId = String(p.relationships?.dex?.data?.id ?? "");
    const tx = a.transactions?.h24;
    return {
      address: String(a.address),
      dexId,
      dexKind: dexKindOf(dexId),
      quoteSymbol: sym ?? other.slice(0, 4),
      isExitGrade: Boolean(sym),
      reserveUsd: num(a.reserve_in_usd),
      priceUsd: num(a.token_price_usd),
      feeBps: fee ? Math.round(Number(fee[1]) * 100) : null,
      volume24hUsd: num(a.volume_usd?.h24),
      tx24h: tx ? Number(tx.buys ?? 0) + Number(tx.sells ?? 0) : null,
      createdAt: a.pool_created_at ?? null,
      anomalousShare: null, // filled in by attachAnomaly() for the deepest exit-grade pool
    };
  });
}

async function rpcMint(mint: string) {
  const res = await fetch(RPC, {
    method: "POST", headers: { "content-type": "application/json" }, cache: "no-store",
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getAccountInfo", params: [mint, { encoding: "jsonParsed" }] }),
  });
  const j = await res.json();
  const v = j?.result?.value;
  const info = v?.data?.parsed?.info;
  return {
    program: v?.owner === "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb" ? ("token-2022" as const) : ("spl-token" as const),
    decimals: Number(info?.decimals ?? 0),
    extensions: ((info?.extensions ?? []) as any[]).map((e) => String(e.extension)),
    freezeAuthorityOnChain: info ? (info.freezeAuthority ? ("yes" as const) : ("no" as const)) : ("unknown" as const),
    mintAuthorityOnChain: info ? (info.mintAuthority ? ("yes" as const) : ("no" as const)) : ("unknown" as const),
  };
}

/** Share of the latest trades' volume that came from one signing address, for the deepest exit-grade pool (one extra API call). */
export function topSenderShare(trades: any[]): number | null {
  const by = new Map<string, number>();
  let total = 0;
  for (const t of trades) {
    const a = t?.attributes ?? {};
    const v = Number(a.volume_in_usd);
    if (!Number.isFinite(v) || v <= 0 || !a.tx_from_address) continue;
    by.set(a.tx_from_address, (by.get(a.tx_from_address) ?? 0) + v);
    total += v;
  }
  if (trades.length < 30 || total <= 0) return null; // too few trades to say anything
  return Math.max(...by.values()) / total;
}

async function attachAnomaly(pools: PoolInfo[]) {
  const top = pools.filter((p) => p.isExitGrade).sort((a, b) => (b.reserveUsd ?? 0) - (a.reserveUsd ?? 0))[0];
  if (!top) return;
  try {
    const t = await cgGet(`/onchain/networks/solana/pools/${top.address}/trades`);
    top.anomalousShare = topSenderShare(t?.data ?? []);
  } catch { /* leave null: the check is skipped, not failed */ }
}

export interface ExitData { token: EngineToken; pools: PoolInfo[] }

/** Pools + price from CoinGecko; decimals, program, extensions and authorities read from the chain. */
export async function fetchExitData(mint: string): Promise<ExitData> {
  const [poolsRaw, priceRaw, m] = await Promise.all([
    cgGet(`/onchain/networks/solana/tokens/${mint}/pools`).catch(() => ({ data: [] })),
    cgGet(`/onchain/simple/networks/solana/token_price/${mint}`).catch(() => null),
    rpcMint(mint).catch(() => null),
  ]);
  const pools = parsePools(mint, poolsRaw?.data ?? []);
  await attachAnomaly(pools);
  const price = num(priceRaw?.data?.attributes?.token_prices?.[mint]);
  // Symbol: pool names look like "JUP / SOL 0.3%"; take the side that is not SOL/USDC/USDT, most common wins.
  const votes = new Map<string, number>();
  for (const p of poolsRaw?.data ?? []) {
    const parts = String(p.attributes?.name ?? "").replace(/\s+\d+(?:\.\d+)?%\s*$/, "").split(" / ").map((s) => s.trim());
    if (parts.length !== 2) continue;
    const other = parts.find((s) => !["SOL", "USDC", "USDT", "WSOL"].includes(s.toUpperCase()));
    if (other && other.length <= 14) votes.set(other, (votes.get(other) ?? 0) + 1);
  }
  const symbol = [...votes.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  return {
    pools,
    token: {
      mint, symbol, decimals: m?.decimals ?? 0, program: m?.program ?? "spl-token", extensions: m?.extensions ?? [],
      freezeAuthority: m?.freezeAuthorityOnChain ?? "unknown", mintAuthority: m?.mintAuthorityOnChain ?? "unknown",
      priceUsd: price, asOf: new Date().toISOString(),
    },
  };
}
