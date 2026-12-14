// Where did this token account come from? Reads the oldest transaction that touched it and answers two plain questions:
// who paid for that transaction, and did the wallet's owner sign it. If the owner did not sign, the token arrived unsolicited.
// This is a fact about one transaction, not a verdict on the sender. Pure: the network calls are in `traceAccount`.
import { PublicKey, type Connection, type ParsedTransactionWithMeta } from "@solana/web3.js";

export interface Trace {
  signature: string;
  firstSeen: number | null; // unix seconds
  payer: string; // fee payer of the first transaction
  ownerSigned: boolean;
  unsolicited: boolean; // the owner did not sign the transaction that first touched this account
  instructionKinds: string[];
  /** The account has 1000 or more transactions, so the oldest one we can see may not be its first. */
  truncated: boolean;
}

export function classifyFirstTx(signature: string, tx: ParsedTransactionWithMeta | null, owner: string, truncated: boolean): Trace | null {
  if (!tx) return null;
  const signers = tx.transaction.message.accountKeys.filter((k) => k.signer).map((k) => k.pubkey.toBase58());
  const kinds = [...new Set(tx.transaction.message.instructions.map((ix) =>
    "parsed" in ix ? String((ix.parsed as { type?: string })?.type ?? ix.program) : ix.programId.toBase58().slice(0, 4) + "…"))];
  const ownerSigned = signers.includes(owner);
  return { signature, firstSeen: tx.blockTime ?? null, payer: signers[0] ?? "", ownerSigned, unsolicited: !ownerSigned, instructionKinds: kinds, truncated };
}

export async function traceAccount(connection: Connection, account: string, owner: string): Promise<Trace | null> {
  const sigs = await connection.getSignaturesForAddress(new PublicKey(account), { limit: 1000 }, "confirmed");
  if (sigs.length === 0) return null;
  const oldest = sigs[sigs.length - 1];
  const tx = await connection.getParsedTransaction(oldest.signature, { commitment: "confirmed", maxSupportedTransactionVersion: 0 });
  return classifyFirstTx(oldest.signature, tx, owner, sigs.length >= 1000);
}
