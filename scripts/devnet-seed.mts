// Seeds a devnet wallet with test clutter so the app has something to close and burn.
//   npx tsx scripts/devnet-seed.mts <your-public-wallet-address>
// It needs NO key of yours: a brand-new throwaway keypair (made in memory, never saved) pays for everything, and the token
// accounts are created OWNED by your address. You then close/burn them yourself in the app, signing with your own wallet.
// Result: two accounts holding test tokens (burn candidates) and one empty account (a close candidate).
import { readFileSync } from "node:fs";
import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { createMint, getOrCreateAssociatedTokenAccount, mintTo } from "@solana/spl-token";

try {
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch { /* no .env: use the public devnet endpoint */ }

const ownerArg = process.argv[2];
if (!ownerArg) { console.error("Usage: npx tsx scripts/devnet-seed.mts <your-public-wallet-address>"); process.exit(1); }
const owner = new PublicKey(ownerArg);

const env = process.env.SOLANA_RPC;
const url = env && /devnet/i.test(env) ? env : "https://api.devnet.solana.com";
const conn = new Connection(url, "confirmed");
const payer = Keypair.generate();

console.log("Asking the devnet faucet for test SOL for the throwaway payer...");
let funded = false;
try {
  const sig = await conn.requestAirdrop(payer.publicKey, 1 * LAMPORTS_PER_SOL);
  const bh = await conn.getLatestBlockhash();
  await conn.confirmTransaction({ signature: sig, ...bh }, "confirmed");
  funded = true;
} catch (e) { console.log(`  the RPC faucet is not available (${e instanceof Error ? e.message.slice(0, 60) : e}).`); }

if (!funded) {
  // The RPC faucet has been switched off. Instead, send the throwaway payer a little test SOL yourself (from your wallet or
  // https://faucet.solana.com). It only needs about 0.03 SOL, and this is test money. The script waits for it.
  console.log(`\nSend about 0.05 devnet SOL to this throwaway payer address, then this script continues by itself:\n\n  ${payer.publicKey.toBase58()}\n`);
  console.log("(Waiting up to 15 minutes. The payer exists only while this script runs; anything left over is devnet test SOL.)");
  const deadline = Date.now() + 15 * 60_000;
  while (Date.now() < deadline) {
    if ((await conn.getBalance(payer.publicKey)) >= 0.03 * LAMPORTS_PER_SOL) { funded = true; break; }
    await new Promise((r) => setTimeout(r, 4000));
  }
  if (!funded) { console.error("Timed out waiting for funds. Nothing was created."); process.exit(1); }
  console.log("Funds received.");
}

const make = async (label: string, amount: number) => {
  const mint = await createMint(conn, payer, payer.publicKey, null, 6);
  const ata = await getOrCreateAssociatedTokenAccount(conn, payer, mint, owner);
  if (amount > 0) await mintTo(conn, payer, mint, ata.address, payer, BigInt(amount) * 1_000_000n);
  console.log(`  ${label.padEnd(18)} mint ${mint.toBase58()}  account ${ata.address.toBase58()}  balance ${amount}`);
};

console.log(`\nCreating test token accounts owned by ${owner.toBase58()}:`);
await make("test token A", 1000);
await make("test token B", 25);
await make("empty account", 0);
console.log("\nDone. Open the app, paste your address and audit: A and B should show as Burn, the empty one as Close.");
