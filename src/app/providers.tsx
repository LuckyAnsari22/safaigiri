"use client";

import { useMemo, type ReactNode } from "react";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import "@solana/wallet-adapter-react-ui/styles.css";
import { GameProvider } from "./game/GameProvider";
import { AchievementToasts } from "./game/GameUI";

// Wallets that implement the Wallet Standard (Phantom, Solflare, Backpack...) are detected automatically.
export function Providers({ children }: { children: ReactNode }) {
  const endpoint = useMemo(() => process.env.NEXT_PUBLIC_SOLANA_RPC ?? "https://api.mainnet-beta.solana.com", []);
  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={[]} autoConnect>
        <WalletModalProvider><GameProvider>{children}<AchievementToasts /></GameProvider></WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
