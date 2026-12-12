"use client";

import { CountUp } from "./CountUp";
import { useGame } from "../game/GameProvider";

const SCRAPS = Array.from({ length: 12 }, (_, i) => i); // fixed layout, no randomness

/**
 * The moment after a real cleanup. It is rendered only when every transaction is CONFIRMED on chain, and the
 * number is the balance change measured after confirmation, never the estimate. In Quiet mode or with reduced
 * motion there is no count-up, no stamp animation and no paper scraps: the same facts, shown still.
 */
export function SuccessMoment({ netLamports, expectedLamports, txCount }: { netLamports: number; expectedLamports: number; txCount: number }) {
  const { game } = useGame();
  const net = netLamports / 1e9;
  const matches = netLamports === expectedLamports;
  return (
    <div className="success" role="status">
      {game && <div className="scraps" aria-hidden>{SCRAPS.map((i) => <i key={i} style={{ ["--k" as string]: i }} />)}</div>}
      <span className="success-stamp">CONFIRMED ON CHAIN</span>
      <p className="mono success-label">Net change in your SOL balance (measured after confirmation)</p>
      <p className="big success-num">{net >= 0 ? "+" : "−"}<CountUp value={Math.abs(net)} instant={!game} /> SOL</p>
      <p className="muted" style={{ margin: 0, fontSize: 14 }}>
        {txCount} transaction{txCount === 1 ? "" : "s"} confirmed. {matches ? "This matches the expected amount to the lamport." : "This differs from the expected amount, which can come from other activity in the wallet."}
      </p>
    </div>
  );
}
