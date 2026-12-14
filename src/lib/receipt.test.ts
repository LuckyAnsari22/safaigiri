import { describe, expect, it } from "vitest";
import { PublicKey, type ParsedTransactionWithMeta } from "@solana/web3.js";
import { summarizeTx } from "./receipt";

const pk = (n: number) => new PublicKey(new Uint8Array(32).fill(n));
const TOKEN = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
const fake = (ixs: unknown[], err: unknown = null): ParsedTransactionWithMeta => ({
  slot: 7, blockTime: 1700000000, version: "legacy",
  transaction: { signatures: ["s"], message: { accountKeys: [{ pubkey: pk(1), signer: true, writable: true }], instructions: ixs, recentBlockhash: "x" } },
  meta: { err, fee: 5000, preBalances: [1_000_000], postBalances: [3_034_280], innerInstructions: [], logMessages: [], preTokenBalances: [], postTokenBalances: [] },
} as unknown as ParsedTransactionWithMeta);
const tokenIx = (type: string, info: object) => ({ program: "spl-token", programId: new PublicKey(TOKEN), parsed: { type, info } });

describe("summarizeTx", () => {
  it("reads closes and burns and the payer's SOL change", () => {
    const s = summarizeTx("sig", fake([
      tokenIx("burnChecked", { account: "A", mint: "M", tokenAmount: { amount: "500", decimals: 6 } }),
      tokenIx("closeAccount", { account: "A", destination: "D" }),
    ]))!;
    expect(s.closes).toEqual([{ account: "A", destination: "D" }]);
    expect(s.burns[0]).toMatchObject({ mint: "M", amountRaw: "500", decimals: 6 });
    expect(s.feePayerChangeLamports).toBe(2_034_280);
    expect(s.onlyCleanupActions).toBe(true);
  });
  it("flags any instruction that is not a close or burn", () => {
    const s = summarizeTx("sig", fake([tokenIx("closeAccount", { account: "A", destination: "D" }), { programId: pk(9), accounts: [], data: "" }]))!;
    expect(s.otherInstructions).toBe(1);
    expect(s.onlyCleanupActions).toBe(false);
  });
  it("reports failure and returns null for an unknown transaction", () => {
    expect(summarizeTx("sig", fake([], { InstructionError: [0, "x"] }))!.ok).toBe(false);
    expect(summarizeTx("sig", null)).toBeNull();
  });
});
