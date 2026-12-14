// Reads a confirmed Solana transaction and says, in plain numbers, what it did. Pure: no network, so it can be tested.
// Used by the receipt export and the /verify page. Everything shown comes from the chain, not from Safaigiri.
import type { ParsedTransactionWithMeta } from "@solana/web3.js";

const TOKEN_PROGRAMS = new Set(["spl-token", "spl-token-2022"]);
const COMPUTE_BUDGET = "ComputeBudget111111111111111111111111111111";

export interface TxSummary {
  signature: string;
  ok: boolean;
  error: string | null;
  slot: number;
  blockTime: number | null;
  feeLamports: number;
  feePayer: string;
  feePayerChangeLamports: number; // after minus before, for the fee payer's SOL balance
  closes: { account: string; destination: string }[];
  burns: { account: string; mint: string; amountRaw: string; decimals: number }[];
  /** Instructions that are not token-account closes, burns or compute-budget settings. A Safaigiri cleanup has none. */
  otherInstructions: number;
  onlyCleanupActions: boolean;
}

export function summarizeTx(signature: string, tx: ParsedTransactionWithMeta | null): TxSummary | null {
  if (!tx || !tx.meta) return null;
  const keys = tx.transaction.message.accountKeys;
  const payer = keys[0]?.pubkey.toBase58() ?? "";
  const closes: TxSummary["closes"] = [];
  const burns: TxSummary["burns"] = [];
  let other = 0;
  for (const ix of tx.transaction.message.instructions) {
    if ("parsed" in ix && TOKEN_PROGRAMS.has(ix.program)) {
      const p = ix.parsed as { type?: string; info?: Record<string, any> }; // eslint-disable-line @typescript-eslint/no-explicit-any
      if (p.type === "closeAccount") { closes.push({ account: String(p.info?.account), destination: String(p.info?.destination) }); continue; }
      if (p.type === "burnChecked" || p.type === "burn") {
        burns.push({
          account: String(p.info?.account), mint: String(p.info?.mint ?? ""),
          amountRaw: String(p.info?.tokenAmount?.amount ?? p.info?.amount ?? "0"), decimals: Number(p.info?.tokenAmount?.decimals ?? 0),
        });
        continue;
      }
    }
    if (ix.programId.toBase58() === COMPUTE_BUDGET) continue;
    other++;
  }
  return {
    signature, ok: tx.meta.err === null, error: tx.meta.err ? JSON.stringify(tx.meta.err) : null,
    slot: tx.slot, blockTime: tx.blockTime ?? null, feeLamports: tx.meta.fee, feePayer: payer,
    feePayerChangeLamports: (tx.meta.postBalances[0] ?? 0) - (tx.meta.preBalances[0] ?? 0),
    closes, burns, otherInstructions: other, onlyCleanupActions: other === 0 && closes.length + burns.length > 0,
  };
}

export interface ReceiptFile {
  app: "safaigiri";
  version: 1;
  createdAt: string;
  wallet: string;
  signatures: string[];
  items: { symbol: string; action: "close" | "burn"; account: string; mint: string; amountRaw: string; decimals: number; rentLamports: number }[];
  expectedNetLamports: number;
  measuredNetLamports: number;
  feesLamports: number | null;
  note: string;
}

export const RECEIPT_NOTE =
  "The measured net is the wallet's SOL balance change and can include other activity. To check this receipt, open /verify and paste each signature: the numbers there come from the chain.";
