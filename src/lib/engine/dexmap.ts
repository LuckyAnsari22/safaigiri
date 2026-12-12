import type { DexKind } from "./types";

// PROPOSAL, not verified: CoinGecko exposes a DEX id but no pool type. This map is my best reading of
// each venue; the validation run reports error by dexKind, which is what confirms or corrects it.
const MAP: Record<string, DexKind> = {
  raydium: "cpmm",
  pumpswap: "cpmm",
  fluxbeam: "cpmm",
  dexlab: "cpmm",
  "saros-amm": "cpmm",
  "raydium-clmm": "clmm",
  orca: "clmm", // Whirlpools
  "pancakeswap-v3-solana": "clmm",
  byreal: "clmm",
  "saros-dlmm": "dlmm",
  "meteora-dlmm-pro": "dlmm",
  meteora: "dlmm", // may also be DAMM v1; unverified
};

export function dexKindOf(dexId: string): DexKind {
  return MAP[dexId] ?? "unknown"; // bonding curves, prop AMMs and new venues stay unknown on purpose
}

export const STABLE_OR_SOL: Record<string, string> = {
  So11111111111111111111111111111111111111112: "SOL",
  EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v: "USDC",
  Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB: "USDT",
};
