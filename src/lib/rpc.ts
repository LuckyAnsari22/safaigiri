/* eslint-disable @typescript-eslint/no-explicit-any -- parses untyped third-party JSON (CoinGecko, Solana RPC); every field is read defensively */
// Reads token accounts straight from Solana, so empty accounts and the REAL rent (lamports) are known.
const RPC = process.env.SOLANA_RPC ?? "https://api.mainnet-beta.solana.com";
const TOKEN_PROGRAMS = [
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", // SPL Token
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb", // Token-2022
];

export interface TokenAccount {
  pubkey: string;
  mint: string;
  program: string;
  amount: number; // UI amount
  amountRaw: string; // exact base-unit amount (needed to burn)
  decimals: number;
  lamports: number; // actual rent held by this account, read on chain
}

async function rpc(method: string, params: unknown[]) {
  const res = await fetch(RPC, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    cache: "no-store",
  });
  const j = await res.json();
  if (j.error) throw new Error(`RPC ${method}: ${j.error.message}`);
  return j.result;
}

export async function fetchTokenAccounts(owner: string): Promise<TokenAccount[]> {
  const out: TokenAccount[] = [];
  for (const program of TOKEN_PROGRAMS) {
    let r;
    try {
      r = await rpc("getTokenAccountsByOwner", [owner, { programId: program }, { encoding: "jsonParsed" }]);
    } catch (e) {
      const m = e instanceof Error ? e.message : "";
      if (/string longer|too large|too many|exceed/i.test(m))
        throw new Error("This address holds too many token accounts to scan (it looks like a program or exchange account, not a personal wallet).");
      throw e;
    }
    for (const v of r.value as any[]) {
      const info = v.account.data.parsed.info;
      out.push({
        pubkey: v.pubkey,
        mint: info.mint,
        program,
        amount: Number(info.tokenAmount.uiAmount ?? 0),
        amountRaw: String(info.tokenAmount.amount),
        decimals: Number(info.tokenAmount.decimals),
        lamports: v.account.lamports,
      });
    }
  }
  return out;
}
