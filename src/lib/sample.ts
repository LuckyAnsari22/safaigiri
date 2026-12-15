// A built-in SAMPLE wallet so every screen can be explored with no wallet, no network and no API key.
// The holdings are invented, but the verdicts come from the real rules in verdict.ts. It is labelled SIMULATED everywhere
// it appears, and signing is always off for it (practice runs only).
import type { ExitEstimate } from "./engine/types";
import type { ScanResult } from "./scan";
import type { Holding, TokenView } from "./types";
import { decide } from "./verdict";

// A valid but meaningless address (the Vote program id), so nothing that parses addresses can choke on it. It is not a wallet anyone owns.
export const SAMPLE_WALLET = "Vote111111111111111111111111111111111111111";

const est = (p: Partial<ExitEstimate> & Pick<ExitEstimate, "sizeUsd">): ExitEstimate => ({
  method: "R1_cpmm_reserves", confidence: "high", exitValueUsd: null, exitLowUsd: null, exitHighUsd: null, haircut: null, refusal: null,
  refusalText: null, modelPriceUsd: null, spotGapPct: null, poolsUsed: [], assumptions: ["fee 30 bps assumed where unknown", "built-in sample: invented numbers"], ...p,
});

interface Spec {
  mint: string; symbol: string | null; dec: number; bal: number; value: number | null; freeze?: "yes" | "no"; liq: number | null; est: ExitEstimate | null; lamports: number;
}

const SPECS: Spec[] = [
  { mint: "So11111111111111111111111111111111111111112", symbol: "wSOL", dec: 9, bal: 0.8, value: 120, liq: 9e6, est: null, lamports: 2039280 },
  { mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", symbol: "JUP", dec: 6, bal: 320, value: 212.5, liq: 4e6, est: null, lamports: 2039280 },
  { mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", symbol: "BONK", dec: 5, bal: 1_200_000, value: 18.4, liq: 2.4e6, est: est({ sizeUsd: 18.4, exitValueUsd: 18.18, exitLowUsd: 18.0, exitHighUsd: 18.3, haircut: 0.012 }), lamports: 2039280 },
  { mint: "A3H3i6NApqJhuW17dXV6jdfKcJPmrRdz9dyAufWBXqnD", symbol: "SMALLCAP", dec: 6, bal: 5400, value: 9.8, liq: 41_000, est: est({ sizeUsd: 9.8, confidence: "medium", exitValueUsd: 8.43, exitLowUsd: 8.0, exitHighUsd: 8.8, haircut: 0.14 }), lamports: 2039280 },
  { mint: "NV2RYH954cTJ3ckFUpvfqaQXU4ARqqDH3562nFSpump", symbol: null, dec: 6, bal: 900_000, value: null, liq: 800, est: est({ sizeUsd: 1, method: "R4_refuse", confidence: "low", refusal: "POOL_TOO_NEW", refusalText: "The only pool is under an hour old, so its price is not trustworthy yet." }), lamports: 2039280 },
  { mint: "ANTBTZQ1EUuTxUs3tfeampxdqTWPHmwyJmcWj4xoAyNe", symbol: "FRZN", dec: 6, bal: 40, value: 3.1, freeze: "yes", liq: 120_000, est: est({ sizeUsd: 3.1, exitValueUsd: 2.95, exitLowUsd: 2.8, exitHighUsd: 3.0, haircut: 0.05 }), lamports: 2039280 },
  { mint: "7PS3hXEvq7qNJwC6oDUB941cjfkvqiw3MmeHf7isCxGP", symbol: "DUSTY", dec: 6, bal: 5000, value: 0.04, liq: 2_000, est: est({ sizeUsd: 0.04, exitValueUsd: 0.03, exitLowUsd: 0.02, exitHighUsd: 0.035, haircut: 0.2 }), lamports: 2039280 },
  { mint: "3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh", symbol: "RUGGED", dec: 6, bal: 777_000, value: null, liq: null, est: est({ sizeUsd: 1, method: "R4_refuse", confidence: "low", refusal: "NO_POOL", refusalText: "No pool trades this token, so there is nothing to price it against." }), lamports: 2039280 },
  { mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", symbol: "USDC", dec: 6, bal: 0, value: 0, liq: 9e7, est: null, lamports: 2039280 },
  { mint: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", symbol: "USDT", dec: 6, bal: 0, value: 0, liq: 9e7, est: null, lamports: 2039280 },
];

export function sampleScan(): ScanResult {
  const rows = SPECS.map((s, i) => {
    const holding: Holding = { address: s.mint, symbol: s.symbol, name: s.symbol, decimals: s.dec, balance: s.bal, priceUsd: s.value && s.bal ? s.value / s.bal : null, valueUsd: s.value, tokenType: "spl" };
    const token: TokenView | null = s.est || s.value !== null
      ? { priceUsd: holding.priceUsd, freezeAuthority: s.freeze ?? "no", extensions: [], liquidityUsd: s.liq, poolCount: s.liq ? 2 : 0 }
      : { priceUsd: null, freezeAuthority: "no", extensions: [], liquidityUsd: s.liq, poolCount: 0 };
    const decision = decide(holding, token, s.est);
    return {
      holding, token, estimate: s.est, decision,
      accounts: [{ pubkey: `SAMPLEaccount${String(i).padStart(2, "0")}${"x".repeat(28)}`, mint: s.mint, program: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", amountRaw: String(Math.round(s.bal * 10 ** s.dec)), decimals: s.dec, lamports: s.lamports }],
    };
  });

  const byVerdict: Record<string, number> = { close: 0, exit: 0, burn: 0, keep: 0, review: 0 };
  let reclaimableLamports = 0, estSellUsd = 0, refused = 0;
  for (const r of rows) {
    byVerdict[r.decision.verdict]++;
    if (r.decision.verdict === "close" || r.decision.verdict === "burn") reclaimableLamports += r.accounts.reduce((t, a) => t + a.lamports, 0);
    if (r.decision.verdict === "exit") estSellUsd += r.decision.estExitUsd ?? 0;
    if (r.estimate?.refusal) refused++;
  }
  return { wallet: SAMPLE_WALLET, scannedAt: new Date().toISOString(), rows, summary: { total: rows.length, byVerdict, reclaimableLamports, estSellUsd, refused, marketDataSkipped: 0, marketDataFailed: 0 }, source: "sample", cluster: "devnet" };
}
