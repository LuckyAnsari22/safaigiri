import { describe, expect, it } from "vitest";
import { PublicKey, type ParsedTransactionWithMeta } from "@solana/web3.js";
import { classifyFirstTx } from "./provenance";

const pk = (n: number) => new PublicKey(new Uint8Array(32).fill(n));
const tx = (signerKeys: PublicKey[]) => ({
  blockTime: 1700000000,
  transaction: { message: { accountKeys: [...signerKeys.map((p) => ({ pubkey: p, signer: true, writable: true })), { pubkey: pk(99), signer: false, writable: true }],
    instructions: [{ program: "spl-token", programId: pk(50), parsed: { type: "transfer" } }] } },
} as unknown as ParsedTransactionWithMeta);

describe("classifyFirstTx", () => {
  it("owner signed: not unsolicited", () => {
    const t = classifyFirstTx("s", tx([pk(1)]), pk(1).toBase58(), false)!;
    expect(t.ownerSigned).toBe(true);
    expect(t.unsolicited).toBe(false);
  });
  it("someone else paid and signed: unsolicited, with the payer named", () => {
    const t = classifyFirstTx("s", tx([pk(2)]), pk(1).toBase58(), false)!;
    expect(t.unsolicited).toBe(true);
    expect(t.payer).toBe(pk(2).toBase58());
    expect(t.instructionKinds).toEqual(["transfer"]);
  });
  it("carries the truncation warning and handles a missing transaction", () => {
    expect(classifyFirstTx("s", tx([pk(1)]), pk(1).toBase58(), true)!.truncated).toBe(true);
    expect(classifyFirstTx("s", null, "x", false)).toBeNull();
  });
});
