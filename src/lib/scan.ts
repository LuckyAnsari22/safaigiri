import { PublicKey } from "@solana/web3.js";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fetchBalances } from "./coingecko";
import { estimateExit } from "./engine/exit";
import { fetchExitData } from "./exitdata";
import { fetchTokenAccounts, type TokenAccount } from "./rpc";
import type { Decision, Holding, ScanRow, TokenView } from "./types";
import { CLUSTER, IS_DEVNET } from "./cluster";
import { decide, T } from "./verdict";

export interface CleanupAccount {
  pubkey: string;
  mint: string;
  program: string;
  amountRaw: string;
  decimals: number;
  lamports: number;
}

export interface ScanResult {
  wallet: string;
  scannedAt: string;
  rows: (ScanRow & { accounts: CleanupAccount[] })[];
  summary: {
    total: number;
    byVerdict: Record<string, number>;
    /** SOL locked in token accounts that a close/burn/sell would free: the "dust budget" (read from each account). */
    reclaimableLamports: number;
    estSellUsd: number; // sum of OUR estimated exit values for "sell" rows
    refused: number; // rows where the engine said "we will not guess"
    marketDataSkipped?: number;
    marketDataFailed?: number;
  };
  source: "live" | "fixture" | "sample";
  cluster?: "devnet" | "mainnet-beta";
}

const MAX_CANDIDATES = 80;

/** On devnet a token with a balance has no market by definition, so it is test clutter. Still needs the hold-to-confirm. */
const DEVNET_TEST_TOKEN: Decision = {
  verdict: "burn", ruleId: "BURN_DEVNET_TEST", flags: ["devnet"], estExitUsd: null, needsSecondConfirm: true,
  reason: "Devnet test token: there is no market on devnet, so it has no price and no exit. Safe to burn while testing.",
  reasonHi: "Devnet test token: devnet par koi market nahi, isliye na keemat na exit. Testing ke liye burn karna safe hai.",
};
const fixturePath = (w: string) => path.join(process.cwd(), "fixtures", `scan-${w}.json`);

async function pool<A, B>(items: A[], size: number, fn: (a: A) => Promise<B>): Promise<B[]> {
  const out: B[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]);
      }
    }),
  );
  return out;
}

export async function scanWallet(wallet: string): Promise<ScanResult> {
  new PublicKey(wallet); // throws on an invalid address

  if (process.env.DEMO_MODE === "1" || (!IS_DEVNET && !process.env.COINGECKO_API_KEY)) {
    try {
      return { ...JSON.parse(await fs.readFile(fixturePath(wallet), "utf8")), source: "fixture" };
    } catch {
      throw new Error("Demo mode: no recorded snapshot for this wallet. Try one of the example wallets.");
    }
  }

  // On devnet nothing has a market (CoinGecko only knows mainnet), so only the chain is read.
  const [balances, accounts] = await Promise.all([IS_DEVNET ? Promise.resolve([] as Holding[]) : fetchBalances(wallet), fetchTokenAccounts(wallet)]);

  const byMint = new Map<string, TokenAccount[]>();
  for (const a of accounts) byMint.set(a.mint, [...(byMint.get(a.mint) ?? []), a]);

  // Holdings = CoinGecko's priced view, plus any on-chain accounts it did not list (e.g. empty ones).
  const holdings = new Map<string, Holding>();
  for (const h of balances) if (byMint.has(h.address)) holdings.set(h.address, h);
  for (const [mint, accs] of byMint) {
    if (!holdings.has(mint))
      holdings.set(mint, {
        address: mint, symbol: null, name: null, decimals: accs[0]?.decimals ?? 0,
        balance: accs.reduce((s, a) => s + a.amount, 0), priceUsd: null, valueUsd: null, tokenType: "spl",
      });
  }

  // Only look up market data for tokens that could be touched (cheap in API credits).
  const candidates = IS_DEVNET ? [] : [...holdings.values()]
    .filter((h) => h.balance > 0 && (h.valueUsd === null || h.valueUsd < T.protectedMinUsd));
  const marketDataCandidates = candidates.slice(0, MAX_CANDIDATES);
  const looked = new Map<string, { token: TokenView; estimate: ReturnType<typeof estimateExit> }>();
  let marketDataFailed = 0;
  await pool(marketDataCandidates, 5, async (h) => {
    try {
      const d = await fetchExitData(h.address);
      const value = h.valueUsd ?? (d.token.priceUsd ? d.token.priceUsd * h.balance : null);
      const size = Math.max(0.01, value ?? 1); // unpriced tokens are probed at $1
      const estimate = estimateExit({ token: d.token, pools: d.pools, sizeUsd: size });
      const best = d.pools.filter((p) => p.isExitGrade).reduce((m, p) => Math.max(m, p.reserveUsd ?? 0), 0);
      looked.set(h.address, {
        estimate,
        token: { priceUsd: d.token.priceUsd, freezeAuthority: d.token.freezeAuthority, extensions: d.token.extensions, liquidityUsd: best, poolCount: d.pools.length },
      });
    } catch { marketDataFailed++; }
  });

  const rows = [...holdings.values()].map((holding) => {
    const l = looked.get(holding.address);
    const accs: CleanupAccount[] = (byMint.get(holding.address) ?? []).map((a) => ({
      pubkey: a.pubkey, mint: a.mint, program: a.program, amountRaw: a.amountRaw, decimals: a.decimals, lamports: a.lamports,
    }));
    let decision = decide(holding, l?.token ?? null, l?.estimate ?? null);
    if (IS_DEVNET && decision.ruleId === "REVIEW_NO_DATA") decision = DEVNET_TEST_TOKEN;
    return { holding, token: l?.token ?? null, estimate: l?.estimate ?? null, decision, accounts: accs };
  });

  const byVerdict: Record<string, number> = { close: 0, exit: 0, burn: 0, keep: 0, review: 0 };
  let reclaimableLamports = 0, estSellUsd = 0, refused = 0;
  for (const r of rows) {
    byVerdict[r.decision.verdict]++;
    if (r.decision.verdict === "close" || r.decision.verdict === "burn") reclaimableLamports += r.accounts.reduce((s, a) => s + a.lamports, 0);
    if (r.decision.verdict === "exit") estSellUsd += r.decision.estExitUsd ?? 0;
    if (r.estimate?.refusal) refused++;
  }

  const result: ScanResult = {
    wallet,
    scannedAt: new Date().toISOString(),
    rows,
    summary: {
      total: rows.length, byVerdict, reclaimableLamports, estSellUsd, refused,
      marketDataSkipped: candidates.length - marketDataCandidates.length, marketDataFailed,
    },
    source: "live",
    cluster: CLUSTER,
  };

  if (process.env.RECORD_FIXTURES === "1") {
    await fs.mkdir(path.dirname(fixturePath(wallet)), { recursive: true });
    await fs.writeFile(fixturePath(wallet), JSON.stringify(result, null, 2));
  }
  return result;
}
