import { describe, expect, it } from "vitest";
import { Connection, Keypair, LAMPORTS_PER_SOL } from "@solana/web3.js";
import {
  TOKEN_PROGRAM_ID,
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
} from "@solana/spl-token";
import { buildCleanupTxs, instructionsFor, simulate, type CleanupItem } from "./tx";

const owner = Keypair.generate().publicKey;
const item = (o: Partial<CleanupItem> = {}): CleanupItem => ({
  action: "close", account: Keypair.generate().publicKey.toBase58(), mint: Keypair.generate().publicKey.toBase58(),
  program: TOKEN_PROGRAM_ID.toBase58(), amountRaw: "0", decimals: 6, lamports: 2039280, ...o,
});

describe("instructionsFor", () => {
  it("close = one instruction", () => expect(instructionsFor(item(), owner)).toHaveLength(1));
  it("burn with balance = burn + close", () =>
    expect(instructionsFor(item({ action: "burn", amountRaw: "500" }), owner)).toHaveLength(2));
  it("burn of an empty account skips the burn and only closes", () =>
    expect(instructionsFor(item({ action: "burn", amountRaw: "0" }), owner)).toHaveLength(1));
});

describe("buildCleanupTxs batching", () => {
  const fake = { getLatestBlockhash: async () => ({ blockhash: "11111111111111111111111111111111", lastValidBlockHeight: 1 }) } as unknown as Connection;
  it("splits 25 closes into 3 transactions", async () => {
    const txs = await buildCleanupTxs(fake, owner, Array.from({ length: 25 }, () => item()));
    expect(txs.map((t) => t.instructions.length)).toEqual([10, 10, 5]);
  });
  it("splits 12 burns at 5 per transaction", async () => {
    const txs = await buildCleanupTxs(fake, owner, Array.from({ length: 12 }, () => item({ action: "burn", amountRaw: "10" })));
    expect(txs.map((t) => t.instructions.length)).toEqual([10, 10, 4]);
  });
});

// Real-chain proof on devnet. Run with: DEVNET=1 npx vitest run src/lib/tx.test.ts
describe.skipIf(process.env.DEVNET !== "1")("devnet end to end", () => {
  it("burns dust, closes the account, and the SOL returned equals the account's on-chain lamports", async () => {
    const conn = new Connection("https://api.devnet.solana.com", "confirmed");
    const payer = Keypair.generate();
    const sig = await conn.requestAirdrop(payer.publicKey, 1 * LAMPORTS_PER_SOL);
    await conn.confirmTransaction({ signature: sig, ...(await conn.getLatestBlockhash()) }, "confirmed");

    const mint = await createMint(conn, payer, payer.publicKey, null, 6);
    const ata = await getOrCreateAssociatedTokenAccount(conn, payer, mint, payer.publicKey);
    await mintTo(conn, payer, mint, ata.address, payer, 1_000_000n);

    const info = await conn.getAccountInfo(ata.address);
    const rent = info!.lamports;
    const before = await conn.getBalance(payer.publicKey);

    const [tx] = await buildCleanupTxs(conn, payer.publicKey, [
      { action: "burn", account: ata.address.toBase58(), mint: mint.toBase58(), program: TOKEN_PROGRAM_ID.toBase58(), amountRaw: "1000000", decimals: 6, lamports: rent },
    ]);
    const sim = await simulate(conn, tx);
    expect(sim.ok, sim.error ?? "").toBe(true);

    tx.sign(payer);
    const s = await conn.sendRawTransaction(tx.serialize());
    await conn.confirmTransaction({ signature: s, blockhash: tx.recentBlockhash!, lastValidBlockHeight: tx.lastValidBlockHeight! }, "confirmed");
    const after = await conn.getBalance(payer.publicKey);

    expect(await conn.getAccountInfo(ata.address)).toBeNull(); // account is gone
    const fee = 5000; // one signature
    expect(after - before).toBe(rent - fee); // reclaimed SOL == on-chain rent minus the network fee
  }, 120000);
});

import { confirmByPolling } from "./tx";
describe("confirmByPolling", () => {
  const conn = (statuses: unknown[], height = 10) => {
    let i = 0;
    return { getSignatureStatuses: async () => ({ value: [statuses[Math.min(i++, statuses.length - 1)]] }), getBlockHeight: async () => height } as unknown as Connection;
  };
  it("returns once confirmed", async () => { await expect(confirmByPolling(conn([null, { confirmationStatus: "confirmed", err: null }]), "s", 100, { intervalMs: 1 })).resolves.toBeUndefined(); });
  it("throws when the chain reports an error", async () => { await expect(confirmByPolling(conn([{ confirmationStatus: "confirmed", err: { x: 1 } }]), "s", 100, { intervalMs: 1 })).rejects.toThrow(/failed on chain/); });
  it("throws when the blockhash has expired", async () => { await expect(confirmByPolling(conn([null], 500), "s", 100, { intervalMs: 1 })).rejects.toThrow(/expired/); });
});
