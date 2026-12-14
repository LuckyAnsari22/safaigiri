"use client";

import { useMemo, type ReactNode } from "react";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import "@solana/wallet-adapter-react-ui/styles.css";
import { GameProvider } from "./game/GameProvider";
import { AchievementToasts } from "./game/GameUI";

// Wallets that implement the Wallet Standard (Phantom, Solflare, Backpack...) are detected automatically.
export function Providers({ children }: { children: ReactNode }) {
  // Default: our own same-origin relay (/api/rpc), because the free public endpoint refuses browsers and a keyed URL must stay on the server.
  const endpoint = useMemo(
    () => process.env.NEXT_PUBLIC_SOLANA_RPC ?? (typeof window === "undefined" ? "https://api.mainnet-beta.solana.com" : `${window.location.origin}/api/rpc`),
    [],
  );
  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={[]} autoConnect>
        <WalletModalProvider><GameProvider>{children}<AchievementToasts /></GameProvider></WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
