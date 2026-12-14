import type { ExitEstimate } from "./engine/types";

export type Verdict = "close" | "exit" | "burn" | "keep" | "review";

export interface Holding {
  address: string;
  symbol: string | null;
  name: string | null;
  decimals: number;
  balance: number; // UI amount
  priceUsd: number | null; // CoinGecko
  valueUsd: number | null; // CoinGecko; null = could not be valued
  tokenType: string | null;
}

/** What the engine learned about the token, kept small for the verdict rules and the UI. */
export interface TokenView {
  priceUsd: number | null;
  freezeAuthority: "yes" | "no" | "unknown";
  extensions: string[];
  liquidityUsd: number | null; // largest exit-grade pool, CoinGecko reserve_in_usd
  poolCount: number;
}

export interface Decision {
  verdict: Verdict;
  reason: string; // one plain sentence, shown to the user
  reasonHi?: string; // the same sentence in Hinglish (Roman script); numbers and warnings are identical
  ruleId: string;
  flags: string[];
  estExitUsd: number | null; // OUR estimate (engine), not a CoinGecko field
  needsSecondConfirm: boolean;
}

export interface ScanRow {
  holding: Holding;
  token: TokenView | null;
  estimate: ExitEstimate | null;
  decision: Decision;
}
