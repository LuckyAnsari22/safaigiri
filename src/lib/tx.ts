// Builds the cleanup transactions. Nothing here signs: the wallet signs in the browser.
import {
  createBurnCheckedInstruction,
  createCloseAccountInstruction,
} from "@solana/spl-token";
import { Connection, PublicKey, Transaction, type TransactionInstruction } from "@solana/web3.js";

export type CleanupAction = "close" | "burn";

export interface CleanupItem {
  action: CleanupAction;
  account: string; // token account address
  mint: string;
  program: string; // SPL Token or Token-2022 program id
  amountRaw: string; // exact base units (burn only)
  decimals: number;
  lamports: number; // rent held by the account, read on chain
}

/** Instructions per transaction stay well under the 1232-byte limit. */
const MAX_CLOSE_PER_TX = 10;
const MAX_BURN_PER_TX = 5; // each burn also needs a close

export function instructionsFor(item: CleanupItem, owner: PublicKey): TransactionInstruction[] {
  const program = new PublicKey(item.program);
  const account = new PublicKey(item.account);
  const out: TransactionInstruction[] = [];
  if (item.action === "burn" && BigInt(item.amountRaw) > 0n) {
    out.push(
      createBurnCheckedInstruction(account, new PublicKey(item.mint), owner, BigInt(item.amountRaw), item.decimals, [], program),
    );
  }
  // Closing sends the account's rent back to the owner.
  out.push(createCloseAccountInstruction(account, owner, owner, [], program));
  return out;
}

/** Group items into as few transactions as will fit. Returns unsigned transactions. */
export async function buildCleanupTxs(connection: Connection, owner: PublicKey, items: CleanupItem[]): Promise<Transaction[]> {
  const groups: CleanupItem[][] = [];
  let cur: CleanupItem[] = [];
  let burns = 0;
  for (const it of items) {
    const isBurn = it.action === "burn" && BigInt(it.amountRaw) > 0n;
    if (cur.length >= MAX_CLOSE_PER_TX || (isBurn && burns >= MAX_BURN_PER_TX)) {
      groups.push(cur);
      cur = [];
      burns = 0;
    }
    cur.push(it);
    if (isBurn) burns++;
  }
  if (cur.length) groups.push(cur);

  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash("confirmed");
  return groups.map((g) => {
    const tx = new Transaction({ feePayer: owner, blockhash, lastValidBlockHeight });
    for (const it of g) tx.add(...instructionsFor(it, owner));
    return tx;
  });
}

/**
 * Wait for a transaction by polling `getSignatureStatuses`, so no WebSocket is needed (the same-origin RPC relay has none).
 * Throws if the transaction failed, or if its blockhash expired before it landed.
 */
export async function confirmByPolling(
  connection: Pick<Connection, "getSignatureStatuses" | "getBlockHeight">,
  signature: string, lastValidBlockHeight: number, opts: { intervalMs?: number; timeoutMs?: number } = {},
): Promise<void> {
  const interval = opts.intervalMs ?? 1500;
  const deadline = Date.now() + (opts.timeoutMs ?? 90_000);
  while (Date.now() < deadline) {
    const { value } = await connection.getSignatureStatuses([signature]);
    const s = value[0];
    if (s?.err) throw new Error(`The transaction failed on chain: ${JSON.stringify(s.err).slice(0, 120)}`);
    if (s && (s.confirmationStatus === "confirmed" || s.confirmationStatus === "finalized")) return;
    if ((await connection.getBlockHeight("confirmed")) > lastValidBlockHeight) throw new Error("The transaction expired before it was confirmed. Nothing was taken.");
    await new Promise((r) => setTimeout(r, interval));
  }
  throw new Error("Still waiting for confirmation. Check the signature on /verify before trying again.");
}

export interface SimResult {
  ok: boolean;
  error: string | null;
  unitsConsumed: number | null;
  logs: string[];
}

/** Dry-run a transaction. The UI shows this BEFORE the wallet pop-up. */
export async function simulate(connection: Connection, tx: Transaction): Promise<SimResult> {
  const r = await connection.simulateTransaction(tx);
  return {
    ok: r.value.err === null,
    error: r.value.err ? JSON.stringify(r.value.err) : null,
    unitsConsumed: r.value.unitsConsumed ?? null,
    logs: r.value.logs ?? [],
  };
}
