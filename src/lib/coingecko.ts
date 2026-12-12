/* eslint-disable @typescript-eslint/no-explicit-any -- parses untyped third-party JSON (CoinGecko, Solana RPC); every field is read defensively */
// Server-side only. The API key never leaves the server and is never sent to the browser.
import { cgGet } from "./exitdata";
import type { Holding } from "./types";

// One shared client (retry, timeout, short cache) lives in exitdata.ts.
const cg = <T = any>(path: string) => cgGet(path) as Promise<T>;

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/** CoinGecko wallet balances for Solana. `value_usd` and `price_usd` can be null (unvaluable token). */
export async function fetchBalances(wallet: string): Promise<Holding[]> {
  const j = await cg(`/onchain/wallets/${wallet}/balances?networks=solana`);
  const list: any[] = j?.data?.attributes?.balances ?? [];
  return list.map((b) => ({
    address: String(b.address),
    symbol: b.symbol ?? null,
    name: b.name ?? null,
    decimals: Number(b.decimals ?? 0),
    balance: num(b.balance) ?? 0,
    priceUsd: num(b.price_usd),
    valueUsd: num(b.value_usd),
    tokenType: b.token_type ?? null,
  }));
}
