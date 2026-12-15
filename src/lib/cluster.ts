// Which Solana network the app acts on. Default: devnet (test money). Set NEXT_PUBLIC_CLUSTER=mainnet-beta to go live.
// Safe on the client and the server: it only reads a NEXT_PUBLIC_ variable.
export type Cluster = "devnet" | "mainnet-beta";

export const CLUSTER: Cluster = process.env.NEXT_PUBLIC_CLUSTER === "mainnet-beta" ? "mainnet-beta" : "devnet";
export const IS_DEVNET = CLUSTER === "devnet";

export const PUBLIC_RPC: Record<Cluster, string> = {
  devnet: "https://api.devnet.solana.com",
  "mainnet-beta": "https://api.mainnet-beta.solana.com",
};

/** A link to a transaction on the explorer, on the right network. */
export const explorerTx = (sig: string) => `https://explorer.solana.com/tx/${sig}${IS_DEVNET ? "?cluster=devnet" : ""}`;

/**
 * Server only. The RPC the app reads and sends through. SOLANA_RPC is used only if it is for the same network as the
 * app (a URL containing "devnet" on devnet, any other on mainnet); a mismatched URL is ignored so a mainnet key is never
 * pointed at devnet by mistake.
 */
export function appRpc(): string {
  const e = process.env.SOLANA_RPC;
  if (!e) return PUBLIC_RPC[CLUSTER];
  return /devnet/i.test(e) === IS_DEVNET ? e : PUBLIC_RPC[CLUSTER];
}

/** Server only. Mainnet reads for the token research pages (CoinGecko only knows mainnet tokens). */
export function mainnetRpc(): string {
  const m = process.env.SOLANA_MAINNET_RPC;
  if (m) return m;
  const e = process.env.SOLANA_RPC;
  return !IS_DEVNET && e ? e : PUBLIC_RPC["mainnet-beta"];
}
