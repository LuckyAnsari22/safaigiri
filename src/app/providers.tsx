"use client";

import { useMemo, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import "@solana/wallet-adapter-react-ui/styles.css";
import { CLUSTER, PUBLIC_RPC } from "@/lib/cluster";
import { GameProvider } from "./game/GameProvider";
import { AchievementToasts } from "./game/GameUI";
import { HudDock, NeonCursor, SfxBridge } from "./components/hud/Hud";

// The 3D background is its own chunk, loaded on the client only.
const Backdrop3D = dynamic(() => import("./components/Backdrop3D"), { ssr: false, loading: () => null });
const Preloader = dynamic(() => import("./components/Preloader"), { ssr: false, loading: () => null });

// Wallets that implement the Wallet Standard (Phantom, Solflare, Backpack...) are detected automatically.
export function Providers({ children }: { children: ReactNode }) {
  // Default: our own same-origin relay (/api/rpc), because the free public endpoint refuses browsers and a keyed URL must stay on the server.
  const endpoint = useMemo(
    () => process.env.NEXT_PUBLIC_SOLANA_RPC ?? (typeof window === "undefined" ? PUBLIC_RPC[CLUSTER] : `${window.location.origin}/api/rpc`),
    [],
  );
  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={[]} autoConnect>
        <WalletModalProvider><GameProvider><Backdrop3D /><Preloader /><NeonCursor /><SfxBridge />{children}<HudDock /><AchievementToasts /></GameProvider></WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
