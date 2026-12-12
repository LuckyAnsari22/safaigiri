"use client";

import type { ReactNode } from "react";
import { Logo } from "./brand/Brand";
import { ExpeditionProgress, GameModeToggle, XPIndicator } from "../game/GameUI";

export function TopBar({ right }: { right?: ReactNode }) {
  return (
    <header>
      <div className="top">
        <Logo />
        <div className="top-right">
          <XPIndicator />
          <GameModeToggle />
          {right}
        </div>
      </div>
      <ExpeditionProgress />
    </header>
  );
}
