"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./brand/Brand";
import { IS_DEVNET } from "@/lib/cluster";
import { ExpeditionProgress, GameModeToggle, XPIndicator } from "../game/GameUI";

export function TopBar({ right }: { right?: ReactNode }) {
  return (
    <header>
      <div className="top">
        <Logo />
        <div className="top-right">
          {IS_DEVNET && <span className="net-chip mono" title="Test network: nothing here is real money">test net</span>}
          <Link className="top-link mono" href="/demo">Demo</Link>
          <Link className="top-link mono" href="/scout">Scout</Link>
          <XPIndicator />
          <GameModeToggle />
          {right}
        </div>
      </div>
      <ExpeditionProgress />
    </header>
  );
}
