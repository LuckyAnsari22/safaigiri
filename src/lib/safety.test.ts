import { describe, expect, it } from "vitest";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { buildCleanupTxs, instructionsFor, type CleanupItem } from "./tx";
import { decide } from "./verdict";
import { topSenderShare } from "./exitdata";
import type { Holding, TokenView } from "./types";

const owner = Keypair.generate().publicKey;
const it1 = (o: Partial<CleanupItem> = {}): CleanupItem => ({
  action: "close", account: Keypair.generate().publicKey.toBase58(), mint: Keypair.generate().publicKey.toBase58(),
  program: TOKEN_PROGRAM_ID.toBase58(), amountRaw: "0", decimals: 6, lamports: 2039280, ...o,
});
const fake = { getLatestBlockhash: async () => ({ blockhash: "11111111111111111111111111111111", lastValidBlockHeight: 1 }) } as unknown as Connection;

describe("transaction safety", () => {
  it("burn emits the burn first, then the close, on the same account", () => {
    const i = it1({ action: "burn", amountRaw: "42" });
    const ix = instructionsFor(i, owner);
    expect(ix).toHaveLength(2);
    expect(ix[0].data[0]).toBe(15); // SPL Token BurnChecked
    expect(ix[1].data[0]).toBe(9); // SPL Token CloseAccount
    expect(ix[0].keys[0].pubkey.toBase58()).toBe(i.account);
    expect(ix[1].keys[0].pubkey.toBase58()).toBe(i.account);
  });
  it("a close-only item can never contain a burn instruction, even if a balance is present", () => {
    const ix = instructionsFor(it1({ action: "close", amountRaw: "999" }), owner);
    expect(ix).toHaveLength(1);
    expect(ix[0].data[0]).toBe(9);
  });
  it("instructions reference the account addresses given, in the given order (no index shift)", async () => {
    const items = Array.from({ length: 7 }, () => it1());
    const [tx] = await buildCleanupTxs(fake, owner, items);
    const touched = tx.instructions.map((ix) => ix.keys[0].pubkey.toBase58());
    expect(touched).toEqual(items.map((i) => i.account));
  });
  it("the owner is always the destination of reclaimed rent and the signer", async () => {
    const [tx] = await buildCleanupTxs(fake, owner, [it1()]);
    const k = tx.instructions[0].keys;
    expect(k[1].pubkey.equals(owner)).toBe(true); // destination
    expect(k[2].pubkey.equals(owner)).toBe(true); // authority
    expect(k[2].isSigner).toBe(true);
  });
  it("the largest batches serialize under Solana's 1232-byte limit", async () => {
    for (const action of ["close", "burn"] as const) {
      const items = Array.from({ length: 40 }, () => it1({ action, amountRaw: "5" }));
      const txs = await buildCleanupTxs(fake, owner, items);
      for (const t of txs) {
        t.feePayer = owner;
        expect(t.serialize({ requireAllSignatures: false, verifySignatures: false }).length + 64).toBeLessThanOrEqual(1232);
      }
    }
  });
});

const h = (o: Partial<Holding> = {}): Holding => ({ address: "Tok1111111111111111111111111111111111111111", symbol: "T", name: null, decimals: 6, balance: 10, priceUsd: null, valueUsd: null, tokenType: "spl", ...o });
const tv: TokenView = { priceUsd: null, freezeAuthority: "no", extensions: [], liquidityUsd: 50000, poolCount: 1 };

describe("verdict safety", () => {
  it("a stale/null price on a token with a deep pool is never burned", () => {
    const d = decide(h(), tv, null); // price lookup failed
    expect(d.verdict).toBe("review");
  });
  it("a priced position at or above $25 is never touched, for any estimate", () => {
    for (const v of [25, 25.01, 400, 1e6]) expect(decide(h({ valueUsd: v }), tv, null).verdict).toBe("keep");
  });
  it("wSOL, USDC and USDT are never touched even when worth dust", () => {
    for (const a of ["So11111111111111111111111111111111111111112", "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB"])
      expect(decide(h({ address: a, valueUsd: 0.001 }), tv, null).verdict).toBe("keep");
  });
});

describe("wash-trading check", () => {
  const trade = (from: string, v: number) => ({ attributes: { tx_from_address: from, volume_in_usd: String(v) } });
  it("flags one address dominating volume", () => {
    const t = [...Array.from({ length: 40 }, () => trade("bot", 100)), ...Array.from({ length: 10 }, (_, i) => trade("u" + i, 10))];
    expect(topSenderShare(t)).toBeGreaterThan(0.9);
  });
  it("is low when many addresses trade", () => {
    const t = Array.from({ length: 60 }, (_, i) => trade("u" + i, 100));
    expect(topSenderShare(t)!).toBeLessThan(0.05);
  });
  it("says nothing when there are too few trades", () => {
    expect(topSenderShare(Array.from({ length: 10 }, () => trade("a", 1)))).toBeNull();
  });
  it("ignores trades with missing data", () => {
    expect(topSenderShare([{ attributes: {} }, ...Array.from({ length: 40 }, (_, i) => trade("u" + i, 5))])).not.toBeNull();
  });
  it("PublicKey sanity", () => expect(new PublicKey(owner.toBase58()).equals(owner)).toBe(true));
});
